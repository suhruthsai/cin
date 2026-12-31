import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type FormEvent } from 'react'
import { checkLine, checkList, type Row } from '../rules/check'
import { CODES_CHECKED_ON, STATES, TYPES } from '../rules/codes'
import { PartsOfCin } from './Pieces'
import { Results } from './Results'

const EXAMPLE = ['L17110MH1973PLC019786', 'AAA-1234', 'U40109PB2010SGC033813', 'L17110MH1973PLCO19786', 'U10409CG2023PTC014626'].join('\n')
const TYPING_PAUSE = 700 // milliseconds
const LARGE_PASTE = 5000 // characters, about 200 numbers
const sample = checkLine('L17110MH1973PLC019786')[0]!.facts!

export function App() {
  const [text, setText] = useState('')
  const [rows, setRows] = useState<Row[]>([])
  const [emptyMessage, setEmptyMessage] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)
  const results = useRef<HTMLElement>(null)
  const timer = useRef(0)
  const goToResults = useRef(false)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (goToResults.current && rows.length) results.current?.scrollIntoView({ block: 'nearest' })
    goToResults.current = false
  }, [rows])

  function check(value: string) {
    clearTimeout(timer.current)
    setRows(checkList(value))
  }

  /** `now` for a paste, an example or a fix. Typing waits for a short pause. */
  function change(value: string, now: boolean) {
    setText(value)
    setEmptyMessage('')
    clearTimeout(timer.current)
    if (now || !value.trim()) check(value)
    else timer.current = window.setTimeout(() => check(value), TYPING_PAUSE)
  }

  /** Chrome's own text insertion can freeze on thousands of lines, so put a large paste in directly. */
  function paste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const pasted = event.clipboardData.getData('text/plain')
    if (pasted.length < LARGE_PASTE) return
    event.preventDefault()
    const { selectionStart, selectionEnd, value } = event.currentTarget
    goToResults.current = true
    change(value.slice(0, selectionStart) + pasted + value.slice(selectionEnd), true)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) {
      setEmptyMessage('Paste at least one CIN or LLPIN, or try an example.')
      box.current?.focus()
      return
    }
    goToResults.current = true
    check(text)
  }

  function useFix(row: Row, number: string) {
    const lines = text.split(/\r\n|\r|\n/)
    const line = lines[row.line - 1]!
    // Keep the rest of the line if the number appears in it exactly. Otherwise the fix replaces the line.
    const at = line.toUpperCase().indexOf(row.number)
    lines[row.line - 1] = at < 0 ? number : line.slice(0, at) + number + line.slice(at + row.number.length)
    change(lines.join('\n'), true)
  }

  const summary = useMemo(() => summarise(rows), [rows])

  return (
    <>
      <main>
        <header>
          <p className="eyebrow">Free tool</p>
          <h1>Check any CIN or LLPIN, <span>free.</span></h1>
          <p className="lead">See what each number means, and exactly what's wrong if it isn't valid.</p>
        </header>

        <form className="card" onSubmit={submit} noValidate>
          <label htmlFor="numbers">Paste CINs and LLPINs, one per line</label>
          <textarea
            id="numbers" ref={box} rows={6} value={text}
            placeholder={'For example:\nL17110MH1973PLC019786\nAAA-1234'}
            spellCheck={false} autoComplete="off" autoCorrect="off" autoCapitalize="characters"
            aria-describedby="private empty" aria-invalid={emptyMessage ? true : undefined}
            onPaste={paste}
            onChange={e => {
              const pasted = (e.nativeEvent as InputEvent).inputType === 'insertFromPaste'
              goToResults.current = pasted
              change(e.target.value, pasted)
            }}
          />
          <p id="empty" className="error" role="alert">{emptyMessage}</p>
          <div className="actions">
            <button type="submit" className="main">Check</button>
            <button type="button" onClick={() => { goToResults.current = true; change(EXAMPLE, true) }}>Try an example</button>
            {text && <button type="button" className="quiet" onClick={() => { change('', true); box.current?.focus() }}>Clear</button>}
            <p id="private" className="private">Your list stays on this device.</p>
          </div>
        </form>

        <section ref={results} aria-label="Results" className="results">
          <h2 aria-live="polite" className={rows.length ? undefined : 'hidden'}>{summary}</h2>
          {rows.length > 0 && <Results rows={rows} onUseFix={useFix} />}
        </section>

        {!rows.length && (
          <section className="inside">
            <h2>What's inside a CIN</h2>
            <p>Every Indian company has a 21-character number. Each part of it says something.</p>
            <PartsOfCin facts={sample} />
            <p>An LLP has a shorter number, an LLPIN, such as <span className="number">AAA-1234</span>. It has no state, year or type in it.</p>
          </section>
        )}
      </main>
      <footer>
        <p>
          Knows {Object.keys(STATES).length} state codes and {Object.keys(TYPES).length} company types, last checked on {CODES_CHECKED_ON}.
          Made as a take-home project. This isn't an official FileSure page.
        </p>
      </footer>
    </>
  )
}

function summarise(rows: Row[]): string {
  if (!rows.length) return ''
  const count = (status: Row['status']) => rows.filter(r => r.status === status).length
  const say = (n: number, words: string) => (n ? `${n.toLocaleString('en-IN')} ${words}` : '')
  return [`${rows.length.toLocaleString('en-IN')} checked`, say(count('valid'), 'valid'), say(count('check'), 'worth checking'), say(count('invalid'), 'not valid')]
    .filter(Boolean).join(', ')
}

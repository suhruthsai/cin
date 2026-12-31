// Small pieces used in more than one place.
import type { Facts, Result, Status } from '../rules/check'
import { filesureLink, listedWords, stateWords, STATUS_WORDS } from './words'

const ICONS: Record<Status, string> = {
  valid: 'M5 10.5l3.2 3.2L15 7',
  check: 'M10 5.5v5.5M10 14.2v.1',
  invalid: 'M6.5 6.5l7 7M13.5 6.5l-7 7',
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`badge ${status}`}>
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d={ICONS[status]} /></svg>
      {STATUS_WORDS[status]}
    </span>
  )
}

const LONGEST_SHOWN = 60

/** The number, with the characters that are wrong picked out. */
export function NumberText({ result }: { result: Result }) {
  const { number, problems, kind } = result
  if (number.length > LONGEST_SHOWN)
    return <span className="number plain">{number.slice(0, LONGEST_SHOWN)}… ({number.length.toLocaleString('en-IN')} characters)</span>
  if (kind === 'other') return <span className="number plain">{number}</span>
  const wrong = (i: number) => problems.some(p => p.from !== undefined && i >= p.from && i < p.to!)
  const runs: { text: string; bad: boolean }[] = []
  ;[...number].forEach((ch, i) => {
    const last = runs.at(-1)
    if (last && last.bad === wrong(i)) last.text += ch
    else runs.push({ text: ch, bad: wrong(i) })
  })
  return <span className="number">{runs.map((run, i) => (run.bad ? <mark key={i}>{run.text}</mark> : run.text))}</span>
}

/** A CIN taken apart: what each piece is, and what it says. */
export function PartsOfCin({ facts }: { facts: Facts }) {
  const parts: [code: string, label: string, meaning: string][] = [
    [facts.listed ? 'L' : 'U', 'Listed or unlisted', listedWords(facts)],
    [facts.industryCode, 'Industry code', 'Main line of business'],
    [facts.stateCode, 'State', stateWords(facts)],
    [String(facts.year), 'Year of incorporation', String(facts.year)],
    [facts.typeCode, 'Company type', facts.type],
    [facts.registrationNumber, 'Registration number', 'Given by the registrar'],
  ]
  return (
    <dl className="parts">
      {parts.map(([code, label, meaning]) => (
        <div key={label}>
          <dt><span className="code">{code}</span> <span className="label">{label}</span></dt>
          <dd>{meaning}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Problems({ result, onUse }: { result: Result; onUse?: (number: string) => void }) {
  return (
    <div className="problems">
      {result.problems.length === 1 ? <p>{result.problems[0]!.message}</p>
        : result.problems.length > 1 && <ul>{result.problems.map(p => <li key={p.message}>{p.message}</li>)}</ul>}
      {result.notes.map(note => <p key={note}>{note}</p>)}
      {result.suggestion && (
        <p className="fix">
          Likely fix: <span className="number">{result.suggestion}</span>
          {onUse && <button type="button" className="small" onClick={() => onUse(result.suggestion!)}>Use this<span className="hidden"> number, {result.suggestion}</span></button>}
        </p>
      )}
    </div>
  )
}

export function FileSureLink({ number, children }: { number: string; children: string }) {
  return (
    <a href={filesureLink(number)} target="_blank" rel="noopener noreferrer">
      {children}<span className="hidden"> for {number} (opens in a new tab)</span>
      <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M7 5h8v8M15 5L5.5 14.5" /></svg>
    </a>
  )
}

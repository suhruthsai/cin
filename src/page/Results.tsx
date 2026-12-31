import { useState } from 'react'
import type { Row } from '../rules/check'
import { downloadCsv } from './csv'
import { FileSureLink, NumberText, PartsOfCin, Problems, StatusBadge } from './Pieces'
import { kindWords, listedWords, sentence, stateWords } from './words'

const PAGE = 100
type UseFix = (row: Row, number: string) => void

export function Results({ rows, onUseFix }: { rows: Row[]; onUseFix: UseFix }) {
  return (
    <>
      {rows.length === 1 ? <OneResult row={rows[0]!} onUseFix={onUseFix} /> : <ResultList rows={rows} onUseFix={onUseFix} />}
      {rows.some(r => r.status !== 'invalid') && (
        <p className="note">
          <strong>Valid means the format is right.</strong> It doesn't prove that the company exists, or that it's the one you meant.
          Open its FileSure record to be sure.
        </p>
      )}
    </>
  )
}

/** One number gets a full answer. */
function OneResult({ row, onUseFix }: { row: Row; onUseFix: UseFix }) {
  return (
    <div className="card one">
      <div className="one-head"><StatusBadge status={row.status} /><NumberText result={row} /></div>
      {row.facts && <p className="answer">{sentence(row.facts)}</p>}
      {row.kind === 'LLPIN' && row.status === 'valid' && (
        <>
          <p className="answer">An LLP (limited liability partnership).</p>
          <p>An LLPIN has no state, year or type inside it, so there's nothing more to read from the number. LLPs aren't listed or unlisted.</p>
        </>
      )}
      <Problems result={row} onUse={number => onUseFix(row, number)} />
      {row.facts && <PartsOfCin facts={row.facts} />}
      {row.status !== 'invalid' && <p><FileSureLink number={row.number}>Open the FileSure record</FileSureLink></p>}
      {row.kind === 'other' && (
        <p>A CIN looks like <span className="number">L17110MH1973PLC019786</span>. An LLPIN looks like <span className="number">AAA-1234</span>.</p>
      )}
    </div>
  )
}

/** A list gets a table on a laptop and cards on a phone. The same HTML does both. */
function ResultList({ rows, onUseFix }: { rows: Row[]; onUseFix: UseFix }) {
  const [onlyProblems, setOnlyProblems] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const problems = rows.filter(r => r.status !== 'valid')
  const chosen = onlyProblems ? problems : rows
  const visible = chosen.slice(0, limit)
  const choose = (value: boolean) => { setOnlyProblems(value); setLimit(PAGE) }

  return (
    <>
      <div className="toolbar">
        <div role="group" aria-label="Which results to show" className="switch">
          <button type="button" aria-pressed={!onlyProblems} onClick={() => choose(false)}>All ({rows.length.toLocaleString('en-IN')})</button>
          <button type="button" aria-pressed={onlyProblems} onClick={() => choose(true)}>Needs a look ({problems.length.toLocaleString('en-IN')})</button>
        </div>
        <button type="button" onClick={() => downloadCsv(rows)}>Download CSV</button>
      </div>
      {chosen.length === 0 ? <p className="card">Nothing needs a look. Every number is valid.</p> : (
        <div className="card table-card">
          <table role="table">
            <caption className="hidden">Results, in the order you pasted them</caption>
            <thead role="rowgroup">
              <tr role="row">
                {['Line', 'Number', 'Result', 'Company or LLP', 'Listed or unlisted', 'State', 'Year', 'Company type', 'Record'].map(h => <th role="columnheader" scope="col" key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {visible.map((row, i) => <ListRow key={`${row.line}-${i}`} row={row} onUseFix={onUseFix} />)}
            </tbody>
          </table>
        </div>
      )}
      {chosen.length > visible.length && (
        <p className="more">
          Showing {visible.length.toLocaleString('en-IN')} of {chosen.length.toLocaleString('en-IN')}.
          <button type="button" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, chosen.length - visible.length)} more</button>
        </p>
      )}
    </>
  )
}

function ListRow({ row, onUseFix }: { row: Row; onUseFix: UseFix }) {
  const f = row.facts
  return (
    <>
      <tr role="row" className={row.status}>
        <td role="cell" className="line" data-label="Line">{row.line}</td>
        <td role="cell" className="which">
          <NumberText result={row} />
          {row.sameAsLine && <span className="same">Same as line {row.sameAsLine}</span>}
        </td>
        <td role="cell" className="status"><StatusBadge status={row.status} /></td>
        {row.status === 'invalid' ? (
          <td role="cell" colSpan={6} className="wide"><Problems result={row} onUse={number => onUseFix(row, number)} /></td>
        ) : (
          <>
            <td role="cell" data-label="Company or LLP">{kindWords(row)}</td>
            {f ? (
              <>
                <td role="cell" data-label="Listed or unlisted">{listedWords(f)}</td>
                <td role="cell" data-label="State">{stateWords(f)}</td>
                <td role="cell" data-label="Year of incorporation">{f.year}</td>
                <td role="cell" data-label="Company type">{f.type}</td>
              </>
            ) : <td role="cell" colSpan={4} className="wide">An LLPIN doesn't contain a state, year or type.</td>}
            <td role="cell" className="record"><FileSureLink number={row.number}>FileSure</FileSureLink></td>
          </>
        )}
      </tr>
      {row.status !== 'invalid' && row.notes.map(note => (
        <tr role="row" className="extra" key={note}><td role="cell" colSpan={9} className="wide">{note}</td></tr>
      ))}
    </>
  )
}

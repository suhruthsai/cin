import type { Row } from '../rules/check'
import { kindWords, listedWords, stateWords, STATUS_WORDS } from './words'

const HEAD = ['Line', 'Pasted', 'Number', 'Result', 'Company or LLP', 'Listed or unlisted', 'State', 'Year of incorporation', 'Company type', 'Notes']

/** Excel runs a cell that starts with = + - or @ as a formula. A leading ' keeps it as plain text. */
function cell(value: string | number): string {
  const text = String(value)
  return `"${(/^\s*[=+\-@]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`
}

export function toCsv(rows: Row[]): string {
  const lines = rows.map(row => {
    const f = row.facts
    const details = f ? [listedWords(f), stateWords(f), f.year, f.type]
      : row.kind === 'LLPIN' && row.status === 'valid' ? ["Doesn't apply to LLPs", 'Not in an LLPIN', 'Not in an LLPIN', 'LLP']
      : ['', '', '', '']
    const notes = [
      ...row.problems.map(p => p.message), ...row.notes,
      row.suggestion ? `Suggested fix: ${row.suggestion}` : '',
      row.sameAsLine ? `Same as line ${row.sameAsLine}` : '',
    ].filter(Boolean).join(' ')
    return [row.line, row.pasted, row.number, STATUS_WORDS[row.status], kindWords(row), ...details, notes]
  })
  // The first character tells Excel to read the file as UTF-8.
  return '\uFEFF' + [HEAD, ...lines].map(line => line.map(cell).join(',')).join('\r\n') + '\r\n'
}

export function downloadCsv(rows: Row[]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: 'cin-check.csv' })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

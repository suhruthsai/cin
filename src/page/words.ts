// The words shown to people, shared by the page and the CSV download.
import type { Facts, Result, Status } from '../rules/check'

export const STATUS_WORDS: Record<Status, string> = { valid: 'Valid', check: 'Valid, worth checking', invalid: 'Not valid' }

export const kindWords = (r: Result) => (r.kind === 'CIN' ? 'Company' : r.kind === 'LLPIN' ? 'LLP' : 'Neither')
export const listedWords = (f: Facts) => (f.listed ? 'Listed' : 'Unlisted')
export const stateWords = (f: Facts) => (f.office ? `${f.state} (${f.office})` : f.state)

/** "A listed public company in Maharashtra, incorporated in 1973." */
export function sentence(f: Facts): string {
  const type = f.type.charAt(0).toLowerCase() + f.type.slice(1)
  return `${f.listed ? 'A listed' : 'An unlisted'} ${type} in ${stateWords(f)}, incorporated in ${f.year}.`
}

export const filesureLink = (number: string) => `https://www.filesure.in/search?q=${encodeURIComponent(number)}`

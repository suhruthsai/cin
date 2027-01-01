// Turns pasted text into plain answers. Nothing in this folder knows about the page,
// so the same rules could sit behind an API or a bulk upload.
//
//   paste -> clean -> find -> identify -> check -> result

import { CODES_CHECKED_ON, STATE_MIXUPS, STATES, TYPES } from './codes'

export type Status = 'valid' | 'check' | 'invalid'

export interface Problem {
  message: string
  /** Where the problem is inside `Result.number`: from (included) to (not included). */
  from?: number
  to?: number
}

export interface Facts {
  listed: boolean
  industryCode: string
  state: string
  stateCode: string
  office?: string
  year: number
  type: string
  typeCode: string
  registrationNumber: string
}

export interface Result {
  kind: 'CIN' | 'LLPIN' | 'other'
  status: Status
  /** The tidied number, or the text as it was pasted when it isn't one. */
  number: string
  problems: Problem[]
  notes: string[]
  /** Offered only when exactly one correction makes the whole number valid. */
  suggestion?: string
  /** Only for CINs that pass. An LLPIN has none of this inside it. */
  facts?: Facts
}

export interface Row extends Result {
  line: number
  pasted: string
  sameAsLine?: number
}

const EARLIEST_YEAR = 1850 // India's first law for registering companies

/** The six parts of a CIN, in order. */
export const PARTS = [
  { key: 'listing', name: 'first letter', holds: 'letter', length: 1 },
  { key: 'industry', name: 'industry code', holds: 'digit', length: 5 },
  { key: 'state', name: 'state code', holds: 'letter', length: 2 },
  { key: 'year', name: 'year', holds: 'digit', length: 4 },
  { key: 'type', name: 'company type code', holds: 'letter', length: 3 },
  { key: 'registration', name: 'registration number', holds: 'digit', length: 6 },
] as const

type Holds = 'letter' | 'digit'

const CIN_SHAPE: Holds[] = PARTS.flatMap(p => Array<Holds>(p.length).fill(p.holds))
const LLPIN_SHAPE: Holds[] = ['letter', 'letter', 'letter', 'digit', 'digit', 'digit', 'digit']

const LOOKS_LIKE_DIGIT: Record<string, string> = { O: '0', Q: '0', D: '0', I: '1', L: '1', Z: '2', S: '5', G: '6', B: '8' }
const LOOKS_LIKE_LETTERS: Record<string, string> = { 0: 'ODQ', 1: 'IL', 2: 'Z', 5: 'S', 6: 'G', 8: 'B' }

const GAP = '[ ./-]?'
const FIND_CIN = new RegExp(
  `(?<![A-Z0-9])${['[A-Z]', '\\d{5}', '[A-Z]{2}', '\\d{4}', '[A-Z]{3}', '\\d{6}'].join(GAP)}(?![A-Z0-9])`, 'g')
const FIND_LLPIN = /(?<![A-Z0-9-])[A-Z]{3}-?\d{4}(?![A-Z0-9-])/g
const LABEL = /^[^A-Z0-9]*(?:CIN|LLPIN|GSTIN|GST|PAN|DIN|FCRN)\b[\s:#.-]*(?:(?:NO|NUMBER)\b[\s:#.-]*)?/
const SEPARATORS = /[\s\-./,'"*_;:()]/g
/** Anything that can sit between two characters of one number: separators, other dashes and invisible characters. */
const ANY_GAP = String.raw`[\s\-./,'"*_;:()\u2010-\u2015\u2212\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]*`
const SIX_GROUPS = /^([A-Z]+)(\d+)([A-Z]+)(\d+)([A-Z]+)(\d+)$/
const NEARLY_A_CIN = /^[A-Z]\d{4,6}[A-Z]{1,4}\d{3,5}[A-Z]{2,4}\d{5,7}$/

const isDigit = (ch: string) => ch >= '0' && ch <= '9'
const countDigits = (s: string) => s.replace(/\D/g, '').length
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

// ---------- public functions ----------

/** The current year in India, wherever the visitor is. */
export function yearInIndia(now = new Date()): number {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric' }).format(now))
}

/** Checks a whole pasted list. Blank lines are skipped, and repeats point back to the first one. */
export function checkList(text: string, currentYear = yearInIndia()): Row[] {
  const firstSeen = new Map<string, number>()
  return text.split(/\r\n|\r|\n/).flatMap((pasted, i) =>
    checkLine(pasted, currentYear).map(result => {
      const line = i + 1
      const sameAsLine = firstSeen.get(result.number)
      if (sameAsLine === undefined) firstSeen.set(result.number, line)
      return { ...result, line, pasted, sameAsLine }
    }))
}

/** Checks one line. A line can hold more than one number, or none. */
export function checkLine(pasted: string, currentYear = yearInIndia()): Result[] {
  const text = clean(pasted)
  if (!text) return []

  const cins = [...text.matchAll(FIND_CIN)]
  // "L17110 XXX1973 PLC 019786" is one broken CIN, not an LLPIN called XXX-1973.
  if (!cins.length && NEARLY_A_CIN.test(squash(text))) return [identify(text, pasted, currentYear)]

  const withoutCins = text.replace(FIND_CIN, found => ' '.repeat(found.length))
  const found = [...cins, ...withoutCins.matchAll(FIND_LLPIN)].sort((a, b) => a.index - b.index)
  if (!found.length) return [identify(text, pasted, currentYear)]

  const results = found.map(({ 0: match }) => {
    const number = match.replace(/[^A-Z0-9]/g, '')
    return number.length === 21 ? checkCin(splitEvenly(number), currentYear) : validLlpin(number)
  })
  // Something else on the line that looks like a broken CIN deserves an answer too.
  const leftovers = withoutCins.replace(FIND_LLPIN, ' ').split(/[\s,;|]+/)
    .filter(t => t.length >= 15 && t.length < 40 && countDigits(t) >= 6 && /[A-Z]/.test(t))
  return [...results, ...leftovers.map(t => identify(t, t, currentYear))]
}

/**
 * Puts a fix into a pasted line and leaves the rest of the line alone.
 * `number` has no spaces or dashes, but the line may, so they're allowed between its characters.
 */
export function applyFix(pasted: string, number: string, fix: string): string {
  const characters = [...number.replace(/[^A-Z0-9]/g, '')].join(ANY_GAP)
  const spacedOut = new RegExp(`(?<![A-Z0-9])${characters}(?![A-Z0-9])`, 'i')
  // The tidied line is for full-width letters and digits, which only match once they're ordinary ones.
  const line = [pasted, tidy(pasted)].find(text => spacedOut.test(text))
  return line === undefined ? fix : line.replace(spacedOut, () => fix)
}

// ---------- clean ----------

/** Ordinary letters, digits, spaces and hyphens, and no invisible characters. */
function tidy(text: string): string {
  return text.normalize('NFKC')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s+/g, ' ').trim()
}

const clean = (text: string) => tidy(text).toUpperCase()

const squash = (text: string) => text.replace(LABEL, '').replace(SEPARATORS, '')

// ---------- identify: no clean match, so work out what it was meant to be ----------

function identify(text: string, pasted: string, currentYear: number): Result {
  const whole = squash(text)
  const other = (message: string): Result =>
    ({ kind: 'other', status: 'invalid', number: pasted.trim(), problems: [{ message }], notes: [] })

  if (/^[A-Z]{3}\d{4}$/.test(whole)) return validLlpin(whole)
  if (/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(whole)) return other('This looks like a GSTIN (a tax number), not a CIN.')
  if (/^[A-Z]{5}\d{4}[A-Z]$/.test(whole)) return other('This looks like a PAN (a tax number), not a CIN.')
  if (/^F\d{5}$/.test(whole)) return other('This looks like a foreign company number (FCRN), not a CIN.')
  if (/^\d{8}$/.test(whole)) return other("This looks like a DIN (a director's number), not a CIN.")

  const words = text.split(/[\s,;|]+/)
    .filter(w => /\d/.test(w) && /[A-Z]/.test(w))
    .map(w => w.replace(SEPARATORS, ''))
    .sort((a, b) => b.length - a.length)
  const candidates = [...words.slice(0, 5), whole]

  for (const candidate of candidates) {
    const parts = split(candidate)
    if (parts) return checkCin(parts, currentYear)
  }
  for (const candidate of candidates) {
    const llpin = brokenLlpin(candidate)
    if (llpin) return llpin
  }

  const brokenCin = (number: string, message: string): Result =>
    ({ kind: 'CIN', status: 'invalid', number, problems: [{ message }], notes: [] })
  for (const candidate of candidates) {
    if (/^\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(candidate))
      return brokenCin(candidate, 'The first letter is missing. It should be L (listed) or U (unlisted).')
    if (/[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/.test(candidate))
      return brokenCin(candidate, "There's extra text joined to this number. Put each number on its own line.")
    const letters = candidate.replace(/[^A-Z]/g, '').length
    if (candidate.length >= 12 && candidate.length < 40 && letters >= 3 && countDigits(candidate) >= 6) {
      const stray = candidate.match(/[^A-Z0-9]/)?.[0]
      if (stray) return brokenCin(candidate, `“${stray}” can't be part of a CIN. It has only letters and digits.`)
      if (candidate.length !== 21) return brokenCin(candidate, `This has ${candidate.length} characters. A CIN has 21.`)
      return brokenCin(candidate, "The letters and digits aren't in the right places for a CIN.")
    }
  }
  return other("This isn't a CIN or LLPIN.")
}

// ---------- CIN ----------

/** Cuts at the fixed positions: 1, 5, 2, 4, 3 and 6 characters. */
function splitEvenly(number: string): string[] {
  let at = 0
  return PARTS.map(p => number.slice(at, (at += p.length)))
}

/** Finds the six parts even when one is too long, too short, or has a look-alike in it. */
function split(text: string): string[] | undefined {
  if (text.length >= 40 || !/^[A-Z0-9]+$/.test(text)) return undefined
  const misplaced = text.length === 21 ? misplacedIn(text, CIN_SHAPE) : undefined
  if (misplaced && misplaced.length <= 4 && misplaced.every(i => lookAlikes(text[i]!).length)) return splitEvenly(text)
  const groups = text.match(SIX_GROUPS)
  if (groups) return groups.slice(1)
  if (misplaced && misplaced.length <= 4) return splitEvenly(text)
  return undefined
}

function checkCin(parts: string[], currentYear: number): Result {
  const number = parts.join('')
  let from = 0
  const problems = PARTS.flatMap((part, i): Problem[] => {
    const text = parts[i]!
    const start = from
    from += text.length
    if (text.length !== part.length)
      return [{ message: `The ${part.name} has ${plural(text.length, part.holds)} and needs ${part.length}.`, from: start, to: from }]
    const misplaced = [...text].flatMap((ch, j) => (isDigit(ch) === (part.holds === 'digit') ? [] : [wrongCharacter(ch, start + j, part.holds)]))
    if (misplaced.length) return misplaced
    const message = wrongValue(part.key, text, currentYear)
    return message ? [{ message, from: start, to: from }] : []
  })

  if (problems.length) return { kind: 'CIN', status: 'invalid', number, problems, notes: [], suggestion: suggestCin(number, currentYear) }

  const facts = readFacts(parts)
  const oddListing = facts.listed && TYPES[facts.typeCode]!.isPrivate
  return {
    kind: 'CIN', status: oddListing ? 'check' : 'valid', number, problems: [], facts,
    notes: oddListing ? ["The format is right, but it's marked as both listed and private. That's unusual, so check the company's record."] : [],
  }
}

function wrongCharacter(ch: string, index: number, needs: Holds): Problem {
  const options = lookAlikes(ch)
  const hint = options.length === 1 ? ` Did you mean ${options[0]}?` : ''
  return {
    message: `Character ${index + 1} is the ${isDigit(ch) ? 'digit' : 'letter'} ${ch}. This part needs a ${needs}.${hint}`,
    from: index, to: index + 1,
  }
}

/** The part has the right length and the right kind of characters. Is it a real value? */
function wrongValue(key: (typeof PARTS)[number]['key'], text: string, currentYear: number): string | undefined {
  switch (key) {
    case 'listing':
      return 'LU'.includes(text) ? undefined : `The first letter is ${text}. It should be L (listed) or U (unlisted).`
    case 'industry':
      return undefined // The official list has changed several times, so any five digits can be real.
    case 'state': {
      if (STATES[text]) return undefined
      const mixup = STATE_MIXUPS[text]
      if (mixup) return `${mixup.state} is ${mixup.codes.join(' or ')} in a CIN, not ${text}.`
      return `${text} isn't a state code used in CINs. ${hintFor(text, STATES)}`
    }
    case 'year': {
      const year = Number(text)
      if (year === 9999) return "9999 isn't a real year. Some old records use it when the year isn't known."
      if (year > currentYear) return `${year} is in the future.`
      if (year < EARLIEST_YEAR) return `${text} is too early. Companies in India have been registered since ${EARLIEST_YEAR}.`
      return undefined
    }
    case 'type':
      return TYPES[text] ? undefined : `${text} isn't a company type code used in CINs. ${hintFor(text, TYPES)}`
    case 'registration':
      return text === '000000' ? "The registration number can't be all zeros." : undefined
  }
}

/** The one known code made by swapping two neighbouring letters, such as PLC for PCL. */
function unswapped(text: string, known: object): string | undefined {
  if (Object.hasOwn(known, text)) return undefined
  const options = [...text].slice(1)
    .map((ch, i) => text.slice(0, i) + ch + text[i] + text.slice(i + 2))
    .filter(option => Object.hasOwn(known, option))
  return options.length === 1 ? options[0] : undefined
}

function hintFor(text: string, known: object): string {
  const code = unswapped(text, known)
  return code ? `Did you mean ${code}?` : `Our list was last checked on ${CODES_CHECKED_ON}.`
}

function readFacts(parts: string[]): Facts {
  const [listing, industryCode, stateCode, year, typeCode, registrationNumber] = parts as [string, string, string, string, string, string]
  return {
    listed: listing === 'L', industryCode, stateCode, ...STATES[stateCode]!, year: Number(year),
    typeCode, type: TYPES[typeCode]!.name, registrationNumber,
  }
}

/** Tries look-alikes, known state mix-ups and swapped letters. Answers only if exactly one result is valid. */
function suggestCin(number: string, currentYear: number): string | undefined {
  if (number.length !== 21) return undefined
  const state = number.slice(6, 8)
  const type = number.slice(12, 15)
  const states = STATE_MIXUPS[state]?.codes ?? [unswapped(state, STATES) ?? state]
  const starts = states.map(code => number.slice(0, 6) + code + number.slice(8, 12) + (unswapped(type, TYPES) ?? type) + number.slice(15))
  const works = starts.flatMap(s => corrections(s, CIN_SHAPE))
    .filter(option => splitEvenly(option).every((text, i) => !wrongValue(PARTS[i]!.key, text, currentYear)))
  return works.length === 1 ? works[0] : undefined
}

// ---------- LLPIN ----------

const withHyphen = (number: string) => `${number.slice(0, 3)}-${number.slice(3)}`

function validLlpin(number: string): Result {
  return { kind: 'LLPIN', status: 'valid', number: withHyphen(number.replace('-', '')), problems: [], notes: [] }
}

function brokenLlpin(text: string): Result | undefined {
  const broken = (number: string, problems: Problem[], suggestion?: string): Result =>
    ({ kind: 'LLPIN', status: 'invalid', number, problems, notes: [], suggestion })

  const misplaced = text.length === 7 && /^[A-Z0-9]+$/.test(text) ? misplacedIn(text, LLPIN_SHAPE) : []
  const mixedUp = misplaced.length > 0 && misplaced.length <= 2 && misplaced.every(i => lookAlikes(text[i]!).length)
  // "AAAA-123" has a letter too many and a digit too few, which the counts below explain better.
  const oneWrong = misplaced.length === 1 && !/^[A-Z]+\d+$/.test(text)
  if (mixedUp || oneWrong) {
    const options = corrections(text, LLPIN_SHAPE)
    return broken(withHyphen(text),
      misplaced.map(i => wrongCharacter(text[i]!, i < 3 ? i : i + 1, LLPIN_SHAPE[i]!)),
      options.length === 1 ? withHyphen(options[0]!) : undefined)
  }

  const [, letters = '', digits = ''] = text.match(/^([A-Z]{1,5})(\d{1,6})$/) ?? []
  const difference = Math.abs(letters.length - 3) + Math.abs(digits.length - 4)
  if (!letters || difference === 0 || difference > 2) return undefined
  const problems: Problem[] = []
  if (letters.length !== 3)
    problems.push({ message: `The first part has ${plural(letters.length, 'letter')} and needs 3.`, from: 0, to: letters.length })
  if (digits.length !== 4)
    problems.push({ message: `The last part has ${plural(digits.length, 'digit')} and needs 4.`, from: letters.length + 1, to: letters.length + 1 + digits.length })
  return broken(`${letters}-${digits}`, problems)
}

// ---------- look-alikes, such as O and 0 ----------

function lookAlikes(ch: string): string[] {
  return isDigit(ch) ? [...(LOOKS_LIKE_LETTERS[ch] ?? '')] : [...(LOOKS_LIKE_DIGIT[ch] ?? '')]
}

/** Positions that hold a letter where a digit belongs, or the other way round. */
function misplacedIn(text: string, shape: Holds[]): number[] {
  return shape.flatMap((holds, i) => (isDigit(text[i]!) === (holds === 'digit') ? [] : [i]))
}

/** Every way to put a look-alike into each misplaced position. At most four are ever misplaced. */
function corrections(text: string, shape: Holds[]): string[] {
  const misplaced = misplacedIn(text, shape)
  if (misplaced.length > 4) return []
  return misplaced.reduce(
    (options, i) => options.flatMap(o => lookAlikes(text[i]!).map(ch => o.slice(0, i) + ch + o.slice(i + 1))), [text])
}

import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { applyFix, checkLine, checkList, yearInIndia } from '../src/rules/check'
import { STATES, TYPES } from '../src/rules/codes'
import { tricky } from './tricky'

const YEAR = 2026
const real = readFileSync(new URL('../real-cins.txt', import.meta.url), 'utf8').trim().split(/\r?\n/)
const one = (input: string, year = YEAR) => {
  const [first] = checkLine(input, year)
  if (!first) throw new Error(`no result for ${input}`)
  return first
}
const reasons = (input: string) => checkLine(input, YEAR).flatMap(r => r.problems.map(p => p.message)).join(' ')

describe.each(Object.entries(tricky))('%s', (_, cases) => {
  it.each(cases)('%j', (input, statuses, reason, suggestion) => {
    const results = checkLine(input, YEAR)
    expect(results.map(r => r.status)).toEqual(statuses)
    for (const words of [reason ?? []].flat()) expect(reasons(input)).toContain(words)
    if (suggestion) expect(results.map(r => r.suggestion)).toContain(suggestion)
  })
})

describe('what a number means', () => {
  it('reads every fact in a CIN', () => {
    expect(one('L17110MH1973PLC019786')).toMatchObject({
      kind: 'CIN', status: 'valid', number: 'L17110MH1973PLC019786', problems: [],
      facts: { listed: true, state: 'Maharashtra', year: 1973, type: 'Public company' },
    })
  })
  it('names the office where a state has several', () => {
    expect(one('U58200PN2026PTC253998').facts).toMatchObject({ state: 'Maharashtra', office: 'Pune' })
  })
  it('claims no state, year or type for an LLP', () => {
    const llp = one('aaa1234')
    expect(llp).toMatchObject({ kind: 'LLPIN', status: 'valid', number: 'AAA-1234' })
    expect(llp.facts).toBeUndefined()
  })
  it('lists every problem, not only the first', () => {
    expect(one('X17110XX1973ABC019786').problems).toHaveLength(3)
  })
  it('points at the exact character', () => {
    expect(one('L17110MH1973PLCO19786').problems[0]).toMatchObject({ from: 15, to: 16 })
  })
  it('never suggests a number that is itself not valid', () => {
    for (const [input] of Object.values(tricky).flat())
      for (const r of checkLine(input, YEAR))
        if (r.suggestion) expect(one(r.suggestion).status).not.toBe('invalid')
  })
})

describe('applying a fix', () => {
  const fixAll = (line: string) => {
    const broken = checkLine(line, YEAR).find(r => r.suggestion)
    if (!broken) throw new Error(`no fix offered for ${line}`)
    return applyFix(line, broken.number, broken.suggestion!)
  }
  it.each([
    ['another number', 'U40109PB2010SGC033813, L17110-MH-1973-PLC-O19786', 'U40109PB2010SGC033813, L17110MH1973PLC019786'],
    ['a company name', 'Reliance Mumbai L17110/MH/1973/PLC/O19786 (old)', 'Reliance Mumbai L17110MH1973PLC019786 (old)'],
    ['long dashes', 'Reliance L17110\u2013MH\u20131973\u2013PLC\u2013O19786', 'Reliance L17110MH1973PLC019786'],
    ['full-width characters', 'Reliance \uFF2C17110MH1973PLCO19786', 'Reliance L17110MH1973PLC019786'],
    ['an LLPIN without a hyphen', 'Our LLP is aaa12o4, Pune', 'Our LLP is AAA-1204, Pune'],
  ])('keeps the rest of the line: %s', (_, line, fixed) => expect(fixAll(line)).toBe(fixed))
  it('never loses a number, whatever the tricky input', () => {
    let fixes = 0
    for (const [input] of Object.values(tricky).flat())
      for (const broken of checkLine(input, YEAR).filter(r => r.suggestion)) {
        const after = checkLine(applyFix(input, broken.number, broken.suggestion!), YEAR).map(r => r.number)
        expect(after).toContain(broken.suggestion)
        expect(after).toHaveLength(checkLine(input, YEAR).length)
        fixes++
      }
    expect(fixes).toBeGreaterThan(5)
  })
})

describe('how the code is arranged', () => {
  it('keeps the rules free of page code and outside packages', () => {
    const folder = new URL('../src/rules/', import.meta.url)
    const imports = readdirSync(folder).flatMap(file =>
      [...readFileSync(new URL(file, folder), 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map(m => m[1]!))
    expect(imports).toContain('./codes')
    expect(imports.filter(path => !/^\.\/[\w-]+$/.test(path))).toEqual([])
  })
})

describe('years', () => {
  it('accepts a 2027 number once 2027 starts', () => {
    expect(one('U72200KA2027PTC123456', 2026).status).toBe('invalid')
    expect(one('U72200KA2027PTC123456', 2027).status).toBe('valid')
  })
  it('uses the date in India, not on the server or laptop', () => {
    expect(yearInIndia(new Date('2026-12-31T18:29:00Z'))).toBe(2026)
    expect(yearInIndia(new Date('2026-12-31T18:31:00Z'))).toBe(2027)
  })
})

describe('real companies', () => {
  it('accepts all of them', () => {
    expect(real).toHaveLength(343)
    expect(real.filter(cin => one(cin).status !== 'valid')).toEqual([])
  })
  it('has a real company behind every code we accept', () => {
    expect(Object.keys(STATES).filter(c => !real.some(cin => cin.slice(6, 8) === c))).toEqual([])
    expect(Object.keys(TYPES).filter(c => !real.some(cin => cin.slice(12, 15) === c))).toEqual([])
    expect([Object.keys(STATES).length, Object.keys(TYPES).length]).toEqual([47, 13])
  })
})

describe('typing mistakes made in every position of every real CIN', () => {
  const swap: Record<string, string> = { 0: 'O', 1: 'I', 2: 'Z', 5: 'S', 6: 'G', 8: 'B', O: '0', I: '1', L: '1', Z: '2', S: '5', G: '6', B: '8' }
  const places = real.flatMap(cin => [...cin].map((ch, i) => ({ cin, ch, before: cin.slice(0, i), after: cin.slice(i + 1) })))

  it('catches every missing character', () => {
    expect(places.filter(p => one(p.before + p.after).status !== 'invalid')).toEqual([])
  })
  it('catches every character typed twice', () => {
    expect(places.filter(p => one(p.before + p.ch + p.ch + p.after).status !== 'invalid')).toEqual([])
  })
  it('catches every letter and digit mix-up, and suggests the right number', () => {
    const mixed = places.filter(p => swap[p.ch]).map(p => ({ ...p, result: one(p.before + swap[p.ch] + p.after) }))
    expect(mixed.filter(p => p.result.status !== 'invalid')).toEqual([])
    expect(mixed.filter(p => p.result.suggestion && p.result.suggestion !== p.cin)).toEqual([])
    expect(mixed.filter(p => p.result.suggestion === p.cin).length / mixed.length).toBeGreaterThan(0.99)
  })
})

/** Processor time, not clock time, so a busy computer can't fail the test. */
function millisecondsUsed(work: () => void) {
  const before = process.cpuUsage()
  work()
  const used = process.cpuUsage(before)
  return (used.user + used.system) / 1000
}

describe('lists', () => {
  it('keeps line numbers, skips blank lines and spots repeats', () => {
    const rows = checkList('L17110MH1973PLC019786\n\nAAA-1234\r\nl17110mh1973plc019786\nnope', YEAR)
    expect(rows.map(r => [r.line, r.status, r.sameAsLine])).toEqual([
      [1, 'valid', undefined], [3, 'valid', undefined], [4, 'valid', 1], [5, 'invalid', undefined],
    ])
  })
  it('checks 50,000 lines quickly', () => {
    const text = Array.from({ length: 50_000 }, (_, i) => real[i % real.length]).join('\n')
    expect(millisecondsUsed(() => expect(checkList(text, YEAR)).toHaveLength(50_000))).toBeLessThan(3000)
  })
  it.each([['letters', 'A'], ['digits', '1'], ['mixed', 'A1'], ['spaces and dashes', '- '], ['CINs stuck together', 'L17110MH1973PLC019786'], ['spaced letters', 'A ']])(
    'survives one enormous line of %s', (_, piece) => {
      const text = piece.repeat(Math.ceil(1_000_000 / piece.length))
      expect(millisecondsUsed(() => checkLine(text, YEAR))).toBeLessThan(3000)
    })
})

import { expect, it } from 'vitest'
import { toCsv } from '../src/page/csv'
import { checkList } from '../src/rules/check'

const lines = (text: string) => toCsv(checkList(text, 2026)).replace(/^\uFEFF/, '').trimEnd().split('\r\n')

it('uses the same words as the page', () => {
  const [head, reliance, llp] = lines('L17110MH1973PLC019786\nAAA-1234')
  expect(head).toBe('"Line","Pasted","Number","Result","Company or LLP","Listed or unlisted","State","Year of incorporation","Company type","Notes"')
  expect(reliance).toBe('"1","L17110MH1973PLC019786","L17110MH1973PLC019786","Valid","Company","Listed","Maharashtra","1973","Public company",""')
  expect(llp).toContain('"AAA-1234","Valid","LLP"')
})
it('stops pasted text running as a formula in Excel', () => {
  for (const risky of ['=HYPERLINK("http://x")', '+1+1', '-1+1', '@SUM(A1)', ' =1+1'])
    expect(lines(risky)[1]).toMatch(/^"1","'/)
})
it('keeps quotes and commas inside one cell', () => {
  expect(lines('say "hi", ok')[1]).toContain('"say ""hi"", ok"')
})
it('explains unusual numbers, likely fixes and repeats', () => {
  const [, unusual, broken, repeat] = lines('L01631KA2010PTC096843\nL17110MH1973PLCO19786\nL01631KA2010PTC096843')
  expect(unusual).toContain('"Valid, worth checking"')
  expect(unusual).toContain('marked as both listed and private')
  expect(broken).toContain('Suggested fix: L17110MH1973PLC019786')
  expect(repeat).toContain('Same as line 1')
})

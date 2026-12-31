import type { Status } from '../src/rules/check'

/** What gets pasted, the answer(s) we expect, words the reason must contain, and the fix we should suggest. */
export type Tricky = [input: string, statuses: Status[], reason?: string | string[], suggestion?: string]

const RELIANCE = 'L17110MH1973PLC019786'

export const tricky: Record<string, Tricky[]> = {
  'messy but fine': [
    ['l17110mh1973plc019786', ['valid']],
    ['L17110 MH 1973 PLC 019786', ['valid']],
    ['L-17110-MH-1973-PLC-019786', ['valid']],
    ['CIN: L17110MH1973PLC019786.', ['valid']],
    ['CIN No. L17110 MH 1973 PLC 019786', ['valid']],
    ['Reliance Industries L17110 MH 1973 PLC 019786 Mumbai', ['valid']],
    ['"L17110MH1973PLC019786",', ['valid']],
    ['[30/12/26, 10:12 AM] Ravi: *L17110MH1973PLC019786*', ['valid']],
    ['Reliance\tL17110MH1973PLC019786\tMumbai', ['valid']],
    ['3) U72900KA2010PTC086596', ['valid']],
    ['\u200eL17110MH1973PLC019786\u200b', ['valid']],
    ['Ｌ１７１１０ＭＨ１９７３ＰＬＣ０１９７８６', ['valid']],
    ['L17110MH1973PLC019786, U62013MH2023PTC411571', ['valid', 'valid']],
    ['aaa1234', ['valid']],
    ['AAA 1234', ['valid']],
    ['ACV–7311', ['valid']],
    ['LLPIN - AAB 1234', ['valid']],
    ['ZZZ-9999', ['valid']],
  ],
  'unusual but real': [
    ['U92200TG2003PTC040966', ['valid']],
    ['L99999MH1863PLC000002', ['valid']],
    ['U00000MH2010PTC123456', ['valid']],
    ['L01631KA2010PTC096843', ['check']],
  ],
  'wrong length': [
    ['L17110MH197PLC019786', ['invalid'], 'The year has 3 digits and needs 4'],
    ['L17110 MH 197 PLC 019786', ['invalid'], 'The year has 3 digits and needs 4'],
    ['L17110MH1973PLC0197866', ['invalid'], 'The registration number has 7 digits and needs 6'],
    ['L17110MH1973PLC01978', ['invalid'], 'The registration number has 5 digits and needs 6'],
    ['L17110MH197PLC0197866', ['invalid'], ['The year has 3 digits', 'The registration number has 7 digits']],
    ['17110MH1973PLC019786', ['invalid'], 'The first letter is missing'],
    ['L17110MH1973PLC019786, U72900KA201PTC086596', ['valid', 'invalid'], 'The year has 3 digits'],
  ],
  'letters and digits mixed up': [
    ['L17110MH1973PLCO19786', ['invalid'], 'Character 16 is the letter O', RELIANCE],
    ['l17110 mh1973plco19786', ['invalid'], 'Character 16 is the letter O', RELIANCE],
    ['LI7110MH1973PLC019786', ['invalid'], 'Character 2 is the letter I', RELIANCE],
    ['117110MH1973PLC019786', ['invalid'], 'Character 1 is the digit 1', RELIANCE],
    ['L17110MH1973P1C019786', ['invalid'], 'Character 14 is the digit 1', RELIANCE],
    ['L17110XX1973PLCO19786', ['invalid'], ['XX', 'Character 16 is the letter O']],
    ['AAA-O123', ['invalid'], 'is the letter O', 'AAA-0123'],
  ],
  'codes that do not exist': [
    ['X17110MH1973PLC019786', ['invalid'], 'L (listed) or U (unlisted)'],
    ['L17110XX1973PLC019786', ['invalid'], "XX isn't a state code"],
    ['L17110MH1973ABC019786', ['invalid'], "ABC isn't a company type code"],
    ['U10409CG2023PTC014626', ['invalid'], 'Chhattisgarh is CT', 'U10409CT2023PTC014626'],
    ['U72200KA2010PTC000000', ['invalid'], 'all zeros'],
    ['X17110XX1973ABC019786', ['invalid'], ['L (listed) or U (unlisted)', 'XX', 'ABC']],
    ['L17110XX197PLC019786', ['invalid'], ['XX', 'The year has 3 digits']],
  ],
  'letters swapped in a code': [
    ['L17110MH1973PCL019786', ['invalid'], "PCL isn't a company type code used in CINs. Did you mean PLC?", RELIANCE],
    ['L17110HM1973PLC019786', ['invalid'], "HM isn't a state code used in CINs. Did you mean MH?", RELIANCE],
    ['L17110HM1973PCLO19786', ['invalid'], ['Did you mean MH?', 'Did you mean PLC?', 'Character 16 is the letter O'], RELIANCE],
  ],
  'impossible years': [
    ['U72200KA1799PTC123456', ['invalid'], '1850'],
    ['U72200KA2027PTC123456', ['invalid'], '2027 is in the future'],
    ['U99999MH9999PLC007536', ['invalid'], "9999 isn't a real year"],
  ],
  'LLPINs with a mistake': [
    ['AAA-123', ['invalid'], 'has 3 digits and needs 4'],
    ['AA-1234', ['invalid'], 'has 2 letters and needs 3'],
    ['AAA-12345', ['invalid'], 'has 5 digits and needs 4'],
    ['AAAA-123', ['invalid'], ['has 4 letters and needs 3', 'has 3 digits and needs 4']],
    ['AAA-12E4', ['invalid'], 'Character 7 is the letter E. This part needs a digit.'],
    ['A7A-1234', ['invalid'], 'Character 2 is the digit 7. This part needs a letter.'],
  ],
  'something else': [
    ['27AAPFU0939F1ZV', ['invalid'], 'GSTIN'],
    ['GSTIN: 27AAPFU0939F1ZV', ['invalid'], 'GSTIN'],
    ['AAPFU0939F', ['invalid'], 'PAN'],
    ['F02441', ['invalid'], 'foreign company'],
    ['01234567', ['invalid'], 'DIN'],
    ['hello', ['invalid'], "isn't a CIN or LLPIN"],
    ['=HYPERLINK("http://x")', ['invalid'], "isn't a CIN or LLPIN"],
    ['<img src=x onerror=alert(1)>', ['invalid'], "isn't a CIN or LLPIN"],
    ['कंपनी', ['invalid'], "isn't a CIN or LLPIN"],
  ],
  'nothing at all': [
    ['', []],
    ['   \t ', []],
  ],
}

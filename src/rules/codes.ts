// The code lists, kept apart from the checks. To accept a new code:
// add one line here and one real company that uses it to real-cins.txt.
// Where each code comes from is written up in EVIDENCE.md.

export const CODES_CHECKED_ON = '30 December 2026'

export interface Place {
  state: string
  /** The registrar's office, for states that have more than one. */
  office?: string
}

export const STATES: Record<string, Place> = {
  AN: { state: 'Andaman and Nicobar Islands' },
  AP: { state: 'Andhra Pradesh' },
  AR: { state: 'Arunachal Pradesh' },
  AS: { state: 'Assam' },
  BR: { state: 'Bihar' },
  CH: { state: 'Chandigarh' },
  CT: { state: 'Chhattisgarh' },
  DN: { state: 'Dadra and Nagar Haveli and Daman and Diu' },
  DD: { state: 'Dadra and Nagar Haveli and Daman and Diu' },
  DL: { state: 'Delhi' },
  DC: { state: 'Delhi', office: 'Delhi-II' },
  GA: { state: 'Goa' },
  GJ: { state: 'Gujarat' },
  HR: { state: 'Haryana' },
  HP: { state: 'Himachal Pradesh' },
  JK: { state: 'Jammu and Kashmir' },
  JH: { state: 'Jharkhand' },
  KA: { state: 'Karnataka' },
  KL: { state: 'Kerala' },
  LH: { state: 'Ladakh' },
  LD: { state: 'Lakshadweep' },
  MP: { state: 'Madhya Pradesh' },
  MH: { state: 'Maharashtra' },
  PN: { state: 'Maharashtra', office: 'Pune' },
  MR: { state: 'Maharashtra', office: 'Mumbai-II' },
  ME: { state: 'Maharashtra', office: 'Nagpur' },
  MN: { state: 'Manipur' },
  ML: { state: 'Meghalaya' },
  MZ: { state: 'Mizoram' },
  NL: { state: 'Nagaland' },
  OD: { state: 'Odisha' },
  OR: { state: 'Odisha' },
  PY: { state: 'Puducherry' },
  PB: { state: 'Punjab' },
  RJ: { state: 'Rajasthan' },
  SK: { state: 'Sikkim' },
  TN: { state: 'Tamil Nadu' },
  TZ: { state: 'Tamil Nadu', office: 'Coimbatore' },
  TS: { state: 'Telangana' },
  TG: { state: 'Telangana' },
  TR: { state: 'Tripura' },
  UP: { state: 'Uttar Pradesh' },
  UW: { state: 'Uttar Pradesh', office: 'Uttar Pradesh-II' },
  UT: { state: 'Uttarakhand' },
  UR: { state: 'Uttarakhand' },
  WB: { state: 'West Bengal' },
  WR: { state: 'West Bengal', office: 'Kolkata-II' },
}

/** Everyday abbreviations that people use, but that CINs don't. */
export const STATE_MIXUPS: Record<string, { state: string; codes: string[] }> = {
  CG: { state: 'Chhattisgarh', codes: ['CT'] },
  LA: { state: 'Ladakh', codes: ['LH'] },
  UK: { state: 'Uttarakhand', codes: ['UR', 'UT'] },
}

export interface CompanyType {
  name: string
  /** Private companies aren't normally listed, so "listed" plus "private" is worth a second look. */
  isPrivate?: boolean
}

export const TYPES: Record<string, CompanyType> = {
  PTC: { name: 'Private company', isPrivate: true },
  PLC: { name: 'Public company' },
  OPC: { name: 'One-person company', isPrivate: true },
  NPL: { name: 'Not-for-profit company (Section 8)' },
  GOI: { name: 'Central government company' },
  SGC: { name: 'State government company' },
  FTC: { name: 'Private company with a foreign parent', isPrivate: true },
  FLC: { name: 'Public company with a foreign parent' },
  PLN: { name: 'Nidhi company' },
  GAP: { name: 'Public company limited by guarantee' },
  GAT: { name: 'Private company limited by guarantee', isPrivate: true },
  ULL: { name: 'Public company with unlimited liability' },
  ULT: { name: 'Private company with unlimited liability', isPrivate: true },
}

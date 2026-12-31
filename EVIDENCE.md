# Evidence for the CIN checker plan

> Checked by Claude on 30 December 2026. **Opened** means Claude read a page that shows the number. **Seen** means the number appeared only in a search result's link or summary.

The 343 real CINs used below are in [real-cins.txt](real-cins.txt). When the checker is finished, paste that whole file into it. Every line should come back valid.

## 1. What version 1 got wrong

| Version 1 said | What's true | How it came to light |
|---|---|---|
| There's no official list of codes | General Circular 12/2000 lists 35 state codes and 11 company types | A new search for the original rules |
| A typical published list would reject 17 of 40 real numbers | Claude had built that list itself. Section 5 compares real published lists | Re-reading how the number was made |
| 17 codes had no real example | All 47 state codes and 13 company types now have one | Searching for each missing code |
| An LLPIN that doesn't start with A is worth checking | A guess from a few examples. Dropped, so `ZZZ-9999` is now valid | Asking what the rule was based on |
| Nobody knew if a FileSure link works from a number alone | `filesure.in/search?q=` plus a CIN or LLPIN goes to that company's address | Trying it with one of each |
| The chat export was ready to use | It would have shown the app's automatic summary as if you had typed it. Fixed and tested on this chat | Testing it on a long chat |
| Toyota Financial Services India has bonds on the NSE | It couldn't be confirmed, so it's gone | Trying to re-check it |

## 2. Where the rules come from

- **Structure, 35 state codes and 11 company types:** [General Circular 12/2000](https://groups.google.com/g/csmysore/c/IJXKiKugJII), dated 25 October 2000, from the Department of Company Affairs. It covers companies registered from 1 November 2000 and says a CIN has no spaces or hyphens. Claude read a copy posted on a public forum, not the government's own page.
- **All 47 state codes:** [Falcon Ebiz's guide](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html), updated 22 November 2026. It says the five newest codes began on 16 February 2026, and names notification S.O. 4850(E) of 23 October 2025. It also says companies registered earlier keep their CINs.
- **LLPIN:** [IncorpX's guide](https://www.incorpx.io/blog/llpin-llp-identification-number) describes three letters, a hyphen and four digits, with no state, year or type inside.
- **Earliest year, 1850:** India's first company registration law, according to [iPleaders](https://blog.ipleaders.in/history-of-the-company-legislations/).
- **No industry names:** the circular uses the 1998 industry list. In the [2008 list](https://worldoftaxonomy.com/codes/nic_2008/17), division 17 is paper, which would be wrong for Reliance (17110).

## 3. State codes: 47 codes for 36 states and union territories

27 examples were opened and 20 were seen.

| Code | Place (office) | First listed | A real CIN | Checked |
|---|---|---|---|---|
| AN | Andaman and Nicobar Islands | 2000 circular | [U74999AN1988SGC000028](https://www.tofler.in/andaman-and-nicobar-islands-integrated-development-corporation-limited/company/U74999AN1988SGC000028) | Seen |
| AP | Andhra Pradesh | 2000 circular | [U17010AP2026PTC125045](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| AR | Arunachal Pradesh | 2000 circular | [U70109AR2018SGC013532](https://www.tofler.in/itanagar-smart-city-development-corporation-limited/company/U70109AR2018SGC013532) | Seen |
| AS | Assam | 2000 circular | [U40109AS2003SGC007242](https://www.tofler.in/assam-power-distribution-company-limited/company/U40109AS2003SGC007242) | Seen |
| BR | Bihar | 2000 circular | [U68200BR2026PTC083877](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| CH | Chandigarh | 2000 circular | [U51909CH2008PTC031395](https://www.indiafilings.com/search/cine-city-photo-equipments-private-limited-cin-U51909CH2008PTC031395) | Seen |
| CT | Chhattisgarh | 2000 circular | [U10409CT2023PTC014626](https://www.tofler.in/raipur-solvex-india-private-limited/company/U10409CT2023PTC014626) | Opened |
| DN | Dadra and Nagar Haveli and Daman and Diu | 2000 circular | [U40101DN2022GOI005707](https://www.tofler.in/dadra-and-nagar-haveli-and-daman-and-diu-power-distribution-corporation-limited/company/U40101DN2022GOI005707) | Opened |
| DD | Dadra and Nagar Haveli and Daman and Diu | 2000 circular | [U55101DD2007PTC004658](https://www.tofler.in/daman-hospitality-private-limited/company/U55101DD2007PTC004658) | Seen |
| DL | Delhi | 2000 circular | [U27320DL2026PTC465070](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| DC | Delhi (Delhi-II) | February 2026 | [U47912DC2026OPC470106](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| GA | Goa | 2000 circular | [U24222GA2005PTC003951](https://www.tofler.in/goa-paints-and-allied-products-private-limited/company/U24222GA2005PTC003951) | Seen |
| GJ | Gujarat | 2000 circular | [U49230GJ2026PTC175846](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| HR | Haryana | 2000 circular | [U55109HR2026PTC143687](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| HP | Himachal Pradesh | 2000 circular | [U31909HP1997PTC019635](https://www.indiafilings.com/search/vallabh-stampings-private-limited-cin-U31909HP1997PTC019635) | Seen |
| JK | Jammu and Kashmir | 2000 circular | [U73100JK2026PTC018986](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| JH | Jharkhand | 2000 circular | [U62099JH2026PTC027549](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| KA | Karnataka | 2000 circular | [U74900KA2011FLC058752](https://www.tofler.in/toyota-financial-services-india-limited/company/U74900KA2011FLC058752) | Opened |
| KL | Kerala | 2000 circular | [U65990KL2020PLN062944](https://www.tofler.in/mbn-nidhi-limited/company/U65990KL2020PLN062944) | Opened |
| LH | Ladakh | Later | [U63000LH2022PTC011288](https://qorpiq.com/company/kailash-expeditions-private-limited/U63000LH2022PTC011288) | Seen |
| LD | Lakshadweep | 2000 circular | [U05004LD1987GOI004937](https://www.falconebiz.com/company/LAKSHADWEEP-DEVELOPMENT-CORPORATION-LIMITED-U05004LD1987GOI004937) | Seen |
| MP | Madhya Pradesh | 2000 circular | [U96010MP2026OPC083218](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| MH | Maharashtra | 2000 circular | [L99999MH1863PLC000002](https://www.tofler.in/bombay-burmah-trading-corporation-limited/company/L99999MH1863PLC000002) | Opened |
| PN | Maharashtra (Pune) | Later | [U58200PN2026PTC253998](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| MR | Maharashtra (Mumbai-II) | February 2026 | [U38210MR2026PTC475162](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| ME | Maharashtra (Nagpur) | February 2026 | [U46301ME2026PTC474277](https://www.falconebiz.com/company/CRONUS-GLOBALTRADE-PRIVATE-LIMITED-U46301ME2026PTC474277) | Seen |
| MN | Manipur | 2000 circular | [U65990MN2021PLN014342](https://www.zaubacorp.com/company/U65990MN2021PLN014342) | Seen |
| ML | Meghalaya | 2000 circular | [U40101ML2009SGC008374](https://www.tofler.in/meghalaya-energy-corporation-limited/company/U40101ML2009SGC008374) | Seen |
| MZ | Mizoram | 2000 circular | [U72900MZ2019PTC013353](https://www.tofler.in/lalat-internet-service-private-limited/company/U72900MZ2019PTC013353) | Seen |
| NL | Nagaland | 2000 circular | [U15531NL1984PTC002172](https://www.tofler.in/nagaland-beverages-pvt-ltd/company/U15531NL1984PTC002172) | Seen |
| OD | Odisha | Later | [U43212OD2023SGC042312](https://www.tofler.in/odisha-fibre-net-limited/company/U43212OD2023SGC042312) | Opened |
| OR | Odisha | 2000 circular | [U91110OR1964GAP000468](https://www.tofler.in/utkal-chamber-of-commerce-and-industry-ltd/company/U91110OR1964GAP000468) | Seen |
| PY | Puducherry | 2000 circular | [U40109PY1993SGC000876](https://www.tofler.in/puducherry-power-corporation-limited/company/U40109PY1993SGC000876) | Seen |
| PB | Punjab | 2000 circular | [U40109PB2010SGC033813](https://tofler.in/punjab-state-power-corporation-limited/company/U40109PB2010SGC033813) | Opened |
| RJ | Rajasthan | 2000 circular | [U10795RJ2026PTC112998](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| SK | Sikkim | 2000 circular | [U74140SK1999PTC013301](https://www.zaubacorp.com/BADA-BAZAAR-ENTERPRISES-PRIVATE-LIMITED-U74140SK1999PTC013301) | Seen |
| TN | Tamil Nadu | 2000 circular | [U73100TN2026PTC191568](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| TZ | Tamil Nadu (Coimbatore) | Later | [U62099TZ2026PTC038601](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| TS | Telangana | Later | [U62013TS2026PTC213884](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| TG | Telangana | Later | [U45309TG2022PTC160490](https://www.tofler.in/manmade-constructions-private-limited/company/U45309TG2022PTC160490) | Opened |
| TR | Tripura | 2000 circular | [U40101TR2004SGC007434](https://www.tofler.in/tripura-state-electricity-corporation-limited/company/U40101TR2004SGC007434) | Seen |
| UP | Uttar Pradesh | 2000 circular | [U46497UP2026PTC246163](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| UW | Uttar Pradesh (Uttar Pradesh-II) | February 2026 | [U46413UW2026PTC251164](https://www.taxcaller.com/new-companies/2026-03/) | Opened |
| UT | Uttarakhand | Later | [U74103UT2025PTC018577](https://www.falconebiz.com/company/IBK-PRODUCTIONS-PRIVATE-LIMITED-U74103UT2025PTC018577) | Seen |
| UR | Uttarakhand | 2000 circular | [U65990UR2020PLN010767](https://tofler.in/nityam-nidhi-limited/company/U65990UR2020PLN010767) | Seen |
| WB | West Bengal | 2000 circular | [U91110WB1926GAP005483](https://www.instafinancials.com/company/bharat-chamber-of-commerce-U91110WB1926GAP005483) | Opened |
| WR | West Bengal (Kolkata-II) | February 2026 | [U87300WR2026NPL293211](https://www.taxcaller.com/new-companies/2026-03/) | Opened |

## 4. Company types: 13 codes

OPC and PLN came after the 2000 circular. The other 11 are in it.

| Code | Shown as | A real CIN | What the record says | Checked |
|---|---|---|---|---|
| PTC | Private company | [U10409CT2023PTC014626](https://www.tofler.in/raipur-solvex-india-private-limited/company/U10409CT2023PTC014626) | Raipur Solvex India: private limited company | Opened |
| PLC | Public company | [L99999MH1863PLC000002](https://www.tofler.in/bombay-burmah-trading-corporation-limited/company/L99999MH1863PLC000002) | Bombay Burmah Trading: public limited company | Opened |
| OPC | One-person company | [U96010MP2026OPC083218](https://www.taxcaller.com/new-companies/2026-03/) | Washify India (OPC) Private Limited | Opened |
| NPL | Not-for-profit company (Section 8) | [U87300WR2026NPL293211](https://www.taxcaller.com/new-companies/2026-03/) | Vivekananda Anukul Ashram Foundation | Opened |
| GOI | Central government company | [U40101DN2022GOI005707](https://www.tofler.in/dadra-and-nagar-haveli-and-daman-and-diu-power-distribution-corporation-limited/company/U40101DN2022GOI005707) | A power distribution company: Union government company | Opened |
| SGC | State government company | [U40109PB2010SGC033813](https://tofler.in/punjab-state-power-corporation-limited/company/U40109PB2010SGC033813) | Punjab State Power: state government company | Opened |
| FTC | Private company with a foreign parent | [U74999MH2012FTC226372](https://www.tofler.in/ult-support-services-india-private-limited/company/U74999MH2012FTC226372) | ULT Support Services India: private subsidiary of a foreign company | Opened |
| FLC | Public company with a foreign parent | [U74900KA2011FLC058752](https://www.tofler.in/toyota-financial-services-india-limited/company/U74900KA2011FLC058752) | Toyota Financial Services India: public subsidiary of a foreign company | Opened |
| PLN | Nidhi company | [U65990KL2020PLN062944](https://www.tofler.in/mbn-nidhi-limited/company/U65990KL2020PLN062944) | MBN Nidhi: public Nidhi company | Opened |
| GAP | Public company limited by guarantee | [U91110WB1926GAP005483](https://www.instafinancials.com/company/bharat-chamber-of-commerce-U91110WB1926GAP005483) | Bharat Chamber of Commerce: public, limited by guarantee | Opened |
| GAT | Private company limited by guarantee | [U28991MH1990GAT058245](https://www.tofler.in/association-of-indian-barrel-and-drum-industry/company/U28991MH1990GAT058245) | Association of Indian Barrel and Drum Industry: private, guarantee and association company | Opened |
| ULL | Public company with unlimited liability | [U99999MH1958ULL011199](https://www.tofler.in/ralliwolf-limited/company/U99999MH1958ULL011199) | Ralliwolf: public unlimited company, in a search copy of its page | Seen |
| ULT | Private company with unlimited liability | [U22203MH2007ULT171867](https://www.zaubacorp.com/companies-list/companytype-ULT-company.html) | R.K Pails: in Zaubacorp's list of private companies with unlimited liability | Seen |

**FLC in more detail.** Many guides say FLC means a financial lease company. The circular says it's a public limited foreign company incorporated in India. Tenneco Clean Air India, a car parts maker, shows this clearly: its number was `U29308TN2018FTC126510` as a private company and became `L29308TN2018FLC126510` as a listed public one. Both numbers were seen in search results.

## 5. What published guides print

These five guides define company types. Claude opened each one and compared it with the 343 real CINs.

| Guide | State codes | FLC | PLN (Nidhi) | Real CINs its type list would reject |
|---|---|---|---|---|
| [Falcon Ebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html) | All 47 | Correct | Missing | 8 |
| [Zoop](https://www.zoop.one/blog/cin-corporate-identification-number-guide) | 3 examples | Wrong | Missing | 8 |
| [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained) | 12 common ones | Wrong | Missing | 8 |
| [IndiaFilings](https://www.indiafilings.com/learn/cin-number-meaning) | 3 examples | Wrong | Missing | 13 |
| [InstaFinancials](https://blog.instafinancials.com/2018/07/06/all-about-cin-and-its-structure/) | 1 example | Wrong | Missing | 13 |

The 2000 circular's state list on its own would reject 68 of the 343, because 12 codes were added later.

## 6. Prototype results

- **Real CINs:** 343 of 343 accepted. They cover every state code and company type, and years from 1863 to 2026.
- **Known exception:** five old directory records use the year 9999, such as `U99999MH9999PLC007536`. The prototype rejects them with their own message.
- **Tricky inputs:** 54 of 54 gave the planned answer, reason and suggested fix.
- **Speed on this computer:** 50,000 lines took between 0.6 and 1.9 seconds with the final rules, depending on how many had mistakes. An earlier version of this file said under half a second, which was the prototype's time. With the prototype, a single line of a million characters took under a quarter of a second. A test keeps both under 3 seconds of processor time.

The finished rules were compared with the prototype on 117,755 damaged and scrambled numbers. They gave the same verdict every time.

Every real CIN was also damaged in every position:

| Typing mistake | Caught |
|---|---|
| A character missing or typed twice | 14,406 of 14,406 |
| A letter and a digit mixed up | 3,917 of 3,917, right fix suggested 3,913 times |
| Wrong first letter | 8,232 of 8,575. The misses are L and U swapped |
| Wrong letter in the company type | 25,147 of 25,725 |
| Wrong letter in the state code | 15,156 of 17,150 |
| Wrong digit in the year | 8,481 of 12,348 |
| Wrong digit in the industry code or registration number | 1 of 33,957 |

Claude wrote both the rules and these tests, so they can share the same blind spots. That's why you kept 15 numbers hidden. You tried them on the page and reported all 15 right on 31 December 2026. Claude hasn't seen them.

## 7. What FileSure's own pages show

Read on their public pages on 30 December 2026.

- Their [About](https://www.filesure.in/about) page stresses accurate figures with a named source, plain answers and reliable data.
- They have two free tools: [Compliance Check](https://www.filesure.in/tools/compliance-check) and [XBRL Viewer](https://www.filesure.in/xbrl-viewer). Both pages use a small "free tool" label, a two-tone heading and a white working card.
- They sell company documents and reports, so a link from a checked number to its company page fits their business.
- Their [careers page](https://careers.filesure.in/) values finishing work, fixing problems on sight and plain writing.

## 8. Still not proven

- **The circular's original page.** Only a copy has been read.
- **Official papers for the later codes.** Twelve state codes, OPC and PLN rest on real companies, plus Falcon Ebiz's guide for all of them except PLN.
- **ULL and ULT.** Real numbers turned up in search results, but neither company's own page could be opened.
- **Listed private companies.** No real one was found, so "worth checking" is a judgement.
- **The FileSure link.** It reached the right address, but the site then showed Claude's browser a bot check. Please click one yourself.
- **The send page.** It needs your sign-in, so its form hasn't been checked.
- **Vercel's sign-in rule.** Its [help page](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication) says new projects protect everything except production addresses. We'll test the real link signed out.

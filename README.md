# CIN checker

**Live page:** https://cin-checker-alpha-three.vercel.app

Paste a list of Indian company numbers (CINs) and LLP numbers (LLPINs), one per line. The page tells you what each one means, or exactly what's wrong with it. There's no sign-in, and your list stays on your device.

A take-home project for FileSure. It isn't an official FileSure page.

**In this file:** [Use it](#use-it) · [What's in a number](#whats-in-a-number) · [How it works](#how-it-works) · [How it was tested](#how-it-was-tested) · [Choices](#choices) · [What it can't do](#what-it-cant-do) · [Run it](#run-it) · [Change it](#change-it) · [The AI chats](#the-ai-chats)

## Use it

1. Open the live page and paste your numbers. Results appear at once. If you type instead, they appear after a short pause.
2. Read the answer beside each number. The characters that are wrong are highlighted.
3. If there's a likely fix, press **Use this** to apply it. Nothing you paste is changed unless you press that button.
4. For a long list, press **Needs a look** to hide the valid ones, or **Download CSV** to open the results in Excel.

**The three answers**

| Answer | What it means |
|---|---|
| Valid | Every part of the number has the right format |
| Valid, worth checking | The format is right, but the number is marked as both listed and private, which is unusual |
| Not valid | At least one part is wrong. Every problem is listed, not only the first |

**Valid means the format is right. It doesn't prove that the company exists.** Each valid result links to its FileSure record, so you can check.

**Try these**

| Paste | Answer |
|---|---|
| `L17110MH1973PLC019786` | Valid. A listed public company in Maharashtra, incorporated in 1973 |
| `aaa1234` | Valid. An LLP, shown as AAA-1234 |
| `L01631KA2010PTC096843` | Valid, worth checking. Listed and private |
| `L17110MH1973PLCO19786` | Not valid. Character 16 is the letter O, with the likely fix offered |
| `U10409CG2023PTC014626` | Not valid. Chhattisgarh is CT in a CIN, not CG |
| `27AAPFU0939F1ZV` | Not valid. It looks like a GSTIN, not a CIN |

Messy text works too: small letters, spaces, hyphens, a label such as "CIN No.", or a number inside a WhatsApp message.

## What's in a number

A CIN has 21 characters in six parts. This one is `L17110MH1973PLC019786`:

| Part | Example | What the page accepts |
|---|---|---|
| Listing | `L` | L (listed) or U (unlisted) |
| Industry code | `17110` | Any 5 digits |
| State code | `MH` | One of 47 codes |
| Year | `1973` | 1850 to the current year in India |
| Company type | `PLC` | One of 13 codes |
| Registration number | `019786` | 6 digits, not all zeros |

An LLPIN is three letters and four digits, such as `AAA-1234`. It has no state, year or type inside it.

[EVIDENCE.md](EVIDENCE.md) lists where these rules come from, with a real company for every state and type code.

## How it works

```
paste -> clean -> find -> identify -> check -> result -> page
```

Here is `L17110MH1973PLCO19786` going through each step:

| Step | What happens |
|---|---|
| Clean | Capital letters, ordinary spaces, no hidden characters |
| Find | Looks for a perfect CIN or LLPIN on the line. There isn't one, because of the letter O |
| Identify | Works out that it was meant to be a CIN, and splits it into six parts |
| Check | Checks each part. The registration number has a letter where a digit belongs |
| Result | "Character 16 is the letter O. This part needs a digit. Did you mean 0?" A fix is offered only when exactly one correction makes the whole number valid |
| Page | Highlights the O and shows the **Use this** button |

**Where things are**

| Place | What it does | Why it's separate |
|---|---|---|
| [`src/rules/codes.ts`](src/rules/codes.ts) | The state codes, company types and common mix-ups | A new code is a new line of data. The checks don't change |
| [`src/rules/check.ts`](src/rules/check.ts) | Every check and every message | It knows nothing about the page, so an API or a bulk upload could use it as it is |
| [`src/page/`](src/page) | The text box, the results and the CSV download | The design can change without touching the rules |
| [`tests/`](tests) | Everything in the next section | |

**Privacy:** everything runs in the browser. There's no server or database, because every answer comes from the number itself. A browser security rule stops the page from sending the list anywhere. Opening a FileSure record sends that one number to FileSure.

## How it was tested

There are 98 rule and CSV tests, and 14 browser tests that each run at three screen sizes.

| Layer | What it proves | Where |
|---|---|---|
| Real companies | All 343 real CINs in `real-cins.txt` are accepted, and they cover every state and type code | [`rules.test.ts`](tests/rules.test.ts) |
| Tricky numbers | 66 messy, broken or look-alike inputs each get the right answer, reason and fix | [`tricky.ts`](tests/tricky.ts) |
| Typing mistakes | Each real CIN is damaged in every position. Every missing, doubled or mixed-up (O and 0) character is caught | [`rules.test.ts`](tests/rules.test.ts) |
| Dates | The year limit follows the date in India, including at midnight on New Year | [`rules.test.ts`](tests/rules.test.ts) |
| Size and speed | 50,000 lines, and one line of a million characters, each take under 3 seconds of processor time | [`rules.test.ts`](tests/rules.test.ts) |
| Structure | The rules never import page code or outside packages | [`rules.test.ts`](tests/rules.test.ts) |
| CSV download | It uses the page's words, and pasted text can't run as a formula in Excel | [`csv.test.ts`](tests/csv.test.ts) |
| The finished page | Pasting, typing, fixing, clearing, downloading and keyboard use work in Chrome at phone, tablet and laptop sizes | [`page.browser.ts`](tests/page.browser.ts) |
| Privacy | Every browser test checks that nothing goes to another site. One tries to send data and checks that the browser blocks it | [`page.browser.ts`](tests/page.browser.ts) |
| Numbers the AI never saw | I kept 15 back and tried them on the page myself. All 15 were right | By hand |

GitHub runs the automatic tests on every push. The rule and CSV tests also run before each publish, so a failure there keeps the last good version online.

The AI wrote both the rules and the tests, starting from a prototype made while planning. They can share blind spots, which is why I kept 15 numbers back.

## Choices

| Question | Chosen | Turned down | The cost of this choice |
|---|---|---|---|
| A private company marked as listed | "Valid, worth checking" | "Not valid" | It leaves the person with something to look up |
| A state or type code that isn't on the list | "Not valid", with the date the list was checked | "Worth checking", which lets typing mistakes through | A brand-new government code is rejected until the list is updated |
| When results appear | At once after a paste, or after a short pause in typing | Only when Check is pressed | A half-typed number can show as not valid for a moment |
| The look | FileSure's colours, font and cards, without the logo | A separate design | It needs a note saying that it isn't an official page |
| Tools | React, TypeScript and Vite, on Vercel | Plain JavaScript on GitHub Pages | More parts to install and explain |

## What it can't do

- **Prove a company exists.** A CIN has no check digit, so a wrong digit in the registration number still looks valid. That's why each valid result links to FileSure.
- **Know about new codes by itself.** The page shows when its lists were last checked.
- **Name the industry.** The official industry list has been renumbered, so a name could be wrong.
- **Run on very old browsers.** It needs Safari 16.4 or newer on an iPhone, for example.

## Run it

You need [Node](https://nodejs.org) 22.12 or newer. The browser tests also need Chrome.

```
git clone https://github.com/suhruthsai/cin.git
cd cin
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Opens the page for working on. It updates as you edit |
| `npm test` | Runs the rule and CSV tests |
| `npm run build` | Checks the types, runs those tests, then builds the finished page in `dist/` |
| `npm run preview` | Shows the finished page at http://localhost:4173 |
| `npm run test:browser` | Builds the page and tests it in Chrome |
| `npm run export-chat` | Saves the AI chats to `ai-chats/` |

**To test the live page**, set `PAGE_URL` first:

```
# Windows PowerShell
$env:PAGE_URL = 'https://cin-checker-alpha-three.vercel.app'; npm run test:browser

# Mac or Linux
PAGE_URL=https://cin-checker-alpha-three.vercel.app npm run test:browser
```

**If the browser tests seem to miss your latest change**, stop any `npm run preview` that's still running. The tests use it if it's there, and it may be showing an older build.

## Change it

**To add a state code:**

1. Find an official source or a real company that uses it.
2. Add one line to `STATES` in [`src/rules/codes.ts`](src/rules/codes.ts), and update `CODES_CHECKED_ON`.
3. Add the company's CIN to [`real-cins.txt`](real-cins.txt). A test fails if any code has no real company behind it.
4. Update the two totals in the "real companies" tests in [`tests/rules.test.ts`](tests/rules.test.ts).
5. Run `npm run build`, then `npm run test:browser`.

**To reword a message**, edit it in [`src/rules/check.ts`](src/rules/check.ts). The page and the CSV download both use it. The tests will show you anywhere that expects the old words.

## The AI chats

I used Claude Code for all of this. The chats are in [ai-chats](ai-chats), and the top of each file says what it leaves out:

- **[First chat](ai-chats/2026-12-30-claude-code-7322b5f8.md):** the plan, the research and the build. This file stops at my message 18. The rest of that chat, about GitHub, Vercel and more changes to the page, isn't included.
- **[Second chat](ai-chats/2026-12-31-claude-code-5b656ef8.md):** the README, more tests, a bug fix, and preparing and sending the project. This is the whole chat, up to when the file was saved.

These are some places to start:

| Where | What happened |
|---|---|
| [Message 3](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-3) | I asked the AI to check its plan again. It found mistakes in its first version, including a claim that no official code list exists |
| [Message 5](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-5) | I asked for a review of the plan. It found five gaps, and I had them fixed |
| [Message 7](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-7) | The build. The browser tests found that very long pastes froze the page, and that was fixed |
| [Message 9](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-9) | My 15 hidden numbers were all right |
| [Message 10](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-10) | I went through the five choices above, trying the first three on the page |
| [Second chat, message 55](ai-chats/2026-12-31-claude-code-5b656ef8.md#me-55) | I asked for a senior engineer's review. It found that **Use this** could delete another number on the same line |
| [Second chat, message 56](ai-chats/2026-12-31-claude-code-5b656ef8.md#me-56) | The fix for that, starting with a test that failed |

[PLAN.md](PLAN.md) is the plan this was built from.

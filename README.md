# CIN checker

**Live page:** https://cin-checker-alpha-three.vercel.app

Paste a list of Indian company numbers (CINs) and LLP numbers (LLPINs), one per line. The page tells you what each one means, or exactly what's wrong with it.

A take-home project for FileSure. It isn't an official FileSure page.

## Try these

| Paste | Answer |
|---|---|
| `L17110MH1973PLC019786` | Valid. A listed public company in Maharashtra, incorporated in 1973 |
| `aaa1234` | Valid. An LLP, shown as AAA-1234 |
| `L17110MH1973PLCO19786` | Not valid. Character 16 is the letter O, with the likely fix offered |
| `U10409CG2023PTC014626` | Not valid. Chhattisgarh is CT in a CIN, not CG |

## How it connects

```
paste -> clean -> find -> identify -> check -> result -> page
```

- `src/rules/codes.ts` has the 47 state codes and 13 company types.
- `src/rules/check.ts` has every check and message. It knows nothing about the page.
- `src/page/` shows the results.

Everything runs in the browser. There's no server or database, because every answer comes from the number itself. A browser security rule stops the page from sending the list anywhere. Opening a FileSure record sends that one number to FileSure.

## How it was checked

- **Real companies:** all 343 real CINs in `real-cins.txt` are accepted. They cover every code. [EVIDENCE.md](EVIDENCE.md) lists the sources.
- **Tricky numbers:** see `tests/tricky.ts`.
- **Typing mistakes:** each real CIN is damaged in every position. Every missing, doubled or mixed-up (O and 0) character is caught.
- **Numbers the AI never saw:** I kept 15 back and tried them on the page myself. All 15 were right.
- **The finished page:** tested in Chrome at phone, tablet and laptop sizes, including a paste of 50,000 lines.

GitHub runs all of this on every push. The rule tests also run before each publish, so a failure there keeps the last good version online.

The AI wrote both the rules and the tests, starting from a prototype made while planning. They can share blind spots, which is why I kept 15 numbers back.

## Choices

| Question | Chosen | Turned down |
|---|---|---|
| A private company marked as listed | "Valid, worth checking" | "Not valid" |
| A state or type code that isn't on the list | "Not valid", with the date the list was checked | "Worth checking" |
| When results appear | At once after a paste, or after a short pause in typing | Only when Check is pressed |
| The look | FileSure's colours, font and cards, without the logo | A separate design |
| Tools | React, TypeScript and Vite, for Vercel | Plain JavaScript on GitHub Pages |

## The AI chats

The chat is in [ai-chats](ai-chats). The top of the file says where the export stops and what it leaves out. These are some places to start:

| Where | What happened |
|---|---|
| [Message 3](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-3) | I asked the AI to check its plan again. It found mistakes in its first version, including a claim that no official code list exists |
| [Message 5](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-5) | I asked for a review of the plan. It found five gaps, and I had them fixed |
| [Message 7](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-7) | The build. The browser tests found that very long pastes froze the page, and that was fixed |
| [Message 9](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-9) | My 15 hidden numbers were all right |
| [Message 10](ai-chats/2026-12-30-claude-code-7322b5f8.md#me-10) | I went through the five choices above, trying the first three on the page |

## What it can't do

- **Prove a company exists.** A CIN has no check digit, so a wrong digit in the registration number still looks valid. That's why each valid result links to FileSure.
- **Know about new codes by itself.** The page shows when its lists were last checked.
- **Name the industry.** The official industry list has been renumbered, so a name could be wrong.

## Run it

Needs Node 22.12 or newer.

```
npm install
npm run dev            # open the page while working on it
npm run build          # types, rule tests, then the finished page
npm run test:browser   # needs Chrome installed. Set PAGE_URL to test the live page
npm run export-chat    # saves the AI chats to ai-chats/
```

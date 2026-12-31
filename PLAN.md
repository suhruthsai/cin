# CIN checker: the plan

> Version 2.1, 30 December 2026. Drafted by Claude for you to review and change. The page is now live at https://cin-checker-alpha-three.vercel.app, so this is the plan it was built from, kept as a record. The proof behind the codes and numbers is in [EVIDENCE.md](EVIDENCE.md), along with what version 1 got wrong.

**Deadline:** Saturday 2 January 2027, 11:59 pm India time. **Our target:** send on Friday 1 January and keep Saturday spare.

## 1. The idea

A web page where a CA, lawyer or business owner pastes CINs and LLPINs, one per line, and gets a plain answer for each. There's no sign-in, and the list never leaves their device.

Three things should make it stand out:

1. **It's right about the newest numbers.** Five state codes started in February 2026. The page will accept all 47 state codes and 13 company types found in use, each backed by a real company.
2. **It points at the exact mistake.** For example: "Character 16 is the letter O. This part needs a digit. Did you mean 0?"
3. **It says what it can't know, and sends people to FileSure for the rest.** No format check can spot a wrong digit in the registration number. So every valid result links to that company's record on FileSure, where people can see whether it's the company they meant.

No plan can guarantee that you're selected. This one goes after every mark in the brief and avoids the four things that can end a review early.

| Marks | Where this plan earns them |
|---|---|
| AI steering, 35 | Your own prompts, decisions and hidden test numbers (section 8) |
| System architecture, 20 | Rules, code lists and page kept apart (section 7) |
| Functionality, 20 | Real, tricky and damaged numbers (section 6) |
| Presentation, 15 | The video, and a README a busy person can follow (section 11) |
| Design, 10 | FileSure's look, phone first, a clear message for every case (section 5) |

## 2. Four things that can end the review

| From the brief | What we do |
|---|---|
| Without the AI chats and the video, the project isn't reviewed | Export the chats after every step, not on the last day. Test the video link signed out |
| A chat they can't read counts as not sent | Export to Markdown with a script, then open each file and check that your messages are there in full |
| The live link must open for anyone, without signing in | Send Vercel's short production address. By default, its other addresses ask visitors to log in |
| If you read the video from a script, they can't take you forward | Use a few points on paper. Claude won't write a script |

## 3. The brief, line by line

| They ask for | What the page does | How we check it |
|---|---|---|
| A pasted list, one per line | One large text box and a Check button | Lists of 1, 40 and 50,000 lines |
| Valid or not, and exactly what is wrong | Names the part, the character and the likely fix. Lists every problem, not only the first | The tricky numbers in section 6 |
| Company or LLP | Shown on every result | Real CINs and LLPINs |
| Listed or unlisted | Read from the first letter. LLPs show "Doesn't apply to LLPs" | Real listed and unlisted companies |
| State | The full name, plus the office where there are several, such as "Maharashtra (Pune)" | A real company for each of the 47 codes |
| Year of incorporation | Read from the CIN and checked against today's date in India | Years from 1863 to 2026, and 2027 once January starts |
| Company type | 13 types in plain words | A real company for each type |
| Clear the first time, with no instructions | An example button, and a CIN split into labelled, coloured parts | Someone who has never seen it uses it while you stay silent |
| Good on a phone and a laptop | Cards on a phone, a table on a laptop | 360, 768 and 1440 px wide, plus your own phone |
| Input that's empty, wrong or very long | A helpful message for each (section 5) | You try each one yourself |
| Your own research into the format | A government circular, published guides and real companies | `EVIDENCE.md` |
| A free host | Vercel, with GitHub Pages as the spare | Opened signed out, on mobile data |

## 4. Three points of view

**FileSure's CEO** (a reading of their public pages, not inside knowledge)

- *Is it right?* FileSure sells company records, so one wrong answer costs trust. The page shows when its code list was last checked.
- *Could it go live tomorrow?* It follows their style, works on a phone and handles bad input. Their careers page says "Done means live and checked".
- *Does it help the business?* FileSure has two free tools, and neither checks a CIN. Here, people check a number and then open that company's record, which is what FileSure sells.
- *Would I hire this person?* They can explain every part, including what the AI got wrong and how they caught it.

**Senior software developer**

- The rules know nothing about the page, so FileSure could reuse them in an API or a bulk upload.
- Code lists are data. A new state code is one new line, plus one real company in the tests.
- There's no server, login or database to go down during the review.
- Tests run by themselves on every push to GitHub, and a failed rule test stops the page from being published.
- Tests come before the final rules. A throwaway prototype of the rules already exists, though, so the tests aren't fully independent of it. Your hidden numbers are.

**Senior AI engineer**

- There's no AI inside the page. The format has exact rules, and a model would only add mistakes.
- Claude can suggest a code, but only an official source or a real company proves it.
- Claude writes both the rules and their tests, so it can't be the only judge. You keep 15 real numbers hidden until the rules are done, and a fresh Claude session tries to break the page.

## 5. What people see

```
Free tool
Check any CIN or LLPIN, free.
[ Paste one number per line                                     ]
[ Check ]   [ Try an example ]

3 checked    2 valid    1 not valid                [ All | Problems ]
1  L17110MH1973PLC019786   Valid       Listed public company, Maharashtra, 1973
2  AAA-1234                Valid       LLP. An LLPIN has no state or year in it
3  L17110MH1973PLCO19786   Not valid   Character 16 is the letter O. Did you mean 0?
```

**One number** gets a full sentence: "Valid. A listed public company in Maharashtra, incorporated in 1973." The six parts are explained under it. **A long list** gets a summary, a filter for problems and a CSV download.

| Input | What the page says or does |
|---|---|
| Empty | "Paste at least one CIN or LLPIN, or try an example." |
| Ordinary text | "This isn't a CIN or LLPIN." It then shows what each one looks like |
| A GSTIN, PAN, DIN or foreign company number | "This looks like a GSTIN, not a CIN." |
| The same number twice | "Same as line 3" |
| Thousands of lines | Checks them all and shows the first 100, with a "Show more" button |
| One enormous line | Shortens it on screen so it can't stretch the page |

- **Look:** FileSure's colours, Geist font and white cards, without their logo. White text on their brand purple scores 4.17:1, below the 4.5:1 accessibility minimum, so buttons use their darker purple (6.00:1).
- **Status** always has a word and an icon, never colour alone.
- **Ready for automated checks,** which FileSure says it uses: standard text box and button, results as real text, and labels in the brief's own words.

### Design details

These follow decision 4 in section 10. The colours, corners and Geist font come from FileSure's public pages. The text sizes and spacing are Claude's choices, to be judged on a real screen in step 4.

| Text | Phone | Laptop | Weight |
|---|---|---|---|
| Page heading | 30 px | 44 px | 600 |
| Section heading | 20 px | 24 px | 600 |
| Body, and the text box | 16 px | 16 px | 400 |
| Labels and notes | 14 px | 14 px | 500 |
| CINs and LLPINs (Geist Mono) | 15 px | 16 px | 500 |

| Colour | Text on background | Contrast (needs 4.5:1) |
|---|---|---|
| Headings | `#192839` on `#ffffff` | 14.96:1 |
| Body text | `#545454` on `#ffffff` | 7.57:1 |
| Buttons (links use the same two colours, swapped) | `#ffffff` on `#864d94` | 6.00:1 |
| Valid | `#15803d` on `#ecfdf3` | 4.76:1 |
| Worth checking | `#9e5e00` on `#fff6ed` | 4.85:1 |
| Not valid | `#de1818` on `#fef2f2` | 4.52:1 |

- **Spacing:** steps of 4, 8, 12, 16, 24, 32, 48 and 64 px, and nothing in between. Cards have 16 px of padding on a phone and 24 px on a laptop.
- **Layout:** one centred column, up to 960 px wide, with 16 px side margins on a phone. Results change from cards to a table at 960 px. The first plan said 768, but a nine-column table is too cramped there.
- **Corners:** 14 px on cards, 10 px on the text box, 6 px on buttons.
- **Touch and keyboard:** buttons are at least 44 px tall, and the selected control always has a visible outline.
- **Brand purple** `#a860b9` is only for large heading words, never small text.

## 6. The rules

`L` `17110` `MH` `1973` `PLC` `019786`

| Part | Characters | Must be |
|---|---|---|
| Listing | 1 | L (listed) or U (unlisted) |
| Industry code | 2 to 6 | 5 digits |
| State code | 7 and 8 | One of 47 codes |
| Year | 9 to 12 | 1850 to the current year |
| Company type | 13 to 15 | One of 13 codes |
| Registration number | 16 to 21 | 6 digits, not all zeros |

An **LLPIN** is three letters and four digits, with or without the hyphen.

### Tricky numbers

FileSure says it will paste some in. A throwaway prototype already gives each verdict and reason below.

| Pasted | Result |
|---|---|
| `l17110mh1973plc019786` | Valid |
| `[30/12/26, 10:12 AM] Ravi: *L17110MH1973PLC019786*` | Valid. The number is found inside the message |
| `U92200TG2003PTC040966` | Valid. The company is older than Telangana, but the number is real |
| `aaa1234` | Valid LLPIN, shown as AAA-1234 |
| `L01631KA2010PTC096843` | Valid, worth checking. A private company marked as listed, and Wikipedia's own example |
| `L17110MH197PLC019786` | Not valid. The year has 3 digits and needs 4 |
| `L17110MH1973PLC0197866` | Not valid. The registration number has 7 digits and needs 6 |
| `L17110MH1973PLCO19786` | Not valid. Character 16 is the letter O. Did you mean 0? |
| `U10409CG2023PTC014626` | Not valid. Chhattisgarh is CT in a CIN, not CG |
| `X17110XX1973ABC019786` | Not valid. Three problems, all listed |
| `U72200KA2027PTC123456` | Not valid until 1 January 2027, then valid |
| `U99999MH9999PLC007536` | Not valid. 9999 isn't a real year, though some old records use it |
| `AAA-123` | Not valid. An LLPIN needs 4 digits |
| `27AAPFU0939F1ZV` | Not valid. This looks like a GSTIN |
| `=HYPERLINK("http://x")` | Not valid. The CSV download must also stop it running as a formula in Excel |

### What a format check can and can't catch

The prototype accepted all 343 real CINs collected so far. Each one was then damaged in every position:

| Typing mistake | Caught |
|---|---|
| A character missing or typed twice | 100% |
| A letter and a digit mixed up, such as O and 0 | 100%, with the right fix suggested 99.9% of the time |
| Wrong letter in the company type | 98% |
| Wrong letter in the state code | 88% |
| Wrong digit in the year | 69% |
| Wrong digit in the industry code or registration number | Almost never (1 of 33,957) |

The last row is why the FileSure link matters. We'll measure the finished rules the same way.

## 7. How the parts connect

```
paste  ->  clean  ->  find  ->  identify  ->  check  ->  result  ->  page
```

**One example, start to finish:** someone pastes `l17110 mh1973plco19786`.

1. **Clean and find:** capital letters, no spaces. That leaves 21 characters.
2. **Identify:** 21 letters and digits, so it's meant to be a CIN.
3. **Check:** character 16 should be a digit, but it's the letter O.
4. **Suggest:** with 0 in that place, every part passes.
5. **Page:** "Not valid", character 16 highlighted, and "Did you mean L17110MH1973PLC019786?" The person decides. Nothing is changed silently.

| What could go wrong | How we'd know, and what we'd do |
|---|---|
| The government adds a new code, so a real number is rejected | The message says when the list was last checked. The fix is one line |
| Someone treats "valid" as proof that a company exists | A note beside the results says it isn't, with the FileSure link |
| A late change breaks the live page | Every push runs the rule tests, plus one browser test that pastes a list and reads the results. Vercel also runs the rule tests before it publishes, so a failure leaves the last good version online |
| A pasted list leaks | A browser security rule stops the page from sending it anywhere |

```
src/rules/    codes.ts (the code lists) and check.ts (the checks and messages). No page code
src/page/     what people see
tests/        real, tricky and damaged numbers, and one browser test
.github/      runs the tests on every push
ai-chats/     your exported chats
README.md     the short tour for a person or an automated reviewer
```

## 8. Steering the AI: 35 points

FileSure reads your chats for clear asks, good context, and changing the AI's direction when it goes wrong.

- **Write every message yourself.** Claude won't draft prompts for you, because they're what is being marked.
- **Ask for one thing at a time:** what you want, why, what to leave alone, and how you'll know it's done.
- **Push back with something specific:** a number that got the wrong answer, a screenshot, a sentence you didn't understand.
- **Do all the AI work in this app if you can.** Every conversation about this task has to be sent, including the fresh session in step 5. If you've used Claude.ai or ChatGPT for it, even briefly, send the share link and save that chat as Markdown in `ai-chats/`.
- **Be open about the prototype.** Claude wrote a test version of the rules while planning, before you'd settled your decisions. The chats show this, so the README will say it too, and you can mention it in the video.
- **Keep a short mistake log** in your own words: what was wrong, how you noticed, what changed.

You already have a real example. You told Claude to check again, and it found mistakes in its own plan:

- It had said no official code list exists. One does: General Circular 12/2000.
- It had said a typical published list would reject 17 of 40 real numbers. It had built that list itself.
- Its chat export would have shown the app's automatic summary as if you had typed it.

## 9. Steps

Claude stops after each step until you've reviewed it. The minutes split the brief's 3 hours between your tasks. They're a budget, not a forecast.

| Step | You | Claude | Finished when |
|---|---|---|---|
| **1. Decide** (Wed, 15 min) | Settle section 10 in your own words. Write down 15 real numbers from letterheads, invoices or company websites, and keep them from Claude | Adds your decisions to this plan | Every decision has your reason beside it |
| **2. Go online early** (Wed, 20 min) | Create the public GitHub repo, hide your email address in its settings, connect Vercel | Sets up the project, its own rules file, the automatic tests and the chat export | An almost empty page opens signed out, a push runs the tests, and the first exported chat reads correctly |
| **3. Rules** (Thu, 35 min) | Read the test list, then try your 15 numbers | Writes the tests, then the final rules | The real, tricky and hidden numbers all get the right answer |
| **4. Page** (Thu, 45 min) | Use it on your phone and laptop, and say what's unclear | Builds it to the design details in section 5, adds the browser test, then checks screen sizes, keyboard use and contrast | Someone new succeeds without help |
| **5. Break it** (Thu, 20 min) | Paste your own messy lists | A fresh session tries to break it, then problems get fixed | No known wrong answers |
| **6. Record and send** (Fri, 45 min) | Record and upload the video, check the chats, fill in the form | Writes the README, exports the chats | Section 11 is fully ticked |

**If time runs short,** cut the CSV download first, then the filter. Never cut the tests, the phone layout, clear error messages or the chat export.

## 10. The five decisions

Settled on 31 December 2026. Claude built the first version with its own picks, because you asked to start before choosing. You then went through all five, seeing the first three working on the page, and kept every one.

**Still needed:** your reason for each, in your own words. The reviewers want to hear those.

| # | Question | Decided | Turned down |
|---|---|---|---|
| 1 | A private company marked as listed? | "Valid, worth checking". The format is right, but the mix is unusual | Not valid |
| 2 | A state or company type code that isn't on the list? | Not valid, with the date the list was last checked | "Worth checking". Softer, but lets typing mistakes through |
| 3 | When do results appear? | After a paste or a short pause in typing, and when Check is pressed | Only when Check is pressed |
| 4 | How close should it look to FileSure? | Same colours, font and cards, without the logo | A look of your own |
| 5 | Which tools? | React and TypeScript, built with Vite, on Vercel | Plain JavaScript on GitHub Pages. Fewer parts to explain, harder to keep tidy |

## 11. The video and sending

| The brief asks for | What you could show |
|---|---|
| What you built | Paste a messy list into the live page |
| How the parts connect | Follow the example in section 7 |
| Your decisions | Two from section 10, including what you turned down |
| How you steered the AI | The moment you told Claude to check again, and what changed |
| What the AI got wrong | One mistake from your log |
| How you fixed it | How you noticed, and the test that now guards against it |

**Where the video goes:** the brief doesn't name a place, so check the send page first. If it only asks for a link, use an unlisted YouTube video, or a Google Drive file shared with anyone who has the link. Upload it on Friday, because processing can take a while, then play it in a private window with sound.

**For the live call,** practise three small changes: add a state code, reword an error message, and accept foreign company numbers. Each should touch one or two files.

**Before you send:**

- [ ] The live link opens in a private window, on a phone, using mobile data
- [ ] The GitHub repo is public and has the latest code
- [ ] `ai-chats/` has every chat in Markdown, with your messages in full
- [ ] The README covers what the page does, how it connects, how it was checked and what it can't do
- [ ] No email address, key or other private detail is in the repo
- [ ] Chats from Claude.ai, ChatGPT or any other AI tool are there too, with their share links
- [ ] The latest tests on GitHub passed
- [ ] The video is 5 to 10 minutes, with your screen shared and camera on
- [ ] The video link plays in a private window, without signing in
- [ ] Everything is sent before Saturday 11:59 pm

## 12. What we're leaving out

- **Looking companies up live.** It needs a server or a paid source, and could fail during the review. The FileSure link does this job.
- **Naming the industry.** The official industry list has been renumbered. Reliance's code starts with 17, which means paper in the 2008 list. So the page shows the code without naming an industry.
- **AI chat, WhatsApp bot, accounts, dark mode.** None are in the brief.

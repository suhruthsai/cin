# CIN checker: rules for Claude

Read PLAN.md before changing anything. EVIDENCE.md shows where each code comes from.

- The page checks numbers in the browser. No server, database, login, tracking or AI inside the page.
- `src/rules/` must never import from `src/page/`.
- A new code needs an official source or a real company. Add it to `codes.ts`, and the company to `real-cins.txt`.
- Never call a number "real" or "verified". Valid means the format is right.
- Never change what someone pasted unless they press a button.
- Write a failing test before fixing a wrong answer. Don't loosen a test to make it pass.
- Before saying something is done, run `npm run build` and `npm run test:browser`.
- Don't commit, push or deploy unless asked. Never commit `.jsonl` chat files: they hold private details.
- The person keeps 15 hidden test numbers. Don't ask what they are.

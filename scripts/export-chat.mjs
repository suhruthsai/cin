// Saves this project's Claude Code chats as Markdown in ai-chats/. Run: npm run export-chat
// It copies messages exactly. It leaves out tool output and records the app writes for itself.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const folder = process.argv[2] ?? join(homedir(), '.claude', 'projects', process.cwd().replace(/[^A-Za-z0-9]/g, '-'))
const ABOUT = `Copied by a script (\`scripts/export-chat.mjs\`) from the chat file that Claude Code saved. No message was changed or picked out.

**What isn't here**

- **Tool output:** what the commands printed and the web pages Claude read. Each tool Claude used is still named, in order.
- **Helper chats:** Claude sent separate helpers to read web pages. What they found is in Claude's replies and in EVIDENCE.md.
- **The app's own records:** automatic summaries and notes that nobody typed.
- **A few short progress messages from Claude:** the app showed them but didn't save them, so they can't be copied. An example is a one-line update between two steps. Every message I typed was saved.`

// Chats I chose to end early: the start of the chat's id, and the last of my messages to include.
const LAST_MESSAGE = { '7322b5f8': 18 }

// Private details to hide. The file says so whenever this happens.
const PRIVATE = /(?<=ouid=)\d+/g // the number of my Google account, inside a pasted link

mkdirSync('ai-chats', { recursive: true })

for (const file of readdirSync(folder).filter(f => f.endsWith('.jsonl'))) {
  const rows = readFileSync(join(folder, file), 'utf8').split('\n').flatMap(line => {
    try { return [JSON.parse(line)] } catch { return [] }
  })
  const out = []
  const count = { me: 0, claude: 0 }
  const last = LAST_MESSAGE[file.slice(0, 8)] ?? Infinity
  let started, stopped = false
  for (const row of rows) {
    if (row.isMeta || row.isSidechain) continue
    if (row.isCompactSummary) {
      out.push("> The app wrote itself a summary of the older chat here. Nobody typed it, so it's left out. The older messages stay in this file.")
      continue
    }
    const content = row.message?.content
    const parts = typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content : []
    if (row.type === 'user' && (row.origin?.kind ?? 'human') === 'human') {
      const text = parts.filter(p => p.type === 'text').map(p => p.text).join('\n')
      if (/^\[Request interrupted by user[^\]]*\]$/.test(text.trim())) { out.push('> I stopped Claude here.'); continue }
      if (text.trim() && count.me === last) { stopped = true; break }
      if (text.trim()) { out.push(`## Me ${++count.me}`, text); started ??= row.timestamp }
      const pictures = parts.filter(p => p.type === 'image').length
      if (pictures) out.push(`> Pictures I attached here: ${pictures}. They aren't in this file.`)
    }
    if (row.type === 'assistant') for (const p of parts) {
      if (p.type === 'text' && p.text.trim()) { out.push('## Claude', p.text); count.claude++ }
      if (p.type === 'tool_use') out.push(`> Tool used: ${p.name}${p.input?.description ? ` - ${p.input.description}` : ''}`)
    }
  }
  if (!count.me) continue
  const ending = stopped ? [`**This export stops after my message ${last}.** I chose to end it there. The chat continued with putting the project on GitHub and Vercel, a review and more changes to the page. That part isn't included.`] : []
  out.push(stopped ? '> The export stops here. The chat continued after this.' : '> The chat was saved at this point, so anything said later is not in this file.')
  const name = `${started.slice(0, 10)}-claude-code-${file.slice(0, 8)}.md`
  const body = out.join('\n\n')
  const hidden = body.match(PRIVATE)?.length ?? 0
  if (hidden) ending.push(`**Private details hidden: ${hidden}.** My Google account's number was inside a link I pasted. It's replaced with [hidden], and nothing else was changed.`)
  const text = ['# AI chat with Claude Code', ABOUT, ...ending, body.replace(PRIVATE, '[hidden]')].join('\n\n') + '\n'
  writeFileSync(join('ai-chats', name), text)
  console.log(`${name}: ${count.me} messages from me, ${count.claude} from Claude`)
  const emails = [...new Set(text.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? [])].filter(e => !/noreply@/.test(e))
  if (emails.length) console.warn(`  Look before publishing: this chat contains ${emails.length} email address(es).`)
}

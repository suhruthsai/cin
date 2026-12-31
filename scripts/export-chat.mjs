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

mkdirSync('ai-chats', { recursive: true })

for (const file of readdirSync(folder).filter(f => f.endsWith('.jsonl'))) {
  const rows = readFileSync(join(folder, file), 'utf8').split('\n').flatMap(line => {
    try { return [JSON.parse(line)] } catch { return [] }
  })
  const out = []
  const count = { me: 0, claude: 0 }
  let started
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
      if (text.trim()) { out.push(`## Me ${++count.me}`, text); started ??= row.timestamp }
    }
    if (row.type === 'assistant') for (const p of parts) {
      if (p.type === 'text' && p.text.trim()) { out.push('## Claude', p.text); count.claude++ }
      if (p.type === 'tool_use') out.push(`> Tool used: ${p.name}${p.input?.description ? ` - ${p.input.description}` : ''}`)
    }
  }
  if (!count.me) continue
  const name = `${started.slice(0, 10)}-claude-code-${file.slice(0, 8)}.md`
  const text = ['# AI chat with Claude Code', ABOUT, ...out].join('\n\n') + '\n'
  writeFileSync(join('ai-chats', name), text)
  console.log(`${name}: ${count.me} messages from me, ${count.claude} from Claude`)
  const emails = [...new Set(text.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? [])].filter(e => !/noreply@/.test(e))
  if (emails.length) console.warn(`  Look before publishing: this chat contains ${emails.length} email address(es).`)
}

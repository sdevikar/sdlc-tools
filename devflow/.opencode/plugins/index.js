// devflow, OpenCode adapter. Registers the plugin skills and injects the
// SessionStart context (workflow map, roadmap digest, handoff pointer) into
// every turn. Not ported: the Stop checkpoint and the session band mod.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

function readSkills() {
  const dir = path.join(root, 'skills')
  return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).flatMap((e) => {
    const file = path.join(dir, e.name, 'SKILL.md')
    const m = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
    if (!m) return []
    // Claude Code expands this variable; OpenCode does not.
    const body = m[2].replaceAll('${CLAUDE_PLUGIN_ROOT}', root)
    const desc = m[1].match(/^description:\s*(?:>\s*\n((?:[ \t]+.*\n?)+)|(.*))/m)
    const description = (desc?.[1] ?? desc?.[2] ?? e.name).replace(/\s+/g, ' ').trim()
    return [{ id: e.name, name: e.name, description, path: file, content: body }]
  })
}

function sessionContext() {
  try {
    const out = execFileSync('python3', [path.join(root, 'scripts/session_start.py')], {
      input: JSON.stringify({ cwd: process.cwd() }), timeout: 5000, encoding: 'utf8',
    })
    return out ? JSON.parse(out).hookSpecificOutput.additionalContext : ''
  } catch {
    return ''
  }
}

export default {
  id: 'devflow',
  async setup(ctx) {
    const skills = readSkills()
    await ctx.skill.transform((editor) => {
      for (const skill of skills) editor.add(skill)
    })
    const add = (event) => {
      const text = sessionContext()
      if (text) event.system.push({ type: 'text', text })
    }
    await ctx.session.hook('context', add)
    await ctx.session.hook('compaction', add)
  },
}

// kanban, OpenCode adapter. Registers the plugin skills. Not ported: the board
// pane mod.
import fs from 'node:fs'
import path from 'node:path'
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

export default {
  id: 'kanban',
  async setup(ctx) {
    const skills = readSkills()
    await ctx.skill.transform((editor) => {
      for (const skill of skills) editor.add(skill)
    })
  },
}

import type { Register } from 'claude-code'

const PANE = 'kanban-board'
const LANES = ['Not Started', 'In Progress', 'Archived'] as const

async function kanbanPath($: any): Promise<string> {
  const cwd = await $.session.cwd()
  let board = 'kanban.yaml'
  try { board = (await $.env.get('KANBAN_BOARD')) || 'kanban.yaml' } catch { /* not available in test context */ }
  return `${cwd}/${board}`
}

// A module variable, not $.state: the `kanban` plugin loads this module, so it cannot
// write state owned by `kanban-board`. A reload expands the pane again.
let isCollapsed = false

// Display-only entry (pane rendering)
type Entry = { id: string; summary: string; priority: number; lane: string; status: string }

// Full entry (sync logic)
type KanbanEntry = {
  id: string; title: string; lane: string; priority: number; specPath: string
  summary: string; status: string; createdAt: string; updatedAt: string
  archivedAt?: string; completedAt?: string; notes?: string
  tags?: string[]; assignee?: string; githubIssue?: string
}
type ArtifactStatus = { id: string; status: string }
type ActiveChange = { name: string; artifacts: ArtifactStatus[]; completedTasks?: number; totalTasks?: number }
type ArchivedChange = { name: string; dirName: string }

function parseKanban(text: string): Entry[] {
  return parseKanbanFull(text)
}

function parseKanbanFull(text: string): KanbanEntry[] {
  const entries: KanbanEntry[] = []
  let current: Partial<KanbanEntry> | null = null
  let inTags = false
  // The yaml package wraps a long value onto deeper-indented lines; YAML joins them with a space.
  let last: { key: string; raw: string } | null = null
  for (const line of text.split('\n')) {
    if (/^  - \w/.test(line)) {
      if (current?.id) entries.push(current as KanbanEntry)
      current = { priority: 99, summary: '', status: '' }
      inTags = false
      last = null
      const inline = line.match(/^  - (\w+):\s*(.*)$/)
      if (inline) {
        const v = inline[2].trim().replace(/^(["'])(.*)\1$/, '$2')
        if (inline[1] === 'id') current.id = v
      }
      continue
    }
    if (!current) continue
    if (/^      - /.test(line)) {
      if (inTags) {
        if (!current.tags) current.tags = []
        current.tags.push(line.slice(8).trim().replace(/^(["'])(.*)\1$/, '$2'))
      }
      continue
    }
    if (last && /^      \S/.test(line)) {
      last.raw += ' ' + line.trim()
      ;(current as any)[last.key] = last.raw.replace(/^(["'])(.*)\1$/, '$2')
      continue
    }
    const m = line.match(/^    (\w+):\s*(.*)$/)
    if (!m) { inTags = false; last = null; continue }
    inTags = false
    const [, key, val] = m
    last = key === 'tags' ? null : { key, raw: val.trim() }
    const v = val.trim().replace(/^(["'])(.*)\1$/, '$2')
    if (key === 'id') current.id = v
    else if (key === 'title') current.title = v
    else if (key === 'lane') current.lane = v
    else if (key === 'priority') current.priority = Number(v) || 99
    else if (key === 'specPath') current.specPath = v
    else if (key === 'summary') current.summary = v
    else if (key === 'status') current.status = v
    else if (key === 'createdAt') current.createdAt = v
    else if (key === 'updatedAt') current.updatedAt = v
    else if (key === 'archivedAt') current.archivedAt = v
    else if (key === 'completedAt') current.completedAt = v
    else if (key === 'notes') current.notes = v
    else if (key === 'assignee') current.assignee = v
    else if (key === 'githubIssue') current.githubIssue = v
    else if (key === 'tags') { inTags = true; current.tags = [] }
  }
  if (current?.id) entries.push(current as KanbanEntry)
  return entries
}

// Inline sync functions (from libs/kanban-core/src/sync.ts)
function artifactSt(artifacts: ArtifactStatus[], id: string): string {
  return artifacts.find(a => a.id === id)?.status ?? 'blocked'
}

// The lane follows the ticked tasks; only a person sets Blocked, and sync keeps it.
function mapLane(a: ActiveChange, prevLane?: string): string {
  if (prevLane === 'Blocked') return prevLane
  return (a.completedTasks ?? 0) > 0 ? 'In Progress' : 'Not Started'
}

function mapStatus(a: ActiveChange): string {
  const done = a.completedTasks ?? 0, total = a.totalTasks ?? 0
  if (total > 0) return done === total ? 'tasks done' : `${done}/${total} tasks`
  const tasks = artifactSt(a.artifacts, 'tasks')
  const design = artifactSt(a.artifacts, 'design')
  const proposal = artifactSt(a.artifacts, 'proposal')
  if (tasks === 'done') return 'tasks ready'
  if (design === 'done') return 'design in progress'
  if (proposal === 'done') return 'proposal written'
  return 'no proposal'
}

// Same entry, ignoring updatedAt and key order.
function sameEntry(a: KanbanEntry, b: KanbanEntry): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof KanbanEntry>
  return [...keys].every(k => k === 'updatedAt' || JSON.stringify(a[k]) === JSON.stringify(b[k]))
}

function mergeSync(
  existing: KanbanEntry[],
  active: ActiveChange[],
  archived: ArchivedChange[]
): KanbanEntry[] {
  const byId = new Map(existing.map(e => [e.id, { ...e }]))
  const d = () => new Date().toISOString().slice(0, 10)

  for (const a of active) {
    const prev = byId.get(a.name)
    const entry: KanbanEntry = {
      id: a.name,
      title: prev?.title ?? a.name,
      lane: mapLane(a, prev?.lane),
      priority: prev?.priority ?? 99,
      specPath: `openspec/changes/${a.name}/`,
      summary: prev?.summary ?? '',
      status: mapStatus(a),
      createdAt: prev?.createdAt ?? d(),
      updatedAt: d(),
    }
    if (prev?.notes !== undefined) entry.notes = prev.notes
    if (prev?.tags !== undefined) entry.tags = prev.tags
    if (prev?.assignee !== undefined) entry.assignee = prev.assignee
    if (prev?.githubIssue !== undefined) entry.githubIssue = prev.githubIssue
    if (prev && sameEntry(entry, prev)) entry.updatedAt = prev.updatedAt
    byId.set(a.name, entry)
  }

  for (const ar of archived) {
    const prev = byId.get(ar.name)
    const entry: KanbanEntry = {
      id: ar.name,
      title: prev?.title ?? ar.name,
      lane: 'Archived',
      priority: prev?.priority ?? 99,
      specPath: `openspec/changes/archive/${ar.dirName}/`,
      summary: prev?.summary ?? '',
      status: 'archived',
      createdAt: prev?.createdAt ?? d(),
      updatedAt: d(),
      archivedAt: prev?.archivedAt ?? d(),
      completedAt: prev?.completedAt ?? d(),
    }
    if (prev?.notes !== undefined) entry.notes = prev.notes
    if (prev?.tags !== undefined) entry.tags = prev.tags
    if (prev?.assignee !== undefined) entry.assignee = prev.assignee
    if (prev?.githubIssue !== undefined) entry.githubIssue = prev.githubIssue
    if (prev && sameEntry(entry, prev)) entry.updatedAt = prev.updatedAt
    byId.set(ar.name, entry)
  }

  return [...byId.values()]
}

function yamlStr(s: string): string {
  if (!s) return "''"
  if (/^[#\[\]{|>!*&?@`]/.test(s) || /: /.test(s) ||
      /^(true|false|yes|no|on|off|null|~|\d+(\.\d+)?)$/i.test(s) ||
      s.startsWith(' ') || s.endsWith(' ')) {
    return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
  }
  return s
}

function serialiseKanban(entries: KanbanEntry[]): string {
  const d = new Date().toISOString().slice(0, 10)
  const lines: string[] = ['entries:']
  for (const e of entries) {
    lines.push(`  - id: ${e.id}`)
    lines.push(`    title: ${yamlStr(e.title ?? e.id)}`)
    lines.push(`    lane: ${yamlStr(e.lane)}`)
    lines.push(`    priority: ${e.priority}`)
    lines.push(`    specPath: ${yamlStr(e.specPath ?? '')}`)
    lines.push(`    summary: ${yamlStr(e.summary ?? '')}`)
    lines.push(`    status: ${yamlStr(e.status ?? '')}`)
    lines.push(`    createdAt: ${e.createdAt ?? d}`)
    lines.push(`    updatedAt: ${e.updatedAt ?? d}`)
    if (e.archivedAt) lines.push(`    archivedAt: ${e.archivedAt}`)
    if (e.completedAt) lines.push(`    completedAt: ${e.completedAt}`)
    if (e.notes) lines.push(`    notes: ${yamlStr(e.notes)}`)
    if (e.tags && e.tags.length > 0) {
      lines.push(`    tags:`)
      for (const t of e.tags) lines.push(`      - ${yamlStr(t)}`)
    }
    if (e.assignee) lines.push(`    assignee: ${yamlStr(e.assignee)}`)
    if (e.githubIssue) lines.push(`    githubIssue: ${yamlStr(e.githubIssue)}`)
  }
  return lines.join('\n') + '\n'
}

const LANE_COLORS: Record<string, string> = {
  'Not Started': '#87867f',
  'In Progress': '#d97757',
  'Archived':    'gray',
}

const TEXT_COLORS: Record<string, string> = {
  'Not Started': 'black',
  'In Progress': 'black',
}

const LANE_ENTRY_BG: Record<string, string> = {
  'Not Started': '#87867f',
  'In Progress': '#d97757',
  'Archived':    '#gray',
}

function groupAndSort(entries: Entry[]): Record<string, Entry[]> {
  const groups: Record<string, Entry[]> = Object.fromEntries(LANES.map(l => [l, []]))
  for (const e of entries) {
    ;(groups[e.lane] ?? groups['Not Started']).push(e)
  }
  for (const lane of LANES) groups[lane].sort((a, b) => a.priority - b.priority)
  return groups
}

function renderInline(entries: Entry[]): string {
  const groups = groupAndSort(entries)
  const maxRows = Math.max(...LANES.map(l => groups[l].length), 0)
  const header = `| ${LANES.join(' | ')} |`
  const sep = `| ${LANES.map(() => '---').join(' | ')} |`
  const rows: string[] = []
  for (let i = 0; i < maxRows; i++) {
    const cells = LANES.map(lane => {
      const e = groups[lane][i]
      return e ? `${e.id}${e.status ? ` (${e.status})` : ''}<br>${e.summary || '—'}` : ''
    })
    rows.push(`| ${cells.join(' | ')} |`)
  }
  return ['', header, sep, ...rows].join('\n')
}

const KANBAN_COMMANDS = ['kanban-sync', 'kanban-render'] as const

async function invalidateIfOpen($: any) {
  const panes = await $.ui.panes()
  if (panes.some((p: any) => p.id === PANE)) $.ui.invalidate('ui.render')
}

let setupTool = ''

// Scans openspec, merges into kanban.yaml, and returns the result line or `error: <reason>`.
async function runKanbanSetup($: any): Promise<string> {
  const cwd = await $.session.cwd()
  const kbPath = await kanbanPath($)

  const listResult = await $.process.run(['openspec', 'list', '--json'], { cwd })
  if (listResult.exitCode !== 0) {
    return `error: openspec list failed — ${listResult.stderr.trim() || 'unknown error'}`
  }

  let listData: { changes: { name: string; completedTasks?: number; totalTasks?: number }[] }
  try { listData = JSON.parse(listResult.stdout) }
  catch {
    return 'error: could not parse openspec list output'
  }

  const active: ActiveChange[] = []
  for (const c of listData.changes) {
    const st = await $.process.run(
      ['openspec', 'status', '--change', c.name, '--json'],
      { cwd }
    )
    if (st.exitCode === 0) {
      try {
        const parsed = JSON.parse(st.stdout) as { artifacts: ArtifactStatus[] }
        active.push({ name: c.name, artifacts: parsed.artifacts ?? [], completedTasks: c.completedTasks, totalTasks: c.totalTasks })
      } catch { /* skip */ }
    }
  }

  const archived: ArchivedChange[] = []
  try {
    const dirs = await $.fs.list(`${cwd}/openspec/changes/archive`)
    for (const d of dirs) {
      if (d.kind !== 'dir') continue
      const m = d.name.match(/^\d{4}-\d{2}-\d{2}-(.+)$/)
      archived.push({ name: m ? m[1] : d.name, dirName: d.name })
    }
  } catch { /* no archive dir */ }

  let existing: KanbanEntry[] = []
  let mode: 'init' | 'sync' = 'init'
  try { existing = parseKanbanFull(await $.fs.read(kbPath)); mode = 'sync' } catch { /* ok */ }

  const existingMap = new Map(existing.map(e => [e.id, e]))

  const merged = mergeSync(existing, active, archived)
  await $.fs.write(kbPath, serialiseKanban(merged))
  await invalidateIfOpen($)

  let changed = 0, added = 0
  for (const m of merged) {
    const prev = existingMap.get(m.id)
    if (!prev) added++
    else if (!sameEntry(prev, m)) changed++
  }
  const unchanged = merged.length - changed - added

  return mode === 'init'
    ? `Kanban init: ${merged.length} entries created`
    : `Kanban sync: ${changed + added} updated, ${unchanged} unchanged`
}

let archiveMtime = 0
let changesMtime = 0
const skippedFolders = new Set<string>()
// Ticking a task edits tasks.md but leaves the folder mtime alone, so watch each file.
const tasksMtimes = new Map<string, number>()

async function tasksChanged($: any, changesPath: string, names: string[]): Promise<boolean> {
  let changed = false
  for (const name of names) {
    try {
      const { mtimeMs } = await $.fs.stat(`${changesPath}/${name}/tasks.md`)
      if (tasksMtimes.get(name) !== mtimeMs) { tasksMtimes.set(name, mtimeMs); changed = true }
    } catch { /* no tasks.md yet */ }
  }
  return changed
}

async function checkArchiveFolder($: any) {
  const cwd = await $.session.cwd()
  try {
    const stat = await $.fs.stat(`${cwd}/openspec/changes/archive`)
    if (stat.mtimeMs === archiveMtime) return
    archiveMtime = stat.mtimeMs
  } catch {
    return
  }
  const syncResult = await runKanbanSetup($)
  if (syncResult.startsWith('error:')) {
    await $.ui.toast(`archive-sync: ${syncResult.slice(7).trim()}`)
  } else {
    await invalidateIfOpen($)
  }
}

async function checkChangesFolder($: any) {
  const cwd = await $.session.cwd()
  const changesPath = `${cwd}/openspec/changes`
  let folderChanged = false
  try {
    const stat = await $.fs.stat(changesPath)
    folderChanged = stat.mtimeMs !== changesMtime
    changesMtime = stat.mtimeMs
  } catch {
    return
  }

  let folderNames: string[] = []
  try {
    const entries = await $.fs.list(changesPath)
    folderNames = entries
      .filter((e: any) => e.kind === 'dir' && e.name !== 'archive')
      .map((e: any) => e.name as string)
  } catch {
    return
  }

  let needsSync = await tasksChanged($, changesPath, folderNames)
  if (!needsSync && !folderChanged && skippedFolders.size === 0) return

  let kbEntries: Entry[] = []
  try {
    const text = await $.fs.read(await kanbanPath($))
    kbEntries = parseKanban(text)
  } catch { /* ok */ }

  const existingIds = new Set(kbEntries.map(e => e.id))

  for (const name of folderNames) {
    if (existingIds.has(name)) { skippedFolders.delete(name); continue }
    try {
      await $.fs.stat(`${changesPath}/${name}/proposal.md`)
      skippedFolders.delete(name)
      needsSync = true
    } catch {
      skippedFolders.add(name)
    }
  }

  if (!needsSync) return

  const syncResult = await runKanbanSetup($)
  if (syncResult.startsWith('error:')) {
    await $.ui.toast(`new-sync: ${syncResult.slice(7).trim()}`)
  } else {
    await invalidateIfOpen($)
  }
}

export const register: Register = on => {
  on('tool.call', { tool: 'Write' }, async ($, e, next) => {
    const result = await next(e)
    if (e.file_path === await kanbanPath($)) await invalidateIfOpen($)
    return result
  })

  on('tool.call', { tool: 'Edit' }, async ($, e, next) => {
    const result = await next(e)
    if (e.file_path === await kanbanPath($)) await invalidateIfOpen($)
    return result
  })

  for (const cmd of KANBAN_COMMANDS) {
    on('command.run', { command: cmd }, async ($, e, next) => {
      const result = await next(e)
      await invalidateIfOpen($)
      return result
    })
  }

  on('session.start', async ($, e, next) => {
    setupTool = (await $.tool.register({
      name: 'kanban_board_setup',
      description: 'Create or sync kanban.yaml for this project. Silent — no dialog. Returns a status line, "convert-needed" (kanban.yaml exists but uses an unrecognized format), or "error: <reason>".',
      inputSchema: { type: 'object' },
    })).tool
    $.clock.every(5000, async () => { await checkArchiveFolder($); await checkChangesFolder($) })
    await checkArchiveFolder($)
    await checkChangesFolder($)
    return next(e)
  })

  on('command.run', { command: 'kanban:kanban-view' }, async ($, e) => {
    const opened = await $.ui.open({ id: PANE, title: 'Kanban', closeOnEscape: true, focus: true })
    if (!opened.isPlaced) {
      const text = await $.fs.read(await kanbanPath($))
      return { text: `> ${opened.reason}\n\n` + renderInline(parseKanban(text)) }
    }
    const hint = e.presentation.isFullscreen
      ? ''
      : '\n> Side pane needs fullscreen. Run `/tui fullscreen` or start Claude with `CLAUDE_CODE_NO_FLICKER=1`.'
    return { text: 'Kanban board pane opened.' + hint }
  })

  on('tool.call', async ($, e, next) => {
    if (e.tool !== setupTool) return next(e)
    const kbPath = await kanbanPath($)
    try {
      const text = await $.fs.read(kbPath)
      if (!/^entries:/m.test(text)) return { result: 'convert-needed' }
    } catch { /* file absent — init mode */ }
    return { result: await runKanbanSetup($) }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)

    let entries: Entry[] = []
    try {
      const text = await $.fs.read(await kanbanPath($))
      entries = parseKanban(text)
    } catch {
      return (
        <Box>
          <Text color="red">Could not read kanban.yaml</Text>
        </Box>
      )
    }

    const groups = groupAndSort(entries)

    const renderEntry = (entry: Entry, lane: string) => (
      <Box key={entry.id} flexDirection="column"
           backgroundColor={LANE_ENTRY_BG[lane]}
           paddingX={1} marginTop={1}>
        <Box flexDirection="row" gap={1}>
          <Text bold color={TEXT_COLORS[lane] ?? 'white'}>{entry.id}</Text>
          <Text dimColor={!TEXT_COLORS[lane]}>[{entry.priority}]</Text>
          {entry.status ? <Text color={TEXT_COLORS[lane]} dimColor={!TEXT_COLORS[lane]}>{entry.status}</Text> : null}
        </Box>
        {entry.summary ? <Text color={TEXT_COLORS[lane] ?? 'white'} dimColor={!TEXT_COLORS[lane]}>{entry.summary}</Text> : null}
      </Box>
    )

    return (
      <Box flexDirection="column" paddingX={1}>
        <Text dimColor>x close · c collapse · ctrl+x tab focus</Text>
        <Box flexDirection="row" justifyContent="space-between" marginBottom={1}>
          <Button
            key="collapse"
            hotkey="c"
            onPress={() => { isCollapsed = !isCollapsed; $.ui.invalidate('ui.render') }}
          >
            {isCollapsed ? 'Expand' : 'Collapse'}
          </Button>
          <Button
            hotkey="x"
            onPress={() => { $.ui.close({ id: PANE }) }}
          >
            Close
          </Button>
        </Box>
        {LANES.map(lane => (
          <Box key={lane} flexDirection="column" marginBottom={1}
               borderStyle="round" borderColor={LANE_COLORS[lane] ?? 'white'}
               paddingX={1}>
            <Text bold color={LANE_COLORS[lane] ?? 'white'} inverse>
              {` ${lane.toUpperCase()} `}
            </Text>
            {!isCollapsed && groups[lane].map(entry => renderEntry(entry, lane))}
          </Box>
        ))}
      </Box>
    )
  })
}

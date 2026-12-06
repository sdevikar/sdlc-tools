import { test, expect } from 'claude-code/testing'

test('init command opens no pane', async ($, on) => {
  const opens: string[] = []
  on('ui.open', async (_$: any, e: any) => { opens.push(e.id); return { isPlaced: true } })
  on('command.run', { command: 'init' }, async () => ({ text: 'init ran' }))
  const result = await ($ as any).command.run({ command: 'init', args: '' })
  expect(result.text).toBe('init ran')
  expect(opens).toEqual([])
})

test('setup tool returns convert-needed for unrecognized kanban.yaml', async ($, on) => {
  // In tests $.tool.register is unavailable, so setupTool stays ''.
  // Calling with tool:'' reaches the setup handler via the e.tool !== setupTool check.
  on('session.cwd', async () => ({ value: '/proj' }))
  on('fs.read', async () => ({ value: '# legacy format\n- item1\n' }))
  const result = await ($ as any).tool.call({ tool: '' })
  expect(result.result).toBe('convert-needed')
})

test('setup sync archives a moved entry and keeps an unchanged date', async ($, on) => {
  const board = 'entries:\n  - id: a\n    title: a\n    lane: Archived\n    priority: 3\n    specPath: openspec/changes/archive/2026-10-03-a/\n    summary: s\n    status: archived\n    createdAt: "2026-10-01"\n    updatedAt: "2026-10-03"\n    archivedAt: "2026-10-03"\n    completedAt: "2026-10-03"\n  - id: b\n    title: b\n    lane: In Progress\n    priority: 4\n    specPath: openspec/changes/b/\n    summary: s\n    status: tasks ready\n    createdAt: 2026-10-01\n    updatedAt: 2026-10-01\n'
  const writes: string[] = []
  on('session.cwd', async () => ({ value: '/proj' }))
  on('fs.read', async () => ({ value: board }))
  on('fs.write', async (_$: any, e: any) => { writes.push(e.content ?? e.text ?? e.data); return { value: undefined } })
  on('fs.list', async () => ({ value: [{ name: '2026-10-03-a', kind: 'dir' }, { name: '2026-10-04-b', kind: 'dir' }] }))
  on('process.run', async () => ({ value: { exitCode: 0, stdout: '{"changes":[]}', stderr: '' } }))
  on('ui.panes', async () => ({ value: [] }))
  const result = await ($ as any).tool.call({ tool: '' })
  expect(result.result).toBe('Kanban sync: 1 updated, 1 unchanged')
  expect(writes.join('')).toContain('updatedAt: 2026-10-03')
  expect(writes.join('')).toContain('specPath: openspec/changes/archive/2026-10-04-b/')
})

test('setup sync keeps a wrapped value whole', async ($, on) => {
  const board = 'entries:\n  - id: a\n    title: a\n    lane: Not Started\n    priority: 3\n    specPath: openspec/changes/a/\n    summary: ""\n    status: no proposal\n    createdAt: 2026-10-01\n    updatedAt: 2026-10-03\n    notes: Rejected. One openspec/ root per repo means sub-boards have no source of\n      changes to sync from.\n'
  const writes: string[] = []
  on('session.cwd', async () => ({ value: '/proj' }))
  on('fs.read', async () => ({ value: board }))
  on('fs.write', async (_$: any, e: any) => { writes.push(e.content ?? e.text ?? e.data); return { value: undefined } })
  on('fs.list', async () => ({ value: [] }))
  on('process.run', async () => ({ value: { exitCode: 0, stdout: '{"changes":[]}', stderr: '' } }))
  on('ui.panes', async () => ({ value: [] }))
  await ($ as any).tool.call({ tool: '' })
  expect(writes.join('')).toContain('no source of changes to sync from.')
  expect(writes.join('')).toContain("summary: ''")
})

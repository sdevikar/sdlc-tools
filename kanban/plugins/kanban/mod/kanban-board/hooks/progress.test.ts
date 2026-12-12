import { test, expect, mock } from 'claude-code/testing'

const card = (id: string, lane: string, extra = '') =>
  `  - id: ${id}\n    title: ${id}\n    lane: ${lane}\n    priority: 1\n    specPath: openspec/changes/${id}/\n    summary: s\n    status: tasks ready\n    createdAt: 2026-10-01\n    updatedAt: 2026-10-01\n${extra}`

// A project: openspec reports these tick counts, and `archive/` holds `done`.
function fixture(on: any, changes: { name: string; completedTasks: number; totalTasks: number }[], board: string) {
  const state = { board, lists: 0, tasksMtime: 10 }
  on('session.cwd', async () => ({ value: '/proj' }))
  on('fs.read', async () => ({ value: state.board }))
  on('fs.write', async (_$: any, e: any) => { state.board = e.content ?? e.text ?? e.data; return { value: undefined } })
  on('fs.list', async (_$: any, e: any) => ({
    value: e.path.endsWith('/archive')
      ? [{ name: '2026-10-03-done', kind: 'dir' }]
      : changes.map(c => ({ name: c.name, kind: 'dir' })),
  }))
  on('fs.stat', async (_$: any, e: any) => ({ value: { kind: 'file', size: 1, isLink: false, mtimeMs: e.path.endsWith('tasks.md') ? state.tasksMtime : 1 } }))
  on('process.run', async (_$: any, e: any) => {
    if (e.argv[1] === 'list') { state.lists++; return { value: { exitCode: 0, stdout: JSON.stringify({ changes }), stderr: '' } } }
    return { value: { exitCode: 0, stdout: '{"artifacts":[]}', stderr: '' } }
  })
  on('ui.panes', async () => ({ value: [] }))
  return state
}

const laneOf = (board: string, id: string) => board.match(new RegExp(`id: ${id}\\n[\\s\\S]*?lane: ([^\\n]+)\\n[\\s\\S]*?status: ([^\\n]+)`))?.slice(1)

test('sync sets lane and status from ticked tasks and keeps Blocked and tags', async ($, on) => {
  const state = fixture(on, [
    { name: 'none', completedTasks: 0, totalTasks: 8 },
    { name: 'some', completedTasks: 6, totalTasks: 8 },
    { name: 'all', completedTasks: 4, totalTasks: 4 },
    { name: 'stuck', completedTasks: 1, totalTasks: 4 },
  ], 'entries:\n' + card('none', 'In Progress', '    tags:\n      - mvp\n      - v1\n') + card('stuck', 'Blocked') + card('done', 'In Progress'))
  await ($ as any).tool.call({ tool: '' })
  expect(laneOf(state.board, 'none')).toEqual(['Not Started', '0/8 tasks'])
  expect(laneOf(state.board, 'some')).toEqual(['In Progress', '6/8 tasks'])
  expect(laneOf(state.board, 'all')).toEqual(['In Progress', 'tasks done'])
  expect(laneOf(state.board, 'stuck')).toEqual(['Blocked', '1/4 tasks'])
  expect(laneOf(state.board, 'done')).toEqual(['Archived', 'archived'])
  expect(state.board).toContain('      - mvp\n      - v1\n')
})

test('ticking a task syncs the board within one watch cycle', async ($, on) => {
  const clock = mock.clock(on)
  const changes = [{ name: 'none', completedTasks: 0, totalTasks: 8 }]
  const state = fixture(on, changes, 'entries:\n' + card('none', 'Not Started'))
  on('tool.register', async () => ({ value: { tool: 'kanban_board_setup' } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/proj', surface: 'terminal', isInteractive: true })
  const afterStart = state.lists
  await clock.advance(5000)
  expect(state.lists).toBe(afterStart)

  changes[0].completedTasks = 1
  state.tasksMtime = 11
  await clock.advance(5000)
  expect(state.lists).toBe(afterStart + 1)
  expect(laneOf(state.board, 'none')).toEqual(['In Progress', '1/8 tasks'])
})

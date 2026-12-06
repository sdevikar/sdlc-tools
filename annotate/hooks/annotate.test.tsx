import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'annotate',
  component: 'Pane',
  requestId: 'annotate',
  surface: 'terminal',
  props: {
    title: 'Annotate',
    isFocused: true,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const AT_PROMPT = { origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 200 } } as const
const annotate = (args: string) => ({ command: 'annotate', args, ...AT_PROMPT })

/**
 * Stands for the engine: a file system of `path -> mtimeMs`, and what the mod opens and submits.
 * The engine hands the hooks absolute paths, so a relative key matches as a path's tail.
 */
function world(on: On, files: Record<string, number>) {
  const seen = { opened: 0, submitted: [] as string[], selection: undefined as string | undefined }
  const keyOf = (path: string) => Object.keys(files).find(key => path === key || path.endsWith(`/${key}`))
  on('command.register', () => ({ value: { command: 'annotate' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('env.get', (_, e) => ({ value: e.name === 'HOME' ? '/home/me' : undefined }))
  on('fs.list', (_, e) => ({
    value: Object.entries(files)
      .filter(([key]) => e.path.endsWith(`/${key.slice(0, key.lastIndexOf('/'))}`))
      .map(([key, mtimeMs]) => ({ name: key.slice(key.lastIndexOf('/') + 1), kind: 'file' as const, size: 1, mtimeMs, isLink: false })),
  }))
  on('fs.stat', (_, e, next) => {
    const key = keyOf(e.path)
    if (key === undefined) {
      return next(e)
    }

    return { value: { kind: 'file', size: 1, mtimeMs: files[key] ?? 0, isLink: false, realPath: e.path } }
  })
  on('fs.read', () => ({ value: '# Plan\n\nShip the **thing**.' }))
  on('ui.open', () => {
    seen.opened += 1

    return { value: { isPlaced: true } }
  })
  on('ui.close', () => ({ value: undefined }))
  on('ui.focus', () => ({}))
  on('ui.selection', () => ({ value: seen.selection === undefined ? undefined : { text: seen.selection } }))
  on('prompt.submit', (_, e) => {
    seen.submitted.push(e.text)

    return { text: e.text }
  })

  return seen
}

const PLANS = {
  '.devflow/plans/dockerize-old.md': 1,
  '.devflow/plans/dockerize-new.md': 2,
  '.devflow/plans/other.md': 3,
  '/home/me/.claude/plans/my-plan.md': 4,
}

test('the command resolves the plan file', { options: { viewer: 'pane' } }, async ($, on) => {
  world(on, PLANS)
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  const run = async (args: string) => (await $.command.run(annotate(args))).text

  expect(await run('')).toMatch(/^Annotating \/.*\/\.devflow\/plans\/other\.md$/)
  expect(await run('dockerize')).toMatch(/^Annotating \/.*\/\.devflow\/plans\/dockerize-new\.md$/)
  expect(await run('~/.claude/plans/my-plan.md')).toBe('Annotating /home/me/.claude/plans/my-plan.md')
  expect(await run('nothing-like-it')).toMatch(/no plan found\. "nothing-like-it"/)
})

test('an empty plans folder opens no viewer', { options: { viewer: 'pane' } }, async ($, on) => {
  const seen = world(on, {})
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })

  expect((await $.command.run(annotate(''))).text).toMatch(/\.devflow\/plans\/ is empty or missing/)
  expect(seen.opened).toBe(0)
})

test('an unset viewer picks tmux-textual', async ($, on) => {
  // env.get answers no TMUX, so the tmux-textual check names the fix and opens nothing.
  const seen = world(on, PLANS)
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })

  expect((await $.command.run(annotate(''))).text).toMatch(/needs tmux.*annotate\.viewer to pane/)
  expect(seen.opened).toBe(0)
})

test('the pane viewer submits one prompt on Done', { options: { viewer: 'pane' } }, async ($, on) => {
  const seen = world(on, PLANS)
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  await $.command.run(annotate('~/.claude/plans/my-plan.md'))
  expect(seen.opened).toBe(1)
  const ui = await $.ui.mount(PANE)

  seen.selection = 'Ship the thing.'
  await ui.press({ key: 'note' })
  await ui.input({ key: 'note-text', text: 'Why now?' })
  seen.selection = undefined
  await ui.press({ key: 'note' })
  await ui.input({ key: 'note-text', text: 'Add a rollback step.' })
  await ui.press({ key: 'note' })
  await ui.input({ key: 'note-text', text: 'Drop me.' })
  await ui.press({ key: 'delete-2' })
  expect(await ui.find({ type: 'Text', text: /Drop me/ })).toBeUndefined()
  await ui.press({ key: 'done' })

  expect(seen.submitted).toEqual([
    'I annotated the plan /home/me/.claude/plans/my-plan.md. Respond to each note. Each note quotes the text it is about.\n\n'
      + '1. > Ship the thing.\n   Why now?\n\n'
      + '2. (no quote) Add a rollback step.',
  ])
  await ui.unmount()
})

test('closing the pane, or Done with no notes, submits nothing', { options: { viewer: 'pane' } }, async ($, on) => {
  const seen = world(on, PLANS)
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })

  await $.command.run(annotate(''))
  const cancelled = await $.ui.mount(PANE)
  await cancelled.press({ key: 'note' })
  await cancelled.input({ key: 'note-text', text: 'Never sent.' })
  await cancelled.unmount()

  await $.command.run(annotate(''))
  const empty = await $.ui.mount(PANE)
  await empty.press({ key: 'done' })

  expect(seen.submitted).toEqual([])
  await empty.unmount()
})

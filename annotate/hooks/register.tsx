import type { EngineInterface, Register } from 'claude-code'

const PANE = 'annotate'
const PLANS = '.devflow/plans'

type Note = { quote?: string; text: string }
type Annotation = { path: string; text: string; notes: Note[]; draft?: { quote?: string } }

// shortcut: module variables reset on a hot reload; the pane then asks for /annotate again.
// Notes need not outlive the pane (design.md, Non-Goals).
let annotation: Annotation | undefined

/** The prompt Done submits (design.md, D7). */
function buildPrompt(path: string, notes: readonly Note[]): string {
  const items = notes.map((note, i) => {
    const head = `${i + 1}. `
    const pad = ' '.repeat(head.length)
    const text = note.text.replace(/\n/g, `\n${pad}`)
    if (note.quote === undefined) {
      return `${head}(no quote) ${text}`
    }

    return `${head}> ${note.quote.replace(/\n/g, `\n${pad}> `)}\n${pad}${text}`
  })

  return [
    `I annotated the plan ${path}. Respond to each note. Each note quotes the text it is about.`,
    ...items,
  ].join('\n\n')
}

function submitNotes($: EngineInterface, path: string, notes: readonly Note[]): void {
  if (notes.length === 0) {
    return
  }
  // Not awaited: the call resolves only as the turn starts, which waits for a running turn.
  void $.prompt.submit({ text: buildPrompt(path, notes), asUser: true })
}

/** A path to a file wins; else the newest file in .devflow/plans/ whose name holds the argument (design.md, D2). */
async function findPlan($: EngineInterface, args: string): Promise<{ path: string } | { error: string }> {
  const arg = args.trim()
  if (arg !== '') {
    const home = arg.startsWith('~/') ? await $.env.get('HOME') : undefined
    const given = home === undefined ? arg : home + arg.slice(1)
    const stat = await $.fs.stat(given, { resolve: true }).catch(() => undefined)
    if (stat?.kind === 'file') {
      return { path: stat.realPath ?? given }
    }
  }
  const entries = await $.fs.list(PLANS).catch(() => [])
  const newest = entries
    .filter(entry => entry.kind === 'file' && entry.name.includes(arg))
    .sort((a, b) => b.mtimeMs - a.mtimeMs)[0]
  if (newest === undefined) {
    return {
      error: arg === ''
        ? `annotate: no plan found. ${PLANS}/ is empty or missing. Pass a path: /annotate <file>.`
        : `annotate: no plan found. "${arg}" is not a file, and no file in ${PLANS}/ has it in its name.`,
    }
  }
  const path = `${PLANS}/${newest.name}`
  const stat = await $.fs.stat(path, { resolve: true })

  return { path: stat.realPath ?? path }
}

const shellQuote = (word: string) => `'${word.replace(/'/g, `'\\''`)}'`

/** The tmux-textual viewer (design.md, D3): checks, starts the popup, returns at once. */
async function openPopup($: EngineInterface, path: string): Promise<string> {
  if ((await $.env.get('TMUX')) === undefined) {
    return 'annotate: the tmux-textual viewer needs tmux. Start Claude Code inside tmux, or set annotate.viewer to pane in /config.'
  }
  const hasUv = await $.process.run(['uv', '--version']).then(run => run.exitCode === 0, () => false)
  if (!hasUv) {
    return 'annotate: the tmux-textual viewer needs uv on PATH. Install it with `curl -LsSf https://astral.sh/uv/install.sh | sh`, or set annotate.viewer to pane in /config.'
  }
  const out = `${(await $.env.get('TMPDIR')) ?? '/tmp'}/annotate-${await $.clock.now()}.json`
  const script = `${$.plugin.root}/scripts/annotate_tui.py`
  const command = ['uv', 'run', '--script', script, path, '--out', out].map(shellQuote).join(' ')
  void waitForPopup($, command, path, out)
    .catch(error => $.ui.toast(`annotate: ${error instanceof Error ? error.message : String(error)}`))

  return `Annotating ${path}`
}

/** The out file is the only Done signal: no file means the person cancelled. */
async function waitForPopup($: EngineInterface, command: string, path: string, out: string): Promise<void> {
  const popup = $.process.spawn({ argv: ['tmux', 'display-popup', '-EE', '-w', '95%', '-h', '95%', command] })
  for await (const _ of popup) {
    // The popup draws on its own terminal; the loop only waits for it to close.
  }
  if (!(await $.fs.exists(out))) {
    return
  }
  const notes = JSON.parse(await $.fs.read(out)) as Note[]
  await $.process.run(['rm', '-f', out])
  submitNotes($, path, notes)
}

/** The pane viewer (design.md, D4). */
async function openPane($: EngineInterface, path: string): Promise<string> {
  annotation = { path, text: await $.fs.read(path), notes: [] }
  const opened = await $.ui.open({ id: PANE, title: 'Annotate', focus: true, closeOnEscape: true, columns: 120 })
  $.ui.invalidate('ui.render')

  return opened.isPlaced ? `Annotating ${path}` : `annotate: the pane did not open: ${opened.reason}`
}

export const register: Register = (on, options) => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'annotate',
      description: 'Read a plan, note selected passages, and send the notes to Claude',
      argumentHint: '[plan name or path]',
    })

    return next(e)
  })

  on('command.run', { command: 'annotate' }, async ($, e) => {
    const found = await findPlan($, e.args)
    if ('error' in found) {
      return { text: found.error }
    }
    const text = options.viewer === 'pane' ? await openPane($, found.path) : await openPopup($, found.path)

    return { text }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, ($, e, next) => {
    if (e.surface === 'mobile') {
      return next(e)
    }
    const { Box, Button, Input, Markdown, Text } = $.ui.resolve(e)
    const current = annotation
    if (current === undefined) {
      return <Text dimColor>Run /annotate again to open a plan.</Text>
    }
    const redraw = () => $.ui.invalidate('ui.render')
    const startNote = async () => {
      const selected = await $.ui.selection()
      const quote = selected?.text.trim()
      current.draft = { quote: quote === '' ? undefined : quote }
      redraw()
      await $.ui.focus({ requestId: PANE, key: 'note-text' }).catch(() => undefined)
    }
    const addNote = (value: string) => {
      const text = value.trim()
      if (text !== '') {
        current.notes.push({ quote: current.draft?.quote, text })
      }
      current.draft = undefined
      redraw()
    }
    const removeNote = (index: number) => {
      current.notes.splice(index, 1)
      redraw()
    }
    const done = async () => {
      annotation = undefined
      await $.ui.close({ id: PANE })
      submitNotes($, current.path, current.notes)
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" gap={2}>
          <Button key="note" label="Note on selection" hotkey="n" onPress={startNote} />
          <Button key="done" label="Done" hotkey="d" variant="primary" onPress={done} />
        </Box>
        {current.draft !== undefined && (
          <Box flexDirection="column">
            <Text dimColor>{current.draft.quote === undefined ? '(no quote)' : `> ${current.draft.quote}`}</Text>
            <Input key="note-text" rows={3} autoFocus placeholder="Type the note"
                   submitLabel="add" onSubmit={addNote} />
          </Box>
        )}
        {current.notes.map((note, i) => (
          <Box flexDirection="column">
            {note.quote !== undefined && <Text dimColor>{`> ${note.quote}`}</Text>}
            <Box flexDirection="row" gap={1}>
              <Text>{`${i + 1}. ${note.text}`}</Text>
              <Button key={`delete-${i}`} label="Delete" onPress={() => removeNote(i)} />
            </Box>
          </Box>
        ))}
        <Markdown text={current.text} />
      </Box>
    )
  })
}

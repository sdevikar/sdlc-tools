# sdlc-tools

A Claude Code plugin marketplace for the software development loop. It holds two plugins that work together, and one standalone plugin:

| Plugin | Status | What it does |
| --- | --- | --- |
| [devflow](devflow/README.md) | Stable | Adds project, commit, handoff, and review workflows as skills. |
| [kanban](kanban/README.md) | Stable | Keeps a `kanban.yaml` task board in sync with OpenSpec changes. Shows a live board pane inside Claude Code. |
| annotate | New | `/annotate [plan]` shows a plan as rendered markdown. You select passages, add notes, and Done sends the notes to Claude as one prompt. |

## How the plugins work together

Each tool owns one layer. A layer does not take over the job of another layer.

| Layer | Tool | Job |
| --- | --- | --- |
| Project | devflow (`roadmap`, `triage`, `next`) | Write the goal and phases, bin each idea, and pick the next item. |
| Execution | devflow | Do the work: create proposals, manage docs, plan commits, write handoffs, and run reviews. |
| Optimization | ponytail (a devflow dependency) | Keep the code that devflow produces small and simple. |
| UX | kanban | Show the state of the work on a board. |

```mermaid
flowchart LR
    IN["devflow: roadmap, triage, next<br/>project: goal, phases, bins, next item"]
    DF["devflow<br/>execution: proposals, docs, commits, handoffs, reviews"]
    PT["ponytail<br/>optimization"]
    KB["kanban<br/>UX: the board"]
    IN -- "binned ideas, one next item" --> DF
    PT -- "simplicity checks on the work" --> DF
    DF -- "OpenSpec changes and binned ideas" --> KB
```

### From an idea to done

```mermaid
sequenceDiagram
    participant U as You
    participant DF as devflow
    participant OS as OpenSpec
    participant KB as kanban board
    U->>DF: "We should also add X"
    DF->>DF: triage: propose a bin and a phase from ROADMAP.md
    U->>DF: confirm the bin and the phase
    DF->>KB: entry, status: idea, tags: mvp, v1
    U->>DF: /devflow:next
    DF-->>U: Next: X. It moves a v1 line of the roadmap
    U->>OS: /opsx:propose x
    OS->>KB: sync links the change to the entry
    U->>OS: /opsx:apply x
    OS->>DF: atomic-commits, one commit at a time
    DF->>DF: Stop hook: new commit, update the handoff
    U->>DF: /devflow:self-review, then push
    U->>OS: /opsx:archive x
    OS->>KB: lane: Archived, the board holds the status
```

### Start a new project

```mermaid
flowchart TD
    A["git init, or an existing repo"] --> B["claude plugin install devflow@sdlc-tools --scope local<br/>(also installs superpowers, ponytail, kanban)"]
    B --> C["/reload-plugins, then /devflow:setup"]
    C --> Q{"Use OpenSpec?"}
    Q -- yes --> K["kanban-setup: openspec init,<br/>board at .devflow/kanban.yaml"]
    Q -- no --> CH
    K --> CH["/devflow:roadmap"]
    CH --> W["Work: triage, next, commits, handoffs, reviews"]
```

### Project layer: devflow roadmap, triage, and next

The project layer recommends. It never blocks work.

- **`roadmap`** writes one tracked `.devflow/ROADMAP.md` per project, with the sections Goal, Constraints, and Phases (`v1`, `v2`, ...). Each phase has checkable lines. The file holds no status. You approve it before it is written.
- **`triage`** proposes a bin for each new idea (`mvp`, `nice-to-have`, `out-of-scope`) with a reason. An `mvp` idea also gets a phase tag, such as `v1`. You confirm. The idea goes on the kanban board.
- **`next`** gives one item and a runner-up. It ranks `mvp` items of the earliest phase with open work first. Later phases and `nice-to-have` items show only when that phase has no open item.

Status lives on the kanban board and in OpenSpec only.

### Execution layer: devflow

devflow wires the daily work together. It creates OpenSpec proposals, keeps working docs in `.devflow/`, plans atomic commits, saves and restores handoffs, and runs a gated self-review before you push.

### Optimization layer: ponytail

ponytail pushes for the smallest solution that works. devflow installs it as a dependency.

### UX layer: kanban

kanban tracks OpenSpec changes on a board with the lanes Not Started, In Progress, and Archived. It shows a live board pane inside Claude Code. It shows the work. It does not decide the priority.

devflow lists kanban as a dependency, so an install of devflow also installs kanban.

## Install

Register the marketplace one time:

```bash
claude plugin marketplace add sdevikar/sdlc-tools
```

Install each plugin per project, at local scope. OpenSpec is not a plugin, so no marketplace step exists for it. See [Prerequisites](#prerequisites).

```bash
# devflow also needs the ponytail marketplace for one of its dependencies
claude plugin marketplace add DietrichGebert/ponytail
claude plugin install devflow@sdlc-tools --scope local

claude plugin install kanban@sdlc-tools --scope local

# annotate opens plans in a tmux popup by default
claude plugin install annotate@sdlc-tools --scope local
# or, to open plans in a Claude Code pane instead
claude plugin install annotate@sdlc-tools --scope local --config viewer=pane
```

Inside a Claude Code session, you can use `/plugin marketplace add ...` and `/plugin install ...` instead.

### Prerequisites

| Plugin | Needs |
| --- | --- |
| devflow | `superpowers` (from `claude-plugins-official`) and `ponytail` (from `DietrichGebert/ponytail`). Claude Code installs them as dependencies. |
| kanban | Node.js 22.12+ and the [OpenSpec](https://github.com/Fission-AI/OpenSpec) CLI (`npm install -g @fission-ai/openspec@latest`). A project that is a git repository. Run `/kanban:kanban-setup` after the install. It asks before it installs the CLI, then runs `openspec init`, which adds the `/openspec-*` skills to the project. |
| annotate | The default `tmux-textual` viewer needs a Claude Code session inside tmux, and [uv](https://docs.astral.sh/uv/) on PATH. The `pane` viewer needs nothing. |

## mission-ctrl is retired

mission-ctrl was a separate intent plugin with a Python store, a state machine, and a design gate. devflow's `roadmap`, `triage`, and `next` skills replace it. Its code stays in the git history. If you installed it, run `claude plugin uninstall mission-ctrl@sdlc-tools --scope local`.

## Move from the old marketplaces

devflow and kanban had their own marketplaces before, named `devflow` and `kanban`. The old repos are archived and point here. To switch:

1. Run `claude plugin marketplace list` to see which old marketplaces you have.
2. Run `claude plugin marketplace remove <old-name>` for each old one. This also uninstalls the plugins from that marketplace.
3. Add `sdlc-tools` and install the plugins again with the commands above.

Remove the old marketplace first. If both stay, two copies of a plugin with the same name can load.

## Repository layout

```
sdlc-tools/
├── .claude-plugin/marketplace.json   # lists the two plugins
├── devflow/                          # plugin root: devflow/
└── kanban/                           # project; plugin root: kanban/plugins/kanban/
```

Each folder keeps its full git history from its old repo. Release tags use the form `<plugin>--v<version>`, for example `devflow--v0.3.0`.

To validate after a change:

```bash
claude plugin validate .
claude plugin validate ./devflow
claude plugin validate ./kanban/plugins/kanban
```

See [docs/decisions.md](docs/decisions.md) for the decisions behind this layout.

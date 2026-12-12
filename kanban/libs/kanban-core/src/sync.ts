import { execFileSync } from "node:child_process";
import { readdirSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { KanbanEntry } from "./types.js";
import { readKanban, writeKanban } from "./kanban.js";

export interface SyncActiveChange {
  name: string;
  lastModified: string;
  artifacts: { id: string; status: string }[];
  completedTasks?: number;
  totalTasks?: number;
}

export interface SyncArchivedChange {
  name: string;
  dirName: string;
  lastModified?: string;
}

function artifactStatus(artifacts: { id: string; status: string }[], id: string): string {
  return artifacts.find((a) => a.id === id)?.status ?? "blocked";
}

// The lane follows the ticked tasks; only a person sets Blocked, and sync keeps it.
export function mapLane(active: SyncActiveChange, prevLane?: string): string {
  if (prevLane === "Blocked") return prevLane;
  return (active.completedTasks ?? 0) > 0 ? "In Progress" : "Not Started";
}

export function mapStatus(active: SyncActiveChange): string {
  const done = active.completedTasks ?? 0, total = active.totalTasks ?? 0;
  if (total > 0) return done === total ? "tasks done" : `${done}/${total} tasks`;
  const tasks = artifactStatus(active.artifacts, "tasks");
  const design = artifactStatus(active.artifacts, "design");
  const proposal = artifactStatus(active.artifacts, "proposal");
  if (tasks === "done") return "tasks ready";
  if (design === "done") return "design in progress";
  if (proposal === "done") return "proposal written";
  return "no proposal";
}

// Same entry, ignoring updatedAt and key order.
export function sameEntry(a: KanbanEntry, b: KanbanEntry): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof KanbanEntry>;
  return [...keys].every((k) => k === "updatedAt" || JSON.stringify(a[k]) === JSON.stringify(b[k]));
}

export function mergeSync(
  existing: KanbanEntry[],
  active: SyncActiveChange[],
  archived: SyncArchivedChange[]
): KanbanEntry[] {
  const byId = new Map(existing.map((e) => [e.id, { ...e }]));
  const dateOnly = (s?: string) => (s ? s.slice(0, 10) : new Date().toISOString().slice(0, 10));

  for (const a of active) {
    const prev = byId.get(a.name);
    const lane = mapLane(a, prev?.lane);
    const entry: KanbanEntry = {
      id: a.name,
      title: prev?.title ?? a.name,
      lane,
      priority: prev?.priority ?? 99,
      specPath: `openspec/changes/${a.name}/`,
      summary: prev?.summary ?? "",
      status: mapStatus(a),
      createdAt: prev?.createdAt ?? dateOnly(a.lastModified),
      updatedAt: dateOnly(a.lastModified),
    };
    if (prev) {
      if (prev.notes !== undefined) entry.notes = prev.notes;
      if (prev.tags !== undefined) entry.tags = prev.tags;
      if (prev.assignee !== undefined) entry.assignee = prev.assignee;
      if (prev.githubIssue !== undefined) entry.githubIssue = prev.githubIssue;
      if (!a.lastModified && sameEntry(entry, prev)) entry.updatedAt = prev.updatedAt;
    }
    byId.set(a.name, entry);
  }

  for (const ar of archived) {
    const prev = byId.get(ar.name);
    const d = dateOnly(ar.lastModified);
    const entry: KanbanEntry = {
      id: ar.name,
      title: prev?.title ?? ar.name,
      lane: "Archived",
      priority: prev?.priority ?? 99,
      specPath: `openspec/changes/archive/${ar.dirName}/`,
      summary: prev?.summary ?? "",
      status: "archived",
      createdAt: prev?.createdAt ?? d,
      updatedAt: d,
      archivedAt: prev?.archivedAt ?? d,
      completedAt: prev?.completedAt ?? d,
    };
    if (prev) {
      if (prev.notes !== undefined) entry.notes = prev.notes;
      if (prev.tags !== undefined) entry.tags = prev.tags;
      if (prev.assignee !== undefined) entry.assignee = prev.assignee;
      if (prev.githubIssue !== undefined) entry.githubIssue = prev.githubIssue;
      if (!ar.lastModified && sameEntry(entry, prev)) entry.updatedAt = prev.updatedAt;
    }
    byId.set(ar.name, entry);
  }

  return [...byId.values()];
}

export async function applyArchives(cwd: string, kanbanPath: string): Promise<void> {
  const archiveDir = join(cwd, "openspec", "changes", "archive");
  if (!existsSync(archiveDir)) return;

  const archived: SyncArchivedChange[] = [];
  for (const dir of readdirSync(archiveDir)) {
    const m = dir.match(/^\d{4}-\d{2}-\d{2}-(.+)$/);
    const name = m ? m[1] : dir;
    archived.push({ name, dirName: dir });
  }

  let current: KanbanEntry[] = [];
  try {
    current = await readKanban(kanbanPath);
  } catch {
    current = [];
  }

  const byId = new Map(current.map((e) => [e.id, e]));
  const d = new Date().toISOString().slice(0, 10);
  let changed = false;
  const entries = [...current];

  for (const ar of archived) {
    const prev = byId.get(ar.name);
    if (prev && prev.lane.toLowerCase() === "archived") continue;

    changed = true;
    const entry: KanbanEntry = {
      id: ar.name,
      title: prev?.title ?? ar.name,
      lane: "Archived",
      priority: prev?.priority ?? 99,
      specPath: `openspec/changes/archive/${ar.dirName}/`,
      summary: prev?.summary ?? "",
      status: "archived",
      createdAt: prev?.createdAt ?? d,
      updatedAt: d,
      archivedAt: prev?.archivedAt ?? d,
      completedAt: prev?.completedAt ?? d,
    };
    if (prev) {
      if (prev.notes !== undefined) entry.notes = prev.notes;
      if (prev.tags !== undefined) entry.tags = prev.tags;
      if (prev.assignee !== undefined) entry.assignee = prev.assignee;
      if (prev.githubIssue !== undefined) entry.githubIssue = prev.githubIssue;
      const idx = entries.findIndex((e) => e.id === ar.name);
      entries[idx] = entry;
    } else {
      entries.push(entry);
    }
  }

  if (changed) await writeKanban(kanbanPath, entries);
}

export async function applyNewChanges(cwd: string, kanbanPath: string): Promise<void> {
  const changesDir = join(cwd, "openspec", "changes");
  if (!existsSync(changesDir)) return;

  const folders = readdirSync(changesDir).filter((d) => d !== "archive");

  let current: KanbanEntry[] = [];
  try {
    current = await readKanban(kanbanPath);
  } catch {
    current = [];
  }

  const existingIds = new Set(current.map((e) => e.id));
  const d = new Date().toISOString().slice(0, 10);
  const toAdd: KanbanEntry[] = [];

  for (const folder of folders) {
    if (existingIds.has(folder)) continue;
    const proposalPath = join(changesDir, folder, "proposal.md");
    if (!existsSync(proposalPath)) continue;

    const m = folder.match(/^[a-z]+-(\d+)-/);
    const priority = m ? parseInt(m[1], 10) : 99;

    let summary = "";
    try {
      const content = readFileSync(proposalPath, "utf8");
      const whyMatch = content.match(/^## Why\s*\n+([\s\S]*?)(?=\n##|\s*$)/m);
      if (whyMatch) {
        const text = whyMatch[1].trim();
        const sentence = text.split(/\.\s|\.\n/)[0] ?? text;
        summary = sentence.slice(0, 80);
      }
    } catch { /* ok */ }

    const newEntry: KanbanEntry = {
      id: folder,
      title: folder,
      lane: "Not Started",
      priority,
      specPath: `openspec/changes/${folder}/`,
      summary,
      status: "proposal written",
      createdAt: d,
      updatedAt: d,
    };
    toAdd.push(newEntry);
  }

  if (toAdd.length > 0) await writeKanban(kanbanPath, [...current, ...toAdd]);
}

export async function syncFromOpenSpec(
  openspecPath: string,
  kanbanPath: string,
  runner?: (cmd: string, args: string[], cwd: string) => string
): Promise<void> {
  const run = runner ?? ((cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: "utf8" }));
  const listRaw = run("openspec", ["list", "--json"], openspecPath);
  const list = JSON.parse(listRaw) as {
    changes: { name: string; lastModified: string; completedTasks?: number; totalTasks?: number }[];
  };
  const active: SyncActiveChange[] = list.changes.map((c) => {
    const statusRaw = run("openspec", ["status", "--change", c.name, "--json"], openspecPath);
    const st = JSON.parse(statusRaw) as { artifacts: { id: string; status: string }[] };
    return { ...c, artifacts: st.artifacts ?? [] };
  });

  const archiveDir = join(openspecPath, "openspec", "changes", "archive");
  const archived: SyncArchivedChange[] = [];
  if (existsSync(archiveDir)) {
    for (const dir of readdirSync(archiveDir)) {
      const m = dir.match(/^\d{4}-\d{2}-\d{2}-(.+)$/);
      const name = m ? m[1] : dir;
      archived.push({ name, dirName: dir });
    }
  }

  let current: KanbanEntry[] = [];
  try {
    current = await readKanban(kanbanPath);
  } catch {
    current = [];
  }
  const merged = mergeSync(current, active, archived);
  await writeKanban(kanbanPath, merged);
}
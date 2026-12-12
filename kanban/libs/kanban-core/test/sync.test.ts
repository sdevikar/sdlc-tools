import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeSync } from "../src/sync.js";

test("mergeSync preserves priority and notes", () => {
  const existing = [
    { id: "a", title: "a", lane: "In Progress", priority: 2, specPath: "x", summary: "s", status: "old", createdAt: "2026-10-01", updatedAt: "2026-10-01", notes: "keep" } as any,
  ];
  const active = [{ name: "a", lastModified: "2026-10-02T00:00:00Z", artifacts: [{ id: "proposal", status: "done" }, { id: "design", status: "done" }, { id: "tasks", status: "blocked" }] }];
  const merged = mergeSync(existing, active, []);
  assert.equal(merged[0].priority, 2);
  assert.equal(merged[0].notes, "keep");
  assert.equal(merged[0].lane, "Not Started");
  assert.equal(merged[0].status, "design in progress");
});

test("mergeSync sets lane and status from ticked tasks and keeps Blocked", () => {
  const card = (id: string, lane: string) => ({ id, title: id, lane, priority: 1, specPath: "x", summary: "s", status: "old", createdAt: "2026-10-01", updatedAt: "2026-10-01" }) as any;
  const change = (name: string, completedTasks: number, totalTasks: number) => ({ name, lastModified: "2026-10-02T00:00:00Z", artifacts: [], completedTasks, totalTasks });
  const merged = mergeSync([card("none", "In Progress"), card("stuck", "Blocked")],
    [change("none", 0, 8), change("some", 6, 8), change("all", 4, 4), change("stuck", 1, 4)], []);
  const got = Object.fromEntries(merged.map((e) => [e.id, [e.lane, e.status]]));
  assert.deepEqual(got, {
    none: ["Not Started", "0/8 tasks"], some: ["In Progress", "6/8 tasks"],
    all: ["In Progress", "tasks done"], stuck: ["Blocked", "1/4 tasks"],
  });
});

test("mergeSync moves archived", () => {
  const existing = [{ id: "a", title: "a", lane: "In Progress", priority: 3, specPath: "x", summary: "s", status: "tasks ready", createdAt: "2026-10-01", updatedAt: "2026-10-01" } as any];
  const merged = mergeSync(existing, [], [{ name: "a", dirName: "2026-10-03-a" }]);
  assert.equal(merged[0].lane, "Archived");
  assert.equal(merged[0].status, "archived");
});

test("mergeSync adds new active", () => {
  const active = [{ name: "b", lastModified: "2026-10-02T00:00:00Z", artifacts: [{ id: "proposal", status: "done" }, { id: "design", status: "blocked" }, { id: "tasks", status: "blocked" }] }];
  const merged = mergeSync([], active, []);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].id, "b");
  assert.equal(merged[0].priority, 99);
});

test("mergeSync keeps updatedAt of an unchanged archived entry", () => {
  const existing = [{ id: "a", title: "a", lane: "Archived", priority: 3, specPath: "openspec/changes/archive/2026-10-03-a/", summary: "s", status: "archived", createdAt: "2026-10-01", updatedAt: "2026-10-03", archivedAt: "2026-10-03", completedAt: "2026-10-03" } as any];
  const merged = mergeSync(existing, [], [{ name: "a", dirName: "2026-10-03-a" }]);
  assert.equal(merged[0].updatedAt, "2026-10-03");
});

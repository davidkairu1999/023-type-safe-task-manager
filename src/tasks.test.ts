import { describe, expect, it } from "vitest";
import {
  isTask,
  loadTasks,
  saveTasks,
  selectTasks,
  STORAGE_KEY,
  taskReducer,
} from "./tasks";
import type { Filters, Task } from "./tasks";
const first: Task = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "Draft a fictional brief",
  priority: "high",
  createdAt: "2026-11-01T12:00:00.000Z",
  completedAt: null,
};
const second: Task = {
  ...first,
  id: "00000000-0000-4000-8000-000000000002",
  title: "Review colors",
  priority: "low",
  createdAt: "2026-11-02T12:00:00.000Z",
};
const filters: Filters = {
  status: "all",
  priority: "all",
  search: "",
  sort: "newest",
};
describe("task transitions", () => {
  it("adds a validated task without modifying the previous collection", () => {
    const before = Object.freeze([first]);
    const next = taskReducer([...before], { type: "add", task: second });
    expect(next).toEqual([second, first]);
    expect(before).toEqual([first]);
  });
  it("refuses duplicate IDs and malformed new tasks", () => {
    const before = [first];
    expect(taskReducer(before, { type: "add", task: first })).toBe(before);
    expect(
      taskReducer(before, { type: "add", task: { ...second, title: "" } }),
    ).toBe(before);
  });
  it("edits title and priority without changing ID or timestamps", () => {
    const result = taskReducer([first], {
      type: "edit",
      id: first.id,
      title: "  New title  ",
      priority: "medium",
    });
    expect(result[0]).toEqual({
      ...first,
      title: "New title",
      priority: "medium",
    });
    expect(first.title).toBe("Draft a fictional brief");
  });
  it("rejects whitespace and oversized edited titles", () => {
    const before = [first];
    for (const title of [" ", "x".repeat(161)])
      expect(
        taskReducer(before, {
          type: "edit",
          id: first.id,
          title,
          priority: "low",
        }),
      ).toBe(before);
  });
  it("completes once, preserving the first completion timestamp", () => {
    const completed = taskReducer([first], {
      type: "complete",
      id: first.id,
      at: "2026-11-03T00:00:00.000Z",
    });
    expect(completed[0].completedAt).toBe("2026-11-03T00:00:00.000Z");
    expect(
      taskReducer(completed, {
        type: "complete",
        id: first.id,
        at: "2026-11-04T00:00:00.000Z",
      })[0],
    ).toBe(completed[0]);
    expect(first.completedAt).toBeNull();
  });
  it("refuses completion before creation or invalid timestamps", () => {
    for (const at of ["bad", "2026-10-01T00:00:00.000Z"])
      expect(
        taskReducer([first], { type: "complete", id: first.id, at })[0],
      ).toBe(first);
  });
  it("reopens with a null completion date and unchanged creation date", () => {
    const completed = { ...first, completedAt: "2026-11-03T00:00:00.000Z" };
    expect(taskReducer([completed], { type: "reopen", id: first.id })).toEqual([
      first,
    ]);
    expect(taskReducer([first], { type: "reopen", id: first.id })[0]).toBe(
      first,
    );
  });
  it("deletes only the selected ID and ignores unknown IDs", () => {
    expect(
      taskReducer([first, second], { type: "delete", id: first.id }),
    ).toEqual([second]);
    expect(
      taskReducer([first], {
        type: "edit",
        id: "absent",
        title: "Other",
        priority: "low",
      })[0],
    ).toBe(first);
  });
});
describe("runtime storage boundary", () => {
  it("accepts canonical valid task records and rejects invalid fields", () => {
    expect(isTask(first)).toBe(true);
    for (const value of [
      null,
      [],
      "task",
      { ...first, id: "123" },
      { ...first, priority: "critical" },
      { ...first, title: "  title  " },
      { ...first, createdAt: "2026-01-01" },
      { ...first, completedAt: "bad" },
      { ...first, completedAt: "2025-01-01T00:00:00.000Z" },
    ])
      expect(isTask(value)).toBe(false);
  });
  it("loads absent storage as a writable empty collection", () =>
    expect(loadTasks({ getItem: () => null })).toEqual({
      tasks: [],
      blocked: false,
      error: null,
    }));
  it("loads a versioned collection without altering timestamps", () =>
    expect(
      loadTasks({
        getItem: () => JSON.stringify({ version: 1, tasks: [first] }),
      }),
    ).toEqual({ tasks: [first], blocked: false, error: null }));
  it.each([
    "{broken",
    "null",
    '{"version":2,"tasks":[]}',
    '{"version":1,"tasks":[{}]}',
    JSON.stringify({ version: 1, tasks: [first, first] }),
  ])("blocks writes for malformed or unsupported storage %s", (raw) => {
    let preserved = raw;
    const result = loadTasks({ getItem: () => preserved });
    expect(result.blocked).toBe(true);
    expect(result.error).toContain("preserved");
    expect(preserved).toBe(raw);
    preserved = "";
  });
  it("handles unavailable reads", () =>
    expect(
      loadTasks({
        getItem: () => {
          throw new Error("disabled");
        },
      }).blocked,
    ).toBe(true));
  it("saves to the namespaced key with a versioned envelope", () => {
    let key = "";
    let value = "";
    expect(
      saveTasks(
        {
          setItem: (k, v) => {
            key = k;
            value = v;
          },
        },
        [first],
      ),
    ).toBeNull();
    expect(key).toBe(STORAGE_KEY);
    expect(JSON.parse(value)).toEqual({ version: 1, tasks: [first] });
  });
  it("reports quota failures without pretending persistence succeeded", () =>
    expect(
      saveTasks(
        {
          setItem: () => {
            throw new DOMException("Full", "QuotaExceededError");
          },
        },
        [first],
      ),
    ).toContain("could not be saved"));
});
describe("derived views", () => {
  it("combines case-insensitive search, status, and priority", () => {
    const done = { ...first, completedAt: "2026-11-03T00:00:00.000Z" };
    expect(
      selectTasks([done, second], {
        ...filters,
        status: "completed",
        priority: "high",
        search: "  BRIEF ",
      }),
    ).toEqual([done]);
    expect(selectTasks([done, second], { ...filters, status: "open" })).toEqual(
      [second],
    );
  });
  it("orders by newest then stable ID without mutating input", () => {
    const tied = { ...second, createdAt: first.createdAt };
    const before = [tied, first];
    expect(selectTasks(before, filters)).toEqual([first, tied]);
    expect(before).toEqual([tied, first]);
    expect(selectTasks([first, second], filters)).toEqual([second, first]);
  });
  it("orders priority first with deterministic date ties", () =>
    expect(
      selectTasks([second, first], { ...filters, sort: "priority" }),
    ).toEqual([first, second]));
  it("returns an empty result for an unmatched combination", () =>
    expect(
      selectTasks([first], { ...filters, priority: "low", search: "missing" }),
    ).toEqual([]));
});

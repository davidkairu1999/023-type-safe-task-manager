export const priorities = ["high", "medium", "low"] as const;
export type Priority = (typeof priorities)[number];
export type Task = {
  id: string;
  title: string;
  priority: Priority;
  createdAt: string;
  completedAt: string | null;
};
export type Status = "all" | "open" | "completed";
export type TaskAction =
  | { type: "add"; task: Task }
  | { type: "edit"; id: string; title: string; priority: Priority }
  | { type: "complete"; id: string; at: string }
  | { type: "reopen"; id: string }
  | { type: "delete"; id: string };

export const STORAGE_KEY = "project100:023:tasks:v1";
export const MAX_TITLE = 160;
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isPriority = (value: unknown): value is Priority =>
  priorities.some((p) => p === value);
const isDate = (value: unknown): value is string =>
  typeof value === "string" &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString() === value;
export function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    uuid.test(t.id) &&
    typeof t.title === "string" &&
    t.title.trim() === t.title &&
    t.title.length > 0 &&
    t.title.length <= MAX_TITLE &&
    isPriority(t.priority) &&
    isDate(t.createdAt) &&
    (t.completedAt === null ||
      (isDate(t.completedAt) && t.completedAt >= t.createdAt))
  );
}
export function taskReducer(tasks: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case "add":
      return isTask(action.task) && !tasks.some((t) => t.id === action.task.id)
        ? [action.task, ...tasks]
        : tasks;
    case "delete":
      return tasks.filter((t) => t.id !== action.id);
    case "edit": {
      const title = action.title.trim();
      if (!title || title.length > MAX_TITLE || !isPriority(action.priority))
        return tasks;
      return tasks.map((t) =>
        t.id === action.id ? { ...t, title, priority: action.priority } : t,
      );
    }
    case "complete":
      return tasks.map((t) =>
        t.id === action.id &&
        !t.completedAt &&
        isDate(action.at) &&
        action.at >= t.createdAt
          ? { ...t, completedAt: action.at }
          : t,
      );
    case "reopen":
      return tasks.map((t) =>
        t.id === action.id && t.completedAt ? { ...t, completedAt: null } : t,
      );
  }
}
export type Filters = {
  status: Status;
  priority: Priority | "all";
  search: string;
  sort: "newest" | "priority";
};
export function selectTasks(tasks: readonly Task[], filters: Filters): Task[] {
  const query = filters.search.trim().toLocaleLowerCase("en");
  return tasks
    .filter(
      (t) =>
        (filters.status === "all" ||
          (filters.status === "completed"
            ? !!t.completedAt
            : !t.completedAt)) &&
        (filters.priority === "all" || t.priority === filters.priority) &&
        t.title.toLocaleLowerCase("en").includes(query),
    )
    .sort(
      (a, b) =>
        (filters.sort === "priority"
          ? priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
          : 0) ||
        b.createdAt.localeCompare(a.createdAt) ||
        a.id.localeCompare(b.id),
    );
}
export type Loaded = { tasks: Task[]; blocked: boolean; error: string | null };
export function loadTasks(storage: Pick<Storage, "getItem">): Loaded {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return { tasks: [], blocked: false, error: null };
    const data: unknown = JSON.parse(raw);
    if (
      typeof data !== "object" ||
      data === null ||
      !("version" in data) ||
      data.version !== 1 ||
      !("tasks" in data) ||
      !Array.isArray(data.tasks) ||
      !data.tasks.every(isTask) ||
      new Set(data.tasks.map((t) => t.id)).size !== data.tasks.length
    )
      throw new Error("Invalid storage");
    return { tasks: data.tasks, blocked: false, error: null };
  } catch {
    return {
      tasks: [],
      blocked: true,
      error:
        "Saved tasks could not be read. Existing storage is preserved. Changes stay in this tab; repair or clear this project’s storage before reloading.",
    };
  }
}
export function saveTasks(
  storage: Pick<Storage, "setItem">,
  tasks: Task[],
): string | null {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tasks }));
    return null;
  } catch {
    return "Your latest changes could not be saved. Keep this tab open and retry when browser storage is available.";
  }
}

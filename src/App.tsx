import { useEffect, useReducer, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  isPriority,
  loadTasks,
  MAX_TITLE,
  priorities,
  saveTasks,
  selectTasks,
  taskReducer,
} from "./tasks";
import type { Filters, Priority, Task, TaskAction } from "./tasks";

const initialFilters: Filters = {
  status: "all",
  priority: "all",
  search: "",
  sort: "newest",
};
const date = (value: string) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
function loadInitial() {
  try {
    return loadTasks(window.localStorage);
  } catch {
    return {
      tasks: [],
      blocked: true,
      error:
        "Browser storage is unavailable. Changes stay in this tab and will be lost on reload.",
    };
  }
}
export default function App() {
  const [initial] = useState(loadInitial);
  const [tasks, dispatch] = useReducer(taskReducer, initial.tasks);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [formError, setFormError] = useState("");
  const [storageError, setStorageError] = useState<string | null>(
    initial.error,
  );
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState<Priority>("medium");
  const [editError, setEditError] = useState("");
  const newTitle = useRef<HTMLInputElement>(null);
  const editInput = useRef<HTMLInputElement>(null);
  const editButton = useRef<HTMLButtonElement | null>(null);
  const changed = useRef(false);
  useEffect(() => {
    if (editing) editInput.current?.focus();
  }, [editing]);
  useEffect(() => {
    if (!changed.current || initial.blocked) return;
    try {
      setStorageError(saveTasks(window.localStorage, tasks));
    } catch {
      setStorageError(
        "Browser storage is unavailable. Keep this tab open to preserve your latest changes.",
      );
    }
  }, [tasks, initial.blocked]);
  const update = (action: TaskAction, message: string) => {
    changed.current = true;
    dispatch(action);
    setNotice(message);
  };
  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setFormError("Give your task a short, descriptive title.");
      newTitle.current?.focus();
      return;
    }
    update(
      {
        type: "add",
        task: {
          id: crypto.randomUUID(),
          title: title.trim(),
          priority,
          createdAt: new Date().toISOString(),
          completedAt: null,
        },
      },
      "Task added.",
    );
    setTitle("");
    setFormError("");
    newTitle.current?.focus();
  };
  const beginEdit = (task: Task, button: HTMLButtonElement) => {
    editButton.current = button;
    setEditing(task.id);
    setEditTitle(task.title);
    setEditPriority(task.priority);
    setEditError("");
  };
  const endEdit = () => {
    setEditing(null);
    editButton.current?.focus();
  };
  const saveEdit = (event: FormEvent) => {
    event.preventDefault();
    if (!editTitle.trim()) {
      setEditError("A task title cannot be empty.");
      editInput.current?.focus();
      return;
    }
    if (editing)
      update(
        { type: "edit", id: editing, title: editTitle, priority: editPriority },
        "Task updated.",
      );
    endEdit();
  };
  const remove = (task: Task) => {
    if (window.confirm(`Delete “${task.title}”? This cannot be undone.`)) {
      update({ type: "delete", id: task.id }, "Task deleted.");
      newTitle.current?.focus();
    }
  };
  const retry = () => {
    try {
      setStorageError(saveTasks(window.localStorage, tasks));
    } catch {
      setStorageError(
        "Browser storage is still unavailable. Your changes remain in this tab.",
      );
    }
  };
  const completed = tasks.filter((t) => t.completedAt).length;
  const open = tasks.length - completed;
  const visible = selectTasks(tasks, filters);
  const percent = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  return (
    <div className="app-shell">
      <a className="skip-link" href="#workspace">
        Skip to workspace
      </a>
      <header className="site-header">
        <a className="brand" href="#workspace">
          <span className="brand-mark" aria-hidden="true">
            ✓
          </span>{" "}
          Clearspace<span className="brand-label">TASKS</span>
        </a>
        <span className="local-tag">
          <span aria-hidden="true">▣</span> Your browser, your space
        </span>
      </header>
      <main id="workspace" tabIndex={-1}>
        <div className="intro">
          <div>
            <p className="eyebrow">A LITTLE FOCUS GOES A LONG WAY</p>
            <h1>
              Make room for
              <br />
              <span>what matters.</span>
            </h1>
            <p className="intro-copy">
              A quieter place to organize your next steps.
            </p>
          </div>
          <div className="intro-art" aria-hidden="true">
            <div className="art-orbit" />
            <div className="art-note note-one">
              <span />
              <span />
              <i>✓</i>
            </div>
            <div className="art-note note-two">
              <span />
              <span />
              <i>✓</i>
            </div>
            <span className="art-star">✦</span>
          </div>
        </div>
        {storageError && (
          <div className="storage-alert" role="alert">
            <strong>Storage needs attention</strong>
            <p>{storageError}</p>
            {!initial.blocked && <button onClick={retry}>Retry save</button>}
          </div>
        )}
        <div className="workspace-grid">
          <aside aria-label="Workspace overview">
            <section className="progress-card">
              <p className="eyebrow">YOUR MOMENTUM</p>
              <div className="progress-heading">
                <strong>
                  {completed}
                  <span> / {tasks.length}</span>
                </strong>
                <span className="progress-check" aria-hidden="true">
                  ✓
                </span>
              </div>
              <p>tasks completed</p>
              <progress
                value={completed}
                max={tasks.length || 1}
                aria-label={`${percent}% of tasks completed`}
              />
              <p className="small">
                {tasks.length
                  ? `${percent}% complete. One step at a time.`
                  : "Every great plan starts with one task."}
              </p>
            </section>
            <div className="overview-stats">
              <div>
                <span>Still to do</span>
                <strong>{open}</strong>
              </div>
              <div>
                <span>High priority, open</span>
                <strong>
                  {
                    tasks.filter((t) => !t.completedAt && t.priority === "high")
                      .length
                  }
                </strong>
              </div>
            </div>
            <section className="quiet-note">
              <span aria-hidden="true">✧</span>
              <h2>Built for a little clarity</h2>
              <p>
                Capture a thought. Pick a priority. Focus on the next small
                thing.
              </p>
              <p className="small">
                Stored only in this browser. No account, cloud sync, or due
                dates.
              </p>
            </section>
          </aside>
          <div className="task-workspace">
            <section className="composer" aria-labelledby="composer-heading">
              <div className="section-title">
                <h2 id="composer-heading">What’s your next step?</h2>
                <span className="small">Keep it simple.</span>
              </div>
              <form onSubmit={add} noValidate>
                <div className="title-field">
                  <label htmlFor="new-title">Task title</label>
                  <input
                    id="new-title"
                    ref={newTitle}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={MAX_TITLE}
                    placeholder="e.g. Sketch a new idea"
                    aria-invalid={!!formError}
                    aria-describedby={formError ? "title-error" : "title-hint"}
                    required
                  />
                  <span id="title-hint" className="small">
                    Up to {MAX_TITLE} characters.
                  </span>
                  {formError && (
                    <p className="field-error" id="title-error">
                      {formError}
                    </p>
                  )}
                </div>
                <div className="composer-controls">
                  <div>
                    <label htmlFor="new-priority">Priority</label>
                    <select
                      id="new-priority"
                      value={priority}
                      onChange={(e) => {
                        if (isPriority(e.target.value))
                          setPriority(e.target.value);
                      }}
                    >
                      {priorities.map((p) => (
                        <option key={p} value={p}>
                          {p[0].toUpperCase() + p.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button className="primary" type="submit">
                    <span aria-hidden="true">＋</span> Add task
                  </button>
                </div>
              </form>
            </section>
            <section aria-labelledby="tasks-heading" className="task-section">
              <div className="section-title">
                <h2 id="tasks-heading">
                  Your tasks <span className="count-badge">{tasks.length}</span>
                </h2>
                <span
                  className={`save-status ${storageError ? "unsaved" : ""}`}
                >
                  {storageError ? "Unsaved changes" : "Saved on this device"}
                </span>
              </div>
              <div className="toolbar">
                <div className="status-tabs" aria-label="Filter by status">
                  {(["all", "open", "completed"] as const).map((status) => (
                    <button
                      key={status}
                      aria-pressed={filters.status === status}
                      onClick={() => setFilters({ ...filters, status })}
                    >
                      {status === "all"
                        ? "All tasks"
                        : status === "open"
                          ? "To do"
                          : "Completed"}{" "}
                      <span>
                        {status === "all"
                          ? tasks.length
                          : status === "open"
                            ? open
                            : completed}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="filter-row">
                  <div className="search-field">
                    <label htmlFor="search">Search tasks</label>
                    <input
                      id="search"
                      type="search"
                      value={filters.search}
                      onChange={(e) =>
                        setFilters({ ...filters, search: e.target.value })
                      }
                      placeholder="Find a task…"
                    />
                  </div>
                  <div>
                    <label htmlFor="filter-priority">Filter priority</label>
                    <select
                      id="filter-priority"
                      value={filters.priority}
                      onChange={(e) => {
                        if (
                          e.target.value === "all" ||
                          isPriority(e.target.value)
                        )
                          setFilters({ ...filters, priority: e.target.value });
                      }}
                    >
                      <option value="all">All priorities</option>
                      {priorities.map((p) => (
                        <option key={p} value={p}>
                          {p[0].toUpperCase() + p.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="sort">Sort tasks</label>
                    <select
                      id="sort"
                      value={filters.sort}
                      onChange={(e) => {
                        if (
                          e.target.value === "newest" ||
                          e.target.value === "priority"
                        )
                          setFilters({ ...filters, sort: e.target.value });
                      }}
                    >
                      <option value="newest">Newest first</option>
                      <option value="priority">Priority first</option>
                    </select>
                  </div>
                </div>
              </div>
              <p className="results-count" aria-live="polite">
                Showing {visible.length} of {tasks.length} tasks
              </p>
              {visible.length ? (
                <ul className="task-list">
                  {visible.map((task) => (
                    <li
                      key={task.id}
                      className={`task-card ${task.completedAt ? "is-completed" : ""}`}
                    >
                      <div className="task-main">
                        <input
                          className="task-check"
                          type="checkbox"
                          checked={!!task.completedAt}
                          aria-label={`${task.completedAt ? "Reopen" : "Complete"} ${task.title}`}
                          onChange={() =>
                            update(
                              task.completedAt
                                ? { type: "reopen", id: task.id }
                                : {
                                    type: "complete",
                                    id: task.id,
                                    at: new Date(
                                      Math.max(
                                        Date.now(),
                                        Date.parse(task.createdAt),
                                      ),
                                    ).toISOString(),
                                  },
                              task.completedAt
                                ? "Task reopened."
                                : "Task completed.",
                            )
                          }
                        />
                        <div className="task-copy">
                          <h3>{task.title}</h3>
                          <div className="task-meta">
                            <span
                              className={`priority priority-${task.priority}`}
                            >
                              {task.priority} priority
                            </span>
                            <span>
                              Created{" "}
                              <time dateTime={task.createdAt}>
                                {date(task.createdAt)}
                              </time>
                            </span>
                          </div>
                          {task.completedAt && (
                            <p className="completion-date">
                              Completed{" "}
                              <time dateTime={task.completedAt}>
                                {date(task.completedAt)}
                              </time>
                            </p>
                          )}
                        </div>
                        <div className="task-actions">
                          <button
                            onClick={(e) => beginEdit(task, e.currentTarget)}
                            aria-label={`Edit ${task.title}`}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => remove(task)}
                            className="delete"
                            aria-label={`Delete ${task.title}`}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      {editing === task.id && (
                        <form
                          className="edit-form"
                          onSubmit={saveEdit}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") endEdit();
                          }}
                          noValidate
                        >
                          <h4>Edit task</h4>
                          <label htmlFor={`edit-${task.id}`}>
                            Edit task title
                          </label>
                          <input
                            id={`edit-${task.id}`}
                            ref={editInput}
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            maxLength={MAX_TITLE}
                            required
                            aria-invalid={!!editError}
                            aria-describedby={
                              editError ? "edit-error" : undefined
                            }
                          />
                          {editError && (
                            <p className="field-error" id="edit-error">
                              {editError}
                            </p>
                          )}
                          <label htmlFor="edit-priority">Edit priority</label>
                          <select
                            id="edit-priority"
                            value={editPriority}
                            onChange={(e) => {
                              if (isPriority(e.target.value))
                                setEditPriority(e.target.value);
                            }}
                          >
                            {priorities.map((p) => (
                              <option key={p} value={p}>
                                {p[0].toUpperCase() + p.slice(1)}
                              </option>
                            ))}
                          </select>
                          <div className="edit-actions">
                            <button className="primary" type="submit">
                              Save changes
                            </button>
                            <button type="button" onClick={endEdit}>
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  <span aria-hidden="true">{tasks.length ? "⌕" : "✓"}</span>
                  <h3>
                    {tasks.length
                      ? "No tasks match this view"
                      : "A fresh start, just for you"}
                  </h3>
                  <p>
                    {tasks.length
                      ? "Try another search or clear your filters."
                      : "Add your first task above. A little progress starts here."}
                  </p>
                  {tasks.length > 0 && (
                    <button onClick={() => setFilters(initialFilters)}>
                      Clear filters
                    </button>
                  )}
                </div>
              )}
              <p className="sr-only" role="status">
                {notice}
              </p>
            </section>
          </div>
        </div>
      </main>
      <footer>
        <span>Clearspace · Project 023</span>
        <span>An educational demo. Try fictional tasks.</span>
      </footer>
    </div>
  );
}

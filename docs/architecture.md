# Architecture

## Data flow

`main.tsx` mounts `App.tsx`. The app reads localStorage once through `loadTasks`, then passes the recovered collection to React’s reducer. User events dispatch the `TaskAction` discriminated union. `taskReducer` creates new arrays and copies only the affected records. `selectTasks` derives the visible view without changing the source collection. Counts always derive from the complete collection; “Showing X of Y” distinguishes filtered results.

`tasks.ts` contains the pure domain model, transitions, selection, and storage boundary. `App.tsx` owns form input, filters, editing focus, announcements, persistence state, and semantic rendering. `styles.css` supplies the Clearspace visual language and responsive layouts without a runtime styling dependency.

## Invariants

- A task has a valid UUID, trimmed title of 1–160 characters, known priority, canonical ISO creation timestamp, and a null or canonical completion timestamp.
- A completion timestamp cannot precede creation. Completing an already completed task preserves the first timestamp. Reopening removes it. Editing never changes the ID or timestamps.
- Newest sorting is creation descending, then UUID ascending. Priority sorting is high/medium/low, then the same date/UUID order. Sorting acts on the filtered copy.
- The storage envelope is `{ version: 1, tasks: Task[] }`. Unknown versions, malformed objects, invalid task fields, and duplicate IDs block persistence.

## Persistence decisions

The exact key is `project100:023:tasks:v1`. Nothing reads or writes another project’s data. Absent storage starts an empty writable workspace. A corrupt record or read failure produces a visible warning and a blocked persistence mode; in-memory work can continue without replacing the original stored value. The app never “repairs” data by dropping invalid records silently.

After user changes, an effect serializes the full collection. Quota or permission failures keep the current reducer state, show unsaved status, and offer an explicit retry. A newly loaded tab does not immediately write its recovered data. Existing data remains untouched until the user changes it. Browser storage can be evicted; there is no automatic backup or encryption.

## Accessibility and responsive design

The interface uses real forms, labels, checkboxes, buttons, a native select, semantic headings, a skip link, a live result count, and a status announcement. Inline editing focuses the title; Escape or Cancel restores the edit-button focus. Native confirmation guards deletion, and confirmed deletion returns focus to the creation field. A 375px layout stacks the workspace; tablet and desktop layouts retain context beside the task list. Custom styles expose keyboard focus, and reduced-motion styles suppress animation.

## Trade-offs

A reducer is sufficient for this local educational MVP; a store framework or backend would add little value. Native confirmation makes deletion deliberate without maintaining a custom focus-trap dialog. No cross-tab merge is attempted: the last valid writer wins, so use one active tab. Dates display in the browser’s timezone while stored timestamps remain UTC. UUID tie-breaking is stable even when timestamps coincide.

Reserved due dates are absent from the model and interface so the independent challenge remains meaningful.

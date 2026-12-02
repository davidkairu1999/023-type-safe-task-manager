# Learning guide — pending personal practice

Implementation is ready for review; documentation review, personal walkthrough, and an independently implemented change remain pending.

## Source-reading order

1. `src/tasks.ts`: read the `Task` and `TaskAction` types, then identify invariants enforced at runtime.
2. `taskReducer`: trace add → complete → edit → reopen, noting which references remain stable.
3. `selectTasks`: predict how combined filters and tie-breaking change the view.
4. `loadTasks` and `saveTasks`: distinguish malformed reads from failed writes and explain why data is preserved.
5. `src/App.tsx`: trace one keyboard interaction from DOM event to reducer, persistence, and live feedback.
6. `src/tasks.test.ts`, `src/App.test.tsx`, and `e2e/tasks.spec.ts`: compare domain, component, and real-browser evidence.

## Prediction exercises

- Two tasks share a creation timestamp and priority. Which appears first, and why?
- Complete a task twice, then reopen it. Predict the stored completion values after each operation.
- Change the search while viewing completed high-priority tasks. Which counts should change?
- Start with an unsupported storage version, then add a task. Predict the raw storage value and visible warning.

## Debugging exercises

- In a temporary local branch, remove the duplicate-ID guard. Which existing test detects the regression?
- Make `selectTasks` sort the original array and explain the resulting mutation using a failing test.
- Simulate `QuotaExceededError` in a test. Demonstrate that retry succeeds and the task never disappears.
- Explain why a TypeScript interface alone cannot validate JSON loaded from a previous application version.

## Interview questions

- Why separate pure transitions from timestamps and UUID generation?
- How do you make sorting deterministic when two records have equal primary keys?
- What is the difference between an immutable update and a deep clone of all state?
- Why must stored user input be treated as unknown at runtime?
- How could you migrate this versioned format without silently destroying old data?
- How would you handle concurrent tabs if collaboration became a requirement?
- Which accessibility behaviors are not established by an automated scan?

## Reserved independent challenge — unimplemented

Add due dates and an overdue-task filter. Define timezone and day-boundary semantics first. Extend runtime validation so existing version-1 records remain valid or migrate through an explicit, tested path. Add domain and keyboard-focused tests, explain your decisions, and demonstrate the change independently before marking any learning flag complete.

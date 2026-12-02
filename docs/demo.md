# Demonstration

Use fictional sample tasks only. The application starts empty and does not transmit data.

1. Start the production preview (`npm run build`, `npm run preview`) and open its project base path.
2. Add “Sketch the welcome experience” with High priority, then two more fictional tasks with Medium and Low priorities.
3. Use the checkbox to complete and reopen a task. Observe the counts and timestamp changes.
4. Edit a task’s title and priority. Escape cancels editing and returns focus to its Edit button.
5. Combine the To do filter, High priority, and a title search. Search for an absent term and clear filters.
6. Reload to verify persistence. Delete a task once with Cancel and once with confirmation.
7. Navigate using Tab, Enter, and Space. Repeat at 375, 768, and 1440 pixels.

The screenshots are captured from the functioning production build using deterministic fictional data:

- [Mobile, 375px](screenshots/tasks-375.png)
- [Tablet, 768px](screenshots/tasks-768.png)
- [Desktop, 1440px](screenshots/tasks-1440.png)

For failure demonstrations, use tests or an isolated browser context. Do not corrupt someone’s real saved tasks. Production-browser tests deliberately seed malformed data and emulate a quota failure, then verify preservation/retry behavior.

Public repository, final release SHA, successful workflow, and deployed HTTPS demonstration are verified by the batch release owner and recorded in the release report. Until those checks finish, local screenshots do not establish a live deployment.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](release.md). Application status is **Implemented**; personal learning remains pending.

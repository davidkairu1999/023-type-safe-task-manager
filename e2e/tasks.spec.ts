import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const key = "project100:023:tasks:v1";
const samples = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    title: "Sketch the welcome experience",
    priority: "high",
    createdAt: "2026-11-30T09:00:00.000Z",
    completedAt: null,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    title: "Explore a calmer color palette",
    priority: "medium",
    createdAt: "2026-11-29T10:00:00.000Z",
    completedAt: null,
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    title: "Write helpful empty-state copy",
    priority: "low",
    createdAt: "2026-11-28T12:00:00.000Z",
    completedAt: null,
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    title: "Collect fictional project ideas",
    priority: "medium",
    createdAt: "2026-11-27T09:00:00.000Z",
    completedAt: "2026-11-28T10:00:00.000Z",
  },
];
for (const width of [375, 768, 1440])
  test(`responsive accessibility and assets at ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const failures: string[] = [];
    page.on("response", (r) => {
      if (r.status() >= 400) failures.push(r.url());
    });
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(
      ({ key, samples }) =>
        localStorage.setItem(
          key,
          JSON.stringify({ version: 1, tasks: samples }),
        ),
      { key, samples },
    );
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.screenshot({
      path: `docs/screenshots/tasks-${width}.png`,
      fullPage: true,
    });
    expect(errors).toEqual([]);
    expect(failures).toEqual([]);
  });
test("keyboard CRUD, immutable identity, timestamp rules, reload and deletion confirmation", async ({
  page,
}) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to workspace" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page
    .getByLabel("Task title", { exact: true })
    .fill("Plan a fictional launch");
  await page.getByLabel("Priority", { exact: true }).selectOption("high");
  await page.getByLabel("Task title", { exact: true }).press("Enter");
  const initial = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) || "{}").tasks[0],
    key,
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Plan a fictional launch" }),
  ).toBeVisible();
  await page
    .getByRole("checkbox", { name: "Complete Plan a fictional launch" })
    .focus();
  await page.keyboard.press("Space");
  await expect(
    page.getByRole("checkbox", { name: "Reopen Plan a fictional launch" }),
  ).toBeChecked();
  const completed = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) || "{}").tasks[0],
    key,
  );
  expect(completed.id).toBe(initial.id);
  expect(Date.parse(completed.completedAt)).toBeGreaterThanOrEqual(
    Date.parse(initial.createdAt),
  );
  await page
    .getByRole("checkbox", { name: "Reopen Plan a fictional launch" })
    .click();
  await page
    .getByRole("button", { name: "Edit Plan a fictional launch" })
    .click();
  await expect(page.getByLabel("Edit task title")).toBeFocused();
  await page.getByLabel("Edit task title").fill("Review a fictional launch");
  await page.getByRole("button", { name: "Save changes" }).click();
  const edited = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) || "{}").tasks[0],
    key,
  );
  expect(edited.id).toBe(initial.id);
  expect(edited.createdAt).toBe(initial.createdAt);
  expect(edited.completedAt).toBeNull();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page
    .getByRole("button", { name: "Delete Review a fictional launch" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Review a fictional launch" }),
  ).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "Delete Review a fictional launch" })
    .click();
  await expect(page.getByText("A fresh start, just for you")).toBeVisible();
});
test("combined filters, sorting and empty results", async ({ page }) => {
  await page.addInitScript(
    ({ key, samples }) =>
      localStorage.setItem(key, JSON.stringify({ version: 1, tasks: samples })),
    { key, samples },
  );
  await page.goto("./");
  await page.getByRole("button", { name: "To do 3" }).click();
  await page.getByLabel("Filter priority").selectOption("high");
  await page.getByLabel("Search tasks").fill("WELCOME");
  await expect(page.getByText("Showing 1 of 4 tasks")).toBeVisible();
  await page.getByLabel("Search tasks").fill("no match");
  await expect(page.getByText("No tasks match this view")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByLabel("Sort tasks").selectOption("priority");
  await expect(page.locator(".task-list h3").first()).toHaveText(
    samples[0].title,
  );
  await expect(page.getByText("Showing 4 of 4 tasks")).toBeVisible();
});
test("malformed data is retained and write failure is explained", async ({
  page,
}) => {
  await page.addInitScript((key) => localStorage.setItem(key, "{broken"), key);
  await page.goto("./");
  await expect(page.getByRole("alert")).toContainText(
    "Existing storage is preserved",
  );
  await page
    .getByLabel("Task title", { exact: true })
    .fill("Unsaved fictional draft");
  await page.getByRole("button", { name: "Add task" }).click();
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe(
    "{broken",
  );
});
test("storage quota failure keeps current work and retry succeeds", async ({
  page,
}) => {
  await page.goto("./");
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    let attempts = 0;
    Object.defineProperty(Storage.prototype, "setItem", {
      configurable: true,
      value(this: Storage, key: string, value: string) {
        if (attempts++ === 0)
          throw new DOMException("Full", "QuotaExceededError");
        return original.call(this, key, value);
      },
    });
  });
  await page
    .getByLabel("Task title", { exact: true })
    .fill("Save when storage returns");
  await page.getByRole("button", { name: "Add task" }).click();
  await expect(page.getByRole("alert")).toContainText("could not be saved");
  await expect(
    page.getByRole("heading", { name: "Save when storage returns" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Retry save" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), key),
  ).toContain("Save when storage returns");
});

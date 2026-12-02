import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { STORAGE_KEY } from "./tasks";
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});
describe("task workspace", () => {
  it("validates empty input, then creates and saves a task", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Add task" }));
    expect(screen.getByLabelText("Task title")).toHaveFocus();
    expect(
      screen.getByText("Give your task a short, descriptive title."),
    ).toBeInTheDocument();
    await user.type(
      screen.getByLabelText("Task title"),
      "Sketch a fictional idea",
    );
    await user.click(screen.getByRole("button", { name: "Add task" }));
    expect(
      screen.getByRole("heading", { name: "Sketch a fictional idea" }),
    ).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    expect(saved.tasks[0].id).toMatch(/^[\da-f-]{36}$/);
    expect(saved.tasks[0].completedAt).toBeNull();
  });
  it("supports complete, reopen, edit and confirmed delete", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Task title"), "Review prototype");
    await user.keyboard("{Enter}");
    await user.click(
      screen.getByRole("checkbox", { name: "Complete Review prototype" }),
    );
    expect(
      screen.getByRole("checkbox", { name: "Reopen Review prototype" }),
    ).toBeChecked();
    await user.click(
      screen.getByRole("checkbox", { name: "Reopen Review prototype" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Edit Review prototype" }),
    );
    expect(screen.getByLabelText("Edit task title")).toHaveFocus();
    await user.clear(screen.getByLabelText("Edit task title"));
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(
      screen.getByText("A task title cannot be empty."),
    ).toBeInTheDocument();
    await user.type(
      screen.getByLabelText("Edit task title"),
      "Review accessibility",
    );
    await user.selectOptions(screen.getByLabelText("Edit priority"), "high");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(
      screen.getByRole("button", { name: "Edit Review accessibility" }),
    ).toHaveFocus();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    await user.click(
      screen.getByRole("button", { name: "Delete Review accessibility" }),
    );
    expect(
      screen.getByRole("heading", { name: "Review accessibility" }),
    ).toBeInTheDocument();
    confirm.mockReturnValue(true);
    await user.click(
      screen.getByRole("button", { name: "Delete Review accessibility" }),
    );
    expect(
      screen.queryByRole("heading", { name: "Review accessibility" }),
    ).not.toBeInTheDocument();
  });
  it("offers empty filtered views and filter reset", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(
      screen.getByLabelText("Task title"),
      "Read a fictional brief",
    );
    await user.keyboard("{Enter}");
    await user.type(screen.getByLabelText("Search tasks"), "missing");
    expect(screen.getByText("No tasks match this view")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(
      screen.getByRole("heading", { name: "Read a fictional brief" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Completed 0" }));
    expect(screen.getByText("No tasks match this view")).toBeInTheDocument();
  });
  it("preserves malformed storage while allowing in-memory work", async () => {
    localStorage.setItem(STORAGE_KEY, "{broken");
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Existing storage is preserved",
    );
    await user.type(screen.getByLabelText("Task title"), "Temporary thought");
    await user.keyboard("{Enter}");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("{broken");
    expect(
      screen.getByRole("heading", { name: "Temporary thought" }),
    ).toBeInTheDocument();
  });
  it("shows write failure and allows retry without losing the task", async () => {
    const user = userEvent.setup();
    render(<App />);
    const write = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("quota", "QuotaExceededError");
      });
    await user.type(screen.getByLabelText("Task title"), "Keep this idea");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("could not be saved");
    write.mockRestore();
    await user.click(screen.getByRole("button", { name: "Retry save" }));
    await waitFor(() =>
      expect(screen.queryByRole("alert")).not.toBeInTheDocument(),
    );
    expect(localStorage.getItem(STORAGE_KEY)).toContain("Keep this idea");
  });
  it("cancels editing with Escape and restores focus", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Task title"), "Make a sketch");
    await user.keyboard("{Enter}");
    await user.click(
      screen.getByRole("button", { name: "Edit Make a sketch" }),
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByLabelText("Edit task title")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Edit Make a sketch" }),
    ).toHaveFocus();
  });
});

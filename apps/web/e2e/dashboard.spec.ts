import { expect, test } from "@playwright/test";

// A fresh browser context (Playwright gives every test a clean profile, so
// there's no localStorage yet) shows the empty-state dashboard.
test.describe("dashboard", () => {
  test("shows the empty state and creates a project", async ({ page }) => {
    await page.goto("/projects");

    await expect(page.getByText("No projects yet.")).toBeVisible();

    await page.getByRole("button", { name: "Create your first project" }).click();

    // Lands in the editor with a fresh scene.
    await expect(page).toHaveURL(/\/editor\?p=/);
    await expect(page.locator("[data-export-frame]")).toBeVisible();
  });

  test("New project button also creates and opens a project", async ({ page }) => {
    await page.goto("/projects");
    await page.getByRole("button", { name: "New project", exact: true }).click();
    await expect(page).toHaveURL(/\/editor\?p=/);
  });

  test("a saved project appears back on the dashboard", async ({ page }) => {
    await page.goto("/projects");
    await page.getByRole("button", { name: "Create your first project" }).click();
    await expect(page).toHaveURL(/\/editor\?p=/);

    await page.goto("/projects");
    // The default scene's code element is titled "snippet.ts" (see
    // makeCodeElement's default) and that becomes the project's title.
    await expect(page.getByText("snippet.ts")).toBeVisible();
  });
});

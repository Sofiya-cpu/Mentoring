import { test, expect } from "@playwright/test";

let id: number;

test.describe("Sign In form", () => {
  test.use({ storageState: "src - playwright/data/states/user1-state.json" });
  test.beforeEach(async () => {
    // await signInPage.visit();
    // await signInPage.signIn(userData.email, userData.password);
    // await expect(dashboardPage.dashboardBackground).toBeVisible();

    id = Date.now();
  });

  test("Create organization", async ({ page }) => {
    await page.goto("http://localhost:3000/org/create");
    await page.locator("#org_name").fill(`${id}`);
    await page
      .locator('button[type="submit"]', { hasText: "Create Organization" })
      .click();
    expect(page).toHaveURL(`http://localhost:3000/org/${id}/dashboard`);
  });
});

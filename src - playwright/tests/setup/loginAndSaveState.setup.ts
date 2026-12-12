import { test, expect } from "../../fixtures/fixtures";
import { ProfileSettingsDropdown } from "../../modals/profileAndSettingsDropdown";
import { successMessages } from "../../constants/messages";

test.describe("Storage States", () => {
  test("Register user1 and save storage state", async ({
    page,
    registrationPage,
  }) => {
    const id = Date.now();
    const profileSettingsDropdown = new ProfileSettingsDropdown(page);

    await registrationPage.register(
      `user${id}`,
      `hrytsyna.sph+${id}@gmail.com`,
      "12345678",
      "12345678",
    );

    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();

    await expect(profileSettingsDropdown.profileAndSettings).toBeVisible();

    await page.context().storageState({
      path: "src - playwright/data/states/user1-state.json",
    });
  });
});

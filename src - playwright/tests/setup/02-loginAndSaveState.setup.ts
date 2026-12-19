import { test, expect } from '../../fixtures/fixtures';
import { successMessages } from '../../constants/messages';
import { saveUserToken } from '../../data/userToken';

test.describe('Storage States', () => {
  test('Register user1 and save storage state', async ({ app, page }) => {
    const id = Date.now();
    const username = `user${id}`;
    const password = '12345678';

    await app.registrationPage.visit();
    await app.registrationPage.register(
      username,
      `hrytsyna.sph+${id}@gmail.com`,
      password,
      password,
    );

    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();
    await expect(app.profileSettingsDropdown.profileAndSettings).toBeVisible();

    await page.context().storageState({
      path: 'src - playwright/data/states/user1-state.json',
    });

    await app.applicationsSettingsPage.visit();
    const token = await app.applicationsSettingsPage.generateToken(
      `token${id}`,
      {
        repository: 'write',
        user: 'write',
        organization: 'write',
        issue: 'write',
      },
    );

    saveUserToken({ username, password, token });
  });
});

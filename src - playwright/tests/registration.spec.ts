import { test, expect } from '../fixtures/fixtures';
import { registrationErrors, successMessages } from '../constants/messages';

test.describe('Registration', () => {
  let id: number;

  test.beforeEach(async ({ app }) => {
    await app.registrationPage.visit();
    id = Date.now();
  });

  test('P - user can register with valid data', async ({ app, page }) => {
    await app.registrationPage.register(
      `user${id}`,
      `hrytsyna.sph+${id}@gmail.com`,
      '12345678',
      '12345678',
    );
    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();
    await expect(app.profileSettingsDropdown.profileAndSettings).toBeVisible();
  });

  test('N - password and confirm password do not match', async ({
    app,
    page,
  }) => {
    await app.registrationPage.register(
      `user${id}`,
      `hrytsyna.sph+${id}@gmail.com`,
      '12345678',
      '87654321',
    );
    await expect(
      page.getByText(registrationErrors.passwordMismatch),
    ).toBeVisible();
  });

  test('N - password is less than 8 chars', async ({ app, page }) => {
    await app.registrationPage.register(
      `user${id}`,
      `hrytsyna.sph+${id}@gmail.com`,
      '1234567',
      '1234567',
    );
    await expect(
      page.getByText(registrationErrors.passwordLength),
    ).toBeVisible();
  });

  test('N - existing username', async ({ app, page }) => {
    const username = `test_user_${id}`;
    const email = `hrytsyna.sph+${id}@gmail.com`;

    await app.registrationPage.register(
      username,
      email,
      '12345678',
      '12345678',
    );
    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();
    await app.profileSettingsDropdown.profileAndSettingsClick();
    await app.profileSettingsDropdown.signOutBtnClick();
    await app.registrationPage.visit();
    await app.registrationPage.register(
      username,
      email,
      '12345678',
      '12345678',
    );
    await expect(
      page.getByText(registrationErrors.usernameTaken),
    ).toBeVisible();
  });

  test('N - incorrect username', async ({ app, page }) => {
    await app.registrationPage.register(
      `user@${id}`,
      `hrytsyna.sph+${id}@gmail.com`,
      '12345678',
      '12345678',
    );
    await expect(
      page.getByText(registrationErrors.incorrectUsername),
    ).toBeVisible();
  });

  test('N - email w/o @', async ({ app, page }) => {
    await app.registrationPage.register(
      `user${id}`,
      `hrytsyna.sph+${id}gmail.com`,
      '12345678',
      '12345678',
    );
    await expect(page).toHaveURL(/\/user\/sign_up/);
    await expect(app.registrationPage.emailAddress).not.toHaveJSProperty(
      'validationMessage',
      '',
    );
    // await expect(page).toHaveScreenshot('emailWithoutAt.png', { mask: [page.locator('#user_name'), page.locator('#email')], timeout: 15_000 });
  });

  test('N - empty fields', async ({ app, page }) => {
    await app.registrationPage.clickRegister();
    await expect(page).toHaveURL(/\/user\/sign_up/);
    await expect(page).toHaveScreenshot('emptyFields.png', {
      maxDiffPixelRatio: 0.01,
    });
  });

  test('P - open signin page from the registration page', async ({ app }) => {
    await app.registrationPage.clickSignInNowBtn();

    await expect(app.signInPage.signInButton).toBeVisible();
    await expect(app.signInPage.registerNowLink).toBeVisible();
  });

  test('P - user can re-login', async ({ app, page }) => {
    const email = `hrytsyna.sph+${id}@gmail.com`;
    const password = '12345678';

    await app.registrationPage.register(`user${id}`, email, password, password);
    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();
    await app.profileSettingsDropdown.profileAndSettingsClick();
    await app.profileSettingsDropdown.signOutBtnClick();
    await app.signInPage.visit();
    await app.signInPage.signIn(email, password);
    await expect(app.profileSettingsDropdown.profileAndSettings).toBeVisible();
  });
});

import { test, expect } from "@playwright/test";
import { RegistrationPage } from "../pages/registrationPage";
import { SignInPage } from "../pages/signInPage";
import { registrationErrors, successMessages } from "../constants/messages";
import { ProfileSettingsDropdown } from "../modals/profileAndSettingsDropdown";

test.describe("Registration", () => {
  let id: number;
  let signInPage: SignInPage;
  let registrationPage: RegistrationPage;
  let profileSettingsDropdown: ProfileSettingsDropdown;

  test.beforeEach(async ({ page }) => {
    signInPage = new SignInPage(page);
    registrationPage = new RegistrationPage(page);
    profileSettingsDropdown = new ProfileSettingsDropdown(page);

    await registrationPage.visit();
    id = Date.now();
  });

  test("P - user can register with valid data", async ({ page }) => {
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
  });

  test("N - password and confirm password do not match", async ({ page }) => {
    await registrationPage.register(
      `user${id}`,
      `hrytsyna.sph+${id}@gmail.com`,
      "12345678",
      "87654321",
    );

    await expect(
      page.getByText(registrationErrors.passwordMismatch),
    ).toBeVisible();
  });

  test("N - password is less than 8 chars", async ({ page }) => {
    await registrationPage.register(
      `user${id}`,
      `hrytsyna.sph+${id}@gmail.com`,
      "1234567",
      "1234567",
    );

    await expect(
      page.getByText(registrationErrors.passwordLength),
    ).toBeVisible();
  });

  test("N - existing username", async ({ page }) => {
    const username = `test_user_${id}`;
    const email = `hrytsyna.sph+${id}@gmail.com`;

    await registrationPage.register(username, email, "12345678", "12345678");

    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();

    await profileSettingsDropdown.profileAndSettingsClick();
    await profileSettingsDropdown.signOutBtnClick();

    await registrationPage.visit();
    await registrationPage.register(username, email, "12345678", "12345678");

    await expect(
      page.getByText(registrationErrors.usernameTaken),
    ).toBeVisible();
  });

  test("N - incorrect username", async ({ page }) => {
    await registrationPage.register(
      `user@${id}`,
      `hrytsyna.sph+${id}@gmail.com`,
      "12345678",
      "12345678",
    );

    await expect(
      page.getByText(registrationErrors.incorrectUsername),
    ).toBeVisible();
  });

  test("N - email w/o @", async ({ page }) => {
    await registrationPage.register(
      `user${id}`,
      `hrytsyna.sph+${id}gmail.com`,
      "12345678",
      "12345678",
    );

    await expect(page).toHaveURL(/\/user\/sign_up/);
    await expect(registrationPage.emailAddress).not.toHaveJSProperty(
      "validationMessage",
      "",
    );
  });

  test("N - empty fields", async ({ page }) => {
    await registrationPage.clickRegister();
    await expect(page).toHaveURL(/\/user\/sign_up/);
  });

  test("P - open signin page from the registration page", async () => {
    await registrationPage.clickSignInNowBtn();

    await expect(signInPage.signInButton).toBeVisible();
    await expect(signInPage.registerNowLink).toBeVisible();
  });

  test("P - user can re-login", async ({ page }) => {
    const email = `hrytsyna.sph+${id}@gmail.com`;
    const password = "12345678";

    await registrationPage.register(`user${id}`, email, password, password);

    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();

    await profileSettingsDropdown.profileAndSettingsClick();
    await profileSettingsDropdown.signOutBtnClick();

    await signInPage.visit();
    await signInPage.signIn(email, password);

    await expect(profileSettingsDropdown.profileAndSettings).toBeVisible();
  });
});

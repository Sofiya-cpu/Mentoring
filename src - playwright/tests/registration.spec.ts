import { test, expect } from "@playwright/test";
import { RegistrationPage } from "../pages/registrationPage";
import { SignInPage } from "../pages/signInPage";
import { DashboardPage } from "../pages/DashboardPage";
import { registrationErrors, successMessages } from "../constants/messages";
import { ProfileSettingsDropdown } from "../modals/profileAndSettingsDropdown";

test.describe("Registration", () => {
  let id: number;
  let signInPage: SignInPage;
  let dashboardPage: DashboardPage;
  let registrationPage: RegistrationPage;
  let profileSettingsDropdown: ProfileSettingsDropdown;

  test.beforeEach(async ({ page }) => {
    signInPage = new SignInPage(page);
    dashboardPage = new DashboardPage(page);
    registrationPage = new RegistrationPage(page);
    profileSettingsDropdown = new ProfileSettingsDropdown(page);

    await registrationPage.visit();
    id = Date.now();
  });

  test("P - user can register with valid data", async ({ page }) => {
    await registrationPage.fillUsername(`user${id}`);
    await registrationPage.fillEmailAddress(`hrytsyna.sph+${id}@gmail.com`);
    await registrationPage.fillPassword("12345678");
    await registrationPage.fillPasswordConfirmation("12345678");

    await registrationPage.clickRegister();

    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();
    await expect(dashboardPage.dashboardBackground).toBeVisible();
  });

  test("N - password and confirm password do not match", async ({ page }) => {
    await registrationPage.fillUsername(`user${id}`);
    await registrationPage.fillEmailAddress(`hrytsyna.sph+${id}@gmail.com`);
    await registrationPage.fillPassword("12345678");
    await registrationPage.fillPasswordConfirmation("87654321");

    await registrationPage.clickRegister();

    await expect(
      page.getByText(registrationErrors.passwordMismatch),
    ).toBeVisible();
  });

  test("N - password is less than 8 chars", async ({ page }) => {
    await registrationPage.fillUsername(`user${id}`);
    await registrationPage.fillEmailAddress(`hrytsyna.sph+${id}@gmail.com`);
    await registrationPage.fillPassword("1234567");
    await registrationPage.fillPasswordConfirmation("1234567");

    await registrationPage.clickRegister();

    await expect(
      page.getByText(registrationErrors.passwordLength),
    ).toBeVisible();
  });

  test("N - existing username", async ({ page }) => {
    const username = `test_user_${id}`;
    await registrationPage.fillUsername(username);
    await registrationPage.fillEmailAddress(`hrytsyna.sph+${id}@gmail.com`);
    await registrationPage.fillPassword("12345678");
    await registrationPage.fillPasswordConfirmation("12345678");

    await registrationPage.clickRegister();

    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();

    await profileSettingsDropdown.profileAndSettingsClick();
    await profileSettingsDropdown.signOutBtnClick();

    await registrationPage.visit();

    await registrationPage.fillUsername(username);
    await registrationPage.fillEmailAddress(`hrytsyna.sph+${id}@gmail.com`);
    await registrationPage.fillPassword("12345678");
    await registrationPage.fillPasswordConfirmation("12345678");

    await registrationPage.clickRegister();

    await expect(
      page.getByText(registrationErrors.usernameTaken),
    ).toBeVisible();
  });

  test("N - incorrect username", async ({ page }) => {
    await registrationPage.fillUsername(`user@${id}`);
    await registrationPage.fillEmailAddress(`hrytsyna.sph+${id}@gmail.com`);
    await registrationPage.fillPassword("12345678");
    await registrationPage.fillPasswordConfirmation("12345678");

    await registrationPage.clickRegister();

    await expect(
      page.getByText(registrationErrors.incorrectUsername),
    ).toBeVisible();
  });

  test("N - email w/o @", async ({ page }) => {
    await registrationPage.fillUsername(`user${id}`);
    await registrationPage.fillEmailAddress(`hrytsyna.sph+${id}gmail.com`);
    await registrationPage.fillPassword("12345678");
    await registrationPage.fillPasswordConfirmation("12345678");

    await registrationPage.clickRegister();

    await expect(page).toHaveURL(/\/user\/sign_up/);
    await expect(registrationPage.emailAddress).not.toHaveJSProperty(
      "validationMessage",
      "",
    );
  });

  test("N - empty fields", async ({ page }) => {
    await registrationPage.clickRegister();
    await expect(page).toHaveURL(/\/user\/sign_up/);
  }); //await expect(locator).toHaveJSProperty(propertyName, expectedValue);

  test("P - open signin page from the registration page", async ({ page }) => {
    await registrationPage.signInNowBtnClick();
    await expect(signInPage.signInButton).toBeVisible();
    await expect(signInPage.registerNowLink).toBeVisible();
  });

  test("P - user can re-login", async ({ page }) => {
    const userNameRelogin = `user${id}`;
    const emailAddressRelogin = `hrytsyna.sph+${id}@gmail.com`;
    const passwordRelogin = "12345678";
    await registrationPage.fillUsername(userNameRelogin);
    await registrationPage.fillEmailAddress(emailAddressRelogin);
    await registrationPage.fillPassword(passwordRelogin);
    await registrationPage.fillPasswordConfirmation(passwordRelogin);

    await registrationPage.clickRegister();

    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();

    await profileSettingsDropdown.profileAndSettingsClick();
    await profileSettingsDropdown.signOutBtnClick();

    await signInPage.visit();

    await signInPage.signIn(emailAddressRelogin, passwordRelogin);
    await expect(dashboardPage.dashboardBackground).toBeVisible();

    await expect(dashboardPage.dashboardBackground).toBeVisible();
  });
});

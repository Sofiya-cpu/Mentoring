import { test, expect } from "@playwright/test";
import { SignInPage } from "../pages/signInPage";
import { DashboardPage } from "../pages/DashboardPage";
import { CreateRepositoryPage } from "../pages/createRepositoryPage.ts";
import { UserRepositoryPage } from "../pages/userRepositoryPage.ts";
import { RegistrationPage } from "../pages/registrationPage.ts";
import { successMessages } from "../constants/messages.ts";

let id: number;
let username: string;
let email: string;
let password: string;

let signInPage: SignInPage;
let dashboardPage: DashboardPage;
let userRepositoryPage: UserRepositoryPage;
let registrationPage: RegistrationPage;
let createRepositoryPage: CreateRepositoryPage;

test.describe("Sign In form", () => {
  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();
    registrationPage = new RegistrationPage(page);

    id = Date.now();
    username = `user${id}`;
    email = `hrytsyna.sph+${id}@gmail.com`;
    password = "12345678";

    await registrationPage.visit();
    await registrationPage.register(username, email, password, password);

    await expect(
      page.getByText(successMessages.successfulRegistration),
    ).toBeVisible();

    await page.close();
  });

  test.beforeEach(async ({ page }) => {
    signInPage = new SignInPage(page);
    dashboardPage = new DashboardPage(page);
    createRepositoryPage = new CreateRepositoryPage(page);
    userRepositoryPage = new UserRepositoryPage(page);

    await signInPage.visit();
    await signInPage.signIn(email, password);
    await dashboardPage.createNewRepository();
  });

  test("Repo name is changed to one with dashes", async () => {
    const repoName = "the repo";
    await createRepositoryPage.fillRepoName(repoName);
    await createRepositoryPage.repoNameChangedWithDashes(repoName);
  });

  test("User can create a new private repo", async () => {
    await createRepositoryPage.fillRepoName(`the-repo-${id}`);
    await createRepositoryPage.checkPrivateCheckbox();
    await createRepositoryPage.clickCreateRepoBtn();
    await expect(userRepositoryPage.repoGuid).toBeVisible();
  });
});

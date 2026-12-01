import { test, expect } from "@playwright/test";
import { SignInPage } from "../pages/signInPage";
import { DashboardPage } from "../pages/DashboardPage";
import { userData } from "../data/users.ts";
import { CreateRepositoryPage } from "../pages/createRepositoryPage.ts";
import { UserRepositoryPage } from "../pages/userRepositoryPage.ts";

let id: number;
let signInPage: SignInPage;
let dashboardPage: DashboardPage;
let userRepositoryPage: UserRepositoryPage;
let createRepositoryPage: CreateRepositoryPage;

test.use({ storageState: 'src - playwright/data/states/user1-state.json' });

test.describe("Sign In form", () => {
  test.beforeEach(async ({ page }) => {
    signInPage = new SignInPage(page);
    dashboardPage = new DashboardPage(page);
    createRepositoryPage = new CreateRepositoryPage(page);
    userRepositoryPage = new UserRepositoryPage(page);

    await dashboardPage.visit();
    // await signInPage.signIn(userData.email, userData.password);
    // await expect(dashboardPage.dashboardBackground).toBeVisible();
    await dashboardPage.createNewRepository();

    id = Date.now();
  });

  test("Repo name is changed to one with dashes", async () => {
    const repoName = "the repo";
    await createRepositoryPage.fillRepoName(repoName);
    await expect(
      await createRepositoryPage.repoNameChangedWithDashes(repoName),
    ).toBeTruthy();
  });

  test("User can create a new private repo", async () => {
    await createRepositoryPage.fillRepoName(`the-repo-${id}`);
    await createRepositoryPage.checkPrivate();
    await createRepositoryPage.clickCreateRepoBtn();
    await expect(userRepositoryPage.repoGuid).toBeVisible();
  });
});

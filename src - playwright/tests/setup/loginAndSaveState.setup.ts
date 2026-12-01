import { test, expect } from "@playwright/test";
import { SignInPage } from "../../pages/signInPage";
import { DashboardPage } from "../../pages/DashboardPage";
import { userData } from "../../data/users.ts";
import { CreateRepositoryPage } from "../../pages/createRepositoryPage.ts";
import { UserRepositoryPage } from "../../pages/userRepositoryPage.ts";

let id: number;
let signInPage: SignInPage;
let dashboardPage: DashboardPage;
let userRepositoryPage: UserRepositoryPage;
let createRepositoryPage: CreateRepositoryPage;

test.describe("Storage States", () => {
    test("Login into user1 and save storage state", async ({ page }) => {
        signInPage = new SignInPage(page);
        dashboardPage = new DashboardPage(page);
        createRepositoryPage = new CreateRepositoryPage(page);
        userRepositoryPage = new UserRepositoryPage(page);

        await signInPage.visit();
        await signInPage.signIn(userData.email, userData.password);
        await expect(dashboardPage.dashboardBackground).toBeVisible();
        await page.context().storageState({ path: 'src - playwright/data/states/user1-state.json' });

    });
});

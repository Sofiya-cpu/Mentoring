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

test.describe("Sign In form", () => {
    test.use({ storageState: 'src - playwright/data/states/user1-state.json' });
    test.beforeEach(async ({ page }) => {
        signInPage = new SignInPage(page);
        dashboardPage = new DashboardPage(page);
        createRepositoryPage = new CreateRepositoryPage(page);
        userRepositoryPage = new UserRepositoryPage(page);

        // await signInPage.visit();
        // await signInPage.signIn(userData.email, userData.password);
        // await expect(dashboardPage.dashboardBackground).toBeVisible();

        id = Date.now();
    })

    test('Create organization', async ({ page }) => {
        await page.goto('http://localhost:3000/org/create');
        await page.locator('#org_name').fill(`${id}`);
        await page.locator('button[type="submit"]', { hasText: 'Create Organization' }).click();
        expect(page).toHaveURL(`http://localhost:3000/org/${id}/dashboard`);
    })

})


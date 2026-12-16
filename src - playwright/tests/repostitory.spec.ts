import { test, expect } from "../fixtures/fixtures";

test.use({ storageState: "src - playwright/data/states/user1-state.json" });

test.describe("Create repository", () => {
    let id: number;

    test.beforeEach(async ({ app }) => {
        await app.dashboardPage.visit();
        await app.dashboardPage.createNewRepository();

        id = Date.now();
    });

    test("Repo name is changed to one with dashes", async ({ app }) => {
        const repoName = "the repo";
        await app.createRepositoryPage.fillRepoName(repoName);
        expect(
            await app.createRepositoryPage.repoNameChangedWithDashes(repoName),
        ).toBeTruthy();
    });

    test("User can create a new private repo", async ({ app }) => {
        await app.createRepositoryPage.fillRepoName(`the-repo-${id}`);
        await app.createRepositoryPage.checkPrivateCheckbox();
        await app.createRepositoryPage.clickCreateRepoBtn();
        await expect(app.userRepositoryPage.repoGuid).toBeVisible();
    });
});
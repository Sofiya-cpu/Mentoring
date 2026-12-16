import { getUserToken } from "../data/userToken";
import { test, expect } from "../fixtures/fixtures";

test.use({ storageState: "src - playwright/data/states/user1-state.json" });

test.describe("Settings -> Repository Settings", () => {
    test('Remove repo', async ({ api, app }) => {
        const repoName = `New-repo-${Date.now()}`;
        await api.repoController.createRepo(repoName);
        await app.repositoryPage.openRepositoryPage(getUserToken().username, repoName);
        await app.repositoryPage.clickSettingsButton();
        await app.page.locator('[data-modal="#delete-repo-modal"]').click();
        await app.page.locator('#delete-repo-modal [name="repo_name"]').fill(`${getUserToken().username}/${repoName}`);
        await app.page.locator('.ui.danger', { hasText: 'Delete Repository' }).click();
        await expect(app.page.getByText('The repository has been deleted.')).toBeVisible();
    })

});
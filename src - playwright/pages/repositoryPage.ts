import { expect, Locator } from "@playwright/test";
import { BasePage } from "../BasePage";

export class RepositoryPage extends BasePage {
    private readonly settingsButton = this.page.locator('[data-text="Settings"]');
    private readonly repoTabs: Locator = this.page.getByRole("main").getByRole("navigation");
    public readonly codeTab: Locator = this.repoTabs.getByRole("link", { name: "Code", exact: true });
    /** Accessible name is "Issues" or "Issues <open count>". */
    public readonly issuesTab: Locator = this.repoTabs.getByRole("link", { name: /^Issues( \d+)?$/ });

    async openRepositoryPage(user: string, slug: string) {
        await this.page.goto(`/${user}/${slug}`);
        await expect(this.codeTab).toBeVisible();
    }
    async clickSettingsButton() {
        await this.settingsButton.click();
    }
}

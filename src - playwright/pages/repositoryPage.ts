import { Locator } from '@playwright/test';
import { BasePage } from '../BasePage';
import { urls } from '../data/urls';

export class RepositoryPage extends BasePage {
    private readonly settingsButton = this.page.locator('[data-text="Settings"]');

    async openRepositoryPage(user: string, slug: string) {
        await this.page.goto(`http://localhost:3000/${user}/${slug}`);
    }
    async clickSettingsButton() {
        await this.settingsButton.click();
    }
}

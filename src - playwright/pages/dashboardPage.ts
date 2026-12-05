import { Locator } from "@playwright/test";
import { BasePage } from "../BasePage";
import { urls } from "../data/urls";

export class DashboardPage extends BasePage {
  private readonly createRepoBtn: Locator = this.page.getByRole("link", {
    name: "New Repository",
  });

  async visit() {
    await this.page.goto(urls.dashboardPage);
  }

  async createNewRepository() {
    await this.createRepoBtn.click();
  }
}

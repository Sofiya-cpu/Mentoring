import { Locator } from "@playwright/test";
import URLS from "../data/urls.json";
import { BasePage } from "../BasePage";
import { createRepositoryPage } from "./createRepositoryPage";

export class DashboardPage extends BasePage {
  public readonly dashboardBackground: Locator = this.page.getByRole("main");
  private readonly createRepoBtn: Locator = this.page.getByRole("link", {
    name: "New Repository",
  });

  async visit() {
    await this.page.goto(URLS.dashboardPage);
  }

  async createNewRepository() {
    await this.createRepoBtn.click();

    return createRepositoryPage;
  }
}

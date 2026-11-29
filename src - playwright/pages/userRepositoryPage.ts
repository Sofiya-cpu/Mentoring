import { expect, Locator } from "@playwright/test";
import { BasePage } from "../BasePage";

export class UserRepositoryPage extends BasePage {
  public readonly repoGuid: Locator = this.page.locator("h4", {
    hasText: "Quick Guide",
  });
}

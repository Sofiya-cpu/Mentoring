import { expect, Locator } from "@playwright/test";
import { BasePage } from "../BasePage";
import { UserRepositoryPage } from "./userRepositoryPage";

export class CreateRepositoryPage extends BasePage {
  private readonly repositoryName: Locator =
    this.page.getByLabel("Repository Name");
  private isPrivateCheckbox: Locator = this.page.getByRole("checkbox", {
    name: "Make repository private",
  });
  private readonly CreateBtn: Locator = this.page.getByRole("button", {
    name: "Create Repository",
  });

  async fillRepoName(repoName: string) {
    await this.repositoryName.fill(repoName);
    await this.repositoryName.blur();
  }

  async checkPrivate() {
    await this.isPrivateCheckbox.click();
  }
  async repoNameChangedWithDashes(repoName: string): Promise<boolean> {
    return (
      (await this.repositoryName.inputValue()) === repoName.replace(/\s+/g, "-")
    );
  }

  async clickCreateRepoBtn() {
    await this.CreateBtn.click();

    return UserRepositoryPage;
  }
}

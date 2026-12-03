import { Locator } from "@playwright/test";
import { BasePage } from "../BasePage";

export class CreateRepositoryPage extends BasePage {
  private readonly repositoryNameField: Locator =
    this.page.getByLabel("Repository Name");
  private isPrivateCheckbox: Locator = this.page.getByRole("checkbox", {
    name: "Make repository private",
  });
  private readonly createBtn: Locator = this.page.getByRole("button", {
    name: "Create Repository",
  });

  async fillRepoName(repoName: string) {
    await this.repositoryNameField.fill(repoName);
    await this.repositoryNameField.blur();
  }

  async checkPrivateCheckbox() {
    await this.isPrivateCheckbox.click();
  }

  async repoNameChangedWithDashes(repoName: string): Promise<boolean> {
    return (
      (await this.repositoryNameField.inputValue()) ===
      repoName.replace(/\s+/g, "-")
    );
  }

  async clickCreateRepoBtn() {
    await this.createBtn.click();
  }
}

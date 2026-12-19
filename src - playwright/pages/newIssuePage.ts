import { expect, Locator } from "@playwright/test";
import { BasePage } from "../BasePage";

/** /{owner}/{repo}/issues/new */
export class NewIssuePage extends BasePage {
  public readonly titleInput: Locator = this.page.getByRole("textbox", { name: "Title" });
  private readonly bodyInput: Locator = this.page.getByRole("textbox", { name: "Leave a comment" });
  private readonly createButton: Locator = this.page.getByRole("button", { name: "Create Issue" });
  /** Error toast, e.g. "Title cannot be empty." (text is prefixed by a repeat counter — use toContainText). */
  public readonly errorToast: Locator = this.page.locator(".toast-body");

  async open(owner: string, repo: string) {
    await this.page.goto(`/${owner}/${repo}/issues/new`);
    await expect(this.createButton).toBeVisible();
  }

  /** Navigates without waiting for the form (e.g. anonymous user is redirected to sign in). */
  async navigate(owner: string, repo: string) {
    await this.page.goto(`/${owner}/${repo}/issues/new`);
  }

  async fillTitle(title: string) {
    await this.titleInput.fill(title);
  }

  async fillBody(body: string) {
    await this.bodyInput.fill(body);
  }

  async clickCreate() {
    await this.createButton.click();
  }

  async createIssue(title: string, body?: string) {
    await this.fillTitle(title);
    if (body !== undefined) await this.fillBody(body);
    await this.clickCreate();
  }

  /** Browser (HTML5) validation message of the Title field. */
  async titleValidationMessage(): Promise<string> {
    return await this.titleInput.evaluate((el: HTMLInputElement) => el.validationMessage);
  }
}

import { expect, Locator } from "@playwright/test";
import { BasePage } from "../BasePage";

export type TokenScope =
  | "activitypub"
  | "issue"
  | "misc"
  | "notification"
  | "organization"
  | "package"
  | "repository"
  | "user";

export type TokenAccess = "read" | "write";

export class ApplicationsSettingsPage extends BasePage {
  private readonly tokenNameInput: Locator = this.page.getByLabel("Token Name");
  private readonly generateTokenBtn: Locator = this.page.getByRole("button", {
    name: "Generate Token",
  });
  public readonly newTokenValue: Locator = this.page.locator(
    "#new-access-token-value",
  );

  async visit() {
    await this.page.goto("/user/settings/applications");
    await expect(this.tokenNameInput).toBeVisible();
  }

  async selectScope(scope: TokenScope, access: TokenAccess) {
    await this.page
      .locator(`input[name="scope-${scope}"][value="${access}:${scope}"]`)
      .check();
  }

  /** Generates a token with the given permissions and returns its value. */
  async generateToken(
    name: string,
    scopes: Partial<Record<TokenScope, TokenAccess>>,
  ): Promise<string> {
    await this.tokenNameInput.fill(name);
    for (const [scope, access] of Object.entries(scopes)) {
      await this.selectScope(scope as TokenScope, access);
    }
    await this.generateTokenBtn.click();

    await expect(this.newTokenValue).toBeVisible();
    return (await this.newTokenValue.innerText()).trim();
  }
}

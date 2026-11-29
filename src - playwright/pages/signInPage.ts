import { expect, Locator } from "@playwright/test";
import URLS from "../data/urls.json";
import { BasePage } from "../BasePage";

export class SignInPage extends BasePage {
  private readonly pageHeader: Locator = this.page.locator("h4", {
    hasText: "Sign In",
  });
  private readonly userNameOrEmailField: Locator = this.page.getByRole(
    "textbox",
    { name: "Username or Email Address *" },
  );
  private readonly passwordField: Locator = this.page.getByRole("textbox", {
    name: "Password",
  });
  public readonly signInButton: Locator = this.page.getByRole("button", {
    name: "Sign In",
  });
  public readonly registerNowLink = this.page.getByRole("link", {
    name: "Register now.",
  });
  public readonly incorrectCredentialsError: Locator = this.page
    .locator("div.flash-error")
    .locator("div", { hasText: "Username or password is incorrect." });

  async visit() {
    await this.page.goto(URLS.signInPage);
    await expect(this.pageHeader).toBeVisible();
  }

  async fillUserNameOrEmail(identifier: string) {
    await this.userNameOrEmailField.fill(identifier);
  }

  async fillPassword(password: string) {
    await this.passwordField.fill(password);
  }

  async clickSignInButton() {
    await this.signInButton.click();
  }

  async signIn(identifier: string, password: string) {
    await this.fillUserNameOrEmail(identifier);
    await this.fillPassword(password);
    await this.clickSignInButton();
  }
}

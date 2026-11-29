import { expect, Locator } from "@playwright/test";
import URLS from "../data/urls.json";
import { BasePage } from "../BasePage";

export class RegistrationPage extends BasePage {
  public readonly pageHeader: Locator = this.page.getByRole("heading", {
    name: "Register",
  });
  private readonly username: Locator = this.page.getByLabel("Username");
  public readonly emailAddress: Locator = this.page.getByLabel("Email Address");
  private readonly password: Locator = this.page.getByLabel("Password", {
    exact: true,
  });
  private readonly passwordConfirm: Locator = this.page.getByLabel(
    "Confirm Password",
    { exact: true },
  );
  private readonly registerAccountBtn: Locator = this.page.getByRole("button", {
    name: "Register Account",
  });
  private readonly signInNowBtn: Locator = this.page.getByRole("link", {
    name: "Sign in now!",
  });

  async visit() {
    await this.page.goto(URLS.registrationPage);
    await expect(this.pageHeader).toBeVisible();
  }

  async signInNowBtnClick() {
    await this.signInNowBtn.click();
  }

  async fillUsername(username: string) {
    await this.username.fill(username);
  }

  async fillEmailAddress(email: string) {
    await this.emailAddress.fill(email);
  }

  async fillPassword(password: string) {
    await this.password.fill(password);
  }

  async fillPasswordConfirmation(passwordConfirm: string) {
    await this.passwordConfirm.fill(passwordConfirm);
  }

  async clickRegister(): Promise<void> {
    await this.registerAccountBtn.click();
  }
}

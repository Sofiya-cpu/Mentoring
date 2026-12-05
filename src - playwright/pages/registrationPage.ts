import { expect, Locator } from "@playwright/test";
import { BasePage } from "../BasePage";
import { urls } from "../data/urls";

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
    await this.page.goto(urls.registrationPage);
    await expect(this.pageHeader).toBeVisible();
  }

  async clickSignInNowBtn() {
    await this.signInNowBtn.click();
  }

  async register(
    username: string,
    email: string,
    password: string,
    confirmPassword: string,
  ) {
    await this.username.fill(username);
    await this.emailAddress.fill(email);
    await this.password.fill(password);
    await this.passwordConfirm.fill(confirmPassword);
    await this.clickRegister();
  }

  async clickRegister() {
    await this.registerAccountBtn.click();
  }
}

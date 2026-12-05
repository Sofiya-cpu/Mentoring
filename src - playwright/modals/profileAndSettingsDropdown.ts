import { Locator } from "@playwright/test";
import { BasePage } from "../BasePage";

export class ProfileSettingsDropdown extends BasePage {
  public readonly profileAndSettings: Locator = this.page.getByRole("menu", {
    name: "Profile and Settings…",
  });
  public readonly signOutBtn: Locator = this.page.getByRole("menuitem", {
    name: "Sign Out",
  });

  async profileAndSettingsClick() {
    await this.profileAndSettings.click();
  }

  async signOutBtnClick() {
    await this.signOutBtn.click();
  }
}

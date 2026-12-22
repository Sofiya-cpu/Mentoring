import { expect, Locator } from '@playwright/test';
import { BasePage } from '../BasePage';

export type AdminAccount = {
  username: string;
  email: string;
  password: string;
};

/** Gitea first-run "Initial Configuration" page, shown at `/` until Gitea is installed. */
export class InstallPage extends BasePage {
  public readonly pageHeader: Locator = this.page.getByRole('heading', {
    name: 'Initial Configuration',
  });
  private readonly adminAccountSettings: Locator = this.page.getByText(
    'Administrator Account Settings',
  );
  private readonly adminUsername: Locator = this.page.getByRole('textbox', {
    name: 'Administrator Username',
  });
  private readonly adminEmail: Locator = this.page.getByRole('textbox', {
    name: 'Email Address',
  });
  private readonly adminPassword: Locator = this.page.getByRole('textbox', {
    name: 'Password',
    exact: true,
  });
  private readonly adminConfirmPassword: Locator = this.page.getByRole(
    'textbox',
    { name: 'Confirm Password' },
  );
  private readonly installButton: Locator = this.page.getByRole('button', {
    name: 'Install Gitea',
  });

  async visit() {
    await this.page.goto('/');
  }

  /** True when Gitea is not installed yet and shows the install form. */
  async isOpened() {
    return this.pageHeader.isVisible();
  }

  async fillAdminAccount({ username, email, password }: AdminAccount) {
    await this.adminAccountSettings.click();
    await this.adminUsername.fill(username);
    await this.adminEmail.fill(email);
    await this.adminPassword.fill(password);
    await this.adminConfirmPassword.fill(password);
  }

  /**
   * Keeps the defaults (SQLite3, self-registration on) and installs; creates the admin if given.
   * Without an admin the first registered user becomes the site admin.
   * Gitea needs ~10s to install, then opens the dashboard (with admin) or the registration page.
   */
  async install(admin?: AdminAccount) {
    if (admin) {
      await this.fillAdminAccount(admin);
    }
    await this.installButton.click();
    await expect(this.page).toHaveTitle(admin ? /Dashboard/ : /Register/, { timeout: 90_000 });
  }
}

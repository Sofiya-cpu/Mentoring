import { Page } from "@playwright/test";
import { ApplicationsSettingsPage } from "../pages/applicationsSettingsPage";
import { CreateRepositoryPage } from "../pages/createRepositoryPage";
import { DashboardPage } from "../pages/dashboardPage";
import { RegistrationPage } from "../pages/registrationPage";
import { SignInPage } from "../pages/signInPage";
import { UserRepositoryPage } from "../pages/userRepositoryPage";
import { ProfileSettingsDropdown } from "../modals/profileAndSettingsDropdown";
import { RepositoryPage } from "../pages/repositoryPage";

/** Single entry point to all page objects: app.signInPage.signIn(...) */
export class App {
  public readonly page: Page;

  public readonly applicationsSettingsPage: ApplicationsSettingsPage;
  public readonly createRepositoryPage: CreateRepositoryPage;
  public readonly dashboardPage: DashboardPage;
  public readonly registrationPage: RegistrationPage;
  public readonly signInPage: SignInPage;
  public readonly userRepositoryPage: UserRepositoryPage;
  public readonly profileSettingsDropdown: ProfileSettingsDropdown;
  public readonly repositoryPage: RepositoryPage

  constructor(page: Page) {
    this.page = page;
    this.applicationsSettingsPage = new ApplicationsSettingsPage(page);
    this.createRepositoryPage = new CreateRepositoryPage(page);
    this.dashboardPage = new DashboardPage(page);
    this.registrationPage = new RegistrationPage(page);
    this.signInPage = new SignInPage(page);
    this.userRepositoryPage = new UserRepositoryPage(page);
    this.profileSettingsDropdown = new ProfileSettingsDropdown(page);
    this.repositoryPage = new RepositoryPage(page);
  }
}

import { test as base } from "@playwright/test";
import { App } from "../app/App";
import { Api } from "../api/Api";
import { RegistrationPage } from "../pages/registrationPage";

type MyFixtures = {
  app: App;
  api: Api;
  registrationPage: RegistrationPage;
};

export const test = base.extend<MyFixtures>({
  app: async ({ page }, use) => {
    await use(new App(page));
  },
  api: async ({ request }, use) => {
    await use(new Api(request));
  },
  /** Registration page that is already opened. */
  registrationPage: async ({ app }, use) => {
    await app.registrationPage.visit();
    await use(app.registrationPage);
  },
});
export { expect } from "@playwright/test";

import { test as base } from '@playwright/test';
import { RegistrationPage } from '../pages/registrationPage';

type MyFixtures = {
    registrationPage: RegistrationPage;

};


export const test = base.extend<MyFixtures>({
    registrationPage: async ({ page }, use) => {
        const registrationPage = new RegistrationPage(page);
        await registrationPage.visit();
        use(registrationPage);
    },
});
export { expect } from '@playwright/test';
import { test as base, Page } from '@playwright/test';

type ViewportFixtures = {
    mobilePage: Page;
    tabletPage: Page;
    desktopPage: Page;
};

export const test = base.extend<ViewportFixtures>({
    mobilePage: async ({ page }, use) => {
        await page.setViewportSize({ width: 375, height: 667 });
        console.log('Hello from mobile page!');
        await use(page);
        console.log('Bye from mobile page!');

    },
    tabletPage: async ({ page }, use) => {
        await page.setViewportSize({ width: 768, height: 1024 });
        await use(page);
    },
    desktopPage: async ({ page }, use) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await use(page);
    },
});
export { expect } from '@playwright/test';
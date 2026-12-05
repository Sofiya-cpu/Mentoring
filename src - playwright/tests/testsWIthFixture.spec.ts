import { urls } from '../data/urls';
import { test } from '../fixtures/windowSize';

test.describe('Test', () => {
    test('Open home page with small screen', async ({ mobilePage }) => {
        await mobilePage.goto(urls.homePage!);
        await mobilePage.waitForTimeout(2000);
    })

    test('Open home page with medium screen', async ({ tabletPage }) => {
        await tabletPage.goto(urls.homePage!);
        await tabletPage.waitForTimeout(2000);
    })

    test('Open home page with huge screen', async ({ desktopPage }) => {
        await desktopPage.goto(urls.homePage!);
        await desktopPage.waitForTimeout(2000);
    })
})

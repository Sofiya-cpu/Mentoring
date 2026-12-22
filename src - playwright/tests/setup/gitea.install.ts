import process from 'process';
import { test } from '../../fixtures/fixtures';

test.describe('Gitea installation', () => {
  test('Complete Gitea first-run configuration', async ({ app }) => {
    test.setTimeout(120_000);

    await app.installPage.visit();
    test.skip(!(await app.installPage.isOpened()), 'Gitea is already installed');

    // Admin is optional: without it the first registered user becomes the site admin
    const { ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_EMAIL } = process.env;
    const admin =
      ADMIN_USERNAME && ADMIN_PASSWORD && ADMIN_EMAIL
        ? { username: ADMIN_USERNAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD }
        : undefined;

    await app.installPage.install(admin);
  });
});

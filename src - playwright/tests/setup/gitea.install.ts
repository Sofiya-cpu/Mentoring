import process from "process";
import { test } from "../../fixtures/fixtures";

test.describe("Gitea installation", () => {
  test("Complete Gitea first-run configuration", async ({ app }) => {
    test.setTimeout(120_000);

    await app.installPage.visit();
    test.skip(!(await app.installPage.isOpened()), "Gitea is already installed");

    const { ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_EMAIL } = process.env;
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !ADMIN_EMAIL) {
      throw new Error("Set ADMIN_USERNAME, ADMIN_PASSWORD and ADMIN_EMAIL to install Gitea");
    }

    await app.installPage.install({
      username: ADMIN_USERNAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
  });
});

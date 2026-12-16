import { test, expect } from "../../fixtures/fixtures";

test.describe("Organization API", () => {
  test("create organization", async ({ api }) => {
    const orgName = `org${Date.now()}`;

    const response = await api.orgController.createOrg(orgName);

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({ name: orgName });
  });
});

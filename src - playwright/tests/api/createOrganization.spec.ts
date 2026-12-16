import { test, expect } from "../../fixtures/fixtures";

test.describe("Organization API", () => {
  test("create organization", async ({ api }) => {
    const orgName = `org${Date.now()}`;

    const response = await api.orgController.createOrg(orgName);

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({ name: orgName });
  });

  test("reject empty organization username", async ({ api }) => {
    const response = await api.orgController.createOrg("");

    expect(response.status()).toBe(422);
  });

  test("reject numeric organization email", async ({ api }) => {
    const response = await api.orgController.createOrg(`org${Date.now()}`, {
      email: 12345,
    });

    expect(response.status()).toBe(422);
  });

  test("reject invalid organization website", async ({ api }) => {
    const response = await api.orgController.createOrg(`org${Date.now()}`, {
      website: "not a URL",
    });

    expect(response.status()).toBe(422);
  });

  test("reject unsupported organization visibility", async ({ api }) => {
    const response = await api.orgController.createOrg(`org${Date.now()}`, {
      visibility: "hidden",
    });

    expect(response.status()).toBe(422);
  });
});

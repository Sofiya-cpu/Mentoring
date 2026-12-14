import { test, expect } from "@playwright/test";
import fs from "fs";
// підстав свій шлях до файлу з хелпером
import { registerAndLogin } from "../../helpers/registerUser";

const user1TokenPath = "src - playwright/data/states/user1-token.json";

const API = "http://localhost:3000/api/v1";

test.describe("Organization API", () => {
  test.beforeAll(async () => {
    await registerAndLogin();
    token = JSON.parse(fs.readFileSync(user1TokenPath, "utf-8")).token;
  });
  let token: string;

  test("create organization", async ({ request }) => {
    const orgName = `org${Date.now()}`;

    const response = await request.post(`${API}/orgs`, {
      headers: { Authorization: `token ${token}` },
      data: { username: orgName },
    });

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({ name: orgName });
  });
});

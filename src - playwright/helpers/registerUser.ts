import { request } from "@playwright/test";
import fs from "fs";

export async function registerAndLogin() {
  const username = "user" + Date.now();
  const password = "12345678";

  const api = await request.newContext({
    baseURL: "http://localhost:3000",
    httpCredentials: { username: username, password: password, send: "always" },
  });

  // реєстрація
  await api.post("/user/sign_up", {
    form: {
      user_name: username,
      email: username + "@gmail.com",
      password: password,
      retype: password,
    },
  });

  // токен
  const response = await api.post("/api/v1/users/" + username + "/tokens", {
    data: { name: "test", scopes: ["write:organization"] },
  });
  const body = await response.json();

  // токен у файл
  fs.writeFileSync(
    "src - playwright/data/states/user1-token.json",
    JSON.stringify({ token: body.sha1 }),
  );
}

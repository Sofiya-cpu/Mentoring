import fs from "fs";

export const user1TokenPath = "src - playwright/data/states/user1-token.json";

export type UserToken = {
  username: string;
  token: string;
};

export function saveUserToken(data: UserToken, path = user1TokenPath) {
  fs.writeFileSync(path, JSON.stringify(data, null, 2));
}

/** Reads the token saved by the "Register user1 and save storage state" setup test. */
export function getUserToken(path = user1TokenPath): UserToken {
  return JSON.parse(fs.readFileSync(path, "utf-8"));
}

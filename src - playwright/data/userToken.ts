import fs from 'fs';

export const user1TokenPath = 'src - playwright/data/states/user1-token.json';

export type UserToken = {
  username: string;
  password: string;
  token: string;
};

export function saveUserToken(data: UserToken, path = user1TokenPath) {
  fs.writeFileSync(path, JSON.stringify(data, null, 2));
}

/** True if the setup project has already saved user credentials to this path. */
export function hasUserToken(path = user1TokenPath): boolean {
  return fs.existsSync(path);
}

/** Reads the token saved by the "Register user1 and save storage state" setup test. */
export function getUserToken(path = user1TokenPath): UserToken {
  return JSON.parse(fs.readFileSync(path, 'utf-8'));
}

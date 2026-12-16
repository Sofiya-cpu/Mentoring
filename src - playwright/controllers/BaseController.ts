import { APIRequestContext } from "@playwright/test";
import { getUserToken } from "../data/userToken";
import process from "process";
import { Buffer } from "buffer";

export abstract class BaseController {
  protected readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  /** Authorization header with the token saved by the setup project. */
  protected authHeaders(token = getUserToken().token) {
    return { Authorization: `token ${token}` };
  }

  /** Basic auth header for a site admin (ADMIN_USERNAME / ADMIN_PASSWORD in .env). */
  protected adminHeaders() {
    const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
      throw new Error("Set ADMIN_USERNAME and ADMIN_PASSWORD in .env to call admin endpoints");
    }
    const credentials = Buffer.from(`${ADMIN_USERNAME}:${ADMIN_PASSWORD}`).toString("base64");
    return { Authorization: `Basic ${credentials}` };
  }
}

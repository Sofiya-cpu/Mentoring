import { BaseController } from "./BaseController";

export class UserController extends BaseController {
  async deleteUser(userName: string) {
    return await this.request.delete(`/api/v1/admin/users/${userName}`, {
      headers: this.adminHeaders(),
    });
  }

  /** Public user profile; no auth, so it also works after the user's token is gone. */
  async getUser(userName: string) {
    return await this.request.get(`/api/v1/users/${userName}`);
  }

  /**
   * Deletes the account on behalf of the user itself (no admin rights needed).
   * Gitea has no REST endpoint for self-deletion, so this signs in through the web form
   * and submits "Delete Your Account" from /user/settings/account, like the UI does.
   * The session cookie stays in this request context.
   * Gitea refuses while the user still owns repositories or organizations.
   */
  async deleteOwnAccount(userName: string, password: string) {
    const signIn = await this.request.post("/user/login", {
      form: { user_name: userName, password },
    });
    if (!signIn.ok() || signIn.url().includes("/user/login")) {
      throw new Error(`Sign in as ${userName} failed: ended on ${signIn.url()}`);
    }

    return await this.request.post("/user/settings/account/delete", {
      form: { password },
    });
  }
}

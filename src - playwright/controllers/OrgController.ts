import { BaseController } from "./BaseController";

export class OrgController extends BaseController {
  async createOrg(username: string) {
    return await this.request.post("/api/v1/orgs", {
      data: { username },
      headers: this.authHeaders(),
    });
  }
}

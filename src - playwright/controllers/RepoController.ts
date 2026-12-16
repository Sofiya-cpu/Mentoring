import { BaseController } from "./BaseController";

export class RepoController extends BaseController {
  async createRepo(name: string) {
    return await this.request.post("/api/v1/user/repos", {
      data: { name },
      headers: this.authHeaders(),
    });
  }

  async getRepo(owner: string, repoName: string) {
    return await this.request.get(`/api/v1/repos/${owner}/${repoName}`, {
      headers: this.authHeaders(),
    });
  }
}

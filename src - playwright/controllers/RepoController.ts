import { BaseController } from './BaseController';

export class RepoController extends BaseController {
  async createRepo(
    name: string,
    fields: { private?: boolean; description?: string } = {},
  ) {
    return await this.request.post('/api/v1/user/repos', {
      data: { name, ...fields },
      headers: this.authHeaders(),
    });
  }

  async getRepo(owner: string, repoName: string) {
    return await this.request.get(`/api/v1/repos/${owner}/${repoName}`, {
      headers: this.authHeaders(),
    });
  }

  /** Repos the token owner has access to (own, collaborations, orgs), one page. */
  async getMyRepos(page = 1, limit = 50) {
    return await this.request.get('/api/v1/user/repos', {
      params: { page, limit },
      headers: this.authHeaders(),
    });
  }

  async deleteRepo(owner: string, repoName: string) {
    return await this.request.delete(`/api/v1/repos/${owner}/${repoName}`, {
      headers: this.authHeaders(),
    });
  }
}

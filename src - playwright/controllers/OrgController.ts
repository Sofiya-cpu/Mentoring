import { BaseController } from './BaseController';

export class OrgController extends BaseController {
  async createOrg(
    username: string,
    fields: { email?: string | number; website?: string; visibility?: string } = {},
  ) {
    return await this.request.post('/api/v1/orgs', {
      data: { username, ...fields },
      headers: this.authHeaders(),
    });
  }

  /** Organizations the token owner is a member of, one page. */
  async getMyOrgs(page = 1, limit = 50) {
    return await this.request.get('/api/v1/user/orgs', {
      params: { page, limit },
      headers: this.authHeaders(),
    });
  }

  async getOrgRepos(orgName: string, page = 1, limit = 50) {
    return await this.request.get(`/api/v1/orgs/${orgName}/repos`, {
      params: { page, limit },
      headers: this.authHeaders(),
    });
  }

  /** Gitea refuses to delete an organization that still has repositories. */
  async deleteOrg(orgName: string) {
    return await this.request.delete(`/api/v1/orgs/${orgName}`, {
      headers: this.authHeaders(),
    });
  }
}

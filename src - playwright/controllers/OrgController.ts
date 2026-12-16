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
}

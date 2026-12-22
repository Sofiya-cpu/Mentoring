import { BaseController } from './BaseController';
import { CreateMilestoneOptions } from '../types/issue';

/** Repository milestones: /api/v1/repos/{owner}/{repo}/milestones (deleted together with the repo). */
export class MilestoneController extends BaseController {
  async createMilestone(owner: string, repo: string, data: CreateMilestoneOptions, token?: string) {
    return await this.request.post(`/api/v1/repos/${owner}/${repo}/milestones`, {
      data,
      headers: this.authHeaders(token),
    });
  }
}

import { BaseController } from './BaseController';
import { CreateLabelOptions } from '../types/issue';

/** Repository labels: /api/v1/repos/{owner}/{repo}/labels (deleted together with the repo). */
export class LabelController extends BaseController {
  async createLabel(owner: string, repo: string, data: CreateLabelOptions, token?: string) {
    return await this.request.post(`/api/v1/repos/${owner}/${repo}/labels`, {
      data,
      headers: this.authHeaders(token),
    });
  }
}

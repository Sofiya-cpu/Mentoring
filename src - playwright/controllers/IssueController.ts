import { BaseController } from './BaseController';
import { CreateIssueOptions, EditIssueOptions } from '../types/issue';

/** Issues, their comments and labels: /api/v1/repos/{owner}/{repo}/issues/... */
export class IssueController extends BaseController {
  private issuesUrl(owner: string, repo: string) {
    return `/api/v1/repos/${owner}/${repo}/issues`;
  }

  /** `token: null` sends the request without Authorization header (anonymous). */
  async createIssue(owner: string, repo: string, data: CreateIssueOptions, token?: string | null) {
    return await this.request.post(this.issuesUrl(owner, repo), {
      data,
      headers: token === null ? {} : this.authHeaders(token),
    });
  }

  async getIssue(owner: string, repo: string, index: number, token?: string) {
    return await this.request.get(`${this.issuesUrl(owner, repo)}/${index}`, {
      headers: this.authHeaders(token),
    });
  }

  /** Issues only (no pull requests), `state`: open | closed | all. */
  async listIssues(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'all', token?: string) {
    return await this.request.get(this.issuesUrl(owner, repo), {
      params: { state, type: 'issues' },
      headers: this.authHeaders(token),
    });
  }

  /** Gitea answers 201 (not 200) on success. */
  async editIssue(owner: string, repo: string, index: number, data: EditIssueOptions, token?: string) {
    return await this.request.patch(`${this.issuesUrl(owner, repo)}/${index}`, {
      data,
      headers: this.authHeaders(token),
    });
  }

  async deleteIssue(owner: string, repo: string, index: number, token?: string) {
    return await this.request.delete(`${this.issuesUrl(owner, repo)}/${index}`, {
      headers: this.authHeaders(token),
    });
  }

  async createComment(owner: string, repo: string, index: number, body: string, token?: string) {
    return await this.request.post(`${this.issuesUrl(owner, repo)}/${index}/comments`, {
      data: { body },
      headers: this.authHeaders(token),
    });
  }

  async getComments(owner: string, repo: string, index: number, token?: string) {
    return await this.request.get(`${this.issuesUrl(owner, repo)}/${index}/comments`, {
      headers: this.authHeaders(token),
    });
  }

  async getComment(owner: string, repo: string, commentId: number, token?: string) {
    return await this.request.get(`${this.issuesUrl(owner, repo)}/comments/${commentId}`, {
      headers: this.authHeaders(token),
    });
  }

  async editComment(owner: string, repo: string, commentId: number, body: string, token?: string) {
    return await this.request.patch(`${this.issuesUrl(owner, repo)}/comments/${commentId}`, {
      data: { body },
      headers: this.authHeaders(token),
    });
  }

  async deleteComment(owner: string, repo: string, commentId: number, token?: string) {
    return await this.request.delete(`${this.issuesUrl(owner, repo)}/comments/${commentId}`, {
      headers: this.authHeaders(token),
    });
  }

  /** Adds labels to the issue (keeps existing ones). */
  async addIssueLabels(owner: string, repo: string, index: number, labelIds: number[], token?: string) {
    return await this.request.post(`${this.issuesUrl(owner, repo)}/${index}/labels`, {
      data: { labels: labelIds },
      headers: this.authHeaders(token),
    });
  }

  async getIssueLabels(owner: string, repo: string, index: number, token?: string) {
    return await this.request.get(`${this.issuesUrl(owner, repo)}/${index}/labels`, {
      headers: this.authHeaders(token),
    });
  }

  /**
   * Turns the Issues unit of the repository on/off: PATCH /api/v1/repos/{owner}/{repo} { has_issues }.
   * Lives here (not in RepoController) to keep RepoController untouched.
   */
  async setIssuesEnabled(owner: string, repo: string, enabled: boolean, token?: string) {
    return await this.request.patch(`/api/v1/repos/${owner}/${repo}`, {
      data: { has_issues: enabled },
      headers: this.authHeaders(token),
    });
  }
}

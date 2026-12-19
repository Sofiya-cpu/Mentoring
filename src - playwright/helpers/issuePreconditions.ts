import { expect } from "@playwright/test";
import { Api } from "../api/Api";
import { CreateIssueOptions, Issue, IssueInfo, RepoInfo } from "../types/issue";

/** Precondition: creates an issue through API and checks the status. */
export async function createIssue(api: Api, repo: RepoInfo, data: CreateIssueOptions): Promise<IssueInfo> {
  const response = await api.issueController.createIssue(repo.owner, repo.name, data);
  await expect(response, `precondition: create issue "${data.title}"`).toBeOK();
  const issue: Issue = await response.json();
  return { owner: repo.owner, repo: repo.name, index: issue.number, id: issue.id, title: issue.title, body: issue.body };
}

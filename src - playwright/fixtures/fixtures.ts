import { test as base, expect } from "@playwright/test";
import { App } from "../app/App";
import { Api } from "../api/Api";
import { RegistrationPage } from "../pages/registrationPage";
import { issueData, uniqueName } from "../helpers/testData";
import { createIssue } from "../helpers/issuePreconditions";
import { IssueComment, IssueInfo, Label, Milestone, RepoInfo } from "../types/issue";

type MyFixtures = {
  app: App;
  api: Api;
  registrationPage: RegistrationPage;
  /** Public repo of user1, created through API and deleted after the test (with all its issues/labels/milestones). */
  repo: RepoInfo;
  /** `repo` with the Issues unit turned off (has_issues: false). */
  repoWithIssuesDisabled: RepoInfo;
  /** Open issue with title + body in `repo`. */
  issue: IssueInfo;
  /** One more open issue in `repo` with a different title. */
  anotherIssue: IssueInfo;
  /** Issue in `repo`, closed through API. */
  closedIssue: IssueInfo;
  /** Open issue in `repo` with `label` attached. */
  labeledIssue: IssueInfo;
  /** Label (without description) in `repo`. */
  label: Label;
  /** Open milestone in `repo`. */
  milestone: Milestone;
  /** Comment of user1 on `issue`. */
  issueComment: IssueComment;
};

export const test = base.extend<MyFixtures>({
  app: async ({ page }, use) => {
    await use(new App(page));
  },
  api: async ({ request }, use) => {
    await use(new Api(request));
  },
  /** Registration page that is already opened. */
  registrationPage: async ({ app }, use) => {
    await app.registrationPage.visit();
    await use(app.registrationPage);
  },

  repo: async ({ api }, use) => {
    const name = uniqueName("repo");
    const response = await api.repoController.createRepo(name);
    await expect(response, `precondition: create repo ${name}`).toBeOK();
    const repo = await response.json();

    await use({ owner: repo.owner.login, name: repo.name, fullName: repo.full_name });

    const del = await api.repoController.deleteRepo(repo.owner.login, repo.name);
    expect([204, 404], `cleanup: delete repo ${repo.full_name}`).toContain(del.status());
  },

  repoWithIssuesDisabled: async ({ api, repo }, use) => {
    const response = await api.issueController.setIssuesEnabled(repo.owner, repo.name, false);
    await expect(response, "precondition: disable issues").toBeOK();
    await use(repo);
  },

  issue: async ({ api, repo }, use) => {
    await use(await createIssue(api, repo, issueData("issue")));
  },

  anotherIssue: async ({ api, repo }, use) => {
    await use(await createIssue(api, repo, issueData("other")));
  },

  closedIssue: async ({ api, repo }, use) => {
    const issue = await createIssue(api, repo, issueData("closed"));
    const response = await api.issueController.editIssue(repo.owner, repo.name, issue.index, { state: "closed" });
    await expect(response, "precondition: close issue").toBeOK();
    await use(issue);
  },

  labeledIssue: async ({ api, repo, label }, use) => {
    await use(await createIssue(api, repo, { ...issueData("labeled"), labels: [label.id] }));
  },

  label: async ({ api, repo }, use) => {
    const response = await api.labelController.createLabel(repo.owner, repo.name, {
      name: uniqueName("label"),
      color: "#e11d21",
    });
    await expect(response, "precondition: create label").toBeOK();
    await use(await response.json());
  },

  milestone: async ({ api, repo }, use) => {
    const response = await api.milestoneController.createMilestone(repo.owner, repo.name, {
      title: uniqueName("milestone"),
    });
    await expect(response, "precondition: create milestone").toBeOK();
    await use(await response.json());
  },

  issueComment: async ({ api, issue }, use) => {
    const response = await api.issueController.createComment(
      issue.owner,
      issue.repo,
      issue.index,
      `Comment ${uniqueName("text")}`,
    );
    await expect(response, "precondition: create comment").toBeOK();
    await use(await response.json());
  },
});
export { expect } from "@playwright/test";

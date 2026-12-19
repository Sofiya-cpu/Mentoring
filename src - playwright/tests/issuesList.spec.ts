import { test, expect } from "../fixtures/fixtures";
import { uniqueName } from "../helpers/testData";
import { anonymousState, user1StatePath } from "../data/userState";

test.use({ storageState: user1StatePath });

test.describe("Issues list", () => {
  test("P - new repository has empty issues list", { tag: "@ISS-01" }, async ({ app, repo }) => {
    await app.repositoryPage.openRepositoryPage(repo.owner, repo.name);
    await expect(app.repositoryPage.issuesTab).toBeVisible();
    await app.issuesListPage.open(repo.owner, repo.name);

    await expect(app.issuesListPage.noResultsHeading).toBeVisible();
    await expect(app.issuesListPage.openTab).toHaveAccessibleName("0 Open");
    await expect(app.issuesListPage.closedTab).toHaveAccessibleName("0 Closed");
  });

  test("P - search by title finds only matching issue", { tag: "@ISS-21" }, async ({ app, issue, anotherIssue }) => {
    await app.issuesListPage.open(issue.owner, issue.repo);
    await app.issuesListPage.search(issue.title);

    await expect(app.issuesListPage.issueLink(issue.title)).toBeVisible();
    await expect(app.issuesListPage.issueLink(anotherIssue.title)).toHaveCount(0);

    await app.issuesListPage.search(uniqueName("missing"));
    await expect(app.issuesListPage.noResultsHeading).toBeVisible();
    await expect(app.issuesListPage.issueLink(issue.title)).toHaveCount(0);
  });

  test("P - open and closed issues are on separate tabs", { tag: "@ISS-22" }, async ({ app, issue, closedIssue }) => {
    await app.issuesListPage.open(issue.owner, issue.repo);

    await expect(app.issuesListPage.openTab).toHaveAccessibleName("1 Open");
    await expect(app.issuesListPage.closedTab).toHaveAccessibleName("1 Closed");
    await expect(app.issuesListPage.issueLink(issue.title)).toBeVisible();
    await expect(app.issuesListPage.issueLink(closedIssue.title)).toHaveCount(0);

    await app.issuesListPage.openClosedTab();
    await expect(app.issuesListPage.issueLink(closedIssue.title)).toBeVisible();
    await expect(app.issuesListPage.issueLink(issue.title)).toHaveCount(0);
  });

  test("P - filter by label shows only labeled issues", { tag: "@ISS-23" }, async ({ app, issue, labeledIssue, label }) => {
    await app.issuesListPage.open(issue.owner, issue.repo);
    await expect(app.issuesListPage.issueLink(issue.title)).toBeVisible();
    await app.issuesListPage.filterByLabel(label.name);

    await expect(app.issuesListPage.issueLink(labeledIssue.title)).toBeVisible();
    await expect(app.issuesListPage.issueLink(issue.title)).toHaveCount(0);
  });

  test("N - disabled issues are not available", { tag: "@ISS-24" }, async ({ app, repoWithIssuesDisabled: repo }) => {
    await app.repositoryPage.openRepositoryPage(repo.owner, repo.name);
    await expect(app.repositoryPage.issuesTab).toHaveCount(0);

    await app.issuesListPage.navigate(repo.owner, repo.name);
    await expect(app.notFoundPage.main).toBeVisible();
  });
});

test.describe("Issues for anonymous user", () => {
  test.use({ storageState: anonymousState });

  test("N - anonymous user can view issue but cannot edit or comment", { tag: "@ISS-25" }, async ({ app, issue }) => {
    await app.issuePage.open(issue.owner, issue.repo, issue.index);

    await expect(app.issuePage.titleHeading).toHaveText(`${issue.title} #${issue.index}`);
    await expect(app.issuePage.signInPrompt).toBeVisible();
    await expect(app.issuePage.editTitleButton).toHaveCount(0);
    await expect(app.issuePage.deleteIssueButton).toHaveCount(0);

    await app.newIssuePage.navigate(issue.owner, issue.repo);
    await expect(app.page).toHaveURL(/\/user\/login\?redirect_to=/);
  });
});

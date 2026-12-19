import { test, expect } from "../fixtures/fixtures";
import { issueEvents, issueMessages } from "../constants/messages";
import { issueBoldText, issueData } from "../helpers/testData";
import { user1StatePath } from "../data/userState";

test.use({ storageState: user1StatePath });

test.describe("Create issue", () => {
  test("P - owner creates issue with title and markdown description", { tag: ["@ISS-02", "@ISS-06"] }, async ({ app, repo }) => {
    const { title, body } = issueData();

    await app.newIssuePage.open(repo.owner, repo.name);
    await app.newIssuePage.createIssue(title, body);

    await expect(app.page).toHaveURL(new RegExp(`/${repo.fullName}/issues/1$`));
    await expect(app.issuePage.titleHeading).toHaveText(`${title} #1`);
    await expect(app.issuePage.stateLabel).toHaveText(issueMessages.stateOpen);
    await expect(app.issuePage.descriptionBoldText).toHaveText(issueBoldText);

    await app.issuesListPage.open(repo.owner, repo.name);
    await expect(app.issuesListPage.issueLink(title)).toBeVisible();
    await expect(app.issuesListPage.openTab).toHaveAccessibleName("1 Open");
  });

  test("P - owner creates issue with label, milestone and assignee", { tag: "@ISS-03" }, async ({ app, repo, label, milestone }) => {
    const { title } = issueData();

    await app.newIssuePage.open(repo.owner, repo.name);
    await app.newIssuePage.fillTitle(title);
    await app.issueSidebar.selectLabel(label.name);
    await app.issueSidebar.selectMilestone(milestone.title);
    await app.issueSidebar.selectAssignee(repo.owner);
    await app.newIssuePage.clickCreate();

    await expect(app.issuePage.titleHeading).toHaveText(`${title} #1`);
    await expect(app.issueSidebar.selectedLabel(label.name)).toBeVisible();
    await expect(app.issueSidebar.selectedMilestone(milestone.title)).toBeVisible();
    await expect(app.issueSidebar.selectedAssignee(repo.owner)).toBeVisible();
    await expect(app.issuePage.timelineEvent(issueEvents.labelAdded(label.name))).toBeVisible();
    await expect(app.issuePage.timelineEvent(issueEvents.milestoneAdded(milestone.title))).toBeVisible();
    await expect(app.issuePage.timelineEvent(issueEvents.selfAssigned)).toBeVisible();
  });

  test("N - issue with empty title is not submitted", { tag: "@ISS-04" }, async ({ app, api, repo }) => {
    await app.newIssuePage.open(repo.owner, repo.name);
    await app.newIssuePage.clickCreate();

    await expect.poll(() => app.newIssuePage.titleValidationMessage()).toBe(issueMessages.requiredField);
    await expect(app.page).toHaveURL(new RegExp(`/${repo.fullName}/issues/new$`));
    const issues = await api.issueController.listIssues(repo.owner, repo.name);
    await expect(issues).toBeOK();
    expect(await issues.json()).toHaveLength(0);
  });

  test("N - issue with whitespace-only title is rejected", { tag: "@ISS-05" }, async ({ app, api, repo }) => {
    await app.newIssuePage.open(repo.owner, repo.name);
    await app.newIssuePage.createIssue("   ");

    await expect(app.newIssuePage.errorToast).toContainText(issueMessages.emptyTitle);
    await expect(app.page).toHaveURL(new RegExp(`/${repo.fullName}/issues/new$`));
    const issues = await api.issueController.listIssues(repo.owner, repo.name);
    await expect(issues).toBeOK();
    expect(await issues.json()).toHaveLength(0);
  });
});

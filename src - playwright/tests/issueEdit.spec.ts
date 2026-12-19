import { test, expect } from '../fixtures/fixtures';
import { issueEvents, issueMessages } from '../constants/messages';
import { uniqueName } from '../helpers/testData';
import { user1StatePath } from '../data/userState';

test.use({ storageState: user1StatePath });

test.describe('Edit issue', () => {
  test('P - owner renames issue', { tag: '@ISS-07' }, async ({ app, api, issue }) => {
    const newTitle = uniqueName('renamed');

    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issuePage.editTitle(newTitle);

    await expect(app.issuePage.titleHeading).toHaveText(`${newTitle} #${issue.index}`);
    await expect(app.issuePage.timelineEvent(issueEvents.titleChanged(issue.title, newTitle))).toBeVisible();
    const saved = await (await api.issueController.getIssue(issue.owner, issue.repo, issue.index)).json();
    expect(saved.title).toBe(newTitle);
  });

  test('P - cancel of title edit keeps the old title', { tag: '@ISS-08' }, async ({ app, api, issue }) => {
    const notSavedTitle = uniqueName('not-saved');

    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issuePage.cancelTitleEdit(notSavedTitle);

    await expect(app.issuePage.titleEditor).toBeHidden();
    await expect(app.issuePage.titleHeading).toHaveText(`${issue.title} #${issue.index}`);
    await app.issuePage.reload();
    await expect(app.issuePage.titleHeading).toHaveText(`${issue.title} #${issue.index}`);
    await expect(app.issuePage.timelineEvent(issueEvents.titleChanged(issue.title, notSavedTitle))).toHaveCount(0);
    const saved = await (await api.issueController.getIssue(issue.owner, issue.repo, issue.index)).json();
    expect(saved.title).toBe(issue.title);
  });

  test('P - owner edits issue description', { tag: '@ISS-09' }, async ({ app, api, issue }) => {
    const newBody = `Updated ${uniqueName('description')}`;

    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issuePage.editDescription(newBody);

    await expect(app.issuePage.description).toHaveText(newBody);
    await app.issuePage.reload();
    await expect(app.issuePage.description).toHaveText(newBody);
    await expect(app.issuePage.editedMark).toBeVisible();
    const saved = await (await api.issueController.getIssue(issue.owner, issue.repo, issue.index)).json();
    expect(saved.body).toBe(newBody);
  });
});

test.describe('Issue comments', () => {
  test('P - owner adds a comment', { tag: '@ISS-10' }, async ({ app, api, issue }) => {
    const text = `Comment ${uniqueName('text')}`;

    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await expect(app.issuePage.commentButton).toBeDisabled();
    await app.issuePage.addComment(text);

    await expect(app.issuePage.commentByText(text)).toBeVisible();
    const comments = await (await api.issueController.getComments(issue.owner, issue.repo, issue.index)).json();
    expect(comments.map((c: { body: string }) => c.body)).toEqual([text]);
  });

  test('P - owner edits a comment', { tag: '@ISS-11' }, async ({ app, api, issue, issueComment }) => {
    const newText = `Edited ${uniqueName('text')}`;

    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issuePage.editComment(issueComment.id, newText);

    await expect(app.issuePage.commentBody(issueComment.id)).toHaveText(newText);
    const saved = await (await api.issueController.getComment(issue.owner, issue.repo, issueComment.id)).json();
    expect(saved.body).toBe(newText);
  });

  test('P - owner deletes a comment after confirmation', { tag: '@ISS-12' }, async ({ app, api, issue, issueComment }) => {
    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    const confirmText = await app.issuePage.deleteComment(issueComment.id, true);

    expect(confirmText).toBe(issueMessages.deleteCommentConfirm);
    await expect(app.issuePage.commentBody(issueComment.id)).toHaveCount(0);
    await expect
      .poll(async () => (await api.issueController.getComment(issue.owner, issue.repo, issueComment.id)).status())
      .toBe(404);
  });

  test('N - dismissed confirmation keeps the comment', { tag: '@ISS-13' }, async ({ app, api, issue, issueComment }) => {
    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issuePage.deleteComment(issueComment.id, false);

    await expect(app.issuePage.commentBody(issueComment.id)).toHaveText(issueComment.body);
    await app.issuePage.reload();
    await expect(app.issuePage.commentBody(issueComment.id)).toHaveText(issueComment.body);
    const response = await api.issueController.getComment(issue.owner, issue.repo, issueComment.id);
    expect(response.status()).toBe(200);
  });
});

test.describe('Close / reopen issue', () => {
  test('P - owner closes issue', { tag: '@ISS-14' }, async ({ app, api, issue }) => {
    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issuePage.closeIssue();

    await expect(app.issuePage.stateLabel).toHaveText(issueMessages.stateClosed);
    await expect(app.issuePage.timelineEvent(issueEvents.closed)).toBeVisible();
    const saved = await (await api.issueController.getIssue(issue.owner, issue.repo, issue.index)).json();
    expect(saved.state).toBe('closed');
  });

  test('P - owner closes issue with a comment', { tag: '@ISS-15' }, async ({ app, api, issue }) => {
    const text = `Closing ${uniqueName('text')}`;

    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issuePage.closeWithComment(text);

    await expect(app.issuePage.stateLabel).toHaveText(issueMessages.stateClosed);
    await expect(app.issuePage.commentByText(text)).toBeVisible();
    await expect(app.issuePage.timelineEvent(issueEvents.closed)).toBeVisible();
    const saved = await (await api.issueController.getIssue(issue.owner, issue.repo, issue.index)).json();
    expect(saved.state).toBe('closed');
  });

  test('P - owner reopens closed issue', { tag: '@ISS-16' }, async ({ app, api, closedIssue }) => {
    await app.issuePage.open(closedIssue.owner, closedIssue.repo, closedIssue.index);
    await expect(app.issuePage.stateLabel).toHaveText(issueMessages.stateClosed);
    await app.issuePage.reopenIssue();

    await expect(app.issuePage.stateLabel).toHaveText(issueMessages.stateOpen);
    await expect(app.issuePage.timelineEvent(issueEvents.reopened)).toBeVisible();
    const saved = await (await api.issueController.getIssue(closedIssue.owner, closedIssue.repo, closedIssue.index)).json();
    expect(saved.state).toBe('open');
  });
});

test.describe('Issue metadata', () => {
  test('P - owner adds label to existing issue', { tag: '@ISS-17' }, async ({ app, api, issue, label }) => {
    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issueSidebar.selectLabel(label.name, true);

    await expect(app.issueSidebar.selectedLabel(label.name)).toBeVisible();
    await expect(app.issuePage.timelineEvent(issueEvents.labelAdded(label.name))).toBeVisible();
    const labels = await (await api.issueController.getIssueLabels(issue.owner, issue.repo, issue.index)).json();
    expect(labels.map((l: { name: string }) => l.name)).toEqual([label.name]);
  });

  test('P - owner sets milestone and assignee on existing issue', { tag: '@ISS-18' }, async ({ app, api, issue, milestone }) => {
    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issueSidebar.selectMilestone(milestone.title, true);
    await app.issueSidebar.selectAssignee(issue.owner, true);

    await expect(app.issueSidebar.selectedMilestone(milestone.title)).toBeVisible();
    await expect(app.issueSidebar.selectedAssignee(issue.owner)).toBeVisible();
    const saved = await (await api.issueController.getIssue(issue.owner, issue.repo, issue.index)).json();
    expect(saved.milestone?.title).toBe(milestone.title);
    expect(saved.assignees?.map((a: { login: string }) => a.login)).toEqual([issue.owner]);
  });
});

test.describe('Delete issue', () => {
  test('P - owner deletes issue', { tag: '@ISS-19' }, async ({ app, api, issue }) => {
    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issuePage.openDeleteModal();
    await expect(app.issuePage.deleteModal).toContainText(issueMessages.deleteIssueModalTitle);
    await expect(app.issuePage.deleteModal).toContainText(issueMessages.deleteIssueModalText);
    await app.issuePage.confirmDeleteIssue();

    await expect(app.page).toHaveURL(new RegExp(`/${issue.owner}/${issue.repo}/issues$`));
    await expect(app.issuesListPage.issueLink(issue.title)).toHaveCount(0);
    await app.issuePage.navigate(issue.owner, issue.repo, issue.index);
    await expect(app.notFoundPage.main).toBeVisible();
    const response = await api.issueController.getIssue(issue.owner, issue.repo, issue.index);
    expect(response.status()).toBe(404);
  });

  test('N - declining deletion keeps the issue', { tag: '@ISS-20' }, async ({ app, api, issue }) => {
    await app.issuePage.open(issue.owner, issue.repo, issue.index);
    await app.issuePage.cancelDeleteIssue();

    await expect(app.issuePage.deleteModal).toBeHidden();
    await app.issuePage.reload();
    await expect(app.page).toHaveURL(new RegExp(`/${issue.owner}/${issue.repo}/issues/${issue.index}$`));
    await expect(app.issuePage.titleHeading).toHaveText(`${issue.title} #${issue.index}`);
    const response = await api.issueController.getIssue(issue.owner, issue.repo, issue.index);
    expect(response.status()).toBe(200);
  });
});

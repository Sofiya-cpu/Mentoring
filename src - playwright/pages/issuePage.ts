import { expect, Locator } from '@playwright/test';
import { BasePage } from '../BasePage';
import { issueMessages } from '../constants/messages';

/** /{owner}/{repo}/issues/{index} */
export class IssuePage extends BasePage {
  /** "<title> #<index>" */
  public readonly titleHeading: Locator = this.page.getByRole('heading', { level: 1 });
  /** Open (green) / Closed (red) badge under the title. */
  public readonly stateLabel: Locator = this.page.locator('.issue-state-label');
  public readonly editTitleButton: Locator = this.page.getByRole('button', { name: 'Edit', exact: true });
  /** Inline title editor (hidden until Edit is pressed). */
  public readonly titleEditor: Locator = this.page.locator('#issue-title-editor');
  private readonly titleEditorInput: Locator = this.titleEditor.getByRole('textbox');

  /** The first "comment" of the issue (its description). */
  private readonly descriptionItem: Locator = this.page.locator('.issue-content-comment');
  public readonly description: Locator = this.descriptionItem.locator('.render-content');
  public readonly descriptionBoldText: Locator = this.description.locator('strong');
  public readonly editedMark: Locator = this.descriptionItem.getByText(issueMessages.edited);

  private readonly commentInput: Locator = this.page.getByRole('textbox', { name: 'Leave a comment' });
  public readonly commentButton: Locator = this.page.getByRole('button', { name: 'Comment', exact: true });
  private readonly closeButton: Locator = this.page.getByRole('button', { name: 'Close Issue' });
  private readonly closeWithCommentButton: Locator = this.page.getByRole('button', { name: 'Close with Comment' });
  private readonly reopenButton: Locator = this.page.getByRole('button', { name: 'Reopen Issue' });

  public readonly deleteIssueButton: Locator = this.page.getByRole('button', { name: 'Delete', exact: true });
  /** Confirm modal "Delete this issue?" (not role=dialog). */
  public readonly deleteModal: Locator = this.page.locator('#sidebar-delete-issue');
  private readonly deleteModalYes: Locator = this.deleteModal.getByRole('button', { name: 'Yes' });
  private readonly deleteModalNo: Locator = this.deleteModal.getByRole('button', { name: 'No', exact: true });

  /** Shown to anonymous users instead of the comment form. */
  public readonly signInPrompt: Locator = this.page.getByText(issueMessages.signInToComment);

  async open(owner: string, repo: string, index: number) {
    await this.page.goto(`/${owner}/${repo}/issues/${index}`);
    await expect(this.titleHeading).toBeVisible();
  }

  /** Navigates without waiting for the issue (e.g. deleted issue → 404). */
  async navigate(owner: string, repo: string, index: number) {
    await this.page.goto(`/${owner}/${repo}/issues/${index}`);
  }

  async reload() {
    await this.page.reload();
    await expect(this.titleHeading).toBeVisible();
  }

  // ---- title ----

  async startTitleEdit(newTitle: string) {
    await this.editTitleButton.click();
    await this.titleEditorInput.fill(newTitle);
  }

  async editTitle(newTitle: string) {
    await this.startTitleEdit(newTitle);
    await this.titleEditor.getByRole('button', { name: 'Save' }).click();
  }

  /** Types a new title and presses Cancel. */
  async cancelTitleEdit(newTitle: string) {
    await this.startTitleEdit(newTitle);
    await this.titleEditor.getByRole('button', { name: 'Cancel' }).click();
  }

  // ---- description and comments ----

  private comment(commentId: number) {
    return this.page.locator(`#issuecomment-${commentId}`);
  }

  commentBody(commentId: number) {
    return this.comment(commentId).locator('.render-content');
  }

  /** Comment in the timeline with exactly this text. */
  commentByText(text: string) {
    return this.page.locator('.timeline-item.comment .render-content').getByText(text, { exact: true });
  }

  /** Timeline event (closed, reopened, labels, title change…) containing the text. */
  timelineEvent(text: string) {
    return this.page.locator('.timeline-item.event').filter({ hasText: text });
  }

  private async openMenuItem(container: Locator, item: 'Edit' | 'Delete') {
    await container.locator('.context-dropdown').click();
    await container.getByRole('menuitem', { name: item }).click();
  }

  private async editContent(container: Locator, text: string) {
    await this.openMenuItem(container, 'Edit');
    const editZone = container.locator('.edit-content-zone');
    await editZone.locator('textarea').fill(text);
    await editZone.getByRole('button', { name: 'Save' }).click();
  }

  async editDescription(text: string) {
    await this.editContent(this.descriptionItem, text);
  }

  async editComment(commentId: number, text: string) {
    await this.editContent(this.comment(commentId), text);
  }

  /** Deletes a comment through its menu; answers the native confirm() and returns its message. */
  async deleteComment(commentId: number, accept = true): Promise<string> {
    let message = '';
    this.page.once('dialog', async (dialog) => {
      message = dialog.message();
      if (accept) await dialog.accept();
      else await dialog.dismiss();
    });
    await this.openMenuItem(this.comment(commentId), 'Delete');
    await expect.poll(() => message).not.toBe('');
    return message;
  }

  async fillComment(text: string) {
    await this.commentInput.fill(text);
  }

  async addComment(text: string) {
    await this.fillComment(text);
    await this.commentButton.click();
    await expect(this.page).toHaveURL(/#issuecomment-\d+$/);
  }

  // ---- state ----

  async closeIssue() {
    await this.closeButton.click();
  }

  async closeWithComment(text: string) {
    await this.fillComment(text);
    await this.closeWithCommentButton.click();
  }

  async reopenIssue() {
    await this.reopenButton.click();
  }

  // ---- delete ----

  async openDeleteModal() {
    await this.deleteIssueButton.click();
    await expect(this.deleteModal).toBeVisible();
  }

  /** Presses Yes in the already opened delete modal. */
  async confirmDeleteIssue() {
    await this.deleteModalYes.click();
  }

  async deleteIssue() {
    await this.openDeleteModal();
    await this.confirmDeleteIssue();
  }

  async cancelDeleteIssue() {
    await this.openDeleteModal();
    await this.deleteModalNo.click();
  }
}

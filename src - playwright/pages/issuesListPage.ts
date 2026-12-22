import { expect, Locator } from '@playwright/test';
import { BasePage } from '../BasePage';
import { issueMessages } from '../constants/messages';

/** /{owner}/{repo}/issues */
export class IssuesListPage extends BasePage {
  public readonly newIssueLink: Locator = this.page.getByRole('link', { name: 'New Issue' });
  private readonly searchBox: Locator = this.page.getByRole('searchbox', { name: 'Search…' });
  /** Accessible name is "<N> Open". */
  public readonly openTab: Locator = this.page.getByRole('link', { name: /^\d+ Open$/ });
  /** Accessible name is "<N> Closed". */
  public readonly closedTab: Locator = this.page.getByRole('link', { name: /^\d+ Closed$/ });
  public readonly noResultsHeading: Locator = this.page.getByRole('heading', { name: issueMessages.noResults });
  private readonly labelFilter: Locator = this.page.getByText('Label Show archived labels');

  async open(owner: string, repo: string) {
    await this.page.goto(`/${owner}/${repo}/issues`);
    await expect(this.newIssueLink).toBeVisible();
  }

  /** Navigates without waiting for the list (e.g. when Issues are disabled). */
  async navigate(owner: string, repo: string) {
    await this.page.goto(`/${owner}/${repo}/issues`);
  }

  issueLink(title: string) {
    return this.page.getByRole('link', { name: title, exact: true });
  }

  async search(keyword: string) {
    await this.searchBox.fill(keyword);
    await this.searchBox.press('Enter');
    await expect(this.page).toHaveURL(/[?&]q=/);
  }

  async openClosedTab() {
    await this.closedTab.click();
    await expect(this.page).toHaveURL(/state=closed/);
  }

  async filterByLabel(name: string) {
    await this.labelFilter.click();
    await this.page.getByRole('option', { name }).click();
    await expect(this.page).toHaveURL(/labels=\d+/);
  }
}

import { Locator } from '@playwright/test';
import { BasePage } from '../BasePage';

/** Gitea 404 page ("Page Not Found"). */
export class NotFoundPage extends BasePage {
  public readonly main: Locator = this.page.getByRole('main', { name: 'Page Not Found' });
}

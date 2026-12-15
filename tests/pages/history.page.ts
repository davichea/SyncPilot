import type { Page } from '@playwright/test';

export class HistoryPage {
  constructor(private readonly window: Page) {}

  readonly rows = () => this.window.locator('#history tr');

  async open() {
    await this.window.getByRole('button', { name: 'History', exact: true }).click();
  }
}

import type { Page } from '@playwright/test';

export class CsxPage {
  constructor(private readonly window: Page) {}

  readonly content = () => this.window.locator('pre');

  async open() {
    await this.window.getByRole('button', { name: 'CSX data' }).click();
  }

  async search(text: string) {
    await this.window.getByPlaceholder('Search CSX data').fill(text);
  }
}

import type { Page } from '@playwright/test';

export class CopyPage {
  constructor(private readonly window: Page) {}

  readonly status = () => this.window.getByRole('status');
  readonly fileRows = () => this.window.locator('#log tr');

  async copy(source: string, destination: string) {
    await this.window.getByLabel('From', { exact: true }).fill(source);
    await this.window.getByLabel('To', { exact: true }).fill(destination);
    await this.window.getByRole('button', { name: 'Start copy' }).click();
  }
}

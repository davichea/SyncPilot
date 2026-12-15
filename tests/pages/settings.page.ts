import type { Page } from '@playwright/test';

export class SettingsPage {
  constructor(private readonly window: Page) {}

  readonly message = () => this.window.getByRole('alert');
  readonly autoCopy = () => this.window.getByRole('switch', { name: 'Copy by itself' });
  readonly minutes = () => this.window.getByLabel('Every (minutes)');

  async open() {
    await this.window.getByRole('button', { name: 'Settings', exact: true }).click();
  }

  async chooseFolders(source: string, destination: string) {
    await this.window.getByLabel('Copy from', { exact: true }).fill(source);
    await this.window.getByLabel('Copy to', { exact: true }).fill(destination);
  }

  async save() {
    await this.window.getByRole('button', { name: 'Save settings' }).click();
  }
}

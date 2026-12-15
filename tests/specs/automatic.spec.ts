// The app must copy without any click.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '../fixtures/app';

test.use({ automaticCopy: true });

test('copies by itself when the time has come', async ({ copyPage, historyPage, folders }) => {
  await expect(copyPage.status()).toContainText('finished · 2 of 2 files', { timeout: 15000 });
  expect(await readFile(path.join(folders.destination, 'a.txt'), 'utf8')).toBe('hello');

  await historyPage.open();
  await expect(historyPage.rows()).toContainText('Schedule');
});

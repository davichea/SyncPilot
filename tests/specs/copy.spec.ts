import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '../fixtures/app';

test.describe('Copy', () => {
  test('copies every file, also in sub folders', async ({ copyPage, folders }) => {
    await copyPage.copy(folders.source, folders.destination);

    await expect(copyPage.status()).toContainText('finished · 2 of 2 files');
    await expect(copyPage.fileRows()).toHaveCount(2);
    expect(await readFile(path.join(folders.destination, 'sub', 'b.txt'), 'utf8')).toBe('world');
  });

  test('skips files that are already copied', async ({ copyPage, folders }) => {
    await copyPage.copy(folders.source, folders.destination);
    await expect(copyPage.status()).toContainText('finished');

    await copyPage.copy(folders.source, folders.destination);

    await expect(copyPage.status()).toContainText('2 already there');
  });

  test('refuses to copy a folder into itself', async ({ copyPage, window, folders }) => {
    await copyPage.copy(folders.source, path.join(folders.source, 'inside'));

    await expect(window.getByText('one cannot be inside the other').first()).toBeVisible();
  });
});

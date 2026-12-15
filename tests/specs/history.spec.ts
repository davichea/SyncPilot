import { expect, test } from '../fixtures/app';

test('a finished copy is listed in History', async ({ copyPage, historyPage, folders }) => {
  await copyPage.copy(folders.source, folders.destination);
  await expect(copyPage.status()).toContainText('finished');

  await historyPage.open();

  await expect(historyPage.rows()).toHaveCount(1);
  await expect(historyPage.rows()).toContainText('finished');
});

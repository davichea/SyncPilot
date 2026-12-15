import { expect, test } from '../fixtures/app';

test.describe('Settings', () => {
  test('are kept after you change pages', async ({ settingsPage, window, folders }) => {
    await settingsPage.open();
    await settingsPage.autoCopy().click();
    await settingsPage.chooseFolders(folders.source, folders.destination);
    await settingsPage.minutes().fill('45');
    await settingsPage.save();
    await expect(settingsPage.message()).toHaveText('Saved');

    await window.getByRole('button', { name: 'Copy', exact: true }).click();
    await settingsPage.open();

    await expect(settingsPage.minutes()).toHaveValue('45');
    await expect(window.getByTitle('Automatic: copy every 45 min')).toHaveCount(1);
  });

  test('automatic copy needs both folders', async ({ settingsPage }) => {
    await settingsPage.open();
    await settingsPage.autoCopy().click();
    await settingsPage.save();

    await expect(settingsPage.message()).toContainText('Choose both folders');
  });
});

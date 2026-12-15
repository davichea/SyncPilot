import { expect, test } from '../fixtures/app';

// Sends the screen what the updater would send.
test('shows each step of an update', async ({ app, window }, testInfo) => {
  await expect(window.getByRole('navigation').or(window.locator('main'))).not.toHaveCount(0);
  const send = (status: object) =>
    app.evaluate(({ BrowserWindow }, data) => BrowserWindow.getAllWindows()[0].webContents.send('update-status', data), status);
  const dialog = window.getByRole('dialog', { name: 'App update' });

  await send({ phase: 'downloading', version: '9.9.9', percent: 42 });
  await expect(dialog.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
  await window.screenshot({ path: testInfo.outputPath('downloading.png') });
  await dialog.getByRole('button', { name: 'Hide' }).click();
  await expect(dialog).toBeHidden();

  await send({ phase: 'ready', version: '9.9.9', percent: 100 });
  await expect(dialog.getByRole('button', { name: 'Restart now' })).toBeVisible();
  await window.screenshot({ path: testInfo.outputPath('ready.png') });

  await send({ phase: 'installing', version: '9.9.9', percent: 100 });
  await expect(dialog).toContainText('Installing');
  await expect(dialog.getByRole('button')).toHaveCount(0);
});

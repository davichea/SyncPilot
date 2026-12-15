import { expect, test } from '../fixtures/app';

// Sends the screen what the updater would send.
test('shows a loading screen at start, and only a small bar later', async ({ app, window }, testInfo) => {
  await expect(window.locator('main')).toBeVisible();
  const send = (status: object) =>
    app.evaluate(({ BrowserWindow }, data) => BrowserWindow.getAllWindows()[0].webContents.send('update-status', data), { version: '9.9.9', ...status });
  const loading = window.getByRole('dialog', { name: 'App update' });

  await send({ phase: 'downloading', percent: 42, auto: true });
  await expect(loading.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
  await window.screenshot({ path: testInfo.outputPath('loading.png') });

  await send({ phase: 'installing', percent: 100, auto: true });
  await expect(loading).toContainText('Installing');
  await expect(loading.getByRole('button')).toHaveCount(0);

  await send({ phase: 'ready', percent: 100, auto: false });
  await expect(loading).toBeHidden();
  await expect(window.getByRole('button', { name: 'Restart now' })).toBeVisible();
});

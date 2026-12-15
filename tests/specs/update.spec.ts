import { expect, test } from '../fixtures/app';

// Sends the screen what the updater would send.
test('a forced update covers the app and has nothing to click', async ({ app, window }, testInfo) => {
  await expect(window.locator('main')).toBeVisible();
  const send = (status: object) =>
    app.evaluate(({ BrowserWindow }, data) => BrowserWindow.getAllWindows()[0].webContents.send('update-status', data),
      { from: '1.0.0', version: '9.9.9', ...status });
  const popup = window.getByRole('dialog', { name: 'App update' });

  await send({ phase: 'downloading', percent: 42 });
  await expect(popup.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
  await expect(popup.getByRole('button')).toHaveCount(0);
  await window.keyboard.press('Escape');
  await window.keyboard.press('Escape');
  await expect(popup).toBeVisible();
  await window.screenshot({ path: testInfo.outputPath('downloading.png') });

  await send({ phase: 'installing', percent: 100 });
  await expect(popup).toContainText('Installing');
  await window.screenshot({ path: testInfo.outputPath('installing.png') });

  // A running job is not interrupted.
  await send({ phase: 'waiting', percent: 100 });
  await expect(popup).toBeHidden();
  await expect(window.getByRole('status').filter({ hasText: 'as soon as your job is finished' })).toBeVisible();
});

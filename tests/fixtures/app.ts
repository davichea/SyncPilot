// Gives every test its own app, settings and files, so tests never touch yours.
import { _electron as electron, test as base, type ElectronApplication, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CopyPage } from '../pages/copy.page';
import { CsxPage } from '../pages/csx.page';
import { HistoryPage } from '../pages/history.page';
import { SettingsPage } from '../pages/settings.page';

interface Fixtures {
  csxText: string;
  automaticCopy: boolean;
  settingsPage: SettingsPage;
  app: ElectronApplication;
  window: Page;
  copyPage: CopyPage;
  historyPage: HistoryPage;
  csxPage: CsxPage;
  folders: { source: string; destination: string };
}

export const test = base.extend<Fixtures>({
  csxText: 'CSX INDEX 578.35\nExchange rate 4,070',

  // true = start the app with an automatic copy that is already due
  automaticCopy: false,

  app: async ({ csxText, automaticCopy, folders }, use, testInfo) => {
    if (automaticCopy) {
      await mkdir(testInfo.outputPath('profile'), { recursive: true });
      const settings = { copyEnabled: true, everyMinutes: 60, lastCopyAt: 0, ...folders };
      await writeFile(testInfo.outputPath('profile', 'settings.json'), JSON.stringify(settings));
    }
    const csxFile = testInfo.outputPath('csx-info.txt');
    await writeFile(csxFile, csxText);
    const app = await electron.launch({
      executablePath: require('electron') as unknown as string,
      args: ['.'],
      env: {
        ...(process.env as Record<string, string>),
        USER_DATA: testInfo.outputPath('profile'),
        CSX_OUTPUT: csxFile,
      },
    });
    await use(app);
    await app.evaluate(({ app }) => app.quit());
    await app.close().catch(() => {});
  },

  window: async ({ app }, use) => use(await app.firstWindow()),
  copyPage: async ({ window }, use) => use(new CopyPage(window)),
  historyPage: async ({ window }, use) => use(new HistoryPage(window)),
  csxPage: async ({ window }, use) => use(new CsxPage(window)),
  settingsPage: async ({ window }, use) => use(new SettingsPage(window)),

  folders: async ({}, use, testInfo) => {
    const source = testInfo.outputPath('from');
    await mkdir(path.join(source, 'sub'), { recursive: true });
    await writeFile(path.join(source, 'a.txt'), 'hello');
    await writeFile(path.join(source, 'sub', 'b.txt'), 'world');
    await use({ source, destination: testInfo.outputPath('to') });
  },
});

export { expect } from '@playwright/test';

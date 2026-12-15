# SyncPilot

To rename the app, edit `app-name.json`.

Desktop app (Electron, React, TypeScript, Tailwind) that copies folders and
collects data from csx.com.kh. Requires Node.js 20+ and Google Chrome.

```bash
npm install         # first time only
npm run desktop     # open the app (hot reload)
npm test            # test the app with Playwright
npm run test:ui     # watch and debug the tests
npm run report      # open the last test report
npm run scrape      # get the CSX data without the app
npm run typecheck
npm run dist        # build the installer into release/
```

## Updates

The installed app looks for a new version when it starts and every 4 hours.
New versions come from the releases of `davichea/SyncPilot`
(`publish` in `package.json`).

To publish a new version, commit your changes, then:

```bash
npm version patch
git push --follow-tags
```

GitHub Actions builds the installer (`.github/workflows/release.yml`).

## Folders

```
electron/               desktop side (Node.js)
  main/                 app start, window, tray
  jobs/                 copy and CSX runs, and the scheduler
  ipc/                  what the screen can ask for (one file per feature)
  services/             the real work: copy-folder.js, csx/
  preload.js            safe bridge between desktop and screen
src/                    screen (React)
  app/                  App, entry point, styles
  features/             copy/, history/, csx/, settings/
  shared/               parts used by several features
tests/                  Playwright
  specs/                the tests, one file per feature
  pages/                how to click and read each page
  fixtures/             starts the app with test folders
assets/                 app and tray icons (edit icon.svg, then: npm run icons)
scripts/dev.mjs         hot reload
examples/example.js     small Playwright example
```

## Where to change things

| To change | Edit |
|---|---|
| How files are copied | `electron/services/copy-folder.js` |
| Which CSX pages are read | `electron/services/csx/pages.js` |
| When automatic jobs run | `electron/services/schedule.js` |
| A screen | `src/features/<name>/` |
| A new desktop action | `electron/ipc/`, `electron/preload.js`, `src/shared/types.ts` |

In **Settings** you can make the app copy every few minutes and get CSX data
every day. It works only while the computer is on and the app is open.

Closing the window hides the app in the tray. Right-click the tray icon to quit.

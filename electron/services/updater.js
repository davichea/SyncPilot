// Gets new versions of the app from GitHub Releases. The address is "publish" in package.json.
// The screen (src/features/update) shows what is happening.
const { app, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const { isCopying } = require('../jobs/copy.job');
const { isScraping } = require('../jobs/csx.job');

const CHECK_EVERY_MS = 4 * 60 * 60 * 1000;
const WAIT_FOR_JOB_MS = 5_000;
const SHOW_INSTALLING_MS = 3_000; // time to read the last message before the app closes

// A restart must not stop a job in the middle.
const busy = () => isCopying() || isScraping();

function startUpdater({ win }) {
  // phase: none, downloading, waiting (for a job to end) or installing
  let state = { phase: 'none', from: app.getVersion(), version: '', percent: 0 };
  const set = (changes) => {
    state = { ...state, ...changes };
    win.webContents.send('update-status', state);
  };

  // The update is forced: it installs as soon as it can, without asking.
  function install() {
    if (busy()) {
      set({ phase: 'waiting' });
      return void setTimeout(install, WAIT_FOR_JOB_MS);
    }
    set({ phase: 'installing' });
    // true, true: install without the setup windows, then open the app again.
    setTimeout(() => autoUpdater.quitAndInstall(true, true), SHOW_INSTALLING_MS);
  }

  ipcMain.handle('update-get', () => state);

  // Only an installed app can update itself.
  if (!app.isPackaged) return;

  autoUpdater.on('update-available', ({ version }) => {
    if (state.phase === 'none') set({ phase: 'downloading', version, percent: 0 });
  });
  autoUpdater.on('download-progress', ({ percent }) => {
    if (state.phase === 'downloading') set({ percent: Math.floor(percent) });
  });
  autoUpdater.on('update-downloaded', () => {
    if (state.phase === 'downloading') install();
  });
  // No internet or no release yet: close the popup and try again next time.
  autoUpdater.on('error', (error) => {
    console.error('Update failed:', error.message);
    set({ phase: 'none' });
  });

  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, CHECK_EVERY_MS);
}

module.exports = { startUpdater };

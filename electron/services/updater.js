// Gets new versions of the app from GitHub Releases. The address is "publish" in package.json.
// The screen (src/features/update) shows what is happening.
const { app, ipcMain, Notification } = require('electron');
const { autoUpdater } = require('electron-updater');
const { isCopying } = require('../jobs/copy.job');
const { isScraping } = require('../jobs/csx.job');
const { ICON } = require('./icon');
const { name: APP_NAME } = require('../../app-name.json');

const CHECK_EVERY_MS = 4 * 60 * 60 * 1000;
const WAIT_FOR_JOB_MS = 5_000;
const SHOW_INSTALLING_MS = 3_000; // time to read the last message before the app closes
const OPENING_MS = 30_000; // an update found this soon after start installs by itself

// A restart must not stop a job in the middle.
const busy = () => isCopying() || isScraping();

function startUpdater({ win }) {
  // phase: none, downloading, ready, waiting (for a job to end) or installing
  // auto: install without asking, because the app was only just opened
  let state = { phase: 'none', version: '', percent: 0, auto: false };
  const startedAt = Date.now();
  const set = (changes) => {
    state = { ...state, ...changes };
    win.webContents.send('update-status', state);
  };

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
  ipcMain.handle('update-install', () => {
    if (state.phase === 'ready') install();
  });
  ipcMain.handle('update-later', () => set({ auto: false }));

  // Only an installed app can update itself.
  if (!app.isPackaged) return;

  // A later check finds the same version again: keep what the screen already shows.
  const isNew = (version) => version !== state.version || state.phase === 'none';

  autoUpdater.on('update-available', ({ version }) => {
    // Not when the app started hidden with Windows: installing would open its window.
    const auto = Date.now() - startedAt < OPENING_MS && win.isVisible();
    if (isNew(version)) set({ phase: 'downloading', version, percent: 0, auto });
  });
  autoUpdater.on('download-progress', ({ percent }) => {
    if (state.phase === 'downloading') set({ percent: Math.floor(percent) });
  });
  autoUpdater.on('update-downloaded', ({ version }) => {
    if (!isNew(version) && state.phase !== 'downloading') return;
    set({ phase: 'ready', version, percent: 100 });
    if (state.auto) return void install();
    new Notification({ icon: ICON, title: APP_NAME, body: `Version ${version} is ready to install.` }).show();
  });
  // No internet or no release yet: try again next time.
  autoUpdater.on('error', (error) => {
    console.error('Update failed:', error.message);
    if (state.phase === 'downloading' || state.phase === 'installing') set({ phase: 'none' });
  });

  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, CHECK_EVERY_MS);
}

module.exports = { startUpdater };

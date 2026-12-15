// Gets new versions of the app from GitHub Releases. The address is "publish" in package.json.
const { app, dialog, Notification } = require('electron');
const { autoUpdater } = require('electron-updater');
const { isCopying } = require('../jobs/copy.job');
const { isScraping } = require('../jobs/csx.job');
const { ICON } = require('./icon');
const { name: APP_NAME } = require('../../app-name.json');

const CHECK_EVERY_MS = 4 * 60 * 60 * 1000;
const WAIT_FOR_JOB_MS = 60_000;

// A restart must not stop a job in the middle.
const busy = () => isCopying() || isScraping();

async function askToRestart(version) {
  if (busy()) return void setTimeout(() => askToRestart(version), WAIT_FOR_JOB_MS);
  const { response } = await dialog.showMessageBox({
    type: 'info',
    icon: ICON,
    title: APP_NAME,
    message: `Version ${version} is ready.`,
    detail: 'Restart to update now, or it installs when you quit the app.',
    buttons: ['Restart now', 'Later'],
    defaultId: 0,
    cancelId: 1,
  });
  if (response !== 0) return;
  // A job can start while the question is open.
  if (busy()) return void setTimeout(() => askToRestart(version), WAIT_FOR_JOB_MS);
  // Install without the setup windows, then open the app again.
  autoUpdater.quitAndInstall(true, true);
}

function startUpdater() {
  // Only an installed app can update itself.
  if (!app.isPackaged) return;

  let asked = '';
  autoUpdater.on('update-downloaded', ({ version }) => {
    if (version === asked) return; // ask one time for each version
    asked = version;
    new Notification({ icon: ICON, title: APP_NAME, body: `Version ${version} is ready to install.` }).show();
    askToRestart(version);
  });
  // No internet or no release yet: try again next time.
  autoUpdater.on('error', (error) => console.error('Update failed:', error.message));

  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, CHECK_EVERY_MS);
}

module.exports = { startUpdater };

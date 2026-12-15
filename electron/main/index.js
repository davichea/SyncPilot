// Start of the desktop app.
const { app } = require('electron');
const { registerIpc } = require('../ipc');
const { cancelCopy } = require('../jobs/copy.job');
const { startScheduler } = require('../jobs/scheduler');
const { startUpdater } = require('../services/updater');
const { createTray } = require('./tray');
const { createWindow } = require('./window');

if (process.env.USER_DATA) app.setPath('userData', process.env.USER_DATA);

// Must match "appId" in package.json, so Windows shows our notifications.
if (app.isPackaged) app.setAppUserModelId('com.syncpilot.desktop');

// The default graphics mode froze for several seconds with Intel graphics on Windows.
if (process.platform === 'win32') app.commandLine.appendSwitch('use-angle', 'gl');

let win;
let quitting = false;

function show() {
  win.show();
  win.focus();
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', show);
  app.whenReady().then(() => {
    win = createWindow();
    // Closing the window only hides it, so copying continues in the background.
    win.on('close', (event) => {
      if (quitting) return;
      event.preventDefault();
      win.hide();
    });
    const context = { win, tray: createTray({ show, cancelCopy }) };
    registerIpc(context);
    startScheduler(context);
    startUpdater(context);
  });
  app.on('before-quit', () => {
    quitting = true;
    cancelCopy();
  });
}

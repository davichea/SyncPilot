const path = require('node:path');
const { BrowserWindow } = require('electron');
const { ICON } = require('../services/icon');

const root = path.join(__dirname, '..', '..');

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 720,
    minWidth: 760,
    minHeight: 480,
    // Our own top bar, with the Windows buttons drawn on it.
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#ffffff', symbolColor: '#27272a', height: 40 },
    backgroundColor: '#ffffff',
    autoHideMenuBar: true,
    show: !process.argv.includes('--hidden'),
    icon: ICON,
    webPreferences: { preload: path.join(root, 'electron', 'preload.js') },
  });
  // Started together with Windows: stay quietly in the tray.
  if (!process.argv.includes('--hidden')) win.maximize(); // use the whole screen, so nothing is cut off

  // DEV_URL is set by scripts/dev.mjs for hot reload.
  if (process.env.DEV_URL) win.loadURL(process.env.DEV_URL);
  else win.loadFile(path.join(root, 'dist', 'index.html'));
  return win;
}

module.exports = { createWindow };

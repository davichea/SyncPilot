// Collects the CSX data and tells the screen about it.
const { Notification } = require('electron');
const { ICON } = require('../services/icon');
const { scrapeCsx } = require('../services/csx/scraper');
const { csxFile } = require('../services/settings');

let running = false;

const isScraping = () => running;

async function runCsx({ win, tray }, automatic = false) {
  if (running) return { error: 'CSX data is already being collected.' };
  running = true;
  win.webContents.send('csx-started');
  tray.setStatus('csx', 'Getting CSX data…');
  let result;
  try {
    result = { text: await scrapeCsx((step) => win.webContents.send('csx-step', step), csxFile()) };
  } catch (error) {
    result = { error: error.message };
    if (automatic) new Notification({ icon: ICON, title: 'CSX data failed', body: error.message }).show();
  } finally {
    running = false;
    tray.setStatus('csx', null);
  }
  win.webContents.send('csx-done', result);
  return result;
}

module.exports = { runCsx, isScraping };

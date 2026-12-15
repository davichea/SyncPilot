const { readFile } = require('node:fs/promises');
const { ipcMain, shell } = require('electron');
const { runCsx } = require('../jobs/csx.job');
const { csxFile } = require('../services/settings');

async function latestText() {
  const text = await readFile(csxFile(), 'utf8').catch(() => '');
  return text.replace(/^\uFEFF/, '');
}

function registerCsxIpc(context) {
  ipcMain.handle('csx-latest', latestText);
  ipcMain.handle('csx-open', () => shell.openPath(csxFile()));
  ipcMain.handle('csx-run', () => runCsx(context));
}

module.exports = { registerCsxIpc };

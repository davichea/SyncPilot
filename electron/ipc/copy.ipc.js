const { dialog, ipcMain } = require('electron');
const { runCopy, cancelCopy } = require('../jobs/copy.job');

async function pickFolder(win) {
  const result = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] });
  return result.canceled ? null : result.filePaths[0];
}

function registerCopyIpc(context) {
  ipcMain.handle('pick-folder', () => pickFolder(context.win));
  ipcMain.handle('copy-start', (_event, folders) => runCopy(context, folders));
  ipcMain.handle('copy-cancel', cancelCopy);
}

module.exports = { registerCopyIpc };

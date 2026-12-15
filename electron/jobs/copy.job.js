// Runs one copy and tells the screen about it. Used by the button and the schedule.
const { randomUUID } = require('node:crypto');
const { Notification } = require('electron');
const { ICON } = require('../services/icon');
const { copyFolder } = require('../services/copy-folder');
const { name: APP_NAME } = require('../../app-name.json');

const UPDATE_EVERY_MS = 250;
let running = null; // the AbortController of the copy in progress

const isCopying = () => running !== null;
const cancelCopy = () => running?.abort();

async function runCopy({ win, tray }, { source, destination }, automatic = false) {
  if (running) return { error: 'A copy is already running.' };
  running = new AbortController();
  const job = { id: randomUUID(), source, destination, automatic, startedAt: Date.now() };
  let latest = null;
  let lastSent = 0;

  const publish = (progress, force = false) => {
    latest = { ...job, ...progress, errors: [...progress.errors] };
    if (!force && Date.now() - lastSent < UPDATE_EVERY_MS) return;
    lastSent = Date.now();
    win.webContents.send('copy-progress', latest);
    const percent = latest.totalBytes ? Math.floor((latest.doneBytes / latest.totalBytes) * 100) : 0;
    tray.setStatus('copy', `Copying ${percent}%`);
  };

  win.webContents.send('copy-started');
  tray.setStatus('copy', 'Copying…');
  try {
    const result = await copyFolder({
      source,
      destination,
      signal: running.signal,
      onProgress: publish,
      onFile: (entry) => win.webContents.send('copy-file', entry),
    });
    publish(result, true);
    win.webContents.send('copy-done', latest);
    new Notification({ icon: ICON, title: APP_NAME, body: `Copy ${result.status}` }).show();
    return latest;
  } catch (error) {
    win.webContents.send('copy-done', { error: error.message });
    if (automatic) new Notification({ icon: ICON, title: 'Automatic copy failed', body: error.message }).show();
    return { error: error.message };
  } finally {
    running = null;
    tray.setStatus('copy', null);
  }
}

module.exports = { runCopy, cancelCopy, isCopying };

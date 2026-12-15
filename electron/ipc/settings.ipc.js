const path = require('node:path');
const { app, ipcMain } = require('electron');
const settings = require('../services/settings');
const { day, timeToday } = require('../services/schedule');

const inside = (parent, child) => {
  const relative = path.relative(path.resolve(parent), path.resolve(child));
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
};

function problem(next) {
  if (next.copyEnabled) {
    if (!next.source || !next.destination) return 'Choose both folders for the automatic copy.';
    if (inside(next.source, next.destination) || inside(next.destination, next.source)) {
      return 'The two folders must be different, and one cannot be inside the other.';
    }
    if (!(next.everyMinutes >= 1)) return 'The number of minutes must be 1 or more.';
  }
  if (next.csxEnabled && !/^\d\d:\d\d$/.test(next.csxTime)) return 'Choose a time for the CSX data.';
  if (!next.csxFolder) return 'Choose a folder for the CSX file.';
  return '';
}

// Only a built app can be added to the Windows start-up list.
const view = () => ({ settings: settings.load(), canStartWithWindows: app.isPackaged, version: app.getVersion() });

function update(changes) {
  const before = settings.load();
  const next = { ...before, ...changes };
  const error = problem(next);
  if (error) return { error };

  // Saving must not start a job at once: the first copy is after the waiting time,
  // and a CSX time that already passed today means tomorrow.
  const now = new Date();
  next.lastCopyAt = now.getTime();
  if (next.csxEnabled && (!before.csxEnabled || before.csxTime !== next.csxTime)) {
    next.lastCsxDate = now >= timeToday(next.csxTime, now) ? day(now) : '';
  }
  settings.save(next);
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: next.startWithWindows, args: ['--hidden'] });
  return view();
}

function registerSettingsIpc() {
  ipcMain.handle('settings-get', view);
  ipcMain.handle('settings-save', (_event, changes) => update(changes));
}

module.exports = { registerSettingsIpc };

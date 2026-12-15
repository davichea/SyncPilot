// Saves the settings and the time of the last automatic runs.
const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');

const file = () => path.join(app.getPath('userData'), 'settings.json');

function defaults() {
  return {
    copyEnabled: false,
    source: '',
    destination: '',
    everyMinutes: 30,
    csxEnabled: false,
    csxTime: '15:00',
    csxFolder: app.isPackaged ? path.join(app.getPath('documents'), 'CSX') : path.join(app.getAppPath(), 'output'),
    startWithWindows: false,
    lastCopyAt: 0,
    lastCsxDate: '',
  };
}

function load() {
  try {
    return { ...defaults(), ...JSON.parse(fs.readFileSync(file(), 'utf8')) };
  } catch {
    return defaults();
  }
}

function save(changes) {
  const next = { ...load(), ...changes };
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), JSON.stringify(next, null, 2));
  return next;
}

// The CSX text file. CSX_OUTPUT lets the tests use their own file.
const csxFile = () => process.env.CSX_OUTPUT || path.join(load().csxFolder, 'csx-info.txt');

module.exports = { load, save, csxFile };

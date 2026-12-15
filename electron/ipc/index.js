// Everything the screen (React) can ask the desktop app to do.
const { registerCopyIpc } = require('./copy.ipc');
const { registerCsxIpc } = require('./csx.ipc');
const { registerSettingsIpc } = require('./settings.ipc');

function registerIpc(context) {
  registerCopyIpc(context);
  registerCsxIpc(context);
  registerSettingsIpc();
}

module.exports = { registerIpc };

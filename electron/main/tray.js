// The icon by the Windows clock. It shows what the app is doing in the background.
const path = require('node:path');
const { app, Menu, Tray, nativeImage } = require('electron');
const { name: APP_NAME } = require('../../app-name.json');

const asset = (name) => nativeImage.createFromPath(path.join(__dirname, '..', '..', 'assets', name));

function createTray({ show, cancelCopy }) {
  const idleIcon = asset('tray.png');
  const busyIcon = asset('tray-busy.png');
  const tray = new Tray(idleIcon);
  const jobs = new Map(); // what is running now, for example 'copy' -> 'Copying 45%'
  let shown = null;

  function draw() {
    const lines = [...jobs.values()];
    const text = lines.join(', ') || 'Waiting';
    if (text === shown) return;
    shown = text;
    tray.setImage(lines.length ? busyIcon : idleIcon);
    tray.setToolTip(`${APP_NAME}: ${text}`);
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: text, enabled: false },
      { type: 'separator' },
      { label: `Open ${APP_NAME}`, click: show },
      { label: 'Cancel copy', visible: jobs.has('copy'), click: cancelCopy },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() },
    ]));
  }

  tray.on('click', show);
  draw();

  return {
    // Give a text while a job runs, and null when it ends.
    setStatus(job, text) {
      if (text) jobs.set(job, text);
      else jobs.delete(job);
      draw();
    },
  };
}

module.exports = { createTray };

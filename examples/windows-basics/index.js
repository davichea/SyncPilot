// គំរូចំណុច 6-10។ ដំណើរការ៖  npx electron examples/windows-basics
// គ្មាន window ទេ៖ right-click លើ icon ក្បែរនាឡិកា
const fs = require('node:fs');
const path = require('node:path');
const { app, Menu, Tray, Notification, shell } = require('electron');

// ===== 6. STORAGE: ទុកទិន្នន័យក្នុង %APPDATA% =====
app.setPath('userData', process.env.DEMO_DATA || path.join(app.getPath('appData'), 'windows-basics-demo'));
const dataFile = () => path.join(app.getPath('userData'), 'data.json');
const logFile = () => path.join(app.getPath('userData'), 'app.log');

function load() {
  try {
    return JSON.parse(fs.readFileSync(dataFile(), 'utf8'));
  } catch {
    return { count: 0 }; // លើកដំបូង មិនទាន់មាន file
  }
}

function save() {
  const data = { count: load().count + 1, savedAt: new Date().toLocaleString() };
  fs.writeFileSync(dataFile(), JSON.stringify(data));
  notify(`បានទុកលើកទី ${data.count}`);
}

// ===== 7. BACKGROUND: ធ្វើការវែង ដោយមិនគាំង =====
async function longJob() {
  for (let step = 1; step <= 5; step++) {
    await new Promise((done) => setTimeout(done, 1000)); // await = កម្មវិធីនៅឆ្លើយតបបាន
    tray.setToolTip(`កំពុងធ្វើ ${step * 20}%`);
  }
  log('ការងារចប់');
  notify('ការងារចប់ហើយ');
}

// ===== 8. TRAY និង NOTIFICATION =====
let tray;
const notify = (text) => new Notification({ title: 'Demo', body: text }).show();

// ===== 9. STARTUP: បើកពេល sign in (ដំណើរការតែក្នុង .exe) =====
function startWithWindows(item) {
  app.setLoginItemSettings({ openAtLogin: item.checked });
}

// ===== 10. ERRORS និង LOG: កត់ទុកពេលមានបញ្ហា =====
const log = (text) => fs.appendFileSync(logFile(), `${new Date().toLocaleString()}  ${text}\n`);

function makeError() {
  try {
    fs.readFileSync('Z:\\no-such-file.txt'); // file នេះគ្មានទេ
  } catch (error) {
    log(`ERROR: ${error.message}`); // កត់ទុក
    notify('មានបញ្ហា សូមមើល log'); // ប្រាប់អ្នកប្រើ
  }
}

app.whenReady().then(() => {
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  tray = new Tray(path.join(__dirname, '..', '..', 'assets', 'tray.png'));
  const menu = Menu.buildFromTemplate([
    { id: 'save', label: '6. ទុកទិន្នន័យ', click: save },
    { id: 'job', label: '7. ការងារវែង (៥ វិនាទី)', click: longJob },
    { id: 'notify', label: '8. ជូនដំណឹង', click: () => notify('សួស្ដី') },
    { id: 'startup', label: '9. បើកពេល Windows ចាប់ផ្ដើម', type: 'checkbox', enabled: app.isPackaged,
      checked: app.isPackaged && app.getLoginItemSettings().openAtLogin, click: startWithWindows },
    { id: 'error', label: '10. សាកបង្កើត error', click: makeError },
    { type: 'separator' },
    { label: 'បើក folder ទិន្នន័យ', click: () => shell.openPath(app.getPath('userData')) },
    { label: 'Quit', click: () => app.quit() },
  ]);
  tray.setContextMenu(menu);
  tray.setToolTip('Windows basics demo');
  globalThis.demoMenu = menu; // សម្រាប់ test
  notify('Demo កំពុងដំណើរការ ក្បែរនាឡិកា');
});

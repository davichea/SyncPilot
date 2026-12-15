const { contextBridge, ipcRenderer } = require('electron');

const listen = (channel) => (callback) => ipcRenderer.on(channel, (_event, data) => callback(data));

contextBridge.exposeInMainWorld('copier', {
  pickFolder: () => ipcRenderer.invoke('pick-folder'),
  start: (folders) => ipcRenderer.invoke('copy-start', folders),
  cancel: () => ipcRenderer.invoke('copy-cancel'),
  onStarted: listen('copy-started'),
  onProgress: listen('copy-progress'),
  onFile: listen('copy-file'),
  onDone: listen('copy-done'),

  csxLatest: () => ipcRenderer.invoke('csx-latest'),
  csxRun: () => ipcRenderer.invoke('csx-run'),
  csxOpen: () => ipcRenderer.invoke('csx-open'),
  onCsxStarted: listen('csx-started'),
  onCsxStep: listen('csx-step'),
  onCsxDone: listen('csx-done'),

  getUpdate: () => ipcRenderer.invoke('update-get'),
  installUpdate: () => ipcRenderer.invoke('update-install'),
  postponeUpdate: () => ipcRenderer.invoke('update-later'),
  onUpdate: listen('update-status'),

  getSettings: () => ipcRenderer.invoke('settings-get'),
  saveSettings: (changes) => ipcRenderer.invoke('settings-save', changes),
});

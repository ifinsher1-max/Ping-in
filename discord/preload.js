const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('discordAPI', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  isMaximized: () => ipcRenderer.invoke('window-is-maximized'),
  onMaximized: (cb) => ipcRenderer.on('window-maximized', (_e, v) => cb(v)),
  getActivePersona: () => ipcRenderer.invoke('get-active-persona'),
  setActivePersona: (id) => ipcRenderer.invoke('set-active-persona', id),
  readPersonaConfig: () => ipcRenderer.invoke('read-persona-config'),
});

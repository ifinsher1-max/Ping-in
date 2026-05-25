const { contextBridge, ipcRenderer } = require('electron');

function toFileUrl(filePath) {
  if (!filePath) return null;
  const normalized = filePath.replace(/\\/g, '/');
  return `file:///${normalized.startsWith('/') ? normalized.slice(1) : normalized}`;
}

contextBridge.exposeInMainWorld('pingIn', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  isMaximized: () => ipcRenderer.invoke('window-is-maximized'),
  onMaximizedChange: (cb) => ipcRenderer.on('window-maximized', (_e, m) => cb(m)),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  setSettings: (p) => ipcRenderer.invoke('set-settings', p),
  getCatalog: () => ipcRenderer.invoke('get-catalog'),
  getSteamGames: () => ipcRenderer.invoke('get-steam-games'),
  getModStatus: (id) => ipcRenderer.invoke('get-mod-status', id),
  toFileUrl,
});
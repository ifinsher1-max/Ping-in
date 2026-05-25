const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');
const { scanSteamGames } = require('./main/steam-scanner');
const modService = require('./main/mod-service');

const store = new Store({
  defaults: { animationsEnabled: true, language: 'en' },
});

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    frame: false,
    backgroundColor: '#08060f',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.loadFile('index.html');
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('maximize', () => mainWindow.webContents.send('window-maximized', true));
  mainWindow.on('unmaximize', () => mainWindow.webContents.send('window-maximized', false));
}

ipcMain.on('window-minimize', () => mainWindow?.minimize());
ipcMain.on('window-maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize();
  else mainWindow?.maximize();
});
ipcMain.on('window-close', () => mainWindow?.close());
ipcMain.handle('window-is-maximized', () => mainWindow?.isMaximized() ?? false);

function loadCatalogData() {
  const catalogPath = path.join(__dirname, 'data', 'games-catalog.json');
  const raw = fs.readFileSync(catalogPath, 'utf8').replace(/^\uFEFF/, '');
  const data = JSON.parse(raw);
  const onlinePath = path.join(__dirname, 'data', 'online-only-apps.json');
  let onlineIds = new Set();
  try {
    const online = JSON.parse(fs.readFileSync(onlinePath, 'utf8').replace(/^\uFEFF/, ''));
    onlineIds = new Set((online.appIds || []).map(String));
  } catch (_) {}
  data.games = (data.games || []).filter((g) => !onlineIds.has(String(g.steamAppId)));
  return data;
}
ipcMain.handle('get-settings', () => ({
  animationsEnabled: store.get('animationsEnabled'),
  language: store.get('language'),
}));
ipcMain.handle('set-settings', (_e, partial) => {
  if (typeof partial.animationsEnabled === 'boolean') store.set('animationsEnabled', partial.animationsEnabled);
  if (partial.language) store.set('language', partial.language);
  return { animationsEnabled: store.get('animationsEnabled'), language: store.get('language') };
});
ipcMain.handle('get-catalog', () => loadCatalogData());
ipcMain.handle('get-steam-games', () => scanSteamGames());
ipcMain.handle('get-mod-status', (_e, gameId) => modService.getModStatus(gameId));

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

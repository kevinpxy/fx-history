import path from 'node:path';
import { app, BrowserWindow, session } from 'electron';
import { createFxServer } from '../server/app';

let mainWindow: BrowserWindow | null = null;
let embeddedServer: ReturnType<typeof createFxServer> | null = null;
let apiBaseUrl = process.env.FX_API_URL ?? '';

async function ensureBackend(): Promise<string> {
  if (apiBaseUrl) return apiBaseUrl;
  const cachePath = path.join(app.getPath('userData'), 'fx-cache.json');
  embeddedServer = createFxServer({ cachePath });
  const bound = await embeddedServer.listen(0, '127.0.0.1');
  apiBaseUrl = bound.url;
  return apiBaseUrl;
}

async function createMainWindow(): Promise<void> {
  const url = await ensureBackend();
  const isMac = process.platform === 'darwin';

  mainWindow = new BrowserWindow({
    width: 560,
    height: 820,
    minWidth: 420,
    minHeight: 660,
    useContentSize: !isMac,
    autoHideMenuBar: !isMac,
    title: '汇见 · 汇率历史转换',
    backgroundColor: '#F3F1EA',
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    trafficLightPosition: isMac ? { x: 16, y: 15 } : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      additionalArguments: [`--fx-api-url=${url}`],
    },
  });

  if (!isMac) {
    mainWindow.removeMenu();
  }

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (!devServerUrl) {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          'Content-Security-Policy': [
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' http://127.0.0.1:* http://localhost:*;",
          ],
        },
      });
    });
  }
  if (devServerUrl) {
    await mainWindow.loadURL(devServerUrl);
  } else {
    await mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

if (process.platform === 'win32') {
  app.setAppUserModelId('com.fxhistory.app');
}

app.whenReady().then(() => {
  createMainWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (embeddedServer) {
    void embeddedServer.close();
    embeddedServer = null;
  }
});

const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

const PORT = process.env.HMS_PORT || '3000';
const SERVER_URL = `http://localhost:${PORT}`;
const APP_ROOT = path.join(__dirname, '..');
const SERVER_BUNDLE = path.join(APP_ROOT, 'dist', 'server.cjs');

let mainWindow = null;

function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryOnce = () => {
      http
        .get(url, (res) => {
          res.destroy();
          resolve();
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) {
            reject(new Error('Timed out waiting for HMS server to start.'));
            return;
          }
          setTimeout(tryOnce, 300);
        });
    };
    tryOnce();
  });
}

// better-sqlite3 is a native module compiled for Electron's bundled Node ABI.
// The server always runs inside this (Electron main) process — never spawned
// as a separate plain-Node child — so there is only ever one ABI to satisfy.
function ensureServerBundle() {
  if (app.isPackaged) return; // already built ahead of time by `npm run build`
  execSync(
    'npx esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs',
    { cwd: APP_ROOT, stdio: 'inherit' }
  );
}

function startServer() {
  process.env.HMS_PORT = PORT;
  process.env.HMS_DATA_DIR = path.join(app.getPath('userData'), 'data');
  process.env.HMS_APP_ROOT = APP_ROOT;
  process.env.NODE_ENV = app.isPackaged ? 'production' : (process.env.NODE_ENV || 'development');
  require(SERVER_BUNDLE);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'نزيل - نظام إدارة الفنادق والسكن المشترك',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadURL(SERVER_URL);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  ensureServerBundle();
  startServer();

  try {
    await waitForServer(SERVER_URL);
  } catch (err) {
    console.error(err);
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

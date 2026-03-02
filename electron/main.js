const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

const BACKEND_PORT = 8765;
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow = null;
let backendProcess = null;

function startBackend() {
  const backendDir = isDev
    ? path.join(__dirname, '..', 'backend')
    : path.join(process.resourcesPath, 'backend');

  const pythonCmd = isDev ? 'python3' : path.join(backendDir, 'dist', 'main', 'main');
  const args = isDev ? ['main.py'] : [];
  const cwd = isDev ? backendDir : undefined;

  console.log('[Electron] Starting backend:', pythonCmd, args.join(' '));

  const env = { ...process.env, BACKEND_PORT: String(BACKEND_PORT) };

  if (isDev) {
    const venvPython = path.join(backendDir, '.venv', 'bin', 'python3');
    const fs = require('fs');
    const actualPython = fs.existsSync(venvPython) ? venvPython : 'python3';
    backendProcess = spawn(actualPython, args, { cwd, env, stdio: 'pipe' });
  } else {
    backendProcess = spawn(pythonCmd, args, { env, stdio: 'pipe' });
  }

  backendProcess.stdout.on('data', (d) => process.stdout.write(`[Backend] ${d}`));
  backendProcess.stderr.on('data', (d) => process.stderr.write(`[Backend] ${d}`));
  backendProcess.on('exit', (code) => console.log(`[Backend] exited with code ${code}`));
}

async function waitForBackend(retries = 40, delayMs = 500) {
  const http = require('http');
  for (let i = 0; i < retries; i++) {
    await new Promise((r) => setTimeout(r, delayMs));
    try {
      await new Promise((resolve, reject) => {
        const req = http.get(`http://localhost:${BACKEND_PORT}/health`, (res) => {
          if (res.statusCode === 200) resolve();
          else reject(new Error(`Status ${res.statusCode}`));
        });
        req.on('error', reject);
        req.setTimeout(1000, () => { req.destroy(); reject(new Error('timeout')); });
      });
      console.log('[Electron] Backend is ready');
      return true;
    } catch {
      console.log(`[Electron] Waiting for backend... (${i + 1}/${retries})`);
    }
  }
  return false;
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'hiddenInset',
    show: false,
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'));
  }

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(async () => {
  startBackend();
  const ready = await waitForBackend();
  if (!ready) {
    console.error('[Electron] Backend failed to start');
  }
  await createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (backendProcess) {
    backendProcess.kill();
    backendProcess = null;
  }
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('get-backend-port', () => BACKEND_PORT);

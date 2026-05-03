const { app, BrowserWindow, ipcMain, screen, desktopCapturer } = require('electron');
const path = require('path');
const os = require('os');
const fs = require('fs');
const { spawn } = require('child_process');

let bubbleWindow = null;
let dashboardWindow = null;
let snippingWindow = null;

const USERNAME = os.userInfo().username;

function createBubble() {
  bubbleWindow = new BrowserWindow({
    width: 70,
    height: 70,
    frame: false,
    alwaysOnTop: true,
    transparent: true,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  bubbleWindow.loadFile('bubble.html');
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  bubbleWindow.setPosition(width - 100, height - 100);
}

function createDashboard() {
  if (dashboardWindow) {
    dashboardWindow.focus();
    return;
  }

  dashboardWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 600,
    minHeight: 400,
    frame: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  dashboardWindow.loadFile('dashboard.html');
  dashboardWindow.once('ready-to-show', () => {
    dashboardWindow.show();
  });

  dashboardWindow.on('closed', () => {
    dashboardWindow = null;
  });
}

function createSnippingWindow() {
  const displays = screen.getAllDisplays();
  const primaryDisplay = screen.getPrimaryDisplay();
  
  snippingWindow = new BrowserWindow({
    x: primaryDisplay.bounds.x,
    y: primaryDisplay.bounds.y,
    width: primaryDisplay.bounds.width,
    height: primaryDisplay.bounds.height,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    fullscreen: true,
    enableLargerThanScreen: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  snippingWindow.loadFile('snipper.html');
  snippingWindow.setIgnoreMouseEvents(false);
}

app.whenReady().then(() => {
  createBubble();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createBubble();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle('get-user-info', () => {
  return { username: USERNAME };
});

ipcMain.on('resize-bubble', (event, { width, height }) => {
  if (bubbleWindow) {
    bubbleWindow.setSize(width, height);
  }
});

ipcMain.on('open-dashboard', () => {
  createDashboard();
});

ipcMain.on('start-snipping', () => {
  createSnippingWindow();
});

ipcMain.on('cancel-snipping', () => {
  if (snippingWindow) {
    snippingWindow.close();
    snippingWindow = null;
  }
});

ipcMain.handle('capture-screen', async (event, bounds) => {
  const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: screen.getPrimaryDisplay().size });
  const source = sources[0]; // Assuming primary screen
  
  if (snippingWindow) {
    snippingWindow.close();
    snippingWindow = null;
  }

  return source.thumbnail.toPNG(); // Send buffer to frontend
});

ipcMain.on('spawn-app', (event, appPath) => {
  try {
    spawn(appPath, [], { detached: true, stdio: 'ignore' }).unref();
  } catch (error) {
    console.error('Failed to launch app:', error);
  }
});

ipcMain.handle('close-window', () => {
  app.quit();
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  closeWindow: () => ipcRenderer.invoke('close-window'),
  getUserInfo: () => ipcRenderer.invoke('get-user-info'),
  openDashboard: () => ipcRenderer.send('open-dashboard'),
  resizeBubble: (width, height) => ipcRenderer.send('resize-bubble', { width, height }),
  startSnipping: () => ipcRenderer.send('start-snipping'),
  cancelSnipping: () => ipcRenderer.send('cancel-snipping'),
  spawnApp: (appPath) => ipcRenderer.send('spawn-app', appPath),
  captureScreen: (bounds) => ipcRenderer.invoke('capture-screen', bounds),
  capture: (data) => {
    return fetch('http://localhost:3001/capture', {
      method: 'POST',
      body: data, // FormData
    }).then(res => res.json());
  }
});

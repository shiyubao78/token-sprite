const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tokenSprite', {
  getUsage: () => ipcRenderer.invoke('usage:get'),
  openJournal: () => ipcRenderer.send('journal:open'),
  journalGet: () => ipcRenderer.invoke('journal:get'),
  journalGenerate: () => ipcRenderer.invoke('journal:generate'),
  journalSaveLists: (lists) => ipcRenderer.invoke('journal:saveLists', lists),
  journalIngest: (text, source) => ipcRenderer.invoke('journal:ingest', text, source),
  onFed: (cb) => ipcRenderer.on('journal:fed', (_e, r) => cb(r)),
  journalPortablePrompt: () => ipcRenderer.invoke('journal:portablePrompt'),
  onJournalUpdated: (cb) => ipcRenderer.on('journal:updated', () => cb()),
  quit: () => ipcRenderer.send('app:quit'),
  getAutoLaunch: () => ipcRenderer.invoke('autolaunch:get'),
  setAutoLaunch: (on) => ipcRenderer.invoke('autolaunch:set', on),
  getAutoLaunchSupported: () => ipcRenderer.invoke('autolaunch:supported'),
  platform: process.platform,
  windowDrag: (phase, grip) => ipcRenderer.send('window:drag', phase, grip),
  finishWindowDrag: () => ipcRenderer.invoke('window:finishDrag'),
  setCollapsed: (collapsed) => ipcRenderer.send('window:setCollapsed', collapsed),
  snapEdge: () => ipcRenderer.send('window:snapEdge'),
  onRecall: (callback) => ipcRenderer.on('window:recalled', callback),
});

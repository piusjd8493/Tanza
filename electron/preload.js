// Lets the page bring the Tanza window back when an alert is clicked.
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("tanzaPC", { show: () => ipcRenderer.send("tanza-show"), words: (w) => ipcRenderer.send("tanza-words", w), look: (c) => ipcRenderer.send("tanza-look", c), glass: (on) => ipcRenderer.send("tanza-glass", !!on), zoomReset: () => ipcRenderer.send("tanza-zoom-reset"), onZoom: (fn) => ipcRenderer.on("tanza-zoom", (e, z) => fn(z)) });

/*
  The bridge between the viewer page and the PC app: its version, the update messages, and copying a link. The page sees it as
  window.desktopApp (logan-lidar/js/app.js); nothing else of the computer is open to the page.
*/
const { contextBridge, ipcRenderer } = require("electron");

const version = ipcRenderer.sendSync("app-version");

contextBridge.exposeInMainWorld("desktopApp",
{
  version,
  onUpdate: (fn) => { ipcRenderer.on("update", (_e, u) => fn(u)); },
  installUpdate: () => ipcRenderer.send("install-update"),
  checkForUpdates: () => ipcRenderer.send("check-update"),
  copy: (text) => ipcRenderer.invoke("copy", text)
});

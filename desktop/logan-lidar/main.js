/*
  Logan LiDAR Viewer, the PC app (Windows). The same viewer as the website (logan-lidar/), opened from its own files inside the
  app with a much bigger set of ready-made squares (levels 12 to 15 over the whole city, about 110 MB), so it opens instantly and
  shows all of Logan offline; close up it streams Queensland's 1 m LiDAR as the website does, keeps far more of it on the PC, and
  draws sharper photos further out.

  It updates itself: a few seconds after opening, and every three hours, it asks the "logan-lidar-latest" release on GitHub
  whether there's a newer version; if so it downloads it in the background and the viewer offers "Restart to update" (or it goes
  in when the app is next closed). Built and published by .github/workflows/logan-lidar-desktop.yml.
*/
const { app, BrowserWindow, protocol, net, shell, ipcMain, Menu, clipboard } = require("electron");
const path = require("path");
const { pathToFileURL } = require("url");

const HOST = "lidar";
const WEB = app.isPackaged ? path.join(process.resourcesPath, "web") : path.join(__dirname, "web");

// the viewer's own address (app://lidar/): a secure, standard scheme, so its worker, fetch and storage behave as on the website
protocol.registerSchemesAsPrivileged([{ scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
// laptops with two graphics chips: use the faster one
app.commandLine.appendSwitch("force_high_performance_gpu");
app.commandLine.appendSwitch("ignore-gpu-blocklist");

if (!app.requestSingleInstanceLock())
{
  app.quit();
}

let win = null;

function serveViewer()
{
  protocol.handle("app", (req) =>
  {
    const u = new URL(req.url);
    if (u.host !== HOST) return new Response("Not found", { status: 404 });
    let rel = decodeURIComponent(u.pathname);
    if (rel.endsWith("/")) rel += "index.html";
    const file = path.normalize(path.join(WEB, rel));
    if (!file.startsWith(WEB + path.sep)) return new Response("Not found", { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
}

function createWindow()
{
  win = new BrowserWindow(
  {
    width: 1440, height: 900, minWidth: 760, minHeight: 520, backgroundColor: "#D4E9F3", title: "Logan LiDAR Viewer",
    icon: path.join(__dirname, "build", "icon.png"), autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false }
  });
  win.once("ready-to-show", () => win.show());
  win.loadURL(`app://${HOST}/index.html`);
  // the app never navigates away from the viewer: links out (Explore Logan, sources) open in the web browser
  win.webContents.setWindowOpenHandler(({ url }) =>
  {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) =>
  {
    if (url.startsWith(`app://${HOST}/`)) return;
    e.preventDefault();
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
  });
  win.on("closed", () => { win = null; });
}

function menu()
{
  const template =
  [
    { label: "View", submenu: [{ role: "reload" }, { role: "togglefullscreen" }, { type: "separator" }, { role: "resetZoom" }, { role: "zoomIn" }, { role: "zoomOut" }, { type: "separator" }, { role: "toggleDevTools" }] },
    { label: "Help", submenu: [
      { label: "Check for updates", click: () => checkForUpdates(true) },
      { label: "Open the website version", click: () => shell.openExternal("https://ashley-pettit.github.io/3dModels/logan-lidar/") },
      { label: `Version ${app.getVersion()}`, enabled: false }
    ] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ---- updates (electron-updater, from the fixed "logan-lidar-latest" release: package.json "publish")
let updater = null;
function send(state, info)
{
  if (win && !win.isDestroyed()) win.webContents.send("update", { state, version: info && info.version });
}
function startUpdates()
{
  if (!app.isPackaged) return;
  ({ autoUpdater: updater } = require("electron-updater"));
  updater.autoDownload = true;
  updater.autoInstallOnAppQuit = true;
  updater.on("update-available", (info) => send("downloading", info));
  updater.on("update-downloaded", (info) => send("ready", info));
  updater.on("update-not-available", () => send("current"));
  updater.on("error", (err) => console.error("Update check failed:", err && err.message));
  setTimeout(() => checkForUpdates(false), 8000);
  setInterval(() => checkForUpdates(false), 3 * 3600 * 1000);
}
function checkForUpdates(byHand)
{
  if (!updater) { if (byHand) send("current"); return; }
  updater.checkForUpdates().catch((err) => console.error("Update check failed:", err && err.message));
}

ipcMain.on("app-version", (e) => { e.returnValue = app.getVersion(); });
ipcMain.on("install-update", () => { if (updater) updater.quitAndInstall(true, true); });
ipcMain.on("check-update", () => checkForUpdates(true));
ipcMain.handle("copy", (e, text) => { clipboard.writeText(String(text).slice(0, 2000)); return true; });

app.on("second-instance", () =>
{
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});
app.whenReady().then(() =>
{
  serveViewer();
  menu();
  createWindow();
  startUpdates();
});
app.on("window-all-closed", () => app.quit());

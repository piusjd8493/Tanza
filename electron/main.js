// ShopPro for Windows (and Mac/Linux): opens the same app as the website, from files on the computer.
const { app, BrowserWindow, shell, Menu, session, Tray, ipcMain, nativeImage } = require("electron");
const path = require("path");
// the same program opens the shop app, or the developer's admin app when built with tanzaPage = admin.html
let PKG = {}; try { PKG = require("../package.json"); } catch (e) {}
const PAGE = PKG.tanzaPage || "index.html";
const TITLE = PKG.tanzaTitle || "Tanza";

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null, tray = null, quitting = false, toldTray = false;
if (process.platform === "win32") app.setAppUserModelId(PKG.tanzaPage ? "com.tanza.admin" : "com.shoppro.app");
function showWin() { if (!win) return createWindow(); if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
// Closing the window keeps Tanza running next to the clock, so alerts for sales, chat and calls still come.
let words = {}; // the tray menu and its bubble, in the language picked in the app
function trayMenu() {
  if (!tray) return;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: words.open || "Open " + TITLE, click: showWin },
    { type: "separator" },
    { label: words.quit || "Quit " + TITLE + " (no more alerts)", click: () => { quitting = true; app.quit(); } }
  ]));
}
function makeTray() {
  if (tray) return;
  try {
    const img = nativeImage.createFromPath(path.join(__dirname, "..", "www", "icon-192.png")).resize({ width: 16, height: 16 });
    tray = new Tray(img);
    tray.setToolTip(TITLE);
    trayMenu();
    tray.on("click", showWin);
  } catch (e) {}
}
// The page colour of the chosen theme, kept for the next start: the empty window already opens in it.
const lookFile = () => path.join(app.getPath("userData"), "look-colour");
let lookColour = "", glassOn = false;
function look() { if (!lookColour) { try { const c = require("fs").readFileSync(lookFile(), "utf8").trim(); if (/^#[0-9a-f]{6}$/i.test(c)) lookColour = c; } catch (e) {} } return lookColour || "#0F2466"; }
ipcMain.on("tanza-look", (e, c) => {
  if (typeof c !== "string" || !/^#[0-9a-f]{6}$/i.test(c) || c === lookColour) return;
  lookColour = c;
  try { if (win && !glassOn) win.setBackgroundColor(c); } catch (err) {}
  try { require("fs").writeFileSync(lookFile(), c); } catch (err) {}
});
function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 360,
    minHeight: 560,
    title: TITLE,
    icon: path.join(__dirname, "..", "www", "icon-512.png"),
    backgroundColor: look(),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false, backgroundThrottling: false, preload: path.join(__dirname, "preload.js") }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, "..", "www", PAGE));

  // Links to other sites (WhatsApp, maps) open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) { shell.openExternal(url); return { action: "deny" }; }
    return { action: "allow" }; // receipts and reports open in a print window
  });
  win.on("close", (e) => {
    if (quitting || !tray) return;
    e.preventDefault(); win.hide();
    /* the "still running" bubble shows only the very first time, then never again */
    if (!toldTray) { toldTray = true; try { const f = path.join(app.getPath("userData"), "told-tray"); if (require("fs").existsSync(f)) return; require("fs").writeFileSync(f, "1"); } catch (err) {} }
    else return;
    if (tray.displayBalloon) { try { tray.displayBalloon({ title: TITLE, content: words.still || TITLE + " is still running here so you get alerts. Right-click this icon to quit.", iconType: "info" }); } catch (err) {} }
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (/^https?:/i.test(url)) { e.preventDefault(); shell.openExternal(url); }
  });
}

// Zoom on every window. Two fingers on a touch screen or touchpad make the picture bigger where the fingers are;
// Ctrl + mouse wheel and Ctrl with + − 0 make the whole page bigger or smaller, like a browser.
const ZOOMS = [0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3];
const fingers = (wc, max) => { try { wc.setVisualZoomLevelLimits(1, max); } catch (e) {} };
const tellZoom = (wc) => { if (!wc.isDestroyed()) wc.send("tanza-zoom", wc.getZoomFactor()); };
function pageZoom(wc, dir) {
  const now = wc.getZoomFactor();
  const next = dir > 0 ? ZOOMS.find((z) => z > now + 0.01) : dir < 0 ? ZOOMS.filter((z) => z < now - 0.01).pop() : 1;
  if (next) wc.setZoomFactor(next);
  if (!dir) { fingers(wc, 1); setTimeout(() => { if (!wc.isDestroyed()) fingers(wc, 4); }, 150); }
  tellZoom(wc);
}
app.on("web-contents-created", (e, wc) => {
  wc.on("did-finish-load", () => { fingers(wc, 4); tellZoom(wc); });
  let last = 0; // one turn of the wheel can be reported more than once; it is one step
  wc.on("zoom-changed", (ev, dir) => { const t = Date.now(); if (t - last < 60) return; last = t; pageZoom(wc, dir === "in" ? 1 : -1); });
  wc.on("before-input-event", (ev, k) => {
    if (k.type !== "keyDown" || !(k.control || k.meta) || k.alt) return;
    const dir = k.key === "+" || k.key === "=" ? 1 : k.key === "-" || k.key === "_" ? -1 : k.key === "0" ? 0 : null;
    if (dir === null) return;
    ev.preventDefault(); pageZoom(wc, dir);
  });
});
ipcMain.on("tanza-zoom-reset", (e) => pageZoom(e.sender, 0));

app.on("second-instance", showWin);
ipcMain.on("tanza-show", showWin);
ipcMain.on("tanza-words", (e, w) => {
  const s = (x) => (typeof x === "string" ? x.slice(0, 200) : "");
  words = { open: s(w && w.open), quit: s(w && w.quit), still: s(w && w.still) }; trayMenu();
});
// see-through window over the desktop (Windows 11 acrylic), turned on from the app's Display settings
ipcMain.on("tanza-glass", (e, on) => {
  glassOn = !!on;
  if (!win) return;
  try { win.setBackgroundColor(on ? "#00000000" : look()); } catch (err) {}
  try { if (win.setBackgroundMaterial) win.setBackgroundMaterial(on ? "acrylic" : "none"); } catch (err) {}
});
app.on("before-quit", () => { quitting = true; });
app.whenReady().then(() => {
  // the camera is used to scan barcodes and take product photos
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(["media", "geolocation", "clipboard-sanitized-write", "clipboard-read", "notifications"].includes(perm)));
  createWindow();
  makeTray();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

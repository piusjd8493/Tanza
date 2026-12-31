// Builds the ready-to-use app into www/ (used by the website, the Android app and the Windows app).
// Run: npm run build
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { buildSite } from "./site.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const out = join(root, "www");
const require = createRequire(import.meta.url);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

let html = readFileSync(join(src, "ShopPro.html"), "utf8");

function patch(find, replace, label) {
  if (!html.includes(find)) throw new Error("Build patch not found: " + label);
  html = html.replace(find, replace);
}

// 1. Drop the Claude-only manifest.
html = html.replace(/<script type="application\/json" id="claude-artifacts-manifest">[\s\S]*?<\/script>\s*/, "");

// 2. Pictures: show the ones kept in Firestore, and redraw when they arrive.
patch(
  'function imgUrl(id){ return goodId(id) ? "/_blob/" + id : ""; }',
  'function imgUrl(id){ if (window.__spImg) return window.__spImg(id); return goodId(id) ? "/_blob/" + id : ""; }\n' +
    "window.__spRender = function(){ try { scheduleRender(); } catch(e){} };",
  "imgUrl"
);

// 3. Texts that pointed at claude.ai.
const texts = [
  ["Open the app on claude.ai while signed in.", "Connect to the internet and try again."],
  ["This language needs Claude to translate it the first time. Open the app on claude.ai.", "This language is not ready yet in this version. Use English or Kiswahili."],
  ["Only the Claude account that owns this app can create the owner sign-in. Open it while signed in to Claude as the owner.", "Only the owner can create the owner sign-in."],
  ["This copy of the app can't save. Open ShopPro from its claude.ai link, not a downloaded file.", "This device can't save to the shop. Check the internet and the shop code."],
  ["Claude's storage didn't answer. Wait a moment and try again.", "The shop's online storage didn't answer. Wait a moment and try again."],
  ["on your Claude account", "on a device that joined your shop as owner"],
];
for (const [a, b] of texts) html = html.split(a).join(b);

// 3b. Languages: only the ones whose translation ships with the app (src/i18n/<code>.json) are offered.
patch(
  "var DICT = {sw:SW}, RXS = {sw:SW_RX}, i18nBusy = {}, sampleApi = null, sampleImg = false;",
  "var DICT = {sw:SW}, RXS = {sw:SW_RX}, i18nBusy = {}, sampleApi = null, sampleImg = false;\n" +
    "(function(){ var B = window.SHOPPRO_I18N || {}, LS = window.SHOPPRO_I18N_LIST || Object.keys(B); LANGS = LANGS.filter(function(x){ return x[0] === \"en\" || x[0] === \"sw\" || LS.indexOf(x[0]) >= 0; }); Object.keys(B).forEach(function(L){ var d = B[L]; DICT[L] = d.d; RXS[L] = SW_RX.map(function(r, i){ return [r[0], (d.rx && d.rx[i]) || null]; }); }); })();",
  "languages"
);

// 4. Web app manifest, icon and colours.
patch(
  "<title>ShopPro</title>",
  '<title>ShopPro</title>\n<link rel="icon" href="logo.svg" type="image/svg+xml">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#14307F">',
  "title"
);

// 5. Firebase + the online bridge, loaded before the app.
patch(
  '<script id="app-script">',
  '<script src="vendor/firebase-app-compat.js"></script>\n' +
    '<script src="vendor/firebase-auth-compat.js"></script>\n' +
    '<script src="vendor/firebase-firestore-compat.js"></script>\n' +
    '<script src="firebase-config.js"></script>\n' +
    '<script src="i18n.js"></script>\n' +
    '<script src="tz-voice.js"></script>\n' +
    '<script src="tz-emoji.js"></script>\n' +
    '<script src="tz-refresh.js"></script>\n' +
    '<script src="tz-zoom.js"></script>\n' +
    '<script src="tz-paint.js"></script>\n' +
    '<script src="tz-map.js"></script>\n' +
    '<script src="tz-pop.js"></script>\n' +
    '<script src="tz-motion.js"></script>\n' +
    '<script src="tz-fit.js"></script>\n' +
    '<script src="tz-know.js"></script>\n' +
    '<script src="tz-pics.js"></script>\n' +
    '<script src="tz-ai.js"></script>\n' +
    '<script src="tz-brain.js"></script>\n' +
    '<script src="tz-biz.js"></script>\n' +
    '<script src="tz-find.js"></script>\n' +
    '<script src="tz-bgs.js"></script>\n' +
    '<script src="tz-news.js"></script>\n' +
    '<script src="shoppro-online.js"></script>\n' +
    '<script src="tanza-market.js"></script>\n' +
    '<script>if ("serviceWorker" in navigator && location.protocol === "https:" && !window.Capacitor) navigator.serviceWorker.register("sw.js").catch(function(){});</script>\n' +
    '<script id="app-script">',
  "app-script"
);

// 6. The chosen look, inside the page itself and before anything is drawn: no other look is ever seen while the app starts.
{
  const js = ["tz-boxes.js", "tz-themes.js", "tz-look.js"].map((f) => { const t = readFileSync(join(src, f), "utf8"); if (/<\/script/i.test(t)) throw new Error("Cannot put inside the page: " + f); return "<script>\n" + t + "</script>\n"; }).join("");
  const i = html.indexOf("</head>"); if (i < 0) throw new Error("Build patch not found: head");
  html = html.slice(0, i) + js + html.slice(i);
}

// New version number on every build, so phones and browsers never keep an old copy.
const V = Date.now().toString(36);
html = html.replace(/<script src="((?:vendor\/)?[a-z0-9-]+\.js)"><\/script>/g, (m, f) => '<script src="' + f + "?v=" + V + '"></script>');
html = html.replace('register("sw.js")', 'register("sw.js?v=' + V + '")');
// Speed: the big app script goes in its own file, so phones and browsers keep it compiled between starts (code cache).
{
  const a = html.indexOf('<script id="app-script">'), b = html.indexOf("</script>", a);
  if (a < 0 || b < 0) throw new Error("app-script not found");
  writeFileSync(join(out, "app.js"), html.slice(a + '<script id="app-script">'.length, b));
  html = html.slice(0, a) + '<script id="app-script" src="app.js?v=' + V + '"></script>' + html.slice(b + "</script>".length);
}
writeFileSync(join(out, "index.html"), html);

for (const f of ["firebase-config.js", "shoppro-online.js", "tanza-market.js", "tz-voice.js", "tz-emoji.js", "tz-refresh.js", "tz-zoom.js", "tz-paint.js", "tz-map.js", "tz-pop.js", "tz-motion.js", "tz-fit.js", "tz-know.js", "tz-pics.js", "tz-biz.js", "tz-ai.js", "tz-brain.js", "tz-find.js", "tz-bgs.js", "logo.svg", "manifest.webmanifest", "sw.js", "admin.html", "admin-lang.js"]) {
  copyFileSync(join(src, f), join(out, f));
}
for (const f of ["icon-192.png", "icon-512.png"]) {
  if (existsSync(join(src, f))) copyFileSync(join(src, f), join(out, f));
}

// Example product photos, with their credits.
mkdirSync(join(out, "pics"), { recursive: true });
for (const f of readdirSync(join(src, "pics"))) copyFileSync(join(src, "pics", f), join(out, "pics", f));

// Translations bundled into one file.
const i18nDir = join(src, "i18n"), bundle = {};
if (existsSync(i18nDir)) for (const f of readdirSync(i18nDir)) {
  const m = f.match(/^([a-z]{2})\.json$/); if (!m) continue;
  const d = JSON.parse(readFileSync(join(i18nDir, f), "utf8"));
  if (d && d.d) bundle[m[1]] = { d: d.d, rx: d.rx || [] };
}
/* one small file per language; i18n.js only knows the list and loads the language this phone uses */
for (const L of Object.keys(bundle)) writeFileSync(join(out, "i18n-" + L + ".js"), "(window.SHOPPRO_I18N = window.SHOPPRO_I18N || {})[" + JSON.stringify(L) + "] = " + JSON.stringify(bundle[L]) + ";\n");
writeFileSync(join(out, "i18n.js"), "window.SHOPPRO_I18N_LIST = " + JSON.stringify(Object.keys(bundle)) + "; window.SHOPPRO_I18N_V = " + JSON.stringify(V) + ";\n" +
  "(function(){ var L = \"\"; try { L = (JSON.parse(localStorage.getItem(\"duka-prefs\") || \"{}\") || {}).lang || \"\"; } catch (e) {} if (L && window.SHOPPRO_I18N_LIST.indexOf(L) >= 0) document.write('<script src=\"i18n-' + L + '.js?v=' + window.SHOPPRO_I18N_V + '\"><\\/script>'); })();\n");
console.log("Languages bundled:", ["en", "sw", ...Object.keys(bundle)].join(", "));

// Download page: the same languages as the app, with the words taken from the app's translations.
{
  const page = readFileSync(join(src, "download.html"), "utf8"), app = readFileSync(join(src, "ShopPro.html"), "utf8");
  const keys = [...page.matchAll(/ data-t>([^<]+)</g)].map((m) => m[1]).concat("Language", page.match(/<meta name="description" content="([^"]+)"/)[1]);
  const sw = runInNewContext([app.match(/^var SW = \{.*\};$/m)[0], ...app.match(/^Object\.assign\(SW, \{[\s\S]*?\}\);$/gm), "SW"].join("\n"));
  const names = Object.fromEntries(runInNewContext("(" + app.match(/^var LANGS = (\[.*\]);$/m)[1] + ")").filter((x) => x[0] === "en" || x[0] === "sw" || bundle[x[0]]).map((x) => [x[0], x[1]]));
  const words = {};
  for (const L of Object.keys(names)) {
    if (L === "en") continue;
    const d = L === "sw" ? sw : bundle[L].d; words[L] = {};
    for (const k of keys) { const v = d[k] || d[k.replace(/ShopPro/g, "Tanza")]; if (!v) throw new Error("Download page: no " + L + " translation for: " + k); words[L][k] = v; }
  }
  writeFileSync(join(out, "download.html"), page.replace("{/*WORDS*/}", () => JSON.stringify(words)).replace("{/*NAMES*/}", () => JSON.stringify(names)));
}

// Firebase files are copied from node_modules so the app also opens with no internet.
mkdirSync(join(out, "runners"), { recursive: true });
copyFileSync(join(src, "runners", "check.js"), join(out, "runners", "check.js"));
mkdirSync(join(out, "vendor"), { recursive: true });
const fbDir = dirname(require.resolve("firebase/package.json"));
for (const f of ["firebase-app-compat.js", "firebase-auth-compat.js", "firebase-firestore-compat.js"]) {
  copyFileSync(join(fbDir, f), join(out, "vendor", f));
}

// Map library for the admin app's shop map.
const lfDir = join(dirname(require.resolve("leaflet/package.json")), "dist");
mkdirSync(join(out, "vendor", "leaflet", "images"), { recursive: true });
for (const f of ["leaflet.js", "leaflet.css"]) copyFileSync(join(lfDir, f), join(out, "vendor", "leaflet", f));
for (const f of readdirSync(join(lfDir, "images"))) copyFileSync(join(lfDir, "images", f), join(out, "vendor", "leaflet", "images", f));

// Let GitHub Pages serve files as they are.
writeFileSync(join(out, ".nojekyll"), "");

// Brand: the app is called Tanza. Done on the built files so every screen and translation changes together.
const BRAND = "Tanza";
// the version this build becomes (1.0.<CI run number>), so the app can tell when a newer one is out
const VER = process.env.GITHUB_RUN_NUMBER ? "1.0." + process.env.GITHUB_RUN_NUMBER : (process.env.TZ_VER || "dev");
// What is new (src/whats-new.json): inside the app for the version in use, and in version.json on the website for the newest one.
{
  const news = JSON.parse(readFileSync(join(src, "whats-new.json"), "utf8")).sort((a, b) => b.n - a.n);
  for (const x of news) for (const L of ["en", "sw", ...Object.keys(bundle)]) if (!x[L]) throw new Error("whats-new.json: item " + x.n + " has no " + L + " words");
  if (new Set(news.map((x) => x.n)).size !== news.length || !news.some((x) => x.n === 0)) throw new Error("whats-new.json: every item needs its own n, and n 0 (small fixes) must stay");
  writeFileSync(join(out, "tz-news.js"), "window.TZ_NEWS = " + JSON.stringify(news) + ";\n");
  writeFileSync(join(out, "version.json"), JSON.stringify({ ver: VER, at: Date.now(), news }) + "\n");
}
for (const f of readdirSync(out)) {
  if (!/\.(html|js|json|webmanifest)$/.test(f) || f === "firebase-config.js") continue;
  const fp = join(out, f), t = readFileSync(fp, "utf8");
  const n = t.replace(/Shop<em>Pro<\/em>/g, "Tan<em>za</em>").replace(/ShopPro/g, BRAND).split("__TZ_VER__").join(VER);
  if (n !== t) writeFileSync(fp, n);
}
// The public pages for Google and visitors: only on the website (the "website" job), not inside the phone and PC apps.
if (process.env.GITHUB_JOB === "website" || process.env.TZ_SITE) buildSite(root, out);
console.log("Built www/ ✔");

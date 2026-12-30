// The public pages that Google can read: www/duka/ (Kiswahili), www/shop-app/ (English) and sitemap.xml.
// Only the website needs them, so scripts/build.mjs runs this for the website and not for the Android and Windows apps.
// Try it: TZ_SITE=1 npm run build
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import words from "../site/words.mjs";

export const BASE = "https://piusjd8493.github.io/Tanza/";
const DL = "https://github.com/piusjd8493/Tanza/releases/latest/download/";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildSite(root, out) {
  const page = readFileSync(join(root, "site", "page.html"), "utf8");
  for (const lang of Object.keys(words)) {
    const w = words[lang];
    const v = Object.fromEntries(Object.entries(w).filter(([, x]) => typeof x === "string").map(([k, x]) => [k, esc(x)]));
    Object.assign(v, {
      lang, base: BASE, apk: DL + "Tanza.apk", exe: DL + "Tanza-Setup.exe",
      features: w.features.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join(""),
      steps: w.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3>${esc(p)}</li>`).join(""),
      faq: w.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(""),
      rows: w.rows.map(([h, ...c]) => `<tr><th scope="row">${esc(h)}</th>${c.map((x, i) => `<td data-l="${esc([w.cWeb, w.cApk, w.cExe][i])}">${esc(x)}</td>`).join("")}</tr>`).join(""),
    });
    const html = page.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (v[k] == null) throw new Error("Public page: no " + lang + " words for " + k); return v[k]; });
    mkdirSync(join(out, w.path), { recursive: true });
    writeFileSync(join(out, w.path, "index.html"), html);
  }
  mkdirSync(join(out, "site"), { recursive: true });
  for (const f of readdirSync(join(root, "site", "img"))) copyFileSync(join(root, "site", "img", f), join(out, "site", f));
  const urls = ["", ...Object.values(words).map((w) => w.path + "/"), "download.html"];
  writeFileSync(join(out, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map((u) => `  <url><loc>${BASE}${u}</loc></url>\n`).join("") + "</urlset>\n");

  // Google's own file, which proves who owns the site. It must stay, or Google Search Console stops showing the site to its owner.
  for (const g of readdirSync(join(root, "site")).filter((x) => /^google\w+\.html$/.test(x))) copyFileSync(join(root, "site", g), join(out, g));

  // The app's own page gets a description.
  const f = join(out, "index.html"), app = readFileSync(f, "utf8"), en = words.en;
  const head = `<meta name="description" content="${esc(en.desc)}">\n<link rel="canonical" href="${BASE}">\n<meta property="og:title" content="${esc(en.title)}">\n<meta property="og:description" content="${esc(en.desc)}">\n<meta property="og:image" content="${BASE}site/en-share.jpg">\n`;
  if (!/<title>[^<]*<\/title>\n/.test(app)) throw new Error("Public page: the app's title was not found");
  writeFileSync(f, app.replace(/<title>[^<]*<\/title>\n/, (m) => m + head));
}

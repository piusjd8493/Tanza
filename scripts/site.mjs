// The public pages that Google can read: www/duka/ (Kiswahili), www/shop-app/ (English) and sitemap.xml.
// Only the website needs them, so scripts/build.mjs runs this for the website and not for the Android and Windows apps.
// Try it: TZ_SITE=1 npm run build
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import words from "../site/words.mjs";

export const BASE = "https://piusjd8493.github.io/Tanza/";
const DL = "https://github.com/piusjd8493/Tanza/releases/latest/download/";
// One small drawing for each thing in "features", in the same order.
const ICONS = [
  '<path d="M3 4h2l2.500 11h10L20 7H6"/><circle cx="9" cy="20" r="1.300"/><circle cx="16.500" cy="20" r="1.300"/>',
  '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/><path d="M4 7.500l8 4.500 8-4.500M12 12v9"/>',
  '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20q0-6 6.500-6t6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500q3.500 1 3.500 5.500"/>',
  '<rect x="3" y="6" width="18" height="13" rx="2.500"/><path d="M3 10h18M7 15h4"/>',
  '<path d="M5 8h14l1 13H4z"/><path d="M8.500 10V7a3.500 3.500 0 0 1 7 0v3"/>',
  '<path d="M4 10v10h16V10M3 10l2-6h14l2 6q-2.300 3-4.500 0-2.200 3-4.500 0-2.300 3-4.500 0-2.200 3-4.500 0zM10 20v-5h4v5"/>',
];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildSite(root, out) {
  const page = readFileSync(join(root, "site", "page.html"), "utf8");
  for (const lang of Object.keys(words)) {
    const w = words[lang];
    const v = Object.fromEntries(Object.entries(w).filter(([, x]) => typeof x === "string").map(([k, x]) => [k, esc(x)]));
    Object.assign(v, {
      lang, base: BASE, apk: DL + "Tanza.apk", exe: DL + "Tanza-Setup.exe",
      features: w.features.map(([h, p], i) => `<div class="rv" style="--dl:${(i % 2) * 0.12}s"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[i]}</svg></span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join(""),
      steps: w.steps.map(([h, p], i) => `<li class="rv" style="--dl:${i * 0.25}s"><h3>${esc(h)}</h3>${esc(p)}</li>`).join(""),
      how: w.howParts.map(([h, ...s], i) => `<li><div class="v"><div class="f"><video controls playsinline preload="none" width="720" height="1280" poster="../site/${lang}-how-${i + 1}.webp" src="../site/${lang}-how-${i + 1}.mp4" aria-label="${esc(h)}"></video><button type="button" class="p" aria-label="${esc(w.vPlay + ": " + h)}" data-play="${esc(w.vPlay + ": " + h)}" data-stop="${esc(w.vStop + ": " + h)}"><span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.500v17a1 1 0 0 0 1.500.860l14-8.500a1 1 0 0 0 0-1.720l-14-8.500A1 1 0 0 0 6 3.500z"/></svg></span></button><div class="e" role="alert" hidden>${esc(w.vErr)}</div></div><div class="c"><output>0:00</output><input type="range" min="0" max="1000" value="0" step="1" aria-label="${esc(w.vSeek)}"><button type="button" aria-label="${esc(w.vFull)}" title="${esc(w.vFull)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button></div></div><h3>${i + 1}. ${esc(h)}</h3><ol>${s.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></li>`).join(""),
      faq: w.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(""),
      kinds: w.kindList.map((x) => `<span>${esc(x)}</span>`).join(""),
      sums: w.sumRows.map(([h, n], i) => `<div class="${["s", "c", "f"][i]}" style="display:block;--p:${((n / w.sumRows[0][1]) * 100).toFixed(1)}%"><div>${esc(h)}<b data-n="${n}">TSh ${n.toLocaleString("en-US")}</b></div><i></i></div>`).join(""),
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

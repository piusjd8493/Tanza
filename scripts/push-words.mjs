// Makes worker/words.js: the words the push server needs to write alerts in each phone's language.
// Run after changing translations of alerts or activity sentences: npm run words
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "src", "ShopPro.html"), "utf8");
const grab = (rx, what) => { const m = html.match(rx); if (!m) throw new Error("Not found in ShopPro.html: " + what); return m[0]; };

// the Kiswahili dictionary and the sentence patterns, exactly as the app has them
const code = [
  grab(/^var SW = \{.*\};$/m, "SW"),
  grab(/^var SW_RX = \[[\s\S]*?^\];$/m, "SW_RX"),
  ...html.match(/^Object\.assign\(SW, \{[\s\S]*?\}\);$/gm),
  ...(html.match(/^SW_RX\.push\(.*\);$/gm) || []),
  grab(/^function rxTemplate\([\s\S]*?^\}$/m, "rxTemplate"),
  grab(/^var LOG_WORD = .*;$/m, "LOG_WORD"),
  grab(/^function tplPair\([\s\S]*?^\}$/m, "tplPair"),
  "({ SW, RX: SW_RX.map((r) => [r[0].source, r[1], rxTemplate(r[0])]), LOG_WORD, tplPair })",
].join("\n");
const { SW, RX, LOG_WORD, tplPair } = runInNewContext(code);

const FIXED = ["New order", "Customer", "Team", "Someone", "Worker", "Photo", "says they paid. Check your money, then tap Paid.", "cancelled the order",
  "Your order was accepted", "Your order is on the way", "Your order is ready", "Your order is complete. Thank you!", "Your order was cancelled", "Payment received. Thank you!",
  "is calling you…", "is video calling you…", "started a group voice call. Tap to join.", "started a video meeting. Tap to join.", "New message from Tanza"];

const langs = { sw: { d: SW, rx: RX.map((r) => r[1]) } };
for (const f of readdirSync(join(root, "src", "i18n"))) { const m = f.match(/^([a-z]{2})\.json$/); if (m) langs[m[1]] = JSON.parse(readFileSync(join(root, "src", "i18n", f), "utf8")); }

const brand = (s) => s.replace(/ShopPro/g, "Tanza"), out = {};
for (const [l, { d, rx }] of Object.entries(langs)) {
  const get = (k) => d[k] || d[k.replace(/Tanza/g, "ShopPro")];
  const missing = FIXED.filter((k) => !get(k)); if (missing.length) throw new Error(l + " has no translation for: " + missing.join(" | "));
  const t = [];
  for (const k of Object.keys(SW).filter((k) => LOG_WORD.test(k) && d[k]).sort((a, b) => b.length - a.length)) t.push(tplPair(brand(k), brand(d[k])));
  RX.forEach((r, i) => { const v = (rx || [])[i]; if (v && LOG_WORD.test(r[2])) t.push([brand(r[0]), brand(v)]); });
  out[l] = { e: Object.fromEntries(FIXED.map((k) => [k, brand(get(k))])), t };
}
writeFileSync(join(root, "worker", "words.js"), "/* Made by scripts/push-words.mjs from the app's translations. Do not edit by hand. */\nexport const WORDS = " + JSON.stringify(out, null, 0) + ";\n");
console.log("Alert words:", Object.keys(out).map((l) => l + " " + out[l].t.length).join(", "));

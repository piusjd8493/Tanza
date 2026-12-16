// Puts every active Tanza business on the buyer market, even if its owner has not opened the new app yet.
// - A shop with products that never chose "show to buyers" is switched on (the owner can turn it off in Shop setup).
// - Its public page (market/<customer code>) gets the shop name, town, location and products with selling prices only.
// - As soon as the owner's app publishes the shop itself, the app's page replaces this one and this script leaves it alone.
// - Pages it made for shops that were deleted, expired or got a new code are removed again.
// Uses the FIREBASE_SA service account. Test against the emulator with FS_BASE=http://127.0.0.1:8081 FS_PROJECT=demo-shoppro.
import { createSign, randomInt } from "node:crypto";
import { readFileSync } from "node:fs";

const EMU = process.env.FS_BASE || "";
let project = process.env.FS_PROJECT || "", token = "owner";
if (!EMU) {
  if (!process.env.FIREBASE_SA) { console.log("FIREBASE_SA not set: market sync skipped."); process.exit(0); }
  const sa = JSON.parse(process.env.FIREBASE_SA); project = sa.project_id;
  const b64u = (x) => Buffer.from(x).toString("base64url"), now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" })), body = b64u(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3000 }));
  const sig = createSign("RSA-SHA256").update(head + "." + body).sign(sa.private_key).toString("base64url");
  const tk = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + head + "." + body + "." + sig })).json();
  if (!tk.access_token) { console.log("Could not sign in with FIREBASE_SA:", tk.error || ""); process.exit(1); }
  token = tk.access_token;
}
const ROOT = `projects/${project}/databases/(default)/documents`;
const BASE = (EMU || "https://firestore.googleapis.com") + "/v1/" + ROOT;
const H = { Authorization: "Bearer " + token, "Content-Type": "application/json" };

/* Firestore values <-> plain values */
function dec(v) {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue; if ("integerValue" in v) return +v.integerValue; if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue; if ("nullValue" in v) return null; if ("timestampValue" in v) return Date.parse(v.timestampValue);
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(dec);
  if ("mapValue" in v) return decF(v.mapValue.fields || {});
  return null;
}
function decF(f) { const o = {}; for (const k in f) o[k] = dec(f[k]); return o; }
function enc(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "string") return { stringValue: v }; if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  return { mapValue: { fields: encF(v) } };
}
function encF(o) { const f = {}; for (const k in o) if (o[k] !== undefined) f[k] = enc(o[k]); return f; }

async function get(path) { const r = await fetch(BASE + "/" + path, { headers: H }); if (r.status === 404) return null; if (!r.ok) throw new Error("get " + path + " " + r.status); const d = await r.json(); return decF(d.fields || {}); }
async function list(path, missing) {
  const out = []; let pt = "";
  do {
    const r = await fetch(BASE + "/" + path + "?pageSize=300" + (missing ? "&showMissing=true" : "") + (pt ? "&pageToken=" + encodeURIComponent(pt) : ""), { headers: H });
    if (!r.ok) throw new Error("list " + path + " " + r.status);
    const d = await r.json(); (d.documents || []).forEach((x) => out.push({ id: x.name.split("/").pop(), data: decF(x.fields || {}) })); pt = d.nextPageToken || "";
  } while (pt);
  return out;
}
async function commit(writes) {
  for (let i = 0; i < writes.length; i += 450) {
    const r = await fetch(BASE.replace(/\/documents$/, "/documents:commit"), { method: "POST", headers: H, body: JSON.stringify({ writes: writes.slice(i, i + 450) }) });
    if (!r.ok) throw new Error("commit " + r.status + " " + (await r.text()).slice(0, 200));
  }
}
const setW = (path, obj) => ({ update: { name: ROOT + "/" + path, fields: encF(obj) } });
const delW = (path) => ({ delete: ROOT + "/" + path });
const patchW = (path, obj, mask) => ({ update: { name: ROOT + "/" + path, fields: encF(obj) }, updateMask: { fieldPaths: mask } });

/* business type names, read from the app itself */
let BIZ = [];
try { const s = readFileSync(new URL("../src/ShopPro.html", import.meta.url), "utf8"); const m = s.match(/var BIZ = (\[[\s\S]*?\]);\s*\nvar BIZ_CFG/); if (m) BIZ = Function("return " + m[1])(); } catch (e) {}
const bizName = (k) => { const b = BIZ.find((x) => x[0] === k); return b ? b[2] : ""; };
const newPub = () => { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s = ""; for (let i = 0; i < 8; i++) s += A[randomInt(A.length)]; return s; };
const kind = (p) => p.kind || "stock", noStock = (p) => ["service", "made", "rent"].includes(kind(p));

const now = Date.now(); let added = 0, refreshed = 0, removed = 0, skipped = 0;
const srv = {}; (await list("mktsrv")).forEach((d) => { srv[d.id] = d.data; });
const keep = {};
const tenants = await list("tenants", true);
for (const t of tenants) {
  const T = t.id;
  let lic = null; try { lic = await get("licenses/" + T); } catch (e) {}
  if (lic && (lic.gone || (lic.until && lic.until < now))) { skipped++; continue; }
  let shops = []; try { shops = await list(`tenants/${T}/shops`); } catch (e) { continue; }
  shops = shops.filter((s) => s.data.settings && s.data.settings.setupDone).sort((a, b) => (a.data.created || 9e15) - (b.data.created || 9e15));
  const firstGrp = shops.map((s) => s.data.settings.grp || "").find(Boolean) || shops.map((s) => s.data.settings.pub || "").find(Boolean) || "";
  let grp = firstGrp, grpName = (shops.map((s) => s.data.settings.grpName || "").find(Boolean)) || (shops[0] && shops[0].data.settings.shopName) || "";
  for (const sh of shops) {
    const st = sh.data.settings, m = st.mkt;
    if (m && !m.srv) continue;                 /* the owner's app looks after this shop */
    if (m && m.on === false) continue;         /* the owner chose to hide it */
    const products = (await list(`tenants/${T}/shops/${sh.id}/products`)).map((d) => Object.assign({ id: d.id }, d.data)).filter((p) => +p.price > 0 && !p.offline);
    if (!products.length) continue;
    const pub = st.pub || newPub();
    if (!grp) grp = pub;
    const cur = await get("market/" + pub);
    if (cur && !cur.srv) { keep[pub] = 1; continue; }   /* published by the owner's app: leave it */
    const items = products.map((p) => { const it = { id: String(p.id), name: String(p.name || ""), price: +p.price, unit: p.unit || "", cat: p.category || "", photo: "", kind: kind(p), st: noStock(p) ? "svc" : (+p.qty || 0) <= 0 ? "out" : "ok" }; if (kind(p) === "rent") it.st = "ok"; return it; });
    const doc = { name: st.shopName || "", biz: st.biz || "", bizName: bizName(st.biz), owner: st.owner || "", phone: st.phone || "", city: st.city || "", location: st.location || "", map: st.mapLink || "",
      geo: st.geo && isFinite(+st.geo.lat) ? { lat: +st.geo.lat, lng: +st.geo.lng } : null, about: "", hours: "", pay: "", pays: [], payName: "", deliver: false, delNote: "", photos: [], logo: "", cur: st.currency || "", dec: +st.decimals || 0,
      listed: true, open: true, showQty: false, n: items.length, wk: null, shut: false, kw: items.slice(0, 300).map((x) => x.name.slice(0, 60)), grp: grp, grpName: grpName,
      pl: items.slice(0, 300).map((it) => { const o = { i: it.id.slice(0, 40), n: it.name.slice(0, 60), p: it.price, c: it.cat.slice(0, 30), s: it.st }; if (it.unit) o.u = String(it.unit).slice(0, 12); return o; }), upd: now, srv: 1 };
    const writes = [setW("market/" + pub, doc), setW("mktsrv/" + pub, { t: T, sid: sh.id, at: now })];
    const ids = {}; items.forEach((it) => { ids[it.id] = 1; writes.push(setW(`market/${pub}/items/${it.id}`, it)); });
    if (cur) { try { (await list(`market/${pub}/items`)).forEach((d) => { if (!ids[d.id]) writes.push(delW(`market/${pub}/items/${d.id}`)); }); } catch (e) {} }
    if (!m || st.pub !== pub) writes.push(patchW(`tenants/${T}/shops/${sh.id}`, { settings: { pub: pub, mkt: { listed: true, showQty: false, deliver: false, on: true, auto: 1, srv: 1 } } }, ["settings.pub", "settings.mkt"]));
    await commit(writes);
    keep[pub] = 1; if (cur) refreshed++; else added++;
  }
}
/* remove pages this script made that no longer belong to an active shop */
for (const pub in srv) {
  if (keep[pub]) continue;
  const e = srv[pub]; let still = false;
  try { const sh = await get(`tenants/${e.t}/shops/${e.sid}`); still = !!(sh && sh.settings && sh.settings.pub === pub && sh.settings.mkt && sh.settings.mkt.on !== false); } catch (er) {}
  const cur = await get("market/" + pub).catch(() => null);
  if (still && cur && !cur.srv) { await commit([delW("mktsrv/" + pub)]); continue; }  /* the owner's app took over */
  if (still) continue;
  const writes = [delW("mktsrv/" + pub)];
  if (cur && cur.srv) { try { (await list(`market/${pub}/items`)).forEach((d) => writes.push(delW(`market/${pub}/items/${d.id}`))); } catch (er) {} writes.push(delW("market/" + pub)); }
  await commit(writes); removed++;
}
console.log(`Market sync: ${tenants.length} businesses checked, ${added} shops added, ${refreshed} refreshed, ${removed} removed, ${skipped} skipped (ended or deleted).`);

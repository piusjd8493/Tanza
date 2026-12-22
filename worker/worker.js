/* Tanza push server, free on Cloudflare Workers.
   After an app writes something (an order, a message, a call), it calls this server with the document's path
   and its own Firebase sign-in token. The server reads that document AS THAT USER (so Firestore rules prove
   the caller may see it), checks it is fresh, then sends a Firebase Cloud Messaging alert to the right phones.
   Phones keep their push token in tenants/<T>/push/<id> {t, w}, buyers/<uid>.push [..], config/private.pushTok {id: t}. */
import { WORDS } from "./words.js";
const CH = "tanza-sound";
/* the alert in the language picked on that phone. Fixed words are found as they are, activity sentences by their pattern. */
const RX = {};
function say1(l, t) {
  const W = WORDS[l]; if (!W || !t) return t;
  if (W.e[t]) return W.e[t];
  const R = RX[l] || (RX[l] = W.t.map((x) => [new RegExp(x[0]), x[1]]));
  const again = (sep) => t.split(sep).map((x) => say1(l, x)).join(sep);
  let m;
  for (const [rx, out] of R) if ((m = rx.exec(t))) return out.replace(/\$(\$|\d)/g, (x, i) => (i === "$" ? "$" : say1(l, m[+i] || "")));
  if (t.includes(" · ")) return again(" · ");
  if ((m = /^([\s\S]+) \(([^()]+)\)$/.exec(t))) return say1(l, m[1]) + " (" + say1(l, m[2]) + ")";
  if ((m = /^([^:]{2,50}): ([\s\S]+)$/.exec(t)) && say1(l, m[1]) !== m[1]) return say1(l, m[1]) + ": " + say1(l, m[2]);
  if (/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat),/.test(t)) return again(", ");
  if ((m = /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat) (.+)$/.exec(t))) return again(" ");
  return t;
}
function say(l, t) { return String(t || "").split("\n").map((x) => { const m = /^([^A-Za-z0-9{("']+ )([\s\S]+)$/.exec(x); return m ? m[1] + say1(l, m[2]) : say1(l, x); }).join("\n"); }
let SA = null, SA_TOK = null, SA_EXP = 0;

function b64u(buf) { let s = ""; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function b64uStr(str) { return b64u(new TextEncoder().encode(str)); }
async function saToken(env) {
  if (SA_TOK && Date.now() < SA_EXP) return SA_TOK;
  SA = SA || JSON.parse(env.FIREBASE_SA);
  const pem = SA.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const head = b64uStr(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64uStr(JSON.stringify({ iss: SA.client_email, scope: "https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(head + "." + body));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + head + "." + body + "." + b64u(sig) });
  const j = await r.json(); if (!j.access_token) throw new Error("token");
  SA_TOK = j.access_token; SA_EXP = Date.now() + 50 * 60000; return SA_TOK;
}

function val(f) {
  if (!f) return null;
  if ("stringValue" in f) return f.stringValue; if ("integerValue" in f) return +f.integerValue; if ("doubleValue" in f) return f.doubleValue;
  if ("booleanValue" in f) return f.booleanValue; if ("timestampValue" in f) return Date.parse(f.timestampValue); if ("nullValue" in f) return null;
  if ("mapValue" in f) { const o = {}, m = f.mapValue.fields || {}; for (const k in m) o[k] = val(m[k]); return o; }
  if ("arrayValue" in f) return (f.arrayValue.values || []).map(val);
  return null;
}
function obj(doc) { const o = {}, m = (doc && doc.fields) || {}; for (const k in m) o[k] = val(m[k]); return o; }

export default {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("Tanza push server is running.", { headers: cors });
    try {
      SA = SA || JSON.parse(env.FIREBASE_SA);
      const P = SA.project_id, BASE = `https://firestore.googleapis.com/v1/projects/${P}/databases/(default)/documents/`;
      const user = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const q = await req.json(); const path = String(q.path || ""), e = String(q.e || "");
      if (!user || !/^[A-Za-z0-9_\-\/]{5,300}$/.test(path) || path.split("/").length % 2) return new Response("bad", { status: 400, headers: cors });
      /* 1. the caller must be able to read the document: Firestore rules decide */
      const ur = await fetch(BASE + path, { headers: { Authorization: "Bearer " + user } });
      if (!ur.ok) return new Response("no", { status: 403, headers: cors });
      let d = obj(await ur.json());
      if (q.id) d = d[q.id] && typeof d[q.id] === "object" ? d[q.id] : null; /* one entry of an activity log day */
      if (!d) return new Response("no", { status: 404, headers: cors });
      const at = typeof d.at === "number" ? d.at : Date.parse(d.at || "") || +d.upd || +d.t || 0;
      const fresh = (ms) => at && Math.abs(Date.now() - at) < ms;
      /* 2. who to ring */
      const sa = await saToken(env), H = { Authorization: "Bearer " + sa, "Content-Type": "application/json" };
      const get = async (p) => { const r = await fetch(BASE + p, { headers: H }); return r.ok ? r.json() : null; };
      const list = async (p) => { const r = await fetch(BASE + p + "?pageSize=300", { headers: H }); const j = r.ok ? await r.json() : {}; return j.documents || []; };
      /* title and body can be a function of tr(), which gives the words in the language of each phone */
      const send = async (rows, title0, body0, data, call, rp) => {
        let n = 0;
        for (const x of rows) {
          const tr = (t) => say(x.l, t), title = typeof title0 === "function" ? title0(tr) : title0, body = typeof body0 === "function" ? body0(tr) : body0;
          /* new apps get chat alerts as data, so the phone can show a Reply box in the notification */
          if (rp && x.rv) {
            const dd = Object.fromEntries(Object.entries(Object.assign({}, data || {}, { tzt: String(title).slice(0, 80), tzb: String(body || "").slice(0, 180), tzr: JSON.stringify(rp) })).map(([k, v]) => [k, String(v)]));
            const r0 = await fetch(`https://fcm.googleapis.com/v1/projects/${P}/messages:send`, { method: "POST", headers: H, body: JSON.stringify({ message: { token: x.t, data: dd, android: { priority: "HIGH", ttl: "86400s" } } }) });
            if (r0.ok) { n++; continue; }
          }
          const m = { message: { token: x.t, notification: { title: String(title).slice(0, 80), body: String(body || "").slice(0, 180) }, data: Object.fromEntries(Object.entries(data || {}).map(([k, v]) => [k, String(v)])),
            android: { priority: "HIGH", ttl: call ? "45s" : "86400s", notification: { channel_id: CH, sound: "default", tag: data && data.tag ? String(data.tag) : undefined, default_vibrate_timings: true, visibility: "PUBLIC" } } } };
          const r = await fetch(`https://fcm.googleapis.com/v1/projects/${P}/messages:send`, { method: "POST", headers: H, body: JSON.stringify(m) });
          if (r.ok) n++; else if (r.status === 404 || r.status === 400) { const t = await r.text(); if (/UNREGISTERED|registration-token|INVALID_ARGUMENT/.test(t) && x.del) await x.del(); }
        }
        return n;
      };
      const shop = async (T, who, skip) => (await list(`tenants/${T}/push`)).map((doc) => { const o = obj(doc); return { t: o.t, w: o.w, l: o.l || "", rv: !!o.rv, del: () => fetch("https://firestore.googleapis.com/v1/" + doc.name, { method: "DELETE", headers: H }) }; }).filter((x) => x.t && (!skip || x.w !== skip) && (!who || who.indexOf(x.w) >= 0));
      const buyer = async (uid) => { const b = await get(`buyers/${uid}`); const o = b ? obj(b) : {}, R = o.pushR || []; return (o.push || []).map((t) => ({ t, l: o.pushL || "", rv: R.indexOf(t) >= 0 })); };
      const admins = async () => { const c = await get("config/private"); const o = c ? obj(c) : {}, m = o.pushTok || {}, R = Object.values(o.pushR || {}); return Object.keys(m).map((k) => [m[k], (o.pushL || {})[k] || ""]).map(([t, l]) => ({ t, l, rv: R.indexOf(t) >= 0 })); };
      /* what the phone writes when the person replies in the notification ({text}, {id}, {me.fn}… are filled in on the phone) */
      const mcRp = (pub, b, from) => ({ mk: from === "s" ? "t" : "b", pe: "mchat", pp: `market/${pub}/chats/${b}/msgs/{id}`, w: [
        { p: `market/${pub}/chats/${b}/msgs/{id}`, f: Object.assign({ from, who: "{me.fn}", text: "{text}", at: "{iso}" }, from === "b" ? { bname: "{me.fn}", bphone: "{me.ph}" } : {}) },
        { p: `market/${pub}/chats/${b}`, f: Object.assign({ at: "{iso}", last: "{text140}", lastFrom: from }, from === "b" ? { bname: "{me.fn}", bphone: "{me.ph}" } : {}), m: from === "b" ? ["at", "last", "lastFrom", "bname", "bphone"] : ["at", "last", "lastFrom"], inc: from === "b" ? { unreadShop: 1 } : { unreadBuyer: 1 } }] });
      const tenantOf = async (pub) => { const s = await list(`market/${pub}/staff`); return s.length ? obj(s[0]).t || "" : ""; };
      const seg = path.split("/");
      let n = 0;
      if (e === "order" && seg[0] === "market" && seg[2] === "orders") {
        const T = await tenantOf(seg[1]); if (!T) throw new Error("no shop");
        if (d.status === "new" && fresh(5 * 60000)) n = await send(await shop(T), (tr) => `🛍️ ${tr("New order")} · ${d.bname || tr("Customer")}`, `${(d.items || []).length} · ${d.cur || ""} ${Math.round(d.total || 0).toLocaleString("en")}${d.deliver ? " · 🚚" : ""}`, { k: "order", id: seg[3], tag: "o-" + seg[3] });
        else if (d.bpaid && !d.paid && +d.bpaid.at > Date.now() - 5 * 60000) n = await send(await shop(T), (tr) => `💳 ${d.bname || tr("Customer")}`, (tr) => tr("says they paid. Check your money, then tap Paid."), { k: "order", id: seg[3] });
        else if (d.status === "cancelled" && d.cancelBy === "b" && +d.upd > Date.now() - 5 * 60000) n = await send(await shop(T), (tr) => `❌ ${d.bname || tr("Customer")}`, (tr) => tr("cancelled the order"), { k: "order", id: seg[3] });
      } else if (e === "ostat" && seg[0] === "market" && seg[2] === "orders" && d.buyer && +d.upd > Date.now() - 5 * 60000) {
        const ST = { accepted: ["Your order was accepted", " ✅"], ready: d.deliver ? ["Your order is on the way", " 🚚"] : ["Your order is ready", " 🛍️"], done: ["Your order is complete. Thank you!", ""], cancelled: ["Your order was cancelled", ""] };
        if (ST[d.status] || d.paid) n = await send(await buyer(d.buyer), d.shopName || "Tanza", (tr) => d.paid && q.paid ? tr("Payment received. Thank you!") : ST[d.status] ? tr(ST[d.status][0]) + ST[d.status][1] : "", { k: "order", pub: seg[1], id: seg[3], tag: "b-" + seg[3] });
      } else if (e === "mchat" && seg[0] === "market" && seg[2] === "chats" && seg[4] === "msgs" && fresh(3 * 60000)) {
        const txt = d.text || (d.img ? "📷" : "");
        if (d.from === "b") { const T = await tenantOf(seg[1]); if (T) n = await send(await shop(T), (tr) => `💬 ${d.who || d.bname || tr("Customer")}`, txt, { k: "mchat", buyer: seg[3], tag: "mc-" + seg[3] }, false, mcRp(seg[1], seg[3], "s")); }
        else { const c = await get(`market/${seg[1]}/chats/${seg[3]}`); const sn = (c && obj(c).shopName) || d.who || "Tanza"; n = await send(await buyer(seg[3]), `💬 ${sn}`, txt, { k: "chat", pub: seg[1], tag: "bc-" + seg[1] }, false, mcRp(seg[1], seg[3], "b")); }
      } else if (seg[0] === "tenants" && seg[2] === "shops" && seg[4] === "chat" && e === "team" && fresh(3 * 60000)) {
        const who = Array.isArray(d.to) && d.to.length ? d.to.map(String) : d.c && d.c !== "all" && !/^g:/.test(String(d.c)) ? String(d.c).split("~") : null;
        n = await send(await shop(seg[1], who, d.f), (tr) => `💬 ${d.fn || tr("Team")}`, (tr) => (d.auto && d.en ? tr(d.en) : d.text) || (d.img ? "📷 " + tr("Photo") : d.stk ? "🙂" : d.file ? "📎" : "🎤"), { k: "team", c: d.c || "all", tag: "tc-" + (d.c || "all") }, false,
          { mk: "s:" + seg[3], pe: "team", pp: `tenants/${seg[1]}/shops/${seg[3]}/chat/{id}`, w: [{ p: `tenants/${seg[1]}/shops/${seg[3]}/chat/{id}`, f: Object.assign({ id: "{id}", at: "{iso}", f: "{me.f}", fn: "{me.fn}", c: d.c || "all", text: "{text}", by: "{me.by}" }, Array.isArray(d.to) ? { to: d.to.map(String) } : {}) }] });
      } else if (seg[0] === "tenants" && seg[2] === "shops" && seg[4] === "calls" && e === "call" && d.status === "ringing" && fresh(60000)) {
        n = await send(await shop(seg[1], [d.to], d.from), (tr) => `📞 ${d.fn || tr("Someone")} · Tanza`, (tr) => tr(d.video ? "is video calling you…" : "is calling you…"), { k: "call", id: seg[5], tag: "call" }, true);
      } else if (seg[0] === "tenants" && seg[2] === "shops" && seg[4] === "meets" && e === "meet" && fresh(60000)) {
        const inv = Array.isArray(d.inv) ? d.inv : d.inv && typeof d.inv === "object" ? Object.keys(d.inv) : null;
        n = await send(await shop(seg[1], inv, d.by), (tr) => `📞 ${d.bn || tr("Someone")} · Tanza`, (tr) => tr(d.v === false ? "started a group voice call. Tap to join." : "started a video meeting. Tap to join."), { k: "meet", tag: "meet" }, true);
      } else if (seg[0] === "tenants" && seg[2] === "shops" && seg[4] === "log" && e === "log" && d.who && fresh(5 * 60000)) {
        n = await send(await shop(seg[1], ["owner"]), (tr) => `🔔 ${d.wn || tr("Worker")}`, (tr) => tr(d.text || ""), { k: "log", tag: "log-" + seg[3] });
      } else if (seg[0] === "tenants" && seg[2] === "support" && e === "sup" && fresh(3 * 60000)) {
        if (d.from === "dev") n = await send(await shop(seg[1], ["owner"]), "Tanza", (tr) => d.text || tr("New message from Tanza"), { k: "support", tag: "sup" }, false,
          { mk: "t", pe: "sup", pp: `tenants/${seg[1]}/support/{id}`, w: [{ p: `tenants/${seg[1]}/support/{id}`, f: { t: "{now}", from: "shop", who: "owner", name: "{me.sn}", text: "{text}" }, ts: ["at"] },
            { p: `tenants/${seg[1]}`, f: { sup: { last: "{text140}", unread: true } }, m: ["sup.last", "sup.unread"], ts: ["sup.at"] }] });
        else { const t = await get(`tenants/${seg[1]}`); const o = t ? obj(t) : {}; n = await send(await admins(), `💬 ${o.shopName || o.name || "A business"}`, d.text || (d.kind === "pay" ? "💳 Sent a payment" : "New message"), { k: "support", T: seg[1], tag: "s-" + seg[1] }, false,
          { mk: "a", pe: "sup", pp: `tenants/${seg[1]}/support/{id}`, w: [{ p: `tenants/${seg[1]}/support/{id}`, f: { t: "{now}", from: "dev", text: "{text}" }, ts: ["at"] },
            { p: `tenants/${seg[1]}`, f: { sup: { last: "You: {text120}", unread: false } }, m: ["sup.last", "sup.unread"], ts: ["sup.at"] }] }); }
      } else if (seg[0] === "tenants" && seg[2] === "scall" && e === "scall" && d.status === "ringing" && fresh(60000)) {
        if (d.from === "dev") n = await send(await shop(seg[1], ["owner"]), "📞 Tanza", (tr) => tr("is calling you…"), { k: "scall", tag: "scall" }, true);
        else { const t = await get(`tenants/${seg[1]}`); const o = t ? obj(t) : {}; n = await send(await admins(), `📞 ${o.shopName || o.name || "A business"}`, "is calling Tanza…", { k: "scall", T: seg[1], tag: "scall" }, true); }
      }
      return new Response(JSON.stringify({ sent: n }), { headers: Object.assign({ "Content-Type": "application/json" }, cors) });
    } catch (err) { return new Response("error", { status: 500, headers: cors }); }
  }
};

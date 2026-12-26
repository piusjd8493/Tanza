/* Tanza background check. Android wakes this about every 15 minutes, even when the app is closed.
   It looks in Firestore for new orders, messages and calls since the last check, and rings the phone.
   The app gives it what it needs with the "sync" event (saved in CapacitorKV). */
function kvGet(k) { try { var r = CapacitorKV.get(k); return r && r.value != null ? r.value : ""; } catch (e) { return ""; } }
function kvSet(k, v) { try { CapacitorKV.set(k, String(v)); } catch (e) {} }

addEventListener("sync", function (resolve, reject, args) {
  try {
    if (args && args.c) kvSet("c", args.c);
    if (args && args.t) { var l = +kvGet("last") || 0; if (+args.t > l) kvSet("last", args.t); }
    resolve();
  } catch (e) { reject(e); }
});
addEventListener("off", function (resolve) { kvSet("c", ""); resolve(); });
/* what the phone needs to send a reply typed in a chat notification (read by the app's own Android code) */
addEventListener("reply", function (resolve, reject, args) { try { if (args && args.r != null) kvSet("r", args.r); resolve(); } catch (e) { reject(e); } });

function val(f) {
  if (!f) return null;
  if ("stringValue" in f) return f.stringValue;
  if ("integerValue" in f) return +f.integerValue;
  if ("doubleValue" in f) return f.doubleValue;
  if ("booleanValue" in f) return f.booleanValue;
  if ("timestampValue" in f) return Date.parse(f.timestampValue);
  if ("nullValue" in f) return null;
  if ("mapValue" in f) { var o = {}, m = f.mapValue.fields || {}; Object.keys(m).forEach(function (k) { o[k] = val(m[k]); }); return o; }
  if ("arrayValue" in f) return (f.arrayValue.values || []).map(val);
  return null;
}
function vnum(v) { var m = /(\d+)\.(\d+)\.(\d+)/.exec(String(v || "")); return m ? (+m[1]) * 1e6 + (+m[2]) * 1e3 + (+m[3]) : 0; }
function obj(doc) { var o = {}, m = (doc && doc.fields) || {}; Object.keys(m).forEach(function (k) { o[k] = val(m[k]); }); return o; }

addEventListener("check", async function (resolve, reject) {
  try {
    var raw = kvGet("c"); if (!raw) return resolve();
    var C = JSON.parse(raw), L = C.L || {}, since = +kvGet("last") || (Date.now() - 20 * 60000), now = Date.now();
    if (now - since > 2 * 86400000) since = now - 2 * 86400000;
    var tr = function (k, d) { return L[k] || d; };
    /* activity is saved in English: show it in this phone's language */
    var say = function (t) { return String(t || "").split("\n").map(function (l) { var m = /^([^A-Za-z0-9{("']+ )([\s\S]+)$/.exec(l); return m ? m[1] + say1(m[2]) : say1(l); }).join("\n"); };
    var say1 = function (t) {
      var m, i, again = function (sep) { return t.split(sep).map(say1).join(sep); };
      for (i = 0; i < (C.X || []).length; i++) { try { m = new RegExp(C.X[i][0]).exec(t); } catch (e) { m = null; } if (m) return C.X[i][1].replace(/\$(\$|\d)/g, function (x, n) { return n === "$" ? "$" : say1(m[+n] || ""); }); }
      if (t.indexOf(" · ") >= 0) return again(" · ");
      if ((m = /^([\s\S]+) \(([^()]+)\)$/.exec(t))) return say1(m[1]) + " (" + say1(m[2]) + ")";
      if ((m = /^([^:]{2,50}): ([\s\S]+)$/.exec(t)) && say1(m[1]) !== m[1]) return say1(m[1]) + ": " + say1(m[2]);
      if (/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat),/.test(t)) return again(", ");
      if (/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat) (.+)$/.test(t)) return again(" ");
      return t; };
    /* reminders the app planned (pay day, clock out): shown at their time, once, even with no internet */
    try { var rl = +kvGet("remLast") || since, rout = [];
      (C.rem || []).forEach(function (x) { if (x && +x.at > rl && +x.at <= now) rout.push({ t: String(x.t || "Tanza").slice(0, 80), b: String(x.b || "").slice(0, 180) }); });
      kvSet("remLast", now);
      if (rout.length) CapacitorNotifications.schedule(rout.slice(0, 4).map(function (n, k) { return { id: (now % 100000) * 10 + 5 + k, title: n.t, body: n.b, channelId: "tanza-sound", smallIcon: "ic_stat_tanza", autoCancel: true }; }));
    } catch (e) {}
    /* fresh sign-in token from the saved refresh token */
    var tk = await fetch("https://securetoken.googleapis.com/v1/token?key=" + C.k, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(C.rt) });
    if (!tk.ok) return resolve();
    var tj = await tk.json(); if (tj.refresh_token && tj.refresh_token !== C.rt) { C.rt = tj.refresh_token; kvSet("c", JSON.stringify(C)); }
    var H = { "Authorization": "Bearer " + tj.id_token, "Content-Type": "application/json" };
    var BASE = "https://firestore.googleapis.com/v1/projects/" + C.p + "/databases/(default)/documents/";
    async function query(parent, coll, field, op, value, limit) {
      var w = {}; w[typeof value === "number" ? "integerValue" : value instanceof Date ? "timestampValue" : "stringValue"] = value instanceof Date ? value.toISOString() : value;
      var r = await fetch(BASE + parent + ":runQuery", { method: "POST", headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: field }, op: op, value: w } }, limit: limit || 20 } }) });
      if (!r.ok) return [];
      var j = await r.json(); return (j || []).filter(function (x) { return x.document; }).map(function (x) { var o = obj(x.document); o._id = x.document.name.split("/").pop(); return o; });
    }
    async function get(path) { var r = await fetch(BASE + path, { headers: H }); if (!r.ok) return null; return obj(await r.json()); }
    var out = [], iso = new Date(since).toISOString();
    function add(t, b) { out.push({ t: String(t || "Tanza").slice(0, 80), b: String(b || "").slice(0, 180) }); }

    if (C.adm) {
      /* developer admin: every day, the businesses whose time ends within 5 days */
      try { var day = new Date(now).toISOString().slice(0, 10), told = {}; try { told = JSON.parse(kvGet("admSub") || "{}") || {}; } catch (e) {}
        if (told.d !== day && new Date(now).getHours() >= 8) {
          var lr = await fetch(BASE + "licenses?pageSize=300", { headers: H }), lj = lr.ok ? await lr.json() : {}, soon = [];
          (lj.documents || []).forEach(function (d) { var o = obj(d), id = d.name.split("/").pop(), u = +o.until || 0; if (o.gone || !u) return; var left = Math.ceil((u - now) / 86400000); if (left >= 0 && left <= 5) soon.push({ n: (C.nm && C.nm[id]) || id, l: left }); });
          soon.sort(function (a, b) { return a.l - b.l; });
          if (soon.length) add("⏳ " + tr("subT", "Subscriptions ending soon"), soon.slice(0, 6).map(function (x) { return x.n + " · " + (x.l === 0 ? tr("today", "ends today") : x.l + " " + tr("days", "days")); }).join(", ") + (soon.length > 6 ? " +" + (soon.length - 6) : ""));
          kvSet("admSub", JSON.stringify({ d: day }));
        }
      } catch (e) {}
    } else if (C.buyer) {
      /* buyer: answers from businesses and order news */
      for (var i = 0; i < (C.bo && C.bo.o || []).length; i++) {
        var x = C.bo.o[i], o = await get("market/" + x.p + "/orders/" + x.o);
        if (o && +o.upd > since) add(o.shopName || "Tanza", tr("st_" + o.status, tr("Your order was updated", "Your order was updated")));
      }
      for (var j = 0; j < (C.bo && C.bo.s || []).length; j++) {
        var pub = C.bo.s[j], c = await get("market/" + pub + "/chats/" + C.buyer);
        if (c && c.lastFrom === "s" && c.at > iso && c.unreadBuyer !== 0) add((c.shopName || "Tanza"), c.last || tr("New message", "New message"));
      }
    } else if (C.T) {
      /* what this person already read in the app (kept with the account): never ring for it again, even after an update */
      var S = {}; if (C.sid) { try { S = (await get("tenants/" + C.T + "/shops/" + C.sid + "/chatSeen/" + (C.who || "owner"))) || {}; } catch (e) { S = {}; } }
      var SR = S.r || {}, sOrd = +S.ord || 0, sBell = +S.bell || 0;
      /* planned workers who have not started duty 30 minutes after work starts: tell the owner once for each worker and day */
      try {
        var nsOld = {}, nsTold = {}; try { nsOld = JSON.parse(kvGet("nsTold") || "{}") || {}; } catch (e) {}
        Object.keys(nsOld).forEach(function (k) { if (now - nsOld[k] < 3 * 86400000) nsTold[k] = nsOld[k]; });
        for (var q = 0; q < (C.ns || []).length; q++) {
          var ns = C.ns[q]; if (now < ns.at || now >= ns.end) continue;
          var miss = (ns.w || []).filter(function (p) { return !nsTold[ns.sid + "|" + ns.d + "|" + p.i]; }); if (!miss.length) continue;
          /* no document means nobody has worked this month yet; any other error means we don't know, so try again next time */
          var sr = await fetch(BASE + "tenants/" + C.T + "/shops/" + ns.sid + "/shifts/" + ns.d.slice(0, 7), { headers: H }); if (!sr.ok && sr.status !== 404) continue;
          var rows = sr.ok ? obj(await sr.json()).r || {} : {}, came = {};
          Object.keys(rows).forEach(function (k) { var s = rows[k]; if (s && s.in && (!s.out || Date.parse(s.in) >= ns.d0)) came[s.sid] = 1; });
          miss = miss.filter(function (p) { return !came[p.i]; }); if (!miss.length) continue;
          miss.forEach(function (p) { nsTold[ns.sid + "|" + ns.d + "|" + p.i] = now; });
          add((C.nsT || "Not come to duty") + (ns.shop ? " · " + ns.shop : ""), String(C.nsB || "{0}. Work started at {1}.").split("{0}").join(miss.map(function (p) { return p.n; }).join(", ")).split("{1}").join(ns.fs));
        }
        kvSet("nsTold", JSON.stringify(nsTold));
      } catch (e) {}
      /* a worker who did not clock out: 1 hour after closing the duty is ended here, even when Tanza is closed. The app sends each day's closing time */
      try {
        var DOC = "projects/" + C.p + "/databases/(default)/documents/";
        for (var g = 0; g < (C.ao || []).length; g++) {
          var ao = C.ao[g], days = ao.days || [], day0 = days.filter(function (d) { return now >= d.d0 && now < d.d1; })[0]; if (!day0) continue;
          var months = {}; days.forEach(function (d) { if (d.d0 <= now) months[d.k.slice(0, 7)] = 1; });
          for (var mk in months) {
            var sp = "tenants/" + C.T + "/shops/" + ao.sid + "/shifts/" + mk, ar = await fetch(BASE + sp, { headers: H }); if (!ar.ok) continue;
            var ad = await ar.json(), ro = obj(ad).r || {}, put = {}, lg0 = {}, mask = [], lmask = ["d"];
            Object.keys(ro).forEach(function (k) {
              var s = ro[k]; if (!s || !s.in || s.out || s.keep || !(ao.n || {})[s.sid]) return;
              var at = Date.parse(s.in), w = days.filter(function (d) { return d.t && at >= d.f && at < d.t; })[0] || days.filter(function (d) { return d.t && at >= d.d0 && at < d.d1 && at < d.t; })[0];
              if (!w || !w.a || now < w.a) return;
              var nm = ao.n[s.sid], id = "auto-" + k, e = { id: id, at: new Date(now).toISOString(), by: "bg", sid: ao.sid, text: nm + " did not clock out. Tanza ended the duty at " + w.as + ".", who: s.sid, wn: nm, t: "duty" }, f = {};
              Object.keys(e).forEach(function (x) { f[x] = { stringValue: String(e[x]) }; });
              put[k] = { mapValue: { fields: { out: { stringValue: new Date(w.a).toISOString() }, auto: { integerValue: "1" } } } }; lg0[id] = { mapValue: { fields: f } };
              mask.push("r.`" + k + "`.out", "r.`" + k + "`.auto"); lmask.push("r.`" + id + "`");
            });
            if (!mask.length) continue;
            /* only if nobody changed the duty times since they were read: a real clock-out always wins */
            await fetch(BASE.slice(0, -1) + ":commit", { method: "POST", headers: H, body: JSON.stringify({ writes: [
              { update: { name: DOC + sp, fields: { r: { mapValue: { fields: put } } } }, updateMask: { fieldPaths: mask }, currentDocument: { updateTime: ad.updateTime } },
              { update: { name: DOC + "tenants/" + C.T + "/shops/" + ao.sid + "/log/" + day0.k, fields: { d: { stringValue: day0.k }, r: { mapValue: { fields: lg0 } } } }, updateMask: { fieldPaths: lmask } }] }) });
          }
          /* tell the owner and managers, also when the worker's phone ended it in the background (the worker has the phone's own alarm) */
          if (!ao.own) {
            var al = (await get("tenants/" + C.T + "/shops/" + ao.sid + "/log/" + day0.k) || {}).r || {};
            Object.keys(al).forEach(function (k) { var e = al[k], m = e && e.by === "bg" && e.at > iso && e.who !== C.who && /at (\d\d:\d\d)\.$/.exec(e.text || ""); if (m && !(sBell && Date.parse(e.at) <= sBell)) add(C.aoT || "Duty ended by itself", String(C.aoB || "{0} did not clock out. Duty ended at {1}.").split("{0}").join(e.wn).split("{1}").join(m[1])); });
          }
        }
      } catch (e) {}
      if (C.pub) {
        var ords = await query("market/" + C.pub, "orders", "upd", "GREATER_THAN", since, 20);
        ords.forEach(function (o) {
          if (sOrd && +o.upd <= sOrd) return;
          if (o.status === "new" && Date.parse(o.at) > since) add("🛍️ " + tr("New order", "New order") + " · " + (o.bname || ""), (o.items || []).length + " · " + (o.cur || "") + " " + Math.round(o.total || 0));
          else if (o.bpaid && +o.bpaid.at > since && !o.paid) add("💳 " + (o.bname || ""), tr("Customer says they paid", "Customer says they paid"));
          else if (o.status === "cancelled" && o.cancelBy === "b") add("❌ " + (o.bname || ""), tr("The customer cancelled.", "The customer cancelled."));
        });
        var chats = await query("market/" + C.pub, "chats", "at", "GREATER_THAN", iso, 20);
        chats.forEach(function (c) { if (c.lastFrom === "b" && c.unreadShop !== 0) add("💬 " + (c.bname || tr("Customer", "Customer")), c.last || ""); });
      }
      if (C.sid) {
        var team = await query("tenants/" + C.T + "/shops/" + C.sid, "chat", "at", "GREATER_THAN", iso, 30);
        team.forEach(function (m) { if (m.f === C.who) return; if (SR[m.c || "all"] && String(SR[m.c || "all"]) >= String(m.at)) return; if (m.c && m.c !== "all" && String(m.c).split("~").indexOf(C.who) < 0) return; add("💬 " + (m.fn || ""), (m.auto && m.en ? say(m.en) : m.text) || (m.img ? "📷" : m.stk ? "🙂" : "")); });
        var calls = await query("tenants/" + C.T + "/shops/" + C.sid, "calls", "at", "GREATER_THAN", iso, 10);
        calls.forEach(function (c) { if (c.to === C.who && c.from !== C.who) add("📞 " + (c.fn || ""), tr("Missed call", "Missed call")); });
        if (C.who === "owner") {
          var d = new Date(), day = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
          var lg = await get("tenants/" + C.T + "/shops/" + C.sid + "/log/" + day);
          if (lg) { var ev = Object.keys(lg).map(function (k) { return lg[k]; }).filter(function (e) { return e && e.who && e.at > iso && !(sBell && Date.parse(e.at) <= sBell); }); if (ev.length) { var e = ev[ev.length - 1]; add("🔔 " + (e.wn || ""), say(e.text) + (ev.length > 1 ? " (+" + (ev.length - 1) + ")" : "")); } }
        }
      }
      if (C.who === "owner") {
        var sup = await query("tenants/" + C.T, "support", "at", "GREATER_THAN", new Date(since), 10), tdoc = null;
        if (sup.length) { try { tdoc = await get("tenants/" + C.T); } catch (e) {} }
        var supSeen = +((tdoc || {}).supSeen) || 0;
        sup.forEach(function (m) { var ma = typeof m.at === "number" ? m.at : Date.parse(m.at) || 0; if (supSeen && ma && ma <= supSeen) return; if (m.from === "dev") add("Tanza", m.text || tr("New message from Tanza", "New message from Tanza")); });
      }
    }
    /* a new Tanza version from Admin: tell once, even when the app is closed */
    try { var mine = vnum(C.ver); if (mine) { var up = await get("config/update"), web = null;
      /* every build puts its version on the website by itself; Admin can stop the notice for versions made before that moment */
      try { var wr = await fetch("https://piusjd8493.github.io/Tanza/version.json"); if (wr.ok) web = await wr.json(); } catch (e) {}
      if (web && up && up.stopped && +web.at <= +up.at) web = null;
      var auto = !!(web && vnum(web.ver) > mine && !(up && vnum(up.ver) >= vnum(web.ver))); if (auto) up = { ver: web.ver };
      if (up && vnum(up.ver) > mine) {
      /* once a day for 3 days for the shop owner, once for others; the app and this check share the record */
      var dd = new Date(now), today = dd.getFullYear() + "-" + ("0" + (dd.getMonth() + 1)).slice(-2) + "-" + ("0" + dd.getDate()).slice(-2), V = String(up.ver);
      var pa = String(C.ur || "").split("|"), pb = String(kvGet("updRem") || "").split("|"), st = { v: V, f: today, l: "", n: 0 };
      [pa, pb].forEach(function (p) { if (p[0] === V){ if (p[1] && p[1] < st.f) st.f = p[1]; if ((p[2] || "") > st.l) st.l = p[2]; if ((+p[3] || 0) > st.n) st.n = +p[3]; } });
      if (!C.ur && String(C.ut || "") === V && !st.n) { st.n = 1; st.l = today; }
      var age = Math.round((new Date(today + "T00:00:00") - new Date(st.f + "T00:00:00")) / 864e5), owner = !C.buyer && (C.who || "owner") === "owner";
      var due = st.l !== today && st.n < (owner ? 3 : 1) && age < 3;
      /* tell only when the phone file is ready to download */
      if (due && auto) { try { var rr = await fetch("https://api.github.com/repos/piusjd8493/Tanza/releases/latest"), rj = rr.ok ? await rr.json() : null; due = rj ? vnum(rj.tag_name) >= vnum(web.ver) : now - web.at > 45 * 60000; } catch (e) { due = false; } }
      if (due) { st.l = today; st.n++; add("🎉 Tanza " + up.ver, tr("upd", "A new version is ready. Open your profile to update.")); }
      kvSet("updRem", [st.v, st.f, st.l, st.n].join("|")); } } } catch (e) {}
    kvSet("last", now);
    if (out.length) {
      var list = out.length > 4 ? out.slice(-3).concat([{ t: "Tanza", b: "+" + (out.length - 3) + " " + tr("more", "more") }]) : out;
      CapacitorNotifications.schedule(list.map(function (n, k) { return { id: (now % 100000) * 10 + k + 1, title: n.t, body: n.b, channelId: "tanza-sound", smallIcon: "ic_stat_tanza", autoCancel: true }; }));
    }
    resolve();
  } catch (err) { console.error("Tanza check: " + err); resolve(); }
});

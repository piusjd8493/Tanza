
/* tap a picture to see it big and zoom in, like WhatsApp: pinch, mouse wheel or double-tap to zoom, drag to move, ✕ or Back to close */
(function () {
  if (window.__tzZoomOn) return; window.__tzZoomOn = 1;
  var SEL = ".avatar.pic, .tzm-av, .sp-sup-who, .tz-av, [data-zoom], .tzm-gal img, .tzm-hero img, .tzm-pbig img, .thumb img, .pcell img, .ord-pic, .tzm-lpic, .d2-th img, .ph-img, .tzm-meav";
  function open(src) {
    if (window.TzZoomPage) TzZoomPage.reset(); /* the picture has its own zoom */
    var ov = document.createElement("div"); ov.className = "tz-lb";
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.94);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none";
    ov.innerHTML = '<img src="' + src.replace(/"/g, "&quot;") + '" alt="" draggable="false" style="position:absolute;left:50%;top:50%;max-width:96vw;max-height:88vh;object-fit:contain;transform:translate(-50%,-50%);transform-origin:center;transition:transform .15s;border-radius:6px;will-change:transform">' +
      '<button type="button" data-zx aria-label="Close" style="position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:12px;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:22px;width:44px;height:44px;border-radius:50%;cursor:pointer">✕</button>' +
      '<div style="position:absolute;bottom:calc(14px + env(safe-area-inset-bottom,0px));left:0;right:0;display:flex;justify-content:center;gap:10px"><button type="button" data-zz="-" style="border:0;background:rgba(255,255,255,.18);color:#fff;font-size:22px;width:48px;height:44px;border-radius:22px;cursor:pointer">−</button><button type="button" data-zz="0" style="border:0;background:rgba(255,255,255,.18);color:#fff;font-size:15px;padding:0 16px;height:44px;border-radius:22px;cursor:pointer">1:1</button><button type="button" data-zz="+" style="border:0;background:rgba(255,255,255,.18);color:#fff;font-size:22px;width:48px;height:44px;border-radius:22px;cursor:pointer">+</button></div>';
    var pic = ov.querySelector("img"), fit = function () { var w = pic.naturalWidth, h = pic.naturalHeight; if (!w || !h) return; var k = Math.min(innerWidth * .96 / w, innerHeight * .8 / h); if (k > 1) { k = Math.min(k, 4); pic.style.width = Math.round(w * k) + "px"; } }; /* small pictures fill the screen too */
    pic.onload = fit; if (pic.complete) fit();
    var im = pic, s = 1, x = 0, y = 0, pts = {}, start = null, moved = false, lastTap = 0;
    function apply(anim) { im.style.transition = anim ? "transform .15s" : "none"; im.style.transform = "translate(calc(-50% + " + x + "px), calc(-50% + " + y + "px)) scale(" + s + ")"; }
    function zoomTo(ns, cx, cy) { ns = Math.max(1, Math.min(6, ns)); if (cx != null) { var r = ov.getBoundingClientRect(), ox = cx - r.width / 2 - x, oy = cy - r.height / 2 - y; x -= ox * (ns / s - 1); y -= oy * (ns / s - 1); } s = ns; if (s === 1) { x = 0; y = 0; } apply(true); }
    function close() { if (!ov.isConnected) return; ov.remove(); window.removeEventListener("popstate", onPop); if (pushed) { pushed = false; try { history.back(); } catch (e) {} } }
    function onPop() { pushed = false; close(); }
    var pushed = false; try { history.pushState({ tzlb: 1 }, ""); pushed = true; window.addEventListener("popstate", onPop); } catch (e) {}
    ov.addEventListener("wheel", function (e) { e.preventDefault(); var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; if (!e.ctrlKey && s > 1 && Math.abs(e.deltaX) + Math.abs(dy) < 40 && !Number.isInteger(dy)) { x -= e.deltaX; y -= dy; apply(false); return; } zoomTo(s * Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.0025)), e.clientX, e.clientY); }, { passive: false });
    ov.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; ov.setPointerCapture && ov.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY }; var k = Object.keys(pts); moved = false;
      if (k.length === 2) { var a = pts[k[0]], b = pts[k[1]]; start = { d: Math.hypot(a.x - b.x, a.y - b.y), s: s, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; } else start = { px: e.clientX, py: e.clientY, x: x, y: y }; });
    ov.addEventListener("pointermove", function (e) { if (!pts[e.pointerId] || !start) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY }; var k = Object.keys(pts);
      if (k.length === 2 && start.d) { var a = pts[k[0]], b = pts[k[1]], d = Math.hypot(a.x - b.x, a.y - b.y); var ns = Math.max(1, Math.min(6, start.s * d / start.d)); s = ns; if (s === 1) { x = 0; y = 0; } apply(false); moved = true; }
      else if (k.length === 1 && start.px != null) { var dx = e.clientX - start.px, dy = e.clientY - start.py; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true; if (s > 1) { x = start.x + dx; y = start.y + dy; apply(false); } } });
    function up(e) { delete pts[e.pointerId]; var k = Object.keys(pts); if (k.length === 1) { var p = pts[k[0]]; start = { px: p.x, py: p.y, x: x, y: y }; } else if (!k.length) start = null; }
    ov.addEventListener("pointerup", function (e) { var wasMove = moved; up(e); if (wasMove || e.target.closest("button")) return; var now = Date.now();
      if (now - lastTap < 300) { lastTap = 0; clearTimeout(ov._t); zoomTo(s > 1 ? 1 : 2.5, e.clientX, e.clientY); return; }
      lastTap = now; var onImg = e.target === im; clearTimeout(ov._t); ov._t = setTimeout(function () { if (!onImg && s === 1) close(); }, 300); });
    ov.addEventListener("pointercancel", up);
    ov.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; e.stopPropagation(); if (b.hasAttribute("data-zx")) return close(); var z = b.getAttribute("data-zz"); if (z === "+") zoomTo(s * 1.5); else if (z === "-") zoomTo(s / 1.5); else zoomTo(1); });
    document.addEventListener("keydown", function kd(e) { if (!ov.isConnected) { document.removeEventListener("keydown", kd); return; } if (e.key === "Escape") close(); if (e.key === "+" || e.key === "=") zoomTo(s * 1.5); if (e.key === "-") zoomTo(s / 1.5); });
    document.body.appendChild(ov);
  }
  window.tzZoom = open;
  document.addEventListener("click", function (ev) {
    var t = ev.target; if (!t.closest || t.closest(".tz-lb")) return;
    var w = t.closest(SEL); if (!w) return;
    var b = w.closest("button, a"); var face = w.matches(".avatar.pic, .tzm-av, .tz-av") && !w.closest(".me-btn, .call-ov, .meet-ov"); /* a face in a list opens big too, like WhatsApp; the rest of the row still opens the row */
    if (b && !face && !w.hasAttribute("data-zoom") && b !== w && !b.hasAttribute("data-zoom")) return;
    var im = w.tagName === "IMG" ? w : w.querySelector("img"); if (!im || !im.src || /^data:,?$/.test(im.src) || im.classList.contains("none") || im.classList.contains("broken")) return;
    ev.preventDefault(); ev.stopPropagation(); open(im.currentSrc || im.src);
  }, true);
})();
/* Reply to one message, like WhatsApp: swipe a message to the right (or long-press / right-click, or the ↩ button on a computer). */
(function () {
  if (window.TzReply) return;
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function short(t) { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > 90 ? t.slice(0, 90) + "…" : t; }
  var CSS = ".tzr-q{display:block;border-left:3px solid #F26A0F;background:rgba(20,48,127,.07);border-radius:8px;padding:4px 8px;margin:0 0 5px;font-size:12.5px;line-height:1.3;cursor:pointer;text-align:start;overflow:hidden;white-space:normal}.me .tzr-q,.me>.chat-b .tzr-q{background:rgba(255,255,255,.2)}.tzr-q b{display:block;font-size:12px;color:#F26A0F}.me .tzr-q b{color:#FFD2B0}.tzr-q span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85}" +
    ".tzr-bar{display:flex;align-items:center;gap:8px;border-left:4px solid #F26A0F;background:#F2F5FB;color:#14203a;border-radius:10px;padding:6px 4px 6px 10px;margin:6px 10px 0;font-size:13px;box-sizing:border-box;min-width:0}.tzm-send{flex-wrap:wrap}.tzm-send .tzr-bar{flex:1 0 100%;margin:0 0 4px}.tzr-bar div{flex:1;min-width:0}.tzr-bar b{display:block;color:#F26A0F;font-size:12.5px}.tzr-bar span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tzr-bar button{border:0;background:none;font-size:18px;cursor:pointer;color:#4a5670;padding:4px 10px;flex:none}" +
    "[data-rid]{touch-action:pan-y pinch-zoom;position:relative;transition:transform .18s}[data-rid].tzr-drag{transition:none}[data-rid].tzr-drag:before{content:'↩';position:absolute;left:-30px;top:50%;margin-top:-12px;width:24px;height:24px;border-radius:50%;background:#EEF2FB;color:#14307F;display:flex;align-items:center;justify-content:center;font-size:14px}" +
    ".tzr-btn{display:none;position:absolute;top:-8px;right:-8px;border:0;border-radius:50%;width:26px;height:26px;background:#fff;color:#14307F;box-shadow:0 1px 4px rgba(0,0,0,.25);cursor:pointer;font-size:14px;line-height:26px;padding:0;z-index:2}@media (hover:hover){[data-rid]:hover>.tzr-btn{display:block}}" +
    ".tzr-flash{animation:tzrf 1.4s}@keyframes tzrf{0%,60%{box-shadow:0 0 0 4px rgba(242,106,15,.55)}100%{box-shadow:0 0 0 0 transparent}}";
  function css() { if (document.getElementById("tzr-css")) return; var s = document.createElement("style"); s.id = "tzr-css"; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  var H = {}, S = null, noClick = 0;
  function rootOf(el) { var r = el && el.closest && el.closest("[data-tzr]"); return r && H[r.getAttribute("data-tzr")] ? r : null; }
  function fire(el) {
    var r = rootOf(el); if (!r) return;
    var rp = { id: el.getAttribute("data-rid"), w: el.getAttribute("data-rw") || "", t: el.getAttribute("data-rt") || "" };
    try { if (navigator.vibrate) navigator.vibrate(15); } catch (x) {}
    H[r.getAttribute("data-tzr")].pick(rp, el);
  }
  function jump(q) {
    var r = q.closest("[data-tzr]"), id = q.getAttribute("data-tzrq"); if (!r || !id) return;
    var t = r.querySelector('[data-rid="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (!t) return;
    try { t.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (x) { t.scrollIntoView(); }
    t.classList.remove("tzr-flash"); void t.offsetWidth; t.classList.add("tzr-flash"); setTimeout(function () { t.classList.remove("tzr-flash"); }, 1500);
  }
  function listen() {
    document.addEventListener("pointerdown", function (ev) {
      if (ev.button > 0) return; if (!ev.isPrimary || document.documentElement.classList.contains("tz-zoomed")) { S = null; return; } var el = ev.target.closest && ev.target.closest("[data-rid]");
      if (!el || !rootOf(el) || ev.target.closest("audio,video,input,textarea,select,.tzr-btn")) { S = null; return; }
      S = { el: el, x: ev.clientX, y: ev.clientY, dx: 0, on: false, id: ev.pointerId };
    }, true);
    document.addEventListener("pointermove", function (ev) {
      if (!S || ev.pointerId !== S.id) return;
      var dx = ev.clientX - S.x, dy = ev.clientY - S.y;
      if (!S.on) {
        if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { S = null; return; }
        if (dx > 12 && dx > Math.abs(dy) * 1.4) { S.on = true; S.el.classList.add("tzr-drag"); try { window.getSelection().removeAllRanges(); } catch (x) {} } else return;
      }
      S.dx = Math.max(0, Math.min(80, dx)); S.el.style.transform = "translateX(" + S.dx + "px)";
    }, true);
    function end() {
      if (!S) return; var s = S; S = null; if (!s.on) return;
      s.el.classList.remove("tzr-drag"); s.el.style.transform = ""; noClick = Date.now();
      if (s.dx >= 50) fire(s.el);
    }
    document.addEventListener("pointerup", end, true); document.addEventListener("pointercancel", end, true);
    document.addEventListener("click", function (ev) {
      var t = ev.target; if (!t.closest) return;
      if (Date.now() - noClick < 350 && t.closest("[data-rid]")) { ev.preventDefault(); ev.stopPropagation(); return; }
      var b = t.closest(".tzr-btn"); if (b && rootOf(b)) { ev.preventDefault(); ev.stopPropagation(); fire(b.closest("[data-rid]")); return; }
      var q = t.closest("[data-tzrq]"); if (q && rootOf(q)) { ev.preventDefault(); ev.stopPropagation(); jump(q); return; }
      var x = t.closest("[data-tzrx]"); if (x) { var r = rootOf(x); ev.preventDefault(); ev.stopPropagation(); var bar = x.closest(".tzr-bar"); if (bar) bar.remove(); if (r) H[r.getAttribute("data-tzr")].cancel(); }
    }, true);
    document.addEventListener("contextmenu", function (ev) {
      var el = ev.target.closest && ev.target.closest("[data-rid]"); if (!el || !rootOf(el) || ev.target.closest("img,a,audio,video")) return;
      ev.preventDefault(); fire(el);
    }, true);
  }
  var started = false;
  window.TzReply = {
    /* name: the data-tzr value on the chat's outer box. pick(rp) runs when a message is chosen; cancel() when the ✕ is tapped. */
    on: function (name, pick, cancel) { css(); H[name] = { pick: pick, cancel: cancel || function () {} }; if (!started) { started = true; listen(); } },
    attrs: function (id, who, text) { return id ? ' data-rid="' + e(id) + '" data-rw="' + e(who) + '" data-rt="' + e(short(text)) + '"' : ""; },
    btn: function (label) { return '<button type="button" class="tzr-btn" aria-label="' + e(label || "Reply") + '" title="' + e(label || "Reply") + '">↩</button>'; },
    quote: function (rp) { return rp && rp.id ? '<div class="tzr-q" data-tzrq="' + e(rp.id) + '"><b>' + e(rp.w) + '</b><span>' + e(rp.t) + '</span></div>' : ""; },
    bar: function (rp, cancelLabel) { return rp && rp.id ? '<div class="tzr-bar"><div><b>↩ ' + e(rp.w) + '</b><span>' + e(rp.t) + '</span></div><button type="button" data-tzrx aria-label="' + e(cancelLabel || "Cancel") + '">✕</button></div>' : ""; },
    /* put the "replying to" bar right before el (the box you type in) */
    show: function (el, rp, cancelLabel) { if (!el || !el.parentNode) return; var r = el.closest("[data-tzr]") || el.parentNode; r.querySelectorAll(".tzr-bar").forEach(function (b) { b.remove(); }); if (!rp) return; var d = document.createElement("div"); d.innerHTML = this.bar(rp, cancelLabel); el.parentNode.insertBefore(d.firstChild, el); },
    clean: function (rp) { return rp && rp.id ? { id: String(rp.id).slice(0, 80), w: String(rp.w || "").slice(0, 60), t: String(rp.t || "").slice(0, 100) } : null; }
  };
})();

/*
  ShopPro online bridge.

  ShopPro was first built to run inside Claude, where it asks for its storage
  with window.claude.use("db"), use("user") and use("assets").
  This file gives the app the same calls, backed by Firebase:
    - Cloud Firestore keeps the shop data, shared live by every phone and computer of the shop.
    - Firestore's offline cache keeps working without internet and sends changes when the connection returns.
    - Anonymous sign-in gives each device an id. The shop's own usernames and passwords stay inside the app.

  Every shop (business) has its own "shop code". All its data lives under tenants/<code>/ in Firestore.
  The owner creates the shop on the first open and shares the code (or the join link) with workers.
*/
(function () {
  "use strict";
  var CFG = window.SHOPPRO_FIREBASE || {};
  var K_TENANT = "sp-tenant", K_ROLE = "sp-role";
  var ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function cleanCode(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  function prettyCode(c) { return c.replace(/(.{4})(?=.)/g, "$1-"); }
  function segCode(c) { return '<div class="sp-code sp-cseg">' + String(c).replace(/(.{4})(?=.)/g, "$1\n").split("\n").map(function (g) { return "<b>" + g + "</b>"; }).join("<i>-</i>") + "</div>"; }
  function newCode() {
    var a = new Uint32Array(12), s = "";
    crypto.getRandomValues(a);
    for (var i = 0; i < a.length; i++) s += ALPHABET[a[i] % ALPHABET.length];
    return s;
  }
  function newId() {
    var a = new Uint8Array(12), s = "";
    crypto.getRandomValues(a);
    for (var i = 0; i < a.length; i++) s += ("0" + a[i].toString(16)).slice(-2);
    return "a" + s;
  }

  /* Not set up yet: leave window.claude alone, so the app saves on this device only. */
  if (!CFG.apiKey || !CFG.projectId || typeof firebase === "undefined") {
    console.info("ShopPro: Firebase is not set up, saving on this device only.");
    return;
  }

  firebase.initializeApp(CFG);
  var auth = firebase.auth();
  var fs = firebase.firestore();
  if (CFG.emulatorHost) { auth.useEmulator("http://" + CFG.emulatorHost + ":9099"); fs.useEmulator(CFG.emulatorHost, 8081); }
  try { fs.settings({ ignoreUndefinedProperties: true, experimentalAutoDetectLongPolling: true, merge: true }); } catch (e) {}
  var persistReady = fs.enablePersistence({ synchronizeTabs: true }).catch(function () {});
  var authReady = new Promise(function (resolve) {
    var done = false;
    auth.onAuthStateChanged(function (u) {
      if (u) { if (!done) { done = true; resolve(u); } return; }
      auth.signInAnonymously().catch(function () {
        /* offline on the very first open: keep going, the cache works and sign-in retries later */
        if (!done) { done = true; resolve(null); }
      });
    });
  });

  window.__spFB = { fs: fs, auth: auth, authReady: authReady, firebase: firebase, tenant: function () { return T; }, write: function (p) { return write(p); }, newId: newId };
  /* ---------- error codes: Firebase -> the codes the app expects ---------- */
  function mapErr(e) {
    var c = (e && e.code) || "unknown";
    var m = {
      "permission-denied": "revoked",
      "unauthenticated": "unavailable",
      "resource-exhausted": "quota_exceeded",
      "not-found": "invalid_argument",
      "invalid-argument": "invalid_argument",
      "unavailable": "unavailable",
      "deadline-exceeded": "unavailable"
    };
    if (c === "permission-denied" && window.__spLicCheck) setTimeout(window.__spLicCheck, 0);
    var out = new Error((e && e.message) || c);
    out.code = m[c] || String(c).replace(/-/g, "_");
    return out;
  }

  /*
    A write is saved in the offline cache at once, but its promise waits for the server.
    Offline, that could take hours and the app would wait. So we wait a short time only:
    Firestore keeps the write and sends it when the internet returns.
  */
  function write(p) {
    var wait = navigator.onLine === false ? 300 : 4000;
    return Promise.race([
      p.catch(function (e) { throw mapErr(e); }),
      new Promise(function (r) { setTimeout(r, wait); })
    ]);
  }

  var T = null;
  function P(path) { return "tenants/" + T + "/" + String(path).replace(/^\/+/, ""); }

  function wrapDoc(ref) {
    return {
      id: ref.id,
      get: function () { return ref.get().catch(function (e) { throw mapErr(e); }); },
      set: function (body) { return write(ref.set(body)); },
      update: function (body) {
        /* The app's update merges one level deep, and a null value removes an entry.
           A merge-set does exactly that, and also works offline and on a new document. */
        var del = firebase.firestore.FieldValue.delete(), out = {};
        Object.keys(body || {}).forEach(function (k) {
          var v = body[k];
          if (v && typeof v === "object" && !Array.isArray(v)) {
            var o = {}; Object.keys(v).forEach(function (sk) { o[sk] = v[sk] === null ? del : v[sk]; }); out[k] = o;
          } else out[k] = v === null ? del : v;
        });
        if (!Object.keys(out).length) return Promise.resolve();
        return write(ref.set(out, { merge: true }));
      },
      /* only the fields that changed; numbers in inc are added to what is online */
      patch: function (f, inc, del) {
        var FV = firebase.firestore.FieldValue, o = Object.assign({}, f), add = {}, b = fs.batch(), n = Object.keys(inc || {});
        (del || []).forEach(function (k) { o[k] = FV.delete(); });
        n.forEach(function (k) { add[k] = FV.increment(inc[k]); });
        /* the numbers go in their own write: named in mergeFields, Firestore would start them again from 0 */
        var ks = Object.keys(o); if (!ks.length && !n.length) return Promise.resolve();
        if (ks.length) b.set(ref, o, { mergeFields: ks });
        if (n.length) b.set(ref, add, { merge: true });
        return write(b.commit());
      },
      delete: function () { return write(ref.delete()); },
      onSnapshot: function (cb, err) {
        return ref.onSnapshot(function (s) { cb(s); }, function (e) { if (err) err(mapErr(e)); });
      }
    };
  }
  function wrapQuery(q) {
    return {
      orderBy: function (f, dir) { return wrapQuery(q.orderBy(f, dir)); },
      limit: function (n) { return wrapQuery(q.limit(n)); },
      where: function (a, b, c) { return wrapQuery(q.where(a, b, c)); },
      get: function () { return q.get().catch(function (e) { throw mapErr(e); }); },
      onSnapshot: function (cb, err) {
        return q.onSnapshot(function (s) { cb(s); }, function (e) { if (err) err(mapErr(e)); });
      }
    };
  }
  var dbApi = {
    doc: function (path) { return wrapDoc(fs.doc(P(path))); },
    collection: function (path) { return wrapQuery(fs.collection(P(path))); }
  };

  /* ---------- user ---------- */
  var userApi = {
    id: function () { return authReady.then(function (u) { return u ? u.uid : (lsGet("sp-device") || (lsSet("sp-device", newId()), lsGet("sp-device"))); }); },
    isOwner: function () { return Promise.resolve(lsGet(K_ROLE) === "owner"); },
    can: function () { return Promise.resolve(true); },
    profiles: function () { return Promise.resolve({}); }
  };

  /* ---------- pictures: kept small and stored in Firestore (free plan, works offline) ---------- */
  var imgs = {};
  window.__spImg = function (id) { return imgs[id] || ""; };
  /* pictures are also kept on the device, so profile pictures and product photos show the moment Tanza opens */
  var imgDB = null;
  function idb() { if (imgDB) return imgDB; imgDB = new Promise(function (res) { try { var rq = indexedDB.open("tanza-img", 1); rq.onupgradeneeded = function () { rq.result.createObjectStore("i"); }; rq.onsuccess = function () { res(rq.result); }; rq.onerror = function () { res(null); }; } catch (e) { res(null); } }); return imgDB; }
  function imgCacheLoad(t) { if (!t) return; idb().then(function (db) { if (!db) return; try { var g = db.transaction("i").objectStore("i").get(t); g.onsuccess = function () { var m = g.result || {}, n = 0; Object.keys(m).forEach(function (k) { if (!imgs[k]) { imgs[k] = m[k]; n++; } }); if (n && window.__spRender) window.__spRender(); }; } catch (e) {} }); }
  var imgSaveT = 0;
  function imgCacheSave() { clearTimeout(imgSaveT); imgSaveT = setTimeout(function () { if (!T) return; idb().then(function (db) { if (!db) return; try { db.transaction("i", "readwrite").objectStore("i").put(imgs, T); } catch (e) {} }); }, 1500); }
  try { imgCacheLoad(localStorage.getItem("sp-tenant")); } catch (e) {}
  function listenImages() {
    if (!Object.keys(imgs).length) imgCacheLoad(T);
    fs.collection(P("assets")).onSnapshot(function (snap) {
      var changed = false;
      snap.docChanges().forEach(function (ch) {
        if (ch.type === "removed") { delete imgs[ch.doc.id]; changed = true; return; }
        var d = ch.doc.data(); if (d && d.d && imgs[ch.doc.id] !== d.d) { imgs[ch.doc.id] = d.d; changed = true; }
      });
      if (changed) { imgCacheSave(); if (window.__spRender) window.__spRender(); }
    }, function () {});
  }
  function blobToDataUrl(b) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
      r.readAsDataURL(b);
    });
  }
  var assetsApi = {
    upload: function (blob) {
      var t = (blob && blob.type) || "";
      if (t && !/^image\/(png|jpe?g|webp|gif)$/.test(t)) { var e0 = new Error("type"); e0.code = "unsupported_type"; return Promise.reject(e0); }
      return blobToDataUrl(blob).then(function (url) {
        if (url.length > 900000) { var e = new Error("big"); e.code = "too_large"; throw e; }
        var id = newId();
        imgs[id] = url;
        return write(fs.doc(P("assets/" + id)).set({ d: url, at: Date.now() })).then(function () { return { id: id }; });
      });
    },
    delete: function (id) { delete imgs[id]; return write(fs.doc(P("assets/" + id)).delete()); }
  };

  function phoneToast(t) { var d = document.createElement("div"); d.textContent = t; d.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:30000;background:#14203a;color:#fff;padding:10px 14px;border-radius:12px;font:14px system-ui,sans-serif;max-width:90vw;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.3)"; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 4500); }
  /* ---------- saving files (backups, reports) ---------- */
  var dlApi = {
    save: function (o) {
      var name = o.filename || "shoppro.txt", data = o.data;
      var Cap = window.Capacitor;
      if (Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.Plugins && Cap.Plugins.Filesystem) {
        var toText = typeof data === "string" ? Promise.resolve({ data: data, enc: "utf8" })
          : blobToDataUrl(data instanceof Blob ? data : new Blob([data])).then(function (u) { return { data: u.split(",")[1], enc: null }; });
        var FSP = Cap.Plugins.Filesystem, path = "Tanza/" + String(name).replace(/[\\/:*?"<>|]+/g, "_");
        return toText.then(function (x) {
          /* phone storage: Documents › Tanza. Older phones ask for storage permission first. */
          var args = { path: path, data: x.data, directory: "DOCUMENTS", recursive: true };
          if (x.enc) args.encoding = x.enc;
          var ask = FSP.requestPermissions ? FSP.requestPermissions().catch(function () {}) : Promise.resolve();
          return ask.then(function () { return FSP.writeFile(args); }).then(function (r) { phoneToast(tr("Saved on this phone") + ": Documents › Tanza › " + name); return r; })
            .catch(function () { var a2 = { path: name, data: x.data, directory: "CACHE", recursive: true }; if (x.enc) a2.encoding = x.enc; return FSP.writeFile(a2); });
        }).then(function (r) {
          if (Cap.Plugins.Share && r && r.uri) return Cap.Plugins.Share.share({ title: name, url: r.uri, dialogTitle: tr("Open or send") + " " + name }).catch(function () {});
        });
      }
      var blob = data instanceof Blob ? data : new Blob([data], { type: "text/plain;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = name; a.style.display = "none";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      return Promise.resolve();
    }
  };

  function clearLocalShopCache() {
    try {
      var ks = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf("duka-") === 0 && k !== "duka-prefs") ks.push(k); }
      ks.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  var CSS = ".sp-ov{position:fixed;inset:0;z-index:99999;background:#0F2466;display:flex;align-items:center;justify-content:center;padding:18px;font-family:'IBM Plex Sans',system-ui,sans-serif}" +
    ".sp-card{background:#fff;color:#14203a;border-radius:18px;max-width:420px;width:100%;padding:26px 22px;box-shadow:0 20px 60px rgba(0,0,0,.35)}" +
    ".sp-card,.sp-ov{color-scheme:light}.sp-card input,.sp-card textarea,.sp-card select{background:#fff!important;color:#14203a!important;-webkit-text-fill-color:#14203a;caret-color:#2F6BFF;color-scheme:light}#sp-user,#sp-pw{text-transform:none;letter-spacing:.3px;font-size:18px}.sp-card .pw-eye{color:#2F6BFF!important;opacity:1}.sp-card input::placeholder,.sp-card textarea::placeholder{color:#7a86a3;-webkit-text-fill-color:#7a86a3;opacity:1}" +
    ".sp-card h1{font-size:22px;margin:10px 0 4px}.sp-card p{margin:6px 0 14px;color:#4a5670;font-size:15px;line-height:1.45}" +
    ".sp-btn{display:block;width:100%;border:0;border-radius:12px;padding:14px;font-size:16px;font-weight:600;margin:10px 0;cursor:pointer}" +
    ".sp-pri{background:#F26A0F;color:#fff}.sp-sec{background:#eef2fb;color:#14307F}.sp-buy{background:#0E7C5A;color:#fff}.sp-or{display:flex;align-items:center;gap:10px;color:#8a94a8;font-size:13px;margin:6px 0 0}.sp-or:before,.sp-or:after{content:'';flex:1;height:1px;background:#e1e6f0}" +
    ".sp-in{width:100%;box-sizing:border-box;font-size:20px;letter-spacing:2px;text-transform:uppercase;padding:12px;border:2px solid #c9d3ea;border-radius:12px;text-align:center}" +
    ".sp-err{color:#c0262d;font-size:14px;min-height:18px}.sp-logo{width:56px;height:56px}" +
    ".sp-code{font-size:26px;font-weight:700;letter-spacing:2px;text-align:center;background:#eef2fb;border-radius:12px;padding:12px;margin:8px 0;color:#14307F;user-select:all}" +
    ".sp-code.sp-cseg{background:none;padding:6px 0;letter-spacing:0;white-space:nowrap}.sp-code.sp-cseg{line-height:3}.sp-code.sp-cseg b{display:inline!important;font:800 24px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:3px;padding:14px 10px;border-radius:12px;background:linear-gradient(180deg,#1E3FA8,#14307F);color:#fff;box-shadow:0 4px 12px rgba(20,48,127,.25)}.sp-code.sp-cseg i{display:inline!important;font-style:normal;color:#F26A0F;font-size:22px;margin:0 5px;vertical-align:middle}" +
    ".sp-tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0 4px}.sp-tile{border:0;border-radius:16px;padding:16px 8px;background:#eef2fb;color:#14307F;font:inherit;font-weight:700;font-size:15px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;min-height:92px;justify-content:center}.sp-tile span{font-size:28px;line-height:1}.sp-tile.pri{background:#F26A0F;color:#fff}.sp-tile.buy{background:#0E7C5A;color:#fff}.sp-tile:active{transform:scale(.97)}.sp-hint{font-size:13px;color:#6a7690;text-align:center;margin:4px 0 8px}" +
    "@media (min-width:701px){body:has(.sp-lic-bar) main{padding-bottom:70px}}@media (min-width:701px) and (max-width:820px){body .sp-lic-bar{bottom:calc(100px + env(safe-area-inset-bottom,0px))}}@media (max-width:370px){body .sp-lic-bar{gap:5px;padding-left:10px;font-size:12px;max-width:calc(100% - 20px)}body .sp-lic-bar button{padding:5px 9px;font-size:12px}.sp-row .sp-btn{font-size:14px;padding-left:6px;padding-right:6px}.sp-code.sp-cseg b{font-size:18px;letter-spacing:1px;padding:12px 8px}.sp-code.sp-cseg i{margin:0 2px}}.sp-card{overflow-wrap:anywhere}" +
    "#sp-code{font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:800;font-size:24px;letter-spacing:3px}" +
    ".sp-chip{position:fixed;right:12px;bottom:12px;z-index:9000;border:0;border-radius:20px;background:#14307F;color:#fff;font-size:12px;padding:6px 10px;opacity:.75;cursor:pointer}" +
    "@media (max-width:820px){.sp-chip{display:none}}.sp-chip:hover{opacity:1}.sp-row{display:flex;gap:8px}.sp-seller{margin-top:12px;padding:12px;border-radius:12px;background:#EEF2FB;font-size:14px;line-height:1.5}.sp-seller a{color:#1E3FA8;font-weight:600}.sp-lic-bar{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:9000;background:#FFF4E5;color:#6B3A00;border:1px solid #F4C07A;border-radius:999px;padding:6px 8px 6px 14px;display:flex;gap:8px;align-items:center;font:14px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.12);max-width:calc(100% - 16px);width:max-content}body:has(.overlay,.more-ov,.as-ov,.ppl-ov,.wn-ov) .sp-lic-bar{display:none}.sp-lic-bar button{border:0;flex:none;border-radius:999px;padding:5px 12px;font-weight:700;cursor:pointer;background:#F26B1D;color:#fff}.sp-lic-bar button[data-a=x]{background:none;color:#6B3A00;padding:2px 6px;font-size:18px}@media (max-width:700px){.sp-lic-bar{top:auto;bottom:calc(84px + env(safe-area-inset-bottom,0px));font-size:13px;border-radius:22px;left:10px;transform:none;max-width:calc(100% - 84px);overflow:hidden}body:has(.nl-cta) .sp-lic-bar{bottom:calc(158px + env(safe-area-inset-bottom,0px))}body:has(.sp-lic-bar) main{padding-bottom:70px}body:has(.as-note) .sp-lic-bar,body:has(.overlay) .sp-lic-bar,body:has(.cart-bar:not([hidden])) .sp-lic-bar,body:has(.nl-sell.paying) .sp-lic-bar{display:none}}.sp-lbl{display:block;font-size:13px;font-weight:600;margin:10px 0 4px;color:#4a5670}.sp-dl{display:block;text-align:center;margin-top:14px;color:#1E3FA8;font-weight:600;font-size:14px}.sp-row .sp-btn{flex:1}" + ".sp-sup{max-width:480px;max-height:94vh;overflow:auto;padding:20px 18px}.sp-sup-h{display:flex;gap:12px;align-items:center}.sp-sup-h .sp-logo{width:44px;height:44px}.sp-sup-h h1{font-size:19px;margin:0}.sp-sup-st{font-size:13px;color:#4a5670}" + ".sp-sup-who{display:flex;gap:10px;align-items:center;margin-top:12px;padding:10px;border-radius:12px;background:#F7F8FB}.sp-sup-who img{width:42px;height:42px;border-radius:50%;object-fit:cover}.sp-sup-who b{display:block;font-size:15px}.sp-sup-who small{display:block;color:#4a5670;font-size:12.5px}.sp-sup-c{display:flex;gap:8px;margin:12px 0 4px}.sp-sup-b{flex:1;text-align:center;padding:10px 6px;border-radius:12px;background:#EEF2FB;color:#14307F;font-weight:700;text-decoration:none;font-size:14px}" + ".sp-tabs{display:flex;gap:6px;margin:12px 0 8px;background:#EEF2FB;border-radius:12px;padding:4px}.sp-tabs button{flex:1;border:0;background:none;padding:9px;border-radius:9px;font-weight:700;color:#4a5670;cursor:pointer;font-size:15px}.sp-tabs button.on{background:#fff;color:#14307F;box-shadow:0 1px 4px rgba(0,0,0,.1)}" + ".sp-msgs{max-height:42vh;min-height:120px;overflow:auto;display:flex;flex-direction:column;gap:6px;padding:6px 2px}.sp-m{max-width:84%;padding:8px 11px;border-radius:14px;font-size:14px;line-height:1.4;background:#EEF2FB;align-self:flex-start}.sp-m.me{background:#1E3FA8;color:#fff;align-self:flex-end}.sp-mr{display:flex;gap:6px;align-items:flex-end;align-self:flex-start;max-width:88%}.sp-mr .sp-m{max-width:100%}.tz-av{flex:none;width:28px;height:28px;border-radius:50%;overflow:hidden;background:#1E3FA8;color:#fff;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;cursor:zoom-in}.tz-av img{width:100%;height:100%;object-fit:cover}.sp-typing{font-size:13px;color:#1E3FA8;font-style:italic;padding:2px 4px 6px}.sp-sup-who img{cursor:zoom-in}.sp-m small{display:block;opacity:.7;font-size:11px;margin-top:3px}.sp-empty{font-size:14px;color:#4a5670;text-align:center}" + ".sp-send{display:flex;gap:8px;align-items:flex-end}.sp-send textarea{flex:1;font:inherit;font-size:15px;padding:10px;border:2px solid #c9d3ea;border-radius:12px;resize:none}.sp-send .sp-btn{width:auto;margin:0;padding:12px 16px}" + ".sp-lang{display:flex;justify-content:flex-end;align-items:center;gap:6px;margin:-8px -6px 0 0}.sp-lang select{font:inherit;font-size:14px;padding:6px 8px;border:1px solid #c9d3ea;border-radius:10px;background:#fff;color:#14203a}.sp-big{font-size:18px;padding:16px}.sp-link{background:none;color:#4a5670;padding:10px;margin:2px 0}.sp-more{margin:10px 0 4px}.sp-more summary{cursor:pointer;color:#1E3FA8;font-weight:600;font-size:14px;padding:6px 0}.sp-more .sp-in{margin-top:6px}" + ".sp-step{border:1px solid #dfe5f2;border-radius:14px;padding:12px 12px 10px;margin:10px 0}.sp-step h3{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:15px;color:#14203a}.sp-step h3 i{font-style:normal;width:24px;height:24px;border-radius:50%;background:#1E3FA8;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:13px;flex:none}" + ".sp-plans{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sp-plan{border:2px solid #dfe5f2;border-radius:12px;padding:10px;text-align:left;background:#fff;cursor:pointer;font:inherit;color:#14203a}.sp-plan b{display:block;font-size:15px}.sp-plan span{display:block;font-size:17px;font-weight:800;color:#1E3FA8;margin-top:2px}.sp-plan small{display:block;color:#157a3d;font-size:12px;font-weight:700}.sp-plan.on{border-color:#F26A0F;background:#FFF6EF;box-shadow:0 0 0 3px rgba(242,106,15,.15)}" + ".sp-payto{background:#F7F8FB;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.5}.sp-amt{font-size:22px;font-weight:800;color:#14203a}.sp-num{display:flex;align-items:center;gap:8px;margin-top:6px}.sp-num b{font-size:20px;letter-spacing:1px}.sp-num button{border:0;border-radius:10px;background:#EEF2FB;color:#14307F;font-weight:700;padding:6px 10px;cursor:pointer}" + ".sp-wait{background:#FFF7E6;border:1px solid #F4C07A;border-radius:14px;padding:14px;text-align:center}.sp-wait b{display:block;font-size:16px;margin-bottom:4px}.sp-ok{background:#E8F6EE;border-color:#9fd8b5}" + ".sp-sel,.sp-in2{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px;border:2px solid #c9d3ea;border-radius:12px;background:#fff}.sp-month{margin:4px 0 14px;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,#EEF3FF,#F6F0FF);border:1px solid #d9e1f6;text-align:center;display:flex;flex-direction:column;gap:2px}.sp-month small{color:#5d6980;font-size:13px;font-weight:600}.sp-month b{font-size:26px;color:#14307F}.sp-month span{font-size:14px;color:#14307F;font-weight:600}.sp-month em{font-style:normal;font-size:12.5px;color:#5d6980}";
  function addCss() { if (document.getElementById("sp-css")) return; var s = document.createElement("style"); s.id = "sp-css"; s.textContent = CSS; document.head.appendChild(s); }
  var LOGO = '<img class="sp-logo" src="logo.svg" alt="">';

  function isWeb() { return /^https?:/.test(location.protocol) && !window.Capacitor && !/Electron/i.test(navigator.userAgent); }
  var LANG_LIST = [["en", "English"], ["sw", "Kiswahili"], ["fr", "Français"], ["pt", "Português"], ["es", "Español"], ["ar", "العربية"], ["zh", "中文"], ["hi", "हिन्दी"], ["de", "Deutsch"], ["rw", "Kinyarwanda"]];
  function curLang() { try { if (window.__spLang) return window.__spLang(); return (JSON.parse(localStorage.getItem("duka-prefs") || "{}") || {}).lang || "en"; } catch (e) { return "en"; } }
  function langSel() { var c = curLang(); return '<div class="sp-lang"><span aria-hidden="true">🌐</span><select data-lang aria-label="Language">' + LANG_LIST.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === c ? " selected" : "") + '>' + l[1] + '</option>'; }).join("") + '</select></div>'; }
  function pickLang(l, again) { try { if (window.__spSetLang) window.__spSetLang(l); else { var p = JSON.parse(localStorage.getItem("duka-prefs") || "{}") || {}; p.lang = l; localStorage.setItem("duka-prefs", JSON.stringify(p)); } } catch (e) {} setTimeout(again, 60); setTimeout(again, 900); }
  function showSetup(fromLink, done) {
    addCss();
    var ov = document.createElement("div"); ov.className = "sp-ov"; document.body.appendChild(ov);
    var cur = null;
    /* the words are ready a moment after this screen first shows: draw it again in the chosen language */
    var redraw = function () { try { if (cur && ov.isConnected && !ov.querySelector("input:focus")) cur(); } catch (e) {} };
    if (document.readyState !== "complete") window.addEventListener("load", function () { setTimeout(redraw, 0); });
    function screenStart() {
      cur = screenStart;
      ov.innerHTML = '<div class="sp-card">' + langSel() + LOGO + '<h1>' + tr("Welcome to Tanza") + '</h1>' +
        '<div class="sp-tiles"><button class="sp-tile pri" data-a="login"><span>🔑</span>' + tr("Log in") + '</button>' +
        '<button class="sp-tile" data-a="new"><span>➕</span>' + tr("New shop") + '</button>' +
        '<button class="sp-tile" data-a="join"><span>🔢</span>' + tr("Join with code") + '</button>' +
        '<button class="sp-tile buy" data-a="buyer"><span>🛍️</span>' + tr("Buy") + '</button></div>' +
        (isWeb() ? '<a class="sp-dl" href="download.html">' + tr("Download the app for phone or computer") + '</a>' : "") + '</div>';
    }
    function screenJoin(err, code) {
      cur = function () { screenJoin("", (document.getElementById("sp-code") || {}).value || code); };
      ov.innerHTML = '<div class="sp-card">' + langSel() + LOGO + '<h1>' + tr("Join a shop") + '</h1><div class="sp-hint">' + tr("Ask the owner for the code.") + '</div>' +
        '<input class="sp-in" id="sp-code" placeholder="XXXX-XXXX-XXXX" autocomplete="off" value="' + (code ? prettyCode(cleanCode(code)) : "") + '">' +
        '<div class="sp-hint" style="margin-top:14px">' + tr("Who are you?") + '</div>' +
        '<div class="sp-row"><button class="sp-btn sp-sec" data-a="join-worker">' + tr("Worker") + '</button>' +
        '<button class="sp-btn sp-sec" data-a="join-owner">' + tr("Owner") + '</button></div>' +
        '<div class="sp-err" id="sp-err">' + (err || "") + '</div><button class="sp-btn" style="background:none;color:#4a5670" data-a="back">' + tr("Back") + '</button></div>';
    }
    function screenLogin(err, user) {
      cur = function () { screenLogin("", (document.getElementById("sp-user") || {}).value || user); };
      ov.innerHTML = '<div class="sp-card">' + langSel() + LOGO + '<h1>' + tr("Log in") + '</h1><p>' + tr("Use the username and password you use in Tanza. Works on any phone or computer.") + '</p>' +
        '<form id="sp-login" autocomplete="on"><label class="sp-lbl" for="sp-user">' + tr("Username") + '</label><input class="sp-in" id="sp-user" autocomplete="username" autocapitalize="none" spellcheck="false" value="' + (user || "").replace(/"/g, "") + '">' +
        '<label class="sp-lbl" for="sp-pw">' + tr("Password") + '</label><input class="sp-in" id="sp-pw" type="password" autocomplete="current-password">' +
        '<div class="sp-err" id="sp-err">' + (err || "") + '</div><button class="sp-btn sp-pri" type="submit">' + tr("Log in") + '</button></form>' +
        '<button class="sp-btn sp-sec" data-a="forgot">🔑 ' + tr("Forgot password?") + '</button>' +
        '<button class="sp-btn" style="background:none;color:#4a5670" data-a="back">' + tr("Back") + '</button></div>';
      setTimeout(function () { var u = document.getElementById(user ? "sp-pw" : "sp-user"); if (u) u.focus(); }, 50);
    }
    function screenForgot(err) {
      cur = function () { screenForgot(""); };
      ov.innerHTML = '<div class="sp-card">' + langSel() + LOGO + '<h1>' + tr("Forgot password?") + '</h1><p>' + tr("Type your shop code. Owners then ask Tanza admin for a temporary password. Workers ask the owner for a new one.") + '</p>' +
        '<input class="sp-in" id="sp-code" placeholder="XXXX-XXXX-XXXX" autocomplete="off">' +
        '<div class="sp-hint" style="margin-top:12px">' + tr("Who are you?") + '</div>' +
        '<div class="sp-row"><button class="sp-btn sp-sec" data-a="fg-worker">' + tr("Worker") + '</button><button class="sp-btn sp-sec" data-a="fg-owner">' + tr("Owner") + '</button></div>' +
        '<p style="font-size:13px;margin:8px 0 0">' + tr("No shop code? Owners: message Tanza on WhatsApp. Workers: ask the owner.") + '</p>' +
        '<div class="sp-err" id="sp-err">' + (err || "") + '</div><button class="sp-btn" style="background:none;color:#4a5670" data-a="login">' + tr("Back") + '</button></div>';
    }
    async function doLogin() {
      var u = String((document.getElementById("sp-user") || {}).value || "").trim().toLowerCase(), pw = String((document.getElementById("sp-pw") || {}).value || "");
      var er = document.getElementById("sp-err");
      if (!u || !pw) { er.textContent = tr("Type your username and password."); return; }
      busy(true); er.style.color = "#4a5670"; er.textContent = tr("Checking…");
      await upTo(authReady, 8000);
      try {
        var snap = await fs.doc("tenants/" + await loginId(u, pw)).get();
        var d = snap.exists ? snap.data() : null;
        if (!d || !d.t) {
          busy(false); er.style.color = ""; er.textContent = snap.metadata && snap.metadata.fromCache ? tr("No internet. Connect to log in.") : tr("Wrong username or password. If this account was made before this update, use Join a shop with its code once.");
          return;
        }
        try { sessionStorage.setItem("sp-auto", JSON.stringify({ u: u, pw: pw })); } catch (e) {}
        finish(d.t, d.r === "worker" ? "worker" : "owner");
      } catch (e) { busy(false); er.style.color = ""; er.textContent = navigator.onLine === false ? tr("No internet. Connect to log in.") : tr("Could not check. Try again."); }
    }
    function screenCreated(code) {
      cur = function () { screenCreated(code); };
      ov.innerHTML = '<div class="sp-card">' + LOGO + '<h1>' + tr("Your shop is ready") + '</h1><div class="sp-hint">' + tr("Your shop code. Workers use it to join.") + '</div>' +
        segCode(code) + '<button class="sp-btn sp-sec" data-a="copyc">📋 ' + tr("Copy code") + '</button><button class="sp-btn sp-pri" data-a="go">' + tr("Continue") + '</button><button class="sp-btn" style="background:none;color:#4a5670" data-a="back">' + tr("Back") + '</button></div>';
    }
    function busy(on) { ov.querySelectorAll("button").forEach(function (b) { b.disabled = on; b.style.opacity = on ? ".6" : ""; }); }
    async function join(role) {
      var code = cleanCode((document.getElementById("sp-code") || {}).value);
      if (code.length < 8) { document.getElementById("sp-err").textContent = tr("Type the full shop code."); return; }
      busy(true);
      await upTo(authReady, 8000);
      try {
        var snap = await fs.doc("tenants/" + code).get();
        if (!snap.exists) {
          var hint = snap.metadata && snap.metadata.fromCache ? tr("No internet. Connect once to join the shop.") : tr("No shop has this code. Check it and try again.");
          busy(false); document.getElementById("sp-err").textContent = hint; return;
        }
      } catch (e) {
        busy(false); document.getElementById("sp-err").textContent = navigator.onLine === false ? tr("No internet. Connect once to join the shop.") : tr("Could not check the code. Try again."); return;
      }
      finish(code, role);
    }
    function finish(code, role) {
      if (cleanCode(lsGet(K_TENANT)) !== code) clearLocalShopCache();
      lsSet(K_TENANT, code); lsSet(K_ROLE, role);
      if (fromLink && history.replaceState) history.replaceState(null, "", location.pathname + location.hash);
      ov.remove(); done(code, role);
    }
    var created = null;
    ov.addEventListener("change", function (ev) { if (ev.target.hasAttribute("data-lang")) pickLang(ev.target.value, function () { if (cur) cur(); }); });
    ov.addEventListener("click", async function (ev) {
      var b = ev.target.closest("button[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "new") {
        busy(true);
        await upTo(authReady, 8000);
        var code = newCode();
        try { await write(fs.doc("tenants/" + code).set({ created: firebase.firestore.FieldValue.serverTimestamp(), v: 1 })); }
        catch (e) { busy(false); alertText(tr("Could not create the shop. Check the internet and try again.")); return; }
        created = code; screenCreated(code);
      }
      else if (a === "join") screenJoin("", fromLink);
      else if (a === "buyer") { lsSet("tz-buyer", "1"); ov.remove(); if (window.__tzBuyer) window.__tzBuyer(); }
      else if (a === "login") screenLogin("");
      else if (a === "forgot") screenForgot("");
      else if (a === "fg-worker" || a === "fg-owner") { lsSet("sp-forgot", "1"); join(a === "fg-owner" ? "owner" : "worker"); }
      else if (a === "join-worker") join("worker");
      else if (a === "join-owner") join("owner");
      else if (a === "back") screenStart();
      else if (a === "go" && created) finish(created, "owner");
      else if (a === "copyc" && created) { var cc = prettyCode(created); (navigator.clipboard ? navigator.clipboard.writeText(cc) : Promise.reject()).then(function () { b.textContent = "✓ " + tr("Copied"); }, function () { b.textContent = cc; }); }
    });
    ov.addEventListener("input", function (ev) { var el = ev.target; if (el.id !== "sp-code") return; var v = prettyCode(cleanCode(el.value).slice(0, 20)); if (v !== el.value) { el.value = v; try { el.setSelectionRange(v.length, v.length); } catch (e) {} } });
    ov.addEventListener("submit", function (ev) { if (ev.target.id === "sp-login") { ev.preventDefault(); doLogin(); } });
    function alertText(t) { var c = ov.querySelector(".sp-card p") || ov.querySelector(".sp-tiles"); if (c && c.className === "sp-tiles") { var n = document.createElement("p"); c.parentNode.insertBefore(n, c); c = n; } if (c) { c.textContent = t; c.style.color = "#c0262d"; } }
    if (fromLink) screenJoin("", fromLink); else screenStart();
  }

  /* A small "Shop code" button, so the owner can share the code and anyone can switch shop. */
  function addChip() {
    addCss();
    var b = document.createElement("button"); b.className = "sp-chip"; b.textContent = tr("Shop code");
    b.addEventListener("click", showCode);
    document.body.appendChild(b);
  }
  function showCode() {
    addCss();
    {
      var link = location.protocol.indexOf("http") === 0 && !/localhost/.test(location.host) ? location.origin + location.pathname + "?shop=" + T : "";
      var ov = document.createElement("div"); ov.className = "sp-ov"; ov.style.background = "rgba(15,36,102,.85)";
      ov.innerHTML = '<div class="sp-card"><h1>' + tr("Shop code") + '</h1><div class="sp-hint">' + tr("Workers use it to join.") + '</div>' +
        segCode(T) + (link ? '<p style="word-break:break-all;font-size:13px">' + link + '</p>' : "") +
        '<button class="sp-btn sp-pri" data-a="copy">' + tr(link ? "Copy link" : "Copy code") + '</button>' +
        '<button class="sp-btn sp-sec" data-a="close">' + tr("Close") + '</button>' +
        '<button class="sp-btn" style="background:none;color:#c0262d;font-size:14px" data-a="leave">' + tr("Use a different shop on this device") + '</button></div>';
      document.body.appendChild(ov);
      ov.addEventListener("click", function (ev) {
        var x = ev.target.closest("button[data-a]"); if (!x) { if (ev.target === ov) ov.remove(); return; }
        var a = x.getAttribute("data-a");
        if (a === "close") ov.remove();
        if (a === "copy") { var txt = link || prettyCode(T); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { x.textContent = tr("Copied"); }, function () { x.textContent = txt; }); }
        if (a === "leave" && confirm(tr("Leave this shop on this device? The shop's data stays safe online. You can join again with the code."))) {
          lsSet(K_TENANT, null); lsSet(K_ROLE, null); clearLocalShopCache(); location.reload();
        }
      });
    }
  }
  window.__spShowCode = function () { if (T) showCode(); };
  /* ---------- subscription: free trial, activation codes, lock when it ends ---------- */
  var DAY = 86400000, lic = null, licBusy = false;
  function loc() { try { return window.__spLoc ? window.__spLoc() : undefined; } catch (e) { return undefined; } }
  function fmtDay(ms) { try { return new Date(ms).toLocaleDateString(loc(), { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return new Date(ms).toDateString(); } }
  async function serverNow() {
    try {
      var ref = fs.doc("tenants/" + T);
      await Promise.race([ref.update({ ping: firebase.firestore.FieldValue.serverTimestamp() }), new Promise(function (r, j) { setTimeout(function () { j(new Error("slow")); }, 6000); })]);
      var d = await ref.get({ source: "server" });
      var p = d.data().ping; if (p && p.toMillis) return p.toMillis();
    } catch (e) {}
    return null;
  }
  async function licStatus() {
    if (!T) return null;
    await upTo(authReady, 6000);
    var now = await serverNow(), online = now != null; now = now || Date.now();
    var L = null, t = null;
    try { L = await fs.doc("licenses/" + T).get(); } catch (e) {}
    try { t = await fs.doc("tenants/" + T).get(); } catch (e) {}
    var st = { now: now, online: online };
    try { var cf = await fs.doc("config/seller").get(); if (cf.exists) st.seller = cf.data(); } catch (e) {}
    var trialDays = st.seller && typeof st.seller.trialDays === "number" ? st.seller.trialDays : 7;
    if (L && L.exists && L.data().gone) { shopRemoved(); return null; }
    if (L && L.exists && L.data().until) { st.kind = L.data().free ? "free" : "paid"; st.end = L.data().until.toMillis(); }
    else {
      var c = t && t.exists ? t.data().created : null;
      if (c && c.toMillis) { st.kind = "trial"; st.end = c.toMillis() + trialDays * DAY; }
      else { st.kind = "legacy"; st.end = Date.UTC(2027, 1, 1); }
    }
    st.left = Math.ceil((st.end - now) / DAY);
    st.over = now >= st.end;
    lic = st; lsSet("sp-lic", JSON.stringify(st));
    return st;
  }
  async function redeem(raw) {
    var code = cleanCode(raw);
    if (code.length < 8) throw new Error(tr("Type the full activation code."));
    await upTo(authReady, 8000);
    var cd;
    try { cd = await fs.doc("codes/" + code).get({ source: "server" }); } catch (e) { throw new Error(navigator.onLine === false ? tr("No internet. Connect to activate.") : tr("Could not check the code. Try again.")); }
    if (!cd.exists) throw new Error(tr("This code is not correct. Check it and try again."));
    var c = cd.data();
    if (c.used) throw new Error(tr("This code was already used."));
    var now = await serverNow(); if (now == null) throw new Error(tr("No internet. Connect to activate."));
    var cur = null; try { var L = await fs.doc("licenses/" + T).get({ source: "server" }); if (L.exists && L.data().until) cur = L.data().until.toMillis(); } catch (e) {}
    var base = cur && cur > now ? cur : now, until = base + c.days * DAY;
    var b = fs.batch();
    b.update(fs.doc("codes/" + code), { used: T, usedAt: firebase.firestore.FieldValue.serverTimestamp() });
    b.set(fs.doc("licenses/" + T), { until: firebase.firestore.Timestamp.fromMillis(until), code: code, at: firebase.firestore.FieldValue.serverTimestamp(), plan: String(c.label || (c.days + " days")) });
    try { await b.commit(); } catch (e) { throw new Error(tr("The code could not be used. Try again, or ask the seller.")); }
    return until;
  }
  function sellerHTML(st) {
    var sl = (st && st.seller) || {};
    return (sl.name || sl.phone || sl.photo) ? '<div class="sp-sup-who">' + (sl.photo ? '<img src="' + esc(sl.photo) + '" alt="">' : "") + '<div><b>' + esc(sl.name || "Tanza") + '</b>' + (sl.phone ? '<small>' + esc(sl.phone) + '</small>' : "") + (sl.note ? '<small>' + esc(sl.note) + '</small>' : "") + '</div></div>' : "";
  }
  function esc(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function daysTxt(n) { return n === 1 ? tr("1 day") : tr("$1 days").replace("$1", n); }
  function statusLine(st) {
    if (!st) return "";
    var what = st.kind === "trial" ? tr("Free trial") : st.kind === "legacy" || st.kind === "free" ? tr("Free period") : tr("Subscription");
    return st.over ? '<b style="color:#c0262d">' + what + ' · ' + tr("ended on") + ' ' + fmtDay(st.end) + '</b>'
      : '<b>' + what + ' · ' + tr("active until") + ' ' + fmtDay(st.end) + '</b> · ' + daysTxt(st.left) + ' ' + tr("left");
  }
  /* what the owner pays each month, worked out from how many shops they have and the prices set in Admin */
  function monthHTML(st) {
    var sl = (st && st.seller) || {}, p1 = +sl.price1 || 0; if (!p1) return "";
    var n = SUP.nShops || 1, cur = sl.cur || "TSh", px = sl.priceX === "" || sl.priceX == null ? p1 : +sl.priceX || 0, per = price(sl, 1, n);
    return '<div class="sp-month"><small>' + tr("Your monthly payment") + '</small><b>' + money(per, cur) + '</b><span>' + (n === 1 ? tr("for 1 shop") : tr("for {0} shops").replace("{0}", n)) + '</span>' +
      (n > 1 ? '<em>' + tr("First shop") + ' ' + money(p1, cur) + ' · ' + tr("each other shop") + ' ' + money(px, cur) + '</em>' : "") +
      ((+sl.disc6 || +sl.disc12) ? '<em>' + [+sl.disc6 ? tr("6 months: save {0}%").replace("{0}", +sl.disc6) : "", +sl.disc12 ? tr("1 year: save {0}%").replace("{0}", +sl.disc12) : ""].filter(Boolean).join(" · ") + '</em>' : "") + '</div>';
  }
  function subDialog(locked) {
    addCss();
    var old = document.querySelector(".sp-lic-ov"); if (old) old.remove();
    var ov = document.createElement("div"); ov.className = "sp-ov sp-lic-ov"; if (!locked) ov.style.background = "rgba(15,36,102,.85)";
    var st = lic;
    ov.innerHTML = '<div class="sp-card">' + LOGO + '<h1>' + (locked ? tr("Your Tanza time has ended") : tr("Subscription")) + '</h1>' +
      '<p>' + (locked ? tr("Pay to keep using Tanza. Your data is safe and comes back as soon as you pay.") : statusLine(st)) + '</p>' +
      monthHTML(st) + '<button class="sp-btn sp-pri sp-big" data-a="pay">💳 ' + tr("Pay now") + '</button>' +
      '<button class="sp-btn sp-sec" data-a="msg">💬 ' + tr("Message Tanza") + '</button>' + sellerHTML(st) +
      '<details class="sp-more"><summary>' + tr("I have an activation code") + '</summary><input class="sp-in" id="sp-act" placeholder="XXXX-XXXX-XXXX" autocomplete="off">' +
      '<div class="sp-err" id="sp-act-err"></div><button class="sp-btn sp-sec" data-a="act">' + tr("Activate") + '</button></details>' +
      '<p style="font-size:13px;margin:8px 0 0">' + tr("Your shop code") + ': <b>' + prettyCode(T || "") + '</b></p>' +
      (locked ? '<button class="sp-btn sp-link" data-a="recheck">' + tr("I already paid: check again") + '</button><button class="sp-btn sp-link" style="font-size:14px" data-a="leave">' + tr("Use a different shop on this device") + '</button>' : '<button class="sp-btn sp-sec" data-a="close">' + tr("Close") + '</button>') + '</div>';
    if (!locked) ov.classList.add("sp-lic-open"); else { watchLicence(); supListen(); }
    document.body.appendChild(ov);
    ov.addEventListener("click", async function (ev) {
      var x = ev.target.closest("button[data-a]"); if (!x) { if (!locked && ev.target === ov) ov.remove(); return; }
      var a = x.getAttribute("data-a"), er = ov.querySelector("#sp-act-err");
      if (a === "close") ov.remove();
      if (a === "pay") supDialog("pay", locked);
      if (a === "msg") supDialog("chat", locked);
      if (a === "leave") { lsSet(K_TENANT, null); lsSet(K_ROLE, null); clearLocalShopCache(); location.href = location.pathname; }
      if (a === "recheck") { x.disabled = true; var s2 = await licStatus(); x.disabled = false; if (s2 && !s2.over) location.reload(); else { var d0 = ov.querySelector(".sp-more"); if (d0) d0.open = true; er.textContent = tr("Still not active. Tanza has not confirmed your payment yet."); } }
      if (a === "act") {
        x.disabled = true; er.style.color = "#4a5670"; er.textContent = tr("Checking…");
        try { var until = await redeem(ov.querySelector("#sp-act").value); er.style.color = "#157a3d"; er.textContent = tr("Activated until") + " " + fmtDay(until) + ". " + tr("Thank you!"); await licStatus(); setTimeout(function () { if (locked) location.reload(); else { ov.remove(); paintBanner(); } }, 1500); }
        catch (e) { er.style.color = ""; er.textContent = e.message; x.disabled = false; }
      }
    });
  }
  function paintBanner() {
    var b = document.getElementById("sp-lic-bar"); if (b) b.remove();
    if (!lic || lic.over || lic.left > 7 || lsGet(K_ROLE) !== "owner") return;
    if (lsGet("sp-lic-hide") === String(lic.end) + "|" + lic.left) return;
    addCss();
    b = document.createElement("div"); b.id = "sp-lic-bar"; b.className = "sp-lic-bar";
    b.innerHTML = '<span>' + (lic.kind === "trial" ? tr("Free trial") : tr("Subscription")) + ': <b>' + daysTxt(Math.max(0, lic.left)) + ' ' + tr("left") + '</b></span><button data-a="renew">' + tr("Pay now") + '</button><button data-a="x" aria-label="' + esc(tr("Hide")) + '">×</button>';
    b.addEventListener("click", function (ev) { var a = ev.target.getAttribute("data-a"); if (a === "renew") supDialog("pay"); if (a === "x") { lsSet("sp-lic-hide", String(lic.end) + "|" + lic.left); b.remove(); } });
    document.body.appendChild(b);
  }
  /* the app calls this when the language changes, so the note is never in two languages */
  window.__tzLicBar = function () { if (document.getElementById("sp-lic-bar")) paintBanner(); };
  var goneWatch = null;
  function watchGone() {
    if (goneWatch || !T) return;
    try { goneWatch = fs.doc("licenses/" + T).onSnapshot(function (d) { if (d.exists && d.data().gone) shopRemoved(); }, function () {}); } catch (e) {}
  }
  /* tell the admin how many workers and products each shop has (at most every 25 minutes, read from the phone's own copy so it costs nothing) */
  var cntBusy = false;
  async function shopCounts(force) {
    if (cntBusy || !T) return;
    if (!force && +(lsGet("sp-cnt-at") || 0) > Date.now() - 25 * 60000) return;
    cntBusy = true;
    try {
      var cnt = {}, W = 0, Pn = 0;
      var s = await fs.collection("tenants/" + T + "/shops").get();
      for (var i = 0; i < s.docs.length; i++) {
        var d = s.docs[i], x = d.data() || {}; if (x.deleted) continue;
        var one = async function (kind) { var path = "tenants/" + T + "/shops/" + d.id + "/" + kind, q = null;
          try { q = await fs.collection(path).get({ source: "cache" }); } catch (e) {}
          if (!q || q.empty) q = await fs.collection(path).get();
          var L = q.docs.map(function (z) { return z.data() || {}; }).filter(function (v) { return !v.deleted && (kind !== "staff" || v.active !== false); });
          if (kind !== "products") return L.length;
          /* the sizes of one product count as one product; v is every size */
          var g = {}, n = 0; L.forEach(function (v) { if (!v.vg) n++; else if (!g[v.vg]) { g[v.vg] = 1; n++; } }); return { p: n, v: L.length }; };
        var w = await one("staff"), p = await one("products"); cnt[d.id] = { w: w, p: p.p, v: p.v }; W += w; Pn += p.p;
      }
      var key = JSON.stringify(cnt);
      if (key !== lsGet("sp-cnt")) await fs.doc("tenants/" + T).set({ cnt: cnt, cw: W, cp: Pn, cat: Date.now() }, { merge: true });
      lsSet("sp-cnt", key); lsSet("sp-cnt-at", String(Date.now()));
    } catch (e) {} finally { cntBusy = false; }
  }
  window.__spShopCounts = shopCounts;
  async function licCheck() {
    if (licBusy || !T) return; licBusy = true;
    watchGone(); setTimeout(function () { shopCounts(); }, 12000);
    try { var st = await licStatus(); if (st && st.over && (st.online || navigator.onLine === false)) subDialog(true); else { var lo = document.querySelector(".sp-lic-ov"); if (lo && !lo.querySelector('[data-a="close"]')) lo.remove(); paintBanner(); } }
    finally { licBusy = false; }
  }
  window.__spLicCheck = licCheck;
  window.__spSubscription = function () { if (!T) return; Promise.all([licStatus(), Promise.race([countShops().catch(function () {}), new Promise(function (r) { setTimeout(r, 2500); })])]).then(function () { subDialog(!!(lic && lic.over)); }); };
  window.__spLicInfo = function () { return lic; };

  /* ---------- alerts with sound on phone and PC, also while the app is in the background ---------- */
  function plug(n) { var C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins ? C.Plugins[n] : null; }
  function tr(s) { try { return typeof window.T === "function" ? window.T(s) : s; } catch (e) { return s; } }
  var IS_PC = /Electron/i.test(navigator.userAgent), alertNo = 1, alertReady = null;
  /* the red number on the app icon: set it to what is still unread, and clear old notifications once everything is read */
  var badgeLast = -1;
  window.__tzIconBadge = function (n) {
    n = Math.max(0, +n || 0); var fell = badgeLast >= 0 && n < badgeLast; badgeLast = n;
    try {
      /* something was read in the app: take its alerts off the phone's notification list too */
      if (!n || fell) {
        var PN0 = plug("PushNotifications"); if (PN0 && PN0.removeAllDeliveredNotifications) PN0.removeAllDeliveredNotifications().catch(function () {});
        var LN0 = plug("LocalNotifications"); if (LN0 && LN0.getDeliveredNotifications) LN0.getDeliveredNotifications().then(function (r) { var l = (r && r.notifications) || []; if (l.length && LN0.removeDeliveredNotifications) return LN0.removeDeliveredNotifications({ notifications: l }); }).catch(function () {});
        if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {});
      }
      if (n && navigator.setAppBadge) navigator.setAppBadge(n).catch(function () {});
    } catch (e) {}
  };
  /* buyers: opening the app means they have seen their order news */
  document.addEventListener("visibilitychange", function () { if (!document.hidden && lsGet("tz-buyer") === "1") setTimeout(function () { window.__tzIconBadge(0); }, 1500); });
  /* new app version published by the developer (Admin › Settings › App update) */
  var TZ_VER = "__TZ_VER__", UPD_DEF = { apk: "https://github.com/piusjd8493/Tanza/releases/latest/download/Tanza.apk", exe: "https://github.com/piusjd8493/Tanza/releases/latest/download/Tanza-Setup.exe" };
  function verNum(v) { var m = /(\d+)\.(\d+)\.(\d+)/.exec(String(v || "")); return m ? (+m[1]) * 1e6 + (+m[2]) * 1e3 + (+m[3]) : 0; }
  window.__tzAppVer = function () { return TZ_VER; };
  /* first start after an update: clear the old notifications in the phone's list. What is still unread shows inside the app. */
  try { if (TZ_VER.indexOf("__") < 0 && lsGet("tz-ver-run") !== TZ_VER) { var firstRun = !lsGet("tz-ver-run"); lsSet("tz-ver-run", TZ_VER); if (!firstRun) setTimeout(function () { try { var PNv = plug("PushNotifications"); if (PNv && PNv.removeAllDeliveredNotifications) PNv.removeAllDeliveredNotifications().catch(function () {}); var LNv = plug("LocalNotifications"); if (LNv && LNv.getDeliveredNotifications) LNv.getDeliveredNotifications().then(function (r) { var l = (r && r.notifications) || []; if (l.length && LNv.removeDeliveredNotifications) return LNv.removeDeliveredNotifications({ notifications: l }); }).catch(function () {}); } catch (e) {} }, 3000); } } catch (e) {}
  /* the reminder record: version | first day | last day told | times told (shared with the background check) */
  function updDay() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function updRemDue(ver, owner) {
    var p = String(lsGet("tz-upd-rem") || "").split("|"), today = updDay(), st = { v: p[0] || "", f: p[1] || "", l: p[2] || "", n: +p[3] || 0 };
    if (st.v !== String(ver)) st = { v: String(ver), f: today, l: "", n: 0 };
    var age = Math.round((new Date(today + "T00:00:00") - new Date(st.f + "T00:00:00")) / 864e5);
    var due = st.l !== today && st.n < (owner ? 3 : 1) && age < 3;
    if (due) { st.l = today; st.n++; }
    lsSet("tz-upd-rem", [st.v, st.f, st.l, st.n].join("|")); return due;
  }
  function updNative() { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }
  /* A new version is found by itself: every build puts version.json on the website. The phone and Windows apps offer it only
     when its files are on the Releases page. Admin › Settings › App update can still add its own words, or stop the notice. */
  var SITE = "https://piusjd8493.github.io/Tanza/", REL = "https://api.github.com/repos/piusjd8493/Tanza/releases/latest";
  var UPDW = null, UPDA = null, updOn = false, updAt = 0;
  function updWeb() { return !IS_PC && !updNative(); }
  /* the news in this phone's language: what is newer than this version, or the last few when nothing is newer */
  function newsList(all, newer) {
    var L = curLang(), buyer = lsGet("tz-buyer") === "1", top = (window.TZ_NEWS || []).reduce(function (m, x) { return Math.max(m, +x.n || 0); }, 0);
    var a = (all || []).filter(function (x) { return x && +x.n > 0 && (!buyer || x.buyer) && (!newer || +x.n > top); }).slice(0, 6);
    if (!a.length) a = (all || []).filter(function (x) { return x && +x.n === 0; });
    return a.map(function (x) { return String(x[L] || x.en || ""); }).filter(Boolean);
  }
  window.__tzNews = function () { return newsList(window.TZ_NEWS, false); };
  function updApply() {
    var mine = verNum(TZ_VER), had = (window.__tzUpdate || {}).ver, a = UPDA || {}, w = UPDW, u = null;
    var stopAt = a.stopped ? (a.at && a.at.toMillis ? a.at.toMillis() : Date.now()) : 0;
    if (w && stopAt && w.at <= stopAt) w = null;
    if (mine && w && verNum(w.ver) > mine) u = { ver: String(w.ver), news: newsList(w.news, true), notes: "" };
    if (mine && !updWeb() && verNum(a.ver) > mine && (!u || verNum(a.ver) >= verNum(u.ver))) u = { ver: String(a.ver), news: u ? u.news : [], notes: String(a.notes || "") };
    if (u) { u.web = updWeb(); u.url = u.web ? "" : IS_PC ? (a.exe || UPD_DEF.exe) : (a.apk || UPD_DEF.apk); u.mine = TZ_VER; }
    window.__tzUpdate = u;
    if (had !== (u || {}).ver) { if (window.__spRender) window.__spRender(); if (window.__tzmRender) window.__tzmRender(); }
    /* remind about a new version: once a day, for the 3 days after it came out (the shop owner), once for workers and buyers; stops when installed */
    if (u && updRemDue(u.ver, lsGet(K_ROLE) === "owner" && lsGet("tz-buyer") !== "1")) { lsSet("tz-upd-told", u.ver); setTimeout(updTell, 2500); }
    /* show the dot at once, even while the page waits to redraw (someone is typing) */
    var mb = document.querySelector(".me-btn"), dot = mb && mb.querySelector(".upd-dot");
    if (mb && u && !dot) { var i = document.createElement("i"); i.className = "upd-dot me-dot"; mb.insertBefore(i, mb.children[1] || null); }
  }
  /* one notice: a small bar while Tanza is open, a phone or Windows notification while it is in the background */
  function updTell() {
    var u = window.__tzUpdate; if (!u) return;
    if (document.hidden && !u.web) { try { window.__spNotify("🎉 Tanza " + u.ver, tr("A new version is ready. Open your profile to update."), 2); } catch (e) {} return; }
    updBar();
  }
  /* never in the middle of a sale, while typing, or over an open window */
  function updBusy() {
    var f = document.activeElement;
    return document.hidden || (f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)) || document.querySelector(".overlay,.sp-ov,.sp-lic-ov,.as-ov,.call-ov,.cam-ov,.meet-ov,.wn-ov,.tzm-pay,.tzm-pick,.tzm-shade,dialog[open]") || (lsGet("tz-buyer") !== "1" && document.querySelector(".login,.setup")) || (window.__tzSelling && window.__tzSelling());
  }
  function updBar() {
    if (!window.__tzUpdate || document.querySelector(".tz-updbar")) return;
    if (updBusy()) { setTimeout(updBar, 15000); return; }
    var u = window.__tzUpdate, b = document.createElement("div"); b.className = "tz-updbar"; b.setAttribute("role", "status");
    if (!document.getElementById("tz-updbar-css")) { var st = document.createElement("style"); st.id = "tz-updbar-css";
      st.textContent = ".tz-updbar{position:fixed;z-index:99995;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;align-items:center;gap:10px;box-sizing:border-box;width:max-content;max-width:calc(100vw - 20px);padding:8px 8px 8px 16px;border-radius:16px;background:#14307F;color:#fff;box-shadow:0 14px 36px rgba(0,0,0,.35);font-size:14px;animation:tzub .3s ease-out}[dir=rtl] .tz-updbar{padding:8px 16px 8px 8px}.tz-updbar span{min-width:0;line-height:1.3}.tz-updbar b,.tz-updbar small{display:block}.tz-updbar small{opacity:.85;font-size:12.5px}.tz-updbar button{flex:none;min-height:40px;border:0;border-radius:12px;font:inherit;font-weight:600;cursor:pointer}.tz-updbar .go{padding:0 16px;background:#F26A0F;color:#fff}.tz-updbar .no{width:40px;background:rgba(255,255,255,.16);color:#fff}@keyframes tzub{from{opacity:0;transform:translate(-50%,-16px)}}@media (prefers-reduced-motion:reduce){.tz-updbar{animation:none}}@media print{.tz-updbar{display:none}}"; document.head.appendChild(st); }
    b.innerHTML = '<span><b></b><small></small></span><button type="button" class="go"></button><button type="button" class="no">✕</button>';
    b.querySelector("b").textContent = tr("New version ready"); b.querySelector("small").textContent = "Tanza " + u.ver;
    b.querySelector(".go").textContent = tr("Update"); b.querySelector(".no").setAttribute("aria-label", tr("Close"));
    b.querySelector(".no").onclick = function () { b.remove(); };
    b.querySelector(".go").onclick = function () { b.remove(); var open = lsGet("tz-buyer") === "1" ? window.__tzmUpd : window.__tzUpdOpen; if (open) open(); };
    document.body.appendChild(b); setTimeout(function () { b.remove(); }, 20000);
  }
  /* are the files of this version ready to download? gives the version to offer, or "" */
  function updFiles(w) {
    if (updWeb() || lsGet("tz-upd-ok") === w.ver) return Promise.resolve(w.ver);
    return fetch(REL, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var v = String(j.tag_name || "").replace(/^v/, ""); if (verNum(v) >= verNum(w.ver)) lsSet("tz-upd-ok", w.ver); return v;
    }).catch(function () { return Date.now() - w.at > 45 * 60000 ? w.ver : ""; });
  }
  function updLook() {
    if (!verNum(TZ_VER)) return Promise.resolve();
    updAt = Date.now();
    return fetch(updWeb() ? "version.json" : SITE + "version.json", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      if (!j || verNum(j.ver) <= verNum(TZ_VER)) { UPDW = null; return; }
      return updFiles(j).then(function (v) { UPDW = verNum(v) > verNum(TZ_VER) ? { ver: v, at: +j.at || 0, news: j.news || [] } : null; });
    }).then(updApply);
  }
  function updListen() {
    if (updOn) return; updOn = true;
    var look = function () { if (Date.now() - updAt > 3600000) updLook().catch(function () { updAt = 0; }); };
    /* the developer's own message first, so a stopped notice is known before anything shows */
    if (updWeb()) setTimeout(look, 4000);
    else { var first = true, go = function () { if (first) { first = false; look(); } }; setTimeout(go, 8000); fs.doc("config/update").onSnapshot(function (d) { UPDA = d.exists ? d.data() || {} : {}; updApply(); go(); }, go); }
    setInterval(look, 30 * 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) look(); }); window.addEventListener("online", look);
  }
  window.__tzUpdListen = updListen;
  /* "Check for updates" in every profile: owner, worker and buyer */
  window.__tzCheckUpdate = function () {
    var ok = false, adm = updWeb() ? Promise.resolve() : fs.doc("config/update").get().then(function (d) { UPDA = d.exists ? d.data() || {} : {}; }).catch(function () {});
    return adm.then(updLook).then(function () { ok = true; }, function () {}).then(function () { updApply(); updListen(); return window.__tzUpdate ? { upd: window.__tzUpdate } : ok ? {} : { err: true }; });
  };

  function alertsSetup(ask) {
    var LN = plug("LocalNotifications");
    if (!LN) return Promise.resolve(false);
    if (alertReady && !ask) return alertReady;
    alertReady = (async function () {
      try {
        var p = await LN.checkPermissions();
        if (p.display !== "granted" && ask !== false) p = await LN.requestPermissions();
        if (p.display !== "granted") return false;
        try { await LN.createChannel({ id: "tanza-sound", name: tr("Tanza alerts with sound"), description: tr("Sales, chat, calls and subscription"), importance: 5, visibility: 1, vibration: true, lights: true }); } catch (e) {}
        var FS = plug("ForegroundService");
        if (FS) {
          /* quiet notice: lowest level, no sound, no icon at the top of the screen, and on newer phones it can be swiped away */
          try { await FS.createNotificationChannel({ id: "tanza-quiet", name: tr("Tanza running (quiet)"), description: tr("Keeps Tanza ready to alert you"), importance: 1 }); } catch (e) {}
          try { await FS.deleteNotificationChannel({ id: "tanza-run" }); } catch (e) {}
          try { await FS.startForegroundService({ id: 4242, title: "Tanza", body: tr("Tanza is on. You get alerts for sales, chat and calls."), smallIcon: "ic_stat_tanza", silent: true, notificationChannelId: "tanza-quiet" }); } catch (e) {}
          fsHideWhenPush(FS);
        }
        pushSetup();
        return true;
      } catch (e) { return false; }
    })();
    return alertReady;
  }
  window.__spAlertsSetup = alertsSetup;
  /* once instant push alerts work (they ring even when Tanza is closed), the "Tanza is on" notice is not needed:
     it stays a few seconds the first time so it is seen, then hides itself. Alerts keep coming by push. */
  var fsHid = false;
  function fsHideWhenPush(FS) {
    var seen = lsGet("tz-fs-seen") === "1", tries = 0;
    function look() {
      if (fsHid) return;
      if (window.__spPushLive && window.__spPushLive()) { fsHid = true; setTimeout(function () { FS.stopForegroundService().catch(function () {}); lsSet("tz-fs-seen", "1"); }, seen ? 1500 : 8000); return; }
      if (++tries < 20) setTimeout(look, 3000);
    }
    look();
  }
  /* ---------- instant push alerts (Firebase Cloud Messaging): they ring even when the app is closed ---------- */
  var PUSH = { tok: lsGet("sp-push-tok") || "", live: false, on: null, who: "", cbs: [] };
  function pushId(t) { return String(t).slice(-60).replace(/[^A-Za-z0-9_-]/g, "_"); }
  function pushSetup() {
    var PN = plug("PushNotifications"); if (!PN || PUSH.on) return PUSH.on;
    PUSH.on = fetch("push.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(async function (cfg) {
      if (!cfg || !cfg.on) return false;
      try {
        try { await PN.createChannel({ id: "tanza-sound", name: tr("Tanza alerts with sound"), description: tr("Sales, chat, calls and subscription"), importance: 5, visibility: 1, vibration: true, lights: true }); } catch (e) {}
        var p = await PN.checkPermissions(); if (p.receive !== "granted") p = await PN.requestPermissions(); if (p.receive !== "granted") return false;
        await PN.addListener("registration", function (t) { if (!t || !t.value) return; PUSH.tok = t.value; lsSet("sp-push-tok", t.value); pushSave(); PUSH.cbs.forEach(function (f) { try { f(t.value); } catch (e) {} }); });
        await PN.addListener("registrationError", function () {});
        await PN.addListener("pushNotificationActionPerformed", function (a) {
          var d = (a && a.notification && a.notification.data) || {};
          try { if (lsGet("tz-buyer") === "1") return; if (d.k === "order" || d.k === "mchat") location.hash = "orders"; else if (d.k === "team" || d.k === "call" || d.k === "meet") { if (window.__tzOpenChat) window.__tzOpenChat(d.k === "team" ? d.c : ""); else location.hash = "chat"; } else if (d.k === "support") { if (typeof supDialog === "function") supDialog("chat"); } } catch (e) {}
        });
        await PN.register();
        pushUrl();
        return true;
      } catch (e) { return false; }
    });
    return PUSH.on;
  }
  function pushSave() {
    if (!PUSH.tok || !T || lsGet("tz-buyer") === "1") return;
    var w = PUSH.who || "owner", L = curLang(), key = T + "|" + w + "|" + PUSH.tok + "|r1|" + L;
    if (lsGet("sp-push-saved") === key) return;
    fs.doc("tenants/" + T + "/push/" + pushId(PUSH.tok)).set({ t: PUSH.tok, w: w, rv: 1, l: L, at: Date.now(), dev: String(navigator.userAgent || "").slice(0, 90) }).then(function () { lsSet("sp-push-saved", key); }).catch(function () {});
  }
  setInterval(pushSave, 60000); /* the language picked on this phone goes with its alerts */
  /* the page says who uses this phone (owner or a worker), so alerts reach the right person */
  window.__spPushWho = function (w) { w = w || "owner"; if (w === PUSH.who) return; PUSH.who = w; pushSave(); };
  /* the buyer app asks for the token to save it in the buyer's profile */
  window.__tzPushTok = function (cb) { if (PUSH.tok) cb(PUSH.tok); PUSH.cbs.push(cb); };
  window.__spPushLive = function () { return PUSH.live && !!PUSH.tok; };
  /* after writing something, ask the free push server to ring the other phones. It reads the document with our
     own sign-in, so it can only ring for things we really wrote and may see. */
  PUSH.url = lsGet("sp-push-url") || "";
  function pushUrl() { if (PUSH.urlP) return PUSH.urlP; PUSH.urlP = authReady.then(function () { return fs.doc("config/push").get(); }).then(function (s) { var d = s.exists ? s.data() : {}; PUSH.url = /^https:\/\/[a-z0-9.-]+\.workers\.dev\/?$/.test(d.url || "") ? d.url : ""; PUSH.live = !!(d.live && PUSH.url); lsSet("sp-push-url", PUSH.url); return PUSH.url; }).catch(function () { return PUSH.url; }); return PUSH.urlP; }
  function pushEv(e, path, extra) {
    return pushUrl().then(function (u) {
      var cu = auth.currentUser; if (!u || !cu) return;
      return cu.getIdToken().then(function (tok) { return fetch(u, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify(Object.assign({ e: e, path: path }, extra || {})) }); });
    }).catch(function () {});
  }
  window.__tzPushEv = function (e, path, extra) { setTimeout(function () { pushEv(e, path, extra); }, 400); };
  window.__tzPushT = function (e, rel, extra) { if (T) window.__tzPushEv(e, "tenants/" + T + "/" + String(rel).replace(/^\/+/, ""), extra); };
  setTimeout(pushUrl, 4000);
  /* ---------- free background check: Android wakes runners/check.js about every 15 minutes, even when Tanza is closed ---------- */
  var BG_L = ["New order", "Customer says they paid", "The customer cancelled.", "Customer", "Missed call", "New message from Tanza", "New message", "more", "Your order was updated"];
  var BG_ST = { accepted: "Your order was accepted", ready: "Your order is ready", done: "Your order is complete", cancelled: "Your order was cancelled" };
  function bgSync() {
    var BR = plug("BackgroundRunner"); if (!BR) return;
    var u = auth.currentUser; if (!u || !u.refreshToken || !CFG.apiKey) return;
    var buyer = lsGet("tz-buyer") === "1", info = (!buyer && window.__spBgInfo && window.__spBgInfo()) || {}, L = {};
    BG_L.forEach(function (k) { L[k] = tr(k); }); Object.keys(BG_ST).forEach(function (k) { L["st_" + k] = tr(BG_ST[k]); });
    L.upd = tr("A new version is ready. Open your profile to update.");
    var c = { k: CFG.apiKey, p: CFG.projectId, rt: u.refreshToken, L: L, X: (!buyer && window.__spLogWords && window.__spLogWords()) || [], ver: TZ_VER, ut: lsGet("tz-upd-told") || "", ur: lsGet("tz-upd-rem") || "" };
    if (buyer) { c.buyer = u.uid; c.bo = (window.__tzmBg && window.__tzmBg()) || { o: [], s: [] }; }
    else if (T && info.sid && lsGet("sp-alerts-off") !== "1") { c.T = T; c.sid = info.sid; c.pub = info.pub || ""; c.who = info.who || "owner"; c.rem = info.rem || []; c.ns = info.ns || []; c.nsT = info.nsT || ""; c.nsB = info.nsB || ""; c.ao = info.ao || []; c.aoT = info.aoT || ""; c.aoB = info.aoB || ""; }
    else return;
    BR.dispatchEvent({ label: "com.tanza.check", event: "sync", details: { c: JSON.stringify(c), t: Date.now() } }).catch(function () {});
  }
  window.__spBgSync = bgSync;
  /* Reply from the notification: the phone keeps what it needs to send a reply by itself
     (the sign-in, the push server and the name to show), in the same private store as the background check. */
  var RME = {}; try { RME = JSON.parse(lsGet("tz-r-me") || "{}") || {}; } catch (e) { RME = {}; }
  var rSent = "", rT = 0;
  function replySync() {
    var BR = plug("BackgroundRunner"); if (!BR) return;
    var u = auth.currentUser; if (!u || !u.refreshToken || !CFG.apiKey) return;
    var L = {}; ["You", "Reply", "Type a reply…", "Sent", "Not sent"].forEach(function (k) { L[k] = k === "Sent" ? tr("Sent") + " ✓" : k === "Not sent" ? tr("Not sent. Check the internet and try again.") : tr(k); });
    var r = JSON.stringify({ k: CFG.apiKey, p: CFG.projectId, rt: u.refreshToken, push: PUSH.url || "", me: RME, L: L });
    if (r === rSent) return; rSent = r;
    BR.dispatchEvent({ label: "com.tanza.check", event: "reply", details: { r: r } }).catch(function () { rSent = ""; });
  }
  window.__tzReplyMe = function (k, o) {
    var j = JSON.stringify(o || {}); if (JSON.stringify(RME[k] || {}) === j) return;
    RME[k] = o; lsSet("tz-r-me", JSON.stringify(RME)); clearTimeout(rT); rT = setTimeout(replySync, 1500);
  };
  if (plug("BackgroundRunner")) { setTimeout(replySync, 6000); setInterval(replySync, 60000); }
  if (plug("BackgroundRunner")) { setTimeout(bgSync, 8000); setInterval(bgSync, 120000); document.addEventListener("visibilitychange", function () { bgSync(); }); }
  /* the owner's picture, small, so Tanza sees who they talk to */
  window.__spSetPic = function (url, id) { if (!T || !url || url.length > 60000 || lsGet("sp-pic-id") === T + id) return; fs.doc("tenants/" + T).set({ pic: url }, { merge: true }).then(function () { lsSet("sp-pic-id", T + id); }).catch(function () {}); };
  window.__spAlertsNative = function () { return !!plug("LocalNotifications"); };
  function away() { return document.hidden || (IS_PC && !document.hasFocus()); }
  /* returns true when the phone or PC app showed it, so the page doesn't show it again */
  window.__spNotify = function (title, body, always) {
    if (!always && !away()) return !!plug("LocalNotifications") || IS_PC;
    if (PUSH.live && PUSH.tok && document.hidden && always !== 2) return true; /* the server already rings this phone, don't ring twice */
    var LN = plug("LocalNotifications");
    if (LN) {
      alertsSetup(false).then(function (ok) {
        if (!ok) return;
        LN.schedule({ notifications: [{ id: (alertNo++ % 100000) + 1, title: String(title || "Tanza"), body: String(body || ""), channelId: "tanza-sound", smallIcon: "ic_stat_tanza", iconColor: "#F26B1D", autoCancel: true }] }).catch(function () {});
      });
      return true;
    }
    if (IS_PC && "Notification" in window) {
      try { var n = new Notification(String(title || "Tanza"), { body: String(body || ""), icon: "icon-192.png" }); n.onclick = function () { try { if (window.tanzaPC) window.tanzaPC.show(); window.focus(); } catch (e) {} }; } catch (e) {}
      return true;
    }
    return false;
  };

  /* ---------- duty reminders: set as phone alarms, so they ring before work even when Tanza is closed or offline ---------- */
  var dutyBusy = false, dutyNext = null;
  window.__spDutyAlarms = function (list) {
    var LN = plug("LocalNotifications"); if (!LN) return;
    if (dutyBusy) { dutyNext = list; return; }
    dutyBusy = true;
    (async function () {
      var old = {}; try { old = JSON.parse(lsGet("tz-duty-al") || "{}") || {}; } catch (e) {}
      if (lsGet("sp-alerts-off") === "1" || lsGet("tz-buyer") === "1") list = [];
      if (!list.length && !(old.l || []).length) return;
      /* exact time only where the phone already allows it: asking would open the phone's settings by itself */
      var exact = false; try { exact = (await LN.checkExactNotificationSetting()).exact_alarm === "granted"; } catch (e) {}
      var sig = JSON.stringify([exact, list]); if (old.sig === sig) return;
      if (list.length && !(await alertsSetup(false))) return;
      var now = Date.now(), ids = list.map(function (x) { return { id: (x.k === "out" ? 30000000 : 20000000) + Math.floor(x.at / 60000) % 10000000, at: x.at }; }), keep = {};
      ids.forEach(function (x) { keep[x.id] = 1; });
      var gone = (old.l || []).filter(function (x) { return x.at > now && !keep[x.id]; });
      if (gone.length) await LN.cancel({ notifications: gone.map(function (x) { return { id: x.id }; }) });
      if (list.length) await LN.schedule({ notifications: list.map(function (x, i) { return { id: ids[i].id, title: x.t, body: x.b, channelId: "tanza-sound", smallIcon: "ic_stat_tanza", iconColor: "#F26B1D", autoCancel: true, isExactNotification: exact, schedule: { at: new Date(x.at), allowWhileIdle: true } }; }) });
      lsSet("tz-duty-al", JSON.stringify({ sig: sig, l: ids }));
    })().catch(function () {}).then(function () { dutyBusy = false; if (dutyNext) { var n = dutyNext; dutyNext = null; window.__spDutyAlarms(n); } });
  };

  /* ---------- talk to Tanza (the developer) and pay for the subscription ---------- */
  /* ---------- voice and video calls between a business and Tanza (support), inside the app ---------- */
  function TzSupCall(o) {
    var tr = o.tr || function (s) { return s; }, C = null, seen = {};
    var ICE = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"] }];
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function ref(T, id) { return o.fs.doc("tenants/" + T + "/scall/" + id); }
    function say(t) { if (o.toast) o.toast(t); else alert(t); }
    function css() {
      if (document.getElementById("tzc-css")) return;
      var s = document.createElement("style"); s.id = "tzc-css";
      s.textContent = ".tzc-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(8,18,40,.86);display:flex;align-items:center;justify-content:center;font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#fff}" +
        ".tzc{position:relative;width:min(92vw,380px);padding:28px 18px 22px;border-radius:24px;background:linear-gradient(160deg,#173a8a,#0d1f4d);text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.45)}" +
        ".tzc.v{width:min(96vw,720px);height:min(86vh,560px);padding:0;overflow:hidden;background:#000}.tzc-rv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}.tzc-lv{position:absolute;right:12px;top:12px;width:28%;max-width:170px;border-radius:12px;border:2px solid rgba(255,255,255,.7);background:#222;z-index:2}" +
        ".tzc-top{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:6px}.tzc.v .tzc-top{position:absolute;left:12px;top:12px;align-items:flex-start;text-shadow:0 1px 3px #000}.tzc.v .tzc-top img,.tzc.v .tzc-av{display:none}" +
        ".tzc-top img,.tzc-av{width:92px;height:92px;border-radius:50%;object-fit:cover;background:#2f6bff;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:700;margin-bottom:6px;animation:tzcp 1.6s infinite}.tzc-top b{font-size:20px}.tzc-st{opacity:.85}" +
        "@keyframes tzcp{0%{box-shadow:0 0 0 0 rgba(255,255,255,.35)}100%{box-shadow:0 0 0 22px rgba(255,255,255,0)}}" +
        ".tzc-btns{position:relative;z-index:2;display:flex;justify-content:center;gap:14px;margin-top:22px;flex-wrap:wrap}.tzc.v .tzc-btns{position:absolute;left:0;right:0;bottom:16px}" +
        ".tzc-b{display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;color:#fff;font:inherit;font-size:12px;cursor:pointer}.tzc-b i{font-style:normal;width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;background:rgba(255,255,255,.18)}" +
        ".tzc-b.yes i{background:#1f9d55}.tzc-b.no i,.tzc-b.hang i{background:#d64545}.tzc-b.on i{background:#fff;color:#000}";
      document.head.appendChild(s);
    }
    function btn(k, i, l, on) { return '<button type="button" class="tzc-b ' + k + (on ? " on" : "") + '" data-tzc="' + k + '"><i>' + i + '</i><span>' + esc(l) + '</span></button>'; }
    function clock() { if (!C || !C.start) return "0:00"; var s = Math.floor((Date.now() - C.start) / 1000); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
    setInterval(function () { var e = document.querySelector(".tzc-t"); if (e) e.textContent = clock(); }, 1000);
    function ui() {
      css(); var ov = document.querySelector(".tzc-ov");
      if (!C) { if (ov) ov.remove(); return; }
      if (!ov) { ov = document.createElement("div"); ov.className = "tzc-ov"; document.body.appendChild(ov); ov.addEventListener("click", onClick); }
      var st = C.state === "incoming" ? tr(C.video ? "is video calling you…" : "is calling you…") : C.state === "calling" ? tr("Calling…") : C.state === "connecting" ? tr("Connecting…") : C.state === "live" ? '<span class="tzc-t">' + clock() + '</span>' : esc(C.msg || tr("Call ended"));
      var vid = C.video && C.state !== "incoming" && C.state !== "over", hasCam = C.stream && C.stream.getVideoTracks().length;
      ov.innerHTML = '<div class="tzc' + (vid ? " v" : "") + '" role="dialog" aria-modal="true">' + (vid ? '<video class="tzc-rv" autoplay playsinline></video><video class="tzc-lv" autoplay playsinline muted></video>' : "") +
        '<div class="tzc-top">' + (C.photo ? '<img src="' + esc(C.photo) + '" alt="">' : '<span class="tzc-av">' + esc((C.other || "?").charAt(0).toUpperCase()) + '</span>') + '<b>' + esc(C.other || "") + '</b><span class="tzc-st">' + st + '</span></div>' +
        '<div class="tzc-btns">' + (C.state === "incoming" ? btn("no", "📵", tr("Decline")) + btn("yes", C.video ? "🎥" : "📞", tr("Answer")) :
          C.state === "over" ? btn("close", "✕", tr("Close")) :
          btn("mute", C.muted ? "🔇" : "🎙️", tr(C.muted ? "Unmute" : "Mute"), C.muted) + (hasCam ? btn("cam", "📷", tr(C.camOff ? "Camera on" : "Camera off"), C.camOff) : "") + btn("hang", "📵", tr("End call"))) + '</div></div>';
      paint();
    }
    function paint() {
      if (!C) return; var rv = document.querySelector(".tzc-rv"), lv = document.querySelector(".tzc-lv");
      if (lv && C.stream && lv.srcObject !== C.stream) lv.srcObject = C.stream;
      if (rv && C.remote && rv.srcObject !== C.remote) { rv.srcObject = C.remote; rv.play().catch(function () {}); }
    }
    function ring(on) { if (!C) return; clearInterval(C.ringT); C.ringT = null; if (on) { var n = 0; C.ringT = setInterval(function () { try { if (o.beep) o.beep(n % 2 === 0); } catch (e) {} n++; }, 1000); } }
    async function media(video) {
      var a = { echoCancellation: true, noiseSuppression: true };
      if (video) { try { return await navigator.mediaDevices.getUserMedia({ audio: a, video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } }); } catch (e) { say(tr("The camera could not start. Using voice only.")); } }
      try { return await navigator.mediaDevices.getUserMedia({ audio: a, video: false }); } catch (e) { say(tr("Allow the microphone to make calls.")); return null; }
    }
    function peer() {
      var pc = new RTCPeerConnection({ iceServers: ICE });
      pc.ontrack = function (ev) {
        if (!C) return; C.remote = ev.streams[0];
        if (!C.video) { var a = document.getElementById("tzc-audio"); if (!a) { a = document.createElement("audio"); a.id = "tzc-audio"; a.autoplay = true; a.setAttribute("playsinline", ""); document.body.appendChild(a); } a.srcObject = C.remote; a.play().catch(function () {}); }
        paint();
      };
      pc.onconnectionstatechange = function () {
        if (!C || C.pc !== pc) return;
        if (pc.connectionState === "connected" && C.state !== "live") { C.state = "live"; C.start = Date.now(); clearTimeout(C.failT); ui(); }
        else if (pc.connectionState === "failed") end(tr("Could not connect. The internet may be blocking calls. Try again or use a phone call."), 12000);
      };
      return pc;
    }
    function sendC(c, field, cand) { var x = {}; x[field + ".k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)] = cand; ref(c.T, c.id).update(x).catch(function () {}); }
    function cands(field) {
      var c = C; c.q = c.q || [];
      c.pc.onicecandidate = function (ev) { if (!ev.candidate || C !== c) return; var j = ev.candidate.toJSON(); if (!c.ready) c.q.push(j); else sendC(c, field, j); };
    }
    function flush(c, field) { c.ready = true; (c.q || []).forEach(function (j) { sendC(c, field, j); }); c.q = []; }
    function addC(c, d) {
      var cs = d[c.mine ? "cb" : "ca"] || {};
      if (c.pc && c.pc.remoteDescription) Object.keys(cs).forEach(function (k) { if (c.got[k]) return; c.got[k] = 1; c.pc.addIceCandidate(cs[k]).catch(function () {}); });
    }
    function failLater(c) { c.failT = setTimeout(function () { if (C === c && c.state === "connecting") end(tr("Could not connect. The internet may be blocking calls. Try again or use a phone call."), 12000); }, 25000); }
    function watch() {
      var c = C;
      c.unsub = ref(c.T, c.id).onSnapshot(function (s) {
        if (C !== c) return; var d = s.data(); if (!d) return; c.last = d;
        if (c.mine && d.answer && !c.answered) { c.answered = true; c.state = "connecting"; ring(false); clearTimeout(c.noAns); ui(); c.pc.setRemoteDescription(d.answer).then(function () { addC(c, c.last); }).catch(function () {}); failLater(c); }
        addC(c, d);
        if (d.status === "declined") end(tr("Busy. They declined the call."));
        else if (d.status === "ended") end(tr("Call ended"));
        else if (d.status === "missed" && !c.mine) end(tr("Missed call"));
      }, function () {});
    }
    async function call(T, video, otherName, photo) {
      if (C || !T) return;
      if (!window.RTCPeerConnection || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say(tr("This device cannot make calls inside the app. Use a phone call.")); return; }
      var stream = await media(video); if (!stream) return;
      var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7), vid = stream.getVideoTracks().length > 0;
      C = { T: T, id: id, mine: true, state: "calling", stream: stream, got: {}, video: vid, other: otherName || "", photo: photo || "" }; var c = C;
      c.pc = peer(); stream.getTracks().forEach(function (t) { c.pc.addTrack(t, stream); }); cands("ca"); ui(); ring(true);
      try {
        var off = await c.pc.createOffer(); await c.pc.setLocalDescription(off);
        await ref(T, id).set({ id: id, from: o.me, fn: o.name(), status: "ringing", t: Date.now(), video: vid, offer: { type: off.type, sdp: off.sdp }, ca: {}, cb: {} });
        try { if (window.__tzPushEv) window.__tzPushEv("scall", "tenants/" + T + "/scall/" + id); } catch (e) {}
        if (C !== c) return; flush(c, "ca"); watch();
        o.fs.doc("tenants/" + T).set({ ring: { id: id, t: Date.now(), from: o.me, video: vid, fn: o.name() } }, { merge: true }).catch(function () {});
      } catch (e) { end(tr("Could not start the call. Check the internet and try again."), 8000); return; }
      c.noAns = setTimeout(function () { if (C === c && c.state === "calling") { ref(T, id).update({ status: "missed" }).catch(function () {}); if (o.onLog) o.onLog(T, tr("Missed call")); end(tr("No answer")); } }, 40000);
    }
    async function incoming(T, id, otherName, photo) {
      if (!T || !id || seen[id]) return; seen[id] = 1;
      var s; try { s = await ref(T, id).get(); } catch (e) { return; }
      var d = s.exists ? s.data() : null; if (!d || d.status !== "ringing" || d.from === o.me || Date.now() - (d.t || 0) > 45000) return;
      if (C) { ref(T, id).update({ status: "declined" }).catch(function () {}); return; }
      C = { T: T, id: id, mine: false, state: "incoming", offer: d.offer, got: {}, video: !!d.video, other: otherName || d.fn || "", photo: photo || "" }; var c = C;
      ui(); ring(true);
      if (o.notify) o.notify(c.other || "Tanza", tr(c.video ? "is video calling you…" : "is calling you…"));
      c.unsub = ref(T, id).onSnapshot(function (x) { var y = x.data(); if (C === c && c.state === "incoming" && y && y.status !== "ringing") end(tr("Missed call")); }, function () {});
      c.noAns = setTimeout(function () { if (C === c && c.state === "incoming") end(tr("Missed call")); }, 45000);
    }
    async function accept() {
      var c = C; if (!c || c.state !== "incoming") return;
      ring(false); clearTimeout(c.noAns); if (c.unsub) { c.unsub(); c.unsub = null; }
      var stream = await media(c.video); if (!stream) { decline(); return; }
      if (C !== c) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      c.stream = stream; c.pc = peer(); c.state = "connecting"; ui();
      stream.getTracks().forEach(function (t) { c.pc.addTrack(t, stream); }); cands("cb");
      try {
        await c.pc.setRemoteDescription(c.offer); var ans = await c.pc.createAnswer(); await c.pc.setLocalDescription(ans);
        await ref(c.T, c.id).update({ answer: { type: ans.type, sdp: ans.sdp }, status: "accepted" });
      } catch (e) { end(tr("Could not connect. The internet may be blocking calls. Try again or use a phone call."), 12000); return; }
      flush(c, "cb"); watch(); failLater(c);
    }
    function decline() { if (!C) return; ref(C.T, C.id).update({ status: "declined" }).catch(function () {}); end("", 0, true); }
    function end(msg, keep, quiet) {
      var c = C; if (!c || c.state === "over") return;
      ring(false); clearTimeout(c.noAns); clearTimeout(c.failT);
      try { if (c.unsub) c.unsub(); } catch (e) {}
      try { if (c.pc) c.pc.close(); } catch (e) {}
      if (c.stream) c.stream.getTracks().forEach(function (t) { t.stop(); });
      var a = document.getElementById("tzc-audio"); if (a) { a.srcObject = null; a.remove(); }
      if (c.state === "live" || c.state === "connecting" || c.state === "calling") ref(c.T, c.id).update({ status: "ended" }).catch(function () {});
      var dur = c.start ? clock() : "";
      if (c.mine && c.start && o.onLog) o.onLog(c.T, (c.video ? tr("Video call") : tr("Call")) + " · " + dur);
      if (quiet) { C = null; ui(); return; }
      c.state = "over"; c.msg = (msg || tr("Call ended")) + (dur ? " · " + dur : ""); c.pc = null; c.stream = null; c.unsub = null; ui();
      setTimeout(function () { if (C === c) { C = null; ui(); } }, keep || 4000);
    }
    function onClick(ev) {
      var b = ev.target.closest("[data-tzc]"); if (!b || !C) return; var k = b.getAttribute("data-tzc");
      if (k === "yes") accept(); else if (k === "no") decline(); else if (k === "hang") end(tr("Call ended"));
      else if (k === "close") { C = null; ui(); }
      else if (k === "mute" && C.stream) { C.muted = !C.muted; C.stream.getAudioTracks().forEach(function (t) { t.enabled = !C.muted; }); ui(); }
      else if (k === "cam" && C.stream) { C.camOff = !C.camOff; C.stream.getVideoTracks().forEach(function (t) { t.enabled = !C.camOff; }); ui(); }
    }
    return { call: call, incoming: incoming, busy: function () { return !!C; } };
  }
  /* pictures and files in support messages: a picture is made small, a file must be under 700 KB (one message holds up to 1 MB) */
  function tzAttach(file, tr) {
    tr = tr || function (s) { return s; };
    return new Promise(function (res, rej) {
      if (!file) return rej(new Error(tr("No file")));
      var rd = new FileReader();
      rd.onerror = function () { rej(new Error(tr("Could not read the file."))); };
      if (/^image\/(png|jpe?g|webp|gif|bmp)$/i.test(file.type)) {
        rd.onload = function () {
          var im = new Image();
          im.onload = function () {
            var mx = 1600, w = im.width, h = im.height, k = Math.min(1, mx / Math.max(w, h)), cv = document.createElement("canvas");
            cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
            var q = 0.88, url = cv.toDataURL("image/jpeg", q);
            while (url.length > 650000 && q > 0.3) { q -= 0.12; url = cv.toDataURL("image/jpeg", q); }
            if (url.length > 900000) return rej(new Error(tr("This picture is too big.")));
            res({ img: url });
          };
          im.onerror = function () { rej(new Error(tr("Could not read the file."))); };
          im.src = rd.result;
        };
      } else {
        if (file.size > 700000) return rej(new Error(tr("The file is too big. Send files smaller than 700 KB, or send it by WhatsApp or email.")));
        rd.onload = function () { res({ file: { n: String(file.name || "file").slice(0, 120), t: file.type || "application/octet-stream", s: file.size, d: rd.result } }); };
      }
      rd.readAsDataURL(file);
    });
  }
  function tzAttHTML(m, esc, tr) {
    if (!document.getElementById("tza-css")) { var st = document.createElement("style"); st.id = "tza-css"; st.textContent = ".tz-att-img{display:block;margin:0 0 4px}.tz-att-img img{display:block;max-width:220px;max-height:260px;border-radius:10px;object-fit:cover}.tz-att-file{display:flex;flex-direction:column;gap:2px;padding:8px 10px;margin:0 0 4px;border-radius:10px;background:rgba(127,127,127,.15);color:inherit;text-decoration:none;max-width:240px}.tz-att-file b{word-break:break-all}.tz-att-file small{opacity:.75}.sp-send .sp-att{flex:0 0 auto;width:auto;padding:0 12px;font-size:20px}"; document.head.appendChild(st); }
    var h = "";
    if (m.img && /^data:image\//.test(m.img)) h += '<a class="tz-att-img" href="#" data-tzimg="1"><img src="' + esc(m.img) + '" alt=""></a>';
    if (m.file && m.file.d && /^data:/.test(m.file.d)) { var kb = Math.max(1, Math.round((m.file.s || 0) / 1024)); h += '<a class="tz-att-file" href="' + esc(m.file.d) + '" download="' + esc(m.file.n || "file") + '">📄 <b>' + esc(m.file.n || "file") + '</b><small>' + kb + ' KB · ' + esc(tr("Download")) + '</small></a>'; }
    return h;
  }
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("[data-tzimg]"); if (!a) return; ev.preventDefault();
    var src = a.querySelector("img").src, ov = document.createElement("div");
    ov.className = "tz-lb"; ov.style.cssText = "position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.9);display:flex;align-items:center;justify-content:center;padding:16px;cursor:zoom-out";
    ov.innerHTML = '<img src="' + src + '" style="max-width:100%;max-height:100%;border-radius:8px" alt=""><a href="' + src + '" download="Tanza-picture.jpg" style="position:absolute;bottom:18px;left:50%;transform:translateX(-50%);background:#fff;color:#000;padding:10px 18px;border-radius:999px;text-decoration:none;font:600 14px system-ui">⬇ Save</a>';
    ov.addEventListener("click", function (e) { if (!e.target.closest("a")) ov.remove(); });
    document.body.appendChild(ov);
  });
  var SC = TzSupCall({ fs: fs, me: "shop", tr: tr,
    name: function () { return SUP.shopName || lsGet("sp-myname") || tr("Business"); },
    beep: function () { try { if (window.__spBeep) window.__spBeep(); } catch (e) {} },
    toast: function (t) { phoneToast(t); },
    notify: function (t, b) { try { window.__spNotify(t, b, true); } catch (e) {} },
    onLog: function (T0, t) { supSend({ text: "📞 " + t }).catch(function () {}); } });
  var callUnsub = null;
  function callListen() {
    if (callUnsub || !T) return;
    try { callUnsub = fs.collection("tenants/" + T + "/scall").orderBy("t").limitToLast(3).onSnapshot(function (s) {
      s.docChanges().forEach(function (ch) { var d = ch.doc.data() || {}; if (ch.type !== "removed" && d.from === "dev" && d.status === "ringing" && Date.now() - (d.t || 0) < 45000) { var sl = (lic && lic.seller) || {}; SC.incoming(T, ch.doc.id, sl.name || "Tanza", sl.photo || ""); } });
    }, function () {}); } catch (e) {}
  }
  window.__spCallTanza = function (video) { if (!T) return; var sl = (lic && lic.seller) || {}; SC.call(T, !!video, sl.name || "Tanza", sl.photo || ""); };
  var SUP = { list: [], unsub: null, seen: +(lsGet("sp-sup-seen") || 0), panel: null, nShops: +(lsGet("sp-nshops") || 1) || 1 };
  function supAt(m) { return m.at && m.at.toMillis ? m.at.toMillis() : (m.t || Date.now()); }
  function money(n, cur) { var v = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","), c = cur || "TSh"; return lic && lic.seller && lic.seller.curPos === "after" ? v + " " + c : c + " " + v; }
  function price(sl, months, n) {
    var p1 = +sl.price1 || 0, px = sl.priceX === "" || sl.priceX == null ? p1 : +sl.priceX || 0;
    var per = p1 + Math.max(0, n - 1) * px, tot = per * months;
    if (months >= 12 && +sl.disc12) tot = tot * (1 - (+sl.disc12) / 100);
    else if (months >= 6 && +sl.disc6) tot = tot * (1 - (+sl.disc6) / 100);
    return Math.round(tot);
  }
  function supListen() {
    if (SUP.unsub || !T) return;
    try {
      SUP.unsub = fs.collection("tenants/" + T + "/support").orderBy("at").limitToLast(80).onSnapshot(function (s) {
        var first = !SUP.loaded; SUP.loaded = true;
        SUP.list = s.docs.map(function (d) { var x = d.data() || {}; x.id = d.id; return x; });
        var fresh = SUP.list.filter(function (m) { return m.from === "dev" && supAt(m) > SUP.seen; });
        if (fresh.length && !first) {
          var m = fresh[fresh.length - 1], muted = lsGet("sp-sup-mute") === "1";
          if (!muted) { window.__spNotify("Tanza", m.text || tr("New message from Tanza"), true); try { if (window.__spBeep) window.__spBeep(); } catch (e) {} }
          if (m.kind === "ok") licCheck();
          if (!SUP.panel) phoneToast("Tanza: " + (m.text || ""));
        }
        if (fresh.some(function (m) { return m.kind === "ok"; })) licCheck();
        paintSupBadge(); if (SUP.panel) SUP.panel.paint();
      }, function () {});
    } catch (e) {}
  }
  function supUnread() { return SUP.list.filter(function (m) { return m.from === "dev" && supAt(m) > SUP.seen; }).length; }
  window.__spSupUnread = supUnread;
  window.__spSupList = function () { return SUP.list; }; window.__spSupSend = function (b) { return supSend(b); };
  function paintSupBadge() { try { if (window.__spRender && supUnread() !== SUP.lastBadge) { SUP.lastBadge = supUnread(); window.__spRender(); } } catch (e) {} }
  function supMarkSeen() { var last = 0; SUP.list.forEach(function (m) { if (m.from === "dev") last = Math.max(last, supAt(m)); }); if (last > SUP.seen) { SUP.seen = last; lsSet("sp-sup-seen", String(last)); paintSupBadge(); if (T) fs.doc("tenants/" + T).set({ supSeen: last }, { merge: true }).catch(function () {}); } }
  async function supSend(body) {
    var who = lsGet(K_ROLE) === "worker" ? "worker" : "owner";
    var nm = SUP.shopName || lsGet("sp-myname") || "";
    var doc = Object.assign({ at: firebase.firestore.FieldValue.serverTimestamp(), t: Date.now(), from: "shop", who: who, name: nm }, body);
    var ref = fs.collection("tenants/" + T + "/support").doc();
    var w1 = ref.set(doc); w1.then(function () { if (window.__tzPushEv) window.__tzPushEv("sup", "tenants/" + T + "/support/" + ref.id); }).catch(function () {});
    var w2 = fs.doc("tenants/" + T).set({ sup: { at: firebase.firestore.FieldValue.serverTimestamp(), last: String(body.text || "").slice(0, 140), unread: true, pay: body.kind === "pay" ? true : (SUP.list.some(function (m) { return m.kind === "pay" && m.status === "pending"; })) }, nm: nm || null, ph: body.phone || lsGet("sp-payphone") || null }, { merge: true });
    await Promise.race([Promise.all([w1, w2]), new Promise(function (r) { setTimeout(r, 4000); })]);
    return ref.id;
  }
  /* the owner deleted one shop for good: tell the developer's admin app */
  window.__tzShopGone = function (sid, name) { if (!T) return; var g = {}; g[sid] = { n: String(name || ""), at: Date.now() };
    fs.doc("tenants/" + T).set({ gone: g }, { merge: true }).catch(function () {}); setTimeout(function () { countShops(); }, 5000); };
  async function countShops() {
    try {
      var s = await fs.collection("tenants/" + T + "/shops").get(), n = 0, names = [], own = "", ph = "", place = "";
      s.docs.forEach(function (d) { var x = d.data() || {}; if (x.deleted) return; n++; var st = x.settings || {}; if (st.shopName) names.push(st.shopName); if (!own && st.owner) own = st.owner; if (!ph && st.phone) ph = st.phone; if (!place && (st.city || st.location)) place = [st.location, st.city].filter(Boolean).join(", "); });
      if (n) { SUP.nShops = n; lsSet("sp-nshops", String(n)); SUP.shopName = names.join(" · "); lsSet("sp-shopname", SUP.shopName); }
      var t = await fs.doc("tenants/" + T).get(); var td = t.exists ? t.data() : {};
      if (+td.supSeen > SUP.seen) { SUP.seen = +td.supSeen; lsSet("sp-sup-seen", String(SUP.seen)); paintSupBadge(); }
      /* tell the developer this business is still in use (at most every 6 hours) */
      if (!(+td.la > Date.now() - 6 * 3600000)) fs.doc("tenants/" + T).set({ la: Date.now(), lr: lsGet(K_ROLE) === "worker" ? "worker" : "owner" }, { merge: true }).catch(function () {});
      if (n && (td.n !== n || td.nm !== SUP.shopName || (own && td.own !== own) || (ph && td.oph !== ph) || (place && td.pl !== place))) fs.doc("tenants/" + T).set({ n: n, nm: SUP.shopName, own: own || td.own || null, oph: ph || td.oph || null, pl: place || td.pl || null }, { merge: true }).catch(function () {});
    } catch (e) {}
  }
  SUP.shopName = lsGet("sp-shopname") || "";
  function supDialog(tab, locked) {
    addCss(); supListen();
    var old = document.querySelector(".sp-sup-ov"); if (old) old.remove();
    var ov = document.createElement("div"); ov.className = "sp-ov sp-sup-ov"; ov.style.background = "rgba(15,36,102,.88)"; ov.style.zIndex = "100000";
    var sl = (lic && lic.seller) || {}, phone = String(sl.phone || "").trim(), digits = phone.replace(/[^0-9]/g, "");
    var mode = tab || "chat", plan = 1, again = false;
    ov.innerHTML = '<div class="sp-card sp-sup" data-tzr="sup"><div class="sp-sup-h">' + LOGO + '<div><h1>' + tr("Tanza help and payments") + '</h1><div class="sp-sup-st">' + statusLine(lic) + '</div></div></div>' +
      (sl.name || sl.photo ? '<div class="sp-sup-who">' + (sl.photo ? '<img src="' + esc(sl.photo) + '" alt="">' : "") + '<div><b>' + esc(sl.name || "Tanza") + '</b>' + (sl.place || sl.email ? '<small>' + esc([sl.place, sl.email].filter(Boolean).join(" · ")) + '</small>' : "") + (sl.note ? '<small>' + esc(sl.note) + '</small>' : "") + '</div></div>' : "") +
      '<div class="sp-sup-c"><button class="sp-sup-b" data-s="acall">📞 ' + tr("Call in the app") + '</button><button class="sp-sup-b" data-s="vcall">🎥 ' + tr("Video call") + '</button></div>' +
      (phone ? '<div class="sp-sup-c"><a class="sp-sup-b" href="tel:' + esc(phone) + '">☎️ ' + tr("Phone call") + '</a><a class="sp-sup-b" href="https://wa.me/' + esc(digits) + '" target="_blank" rel="noopener">💬 WhatsApp</a><a class="sp-sup-b" href="sms:' + esc(phone) + '">✉️ SMS</a></div>' : "") +
      '<div class="sp-tabs"><button data-s="chat" class="' + (mode === "chat" ? "on" : "") + '">' + tr("Messages") + '</button><button data-s="pay" class="' + (mode === "pay" ? "on" : "") + '">' + tr("Pay") + '</button></div>' +
      '<div id="sp-sup-body"></div><button class="sp-btn sp-sec sp-mute" data-s="mute">' + (lsGet("sp-sup-mute") === "1" ? "🔔 " + tr("Turn notifications on") : "🔕 " + tr("Mute notifications")) + '</button><button class="sp-btn sp-sec" data-s="close">' + tr("Close") + '</button></div>';
    document.body.appendChild(ov);
    var body = ov.querySelector("#sp-sup-body"); SUP.rp = null;
    var tyLast = 0, devTy = 0, devTyUntil = 0;
    function supTy(on) { var n = Date.now(); if (on && n - tyLast < 3000) return; if (!on && !tyLast) return; tyLast = on ? n : 0; fs.doc("tenants/" + T).set({ supTy: on ? n : 0 }, { merge: true }).catch(function () {}); }
    var devRc = 0, devRcUntil = 0;
    function supRec(on) { fs.doc("tenants/" + T).set({ supRec: on ? Date.now() : 0 }, { merge: true }).catch(function () {}); }
    var tyUnsub = fs.doc("tenants/" + T).onSnapshot(function (s) { var d = s.data() || {}, v = d.devTy || 0, r = d.devRec || 0; if (v !== devTy) { devTy = v; devTyUntil = v ? Date.now() + 6000 : 0; paintSupTy(); } if (r !== devRc) { devRc = r; devRcUntil = r ? Date.now() + 6000 : 0; paintSupTy(); } }, function () {});
    function paintSupTy() { if (!document.body.contains(ov)) { if (tyUnsub) { tyUnsub(); tyUnsub = null; } return; } var el = ov.querySelector(".sp-typing"); if (!el) return; var rc = devRcUntil > Date.now(), on = rc || devTyUntil > Date.now(); el.textContent = on ? (rc ? "🎤 " : "") + (sl.name || "Tanza") + " " + tr(rc ? "is recording a voice note…" : "is typing…") : ""; el.hidden = !on; el.style.color = rc ? "#D92D20" : ""; }
    /* voice note to Tanza: tap 🎤, then Send or Cancel. Tanza sees "recording a voice note…" meanwhile */
    function supVoice() {
      if (!window.TzVoice || TzVoice.busy()) return; var last = 0;
      function fin(send) {
        supRec(false);
        TzVoice.stop(send).then(function (v) { if (!v) return; supSend({ text: "🎤 " + tr("Voice note"), vn: v }).catch(function () { phoneToast(tr("The voice note was not sent. Try again.")); }); }, function (e) { phoneToast(e.message); });
      }
      TzVoice.start({ max: 60, tr: tr, onTick: function (sec) { if (!document.body.contains(ov)) { fin(false); return; } if (sec - last >= 3) { last = sec; supRec(true); } }, onAuto: function () { fin(true); } }).then(function (ok) {
        if (!ok) return; TzVoice.onDone(fin); paint(); supRec(true);
      }, function (e) { phoneToast(e.message); });
    }
    var tyTimer = setInterval(function () { if (!document.body.contains(ov)) { clearInterval(tyTimer); if (tyUnsub) { tyUnsub(); tyUnsub = null; } return; } paintSupTy(); }, 1000);
    ov.addEventListener("input", function (ev) { if (ev.target.id === "sp-sup-in" && ev.target.value.trim()) supTy(true); });
    TzReply.on("sup", function (rp) { SUP.rp = rp; TzReply.show(body.querySelector(".sp-send"), rp, tr("Cancel")); var i = body.querySelector("#sp-sup-in"); if (i) i.focus(); }, function () { SUP.rp = null; });
    function paint() {
      ov.querySelectorAll(".sp-tabs button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-s") === mode); });
      if (mode === "chat") {
        var keep = body.querySelector("#sp-sup-in"), val = keep ? keep.value : "";
        body.innerHTML = '<div class="sp-msgs" id="sp-msgs">' + (SUP.list.length ? SUP.list.map(function (m) {
          var mine = m.from !== "dev", tx = m.kind === "pay" ? "💳 " + (m.text || "") + '<br><small>' + (m.status === "ok" ? "✅ " + tr("Approved") : m.status === "no" ? "❌ " + tr("Not accepted") : "⏳ " + tr("Waiting for Tanza to confirm")) + '</small>' : ((m.img || m.file || m.vn) && /^(📷|📄|🎤) /.test(m.text || "") ? "" : esc(m.text || ""));
          return (mine ? "" : '<div class="sp-mr"><span class="tz-av">' + (sl.photo ? '<img src="' + esc(sl.photo) + '" alt="">' : "T") + '</span>') + '<div class="sp-m ' + (mine ? "me" : "dev") + '"' + TzReply.attrs(m.id, mine ? (m.name || SUP.shopName || tr("You")) : (sl.name || "Tanza"), m.text || (m.img ? "📷" : "")) + '>' + TzReply.btn(tr("Reply")) + '<div>' + TzReply.quote(m.rp) + tzAttHTML(m, esc, tr) + (m.vn && window.TzVoice ? TzVoice.html(m.vn, tr, m.id) : "") + (m.kind === "pay" ? tx : tx.replace(/\n/g, "<br>")) + '</div><small>' + new Date(supAt(m)).toLocaleString(loc(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + '</small></div>' + (mine ? "" : '</div>');
        }).join("") : '<p class="sp-empty">' + tr("Write to Tanza about your subscription or any problem. You get the answer here.") + '</p>') + '</div>' +
          '<div class="sp-typing" hidden></div>' + TzReply.bar(SUP.rp, tr("Cancel")) + (window.TzVoice && TzVoice.busy() ? TzVoice.barHTML(tr) : "") + '<div class="sp-send wa-f"><div class="wa-pill"><button class="wa-ib" type="button" data-tzemoji="#sp-sup-in" aria-label="' + esc(tr("Emoji")) + '">😊</button><textarea id="sp-sup-in" rows="1" placeholder="' + esc(tr("Message")) + '"></textarea><button class="wa-ib" data-s="attach" title="' + esc(tr("Send a picture or file")) + '">📎</button></div><input type="file" id="sp-file" hidden><button class="wa-go wa-mic" data-s="vrec" title="' + esc(tr("Voice note")) + '">🎤</button><button class="wa-go wa-send" data-s="send" aria-label="' + esc(tr("Send")) + '">➤</button></div>';
        var inp = body.querySelector("#sp-sup-in"); inp.value = val; var wf0 = inp.closest(".wa-f"); if (wf0) wf0.classList.toggle("has-t", !!String(val || "").trim());
        var box = body.querySelector("#sp-msgs"); box.scrollTop = box.scrollHeight; supMarkSeen();
      } else {
        var n = SUP.nShops || 1, cur = sl.cur || "TSh", has = +sl.price1 > 0;
        var opts = [[1, tr("1 month")], [3, tr("3 months")], [6, tr("6 months")], [12, tr("1 year")]];
        var pend = SUP.list.filter(function (m) { return m.kind === "pay" && m.status === "pending"; }).pop();
        var last = SUP.list.filter(function (m) { return m.kind === "ok" || m.kind === "no"; }).pop();
        if (pend && !again) {
          body.innerHTML = '<div class="sp-wait"><b>⏳ ' + tr("Payment sent. Waiting for Tanza to confirm.") + '</b>' + tr("Your shop opens by itself when it is confirmed. You get a message here.") + '<br><small>' + esc(pend.text || "") + '</small></div>' +
            '<button class="sp-btn sp-link" data-s="again">' + tr("Made a mistake? Send the payment again") + '</button>';
          return;
        }
        var amt = has ? price(sl, plan, n) : 0;
        var payTo = sl.payNo ? '<div class="sp-num">' + (sl.payNet ? '<span>' + esc(sl.payNet) + '</span>' : "") + '<b>' + esc(sl.payNo) + '</b><button data-s="copyno">' + tr("Copy") + '</button></div>' + (sl.payName ? '<div>' + tr("Name") + ': <b>' + esc(sl.payName) + '</b></div>' : "")
          : (phone ? '<div class="sp-num"><b>' + esc(phone) + '</b><button data-s="copyno">' + tr("Copy") + '</button></div>' + (sl.name ? '<div>' + tr("Name") + ': <b>' + esc(sl.name) + '</b></div>' : "") : "");
        body.innerHTML = (last && last.kind === "no" ? '<div class="sp-err" style="margin-bottom:6px">' + esc(last.text || "") + '</div>' : "") +
          '<div class="sp-step"><h3><i>1</i>' + tr("Choose how long") + '</h3><div class="sp-plans">' + opts.map(function (o) {
            var p = has ? price(sl, o[0], n) : 0, full = has ? price({ price1: sl.price1, priceX: sl.priceX }, o[0], n) : 0;
            return '<button class="sp-plan' + (o[0] === plan ? " on" : "") + '" data-plan="' + o[0] + '"><b>' + o[1] + '</b>' + (has ? '<span>' + money(p, cur) + '</span>' + (full > p ? '<small>' + tr("You save") + ' ' + money(full - p, cur) + '</small>' : "") : "") + '</button>';
          }).join("") + '</div>' + (n > 1 ? '<p class="sp-sup-st" style="margin:8px 0 0">' + tr("Price for your $1 shops.").replace("$1", n) + '</p>' : "") + '</div>' +
          '<div class="sp-step"><h3><i>2</i>' + tr("Send the money") + '</h3><div class="sp-payto">' + (amt ? '<div class="sp-amt">' + money(amt, cur) + '</div>' : "") + payTo +
            (sl.pay ? '<div style="margin-top:6px">' + esc(sl.pay).replace(/\n/g, "<br>") + '</div>' : "") + (!payTo && !sl.pay ? tr("Tap Message Tanza to ask how to pay.") : "") + '</div></div>' +
          '<div class="sp-step"><h3><i>3</i>' + tr("Type the code from the payment SMS") + '</h3>' +
            '<input class="sp-in2" id="sp-pref" placeholder="e.g. QK12AB34CD" autocomplete="off" autocapitalize="characters">' +
            '<input class="sp-in2" id="sp-pph" type="tel" placeholder="' + esc(tr("Phone number you paid from")) + '" style="margin-top:8px" value="' + esc(lsGet("sp-payphone") || "") + '">' +
            (SUP.shopName ? "" : '<input class="sp-in2" id="sp-pname" placeholder="' + esc(tr("Your name and shop name")) + '" style="margin-top:8px" value="' + esc(lsGet("sp-myname") || "") + '">') +
            '<div class="sp-err" id="sp-perr"></div><button class="sp-btn sp-pri sp-big" data-s="paid">' + tr("Send to Tanza") + '</button></div>' +
          '<details class="sp-more"><summary>' + tr("I have an activation code") + '</summary><input class="sp-in" id="sp-act2" placeholder="XXXX-XXXX-XXXX" autocomplete="off"><div class="sp-err" id="sp-aerr"></div><button class="sp-btn sp-sec" data-s="act">' + tr("Activate") + '</button></details>';
      }
    }
    SUP.panel = { paint: function () { if (mode === "chat") paint(); else { var pe = SUP.list.some(function (m) { return m.kind === "pay" && m.status === "pending"; }); if (pe !== SUP.lastPend) { SUP.lastPend = pe; paint(); } } } };
    paint(); countShops().then(function () { if (mode === "pay" && document.body.contains(ov)) paint(); });
    ov.addEventListener("click", async function (ev) {
      var pb = ev.target.closest("[data-plan]"); if (pb) { plan = +pb.getAttribute("data-plan"); paint(); return; }
      var b = ev.target.closest("[data-s]"); if (!b) return; var s = b.getAttribute("data-s");
      if (s === "close") { ov.remove(); SUP.panel = null; return; }
      if (s === "acall" || s === "vcall") { window.__spCallTanza(s === "vcall"); return; }
      if (s === "attach") { var fi = ov.querySelector("#sp-file"); if (fi) fi.click(); return; }
      if (s === "vrec") { supVoice(); return; }
      if (s === "mute") { var mu = lsGet("sp-sup-mute") === "1"; lsSet("sp-sup-mute", mu ? null : "1"); var mb = ov.querySelector(".sp-mute"); if (mb) mb.textContent = mu ? "🔕 " + tr("Mute notifications") : "🔔 " + tr("Turn notifications on"); return; }
      if (s === "chat" || s === "pay") { mode = s; again = false; paint(); return; }
      if (s === "again") { again = true; paint(); return; }
      if (s === "copyno") { var no = sl.payNo || phone; (navigator.clipboard ? navigator.clipboard.writeText(no) : Promise.reject()).then(function () { b.textContent = tr("Copied"); }, function () {}); return; }
      if (s === "send") {
        var inp = ov.querySelector("#sp-sup-in"), t = inp.value.trim(); if (!t) return;
        supTy(false);
        var sbody = { text: t }, srp = TzReply.clean(SUP.rp); if (srp) sbody.rp = srp; SUP.rp = null; ov.querySelectorAll(".tzr-bar").forEach(function (x) { x.remove(); });
        b.disabled = true; inp.value = ""; try { await supSend(sbody); } catch (e) { inp.value = t; phoneToast(tr("Not sent. Check the internet and try again.")); } b.disabled = false;
      }
      if (s === "paid") {
        var ref = ov.querySelector("#sp-pref").value.trim(), ph = ov.querySelector("#sp-pph").value.trim(), er = ov.querySelector("#sp-perr");
        var pn = ov.querySelector("#sp-pname"); if (pn && pn.value.trim()) { lsSet("sp-myname", pn.value.trim()); }
        var months = plan, n = SUP.nShops || 1, amt = +sl.price1 > 0 ? price(sl, months, n) : 0; if (ph) lsSet("sp-payphone", ph);
        if (ref.length < 4) { er.textContent = tr("Type the payment code from the SMS."); return; }
        b.disabled = true; er.textContent = "";
        var lbl = months === 12 ? "1 year" : months + (months === 1 ? " month" : " months");
        var text = lbl + (amt ? " · " + money(amt, sl.cur) : "") + " · " + n + " " + tr(n === 1 ? "business" : "businesses") + " · " + tr("code") + " " + ref + (ph ? " · " + ph : "");
        again = false;
        try { await supSend({ kind: "pay", text: text, months: months, days: months === 12 ? 365 : months * 30, amount: amt, ref: ref, phone: ph, n: n, status: "pending" }); paint(); phoneToast(tr("Sent. Tanza will confirm your payment.")); }
        catch (e) { er.textContent = tr("Not sent. Check the internet and try again."); }
        b.disabled = false;
      }
      if (s === "act") {
        var ae = ov.querySelector("#sp-aerr"); b.disabled = true; ae.style.color = "#4a5670"; ae.textContent = tr("Checking…");
        try { var until = await redeem(ov.querySelector("#sp-act2").value); ae.style.color = "#157a3d"; ae.textContent = tr("Activated until") + " " + fmtDay(until); await licStatus(); setTimeout(function () { location.reload(); }, 1400); }
        catch (e) { ae.style.color = ""; ae.textContent = e.message; b.disabled = false; }
      }
    });
    ov.addEventListener("change", async function (ev) {
      if (ev.target.id !== "sp-file") return; var f = ev.target.files && ev.target.files[0]; ev.target.value = ""; if (!f) return;
      phoneToast(tr("Sending…"));
      try { var att = await tzAttach(f, tr); var cap = (ov.querySelector("#sp-sup-in") || {}).value || ""; if (cap.trim()) ov.querySelector("#sp-sup-in").value = "";
        att.text = cap.trim() || (att.img ? "📷 " + tr("Picture") : "📄 " + att.file.n); await supSend(att); }
      catch (e) { phoneToast(e && e.message ? e.message : tr("Not sent. Check the internet and try again.")); }
    });
    ov.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && !ev.shiftKey && ev.target.id === "sp-sup-in") { ev.preventDefault(); var sb = ov.querySelector('[data-s="send"]'); if (sb) sb.click(); } });
  }
  /* the developer deleted this shop for good: clear it from this device too */
  var removedShown = false;
  function shopRemoved() {
    if (removedShown) return; removedShown = true; addCss();
    lsSet(K_TENANT, null); lsSet(K_ROLE, null); lsSet("sp-lic", null); clearLocalShopCache();
    var ov = document.createElement("div"); ov.className = "sp-ov"; ov.style.zIndex = "100001";
    ov.innerHTML = '<div class="sp-card">' + LOGO + '<h1>' + tr("This shop was removed") + '</h1><p>' + tr("Tanza deleted this shop and all its data. It is no longer on this device. You can open a new shop or join another one.") + '</p><button class="sp-btn sp-pri" data-a="ok">' + tr("OK") + '</button></div>';
    document.body.appendChild(ov);
    ov.querySelector("[data-a=ok]").addEventListener("click", function () { location.href = location.pathname; });
  }
  window.__spSyncOwner = function () { if (T && lsGet(K_ROLE) === "owner") setTimeout(countShops, 3000); };
  window.__spSupport = function (tab) { if (!T) return; (lic ? Promise.resolve() : licStatus()).then(function () { supDialog(tab); }); };
  /* while locked: open the shop by itself as soon as Tanza adds time */
  var licWatch = null;
  function watchLicence() {
    if (licWatch || !T) return;
    try { licWatch = fs.doc("licenses/" + T).onSnapshot(function (d) { if (d.exists && d.data().gone) { shopRemoved(); return; } var u = d.exists && d.data().until; if (u && u.toMillis && u.toMillis() > Date.now() && document.querySelector(".sp-lic-ov:not(.sp-lic-open)")) { phoneToast(tr("Payment confirmed. Opening your shop…")); try { if (window.__spBeep) window.__spBeep(); window.__spNotify("Tanza", tr("Payment confirmed. Opening your shop…"), true); } catch (e) {} setTimeout(function () { location.reload(); }, 1200); } }, function () {}); } catch (e) {}
  }

  /* username + password -> which shop. The key is a hash of both, so the shop code can't be found from a username alone. */
  async function loginId(user, pw) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("shoppro-login|" + String(user).trim().toLowerCase() + "|" + pw));
    return "LOGIN-" + Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  window.__spLink = function (user, pw, role) {
    if (!T || !user || !pw) return Promise.resolve();
    return loginId(user, pw).then(function (id) { return write(fs.doc("tenants/" + id).set({ t: T, r: role === "worker" ? "worker" : "owner", at: Date.now() })); }).catch(function () {});
  };
  window.__spUnlink = function (user, pw) {
    if (!user || !pw) return Promise.resolve();
    return loginId(user, pw).then(function (id) { return write(fs.doc("tenants/" + id).set({ t: "", r: "", at: Date.now() })); }).catch(function () {});
  };
  /* back to the very first screen (owner or worker); the shop's data stays safe online */
  window.__spRestart = function () { lsSet(K_TENANT, null); lsSet(K_ROLE, null); clearLocalShopCache(); location.href = location.pathname; };

  /* ---------- choosing the shop (first open on each device) ---------- */
  function chooseShop() { return new Promise(function (resolve) {
    var fromLink = cleanCode(new URLSearchParams(location.search).get("shop") || "");
    var saved = cleanCode(lsGet(K_TENANT));
    var buyLink = new URLSearchParams(location.search).get("buy");
    if (buyLink || (lsGet("tz-buyer") === "1" && !fromLink)) { var openB = function () { if (window.__tzBuyer) window.__tzBuyer(buyLink); }; if (document.body) openB(); else document.addEventListener("DOMContentLoaded", openB); return; }
    if (saved && (!fromLink || fromLink === saved)) { T = saved; resolve(); return; }
    function begin() { showSetup(fromLink, function (code, role) { T = code; resolve(); }); }
    if (document.body) begin(); else document.addEventListener("DOMContentLoaded", begin);
  }); }


  /* never wait forever: the app opens from the saved copy and connects in the background */
  function upTo(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(r, ms); })]); }
  var started = null;
  function start() {
    if (!started) started = chooseShop().then(function () { return Promise.all([upTo(authReady, 5000), upTo(persistReady, 3000)]); }).then(function () { listenImages(); callListen(); supListen(); if (window.__spRender) window.__spRender(); try { var c0 = JSON.parse(lsGet("sp-lic") || "null"); if (c0 && c0.end && Date.now() >= c0.end && navigator.onLine === false) { lic = c0; subDialog(true); } } catch (e) {} licCheck(); setInterval(licCheck, 30 * 60000); supListen(); setTimeout(countShops, 8000); setInterval(countShops, 3 * 3600000); updListen(); if (lsGet("sp-alerts-off") !== "1") alertsSetup(true); });
    return started;
  }

  window.claude = {
    standalone: true,
    use: function (name) {
      return start().then(function () {
        if (name === "db") return dbApi;
        if (name === "user") return userApi;
        if (name === "assets") return assetsApi;
        if (name === "downloads") return dlApi;
        return null;
      });
    }
  };
})();

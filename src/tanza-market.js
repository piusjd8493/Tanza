
/* tap a picture to see it big and zoom in, like WhatsApp: pinch, mouse wheel or double-tap to zoom, drag to move, ✕ or Back to close */
(function () {
  if (window.__tzZoomOn) return; window.__tzZoomOn = 1;
  var SEL = ".avatar.pic, .tzm-av, .sp-sup-who, .tz-av, [data-zoom], .tzm-gal img, .tzm-hero img, .tzm-pbig img, .tzm-ps img, .thumb img, .pcell img, .ord-pic, .tzm-lpic, .d2-th img, .ph-img, .tzm-meav";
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
    ".tzr-bar{display:flex;align-items:center;gap:8px;border-left:4px solid #F26A0F;background:#F2F5FB;color:#14203a;border-radius:10px;padding:6px 4px 6px 10px;margin:6px 10px 0;font-size:13px;box-sizing:border-box;min-width:0}.tzm-send{flex-wrap:wrap}.tzm-send .tzr-bar{flex:1 0 100%;margin:0 0 4px}.tzm-send .tzv-bar{flex:1 0 100%;margin:0 0 4px}.tzm-send .tzv-mic{padding:8px 11px;flex:none}.tzm-typing.rec{color:#B42318}.tzm-m .tzv{min-width:190px}.tzr-bar div{flex:1;min-width:0}.tzr-bar b{display:block;color:#F26A0F;font-size:12.5px}.tzr-bar span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tzr-bar button{border:0;background:none;font-size:18px;cursor:pointer;color:#4a5670;padding:4px 10px;flex:none}" +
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
  Tanza Market: buyers and online orders.

  Public data lives under market/<customer code>, apart from the private shop data (tenants/<shop code>):
    market/<pub>                 the business's public page (name, type, contacts, photos, listed in the market or not)
    market/<pub>/items/<id>      products and services with their selling price only (never the buy price or profit)
    market/<pub>/img/<id>        pictures for that page
    market/<pub>/staff/<uid>     devices of the business (owner and workers), proven with the private shop code
    market/<pub>/orders/<id>     orders from buyers
    market/<pub>/chats/<buyer>   chat between one buyer and the business, messages in /msgs
    buyers/<uid>                 the buyer's own name, phone, address, businesses and orders
*/
(function () {
  "use strict";
  var FB = window.__spFB;
  if (!FB) return;
  var fs = FB.fs, auth = FB.auth, FV = FB.firebase.firestore.FieldValue;

  function tr(s) { try { return typeof window.T === "function" ? window.T(s) : s; } catch (e) { return s; } }
  function tf(s) { var a = arguments; return tr(s).replace(/\{(\d)\}/g, function (m, i) { var v = a[+i + 1]; return v == null ? "" : v; }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function uid() { return auth.currentUser ? auth.currentUser.uid : ""; }
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); }
  function cleanPub(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  function prettyPub(c) { c = cleanPub(c); return c.replace(/(.{4})(?=.)/g, "$1-"); }
  function newPub() { var A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", a = new Uint32Array(8), s = ""; crypto.getRandomValues(a); for (var i = 0; i < 8; i++) s += A[a[i] % A.length]; return s; }
  function money(n, d) { d = d || {}; var dec = +d.dec || 0; return (d.cur ? d.cur + " " : "") + (+n || 0).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function cleanPhone(p) { return String(p || "").replace(/[^\d+]/g, ""); }
  function waLink(p, text) { var n = cleanPhone(p).replace(/^\+/, ""); if (/^0\d{9}$/.test(n)) n = "255" + n.slice(1); return "https://wa.me/" + n + (text ? "?text=" + encodeURIComponent(text) : ""); }
  function notify(title, body) { try { if (typeof window.beep === "function") window.beep(false); } catch (e) {} try { if (!document.hidden && B && B.el) toast(title + ": " + body); } catch (e) {} try { if (window.__spNotify && window.__spNotify(title, body)) return; } catch (e) {} }
  function loc() { try { return window.__spLoc ? window.__spLoc() : []; } catch (e) { return []; } }
  function when(iso) { var d = new Date(iso); if (isNaN(d)) return ""; var t = new Date(); var same = d.toDateString() === t.toDateString(); return same ? d.toLocaleTimeString(loc(), { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString(loc(), { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString(loc(), { hour: "2-digit", minute: "2-digit" }); }
  var STATUS = { "new": "Waiting for the business", accepted: "Accepted", ready: "Ready to collect", delivering: "On the way", done: "Completed", cancelled: "Cancelled" };
  var STEPS = ["new", "accepted", "ready", "done"];
  function statusText(o) { if (o.status === "ready" && o.deliver) return tr("On the way"); return tr(STATUS[o.status] || o.status); }

  /* ---------- pictures ---------- */
  var IMG = {};
  function img(pub, id) {
    if (!id) return Promise.resolve("");
    var k = pub + "/" + id; if (IMG[k]) return IMG[k];
    IMG[k] = fs.doc("market/" + pub + "/img/" + id).get().then(function (s) { return s.exists ? (s.data().d || "") : ""; }).catch(function () { delete IMG[k]; return ""; });
    return IMG[k];
  }
  function fillImgs(root) {
    (root || document).querySelectorAll("img[data-mimg]:not([src])").forEach(function (el) {
      var p = el.getAttribute("data-mimg").split("/");
      img(p[0], p[1]).then(function (u) { if (u) el.src = u; else el.classList.add("none"); });
    });
  }

  /* =====================================================================
     Business side: used by the Tanza app of the owner and the workers
     ===================================================================== */
  var SHOP = { pub: "", sid: "", unsub: [], orders: [], chats: [], onChange: null, seenAt: Date.now(), staffOk: {}, prev: {}, ty: {}, rc: {} };
  /* "typing…": a time stamp on the chat, sent at most every 3 seconds while someone types */
  var tyAt = {};
  function sendTyping(pub, buyer, side, name) {
    var k = pub + "|" + buyer + "|" + side, n = Date.now(); if (n - (tyAt[k] || 0) < 3000) return; tyAt[k] = n;
    var o = {}; o[side === "b" ? "tyB" : "tyS"] = n; if (side !== "b") o.tySn = name || "";
    fs.doc("market/" + pub + "/chats/" + buyer).set(o, { merge: true }).catch(function () {});
  }
  function stopTyping(pub, buyer, side) {
    var k = pub + "|" + buyer + "|" + side; if (!tyAt[k]) return; tyAt[k] = 0;
    var o = {}; o[side === "b" ? "tyB" : "tyS"] = 0; fs.doc("market/" + pub + "/chats/" + buyer).set(o, { merge: true }).catch(function () {});
  }
  /* "recording a voice note…": same idea, a time stamp sent every 3 seconds while the microphone is on */
  /* a location message: a pin with a map link */
  function locHTML(l) { if (!l || !isFinite(+l.la) || !isFinite(+l.lo)) return ""; var q = (+l.la).toFixed(6) + "," + (+l.lo).toFixed(6); return '<a class="tz-locm" href="https://www.google.com/maps?q=' + q + '" target="_blank" rel="noopener" style="display:flex;gap:8px;align-items:center;padding:8px 10px;margin:2px 0 4px;border-radius:12px;background:rgba(127,127,127,.12);color:inherit;text-decoration:none"><span style="font-size:24px">📍</span><span><b style="display:block">' + esc(tr("Location")) + '</b><small style="display:block">' + esc(tr("Tap to open the map")) + '</small></span></a>'; }
  function shareLoc(pub, buyer, from, who, extra) {
    toast(tr("Finding your location…"));
    return myLoc().then(function (p) { var ex = Object.assign({}, extra || {}, { loc: { la: p.lat, lo: p.lng, acc: p.acc || 0 } }); return sendMsg(pub, buyer, from, who, "", ex); }, function () { toast(tr("Could not get your location. Turn on location (GPS) and allow it for Tanza.")); });
  }
  function sendRec(pub, buyer, side, name, on) {
    var o = {}; o[side === "b" ? "rcB" : "rcS"] = on ? Date.now() : 0; if (side !== "b" && on) o.tySn = name || "";
    fs.doc("market/" + pub + "/chats/" + buyer).set(o, { merge: true }).catch(function () {});
  }
  function ensureStaff(pub, sid, name) {
    var k = pub + "|" + uid(); if (!uid() || SHOP.staffOk[k]) return SHOP.staffOk[k] || Promise.resolve();
    var t = FB.tenant(); if (!t) return Promise.resolve();
    SHOP.staffOk[k] = fs.doc("market/" + pub + "/staff/" + uid()).set({ t: t, sid: sid, name: name || "", at: Date.now() }).catch(function (e) { delete SHOP.staffOk[k]; throw e; });
    return SHOP.staffOk[k];
  }
  function hashOf(o) { var s = JSON.stringify(o), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); }
  var pubBusy = null, pubAgain = null;
  /* writes the public page: only what changed since the last time */
  function publish(pub, sid, name, data) {
    if (pubBusy) { pubAgain = [pub, sid, name, data]; return pubBusy; }
    var hk = "tzm-h-" + pub, H = {}; try { H = JSON.parse(lsGet(hk) || "{}") || {}; } catch (e) {}
    pubBusy = FB.authReady.then(function () { return ensureStaff(pub, sid, name); }).then(function () {
      var jobs = [], NH = {};
      var dh = hashOf(Object.assign({}, data.doc, { upd: 0 })); NH.doc = dh; if (H.doc !== dh) jobs.push(fs.doc("market/" + pub).set(data.doc));
      data.items.forEach(function (it) { var h = hashOf(it); NH["i:" + it.id] = h; if (H["i:" + it.id] !== h) jobs.push(fs.doc("market/" + pub + "/items/" + it.id).set(it)); });
      Object.keys(H).forEach(function (k) { if (k.indexOf("i:") === 0 && !NH[k]) jobs.push(fs.doc("market/" + pub + "/items/" + k.slice(2)).delete()); });
      Object.keys(data.imgs).forEach(function (id) { var u = data.imgs[id]; if (!u) return; NH["g:" + id] = 1; if (!H["g:" + id]) jobs.push(fs.doc("market/" + pub + "/img/" + id).set({ d: u })); });
      return Promise.all(jobs.map(function (j) { return j.catch(function (e) { NH.err = 1; }); })).then(function () { if (!NH.err) lsSet(hk, JSON.stringify(NH)); return jobs.length; });
    }).catch(function () { return -1; }).then(function (n) {
      pubBusy = null; if (pubAgain) { var a = pubAgain; pubAgain = null; publish(a[0], a[1], a[2], a[3]); } return n;
    });
    return pubBusy;
  }
  function unpublish(pub) { return fs.doc("market/" + pub).set({ open: false, listed: false, upd: Date.now() }, { merge: true }).catch(function () {}); }
  function stopShop() { SHOP.unsub.forEach(function (u) { try { u(); } catch (e) {} }); SHOP.unsub = []; SHOP.pub = ""; SHOP.orders = []; SHOP.chats = []; }
  /* the business listens to its orders and chats; new ones make an alert */
  function listenShop(pub, sid, name, onChange) {
    if (SHOP.pub === pub && SHOP.unsub.length) { SHOP.onChange = onChange; return; }
    stopShop(); SHOP.pub = pub; SHOP.sid = sid; SHOP.onChange = onChange; SHOP.seenAt = Date.now();
    var first = { o: true, c: true };
    FB.authReady.then(function () { return ensureStaff(pub, sid, name); }).then(function () {
      if (SHOP.pub !== pub) return;
      SHOP.unsub.push(fs.collection("market/" + pub + "/orders").orderBy("at", "desc").limit(150).onSnapshot(function (snap) {
        SHOP.orders = snap.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; });
        if (!first.o) snap.docChanges().forEach(function (ch) {
          var o = ch.doc.data();
          if (ch.type === "added" && o.status === "new") notify(tr("New order"), tf("{0} ordered {1} item(s)", o.bname || tr("A buyer"), (o.items || []).length) + " · " + money(o.total, o));
          if (ch.type === "modified" && o.bpaid && o.bpaid.at && o.bpaid.at > SHOP.seenAt && !o.paid && ch.doc.metadata.hasPendingWrites === false && o.bpaidSeen !== o.bpaid.at) notify(tr("Buyer says they paid"), (o.bname || "") + " · " + money(o.total, o) + (o.bpaid.ref ? " · " + o.bpaid.ref : ""));
          if (ch.type === "modified" && o.status === "cancelled" && o.cancelBy === "b") notify(tr("Order cancelled by the buyer"), o.bname || "");
        });
        first.o = false; if (SHOP.onChange) SHOP.onChange();
      }, function () {}));
      SHOP.unsub.push(fs.collection("market/" + pub + "/chats").orderBy("at", "desc").limit(150).onSnapshot(function (snap) {
        SHOP.chats = snap.docs.map(function (d) { var c = d.data(); c.id = d.id; return c; });
        if (!first.c) snap.docChanges().forEach(function (ch) { var c = ch.doc.data(), id = ch.doc.id, was = SHOP.prev[id] || {};
          if (ch.type !== "removed" && c.lastFrom === "b" && !ch.doc.metadata.hasPendingWrites && was.at !== c.at) notify(tf("Message from {0}", c.bname || tr("a buyer")), c.last || "");
          if ((c.tyB || 0) !== (was.tyB || 0)) { if (c.tyB) SHOP.ty[id] = Date.now() + 6000; else delete SHOP.ty[id]; }
          if ((c.rcB || 0) !== (was.rcB || 0)) { if (c.rcB) SHOP.rc[id] = Date.now() + 6000; else delete SHOP.rc[id]; }
          if (was.at !== c.at && c.lastFrom === "b") { delete SHOP.ty[id]; delete SHOP.rc[id]; } });
        snap.docs.forEach(function (d) { var c = d.data(); SHOP.prev[d.id] = { at: c.at, tyB: c.tyB || 0, rcB: c.rcB || 0 }; });
        first.c = false; if (SHOP.onChange) SHOP.onChange();
      }, function () {}));
    }).catch(function () {});
  }
  function pushEv(e, path, extra) { try { if (window.__tzPushEv) window.__tzPushEv(e, path, extra); } catch (er) {} }
  function updateOrder(pub, id, patch) { patch.upd = Date.now(); var side = lsGet("tz-buyer") === "1" ? "order" : "ostat"; return fs.doc("market/" + pub + "/orders/" + id).update(patch).then(function (r) { if (side === "order" ? (patch.bpaid || patch.status === "cancelled") : (patch.status || patch.paid)) pushEv(side, "market/" + pub + "/orders/" + id, patch.paid ? { paid: 1 } : null); return r; }); }
  function sendMsg(pub, buyer, from, who, text, extra) {
    var m = { from: from, who: who || "", text: String(text || "").slice(0, 2000), at: new Date().toISOString() };
    if (extra) Object.keys(extra).forEach(function (k) { m[k] = extra[k]; });
    var chat = { at: m.at, last: m.text.slice(0, 140) || (m.vn ? "🎤 " + tr("Voice note") : m.loc ? "📍 " + tr("Location") : ""), lastFrom: from };
    if (from === "b") { chat.unreadShop = FV.increment(1); } else { chat.unreadBuyer = FV.increment(1); }
    if (extra && extra.bname) { chat.bname = extra.bname; chat.bphone = extra.bphone || ""; }
    var mid = rid();
    return Promise.all([fs.collection("market/" + pub + "/chats/" + buyer + "/msgs").doc(mid).set(m), fs.doc("market/" + pub + "/chats/" + buyer).set(chat, { merge: true })]).then(function (r) { pushEv("mchat", "market/" + pub + "/chats/" + buyer + "/msgs/" + mid); return r; });
  }
  function listenMsgs(pub, buyer, cb) {
    return fs.collection("market/" + pub + "/chats/" + buyer + "/msgs").orderBy("at").limitToLast(300).onSnapshot(function (s) { cb(s.docs.map(function (d) { var m = d.data(); m.id = d.id; return m; })); }, function () { cb(null); });
  }
  function readChat(pub, buyer, side) { var o = {}; o[side === "b" ? "unreadBuyer" : "unreadShop"] = 0; return fs.doc("market/" + pub + "/chats/" + buyer).set(o, { merge: true }).catch(function () {}); }

  window.TZM = {
    newPub: newPub, prettyPub: prettyPub, publish: publish, unpublish: unpublish, listenShop: listenShop, stopShop: stopShop,
    orders: function () { return SHOP.orders; }, chats: function () { return SHOP.chats; },
    sendTyping: sendTyping, stopTyping: stopTyping, typing: function (buyer) { return (SHOP.ty[buyer] || 0) > Date.now(); },
    locHTML: locHTML, shareLoc: shareLoc, sendRec: sendRec, recording: function (buyer) { return (SHOP.rc[buyer] || 0) > Date.now(); },
    updateOrder: updateOrder, sendMsg: sendMsg, listenMsgs: listenMsgs, readChat: readChat, img: img, fillImgs: fillImgs, money: money, waLink: waLink,
    mapEmbed: mapEmbed, dirLink: dirLink, myLoc: myLoc,
    statusText: statusText, link: function (pub) { return "https://piusjd8493.github.io/Tanza/?buy=" + cleanPub(pub); }
  };

  /* =====================================================================
     Buyer side: a full-screen shop window for customers
     ===================================================================== */
  var CSS = ".tzm{position:fixed;inset:0;z-index:99990;background:#F3F5F9;color:#14203a;font-family:'IBM Plex Sans',system-ui,sans-serif;display:flex;flex-direction:column;color-scheme:light}" +
    ".tzm *{box-sizing:border-box}.tzm button{font:inherit;cursor:pointer}.tzm input,.tzm textarea,.tzm select{font:inherit;background:#fff;color:#14203a;-webkit-text-fill-color:#14203a;border:1.5px solid #D5DCEA;border-radius:12px;padding:11px 12px;width:100%}" +
    ".tzm-ab{display:inline-flex;gap:6px;flex:none}" +
    ".tzm-dh{display:flex;align-items:center;justify-content:space-between;gap:8px}.tzm-dh h2{margin-right:auto}.tzm-chip{border:1.5px solid #1E4FC4;background:#fff;color:#1E4FC4;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}.tzm-chip.on{background:#1E4FC4;color:#fff}" +
    ".tzm-top{background:linear-gradient(135deg,#14307F,#1E4FC4);color:#fff;padding:12px 14px 14px;padding-top:max(12px,env(safe-area-inset-top))}" +
    ".tzm-row{display:flex;align-items:center;gap:10px}.tzm-grow{flex:1;min-width:0}.tzm-top h1{font-size:18px;margin:0}.tzm-top small{opacity:.8}" +
    ".tzm-ib{border:0;background:rgba(255,255,255,.16);color:#fff;border-radius:12px;min-width:40px;height:40px;font-size:18px;display:inline-flex;align-items:center;justify-content:center;position:relative}" +
    ".tzm-ib i{position:absolute;top:-4px;right:-4px;background:#F26A0F;color:#fff;font-style:normal;font-size:11px;font-weight:700;border-radius:10px;min-width:18px;height:18px;line-height:18px;padding:0 4px}" +
    ".tzm-isearch{position:sticky;top:0;z-index:5;margin:6px 0 4px;display:flex;align-items:center;gap:8px;background:#fff;border-radius:999px;padding:4px 6px 4px 14px;box-shadow:0 4px 14px rgba(20,32,58,.12);border:2px solid #F26A0F}.tzm-isearch input{flex:1;border:0!important;box-shadow:none!important;height:40px;font-size:16px;background:transparent;outline:0;min-width:0}.tzm-isearch button{border:0;background:#F2F5FB;border-radius:50%;width:32px;height:32px;cursor:pointer}.tzm-where summary{cursor:pointer;list-style:none;padding:6px 0}.tzm-where[open] summary{margin-bottom:6px}" +
    ".tzm-search{margin-top:10px;position:relative}.tzm-search input{border:0;padding-left:38px;height:44px}.tzm-search span{position:absolute;left:12px;top:11px;opacity:.55}" +
    ".tzm-body{flex:1;overflow:auto;padding:14px;padding-bottom:110px;-webkit-overflow-scrolling:touch}.tzm-body h2{font-size:16px;margin:18px 0 8px}" +
    ".tzm-card{background:#fff;border-radius:16px;padding:14px;box-shadow:0 1px 3px rgba(20,32,58,.08);margin-bottom:10px}" +
    ".tzm-biz{display:flex;gap:12px;align-items:center;background:#fff;border-radius:16px;padding:10px;box-shadow:0 1px 3px rgba(20,32,58,.08);margin-bottom:10px;width:100%;border:0;text-align:left;color:inherit}" +
    ".tzm-biz .ph{width:64px;height:64px;border-radius:12px;background:#E7ECF7;flex:none;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:28px}.tzm-biz .ph img{width:100%;height:100%;object-fit:cover}" +
    ".tzm-biz b{display:block;font-size:15px}.tzm-biz small{color:#5d6980;display:block;margin-top:2px}.tzm-pill{display:inline-block;font-size:11.5px;font-weight:600;border-radius:20px;padding:2px 8px;background:#E7ECF7;color:#14307F;margin:4px 4px 0 0}" +
    ".tzm-pill.ok{background:#DFF3EA;color:#0E7C5A}.tzm-pill.low{background:#FFF0DB;color:#A65C00}.tzm-pill.out{background:#FDE2E2;color:#B42318}" +
    ".tzm-code{display:flex;gap:8px}.tzm-code input{text-transform:uppercase;letter-spacing:2px;text-align:center;font-weight:700}" +
    ".tzm-pays{margin-top:10px;padding:10px 12px;border-radius:12px;background:#F2F7FF;border:1px solid #D9E6FB}.tzm-pays .tzm-line{padding:5px 0}" +
    ".tzm-map{border-radius:12px;overflow:hidden;border:1px solid #E3E8F2;margin-top:6px;background:#EEF2F7}.tzm-map iframe{width:100%;height:100%;border:0;display:block}.tzm-locok .tzm-btn{padding:8px 12px}" +
    ".tzm-btn{border:0;border-radius:12px;padding:12px 16px;font-weight:600;background:#EEF2FB;color:#14307F;white-space:nowrap}.tzm-btn.pri{background:#F26A0F;color:#fff}.tzm-btn.go{background:#0E7C5A;color:#fff}.tzm-btn.full{width:100%;display:block;margin-top:10px;padding:14px}.tzm-btn.sm{padding:8px 12px;font-size:13px}" +
    ".tzm-gal{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;margin:-14px -14px 12px;padding:0}.tzm-gal img{height:200px;min-width:86%;object-fit:cover;scroll-snap-align:start;background:#dde3ef}.tzm-gal.one img{min-width:100%}" +
    ".tzm-contact{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}.tzm-contact a,.tzm-contact button{display:flex;flex-direction:column;align-items:center;gap:3px;border:0;border-radius:12px;background:#EEF2FB;color:#14307F;padding:9px 4px;font-size:12px;font-weight:600;text-decoration:none}.tzm-contact span{font-size:19px}" +
    ".tzm-chips{display:flex;gap:6px;overflow-x:auto;margin:12px 0 6px;padding-bottom:4px}.tzm-chips button{border:1.5px solid #D5DCEA;background:#fff;border-radius:20px;padding:6px 12px;white-space:nowrap;font-size:13px;color:#14203a}.tzm-chips button.on{background:#14307F;border-color:#14307F;color:#fff}" +
    ".tzm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}" +
    ".tzm-p{transition:transform .15s,box-shadow .15s}.tzm-p:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(20,32,58,.12)}.tzm-p button.im{border:0;padding:0;width:100%;cursor:pointer;position:relative;font:inherit}.tzm-npic{position:absolute;left:6px;bottom:6px;background:rgba(10,20,40,.65);color:#fff;font-size:11px;border-radius:99px;padding:2px 7px}" +
    ".tzm-pn{border:0;background:none;padding:0;text-align:left;font:inherit;color:inherit;cursor:pointer;display:flex;flex-direction:column;gap:2px;width:100%}.tzm-pn small{color:#5d6980;font-size:12px;line-height:1.3}.tzm-more{color:#F26A0F;font-size:12px;font-weight:600}" +
    ".tzm-pdv{padding-bottom:90px}.tzm-pbig-w{position:relative;margin:-14px -14px 10px;background:#0f1a33}.tzm-pbig{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.tzm-pbig::-webkit-scrollbar{display:none}.tzm-ps{flex:0 0 100%;scroll-snap-align:start;display:flex;align-items:center;justify-content:center;height:min(62vh,440px)}.tzm-ps img{max-width:100%;max-height:100%;object-fit:contain;cursor:zoom-in}" +
    ".tzm-pnone{height:220px;display:flex;align-items:center;justify-content:center;font-size:64px;background:#E7ECF7}.tzm-pcount{position:absolute;right:10px;bottom:10px;background:rgba(0,0,0,.6);color:#fff;font-size:12px;border-radius:99px;padding:3px 9px}.tzm-zhint{position:absolute;left:10px;bottom:10px;background:rgba(0,0,0,.55);color:#fff;font-size:11.5px;border-radius:99px;padding:3px 9px;pointer-events:none}" +
    ".tzm-pnav{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.85);font-size:24px;line-height:36px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25)}.tzm-pnav.l{left:8px}.tzm-pnav.r{right:8px}" +
    ".tzm-pthumbs{display:flex;gap:8px;overflow-x:auto;margin:0 0 10px;padding:2px}.tzm-pthumbs button{flex:none;width:58px;height:58px;border-radius:10px;overflow:hidden;border:2px solid transparent;padding:0;background:#E7ECF7;cursor:pointer}.tzm-pthumbs button.on{border-color:#F26A0F}.tzm-pthumbs img{width:100%;height:100%;object-fit:cover}" +
    ".tzm-ppills{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.tzm-ppills .tzm-pill{width:auto;margin:0;flex:0 0 auto}.tzm-p .tx>.tzm-pill{align-self:flex-start;flex:none;width:auto}" +
    ".tzm-pname{margin:0 0 6px;font-size:21px;line-height:1.25}.tzm-pprice{font-size:24px;font-weight:800;color:#14307F;margin:10px 0 4px}.tzm-pprice small{font-size:14px;color:#5d6980;font-weight:400}.tzm-pdesc{white-space:pre-wrap;margin:8px 0;line-height:1.5;color:#2b3550}.tzm-padd{margin-top:10px}.tzm-padd .tzm-btn{width:100%;padding:12px;font-size:16px}" +
    ".tzm-step.big button{width:42px;height:42px;font-size:20px}.tzm-psizes{margin-top:12px;border-top:1px solid #e6eaf2;padding-top:10px}.tzm-h3{margin:16px 2px 8px;font-size:16px}.tzm-hscroll{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px}" +
    ".tzm-mini{flex:0 0 130px;background:#fff;border:0;border-radius:12px;box-shadow:0 1px 3px rgba(20,32,58,.08);padding:0 0 8px;text-align:left;font:inherit;cursor:pointer;overflow:hidden;display:flex;flex-direction:column;gap:2px}.tzm-mini .im{height:90px;background:#E7ECF7;display:flex;align-items:center;justify-content:center;font-size:26px;overflow:hidden}.tzm-mini .im img{width:100%;height:100%;object-fit:cover}.tzm-mini b,.tzm-mini small{padding:0 8px}.tzm-mini b{font-size:13px}" +
    ".tzm-p{background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(20,32,58,.08);display:flex;flex-direction:column}.tzm-p .im{aspect-ratio:4/3;background:#E7ECF7;display:flex;align-items:center;justify-content:center;font-size:30px;overflow:hidden}.tzm-p .im img{width:100%;height:100%;object-fit:cover}.tzm-p .im img.none{display:none}" +
    ".tzm-p .tx{padding:8px 10px 10px;display:flex;flex-direction:column;gap:2px;flex:1}.tzm-p b{font-size:14px;line-height:1.25}.tzm-p .pr{color:#0E7C5A;font-weight:700;font-size:15px}.tzm-p .ad{margin-top:auto;padding-top:6px}" +
    ".tzm-step{display:inline-flex;align-items:center;border:1.5px solid #D5DCEA;border-radius:12px;overflow:hidden;background:#fff}.tzm-step button{border:0;background:#fff;width:34px;height:34px;font-size:18px;color:#14307F}.tzm-step span{min-width:30px;text-align:center;font-weight:700}" +
    ".tzm-bar{position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:99991}.tzm-bar button{width:100%;border:0;border-radius:16px;background:#F26A0F;color:#fff;padding:15px 18px;font-size:16px;font-weight:700;display:flex;justify-content:space-between;box-shadow:0 8px 24px rgba(242,106,15,.35)}" +
    ".tzm-line{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #EEF1F6}.tzm-line:last-child{border:0}.tzm-tot{display:flex;justify-content:space-between;font-size:17px;font-weight:700;padding-top:10px}" +
    ".tzm-lbl{display:block;font-size:13px;font-weight:600;color:#4a5670;margin:10px 0 4px}.tzm-err{color:#B42318;font-size:14px;min-height:18px;margin-top:6px}" +
    ".tzm-seg{display:flex;gap:8px}.tzm-seg label{flex:1}.tzm-seg input{position:absolute;opacity:0;width:auto}.tzm-seg span{display:block;text-align:center;border:1.5px solid #D5DCEA;border-radius:12px;padding:10px;font-weight:600;background:#fff}.tzm-seg input:checked+span{border-color:#14307F;background:#E7ECF7;color:#14307F}" +
    ".tzm-tl{display:flex;justify-content:space-between;margin:12px 0 4px;position:relative}.tzm-tl:before{content:'';position:absolute;left:12px;right:12px;top:11px;height:3px;background:#E1E6F0}.tzm-tl div{position:relative;text-align:center;font-size:11px;color:#8a94a8;flex:1}.tzm-tl div i{display:block;width:24px;height:24px;border-radius:50%;background:#E1E6F0;margin:0 auto 4px;font-style:normal;line-height:24px;color:#fff;font-size:13px}.tzm-tl div.on{color:#0E7C5A;font-weight:600}.tzm-tl div.on i{background:#0E7C5A}" +
    ".tzm-chat{display:flex;flex-direction:column;gap:6px}.tzm-m{max-width:80%;padding:8px 12px;border-radius:14px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.06);font-size:14.5px;line-height:1.4;white-space:pre-wrap;word-wrap:break-word}.tzm-m.me{align-self:flex-end;background:#DCF3E8}.tzm-mr{display:flex;gap:6px;align-items:flex-end;align-self:flex-start;max-width:86%}.tzm-mr .tzm-m{max-width:100%}.tzm-av{box-shadow:0 0 0 2px #fff,0 0 0 3px rgba(242,106,15,.45);flex:none;width:34px;height:34px;border-radius:50%;overflow:hidden;background:#EEF2FB;display:flex;align-items:center;justify-content:center;font-size:16px;cursor:zoom-in}.tzm-av img{width:100%;height:100%;object-fit:cover}.tzm-typing{font-size:13px;color:#0E7C5A;font-style:italic;padding:2px 4px}.tzm-m small{display:block;font-size:11px;color:#7a8499;margin-top:2px}" +
    ".tzm-send .tzm-pill{flex:1 1 0;min-width:0;margin:0;display:flex;align-items:center;border:1px solid #DCE2EE;border-radius:26px;background:#fff;padding:2px 4px}.tzm-send .tzm-pill input{flex:1 1 auto;min-width:0;border:0!important;outline:0;background:transparent;padding:10px 2px;min-height:44px}.tzm-pi{flex:none;width:42px;height:44px;border:0;background:none;font-size:20px;border-radius:50%;padding:0}" +
    ".tzm-go{flex:none;width:50px;height:50px;border-radius:50%;border:0;background:#F26A0F;color:#fff;font-size:20px;display:flex;align-items:center;justify-content:center;padding:0}.tzm-send .tzm-snd{display:none}.tzm-send.has-t .tzm-snd{display:flex}.tzm-send.has-t .tzm-mic{display:none}.tzm-send{align-items:center}" +
    ".tzm-send{position:fixed;left:0;right:0;bottom:0;background:#fff;padding:10px;padding-bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:8px;box-shadow:0 -2px 10px rgba(0,0,0,.06);z-index:99991}" +
    ".tzm-nav{position:fixed;left:0;right:0;bottom:0;background:#fff;display:flex;box-shadow:0 -2px 12px rgba(20,32,58,.08);padding-bottom:env(safe-area-inset-bottom);z-index:99990}.tzm-nav button{flex:1;border:0;background:none;padding:8px 0 10px;font-size:11.5px;color:#5d6980;display:flex;flex-direction:column;align-items:center;gap:2px;position:relative}.tzm-nav button span{font-size:20px}.tzm-nav button.on{color:#14307F;font-weight:700}.tzm-nav button i.tzm-udot{min-width:10px;width:10px;height:10px;padding:0;border:2px solid #fff;left:58%}.tzm-upd{border:2px solid #F26A0F;background:linear-gradient(135deg,#FFF4EA,#fff)}.tzm-nav i{position:absolute;top:4px;left:55%;background:#F26A0F;color:#fff;font-style:normal;font-size:10px;font-weight:700;border-radius:9px;min-width:16px;height:16px;line-height:16px;padding:0 3px}" +
    ".tzm-empty{text-align:center;color:#6b7690;padding:26px 10px}.tzm-empty span{font-size:40px;display:block;margin-bottom:6px}.tzm-muted{color:#6b7690;font-size:13.5px}.tzm-toast{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);background:#14203a;color:#fff;padding:10px 16px;border-radius:12px;z-index:99999;font-size:14px;max-width:90%}" +
    ".tzm-opt{display:flex;align-items:center;gap:6px;border-top:1px dashed #e3e8f0;padding:6px 0}.tzm-opt small{display:block;color:#5d6980}.tzm-opt .pr{display:block;margin:0}.tzm-opt.pk small{color:#b45309;font-weight:600}" +
    ".tzm-hrs{margin-top:10px;border-top:1px solid #eef1f6;padding-top:8px}.tzm-hrs summary{cursor:pointer;font-weight:600;font-size:14px}.tzm-hrs .tzm-line.on b,.tzm-hrs .tzm-line.on span{color:#F26A0F;font-weight:700}" +
    ".tzm-warn{background:#fff4e5;color:#8a4b00;border-radius:10px;padding:8px 10px;margin:10px 0 0;font-size:13.5px}.tzm-lpic{width:84px;height:84px;object-fit:cover;border-radius:10px;cursor:zoom-in}" +
    ".tzm-pick{position:fixed;inset:0;z-index:99996;background:#fff;display:flex;flex-direction:column}.tzm-pick-h{padding:12px 14px;padding-top:max(12px,env(safe-area-inset-top));border-bottom:1px solid #eef1f6}.tzm-pmap{flex:1;position:relative}.tzm-pin{position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);font-size:40px;z-index:99997;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}.tzm-pick-f{display:flex;gap:8px;align-items:center;padding:10px 12px;padding-bottom:max(10px,env(safe-area-inset-bottom));border-top:1px solid #eef1f6}" +
    ".tzm-meav{box-shadow:0 0 0 3px #fff,0 0 0 5px #F26A0F,0 8px 18px rgba(0,0,0,.18);width:84px;height:84px;border-radius:50%;background:#F26A0F;color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;overflow:hidden;flex:none}.tzm-meav img{width:100%;height:100%;object-fit:cover}.tzm-mehead{align-items:center;gap:12px}" +
    ".tzm-sec summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px}.tzm-sec summary::-webkit-details-marker{display:none}.tzm-sec summary small{margin-left:auto;color:#6b7690}.tzm-sec summary::after{content:'›';font-size:20px;color:#6b7690;transition:transform .2s}.tzm-sec[open] summary::after{transform:rotate(90deg)}" +
    ".tzm-seg{display:flex;background:#E7ECF7;border-radius:12px;padding:3px;margin:14px 0 4px}.tzm-seg button{flex:1;border:0;background:none;border-radius:10px;padding:8px;font:inherit;font-size:14px;font-weight:700;color:#14307F;cursor:pointer}.tzm-seg button.on{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12)}" +
    ".tzm-grpb{display:block;width:100%;text-align:left;border:0;background:#EEF3FF;color:#1E4FC4;font:inherit;font-size:13px;font-weight:700;border-radius:0 0 12px 12px;padding:7px 14px;margin:-8px 0 10px;cursor:pointer}" +
    ".tzm-ph{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:0;background:#fff;border-radius:14px;padding:10px;margin-bottom:8px;box-shadow:0 1px 3px rgba(0,0,0,.06);color:inherit;font:inherit;cursor:pointer}.tzm-ph .ph{width:54px;height:54px;flex:none;border-radius:10px;background:#F1F4FA;display:flex;align-items:center;justify-content:center;font-size:24px;overflow:hidden}.tzm-ph .ph img{width:100%;height:100%;object-fit:cover}.tzm-ph b{display:block;font-size:14.5px}.tzm-ph small{display:block;color:#5d6980;margin-top:1px}.tzm-pr{display:block;font-weight:800;color:#0E7C5A;font-size:15px;margin-top:1px}.tzm-pr small{display:inline;font-weight:600}" +
    ".tzm-hit{display:block;width:100%;text-align:left;border:0;background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:6px;box-shadow:0 1px 2px rgba(0,0,0,.05);color:inherit}.tzm-hit b{font-size:14px}.tzm-hit small{display:block;color:#5d6980}" +
    /* the Tanza look, 2026 */
    ".tzm{background:#F1F3F1;color:#15181E}.tzm-top{background:none;color:#15181E;padding:14px 16px 6px;padding-top:max(14px,env(safe-area-inset-top))}.tzm-top h1{font-size:22px;line-height:1.2}.tzm-top small{opacity:1;color:#5B6370}.tzm-body{padding:10px 16px 120px}.tzm-body h2{font-size:17px}" +
    ".tzm-ib{background:#fff;color:#15181E;border:1px solid #E0E4E0;border-radius:50%;width:42px;min-width:42px;height:42px;flex:none}.tzm-ib svg{width:21px;height:21px}.tzm-ib i{background:#1D49B8}" +
    ".tzm-search input{background:#fff;border:1px solid #E0E4E0;border-radius:999px;height:48px;padding-left:46px;font-size:16px}.tzm-search span{left:16px;top:13px;opacity:.7}.tzm-search svg,.tzm-isearch>span svg{width:21px;height:21px;display:block}" +
    ".tzm-card,.tzm-biz,.tzm-ph,.tzm-p,.tzm-mini{border:1px solid #E0E4E0;box-shadow:none;border-radius:16px}.tzm-isearch{border:1px solid #E0E4E0;box-shadow:none;background:#fff}.tzm-btn{background:#E6ECFB;color:#1D49B8}.tzm-btn.pri,.tzm-btn.go,.tzm-bar button{background:linear-gradient(135deg,#1F55F0,#1238C4);color:#fff}.tzm-bar button{box-shadow:0 8px 20px rgba(29,73,184,.28)}" +
    ".tzm-chips button,.tzm-chip{border:1px solid #E0E4E0;color:#15181E;border-radius:999px;padding:9px 15px;font-size:14px;font-weight:500;background:#fff}.tzm-chips button.on,.tzm-chip.on{background:#1D49B8;border-color:#1D49B8;color:#fff}.tzm-pr,.tzm-p .pr{color:#15181E}.tzm-pprice{color:#15181E}.tzm-pill{background:#E6ECFB;color:#1D49B8}.tzm-pill.ok{background:#DFF2E5;color:#14713A}" +
    ".tzm-nav{background:linear-gradient(180deg,#0B2262,#07174A);box-shadow:none;padding:6px 6px max(8px,env(safe-area-inset-bottom))}.tzm-nav button{color:#C9D3F0;font-size:12px;padding:2px 0 4px;gap:3px}.tzm-nav button span{width:46px;height:30px;border-radius:15px;display:flex;align-items:center;justify-content:center}.tzm-nav svg{width:22px;height:22px}.tzm-nav button.on{color:#fff}.tzm-nav button.on span{background:#2B5BE3}.tzm-nav button i{background:#DC2F26}" +
    ".tzm-nav button.bk span{width:58px;height:58px;border-radius:50%;background:#F97316;color:#15181E;border:4px solid #F1F3F1;margin-top:-30px}.tzm-nav button.bk svg{width:26px;height:26px}.tzm-nav button.bk i{top:-24px;left:60%}" +
    ".tzm-sh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:20px 0 10px}.tzm-sh h2{margin:0}.tzm-lk{border:0;background:none;color:#1D49B8;font-weight:600;padding:6px 0;font-size:14px}" +
    ".tzm-cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:10px}.tzm-cat{border:1px solid #E0E4E0;background:#fff;border-radius:16px;padding:12px 2px 10px;display:flex;flex-direction:column;align-items:center;gap:7px;font-size:12px;font-weight:500;color:#15181E;line-height:1.2;overflow:hidden}.tzm-cat span{font-size:22px;width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#E0F1E5}.tzm-cat:nth-child(4n+2) span{background:#FCEBD3}.tzm-cat:nth-child(4n+3) span{background:#E9E1FA}.tzm-cat:nth-child(4n) span{background:#DFE7FB}.tzm-cat em{font-style:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    ".tzm-near{display:flex;gap:10px;overflow-x:auto;padding-bottom:4px;margin:0 -16px;padding-left:16px;padding-right:16px;scrollbar-width:none}.tzm-near>button{flex:0 0 156px;border:1px solid #E0E4E0;background:#fff;border-radius:16px;padding:0 0 10px;text-align:left;overflow:hidden;color:inherit}.tzm-near .ph{height:84px;background:#E6ECFB;display:flex;align-items:center;justify-content:center;font-size:32px}.tzm-near .ph img{width:100%;height:100%;object-fit:cover}.tzm-near>button{display:flex;flex-direction:column}.tzm-near .ph{flex:none}.tzm-near b,.tzm-near small{display:block;padding:0 10px;overflow-wrap:anywhere;text-align:start}.tzm-near b{margin-top:8px;font-size:14px}.tzm-near small{color:#5B6370;font-size:12.5px}.tzm-near small.tzm-km,.tzm-pc small.tzm-km{color:#1D49B8;font-weight:600}.tzm-pill.km{background:#E6ECFB;color:#1D49B8}" +
    ".tzm-ai{width:100%;display:flex;align-items:center;gap:12px;text-align:start;border:1px solid #E0E4E0;background:#fff;border-radius:16px;padding:12px 14px;color:#15181E;margin-top:4px}.tzm-ai>span{flex:none;width:44px;height:44px;border-radius:12px;background:#E9E1FA;color:#6B3FC4;display:flex;align-items:center;justify-content:center}.tzm-ai svg{width:22px;height:22px;flex:none}.tzm-ai b{flex:1;min-width:0;font-size:16px}.tzm-ai small{display:block;font-weight:400;font-size:13.5px;color:#5B6370;margin-top:2px}.tzm-lr .tzm-line{font-size:14.5px;padding:8px 0}" +
    ".tzm-loc{width:100%;border:0;border-radius:16px;background:linear-gradient(135deg,#1F55F0,#1238C4);color:#fff;padding:16px;font-size:16px;font-weight:600;display:flex;align-items:center;gap:10px}.tzm-loc svg{width:22px;height:22px}" +
    ".tzm-pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.tzm-pc{position:relative;border:1px solid #E0E4E0;background:#fff;border-radius:16px;padding:10px;text-align:center;display:flex;flex-direction:column;gap:2px;color:inherit;font:inherit;min-width:0}.tzm-pc.in{border:2px solid #1D49B8;background:#EEF3FF;padding:9px}.tzm-pc .im{height:104px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:36px;overflow:hidden;margin-bottom:6px;background:#F4F6F4}.tzm-pc .im img{width:100%;height:100%;object-fit:cover}.tzm-pc .im img.ex,.tzm-mini .im img.ex,.tzm-pnone img.ex{object-fit:contain;width:auto;max-width:100%;height:88%;background:none}.tzm-pbig-w{position:relative}.tzm-exn{position:absolute;right:12px;bottom:10px;background:#fff;color:#5B6370;border:1px solid #E0E4E0;border-radius:999px;padding:3px 10px;font-size:12px}.tzm-pc b{font-size:14.5px;line-height:1.25;overflow-wrap:anywhere}.tzm-pc .p{font-size:14.5px;color:#3F4650}.tzm-pc small{color:#5B6370;font-size:12.5px;overflow-wrap:anywhere}.tzm-pc.no{opacity:.6}" +
    ".tzm-sz{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 12px}.tzm-sz button{border:1.5px solid #D5DAD5;background:#fff;border-radius:12px;padding:10px 14px;min-width:64px;font-weight:600;color:#15181E}.tzm-sz button.on{border-color:#1D49B8;background:#EEF3FF;color:#1D49B8}.tzm-sz button.no{opacity:.5;text-decoration:line-through}.tzm-ol{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #ECEFEC}.tzm-ol b{display:block;font-size:17px}.tzm-ol small{color:#5B6370;display:block}" +
    ".tzm-step{border:0;gap:4px;background:none;border-radius:0}.tzm-step button{background:#E6ECFB;color:#1D49B8;border-radius:10px;width:38px;height:38px}.tzm-about>summary{list-style:none;cursor:pointer;color:#1D49B8;font-weight:600;font-size:14px;padding:10px 0 0}.tzm-about>summary::-webkit-details-marker{display:none}" +
    /* choosing products: tap + to add, then the red ✕ takes it out and − 1 + changes how many */
    ".tzm-pc>.go{flex:1;display:flex;flex-direction:column;gap:2px;border:0;background:none;padding:0;color:inherit;font:inherit;text-align:center;min-width:0;width:100%}.tzm-add{margin-top:8px;border:0;border-radius:11px;background:#E6ECFB;color:#1D49B8;font-weight:600;min-height:40px;width:100%;padding:4px 6px;font-size:14px;line-height:1.2}.tzm-add:active{transform:scale(.97)}.tzm-pc .tzm-step{margin-top:8px;display:flex;justify-content:space-between}.tzm-step span{overflow-wrap:anywhere;line-height:1.15}.tzm-pc .tzm-step button{width:40px;height:40px;flex:none;background:#1D49B8;color:#fff}" +
    ".tzm-x{border:0;background:none;padding:0;width:40px;height:40px;flex:none;display:grid;place-items:center;color:#fff}.tzm-x i{width:27px;height:27px;border-radius:50%;background:#C62828;display:grid;place-items:center;box-shadow:0 1px 4px rgba(0,0,0,.28)}.tzm-x svg{width:16px;height:16px;stroke-width:2.8}.tzm-x:active i{transform:scale(.9)}.tzm-pc>.tzm-x{position:absolute;top:0;inset-inline-start:0;z-index:2}.tzm-pick1{color:#1D49B8!important;font-weight:600}" +
    /* long names and words stay inside their own box */
    ".tzm,.tzm-body{overflow-wrap:break-word}.tzm-m,.tzm-card,.tzm-biz,.tzm-muted{overflow-wrap:anywhere}.tzm-btn.full,.tzm-card .tzm-btn{white-space:normal;max-width:100%}.tzm-m>*{min-width:0;max-width:100%}.tzm-m small{overflow-wrap:break-word}.tzm-m>small{min-width:min-content}.tzm-code input{min-width:0;flex:1 1 0}.tzm-code .tzm-btn{flex:none;white-space:nowrap}.tzm .tzm-cat{font-size:12px}.tzm-tl div{hyphens:auto}.tzm-tot{flex-wrap:wrap;gap:0 10px}.tzm-tot>:last-child{margin-inline-start:auto}@media (max-width:420px){.tzm .tzm-cat{font-size:11.5px}.tzm-tl div{font-size:10px;hyphens:auto}}@media (max-width:360px){.tzm-tl div{font-size:9px}.tzm-contact{grid-template-columns:repeat(2,1fr)}.tzm-ag{flex-wrap:wrap}.tzm-ag>.tzm-grow{flex:1 1 60%}.tzm .tzm-row h1{font-size:15px}.tzm-biz b{font-size:14px}}.tzm-biz small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tzm-biz>.tzm-muted{flex:none}" +
    ".tzm-line{flex-wrap:wrap}.tzm-line>.tzm-grow{flex:1 1 110px;min-width:0;overflow-wrap:anywhere}.tzm-line .tzm-x{margin-inline-end:-8px}.tzm-ol{flex-wrap:wrap}.tzm-ol>.tzm-grow{flex:1 1 110px;min-width:0}.tzm-own{display:inline-flex;align-items:center;gap:2px}.tzm-padd .tzm-own{display:flex;gap:8px}" +
    ".tzm-shade{position:fixed;inset:0;z-index:99992;background:rgba(10,18,40,.45);display:flex;align-items:flex-end;justify-content:center;animation:tzmFade .16s}.tzm-sheet{background:#fff;border-radius:22px 22px 0 0;width:100%;max-width:560px;max-height:86%;overflow:auto;padding:16px 16px max(16px,env(safe-area-inset-bottom));animation:tzmUp .2s ease-out}.tzm-sheet h2{margin:0;font-size:18px;overflow-wrap:anywhere}.tzm-sheet .tzm-btn{margin-top:12px}.tzm-shade.st,.tzm-shade.st .tzm-sheet{animation:none}@media(min-width:700px){.tzm-shade{align-items:center}.tzm-sheet{border-radius:22px}}@keyframes tzmUp{from{opacity:0}}@keyframes tzmFade{from{opacity:0}}@media(prefers-reduced-motion:reduce){.tzm-shade,.tzm-sheet{animation:none}}" +
    /* the shop's own card stays small, so the products are in view at once */
    ".tzm-sc{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tzm .tzm-sc>*{flex:1 1 auto;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:11px;background:#E6ECFB;color:#1D49B8;font-size:13.5px;font-weight:600;padding:9px 6px;min-height:40px;text-decoration:none}@media(max-width:400px){.tzm-top h1{font-size:19px}}@media(max-width:350px){.tzm-pg{grid-template-columns:1fr 1fr}}" +
    ".tzm ::placeholder{color:#737B87;-webkit-text-fill-color:#737B87;opacity:1}.tzm-toast{left:12px;right:12px;margin:0 auto;width:fit-content;max-width:min(92%,480px);transform:none;display:flex;align-items:center;gap:14px}.tzm-toast button{border:0;background:none;color:#9DB8FF;font:inherit;font-weight:700;padding:6px 2px;cursor:pointer}" +
    ".tzm-send1{position:fixed;left:0;right:0;bottom:0;z-index:99991;background:#fff;border-top:1px solid #E0E4E0;padding:8px 16px max(12px,env(safe-area-inset-bottom))}.tzm-send1 .tzm-err{min-height:0;margin:0 0 6px}.tzm-send1 .tzm-err:empty{display:none}.tzm-send1 .tzm-btn{margin:0;white-space:normal}.tzm-me1{display:flex;align-items:center;gap:10px}.tzm-me1 .tzm-grow{min-width:0;overflow-wrap:anywhere}.tzm-lk2{border:0;background:none;color:#1D49B8;font-weight:600;padding:10px 0;font-size:14.5px}.tzm-ag{display:flex;gap:10px;align-items:center;text-align:start;width:100%}.tzm-ag .tzm-btn{flex:none}.tzm-mini{position:relative}.tzm-mini .tzm-add,.tzm-mini .tzm-step{margin:auto 8px 0;width:auto}.tzm-mini .tzm-step{display:flex;justify-content:space-between}.tzm-mini .tzm-step button{width:36px;height:40px;flex:none;background:#1D49B8;color:#fff}.tzm-mini>.tzm-x{position:absolute;top:0;inset-inline-start:0}.tzm-mini b{overflow-wrap:anywhere}";
  var B = { ty: {}, tyN: {}, rc: {}, el: null, view: "home", pub: "", shop: null, items: [], cat: "", q: "", cart: {}, listed: [], prof: null, orders: {}, ounsub: {}, chats: {}, cunsub: {}, msgs: null, munsub: null, chatPub: "", hist: [] };
  function cartKey() { return "tzm-cart"; }
  function loadCart() { try { B.cart = JSON.parse(lsGet(cartKey()) || "{}") || {}; } catch (e) { B.cart = {}; } }
  function saveCart() { lsSet(cartKey(), JSON.stringify(B.cart)); }
  function cartOf(pub) { return B.cart[pub] || (B.cart[pub] = {}); }
  function cartCount(pub) { var c = B.cart[pub] || {}, n = 0; Object.keys(c).forEach(function (k) { n += c[k].q; }); return n; }
  function cartTotal(pub) { var c = B.cart[pub] || {}, t = 0; Object.keys(c).forEach(function (k) { t += c[k].q * c[k].price; }); return t; }
  /* a message with a way back: the ✕ takes a product out in one tap, so one tap also brings it back */
  function undo(t, fn) {
    document.querySelectorAll(".tzm-toast").forEach(function (x) { x.remove(); });
    var d = document.createElement("div"), b = document.createElement("button"), s = document.createElement("span"); d.className = "tzm-toast"; d.setAttribute("role", "status"); s.textContent = t; b.type = "button"; b.textContent = tr("Undo"); b.onclick = function () { d.remove(); fn(); };
    d.appendChild(s); d.appendChild(b); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 6000);
  }
  function toast(t) { var d = document.createElement("div"); d.className = "tzm-toast"; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  function profKey() { return "buyers/" + uid(); }
  function saveProf(p) { B.prof = Object.assign(B.prof || {}, p); lsSet("tzm-prof", JSON.stringify(B.prof)); return fs.doc(profKey()).set(p, { merge: true }).catch(function () {}); }
  function bizEmoji(d) { var m = { shop: "🏪", supermarket: "🛒", wholesale: "📦", kiosk: "🏬", salon: "💇", barber: "💈", beauty: "💅", tailor: "🧵", restaurant: "🍲", fastfood: "🍟", cafe: "☕", bakery: "🥐", juice: "🥤", bar: "🍺", butchery: "🥩", fish: "🐟", greengrocer: "🥬", farm: "🌾", livestock: "🐄", agrovet: "🌱", pharmacy: "💊", clinic: "🩺", cosmetics: "💄", fashion: "👗", mitumba: "👕", electronics: "📱", repairs: "🔧", hardware: "🔨", garage: "🚗", spares: "⚙️", fuel: "⛽", stationery: "📚", mobile: "💸", transport: "🚚", carwash: "🧽", school: "🎓", lodge: "🛏️", events: "🎉", photo: "📷", gym: "🏋️", crafts: "🧺", furniture: "🪑", water: "💧", online: "🌐", rental: "👗", hire: "🚜" }; return m[d && d.biz] || "🛍️"; }

  var IC = { x: '<path d="M6 6l12 12M18 6L6 18"/>', home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', cart: '<path d="M4 5h2l2.2 10.2a1 1 0 0 0 1 .8H18a1 1 0 0 0 1-.8L20.5 8H7"/><circle cx="10" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>', ord: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>', me: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.7-3.8 3.4-6 7-6s6.3 2.2 7 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', back: '<path d="M15 18l-6-6 6-6"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', next: '<path d="M9 6l6 6-6 6"/>', out: '<path d="M9 7L4 12l5 5"/><path d="M4 12h11a5 5 0 0 1 5 5v1"/>' };
  function ico(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; }
  /* a picture for a category: the owner writes the category in their own words */
  var CATI = [[/drink|bever|water|soda|juice|vinywaji/, "🥤"], [/fruit|veg|matunda|mboga/, "🥬"], [/grain|cereal|bean|pulse|rice|nafaka/, "🌾"], [/snack|bak|bread/, "🍪"], [/spice/, "🌶️"], [/meat|butch|fish|nyama|samaki/, "🥩"], [/food|grocer|chakula/, "🛒"], [/bed|mattress|furnit|godoro|samani/, "🛏️"], [/shoe|viatu/, "👟"], [/cloth|fashion|wear|shirt|nguo/, "👕"], [/phone|simu/, "📱"], [/electr|comput|laptop/, "🔌"], [/cosmet|makeup|perfume|hair|beauty|personal/, "💄"], [/pharm|medic|dawa/, "💊"], [/baby|toy|child/, "🧸"], [/build|hardware|iron|steel|paint|plumb|tool|tile|cement/, "🔨"], [/station|book|school|office/, "📚"], [/house|home|kitchen|clean|nyumba/, "🧼"], [/car|motor|spare|tyre/, "🚗"], [/farm|agri|seed|animal/, "🌱"], [/gas|charcoal/, "🔥"], [/service|huduma/, "✂️"], [/rent|hire/, "🔁"]];
  /* the ready-made categories have a picture of their own */
  var CATE = {"Groceries": "🛒", "Dairy & eggs": "🥛", "Meat & fish": "🥩", "Bakery": "🍞", "Snacks": "🍪", "Frozen": "🧊", "Spices & herbs": "🌶️", "Cooked food": "🍲", "Alcohol & spirits": "🍷", "Animal feed": "🐄", "Animal medicines": "💉", "Livestock & poultry": "🐔", "Farm tools": "⛏️", "Irrigation & water": "🚿", "Cash crops": "☕", "Phone accessories": "🎧", "Computers & laptops": "💻", "TV & audio": "📺", "Home appliances": "🔌", "Solar & power": "☀️", "Lights & electrical": "💡", "Cameras & security": "📹", "Women's clothes": "👗", "Children's clothes": "👶", "Bags & wallets": "👜", "Fabrics & kitenge": "🧵", "Jewellery & watches": "💍", "Uniforms": "🥼", "Hair & wigs": "💇", "Perfume": "🌸", "Medical supplies": "🩺", "Baby": "🍼", "Kitchenware": "🍳", "Cleaning supplies": "🧹", "Home decor": "🖼️", "Building materials": "🧱", "Iron & steel": "🔩", "Timber": "🪵", "Paint": "🎨", "Plumbing": "🚰", "Tools": "🔧", "Spare parts": "⚙️", "Tyres": "🛞", "Oils & lubricants": "🛢️", "Mobile money": "💸", "Printing & photocopy": "🖨️", "Repairs": "🛠️", "Gifts": "🎁", "Toys & sports": "⚽", "Seafood": "🦐", "Nuts & dried fruits": "🥜", "Ice cream & desserts": "🍨", "Hot drinks": "☕", "Fresh juice & smoothies": "🧃", "Fishing gear": "🎣", "Beekeeping": "🐝", "Flowers & plants": "🌷", "Farm machines": "🚜", "Tablets & smart watches": "⌚", "Gaming": "🎮", "Printers & internet": "🖨️", "Musical instruments": "🎸", "Sportswear": "🏃", "Underwear & socks": "🧦", "Wedding & formal wear": "👰", "Religious wear": "🧕", "Caps, belts & glasses": "🧢", "Skin care": "🧴", "Nails": "💅", "Salon & barber tools": "💈", "Vitamins & supplements": "💪", "Traditional medicine": "🌿", "Eye & dental care": "👓", "Gym & fitness": "🏋️", "Plastic goods": "🪣", "Carpets & mats": "🧶", "Garden": "🪴", "Party supplies": "🎈", "Tiles & flooring": "🔲", "Roofing": "🏠", "Doors, windows & glass": "🚪", "Safety gear": "🦺", "Cars & trucks": "🚘", "Motorbikes & bicycles": "🏍️", "Car batteries": "🔋", "Car care & accessories": "🧽", "Art & crafts": "🎨", "Handmade & souvenirs": "🪆", "Packaging": "📦", "Sewing & tailoring": "🧵", "Beauty services": "💇", "Transport & delivery": "🚚", "Rooms & lodging": "🛏️", "Health services": "🩺", "Laundry & cleaning services": "🧺", "Courses & training": "🎓", "Photo & video": "📷", "Events & tickets": "🎟️", "Digital products": "💾", "Land & houses": "🏡"};
  function catIcon(c, name) { if (Object.prototype.hasOwnProperty.call(CATE, c)) return CATE[c]; if (name) c += " " + name; var n = norm(c); for (var i = 0; i < CATI.length; i++) if (CATI[i][0].test(n)) return CATI[i][1]; return "🛍️"; }
  /* a product with no photo of its own gets an example photo that fits its name, or the picture of its category */
  function exPic(cat, name) { var u = window.TzPic ? TzPic.url(name) : ""; return u ? '<img class="ex" src="' + u + '" alt="" loading="lazy">' : catIcon(cat, name); }
  /* sizes of one product are shown as one product: [{ it: the size to show, l: [every size] }] */
  function grpItems(L) {
    var by = {}, out = [];
    L.forEach(function (it) { if (!it.vg) { out.push({ it: it, l: [it] }); return; } var g = by[it.vg]; if (g) g.l.push(it); else out.push(by[it.vg] = { it: it, l: [it] }); });
    out.forEach(function (g) { if (g.l.length > 1) { g.l.sort(function (a, b) { return (+a.vi || 0) - (+b.vi || 0); }); g.it = g.l.filter(function (x) { return !isOut(x); })[0] || g.l[0]; } });
    return out;
  }
  function sizesOf(it) { return it.vg ? (B.items || []).filter(function (x) { return x.vg === it.vg; }).sort(function (a, b) { return (+a.vi || 0) - (+b.vi || 0); }) : [it]; }
  function isOut(it) { return it.st === "out" || (it.kind === "rent" && it.av === 0); }
  function minP(l) { return Math.min.apply(null, l.map(function (x) { return +x.price || 0; })); }
  /* the ways one item is sold: single, and every pack. "|pk" is the first pack, as older baskets call it */
  function optsOf(it) {
    var o = [{ k: it.id, lab: it.unit ? "1 " + it.unit : tr("Single"), price: it.price }], ps = it.pks && it.pks.length ? it.pks : it.pk ? [it.pk] : [];
    ps.forEach(function (p, i) { if (p && p.u && p.n > 0 && p.price > 0) o.push({ k: it.id + (i ? "|u:" + p.u : "|pk"), lab: "1 " + p.u, sub: tf("{0} {1} inside", p.n, tr(it.unit || "pieces")), price: p.price, n: p.n, u: p.u }); });
    return o;
  }
  /* what is in the basket of these products, one entry for each size or pack */
  function keysIn(c, ids) { return Object.keys(c).filter(function (k) { return ids.indexOf(k.split("|")[0]) >= 0; }); }
  function xBtn(b, v, name, p) { return '<button type="button" class="tzm-x" data-b="' + b + '" data-v="' + esc(v) + '"' + (p ? ' data-p="' + p + '"' : "") + ' title="' + esc(tr("Remove from the basket")) + '" aria-label="' + esc(tr("Remove from the basket") + ": " + name) + '"><i>' + ico("x") + '</i></button>'; }
  function stepBtn(k, n, rent, p, plus, minus, less) {
    var at = ' data-v="' + esc(k) + '"' + (p ? ' data-p="' + p + '"' : "");
    return '<span class="tzm-step"><button type="button" data-b="' + (minus || "dec") + '"' + (less ? ' data-v="' + esc(less) + '"' : at) + ' aria-label="' + esc(tr("One less")) + '">−</button><span>' + (rent ? tf("{0} days", n) : n) + '</span><button type="button" data-b="' + (plus || "inc") + '"' + at + ' aria-label="' + esc(tr("One more")) + '">+</button></span>';
  }
  /* under each product of a shop: "Add", or how many are chosen. A product with sizes or packs asks which one first */
  function gridCtl(g, c) {
    var it = g.it, ask = g.l.length > 1 || optsOf(it).length > 1, ids = g.l.map(function (x) { return x.id; }), ks = keysIn(c, ids), n = inCart(c, ids);
    if (!n) return g.l.every(isOut) ? "" : '<button type="button" class="tzm-add" data-b="' + (ask ? "pick" : "inc") + '" data-v="' + esc(it.id) + '">+ ' + tr(it.kind === "rent" ? "Rent" : "Add") + '</button>';
    /* one size chosen: − takes one of it away. Two or more: Tanza asks which */
    return stepBtn(ask ? it.id : ks[0], n, it.kind === "rent", "", ask ? "pick" : "inc", ask && ks.length > 1 ? "pick" : "dec", ks.length > 1 ? "" : ks[0]) + xBtn("rmp", ids.join(" "), g.l.length > 1 ? it.vn || it.name : it.name);
  }
  /* the sizes and packs of one product in a small window, each with its own − 1 + */
  function pickSheet() {
    var it = B.pick && (B.items || []).filter(function (x) { return x.id === B.pick; })[0], d = B.shop; if (!it || !d) return "";
    var c = cartOf(d.id), sz = sizesOf(it), many = sz.length > 1, n = inCart(c, sz.map(function (x) { return x.id; })), rows = "";
    sz.forEach(function (x) { optsOf(x).forEach(function (o, i) {
      var q = c[o.k] ? c[o.k].q : 0, nm = [many ? x.vs || x.name : "", i || !many ? o.lab : ""].filter(Boolean).join(" · ");
      rows += '<div class="tzm-ol"><span class="tzm-grow"><b>' + esc(nm) + '</b><small>' + money(o.price, d) + (o.sub ? " · " + esc(o.sub) : "") + '</small></span>' + (isOut(x) ? '<span class="tzm-pill out">' + tr("Out of stock") + '</span>' : q ? '<span class="tzm-own">' + stepBtn(o.k, q, x.kind === "rent") + xBtn("rmk", o.k, nm) + '</span>' : '<button class="tzm-btn" data-b="inc" data-v="' + esc(o.k) + '">+ ' + tr("Add") + '</button>') + '</div>';
    }); });
    return '<div class="tzm-shade' + (B.pickOn === B.pick ? " st" : "") + '" data-b="pickx"><div class="tzm-sheet" role="dialog" aria-modal="true" data-b="keep"><h2>' + esc(many ? it.vn || it.name : it.name) + '</h2><p class="tzm-muted" style="margin:2px 0 8px">' + tr(many ? "Choose the size" : "Choose how to buy it") + '</p>' + rows + '<button class="tzm-btn pri full" data-b="pickx">' + tr("Done") + (n ? ' · ' + tf("{0} in basket", n) : "") + '</button></div></div>';
  }
  /* the newest things this buyer ordered, newest first, one row for each product */
  function pastItems(pub) {
    var seen = {}, out = [];
    orderList().forEach(function (o) { if (o.pub !== pub || o.status === "cancelled") return; (o.items || []).forEach(function (i) { if (!seen[i.pid]) { seen[i.pid] = 1; out.push(i.pid); } }); });
    return out;
  }
  function inCart(c, ids) { var n = 0; Object.keys(c).forEach(function (k) { if (ids.indexOf(k.split("|")[0]) >= 0) n += c[k].q; }); return n; }

  function shell(title, sub, back, extra) {
    return '<div class="tzm-top"><div class="tzm-row">' + (back ? '<button class="tzm-ib" data-b="back" aria-label="' + esc(tr("Back")) + '">' + ico("back") + '</button>' : "") +
      '<div class="tzm-grow"><h1>' + esc(title) + '</h1>' + (sub ? '<small>' + esc(sub) + '</small>' : "") + '</div>' + (extra || "") + '</div>' + (back ? "" : '<div class="tzm-search"><span>' + ico("search") + '</span><input data-bq placeholder="' + esc(tr("Search businesses or products")) + '" value="' + esc(B.q) + '"></div>') + '</div>';
  }
  function nav() {
    var unreadO = Object.keys(B.orders).filter(function (k) { var o = B.orders[k]; return o && o.upd > (+(lsGet("tzm-oseen-" + k) || 0)); }).length;
    var unreadC = Object.keys(B.chats).reduce(function (n, k) { return n + ((B.chats[k] && B.chats[k].unreadBuyer) || 0); }, 0);
    var it = [["home", "home", "Market"], ["orders", "ord", "My orders", unreadO], ["cart", "cart", "Basket", allCartCount()], ["chats", "chat", "Messages", unreadC], ["me", "me", "Me"]];
    return '<div class="tzm-nav">' + it.map(function (x) { return '<button class="' + (B.view === x[0] || (x[0] === "home" && (B.view === "cat" || B.view === "shops" || B.view === "list")) ? "on" : "") + (x[0] === "cart" ? " bk" : "") + '" data-b="go" data-v="' + x[0] + '"><span>' + ico(x[1]) + '</span>' + tr(x[2]) + (x[3] ? '<i>' + x[3] + '</i>' : (x[0] === "me" && window.__tzUpdate ? '<i class="tzm-udot"></i>' : "")) + '</button>'; }).join("") + '</div>';
  }
  function render() {
    if (!B.el) return;
    var h = "";
    if (B.view === "home") h = vHome(); else if (B.view === "cat") h = vCat(); else if (B.view === "shops") h = vShops(); else if (B.view === "grp") h = vGrp(); else if (B.view === "shop") h = vShop(); else if (B.view === "prod") h = vProd(); else if (B.view === "cart") h = vCart(); else if (B.view === "orders") h = vOrders(); else if (B.view === "order") h = vOrder(); else if (B.view === "chats") h = vChats(); else if (B.view === "chat") h = vChat(); else if (B.view === "me") h = vMe(); else if (B.view === "list") h = vList();
    var sc = B.el.querySelector(".tzm-body"), keep = sc && B.lastView === B.view ? sc.scrollTop : 0, focus = document.activeElement && document.activeElement.hasAttribute && document.activeElement.hasAttribute("data-bq");
    var la = document.activeElement, lf = B.view === "list" && la && la.hasAttribute && la.hasAttribute("data-blist") ? la.selectionStart : -1;
    if (B.view !== "shop") B.pick = "";
    if (B.pick) h += pickSheet();
    var shs = B.el.querySelector(".tzm-sheet"), shT = shs ? shs.scrollTop : 0;
    TzPaint.into(B.el, h, { keep: B.lastView === B.view, reset: true }); B.lastView = B.view; B.pickOn = B.pick; if (shT && (shs = B.el.querySelector(".tzm-sheet"))) shs.scrollTop = shT;
    if (lf >= 0) { var lt = B.el.querySelector("[data-blist]"); if (lt) { lt.focus(); try { lt.setSelectionRange(lf, lf); } catch (er) {} } }
    var nb = B.el.querySelector(".tzm-body"); if (nb) nb.scrollTop = B.view === "chat" ? nb.scrollHeight : keep;
    if (focus) { var q = B.el.querySelector("[data-bq]"); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
    fillImgs(B.el);
    if (B.view === "prod") pbigSync(B.el.querySelector(".tzm-pdv"));
  }
  function go(v, push) { if (push !== false && B.view !== v) B.hist.push(B.view); B.view = v; render(); }
  function back() { var v = B.hist.pop() || "home"; if (B.munsub && v !== "chat") { B.munsub(); B.munsub = null; } B.view = v; render(); }

  /* ----- market home ----- */
  function loadListed() {
    return fs.collection("market").where("listed", "==", true).limit(600).get().then(function (s) {
      B.listed = s.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }).filter(function (x) { return x.open !== false; });
      B.listed.sort(function (a, b) { return (b.upd || 0) - (a.upd || 0); }); render();
    }).catch(function () { B.listedErr = 1; render(); });
  }
  function bizCard(d, extra) {
    var ph = d.photos && d.photos[0] ? '<img data-mimg="' + d.id + '/' + esc(d.photos[0]) + '" alt="">' : (d.logo ? '<img data-mimg="' + d.id + '/' + esc(d.logo) + '" alt="">' : bizEmoji(d));
    return '<button class="tzm-biz" data-b="open" data-v="' + d.id + '"><span class="ph">' + ph + '</span><span class="tzm-grow"><b>' + esc(d.name || "") + '</b><small>' + esc([tr(d.bizName || ""), d.city].filter(Boolean).join(" · ")) + '</small>' + (extra || (d.n ? '<span class="tzm-pill">' + tf("{0} products", d.n) + '</span>' : "")) + (d.deliver ? '<span class="tzm-pill ok">🚚 ' + tr("Delivery") + '</span>' : "") + openPill(d) + (d.quiet && !d.geo ? "" : distTag(d)) + '</span><span>›</span></button>' + (extra ? "" : grpBtn(d));
  }
  /* branches: shops of one business share a business id (grp) */
  function grpOf(g) { return g ? B.listed.filter(function (x) { return x.grp === g; }) : []; }
  function grpBtn(d) { var n = d.grp ? grpOf(d.grp).length : 0; return n > 1 ? '<button class="tzm-grpb" data-b="grp" data-v="' + esc(d.grp) + '">🏬 ' + tf("See all {0} branches", n) + ' ›</button>' : ""; }
  function byNear(L) { var here = herePlace(); if (!here) return L; return L.slice().sort(function (x, y) { return (x.geo ? km(here, x.geo) : 1e9) - (y.geo ? km(here, y.geo) : 1e9); }); }
  function vGrp() {
    var L = byNear(grpOf(B.grp)), f = L[0] || {};
    var h = shell(f.grpName || f.name || tr("Business"), tf("{0} branches", L.length), true) + '<div class="tzm-body">';
    h += L.length ? L.map(function (d) { return bizCard(d, d.n ? '<span class="tzm-pill">' + tf("{0} products", d.n) + '</span>' : " "); }).join("") : '<div class="tzm-empty"><span>🏬</span>' + tr("Loading…") + '</div>';
    return h + '</div>' + nav();
  }
  /* every product of every active business, with its price, shop and distance */
  function allProds() {
    if (B.apL === B.listed && B.apAt === herePlace()) return B.ap;
    var here = herePlace(), out = [];
    B.listed.forEach(function (d) {
      var dist = here && d.geo ? km(here, d.geo) : null;
      if (d.pl && d.pl.length) d.pl.forEach(function (x) { out.push({ d: d, n: x.n, p: x.p, c: x.c || "", u: x.u || "", s: x.s, f: x.f || "", i: x.i, g: x.g || "", gn: x.gn || "", k: dist }); });
      else (d.kw || []).forEach(function (k) { out.push({ d: d, n: k, p: null, c: "", u: "", k: dist }); });
    });
    B.ap = out; B.apL = B.listed; B.apAt = here; return out;
  }
  function prodCats() { var m = {}; allProds().forEach(function (x) { if (x.c) m[x.c] = (m[x.c] || 0) + 1; }); return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 80); }
  function prodHit(x) {
    var d = x.d, ph = x.f ? '<img data-mimg="' + d.id + '/' + esc(x.f) + '" alt="">' : exPic(x.c, x.gn || x.n), nm = x.many ? x.gn : x.n;
    return '<button class="tzm-pc' + (x.s === "out" ? " no" : "") + '" data-b="open" data-v="' + d.id + '" data-q="' + esc(nm) + '"' + (x.i ? ' data-i="' + esc(x.i) + '"' : "") + '><span class="im">' + ph + '</span><b>' + esc(nm) + '</b>' +
      (x.p != null ? '<span class="p">' + (x.many ? tf("from {0}", esc(money(x.p, d))) : esc(money(x.p, d))) + '</span>' : "") +
      '<small>' + esc(d.name || "") + '</small>' + distLine(d) + (x.s === "out" ? '<small>' + tr("Out of stock") + '</small>' : x.many ? '<small>' + tf("{0} sizes", x.many) + '</small>' : "") + '</button>';
  }
  /* the sizes of one product in one shop become one result */
  function groupHits(L) {
    var by = {}, out = [];
    L.forEach(function (x) { if (!x.g) { out.push(x); return; } var k = x.d.id + "|" + x.g, o = by[k]; if (!o) { out.push(by[k] = Object.assign({}, x, { cnt: 1 })); return; } o.cnt++; if (o.s === "out" && x.s !== "out") { o.s = x.s; o.i = x.i; } if (x.p != null && x.p < o.p) o.p = x.p; if (!o.f && x.f) o.f = x.f; });
    out.forEach(function (o) { if (o.cnt > 1) o.many = o.cnt; }); return out;
  }
  function findProds(q, cat) {
    var L = allProds().filter(function (x) { return (!cat || x.c === cat) && (!q || norm(x.n + " " + x.c + " " + (q && x.c ? tr(x.c) : "")).indexOf(q) >= 0 || (window.TZAI && TZAI.finds(q, x.n))); });
    L.sort(function (a, b) { var ka = a.k == null ? 1e9 : a.k, kb = b.k == null ? 1e9 : b.k; if (ka !== kb) return ka - kb; return (a.p == null ? 1e15 : a.p) - (b.p == null ? 1e15 : b.p); });
    return groupHits(L);
  }
  function hitsHTML(L, n) { return L.length ? '<div class="tzm-pg">' + L.slice(0, n).map(prodHit).join("") + '</div>' : (B.listed.length ? '<p class="tzm-muted">' + tr("No product matches.") + '</p>' : waitHTML()); }
  function waitHTML() { return '<div class="tzm-empty"><span>🏪</span>' + (B.listedErr ? tr("Could not load businesses. Check the internet.") : tr("Loading…")) + '</div>'; }
  function nearErr() { return B.nearErr ? '<p class="tzm-muted">' + tr("Allow location to see businesses near you.") + '</p>' : ""; }
  function vHome() {
    var q = norm(B.q), mine = (B.prof && B.prof.shops) || [], here = herePlace();
    var h = shell(tr("Tanza Market"), "", false, '<button class="tzm-ib" data-b="first" aria-label="' + esc(tr("First screen")) + '" title="' + esc(tr("Back to the first screen (buyer, worker or owner)")) + '">' + ico("out") + '</button>');
    h += '<div class="tzm-body">';
    if (q) {
      var biz = byNear(B.listed.filter(function (d) { return norm([d.name, d.bizName, d.grpName, d.city, d.location].join(" ")).indexOf(q) >= 0; }));
      h += '<div class="tzm-sh"><h2>' + tr("Products") + '</h2></div>' + hitsHTML(findProds(q, ""), 60);
      h += '<h2>' + tr("Businesses") + '</h2>' + (biz.length ? biz.slice(0, 30).map(function (d) { return bizCard(d); }).join("") : '<p class="tzm-muted">' + tr("No business matches.") + '</p>');
      return h + '</div>' + nav();
    }
    var cats = prodCats();
    if (window.TZAI && B.listed.length) h += '<button class="tzm-ai" data-b="go" data-v="list"><span>' + AI_IC + '</span><b>' + tr("Shopping list") + '<small>' + tr("Write what you need. See which shop has it and the total.") + '</small></b>' + ico("next") + '</button>';
    var lastO = orderList().filter(function (o) { return o.status === "done"; })[0];
    if (lastO) h += '<div class="tzm-card" style="margin-top:12px"><div class="tzm-ag"><span class="tzm-grow" style="min-width:0"><b>' + esc(lastO.shopName || "") + '</b><br><span class="tzm-muted">' + esc((lastO.items || []).slice(0, 3).map(function (i) { return i.name; }).join(", ")) + ((lastO.items || []).length > 3 ? " +" + (lastO.items.length - 3) : "") + '</span></span><button class="tzm-btn" data-b="again" data-v="' + lastO.pub + "/" + lastO.id + '">🔁 ' + tr("Buy again") + '</button></div></div>';
    if (cats.length) h += '<div class="tzm-sh"><h2>' + tr("Categories") + '</h2>' + (cats.length > 8 ? '<button class="tzm-lk" data-b="allcats">' + tr(B.allCats ? "See less" : "See all") + '</button>' : "") + '</div><div class="tzm-cats">' + cats.slice(0, B.allCats ? 80 : 8).map(function (k) { return '<button class="tzm-cat" data-b="tocat" data-v="' + esc(k) + '"><span>' + catIcon(k) + '</span><em>' + esc(tr(k)) + '</em></button>'; }).join("") + '</div>';
    h += '<div class="tzm-sh"><h2>' + tr(here ? "Shops near you" : "Shops") + '</h2>' + (B.listed.length ? '<button class="tzm-lk" data-b="go" data-v="shops">' + tr("See all") + '</button>' : "") + '</div>';
    if (!here) h += '<button class="tzm-loc" data-b="near" style="margin-bottom:10px">' + ico("pin") + tr(B.nearBusy ? "Finding you…" : "Show shops near me") + '</button>' + nearErr();
    h += B.listed.length ? '<div class="tzm-near">' + byNear(B.listed).slice(0, 12).map(function (d) { var pic = (d.photos && d.photos[0]) || d.logo; return '<button data-b="open" data-v="' + d.id + '"><span class="ph">' + (pic ? '<img data-mimg="' + d.id + '/' + esc(pic) + '" alt="">' : bizEmoji(d)) + '</span><b>' + esc(d.name || "") + '</b><small>' + esc([d.city, tr(d.bizName || "")].filter(Boolean).join(" · ")) + '</small>' + distLine(d) + '</button>'; }).join("") + '</div>' : waitHTML();
    if (B.listed.length) h += '<div class="tzm-sh"><h2>' + tr(here ? "Products near you" : "Products") + '</h2><button class="tzm-lk" data-b="tocat" data-v="">' + tr("See all") + '</button></div>' + hitsHTML(findProds("", ""), 12);
    if (mine.length) h += '<h2>' + tr("Your businesses") + '</h2>' + mine.slice(0, 5).map(function (m) { return bizCard({ id: m.pub, name: m.name, bizName: m.bizName, city: m.city, photos: m.photo ? [m.photo] : [], quiet: 1, geo: (B.listed.filter(function (x) { return x.id === m.pub; })[0] || shopCache[m.pub] || {}).geo }, " "); }).join("");
    h += '<div class="tzm-card" style="margin-top:20px"><b>' + tr("Have a customer code?") + '</b><div class="tzm-code" style="margin-top:8px"><input data-bcode placeholder="XXXX-XXXX" autocomplete="off"><button class="tzm-btn pri" data-b="code">' + tr("Open") + '</button></div><div class="tzm-err" id="tzm-cerr"></div></div>';
    return h + '</div>' + nav();
  }
  /* shopping list: the buyer writes what they need, Tanza compares every business */
  var AI_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
  function listTxt() { if (B.lt == null) B.lt = lsGet("tzm-list") || ""; return B.lt; }
  function listRows() { return TZAI.shopList(B.ltQ, B.listed, distTo); }
  function vList() {
    var h = shell(tr("Shopping list"), "", true) + '<div class="tzm-body"><div class="tzm-card"><label class="tzm-lbl" for="tzm-lt" style="margin-top:0">' + tr("What do you need?") + '</label><textarea id="tzm-lt" data-blist rows="4" maxlength="1000" placeholder="' + esc(tr("e.g. 2 sugar, 1 rice, 3 soap")) + '">' + esc(listTxt()) + '</textarea><button class="tzm-btn pri full" data-b="lfind">' + tr("Find the best shop") + '</button></div>';
    if (B.ltQ) {
      var r = listRows();
      if (!B.listed.length) h += waitHTML();
      else if (!r.rows.length) h += '<p class="tzm-muted">' + tr("No shop has these now. Try other words, or one product on each line.") + '</p>';
      else h += r.rows.slice(0, 15).map(function (x, i) {
        return '<div class="tzm-card tzm-lr"><div class="tzm-dh"><b>' + esc(x.d.name || "") + '</b><span class="tzm-pill' + (x.miss.length ? "" : " ok") + '">' + (x.miss.length ? tf("{0} of {1} products", x.hit.length, r.want) : tr("Has everything")) + '</span></div><small class="tzm-muted">' + esc([x.k != null ? kmTxt(x.k) : "", x.d.city].filter(Boolean).join(" · ")) + '</small>' +
          x.hit.map(function (y) { return '<div class="tzm-line"><div class="tzm-grow">' + esc(y.n) + ' <span class="tzm-muted">× ' + y.q + '</span></div><span>' + esc(money(y.p * y.q, x.d)) + '</span></div>'; }).join("") +
          (x.miss.length ? '<p class="tzm-muted" style="margin:8px 0 0">' + tf("Not found here: {0}", esc(x.miss.join(", "))) + '</p>' : "") +
          '<div class="tzm-tot"><span>' + tr("Total") + '</span><span>' + esc(money(x.total, x.d)) + '</span></div><button class="tzm-btn full" data-b="lput" data-v="' + i + '">' + tr("Put in basket") + '</button></div>';
      }).join("");
    }
    return h + '</div>' + nav();
  }
  /* uses the business's own page for the newest prices and stock, not the short list */
  function listPut(x) {
    if (B.lputBusy) return; B.lputBusy = 1; toast(tr("Loading…"));
    openShop(x.d.id).then(function (ok) {
      B.lputBusy = 0; if (!ok || B.pub !== x.d.id) return; var c = cartOf(x.d.id), n = 0;
      x.hit.forEach(function (y) { var it = B.items.filter(function (z) { return y.i ? z.id === y.i : z.name === y.n; })[0]; if (!it || isOut(it) || it.kind === "rent") return; c[it.id] = { name: it.name, price: it.price, q: y.q }; n++; });
      shopCache[x.d.id] = B.shop; saveCart(); toast(n === x.hit.length ? tr("Your list is in the basket. Check it and send the order.") : tf("{0} of {1} products are in the basket. The others are finished now.", n, x.hit.length)); if (n) go("cart"); else render();
    });
  }
  /* products of one category (or all) from every shop, nearest first */
  function vCat() {
    var cats = prodCats(), L = findProds("", B.pcat);
    var h = shell(B.pcat ? tr(B.pcat) : tr("All products"), "", true) + '<div class="tzm-body">';
    if (cats.length) h += '<div class="tzm-chips" style="margin-top:0"><button class="' + (B.pcat ? "" : "on") + '" data-b="pcat" data-v="">' + tr("All") + '</button>' + cats.map(function (k) { return '<button class="' + (B.pcat === k ? "on" : "") + '" data-b="pcat" data-v="' + esc(k) + '">' + esc(tr(k)) + '</button>'; }).join("") + '</div>';
    h += (herePlace() ? "" : '<button class="tzm-loc" data-b="near" style="margin:6px 0 12px">' + ico("pin") + tr(B.nearBusy ? "Finding you…" : "Show the nearest first") + '</button>' + nearErr()) + hitsHTML(L, 120) + (L.length > 120 ? '<p class="tzm-muted">' + tr("Type in the search to find more.") + '</p>' : "");
    return h + '</div>' + nav();
  }
  function vShops() {
    var here = herePlace(), L = byNear(B.listed);
    var h = shell(tr(here ? "Shops near you" : "Shops"), L.length ? tf("{0} active businesses on Tanza", L.length) : "", true) + '<div class="tzm-body">';
    if (!here) h += '<button class="tzm-loc" data-b="near" style="margin-bottom:12px">' + ico("pin") + tr(B.nearBusy ? "Finding you…" : "Show shops near me") + '</button>' + nearErr();
    return h + (L.length ? L.slice(0, 150).map(function (d) { return bizCard(d); }).join("") : waitHTML()) + '</div>' + nav();
  }
  function allCartCount() { var n = 0; Object.keys(B.cart).forEach(function (p) { n += cartCount(p); }); return n; }

  /* ----- one business ----- */
  function openShop(pub, q, pid) {
    pub = cleanPub(pub); if (!pub) return Promise.resolve(false);
    B.pub = pub; B.shop = null; B.items = []; B.cat = ""; B.iq = pid ? "" : q || ""; var q0 = q;
    if (B.view !== "shop") go("shop");
    return fs.doc("market/" + pub).get().then(function (s) {
      if (!s.exists || s.data().open === false) { B.shop = { missing: true }; render(); return false; }
      B.shop = s.data(); B.shop.id = pub; render();
      var mine = ((B.prof && B.prof.shops) || []).filter(function (m) { return m.pub !== pub; });
      mine.unshift({ pub: pub, name: B.shop.name || "", bizName: B.shop.bizName || "", city: B.shop.city || "", photo: (B.shop.photos || [])[0] || "" });
      saveProf({ shops: mine.slice(0, 30) });
      listenChat(pub);
      return fs.collection("market/" + pub + "/items").get().then(function (s2) {
        B.items = s2.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }).sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
        if (pid && B.view === "shop" && B.pub === pub) { if (B.items.some(function (x) { return x.id === pid; })) { B.iq = ""; B.pid = pid; B.pidx = 0; B.hist.push("shop"); B.view = "prod"; } else B.iq = q0 || ""; }
        render(); return true;
      });
    }).catch(function () { B.shop = { missing: true, err: true }; render(); return false; });
  }
  var WDN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function hm(x) { var q = String(x || "").split(":"); return (+q[0] || 0) * 60 + (+q[1] || 0); }
  /* is the business open now? uses the owner's week hours in the business's own time zone */
  function openInfo(d) {
    if (!d) return null;
    if (d.shut) return { open: false, t: tr("Closed for now") };
    var wk = d.wk; if (!wk || wk.length !== 7) return null;
    var off = d.tzo != null ? +d.tzo : -new Date().getTimezoneOffset(), n = new Date(Date.now() + off * 60000);
    var day = n.getUTCDay(), mins = n.getUTCHours() * 60 + n.getUTCMinutes(), w = wk[day], y = wk[(day + 6) % 7];
    if (y && y.o && hm(y.t) <= hm(y.f) && mins < hm(y.t)) return { open: true, t: tf("Open now · closes {0}", y.t) };
    if (w && w.o) { var f = hm(w.f), t = hm(w.t); if (t <= f) t += 1440; if (mins >= f && mins < t) return { open: true, t: tf("Open now · closes {0}", w.t) }; if (mins < f) return { open: false, t: tf("Closed now · opens today at {0}", w.f) }; }
    for (var i = 1; i <= 7; i++) { var x = wk[(day + i) % 7]; if (x && x.o) return { open: false, t: i === 1 ? tf("Closed now · opens tomorrow at {0}", x.f) : tf("Closed now · opens {0} at {1}", tr(WDN[(day + i) % 7]), x.f) }; }
    return { open: false, t: tr("Closed") };
  }
  function openPill(d) { var o = openInfo(d); return o ? '<span class="tzm-pill ' + (o.open ? "ok" : "out") + '">' + (o.open ? "🟢 " : "🔴 ") + esc(o.t) + '</span>' : (d && d.hours ? '<span class="tzm-pill">🕘 ' + esc(d.hours) + '</span>' : ""); }
  function hoursTable(d) {
    if (!d || !d.wk || d.wk.length !== 7) return "";
    var off = d.tzo != null ? +d.tzo : -new Date().getTimezoneOffset(), today = new Date(Date.now() + off * 60000).getUTCDay();
    return '<details class="tzm-hrs"><summary>🕘 ' + tr("Opening hours") + '</summary>' + [1, 2, 3, 4, 5, 6, 0].map(function (i) { var w = d.wk[i] || {}; return '<div class="tzm-line' + (i === today ? " on" : "") + '"><span class="tzm-grow">' + tr(WDN[i]) + '</span><b>' + (w.o ? esc(w.f + " – " + w.t) : tr("Closed")) + '</b></div>'; }).join("") + (d.hours ? '<div class="tzm-muted">' + esc(d.hours) + '</div>' : "") + '</details>';
  }
  /* distance between two places in km */
  function km(a, b) {
    if (!a || !b) return null; var R = 6371, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dg = (b.lng - a.lng) * r;
    var x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dg / 2) * Math.sin(dg / 2);
    var v = 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)); return isFinite(v) ? v : null;
  }
  function kmTxt(v) { return v == null ? "" : v < 1 ? Math.round(v * 1000) + " m" : (v < 10 ? v.toFixed(1) : Math.round(v)) + " km"; }
  function myPlace() { return B.loc || (B.prof && B.prof.loc) || null; }
  /* where the buyer is now, used only to show how far shops are. It stays on this phone; the delivery place (myPlace) is what an order sends. */
  function herePlace() { return B.here || myPlace(); }
  function distTo(d) { return d && d.geo ? km(herePlace(), d.geo) : null; }
  function distTag(d) { var k = distTo(d); return k != null ? '<span class="tzm-pill km">📍 ' + tf("{0} from you", kmTxt(k)) + '</span>' : herePlace() && d && !d.geo ? '<span class="tzm-pill">' + tr("Distance not known") + '</span>' : ""; }
  function distLine(d) { var k = distTo(d); return k != null ? '<small class="tzm-km">📍 ' + kmTxt(k) + '</small>' : herePlace() ? '<small>' + tr("Distance not known") + '</small>' : ""; }
  /* finds the buyer when the market opens, and again on a tap. The last place (up to 12 hours old) is shown while looking. */
  function locate(tap) {
    if (B.nearBusy) return;
    if (!B.here) { try { var o = JSON.parse(lsGet("tzm-here") || "null"); if (o && Date.now() - o.at < 432e5 && isFinite(o.lat) && isFinite(o.lng)) B.here = { lat: o.lat, lng: o.lng }; } catch (e) {} }
    B.nearBusy = 1; B.nearErr = 0; if (tap) render();
    myLoc().then(function (p) {
      var old = B.here, far = !old || km(old, p) > 0.05; B.nearBusy = 0; if (far) B.here = { lat: p.lat, lng: p.lng };
      lsSet("tzm-here", JSON.stringify({ lat: p.lat, lng: p.lng, at: Date.now() })); if (far) nearDraw();
    }, function (e) { B.nearBusy = 0; B.nearErr = 1; if (e && e.code === 1) { B.here = null; lsSet("tzm-here", null); } nearDraw(); });
  }
  /* draws again only where distances show, and never while something is being typed there */
  function nearDraw() { var a = document.activeElement; if (["home", "cat", "shops", "grp", "shop", "prod"].indexOf(B.view) >= 0 && !(a && B.el && B.el.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !a.hasAttribute("data-bq"))) render(); }
  /* make a picture small enough to send */
  function shrink(file, max, q) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type || "image/")) return rej(new Error("not image"));
      var fr = new FileReader(); fr.onerror = rej; fr.onload = function () {
        var im = new Image(); im.onerror = rej; im.onload = function () {
          var sc = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
          var g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", q || 0.85));
        }; im.src = fr.result;
      }; fr.readAsDataURL(file);
    });
  }
  function picOk(u) { return typeof u === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(u) ? u : ""; }
  function stockPill(it, d) {
    if (it.kind === "rent") return '<span class="tzm-pill ' + (it.av > 0 || it.av == null ? "ok" : "out") + '">🔁 ' + (it.av == null ? tr("For rent") : it.av > 0 ? tf("For rent · {0} available", it.av) : tr("All rented out now")) + '</span>';
    if (it.st === "svc") return '<span class="tzm-pill">' + tr("Service") + '</span>';
    if (it.st === "out") return '<span class="tzm-pill out">' + tr("Out of stock") + '</span>';
    if (it.st === "low") return '<span class="tzm-pill low">' + (d.showQty && it.qty != null ? tf("Only {0} left", it.qty) : tr("Few left")) + '</span>';
    return '<span class="tzm-pill ok">' + (d.showQty && it.qty != null ? tf("{0} in stock", it.qty) : tr("Available")) + '</span>';
  }
  function vShop() {
    var d = B.shop;
    if (!d) return shell(tr("Loading…"), "", true) + '<div class="tzm-body"><div class="tzm-empty"><span>⏳</span>' + tr("Loading…") + '</div></div>';
    if (d.missing) return shell(tr("Not found"), "", true) + '<div class="tzm-body"><div class="tzm-empty"><span>🔎</span>' + (d.err ? tr("Could not open. Check the internet and try again.") : tr("No business has this customer code, or it is closed now.")) + '</div></div>';
    var pub = d.id, c = cartOf(pub), cats = [], q = norm(B.iq);
    B.items.forEach(function (it) { if (it.cat && cats.indexOf(it.cat) < 0) cats.push(it.cat); });
    var list = B.items.filter(function (it) { return (!B.cat || it.cat === B.cat) && (!q || norm(it.name + " " + it.cat + " " + (it.brand || "")).indexOf(q) >= 0 || (window.TZAI && TZAI.finds(q, it.name))); });
    /* bought before: ready to add again */
    var again = q || B.cat ? [] : pastItems(pub).map(function (id) { return B.items.filter(function (x) { return x.id === id && !isOut(x); })[0]; }).filter(Boolean).slice(0, 8);
    var gal = (d.photos || []).filter(Boolean);
    var h = shell(d.name || "", [tr(d.bizName || ""), d.city].filter(Boolean).join(" · "), true, '<button class="tzm-ib" data-b="go" data-v="home" aria-label="' + esc(tr("All businesses")) + '" title="' + esc(tr("All businesses")) + '">' + ico("home") + '</button><button class="tzm-ib" data-b="go" data-v="cart" aria-label="' + esc(tr("Basket")) + '">' + ico("cart") + (cartCount(pub) ? '<i>' + cartCount(pub) + '</i>' : "") + '</button>');
    h += '<div class="tzm-body"><div class="tzm-card">' + (gal.length ? '<div class="tzm-gal' + (gal.length === 1 ? " one" : "") + '">' + gal.map(function (g) { return '<img data-mimg="' + pub + '/' + esc(g) + '" alt="">'; }).join("") + '</div>' : "") +
      '<div>' + (d.deliver ? '<span class="tzm-pill ok">🚚 ' + tr("Delivery") + (d.delNote ? " · " + esc(d.delNote) : "") + '</span>' : '<span class="tzm-pill">🏬 ' + tr("Pick up at the business") + '</span>') + openPill(d) + distTag(d) + '</div>' +
      '<div class="tzm-sc"><button data-b="chat" data-v="' + pub + '">💬 ' + tr("Chat") + '</button>' + (d.phone ? '<a href="tel:' + esc(cleanPhone(d.phone)) + '">📞 ' + tr("Call") + '</a><a href="' + esc(waLink(d.phone, tf("Hello {0}, I saw your shop on Tanza.", d.name))) + '" target="_blank" rel="noopener">🟢 WhatsApp</a>' : "") + (d.map || d.geo ? '<a href="' + esc(d.map || ("https://www.google.com/maps?q=" + d.geo.lat + "," + d.geo.lng)) + '" target="_blank" rel="noopener">📍 ' + tr("Map") + '</a>' : "") + '</div>' +
      '<details class="tzm-about"' + (B.about === pub ? " open" : "") + ' data-about="' + pub + '"><summary>' + tr("About this shop") + ' ›</summary>' + (d.location || d.city ? '<p style="margin:10px 0 0">📍 ' + esc([d.location, d.city].filter(Boolean).join(", ")) + '</p>' : "") + (d.about ? '<p style="margin:10px 0 0;white-space:pre-wrap">' + esc(d.about) + '</p>' : "") + (d.pay ? '<p class="tzm-muted" style="margin:8px 0 0">💳 ' + esc(d.pay) + '</p>' : "") +
      (d.phone || d.owner ? '<p class="tzm-muted" style="margin:10px 0 0">' + esc([d.owner, d.phone].filter(Boolean).join(" · ")) + '</p>' : "") +
      hoursTable(d) + payBox(d.pays, d.payName) +
      (d.geo ? '<details class="tzm-where" style="margin-top:10px"><summary><b style="font-size:14px">📍 ' + tr("Where we are") + '</b></summary>' + mapEmbed(d.geo.lat, d.geo.lng, 190) + '<a class="tzm-btn full" style="margin-top:6px;text-align:center;text-decoration:none;display:block" href="' + esc(dirLink(d.geo.lat, d.geo.lng)) + '" target="_blank" rel="noopener">🧭 ' + tr("Directions") + '</a></details>' : "") + '</details></div>';
    h += '<div class="tzm-isearch"><span>' + ico("search") + '</span><input data-iq type="search" placeholder="' + esc(tr("Search products")) + '" value="' + esc(B.iq) + '" autocomplete="off">' + (B.iq ? '<button data-b="iqx" aria-label="✕">✕</button>' : "") + '</div>';
    if (cats.length > 1) h += '<div class="tzm-chips"><button class="' + (B.cat ? "" : "on") + '" data-b="cat" data-v="">' + tr("All") + '</button>' + cats.map(function (k) { return '<button class="' + (B.cat === k ? "on" : "") + '" data-b="cat" data-v="' + esc(k) + '">' + esc(tr(k)) + '</button>'; }).join("") + '</div>';
    if (again.length) h += '<h3 class="tzm-h3">' + tr("Buy again") + '</h3><div class="tzm-hscroll">' + again.map(function (x) { var nm = esc(x.name); return '<div class="tzm-mini"><span class="im" data-b="pd" data-v="' + esc(x.id) + '">' + (x.photo ? '<img data-mimg="' + pub + '/' + esc(x.photo) + '" alt="">' : exPic(x.cat, x.vn || x.name)) + '</span><b>' + nm + '</b><small>' + money(x.price, d) + '</small>' + gridCtl({ it: x, l: [x] }, c) + '</div>'; }).join("") + '</div>';
    /* what cannot be bought now comes last */
    var groups = grpItems(list), canBuy = groups.filter(function (g) { return !g.l.every(isOut); });
    groups = canBuy.concat(groups.filter(function (g) { return g.l.every(isOut); }));
    h += groups.length ? '<div class="tzm-pg" style="margin-top:12px">' + groups.map(function (g) {
      var it = g.it, many = g.l.length > 1, ops = many ? 0 : optsOf(it).length - 1, rent = it.kind === "rent", out = g.l.every(isOut), pic = it.photo || (it.photos || [])[0] || (g.l.filter(function (x) { return x.photo; })[0] || {}).photo, n = inCart(c, g.l.map(function (x) { return x.id; }));
      var ks = keysIn(c, g.l.map(function (x) { return x.id; })), sel = (many || ops) && n ? ks.map(function (k) { var x = g.l.filter(function (y) { return y.id === k.split("|")[0]; })[0] || it, l = c[k]; return esc([many ? x.vs || x.name : "", l.pu || (many ? "" : tr(x.unit || "Single"))].filter(Boolean).join(" ")) + ": " + l.q; }).join(", ") : "";
      return '<div class="tzm-pc' + (n ? " in" : "") + (out ? " no" : "") + '"><button type="button" class="go" data-b="pd" data-v="' + esc(it.id) + '"><span class="im">' + (pic ? '<img data-mimg="' + pub + '/' + esc(pic) + '" alt="">' : rent ? "🔁" : exPic(it.cat, it.vn || it.name)) + '</span><b>' + esc(many ? it.vn || it.name : it.name) + '</b><span class="p">' + (many ? tf("from {0}", money(minP(g.l), d)) : money(it.price, d) + (rent ? " / " + tr("day") : it.unit ? " / " + esc(tr(it.unit)) : "")) + '</span><small' + (sel ? ' class="tzm-pick1"' : "") + '>' + (sel ? sel : out ? tr(rent ? "All rented out now" : "Out of stock") : many ? tf("{0} sizes", g.l.length) : ops ? tf("Also sold by {0}", esc(optsOf(it).slice(1).map(function (o) { return o.u; }).join(", "))) : it.st === "low" ? tr("Few left") : it.st === "svc" ? tr("Service") : tr("Available")) + '</small></button>' + gridCtl(g, c) + '</div>';
    }).join("") + '</div>' : '<div class="tzm-empty"><span>📦</span>' + (B.items.length ? tr("No product matches.") : tr("This business has not added products yet.")) + '</div>';
    h += '</div>';
    if (cartCount(pub)) h += '<div class="tzm-bar"><button data-b="go" data-v="cart"><span>🧺 ' + tf("{0} in basket", cartCount(pub)) + '</span><span>' + money(cartTotal(pub), d) + ' ›</span></button></div>';
    return h;
  }

  /* ----- one product: all its pictures and details ----- */
  function vProd() {
    var d = B.shop, it = d && (B.items || []).filter(function (x) { return x.id === B.pid; })[0];
    if (!d || !it) return shell(tr("Product"), "", true) + '<div class="tzm-body"><div class="tzm-empty"><span>📦</span>' + tr("This product is no longer available.") + '</div></div>';
    var pub = d.id, c = cartOf(pub), out = isOut(it), rent = it.kind === "rent", sz = sizesOf(it), many = sz.length > 1;
    var pics = [it.photo].concat(it.photos || []).filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; });
    function ctl(k, lab) { var n = c[k] ? c[k].q : 0; return out ? "" : n ? '<span class="tzm-own">' + stepBtn(k, n, rent) + xBtn("rmk", k, c[k].name) + '</span>' : '<button class="tzm-btn pri" data-b="inc" data-v="' + esc(k) + '">' + (lab || tr("Add to basket")) + '</button>'; }
    var ops = optsOf(it), title = many ? it.vn || it.name : it.name;
    var h = shell(title, d.name || "", true, '<button class="tzm-ib" data-b="go" data-v="cart" aria-label="' + esc(tr("Basket")) + '">' + ico("cart") + (cartCount(pub) ? '<i>' + cartCount(pub) + '</i>' : "") + '</button>');
    h += '<div class="tzm-body tzm-pdv">';
    h += pics.length ? '<div class="tzm-pbig-w"><div class="tzm-pbig" data-pbig>' + pics.map(function (g) { return '<div class="tzm-ps"><img data-mimg="' + pub + '/' + esc(g) + '" alt=""></div>'; }).join("") + '</div>' + (pics.length > 1 ? '<span class="tzm-pcount" data-pcount>1 / ' + pics.length + '</span><button type="button" class="tzm-pnav l" data-pnav="-1" aria-label="‹">‹</button><button type="button" class="tzm-pnav r" data-pnav="1" aria-label="›">›</button>' : "") + '<span class="tzm-zhint">🔍 ' + tr("Tap a picture to zoom") + '</span></div>' +
      (pics.length > 1 ? '<div class="tzm-pthumbs">' + pics.map(function (g, i) { return '<button type="button" data-pthumb="' + i + '"' + (i === 0 ? ' class="on"' : "") + '><img data-mimg="' + pub + '/' + esc(g) + '" alt=""></button>'; }).join("") + '</div>' : "")
      : '<div class="tzm-pbig-w"><div class="tzm-pnone">' + (rent ? "🔁" : exPic(it.cat, it.vn || it.name)) + '</div>' + (!rent && window.TzPic && TzPic.url(it.vn || it.name) ? '<span class="tzm-exn">' + tr("Example photo") + '</span>' : "") + '</div>';
    h += '<div class="tzm-card"><h2 class="tzm-pname">' + esc(title) + '</h2>' + '<div class="tzm-ppills">' + (it.cat ? '<span class="tzm-pill">🏷️ ' + esc(tr(it.cat)) + '</span>' : "") + (it.brand ? '<span class="tzm-pill">' + esc(it.brand) + '</span>' : "") + stockPill(it, d) + distTag(d) + '</div>' +
      (many ? '<b class="tzm-lbl" style="margin-top:14px">' + tr("Choose the size") + '</b><div class="tzm-sz">' + sz.map(function (x) { return '<button type="button" class="' + (x.id === it.id ? "on" : "") + (isOut(x) ? " no" : "") + '" data-b="vz" data-v="' + esc(x.id) + '">' + esc(x.vs || x.name) + '</button>'; }).join("") + '</div>' : "") +
      '<div class="tzm-pprice">' + money(it.price, d) + (rent ? '<small> / ' + tr("day") + '</small>' : it.unit ? '<small> / ' + esc(tr(it.unit)) + '</small>' : "") + '</div>' +
      (it.desc ? '<div class="tzm-pdesc">' + esc(it.desc) + '</div>' : "") +
      (ops.length > 1 ? ops.map(function (o) { return '<div class="tzm-ol"><span class="tzm-grow"><b>' + money(o.price, d) + '</b><small>' + esc(o.lab) + (o.sub ? " · " + esc(o.sub) : "") + '</small></span>' + ctl(o.k, tr("Add")) + '</div>'; }).join("") : '<div class="tzm-padd">' + ctl(it.id, rent ? tr("Rent") : "") + '</div>') +
      '<div class="tzm-contact" style="margin-top:12px"><button data-b="chat" data-v="' + pub + '"><span>💬</span>' + tr("Ask about it") + '</button>' + (d.phone ? '<a href="' + esc(waLink(d.phone, tf("Hello {0}, I saw {1} on Tanza. Is it available?", d.name, it.name))) + '" target="_blank" rel="noopener"><span>🟢</span>WhatsApp</a><a href="tel:' + esc(cleanPhone(d.phone)) + '"><span>📞</span>' + tr("Call") + '</a>' : "") + '<button data-b="pdshop"><span>🏬</span>' + tr("All products") + '</button></div></div>';
    var more = (B.items || []).filter(function (x) { return x.id !== it.id && !(it.vg && x.vg === it.vg) && x.cat && x.cat === it.cat; }); more = grpItems(more).slice(0, 8).map(function (g) { return g.l.length > 1 ? Object.assign({}, g.it, { name: g.it.vn || g.it.name }) : g.it; });
    if (more.length) h += '<h3 class="tzm-h3">' + tr("More like this") + '</h3><div class="tzm-hscroll">' + more.map(function (x) { return '<button type="button" class="tzm-mini" data-b="pd" data-v="' + esc(x.id) + '"><span class="im">' + (x.photo ? '<img data-mimg="' + pub + '/' + esc(x.photo) + '" alt="">' : exPic(x.cat, x.vn || x.name)) + '</span><b>' + esc(x.name) + '</b><small>' + money(x.price, d) + '</small></button>'; }).join("") + '</div>';
    h += '</div>';
    if (cartCount(pub)) h += '<div class="tzm-bar"><button data-b="go" data-v="cart"><span>🧺 ' + tf("{0} in basket", cartCount(pub)) + '</span><span>' + money(cartTotal(pub), d) + ' ›</span></button></div>';
    return h;
  }
  function pbigSync(root) {
    var g = root && root.querySelector("[data-pbig]"); if (!g || g._on) return; g._on = 1;
    function idx() { return Math.round(g.scrollLeft / Math.max(1, g.clientWidth)); }
    if (B.pidx) { g.style.scrollBehavior = "auto"; g.scrollLeft = B.pidx * g.clientWidth; }
    function mark() { var i = idx(); B.pidx = i; var n = g.children.length, cEl = root.querySelector("[data-pcount]"); if (cEl) cEl.textContent = (i + 1) + " / " + n; root.querySelectorAll("[data-pthumb]").forEach(function (b) { b.classList.toggle("on", +b.getAttribute("data-pthumb") === i); }); }
    g.addEventListener("scroll", function () { clearTimeout(g._t); g._t = setTimeout(mark, 60); }, { passive: true });
    if (B.pidx) mark();
    root.addEventListener("click", function (e) { var t = e.target.closest("[data-pthumb],[data-pnav]"); if (!t || !root.contains(t)) return; var i = t.hasAttribute("data-pthumb") ? +t.getAttribute("data-pthumb") : Math.max(0, Math.min(g.children.length - 1, idx() + +t.getAttribute("data-pnav")));
      g.scrollTo({ left: i * g.clientWidth, behavior: "smooth" }); });
  }

  /* ----- basket and order ----- */
  /* pick up or delivery: the last choice of this buyer is remembered on this device */
  function howNow(d) { return d.deliver && (B.how || lsGet("tzm-how")) === "del" ? "del" : "pick"; }
  var shopCache = {};
  function vCart() {
    var pubs = Object.keys(B.cart).filter(function (p) { return cartCount(p); });
    var h = shell(tr("Basket"), "", true) + '<div class="tzm-body">';
    if (!pubs.length) return h + '<div class="tzm-empty"><span>🧺</span>' + tr("Your basket is empty. Open a business and add products.") + '</div></div>' + nav();
    var p = pubs.indexOf(B.pub) >= 0 ? B.pub : pubs[0], d = (B.shop && B.shop.id === p) ? B.shop : (shopCache[p] || {}), c = cartOf(p), prof = B.prof || {};
    if (pubs.length > 1) h += '<div class="tzm-chips">' + pubs.map(function (x) { var dx = (B.shop && B.shop.id === x) ? B.shop : (shopCache[x] || {}); return '<button class="' + (x === p ? "on" : "") + '" data-b="cartp" data-v="' + x + '">' + esc(dx.name || prettyPub(x)) + ' (' + cartCount(x) + ')</button>'; }).join("") + '</div>';
    h += '<div class="tzm-card"><b>' + esc(d.name || prettyPub(p)) + '</b> ' + (d.geo ? distTag(d) : "") + Object.keys(c).map(function (id) { var l = c[id]; return '<div class="tzm-line"><div class="tzm-grow"><b style="font-size:14px">' + esc(l.name) + '</b><div class="tzm-muted">' + money(l.price, d) + (l.q > 1 ? " · <b>" + money(l.q * l.price, d) + "</b>" : "") + '</div></div><span class="tzm-own">' + stepBtn(id, l.q, l.rent, p) + xBtn("rmk", id, l.name, p) + '</span></div>'; }).join("") +
      '<div class="tzm-tot"><span>' + tr("Total") + '</span><span>' + money(cartTotal(p), d) + '</span></div><button class="tzm-lk2" data-b="open" data-v="' + p + '">+ ' + tr("Add more products") + '</button></div>';
    /* only what is needed now is asked: the address when it is delivered, and the name and phone once */
    var dr = B.dr || (B.dr = {}), val = function (k) { return dr[k] != null ? dr[k] : prof[k] || ""; }, del = d.deliver && howNow(d) === "del", known = !B.meOpen && val("name") && cleanPhone(val("phone")).replace(/\D/g, "").length >= 9;
    h += '<div class="tzm-card"><b>' + tr("How do you want it?") + '</b>' + (d.deliver ? '<div class="tzm-seg"><label><input type="radio" name="tzm-how" value="pick"' + (del ? "" : " checked") + '><span>🏬 ' + tr("I will pick it up") + '</span></label><label><input type="radio" name="tzm-how" value="del"' + (del ? " checked" : "") + '><span>🚚 ' + tr("Deliver to me") + '</span></label></div>' : '<p style="margin:8px 0 0">🏬 ' + tr("I will pick it up") + '</p>') +
      (del ? '<label class="tzm-lbl" for="tzm-addr">' + tr("Address or place (for delivery)") + '</label><input id="tzm-addr" data-f="addr" value="' + esc(val("addr")) + '" placeholder="' + esc(tr("e.g. Sinza, near the market")) + '" autocomplete="street-address"><div id="tzm-loc" style="margin-top:8px">' + locBox(d) + '</div>' : (d.location || d.city ? '<p class="tzm-muted" style="margin:8px 0 0">📍 ' + esc([d.location, d.city].filter(Boolean).join(", ")) + '</p>' : "")) + '</div>';
    h += '<div class="tzm-card">' + (known ? '<div class="tzm-me1"><span class="tzm-grow"><b>' + esc(val("name")) + '</b><br><span class="tzm-muted">' + esc(val("phone")) + '</span></span><button class="tzm-btn sm" data-b="meopen">' + tr("Edit") + '</button></div>' :
      '<b>' + tr("Your details") + '</b><p class="tzm-muted" style="margin:2px 0 0">' + tr("The business sees your name and phone so they can reach you.") + '</p>' +
      '<label class="tzm-lbl" for="tzm-name">' + tr("Your name") + '</label><input id="tzm-name" data-f="name" value="' + esc(val("name")) + '" autocomplete="name" enterkeyhint="next">' +
      '<label class="tzm-lbl" for="tzm-phone">' + tr("Phone number") + '</label><input id="tzm-phone" data-f="phone" value="' + esc(val("phone")) + '" inputmode="tel" autocomplete="tel" enterkeyhint="done">') +
      (B.noteOpen || dr.note ? '<label class="tzm-lbl" for="tzm-note">' + tr("Note for the business (optional)") + '</label><textarea id="tzm-note" data-f="note" rows="2">' + esc(dr.note || "") + '</textarea>' : '<button class="tzm-lk2" data-b="noteopen">+ ' + tr("Add a note") + '</button>') + '</div>';
    h += (function () { var oi = openInfo(d); return oi && !oi.open ? '<p class="tzm-warn">🔴 ' + esc(oi.t) + '. ' + tr("You can still send your order. The business sees it when they open.") + '</p>' : ""; })() +
      '<p class="tzm-muted" style="margin:10px 2px 0">' + tr("You pay the business when you get your order, or as you agree in the chat.") + '</p>';
    h += '</div><div class="tzm-send1"><div class="tzm-err" id="tzm-oerr" role="alert"></div><button class="tzm-btn pri full" data-b="place" data-v="' + p + '">' + tr("Send order") + ' · ' + money(cartTotal(p), d) + '</button>';
    return h + '</div>';
  }
  /* ---------- maps (free OpenStreetMap, shown inside the app) ---------- */
  /* maps with every layer to choose: street, satellite, satellite with names, terrain, physical, roads, humanitarian, light, dark */
  function mapEmbed(lat, lng, h) {
    lat = +lat; lng = +lng; if (!isFinite(lat) || !isFinite(lng)) return "";
    setTimeout(initMaps, 30);
    return '<div class="tzm-map tz-lmap" data-lat="' + lat.toFixed(6) + '" data-lng="' + lng.toFixed(6) + '" style="height:' + (h || 180) + 'px"></div>';
  }
  var lfLoad = null;
  function leaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (lfLoad) return lfLoad;
    lfLoad = new Promise(function (res, rej) {
      var c = document.createElement("link"); c.rel = "stylesheet"; c.href = "vendor/leaflet/leaflet.css"; document.head.appendChild(c);
      var st = document.createElement("style"); st.textContent = ".tz-lmap{position:relative;z-index:0}.tz-lmap .leaflet-control-layers-expanded{font-size:14px;padding:8px 12px;max-height:260px;overflow:auto}.tz-lmap .leaflet-control-layers label{display:flex!important;align-items:center;gap:6px;margin:3px 0}"; document.head.appendChild(st);
      var sc = document.createElement("script"); sc.src = "vendor/leaflet/leaflet.js"; sc.onload = function () { window.L ? res(window.L) : rej(); }; sc.onerror = function () { lfLoad = null; rej(); }; document.head.appendChild(sc);
    });
    return lfLoad;
  }
  /* map tools: full screen, zoom right in to the closest level, scale; the mouse wheel zooms once the map is tapped */
  function mapTools(L, m, el, pt) {
    try { L.control.scale({ imperial: false, position: "bottomleft" }).addTo(m); } catch (e) {}
    var C = L.Control.extend({ options: { position: "topleft" }, onAdd: function () {
      var d = L.DomUtil.create("div", "leaflet-bar tz-mtools");
      d.innerHTML = '<a href="#" role="button" data-mt="fs" title="' + esc(tr("Full screen")) + '">⛶</a><a href="#" role="button" data-mt="close" title="' + esc(tr("Zoom in to the closest level")) + '">🔍</a>';
      L.DomEvent.disableClickPropagation(d);
      L.DomEvent.on(d, "click", function (e) { L.DomEvent.preventDefault(e); var t = e.target.closest("[data-mt]"); if (!t) return; var k = t.getAttribute("data-mt");
        if (k === "close") { var to = pt || m.getCenter(); window.TzMap.best(L, to).then(function (z) { m.flyTo(to, z, { duration: 0.8 }); }); return; }
        var on = !el.classList.contains("tz-mfs"); el.classList.toggle("tz-mfs", on); document.documentElement.classList.toggle("tz-mfs-on", on); t.textContent = on ? "✕" : "⛶";
        if (on) m.scrollWheelZoom.enable(); setTimeout(function () { m.invalidateSize(); }, 80); });
      return d; } });
    m.addControl(new C());
    m.on("click focus", function () { m.scrollWheelZoom.enable(); });
    if (!document.getElementById("tz-mt-css")) { var st = document.createElement("style"); st.id = "tz-mt-css"; st.textContent = ".tz-mtools a{font-size:17px;line-height:30px;text-decoration:none;cursor:pointer}.tz-lmap.tz-mfs{position:fixed!important;inset:0!important;height:auto!important;width:auto!important;z-index:2147483000!important;margin:0!important;border-radius:0!important}html.tz-mfs-on body{overflow:hidden}"; document.head.appendChild(st); }
  }
  function initMaps() {
    var els = document.querySelectorAll(".tz-lmap:not(.on)"); if (!els.length) return;
    leaflet().then(function (L) {
      document.querySelectorAll(".tz-lmap:not(.on)").forEach(function (el) {
        el.classList.add("on");
        var lat = +el.getAttribute("data-lat"), lng = +el.getAttribute("data-lng");
        var m = L.map(el, { zoomControl: true, scrollWheelZoom: false, maxZoom: 20, zoomSnap: 0.5, wheelPxPerZoomLevel: 90 }).setView([lat, lng], 17);
        window.TzMap.add(L, m, { tr: tr });
        L.circleMarker([lat, lng], { radius: 9, color: "#fff", weight: 3, fillColor: "#F26A0F", fillOpacity: 1 }).addTo(m);
        mapTools(L, m, el, [lat, lng]);
        el._lmap = m; setTimeout(function () { m.invalidateSize(); }, 200);
      });
    }).catch(function () {
      document.querySelectorAll(".tz-lmap:not(.on)").forEach(function (el) {
        el.classList.add("on"); var lat = +el.getAttribute("data-lat"), lng = +el.getAttribute("data-lng"), dx = 0.006;
        var bb = [lng - dx, lat - dx * 0.7, lng + dx, lat + dx * 0.7].map(function (v) { return v.toFixed(5); }).join(",");
        el.innerHTML = '<iframe loading="lazy" title="Map" src="https://www.openstreetmap.org/export/embed.html?bbox=' + bb + '&amp;layer=mapnik&amp;marker=' + lat.toFixed(6) + ',' + lng.toFixed(6) + '"></iframe>';
      });
    });
  }
  try { new MutationObserver(function () { if (document.querySelector(".tz-lmap:not(.on)")) setTimeout(initMaps, 30); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener("toggle", function (e) { var d = e.target; if (d && d.querySelectorAll) setTimeout(function () { d.querySelectorAll(".tz-lmap.on").forEach(function (el) { if (el._lmap) el._lmap.invalidateSize(); }); }, 60); }, true);
  function dirLink(lat, lng) { return "https://www.google.com/maps/dir/?api=1&destination=" + (+lat).toFixed(6) + "," + (+lng).toFixed(6); }
  function myLoc() {
    function one(hi, ms) { return new Promise(function (res, rej) { if (!navigator.geolocation) return rej(new Error("no")); var done = false, t = setTimeout(function () { if (!done) { done = true; rej(new Error("timeout")); } }, ms + 500);
      navigator.geolocation.getCurrentPosition(function (p) { if (done) return; done = true; clearTimeout(t); res({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), acc: Math.round(p.coords.accuracy || 0) }); }, function (e) { if (done) return; done = true; clearTimeout(t); rej(e); }, { enableHighAccuracy: hi, timeout: ms, maximumAge: 120000 }); }); }
    return one(false, 8000).catch(function (e) { if (e && e.code === 1) throw e; return one(true, 12000); });
  }
  function locBox(d) {
    var l = myPlace(), sg = d && d.geo, dist = l && sg ? km(l, sg) : null, pic = picOk(B.locPic);
    var picH = '<div class="tzm-row" style="margin-top:8px;flex-wrap:wrap">' + (pic ? '<img class="tzm-lpic" src="' + pic + '" alt="" data-zoom><button class="tzm-btn" data-b="locpicx">' + tr("Remove photo") + '</button>' : '<label class="tzm-btn">📷 ' + tr("Add a photo of the place") + '<input type="file" accept="image/*" data-locpic hidden></label>') + '</div><p class="tzm-muted" style="margin:4px 0 0">' + tr("A photo of the gate, building or a sign helps the delivery person find you.") + '</p>';
    return (l ? '<div class="tzm-locok">' + mapEmbed(l.lat, l.lng, 170) + '<p class="tzm-muted" style="margin:6px 0 0">📍 ' + (l.pin ? tr("You chose this place on the map") : tr("Your location now")) + (l.acc ? " (±" + l.acc + " m)" : "") + (dist != null ? ' · 📏 <b>' + tf("{0} from the business", kmTxt(dist)) + '</b>' : "") + '</p></div>' : '<p class="tzm-muted" style="margin:0 0 6px">' + tr("Show the business where to bring your order.") + '</p>') +
      '<div class="tzm-row" style="flex-wrap:wrap;margin-top:6px"><button class="tzm-btn" data-b="myloc">📍 ' + tr(l ? "Use where I am now" : "Share my location for delivery") + '</button><button class="tzm-btn" data-b="pickmap">📌 ' + tr("Choose on the map") + '</button>' + (l ? '<button class="tzm-btn" data-b="locx">' + tr("Remove") + '</button>' : "") + '</div>' + picH;
  }
  /* full screen map: move the map under the pin, then tap Use this place */
  function pickMap() {
    var start = myPlace() || (B.shop && B.shop.geo) || { lat: -6.7924, lng: 39.2083 };
    var ov = document.createElement("div"); ov.className = "tzm-pick";
    ov.innerHTML = '<div class="tzm-pick-h"><b>📌 ' + tr("Move the map so the pin is on your place") + '</b></div><div class="tzm-pmap"></div><div class="tzm-pin">📍</div><div class="tzm-pick-f"><button class="tzm-btn" data-x="me">🎯 ' + tr("Where I am") + '</button><span class="tzm-grow"></span><button class="tzm-btn" data-x="no">' + tr("Cancel") + '</button><button class="tzm-btn pri" data-x="ok">' + tr("Use this place") + '</button></div>';
    document.body.appendChild(ov);
    var map = null;
    leaflet().then(function (L) {
      var el = ov.querySelector(".tzm-pmap");
      map = L.map(el, { zoomControl: true, maxZoom: 20, zoomSnap: 0.5, wheelPxPerZoomLevel: 90 }).setView([start.lat, start.lng], myPlace() ? 18 : 14);
      try { L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map); } catch (e) {}
      window.TzMap.add(L, map, { tr: tr });
      if (B.shop && B.shop.geo) L.circleMarker([B.shop.geo.lat, B.shop.geo.lng], { radius: 8, color: "#fff", weight: 3, fillColor: "#F26A0F", fillOpacity: 1 }).addTo(map).bindTooltip(B.shop.name || tr("The business"));
      setTimeout(function () { map.invalidateSize(); }, 150);
    }).catch(function () { ov.querySelector(".tzm-pmap").innerHTML = '<p class="tzm-muted" style="padding:20px">' + tr("Could not load the map. Check the internet.") + '</p>'; });
    ov.addEventListener("click", function (e) {
      var b = e.target.closest("[data-x]"); if (!b) return; var x = b.getAttribute("data-x");
      if (x === "no") { ov.remove(); return; }
      if (x === "me") { myLoc().then(function (l) { if (map) map.setView([l.lat, l.lng], 17); }, function () { toast(tr("Could not get your location. Turn on location for Tanza, then try again.")); }); return; }
      if (x === "ok" && map) { var c = map.getCenter(), l = { lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6), acc: 0, pin: 1 }; B.loc = l; var pr = B.prof || {}; pr.loc = l; B.prof = pr; ov.remove(); var bx = B.el.querySelector("#tzm-loc"); if (bx) bx.innerHTML = locBox(curShop()); if (B.view === "me") saveProf({ loc: l }); }
    });
  }
  function curShop() { return B.view === "cart" ? ((B.shop && B.shop.id === B.pub) ? B.shop : (shopCache[B.pub] || B.shop || {})) : (B.view === "me" ? null : B.shop); }
  function placeOrder(p) {
    var dr = B.dr || {}, f = function (k) { var e = B.el.querySelector('[data-f="' + k + '"]'); return String(e ? e.value : dr[k] != null ? dr[k] : k !== "note" && B.prof && B.prof[k] || "").trim(); };
    var name = f("name"), phone = f("phone"), addr = f("addr"), note = f("note"), how = (B.el.querySelector("input[name=tzm-how]:checked") || {}).value || "pick", er = B.el.querySelector("#tzm-oerr");
    /* says what is missing and takes the person to it */
    var need = function (k, t) { var e = B.el.querySelector('[data-f="' + k + '"]'); if (!e) { B.meOpen = 1; render(); e = B.el.querySelector('[data-f="' + k + '"]'); } B.el.querySelector("#tzm-oerr").textContent = tr(t); if (e) { e.scrollIntoView({ block: "center" }); e.focus(); } };
    if (!name) return need("name", "Type your name.");
    if (cleanPhone(phone).replace(/\D/g, "").length < 9) return need("phone", "Type a phone number the business can call.");
    if (how === "del" && !addr) return need("addr", "Type where to deliver.");
    var c = cartOf(p), d = (B.shop && B.shop.id === p) ? B.shop : (shopCache[p] || {});
    var items = Object.keys(c).map(function (id) { var l = c[id], x = { pid: l.pid || id.split("|")[0], name: l.name, qty: l.q, price: l.price }; if (l.pk) { x.pk = l.pk; x.pu = l.pu; } if (l.rent) x.rent = 1; return x; });
    var total = items.reduce(function (a, x) { return a + x.qty * x.price; }, 0);
    var id = rid(), now = Date.now();
    var o = { buyer: uid(), bname: name, bphone: phone, baddr: addr, note: note, deliver: how === "del", items: items, total: total, cur: d.cur || "", dec: +d.dec || 0, status: "new", paid: false, at: new Date().toISOString(), upd: now, shopName: d.name || "" };
    var oiW = openInfo(d); if (oiW && !oiW.open) o.wait = 1;
    if (d.pays && d.pays.length) { o.pays = d.pays; if (d.payName) o.payName = d.payName; }
    var bl = B.loc || (B.prof && B.prof.loc); if (how === "del" && bl) { o.bloc = { lat: bl.lat, lng: bl.lng, acc: bl.acc || 0 }; if (bl.pin) o.bloc.pin = 1; if (d.geo) o.km = Math.round(km(bl, d.geo) * 10) / 10; }
    if (how === "del" && picOk(B.locPic)) o.bpic = B.locPic;
    if (picOk(B.prof && B.prof.pic)) o.bav = B.prof.pic;
    var btn = B.el.querySelector('[data-b="place"]'); if (btn) { btn.disabled = true; btn.style.opacity = ".6"; }
    saveProf({ name: name, phone: phone, addr: addr, loc: bl || null });
    fs.doc("market/" + p + "/orders/" + id).set(o).then(function () {
      pushEv("order", "market/" + p + "/orders/" + id);
      var ol = ((B.prof && B.prof.orders) || []).filter(function (x) { return x.oid !== id; }); ol.unshift({ pub: p, oid: id, at: o.at, name: d.name || "" });
      saveProf({ orders: ol.slice(0, 40) });
      delete B.cart[p]; saveCart(); B.dr = null; B.meOpen = B.noteOpen = 0; watchOrder(p, id); B.oid = id; B.opub = p; B.hist = ["home", "orders"]; B.view = "order"; render();
      toast(tr("Order sent. The business will answer soon."));
    }).catch(function () { if (btn) { btn.disabled = false; btn.style.opacity = ""; } er.textContent = tr("Order not sent. Check the internet and try again."); });
  }
  /* the whole order into the basket again, with today's prices and only what is still there */
  function reorder(o) {
    if (B.lputBusy) return; B.lputBusy = 1; toast(tr("Loading…"));
    openShop(o.pub).then(function (ok) {
      B.lputBusy = 0; if (!ok || B.pub !== o.pub) return; var c = cartOf(o.pub), L = o.items || [], n = 0;
      L.forEach(function (i) {
        var it = B.items.filter(function (x) { return x.id === i.pid; })[0]; if (!it || isOut(it)) return;
        var op = optsOf(it).filter(function (x) { return i.pu ? x.u === i.pu : !x.n; })[0]; if (!op) return;
        c[op.k] = lineOf(it, op.k); c[op.k].q = i.qty; n++;
      });
      shopCache[o.pub] = B.shop; saveCart(); toast(n === L.length ? tr("Your last order is in the basket. Check it and send it.") : tf("{0} of {1} products are in the basket. The others are finished now.", n, L.length)); if (n) go("cart"); else render();
    });
  }
  function lineOf(it, k) { var op = optsOf(it).filter(function (o) { return o.k === k; })[0], l = op && op.n ? { name: it.name + " (" + op.u + (/\d/.test(op.u) ? "" : " " + op.n) + ")", price: op.price, q: 0, pid: it.id, pk: op.n, pu: op.u } : { name: it.name + (it.kind === "rent" ? " (" + tr("rent per day") + ")" : ""), price: it.price, q: 0 }; if (it.kind === "rent") l.rent = 1; return l; }
  function watchOrder(pub, oid) {
    var k = pub + "/" + oid; if (B.ounsub[k]) return;
    var first = true;
    B.ounsub[k] = fs.doc("market/" + pub + "/orders/" + oid).onSnapshot(function (s) {
      if (!s.exists) { delete B.orders[k]; render(); return; }
      var o = s.data(), old = B.orders[k]; o.id = oid; o.pub = pub; B.orders[k] = o;
      if (!first && old && !s.metadata.hasPendingWrites) {
        if (old.status !== o.status) notify(o.shopName || "Tanza", tf("Your order is now: {0}", statusText(o)));
        if (!old.paid && o.paid) notify(o.shopName || "Tanza", tr("Payment received. Thank you!"));
      }
      first = false; if (B.view === "orders" || B.view === "order" || B.view === "home" || B.view === "me") render(); else updNav();
    }, function () {});
  }
  function updNav() { var n = B.el && B.el.querySelector(".tzm-nav"); if (n) { var t = document.createElement("div"); t.innerHTML = nav(); n.replaceWith(t.firstChild); } }
  function orderList() { return Object.keys(B.orders).map(function (k) { return B.orders[k]; }).filter(Boolean).sort(function (a, b) { return a.at < b.at ? 1 : -1; }); }
  function vOrders() {
    var l = orderList(), h = shell(tr("My orders"), "", false) + '<div class="tzm-body">';
    if (!l.length) return h + '<div class="tzm-empty"><span>🧾</span>' + tr("No orders yet. Open a business, add products to the basket and send your order.") + '</div></div>' + nav();
    h += l.map(function (o) { var k = o.pub + "/" + o.id, nw = o.upd > (+(lsGet("tzm-oseen-" + k) || 0)); return '<button class="tzm-biz" data-b="order" data-v="' + k + '"><span class="ph">🧾</span><span class="tzm-grow"><b>' + esc(o.shopName || prettyPub(o.pub)) + (nw ? ' <span class="tzm-pill low">' + tr("New") + '</span>' : "") + '</b><small>' + when(o.at) + ' · ' + (o.items || []).length + ' · ' + money(o.total, o) + '</small><span class="tzm-pill ' + (o.status === "done" ? "ok" : o.status === "cancelled" ? "out" : "low") + '">' + statusText(o) + (o.paid ? " · " + tr("Paid") : "") + '</span></span><span>›</span></button>'; }).join("");
    return h + '</div>' + nav();
  }
  function vOrder() {
    var k = B.opub + "/" + B.oid, o = B.orders[k];
    var h = shell(tr("Order"), o ? o.shopName : "", true) + '<div class="tzm-body">';
    if (!o) return h + '<div class="tzm-empty"><span>⏳</span>' + tr("Loading…") + '</div></div>';
    var sv = o.upd || Date.now(); if (+(lsGet("tzm-oseen-" + k) || 0) < sv) { lsSet("tzm-oseen-" + k, String(sv)); var os = {}; os[k.replace(/\//g, "|")] = sv; fs.doc(profKey()).set({ oseen: os }, { merge: true }).catch(function () {}); }
    var si = o.status === "delivering" ? 2 : STEPS.indexOf(o.status);
    h += '<div class="tzm-card"><div class="tzm-row"><b class="tzm-grow" style="font-size:16px">' + statusText(o) + '</b>' + (o.paid ? '<span class="tzm-pill ok">✓ ' + tr("Paid") + '</span>' : "") + '</div>' +
      (o.status === "cancelled" ? '<p class="tzm-muted">' + (o.cancelBy === "b" ? tr("You cancelled this order.") : tr("The business cancelled this order.")) + (o.reason ? " " + esc(o.reason) : "") + '</p>' :
      '<div class="tzm-tl">' + STEPS.map(function (s, i) { var lab = s === "ready" ? (o.deliver ? "On the way" : "Ready to collect") : s === "new" ? "Sent" : s === "done" ? "Completed" : STATUS[s]; return '<div class="' + (i <= si ? "on" : "") + '"><i>' + (i <= si ? "✓" : i + 1) + '</i>' + tr(lab) + '</div>'; }).join("") + '</div>') +
      (o.eta ? '<p class="tzm-muted">🕘 ' + esc(o.eta) + '</p>' : "") + (o.shopNote ? '<p style="margin:6px 0 0">💬 ' + esc(o.shopNote) + '</p>' : "") + '</div>';
    h += '<div class="tzm-card">' + (o.items || []).map(function (i) { return '<div class="tzm-line"><div class="tzm-grow">' + esc(i.name) + ' <span class="tzm-muted">× ' + i.qty + '</span></div><b>' + money(i.qty * i.price, o) + '</b></div>'; }).join("") + '<div class="tzm-tot"><span>' + tr("Total") + '</span><span>' + money(o.total, o) + '</span></div>' +
      '<p class="tzm-muted" style="margin:8px 0 0">' + (o.deliver ? "🚚 " + tr("Deliver to") + ": " + esc(o.baddr) : "🏬 " + tr("I will pick it up")) + (o.note ? "<br>📝 " + esc(o.note) : "") + '<br>' + when(o.at) + '</p></div>';
    h += '<button class="tzm-btn full" data-b="chat" data-v="' + o.pub + '">💬 ' + tr("Chat with the business") + '</button>';
    if (!o.paid && o.status !== "cancelled" && o.pays) h += '<div class="tzm-card">' + payBox(o.pays, o.payName) + '</div>';
    if (!o.paid && o.status !== "cancelled") h += o.bpaid ? '<p class="tzm-muted" style="text-align:center">' + tr("You told the business you paid. They will confirm.") + '</p>' : '<button class="tzm-btn go full" data-b="ipaid">' + tr("I have paid (mobile money or bank)") + '</button>';
    if (o.status === "new") h += '<button class="tzm-btn full" data-b="cancel" style="color:#B42318">' + tr("Cancel order") + '</button>';
    if (o.status === "done" || o.status === "cancelled") h += '<button class="tzm-btn pri full" data-b="again" data-v="' + k + '">🔁 ' + tr("Buy the same again") + '</button>';
    h += '<button class="tzm-btn full" data-b="open" data-v="' + o.pub + '">🏪 ' + tr("Open the business again") + '</button>';
    return h + '</div>';
  }

  /* ----- chat ----- */
  function listenChat(pub) {
    if (B.cunsub[pub] || !uid()) return;
    var first = true;
    B.cunsub[pub] = fs.doc("market/" + pub + "/chats/" + uid()).onSnapshot(function (s) {
      var c = s.exists ? s.data() : null, old = B.chats[pub]; B.chats[pub] = c;
      if (c && (c.tyS || 0) !== ((old && old.tyS) || 0)) { if (c.tyS) { B.ty[pub] = Date.now() + 6000; B.tyN[pub] = c.tySn || ""; } else delete B.ty[pub]; paintTy(); }
      if (c && (c.rcS || 0) !== ((old && old.rcS) || 0)) { if (c.rcS) { B.rc[pub] = Date.now() + 6000; B.tyN[pub] = c.tySn || B.tyN[pub] || ""; } else delete B.rc[pub]; paintTy(); }
      if (c && old && c.at !== old.at && c.lastFrom === "s") { delete B.ty[pub]; delete B.rc[pub]; paintTy(); }
      if (!first && c && c.lastFrom === "s" && (!old || old.at !== c.at) && !(B.view === "chat" && B.chatPub === pub)) notify(c.shopName || tr("Message from the business"), c.last || "");
      first = false; if (B.view === "chats") render(); else updNav();
    }, function () {});
  }
  function vChats() {
    var mine = (B.prof && B.prof.shops) || [];
    var withChat = mine.filter(function (m) { return B.chats[m.pub]; });
    var h = shell(tr("Messages"), "", false) + '<div class="tzm-body">';
    if (!withChat.length) return h + '<div class="tzm-empty"><span>💬</span>' + tr("No messages yet. Open a business and tap Chat to ask about a product.") + '</div></div>' + nav();
    h += withChat.map(function (m) { var c = B.chats[m.pub]; return '<button class="tzm-biz" data-b="chat" data-v="' + m.pub + '"><span class="ph">💬</span><span class="tzm-grow"><b>' + esc(m.name) + (c.unreadBuyer ? ' <span class="tzm-pill low">' + c.unreadBuyer + '</span>' : "") + '</b><small>' + esc(c.last || "") + '</small></span><span class="tzm-muted">' + when(c.at) + '</span></button>'; }).join("");
    return h + '</div>' + nav();
  }
  function openChat(pub) {
    B.chatPub = pub; B.msgs = null; go("chat");
    if (!shopCache[pub] && !(B.shop && B.shop.id === pub)) fs.doc("market/" + pub).get().then(function (s) { if (s.exists) { shopCache[pub] = s.data(); shopCache[pub].id = pub; render(); } }).catch(function () {});
    if (B.munsub) B.munsub();
    listenChat(pub);
    B.munsub = listenMsgs(pub, uid(), function (l) { B.msgs = l || []; if (B.view === "chat") render(); readChat(pub, uid(), "b"); });
  }
  function paintTy() {
    var el = B.el && B.el.querySelector(".tzm-typing"); if (!el) return;
    if (!B.rc) B.rc = {};
    var rc = (B.rc[B.chatPub] || 0) > Date.now(), on = rc || (B.ty[B.chatPub] || 0) > Date.now(), d = (B.shop && B.shop.id === B.chatPub) ? B.shop : (shopCache[B.chatPub] || {});
    el.textContent = on ? "" + (rc ? "🎤 " : "") + (B.tyN[B.chatPub] || d.name || tr("The business")) + " " + tr(rc ? "is recording a voice note…" : "is typing…") : ""; el.hidden = !on; el.classList.toggle("rec", rc);
  }
  setInterval(paintTy, 1500);
  function shopAv(pub, d) { return '<span class="tzm-av">' + (d.logo ? '<img data-mimg="' + pub + '/' + esc(d.logo) + '" alt="">' : bizEmoji(d)) + '</span>'; }
  function vChat() {
    var pub = B.chatPub, d = (B.shop && B.shop.id === pub) ? B.shop : (shopCache[pub] || {});
    var h = shell(d.name || tr("Chat"), d.phone ? d.phone : "", true, d.phone ? '<a class="tzm-ib" href="tel:' + esc(cleanPhone(d.phone)) + '" style="text-decoration:none">📞</a>' : "") + '<div class="tzm-body" style="padding-bottom:90px">';
    if (!B.prof || !B.prof.name || !B.prof.phone) h += '<div class="tzm-card"><b>' + tr("Your details") + '</b><p class="tzm-muted" style="margin:2px 0 0">' + tr("The business sees your name and phone so they can reach you.") + '</p><label class="tzm-lbl">' + tr("Your name") + '</label><input data-f="name" value="' + esc((B.prof || {}).name || "") + '"><label class="tzm-lbl">' + tr("Phone number") + '</label><input data-f="phone" inputmode="tel" value="' + esc((B.prof || {}).phone || "") + '"></div>';
    h += '<div class="tzm-chat">' + (B.msgs == null ? '<p class="tzm-muted">' + tr("Loading…") + '</p>' : B.msgs.length ? B.msgs.map(function (m) { var me = m.from === "b"; return (me ? "" : '<div class="tzm-mr">' + shopAv(pub, d)) + '<div class="tzm-m' + (me ? " me" : "") + '"' + TzReply.attrs(m.id, me ? ((B.prof || {}).name || m.who || tr("You")) : (m.who || d.name || ""), m.text || (m.vn ? "🎤 " + tr("Voice note") : "")) + '>' + TzReply.btn(tr("Reply")) + TzReply.quote(m.rp) + (m.vn && window.TzVoice ? TzVoice.html(m.vn, tr, m.id) : "") + locHTML(m.loc) + esc(m.text) + '<small>' + (me ? "" : esc(m.who || d.name || "") + " · ") + when(m.at) + '</small></div>' + (me ? "" : '</div>'); }).join("") : '<p class="tzm-muted" style="text-align:center">' + tr("Ask about a product, the price or delivery. The owner and the workers answer here.") + '</p>') + '<div class="tzm-typing" hidden></div></div></div>';
    h += '<form class="tzm-send" data-b="sendf">' + (window.TzVoice && TzVoice.busy() && B.vrec === pub ? TzVoice.barHTML(tr) : "") + (B.rp && B.rp.pub === pub ? TzReply.bar(B.rp, tr("Cancel")) : "") + '<div class="tzm-pill"><button class="tzm-pi" type="button" data-tzemoji=".tzm-send [data-msg]" aria-label="' + esc(tr("Emoji")) + '">😊</button><input data-msg placeholder="' + esc(tr("Message")) + '" autocomplete="off"><button class="tzm-pi" type="button" data-b="vloc" aria-label="' + esc(tr("Share my location")) + '">📍</button></div><button class="tzm-go tzm-mic" type="button" data-b="vrec" aria-label="' + esc(tr("Voice note")) + '">🎤</button><button class="tzm-go tzm-snd" type="submit" aria-label="' + esc(tr("Send")) + '">➤</button></form>';
    return h;
  }
  function sendBuyerMsg() {
    var inp = B.el.querySelector("[data-msg]"), t = inp && inp.value.trim(); if (!t) return;
    var nf = B.el.querySelector('[data-f="name"]'), pf = B.el.querySelector('[data-f="phone"]');
    if (nf || pf) { var nm = nf ? nf.value.trim() : "", ph = pf ? pf.value.trim() : ""; if (!nm || cleanPhone(ph).replace(/\D/g, "").length < 9) { toast(tr("Type your name and phone first.")); return; } saveProf({ name: nm, phone: ph }); }
    inp.value = ""; var sf0 = inp.closest(".tzm-send"); if (sf0) sf0.classList.remove("has-t");
    var d = (B.shop && B.shop.id === B.chatPub) ? B.shop : (shopCache[B.chatPub] || {});
    var ex = { bname: B.prof.name, bphone: B.prof.phone, shopName: d.name || "" }; if (B.rp && B.rp.pub === B.chatPub) ex.rp = TzReply.clean(B.rp); B.rp = null; B.el.querySelectorAll(".tzr-bar").forEach(function (b) { b.remove(); });
    stopTyping(B.chatPub, uid(), "b");
    sendMsg(B.chatPub, uid(), "b", B.prof.name, t, ex).catch(function () { toast(tr("Message not sent. Check the internet and try again.")); });
    fs.doc("market/" + B.chatPub + "/chats/" + uid()).set({ shopName: d.name || "", buyer: uid(), bpic: picOk(B.prof && B.prof.pic) }, { merge: true }).catch(function () {});
  }

  /* voice notes in the buyer chat: tap 🎤, then Send or Cancel. The business sees "recording a voice note…" meanwhile */
  function buyerVoice() {
    if (!window.TzVoice || TzVoice.busy()) return;
    var pub = B.chatPub, me = uid(); if (!pub || !me) return;
    if (!B.prof || !B.prof.name || !B.prof.phone) { var nf = B.el.querySelector('[data-f="name"]'), pf = B.el.querySelector('[data-f="phone"]'); var nm = nf ? nf.value.trim() : "", ph = pf ? pf.value.trim() : ""; if (!nm || cleanPhone(ph).replace(/\D/g, "").length < 9) { toast(tr("Type your name and phone first.")); return; } saveProf({ name: nm, phone: ph }); }
    var last = 0;
    function fin(send) {
      B.vrec = ""; sendRec(pub, me, "b", "", false);
      TzVoice.stop(send).then(function (v) {
        render(); if (!v) return;
        var d = (B.shop && B.shop.id === pub) ? B.shop : (shopCache[pub] || {});
        var ex = { bname: B.prof.name, bphone: B.prof.phone, shopName: d.name || "", vn: v };
        sendMsg(pub, me, "b", B.prof.name, "", ex).catch(function () { toast(tr("The voice note was not sent. Try again.")); });
        fs.doc("market/" + pub + "/chats/" + me).set({ shopName: d.name || "", buyer: me, bpic: picOk(B.prof && B.prof.pic) }, { merge: true }).catch(function () {});
      }, function (e) { render(); toast(e.message); });
    }
    TzVoice.start({ max: 60, tr: tr, onTick: function (sec) { if (sec - last >= 3) { last = sec; sendRec(pub, me, "b", "", true); } }, onAuto: function () { fin(true); } }).then(function (ok) {
      if (!ok) return; B.vrec = pub; TzVoice.onDone(fin); sendRec(pub, me, "b", "", true); render();
    }, function (e) { toast(e.message); });
  }

  /* ----- me ----- */
  function newsUl(l) { return l && l.length ? '<ul class="tzm-muted" style="margin:8px 0 0;padding-inline-start:18px">' + l.map(function (x) { return '<li style="margin:4px 0">' + esc(x) + '</li>'; }).join("") + '</ul>' : ""; }
  window.__tzmUpd = function () { go("me"); setTimeout(function () { var c = B.el && B.el.querySelector(".tzm-upd"); if (c) c.scrollIntoView({ block: "center" }); }, 100); };
  function updCard() {
    var u = window.__tzUpdate, v = (window.__tzAppVer && window.__tzAppVer()) || "";
    if (u) return '<div class="tzm-card tzm-upd"><div class="tzm-row"><span style="font-size:28px">🎉</span><div class="tzm-grow"><b>' + tr("New version ready") + '</b><div class="tzm-muted">' + esc(v) + ' → <b>' + esc(u.ver) + '</b></div></div></div>' + newsUl(u.news) + (u.notes ? '<p class="tzm-muted" style="margin:8px 0 0;white-space:pre-line">' + esc(u.notes) + '</p>' : "") +
      (u.web ? '<button class="tzm-btn pri full" style="margin-top:10px" data-b="refresh">🔄 ' + tr("Update") + '</button></div>' : '<p class="tzm-muted" style="margin:8px 0 0">' + tr("Open the file when it finishes and tap Install or Update.") + '</p><a class="tzm-btn pri full" style="margin-top:10px;text-decoration:none;text-align:center" href="' + esc(u.url) + '" target="_blank" rel="noopener">⬇️ ' + tr("Download update") + '</a></div>');
    return '<details class="tzm-card tzm-sec"><summary><b>✅ Tanza ' + (/\d/.test(v) ? esc(v) : "") + '</b><small>' + tr("What's new") + '</small></summary>' + newsUl(window.__tzNews ? window.__tzNews() : []) + '<button class="tzm-btn full" style="margin-top:10px" data-b="updchk">🔄 ' + tr("Check for updates") + '</button></details>';
  }
  function vMe() {
    try { if (window.__tzReplyMe && B.prof && B.prof.name) window.__tzReplyMe("b", { fn: B.prof.name, ph: B.prof.phone || "" }); } catch (e) {}
    var p = B.prof || {}, pic = picOk(p.pic);
    var h = shell(tr("Me"), "", false) + '<div class="tzm-body"><div class="tzm-card"><div class="tzm-row tzm-mehead"><span class="tzm-meav"' + (pic ? ' data-zoom' : "") + '>' + (pic ? '<img src="' + pic + '" alt="">' : esc(((p.name || "?").trim()[0] || "?").toUpperCase())) + '</span><div class="tzm-grow"><b style="font-size:17px">' + esc(p.name || tr("Your details")) + '</b><div class="tzm-muted">' + esc(p.phone || "") + '</div><div class="tzm-row" style="margin-top:6px;flex-wrap:wrap"><label class="tzm-btn sm">📷 ' + tr(pic ? "Change picture" : "Add a profile picture") + '<input type="file" accept="image/*" data-mepic hidden></label>' + (pic ? '<button class="tzm-btn sm" data-b="mepicx">' + tr("Remove") + '</button>' : "") + '</div></div></div>' +
      '<p class="tzm-muted" style="margin:8px 0 0">' + tr("Saved on this phone and shared only with businesses you order from or chat with.") + '</p>' +
      '<label class="tzm-lbl">' + tr("Your name") + '</label><input data-f="name" value="' + esc(p.name || "") + '" autocomplete="name"><label class="tzm-lbl">' + tr("Phone number") + '</label><input data-f="phone" inputmode="tel" autocomplete="tel" value="' + esc(p.phone || "") + '" placeholder="' + esc(tr("e.g. 0712 345 678")) + '"><label class="tzm-lbl">' + tr("Address or place (for delivery)") + '</label><input data-f="addr" value="' + esc(p.addr || "") + '" placeholder="' + esc(tr("e.g. Sinza, near the market")) + '"><button class="tzm-btn pri full" data-b="saveme">' + tr("Save") + '</button></div>' +
      '<details class="tzm-card tzm-sec"><summary><b>📍 ' + tr("My delivery place") + '</b><small>' + tr(myPlace() ? "Saved on the map" : "Not set yet") + '</small></summary><div id="tzm-loc" style="margin-top:8px">' + locBox(null) + '</div></details>' +
      '<div class="tzm-card"><button class="tzm-btn full" style="white-space:normal;height:auto" data-b="refresh">🔃 ' + tr("Refresh") + ' <small class="tzm-muted">· ' + tr("Load the newest shops, orders and messages") + '</small></button></div>' + updCard() +
      '<details class="tzm-card tzm-sec"><summary><b>🌐 ' + tr("Language") + '</b></summary><select data-blang style="margin-top:8px">' + [["en", "English"], ["sw", "Kiswahili"], ["fr", "Français"], ["pt", "Português"], ["es", "Español"], ["ar", "العربية"], ["zh", "中文"], ["hi", "हिन्दी"], ["de", "Deutsch"], ["rw", "Kinyarwanda"]].map(function (l) { var cur = ""; try { cur = (JSON.parse(lsGet("duka-prefs") || "{}") || {}).lang || "en"; } catch (e) {} return '<option value="' + l[0] + '"' + (l[0] === cur ? " selected" : "") + '>' + l[1] + '</option>'; }).join("") + '</select></details>' +
      '<div class="tzm-card"><button class="tzm-btn full" data-b="go" data-v="home">🏪 ' + tr("Back to all businesses") + '</button><button class="tzm-btn full" data-b="start" style="margin-top:8px">↩️ ' + tr("Back to the first screen (buyer, worker or owner)") + '</button></div>' +
      '<div class="tzm-card"><b>' + tr("Do you own or work in a business?") + '</b><p class="tzm-muted" style="margin:2px 0 10px">' + tr("Open Tanza for your business to sell, manage stock and answer orders.") + '</p><button class="tzm-btn full" data-b="seller">🏪 ' + tr("Open Tanza for my business") + '</button></div></div>';
    return h.replace(/<\/div>$/, '<p class="tzm-muted" style="text-align:center"><a href="pics/credits.html">' + tr("Photo credits") + '</a></p></div>') + nav();
  }

  /* ----- events ----- */
  function onClick(e) {
    var t = e.target.closest("[data-b]"); if (!t || !B.el.contains(t)) return;
    var a = t.getAttribute("data-b"), v = t.getAttribute("data-v");
    if (a === "sendf") return;
    if (a === "vrec") return buyerVoice();
    if (a === "vloc") { var pubL = B.chatPub; if (!pubL || !uid()) return; if (!B.prof || !B.prof.name || !B.prof.phone) { toast(tr("Type your name and phone first.")); return; } var dL = (B.shop && B.shop.id === pubL) ? B.shop : (shopCache[pubL] || {}); shareLoc(pubL, uid(), "b", B.prof.name, { bname: B.prof.name, bphone: B.prof.phone, shopName: dL.name || "" }); return; }
    if (a === "back") return back();
    if (a === "refresh") { if (window.__tzRefresh) window.__tzRefresh(); else location.reload(); return; }
    if (a === "updchk") { toast(tr("Checking for updates…")); (window.__tzCheckUpdate ? window.__tzCheckUpdate() : Promise.resolve({ web: true })).then(function (r) { render(); if (r.upd) return; toast(r.err ? tr("Could not check now. Check your internet and try again.") : "✅ " + tf("You're up to date · Tanza {0}", (window.__tzAppVer && window.__tzAppVer()) || "")); }); return; }
    if (a === "go") { if (v === "cart" && B.view !== "cart") { Object.keys(B.cart).forEach(function (p) { if (!shopCache[p] && !(B.shop && B.shop.id === p)) fs.doc("market/" + p).get().then(function (s) { if (s.exists) { shopCache[p] = s.data(); render(); } }).catch(function () {}); }); } if (["home", "orders", "chats", "me"].indexOf(v) >= 0) B.hist = []; return go(v); }
    if (a === "first") { if (!confirm(tr("Go back to the first screen to choose: buyer, worker or business owner?"))) return; lsSet("tz-buyer", null); location.href = location.pathname; return; }
    if (a === "open") { B.hist.push(B.view); B.view = "shop"; return openShop(v, t.getAttribute("data-q") || "", t.getAttribute("data-i") || ""); }
    if (a === "allcats") { B.allCats = !B.allCats; return render(); }
    if (a === "tocat") { B.pcat = v; return go("cat"); }
    if (a === "vz") { B.pid = v; return render(); }
    if (a === "near") return locate(true);
    if (a === "code") { var c = cleanPub((B.el.querySelector("[data-bcode]") || {}).value); if (c.length < 6) { B.el.querySelector("#tzm-cerr").textContent = tr("Type the full customer code."); return; } B.hist.push(B.view); B.view = "shop"; return openShop(c); }
    if (a === "iqx") { B.iq = ""; return render(); }
    if (a === "pd") { B.pid = v; B.pidx = 0; if (B.view === "prod") { B.view = "prod"; render(); var bd = B.el.querySelector(".tzm-body"); if (bd) bd.scrollTop = 0; return; } return go("prod"); }
    if (a === "pdshop") return back();
    if (a === "cat") { B.cat = v; return render(); }
    if (a === "pcat") { B.pcat = v; return render(); }
    if (a === "grp") { B.grp = v; return go("grp"); }
    if (a === "keep") return;
    if (a === "pick") { B.pick = v; return render(); }
    if (a === "pickx") { B.pick = ""; return render(); }
    if (a === "meopen") { B.meOpen = 1; render(); var mn = B.el.querySelector('[data-f="name"]'); if (mn) mn.focus(); return; }
    if (a === "noteopen") { B.noteOpen = 1; render(); var nn = B.el.querySelector('[data-f="note"]'); if (nn) nn.focus(); return; }
    if (a === "again") { var ao = B.orders[v]; if (ao) reorder(ao); return; }
    /* ✕: the whole product, or one size of it, out of the basket */
    if (a === "rmp" || a === "rmk") {
      var pubR = t.getAttribute("data-p") || B.pub, cR = cartOf(pubR), gone = a === "rmk" ? [v] : keysIn(cR, v.split(" ")), was = JSON.stringify(cR), nmR = gone.length === 1 && cR[gone[0]] ? cR[gone[0]].name : tf("{0} sizes", gone.length);
      gone.forEach(function (k) { delete cR[k]; }); saveCart(); render();
      undo(tf("Out of the basket: {0}", nmR), function () { var old = JSON.parse(was), now = cartOf(pubR); Object.keys(now).forEach(function (k) { old[k] = now[k]; }); B.cart[pubR] = old; saveCart(); render(); }); return;
    }
    if (a === "inc" || a === "dec") {
      var pub = t.getAttribute("data-p") || B.pub, c2 = cartOf(pub), base = String(v).split("|")[0], it = B.items.filter(function (x) { return x.id === base; })[0];
      if (a === "inc") {
        if (!c2[v]) { if (!it) return; c2[v] = lineOf(it, v); }
        c2[v].q += 1;
        if (it && it.kind === "rent") { if (c2[v].q === 1) toast(tr("For rent: use + and − to choose how many days.")); }
        else if (it && it.st !== "svc" && it.kind !== "rent" && it.qty != null && it.qty > 0) { var units = 0; Object.keys(c2).forEach(function (k) { if (k.split("|")[0] === base) units += c2[k].q * (c2[k].pk || 1); }); if (units > it.qty) toast(tf("Only {0} left", it.qty)); }
      }
      else if (c2[v]) { c2[v].q -= 1; if (c2[v].q <= 0) delete c2[v]; }
      if (B.shop && B.shop.id === pub) shopCache[pub] = B.shop;
      saveCart(); return render();
    }
    if (a === "lfind") { B.ltQ = listTxt().trim(); if (!B.ltQ) { toast(tr("Write what you need first.")); return; } if (document.activeElement) document.activeElement.blur(); return render(); }
    if (a === "lput") { var lr = listRows().rows[+v]; if (lr) listPut(lr); return; }
    if (a === "cartp") { B.pub = v; return render(); }
    if (a === "place") return placeOrder(v);
    if (a === "order") { var p2 = v.split("/"); B.opub = p2[0]; B.oid = p2[1]; return go("order"); }
    if (a === "chat") return openChat(v);
    if (a === "ipaid") {
      var ref = window.prompt ? null : null;
      var k = B.opub + "/" + B.oid; showPaid(k); return;
    }
    if (a === "cancel") { if (!confirm(tr("Cancel this order?"))) return; updateOrder(B.opub, B.oid, { status: "cancelled", cancelBy: "b" }).catch(function () { toast(tr("Not saved. Check the internet and try again.")); }); return; }
    if (a === "myloc") { var lb = B.el.querySelector("#tzm-loc"); if (lb) lb.innerHTML = '<p class="tzm-muted">📍 ' + tr("Finding your location…") + '</p>'; myLoc().then(function (l) { B.loc = l; var pr = B.prof || {}; pr.loc = l; B.prof = pr; var x = B.el.querySelector("#tzm-loc"); if (x) x.innerHTML = locBox(curShop()); if (B.view === "me") saveProf({ loc: l }); }, function () { var x = B.el.querySelector("#tzm-loc"); if (x) x.innerHTML = locBox(curShop()) + '<p class="tzm-err">' + tr("Could not get your location. Turn on location for Tanza, then try again.") + '</p>'; }); return; }
    if (a === "locx") { B.loc = null; if (B.prof) B.prof.loc = null; if (B.view === "me") saveProf({ loc: null }); var x2 = B.el.querySelector("#tzm-loc"); if (x2) x2.innerHTML = locBox(curShop()); return; }
    if (a === "pickmap") return pickMap();
    if (a === "locpicx") { B.locPic = ""; var x3 = B.el.querySelector("#tzm-loc"); if (x3) x3.innerHTML = locBox(curShop()); return; }
    if (a === "mepicx") { saveProf({ pic: "" }); render(); return; }
    if (a === "start") { if (!confirm(tr("Go back to the first screen to choose: buyer, worker or business owner?"))) return; lsSet("tz-buyer", null); location.href = location.pathname; return; }
    if (a === "saveme") { var g = function (k2) { var el = B.el.querySelector('[data-f="' + k2 + '"]'); return el ? el.value.trim() : ""; }; if (!g("name")) { toast(tr("Type your name.")); return; } if (g("phone") && cleanPhone(g("phone")).replace(/\D/g, "").length < 9) { toast(tr("Type a phone number the business can call.")); return; } saveProf({ name: g("name"), phone: g("phone"), addr: g("addr"), loc: myPlace() }); toast(tr("Saved")); return; }
    if (a === "seller") { lsSet("tz-buyer", null); location.href = location.pathname; return; }
    if (a === "paidok") { var k3 = t.getAttribute("data-k").split("/"), how = (B.el.querySelector("[data-pm]") || {}).value || "", rf = ((B.el.querySelector("[data-pref]") || {}).value || "").trim(); updateOrder(k3[0], k3[1], { bpaid: { method: how, ref: rf, at: Date.now() } }).then(function () { toast(tr("Sent. The business will confirm your payment.")); }).catch(function () { toast(tr("Not saved. Check the internet and try again.")); }); var m = B.el.querySelector(".tzm-pay"); if (m) m.remove(); return; }
    if (a === "paidx") { var m2 = B.el.querySelector(".tzm-pay"); if (m2) m2.remove(); return; }
  }
  function payBox(pays, name) {
    pays = (pays || []).filter(function (x) { return x && x.v; });
    if (!pays.length) return "";
    var L = { mobile: ["📱", "Mobile money"], merchant: ["🏪", "Merchant (Lipa) number"], bank: ["🏦", "Bank"] };
    return '<div class="tzm-pays"><b style="font-size:14px">💳 ' + tr("How to pay") + '</b>' + pays.map(function (x) { var l = L[x.k] || ["💳", x.k]; return '<div class="tzm-line"><span class="tzm-grow">' + l[0] + ' ' + tr(l[1]) + '</span><b data-nt style="user-select:all">' + esc(x.v) + '</b></div>'; }).join("") + (name ? '<div class="tzm-muted">' + tr("Name") + ': ' + esc(name) + '</div>' : "") + '</div>';
  }
  function showPaid(k) {
    var d = document.createElement("div"); d.className = "tzm-pay"; d.style.cssText = "position:fixed;inset:0;background:rgba(10,20,40,.5);z-index:99995;display:flex;align-items:flex-end;justify-content:center";
    d.innerHTML = '<div class="tzm-card" style="width:100%;max-width:480px;border-radius:18px 18px 0 0;margin:0;padding:18px"><b style="font-size:16px">' + tr("I have paid") + '</b><label class="tzm-lbl">' + tr("How did you pay?") + '</label><select data-pm><option>' + tr("Mobile money") + '</option><option>' + tr("Merchant (Lipa) number") + '</option><option>' + tr("Bank") + '</option><option>' + tr("Cash") + '</option></select><label class="tzm-lbl">' + tr("Payment code from the SMS (optional)") + '</label><input data-pref autocomplete="off"><button class="tzm-btn go full" data-b="paidok" data-k="' + esc(k) + '">' + tr("Send to the business") + '</button><button class="tzm-btn full" data-b="paidx">' + tr("Cancel") + '</button></div>';
    B.el.appendChild(d);
  }
  function onInput(e) {
    if (e.target.hasAttribute && e.target.hasAttribute("data-blist")) { B.lt = e.target.value; lsSet("tzm-list", B.lt); return; }
    var t = e.target;
    if (t.hasAttribute("data-msg")) { var sf = t.closest(".tzm-send"); if (sf) sf.classList.toggle("has-t", !!t.value.trim()); }
    if (t.hasAttribute("data-msg")) { if (B.chats[B.chatPub] && t.value.trim()) sendTyping(B.chatPub, uid(), "b"); return; }
    if (t.hasAttribute("data-bq")) { B.q = t.value; render(); return; }
    if (t.hasAttribute("data-iq")) { B.iq = t.value; var pos = t.selectionStart; render(); var n = B.el.querySelector("[data-iq]"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) {} } return; }
    if (t.name === "tzm-how") { B.how = t.value === "del" ? "del" : "pick"; lsSet("tzm-how", B.how); render(); return; }
    if (B.view === "cart" && t.hasAttribute("data-f")) { (B.dr = B.dr || {})[t.getAttribute("data-f")] = t.value; var oe = B.el.querySelector("#tzm-oerr"); if (oe) oe.textContent = ""; }
  }
  function onChange(e) {
    var t = e.target;
    if (t.hasAttribute("data-locpic") && t.files && t.files[0]) { shrink(t.files[0], 1280, 0.8).then(function (u) { B.locPic = u; var x = B.el.querySelector("#tzm-loc"); if (x) x.innerHTML = locBox(curShop()); }, function () { toast(tr("Could not use this picture. Try another one.")); }); return; }
    if (t.hasAttribute("data-mepic") && t.files && t.files[0]) { shrink(t.files[0], 480, 0.85).then(function (u) { saveProf({ pic: u }); render(); toast(tr("Profile picture saved")); }, function () { toast(tr("Could not use this picture. Try another one.")); }); return; }
    if (t.hasAttribute("data-blang")) { try { var p = JSON.parse(lsGet("duka-prefs") || "{}") || {}; p.lang = t.value; lsSet("duka-prefs", JSON.stringify(p)); } catch (er) {} location.reload(); }
    if (t.name === "tzm-how") B.how = t.value === "del" ? "del" : "pick";
  }

  /* phone Back button: go back one screen in the buyer app. Returns true when it did something. */
  window.__tzmBack = function () {
    if (!B.el || !document.body.contains(B.el)) return false;
    var pay = B.el.querySelector(".tzm-pay"); if (pay) { pay.remove(); return true; }
    if (B.pick) { B.pick = ""; render(); return true; }
    if (B.view !== "home") { back(); return true; }
    return false;
  };
  /* what the background check looks at for a buyer: recent orders and the businesses they chat with */
  window.__tzmBg = function () { var pr = B.prof || {}; return { o: (pr.orders || []).slice(0, 8).map(function (x) { return { p: x.pub, o: x.oid }; }), s: (pr.shops || []).slice(0, 8).map(function (m) { return m.pub; }) }; };
  window.__tzBuyer = function (pubLink) {
    if (B.el) return;
    lsSet("tz-buyer", "1");
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    B.el = document.createElement("div"); B.el.className = "tzm"; document.body.appendChild(B.el); B.el.setAttribute("data-tzr", "buyer");
    TzReply.on("buyer", function (rp) { B.rp = Object.assign({ pub: B.chatPub }, rp); var i = B.el.querySelector("[data-msg]"); TzReply.show(i, rp, tr("Cancel")); if (i) i.focus(); }, function () { B.rp = null; });
    try { B.prof = JSON.parse(lsGet("tzm-prof") || "null"); } catch (e) {}
    loadCart(); render();
    window.__tzmRender = function () { if (B.view === "me") render(); else updNav(); };
    B.el.addEventListener("click", onClick);
    B.el.addEventListener("input", onInput);
    B.el.addEventListener("change", onChange);
    B.el.addEventListener("toggle", function (e) { var k = e.target && e.target.getAttribute && e.target.getAttribute("data-about"); if (k && e.target.isConnected) B.about = e.target.open ? k : ""; }, true);
    B.el.addEventListener("submit", function (e) { e.preventDefault(); if (e.target.matches("[data-b=sendf]")) sendBuyerMsg(); });
    window.addEventListener("popstate", function () { if (B.pick) { B.pick = ""; render(); try { history.pushState({ tzm: 1 }, ""); } catch (e) {} return; } if (B.view !== "home") { back(); try { history.pushState({ tzm: 1 }, ""); } catch (e) {} } });
    try { history.pushState({ tzm: 1 }, ""); } catch (e) {}
    FB.authReady.then(function () {
      return fs.doc(profKey()).get().then(function (s) { if (s.exists) { var sd = s.data() || {}, os = sd.oseen || {}; Object.keys(os).forEach(function (kk) { var lk = "tzm-oseen-" + kk.replace(/\|/g, "/"); if (+os[kk] > +(lsGet(lk) || 0)) lsSet(lk, String(os[kk])); }); delete sd.oseen; B.prof = Object.assign({}, B.prof || {}, sd); lsSet("tzm-prof", JSON.stringify(B.prof)); } }).catch(function () {});
    }).then(function () {
      try { if (window.__tzReplyMe && B.prof && B.prof.name) window.__tzReplyMe("b", { fn: B.prof.name, ph: B.prof.phone || "" }); } catch (e) {}
      ((B.prof && B.prof.orders) || []).slice(0, 25).forEach(function (o) { watchOrder(o.pub, o.oid); });
      ((B.prof && B.prof.shops) || []).slice(0, 15).forEach(function (m) { listenChat(m.pub); });
      loadListed(); locate();
      try { if (window.__tzUpdListen) window.__tzUpdListen(); } catch (e) {}
      if (pubLink) { B.hist = ["home"]; B.view = "shop"; openShop(pubLink); } else render();
      try { if (window.__spAlertsSetup) window.__spAlertsSetup(false); } catch (e) {}
      try { if (window.__tzPushTok) window.__tzPushTok(function (t) { var pl = (window.__spLang && window.__spLang()) || "en", pk = uid() + t + "r" + pl; if (lsGet("tzm-push") === pk) return; fs.doc(profKey()).set({ push: FV.arrayUnion(t), pushR: FV.arrayUnion(t), pushL: pl }, { merge: true }).then(function () { lsSet("tzm-push", pk); }).catch(function () {}); }); } catch (e) {}
    });
  };
})();

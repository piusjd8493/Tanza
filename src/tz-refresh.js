/* Tanza: refresh the app at any time. Pull down from the top on a phone, press F5 / Ctrl+R on a computer,
   or call window.__tzRefresh() from a Refresh button. Shared by the shop, worker, buyer and admin apps. */
(function () {
  if (window.__tzRefresh) return;
  var T = function (s) { try { var f = window.__tzRefreshT || window.T; return (typeof f === "function" && f(s)) || s; } catch (e) { return s; } };
  var css = document.createElement("style");
  css.textContent =
    ".tzr{position:fixed;left:50%;top:0;z-index:2147483000;transform:translate(-50%,-60px);display:flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border-radius:999px;background:#fff!important;color:#1d2433;font:600 13px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.22),0 0 0 1px rgba(0,0,0,.05)!important;pointer-events:none;opacity:0;transition:opacity .15s}" +
    ".tzr.on{opacity:1!important}.tzr.go{transition:transform .25s,opacity .15s}" +
    ".tzr i{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#F26A0F,#1F3FA8);color:#fff;font-style:normal;font-size:15px}" +
    ".tzr.ready i{box-shadow:0 0 0 3px rgba(242,106,15,.3)}.tzr.spin i{animation:tzrs .8s linear infinite}@keyframes tzrs{to{transform:rotate(360deg)}}" +
    "@media (prefers-color-scheme:dark){.tzr{background:#1f2633;color:#eef2f8}}" +
    "html.forced .tzr{background:var(--surface,#fff)!important;color:var(--ink,#1d2433)}"; /* the shop app: in the colours of the chosen theme */
  document.head.appendChild(css);
  var el = null;
  function pill() { if (!el) { el = document.createElement("div"); el.className = "tzr"; el.innerHTML = "<i>↻</i><span></span>"; document.body.appendChild(el); } return el; }
  function show(y, txt, cls) { var p = pill(); p.className = "tzr on" + (cls ? " " + cls : ""); p.style.transform = "translate(-50%," + y + "px)"; p.querySelector("span").textContent = txt; p.querySelector("i").style.transform = cls === "spin" ? "" : "rotate(" + Math.round(y * 4) + "deg)"; }
  function hide() { if (!el) return; el.className = "tzr go"; el.style.transform = "translate(-50%,-60px)"; }
  var busy = false;
  window.__tzRefresh = function () {
    if (busy) return; busy = true;
    show(14, T("Refreshing…"), "spin go");
    try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) {}
    setTimeout(function () { try { location.reload(); } catch (e) { location.href = location.href; } }, 350);
  };

  /* computers: F5 and Ctrl+R (the desktop app has no browser menu, so do it here) */
  document.addEventListener("keydown", function (e) {
    if (e.key === "F5" || ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === "r" || e.key === "R"))) { e.preventDefault(); window.__tzRefresh(); }
  });

  /* phones: pull down from the very top */
  var SKIP = "input,textarea,select,[contenteditable],.leaflet-container,.modal,.overlay,.sp-lic-ov,[role=dialog],.chat-msgs,#chat-msgs,.no-ptr,.chat,.as,.ord-chat,canvas,video";
  function scrolledUp(t) {
    for (var n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      if (n.scrollTop > 0) return true;
    }
    return (window.scrollY || document.documentElement.scrollTop || 0) > 0;
  }
  function overlayOpen() { return !!document.querySelector(".overlay,.sp-ov,.as-ov,.call-ov,.cam-ov,.meet-ov,.pick-ov,.ppl-ov,.wn-ov,.tzc-ov,.tz-lb,.tzm-pay,.tzm-pick,dialog[open],body.sd-open,body.map-big"); }
  var y0 = null, x0 = 0, dy = 0, LIMIT = 80, tgt = null;
  /* the screen may redraw while a finger is down, which takes the touched element off the page;
     its touch events then no longer reach the window, so listen on the element itself too */
  function onMove(e) {
    if (e.__tzr) return; e.__tzr = 1; if (y0 === null) return;
    if (e.touches.length > 1) { stop(); hide(); return; } /* two fingers zoom */
    var d = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (d <= 0 || dx > d) { if (dy) hide(); if (d < -6 || dx > 20) stop(); dy = 0; return; }
    if (tgt && tgt.isConnected && scrolledUp(tgt)) { stop(); hide(); return; }
    dy = d; var pull = Math.min(LIMIT + 30, d * 0.55), ready = dy * 0.55 >= LIMIT;
    show(pull - 40, ready ? T("Release to refresh") : T("Pull down to refresh"), ready ? "ready" : "");
  }
  function onEnd(e) {
    if (e && e.__tzr) return; if (e) e.__tzr = 1; if (y0 === null) return;
    var go = dy * 0.55 >= LIMIT; stop();
    if (go) window.__tzRefresh(); else hide();
  }
  function onCancel(e) { if (e && e.__tzr) return; if (e) e.__tzr = 1; stop(); hide(); }
  function stop() {
    y0 = null; dy = 0;
    if (tgt) { tgt.removeEventListener("touchmove", onMove, true); tgt.removeEventListener("touchend", onEnd, true); tgt.removeEventListener("touchcancel", onCancel, true); tgt = null; }
  }
  window.addEventListener("touchstart", function (e) {
    stop(); if (busy || e.touches.length !== 1 || window.TzZoomPage && window.TzZoomPage.on()) return; /* a zoomed screen is moved with one finger */
    var t = e.target; if (t.closest && t.closest(SKIP)) return;
    if (scrolledUp(t) || overlayOpen()) return;
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; tgt = t;
    t.addEventListener("touchmove", onMove, { passive: true, capture: true });
    t.addEventListener("touchend", onEnd, { passive: true, capture: true });
    t.addEventListener("touchcancel", onCancel, { passive: true, capture: true });
  }, { passive: true, capture: true });
  window.addEventListener("touchmove", onMove, { passive: true, capture: true });
  window.addEventListener("touchend", onEnd, { passive: true, capture: true });
  window.addEventListener("touchcancel", onCancel, { passive: true, capture: true });
})();

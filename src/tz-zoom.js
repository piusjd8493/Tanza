/* Tanza: make the whole screen bigger, on any page. Shared by the shop, worker, buyer and admin apps.
   Phone and touch screen: spread two fingers. Computer: Ctrl + mouse wheel, Ctrl and + or −, or two fingers on the touchpad.
   The zoom itself is done by the phone or by the Windows app (electron/main.js). This file shows how big it is,
   with a button back to normal, and keeps swipes and pull-to-refresh out of the way while the screen is zoomed. */
(function () {
  if (window.TzZoomPage) return;
  var vv = window.visualViewport, pc = window.tanzaPC, root = document.documentElement;
  if (!vv) return;
  var T = function (s) { try { return (typeof window.T === "function" && window.T(s)) || s; } catch (e) { return s; } };
  var css = document.createElement("style");
  css.textContent =
    ".tzz{position:fixed;left:0;top:0;z-index:2147483002;zoom:calc(1 / var(--z,1));transform-origin:0 0;display:none;align-items:center;gap:7px;height:36px;padding:0 14px;border:0;border-radius:999px;background:#14307F!important;color:#fff!important;font:700 13px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;white-space:nowrap;box-shadow:0 4px 16px rgba(0,0,0,.3),0 0 0 1.5px rgba(255,255,255,.55)!important;cursor:pointer;direction:ltr}" +
    /* a moment after the fingers stop it becomes a small round button, so it does not cover the page */
    ".tzz.small{width:36px;padding:0;justify-content:center;font-size:18px;opacity:.85}.tzz.small span{display:none}.tzz i{display:none;font-style:normal;color:#fff!important}.tzz.small i{display:block}" +
    ".tzz.on{display:flex}.tzz span{color:#fff!important}" +
    /* a zoomed screen moves in every direction with one finger, also when the finger starts on a chat message */
    "html.tz-zoomed [data-rid]{touch-action:auto}";
  document.head.appendChild(css);
  /* the page can go back to normal by itself in the Windows app and on touch phones; other browsers have their own zoom button */
  var canReset = !!(pc && pc.zoomReset) || (window.matchMedia && matchMedia("(pointer:coarse)").matches);
  var el = null, page = 1, raf = 0, shown = 0, idle = 0;
  function pill() {
    if (el) return el;
    el = document.createElement("button"); el.type = "button"; el.className = "tzz";
    el.innerHTML = "<span data-nt></span><span></span><i>↺</i>";
    el.addEventListener("click", function (e) { e.stopPropagation(); reset(); });
    document.body.appendChild(el); return el;
  }
  function paint() {
    raf = 0;
    var s = vv.scale || 1, on = s > 1.02, all = Math.round(s * page * 100);
    root.classList.toggle("tz-zoomed", on);
    if (!canReset || !document.body) return;
    if (!on && all === 100) { if (el) el.classList.remove("on"); shown = 0; return; }
    var p = pill(); p.classList.add("on");
    p.children[0].textContent = "🔍 " + all + "%"; p.children[1].textContent = "↺ " + T("Normal size"); p.setAttribute("aria-label", T("Normal size"));
    if (all !== shown) { shown = all; p.classList.remove("small"); clearTimeout(idle); idle = setTimeout(function () { p.classList.add("small"); soon(); }, 2500); }
    /* always at the top middle of the part being looked at, and always the same size */
    p.style.transform = "translate(" + (vv.offsetLeft + (vv.width - p.offsetWidth / s) / 2) + "px," + (vv.offsetTop + 8 / s) + "px) scale(" + 1 / s + ")";
  }
  function soon() { if (!raf) raf = requestAnimationFrame(paint); }
  function reset() {
    if (pc && pc.zoomReset) { pc.zoomReset(); return; }
    if ((vv.scale || 1) <= 1.02) return;
    /* a phone goes back to normal size when the page asks for a (barely) different starting size, then for its own again */
    var m = document.querySelector('meta[name="viewport"]'); if (!m) return;
    var was = m.getAttribute("content"); if (/1\.001/.test(was)) return;
    m.setAttribute("content", "width=device-width, initial-scale=1.001, maximum-scale=1.001");
    setTimeout(function () { m.setAttribute("content", was); soon(); }, 200);
  }
  window.TzZoomPage = { reset: reset, on: function () { return (vv.scale || 1) > 1.02; }, page: function () { return page; } };
  vv.addEventListener("resize", soon); vv.addEventListener("scroll", soon); window.addEventListener("resize", soon);
  if (pc && pc.onZoom) pc.onZoom(function (z) { page = +z || 1; window.dispatchEvent(new Event("resize")); });
})();

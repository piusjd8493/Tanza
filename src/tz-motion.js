/* Tanza: the sweet motion inside the shop app.
   page()   a page that was just opened: its boxes and rows come up one after another, the bars of its charts grow, the menu picture hops
   grid()   another group of products was chosen: the products pop in
   add()    a product goes into the sale: its picture flies to the total, and the total beats once
   sold()   a sale was saved: the tick draws itself inside a ring
   bell()   something new arrived: the bell rings
   Everything plays once and only because somebody tapped or something new came. Nothing here plays while the page scrolls or when the app
   draws the page again by itself, and nothing changes the size of a part, so the page never jumps. The numbers of a sale are never counted up:
   a seller must always see the right price. People who asked their phone for less motion get none of it. */
(function () {
  if (window.TzMotion) return;
  var OUT = "cubic-bezier(.2,.8,.25,1)", SOFT = "cubic-bezier(.3,1.5,.5,1)", root = document.documentElement, live = [];
  function calm() { try { return !Element.prototype.animate || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return true; } }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  function play(el, k, ms, wait, ease) {
    var a = el.animate(k, { duration: ms, delay: wait || 0, easing: ease || OUT, fill: "backwards" }); live.push(a);
    a.onfinish = a.oncancel = function () { live = live.filter(function (x) { return x !== a; }); }; return a;
  }
  /* a finger or wheel that starts to scroll ends the opening at once */
  function stop() { live.slice().forEach(function (a) { a.cancel(); }); }
  addEventListener("wheel", stop, { capture: true, passive: true }); addEventListener("touchmove", stop, { capture: true, passive: true });
  function seen(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; }

  /* only parts that hold nothing fixed to the screen: a moving part would carry it along */
  var BOX = ".card,.tile,.rbox,.nl-card,.nl-hero,.nl-row,.bead-card,.prod-w,.toolbar,.chips,.duty-bar,.d2-box", ROW = "tbody tr,.nl-row,.as-list>*,.rent-row,.ord-c";
  function outer(l) { return l.filter(function (x) { return !l.some(function (y) { return y !== x && y.contains(x); }); }); }
  function rise(l, far, step) {
    l.slice(0, 18).forEach(function (el, i) { play(el, { opacity: [0, 1], translate: ["0 " + far + "px", "0 0"] }, 380, Math.min(i, 9) * step); });
  }
  function bars(main) {
    each(main.querySelectorAll(".hc-c>i"), function (b, i) { if (i < 62 && seen(b)) { b.style.transformOrigin = "50% 100%"; play(b, { scale: ["1 0", "1 1"] }, 620, 120 + i * 14); } });
    each(main.querySelectorAll(".hbar .fill,.bw-bar>i"), function (b, i) { if (i < 20 && seen(b)) { b.style.transformOrigin = getComputedStyle(b).direction === "rtl" ? "100% 50%" : "0 50%"; play(b, { scale: ["0 1", "1 1"] }, 700, 120 + i * 60); } });
  }
  function hop() {
    each(document.querySelectorAll(".nav .nl-n.on-d svg,.nav .nl-n.on-m svg"), function (s) {
      var on = s.parentNode.classList.contains(innerWidth > 820 ? "on-d" : "on-m"); if (on && seen(s)) play(s, { translate: ["0 0", "0 -5px", "0 0"], scale: ["1", "1.16", "1"] }, 420, 0, "ease-out");
    });
  }

  /* ---------- a product flies into the sale ---------- */
  function target() {
    var l = [document.querySelector("#cart-bar:not([hidden]) button"), document.querySelector("#cart .nl-pay-top b")];
    for (var i = 0; i < 2; i++) if (l[i] && seen(l[i])) return l[i];
    return null;
  }
  function beat(el) { play(el, { scale: ["1", "1.07", ".985", "1"] }, 340, 0, "ease-out"); }
  function add(id) {
    if (calm()) return; var to = target(); if (!to) return;
    var b = document.querySelector('#prod-grid .prod[data-id="' + String(id).replace(/["\\]/g, "") + '"]'), n = b && b.querySelector(".incart"), pic = b && b.querySelector(".pimg,.nl-pp,.nl-ph,img,svg");
    if (n) play(n, { scale: [".4", "1.25", "1"] }, 340, 0, "ease-out");
    if (!pic || !seen(pic)) { beat(to); return; }
    var a = pic.getBoundingClientRect(), z = to.getBoundingClientRect(), s = Math.min(64, Math.max(36, a.height)), x = a.left + (a.width - s) / 2, y = a.top + (a.height - s) / 2;
    var dx = z.left + Math.min(z.width / 2, 70) - s / 2 - x, dy = z.top + z.height / 2 - s / 2 - y;
    var o = document.createElement("div"), i = document.createElement("div"), c = pic.cloneNode(true); o.className = "tzm-fly"; o.setAttribute("aria-hidden", "true"); o.style.left = x + "px"; o.style.top = y + "px"; o.style.width = o.style.height = s + "px";
    c.removeAttribute("id"); c.removeAttribute("class"); i.appendChild(c); o.appendChild(i); document.body.appendChild(o);
    var ms = 460, done = function () { o.remove(); };
    /* sideways at one speed, up and then down: together they make a curve */
    o.animate({ translate: ["0 0", dx + "px 0"] }, { duration: ms, easing: "linear", fill: "forwards" });
    i.animate({ translate: ["0 0", "0 " + dy + "px"] }, { duration: ms, easing: "cubic-bezier(.5,-.45,.8,.6)", fill: "forwards" });
    i.animate({ scale: ["1", ".35"], opacity: [1, 1, .2] }, { duration: ms, easing: "ease-in", fill: "forwards" });
    setTimeout(function () { done(); var t = target(); if (t) beat(t); }, ms);
  }

  var css = document.createElement("style");
  css.textContent = ".tzm-fly{position:fixed;z-index:2147483000;pointer-events:none;zoom:calc(1 / var(--z,1))}.tzm-fly>div{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 8px 20px rgba(10,20,60,.35);display:grid;place-items:center}.tzm-fly>div{font:700 24px/1 system-ui,sans-serif;color:#1E3FA8}.tzm-fly i{display:block;width:100%;height:100%;background-position:center;background-size:contain;background-repeat:no-repeat}.tzm-fly img,.tzm-fly svg{display:block;width:100%;height:100%;object-fit:cover}";
  (document.head || root).appendChild(css);

  var bellN = null;
  function safe(f) { return function () { try { return f.apply(null, arguments); } catch (e) {} }; }
  window.TzMotion = {
    page: safe(function (r) {
      stop(); if (calm()) return; var main = document.querySelector("main.main"); if (!main) return; hop();
      if (r === "overview" || r === "chat") return; /* Home has its own opening, and a chat opens at its last message */
      rise(outer(Array.prototype.filter.call(main.querySelectorAll(BOX), seen)), 16, 30);
      rise(Array.prototype.filter.call(main.querySelectorAll(ROW), function (x) { return x.closest(".card") && seen(x); }), 8, 28); bars(main);
    }),
    grid: safe(function () {
      if (calm()) return; var l = Array.prototype.filter.call(document.querySelectorAll("#prod-grid .prod-w"), seen).slice(0, 18);
      l.forEach(function (el, i) { play(el, { opacity: [0, 1], scale: [".9", "1"] }, 300, Math.min(i, 9) * 26, SOFT); });
    }),
    add: safe(add),
    sold: safe(function () {
      var b = document.querySelector(".sale-ok .ok-ic"); if (!b || calm()) return;
      play(b, { scale: ["0", "1.18", "1"], rotate: ["-30deg", "0deg", "0deg"] }, 520, 60, "ease-out");
      play(b, { boxShadow: ["0 0 0 0 rgba(31,157,85,.55)", "0 0 0 16px rgba(31,157,85,0)"] }, 800, 380, "ease-out");
      each(b.querySelectorAll("path,polyline"), function (p) { p.setAttribute("pathLength", "1"); p.style.strokeDasharray = "1 1"; var a = play(p, { strokeDashoffset: [1, 0] }, 420, 300, "ease-in-out"); a.finished.then(function () { p.style.strokeDasharray = ""; }, function () { p.style.strokeDasharray = ""; }); });
    }),
    bell: safe(function (n) {
      var was = bellN; bellN = n; if (was == null || n <= was || calm()) return;
      var b = document.querySelector("#bell-n"), s = b && b.parentNode.querySelector("svg"); if (!s || !seen(s)) return; s.style.transformOrigin = "50% 10%";
      play(s, { rotate: ["0deg", "18deg", "-15deg", "10deg", "-6deg", "0deg"] }, 900, 0, "ease-in-out");
    })
  };
})();

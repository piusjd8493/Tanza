/* Tanza: the touch feel, shared by the shop, buyer and admin apps.
   1. Everything you can tap sinks and springs back when it is tapped, with a small ring where you touched. A finger that only starts a scroll
      moves nothing: buttons that shrank and sprang back under every scroll made the whole screen shake.
   2. Popups open towards the place you touched, in one short and steady step. TzPop.open() makes Tanza's own details popup.
   People who asked their phone for less motion get none of it. */
(function () {
  if (window.TzPop) return;
  var TAP = "button,a[href],summary,[role=button],[data-act],[data-go],label.chk,.tz-pin", MAIN = ".primary,.pri,.good,.tz-pin,.mt button,.nav button";
  var EASE = "cubic-bezier(.2,.8,.3,1)", last = { x: 0, y: 0, t: 0 }, down = null;
  function calm() { try { return !Element.prototype.animate || matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return true; } }
  var css = document.createElement("style");
  css.textContent =
    ".tzp-r{position:fixed;z-index:2147483600;pointer-events:none;width:0;height:0}.tzp-r i{position:absolute;border-radius:50%}.tzp-r .o{left:-26px;top:-26px;width:46px;height:46px;border:3px solid #F97A16}.tzp-r .d{left:-4px;top:-4px;width:8px;height:8px}" +
    ".overlay>.modal,.overlay>.sheet{animation:none}" +
    /* cards that rise under the mouse stay down while the page scrolls below it, and under a finger */
    "html.tz-scr body :is(.rbox,.bead-card,.tile,.d2-q,.d2-card,.nl-card,.tzm-p,.kpi):hover{transform:none!important}@media (hover:none){html body :is(.rbox,.bead-card,.tile,.d2-q,.d2-card,.nl-card,.tzm-p,.kpi):hover{transform:none!important}}" +
    ".tzp-ov{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 14px max(16px,env(safe-area-inset-bottom));background:rgba(8,16,44,.55)}" +
    ".tzp{position:relative;width:100%;max-width:600px;max-height:100%;display:flex;flex-direction:column;overflow:hidden;border-radius:26px;background:var(--sf,#fff);color:var(--ink,#14203a);box-shadow:0 30px 80px -10px rgba(4,12,50,.6)}" +
    ".tzp-h{flex:none;position:relative;display:flex;align-items:center;gap:14px;padding:20px 62px 34px 20px;color:#fff;background:linear-gradient(120deg,#0C3CCB,#2059FB 60%,#4F86FF)}.tzp-h:after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:22px;background:var(--sf,#fff);clip-path:ellipse(76% 100% at 32% 100%)}.tzp-h:before{content:'';position:absolute;left:0;right:0;bottom:2px;height:24px;background:#F97A16;clip-path:ellipse(76% 100% at 38% 100%)}" +
    ".tzp-x{position:absolute!important;top:14px;right:14px;z-index:2;width:42px;height:42px;min-height:0!important;padding:0!important;border:0;border-radius:50%!important;background:rgba(255,255,255,.2)!important;color:#fff!important;font-size:18px;line-height:1;cursor:pointer}" +
    ".tzp-b{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px 20px 22px;display:grid;gap:14px;align-content:start}.tzp-b>*{min-width:0}@media (max-width:560px){.tzp-b{padding:6px 15px 18px}.tzp-h{padding-left:15px}}";
  (document.head || document.documentElement).appendChild(css);

  /* ---------- scrolling ---------- */
  var scrT = 0;
  addEventListener("scroll", function () {
    if (scrT) clearTimeout(scrT); else document.documentElement.classList.add("tz-scr");
    scrT = setTimeout(function () { scrT = 0; document.documentElement.classList.remove("tz-scr"); }, 160);
  }, { capture: true, passive: true });

  /* ---------- touch ---------- */
  function touchable(t) {
    var el = t && t.closest && t.closest(TAP); if (!el || el.disabled || el.closest(".tz-lb")) return null;
    if (el.classList.contains("tz-pin")) return el.querySelector("i"); /* the pin itself is moved by the map */
    var r = el.getBoundingClientRect(); return r.height > innerHeight * 0.5 ? null : el;
  }
  function depth(el) { var w = el.offsetWidth || 40; return w > 420 ? 0.985 : w > 180 ? 0.96 : 0.88; }
  function spring(el, k) { el.animate({ scale: [k, 1 + (1 - k) * 0.6, 1 - (1 - k) * 0.15, 1] }, { duration: 360, easing: "ease-out" }); }
  function up(back) {
    if (!down) return; var d = down; down = null; d.a.cancel();
    if (back) spring(d.el, d.k);
  }
  document.addEventListener("pointerdown", function (e) {
    last = { x: e.clientX, y: e.clientY, t: Date.now() }; up(false);
    if (e.pointerType !== "mouse" || e.button || calm()) return; var el = touchable(e.target); if (!el) return; /* a finger may be scrolling: it waits for the tap */
    var k = depth(el);
    down = { el: el, k: k, a: el.animate({ scale: [1, k] }, { duration: 90, easing: "ease-out", fill: "forwards" }) };
  }, true);
  document.addEventListener("pointerup", function () { up(true); }, true);
  document.addEventListener("pointercancel", function () { up(false); }, true);
  document.addEventListener("click", function (e) {
    if (!e.clientX && !e.clientY || calm()) return; var el = touchable(e.target); if (!el) return;
    if (e.pointerType && e.pointerType !== "mouse") spring(el, depth(el));
    var r = document.createElement("div"); r.className = "tzp-r"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px"; r.innerHTML = '<i class="o"></i>';
    document.body.appendChild(r);
    r.firstChild.animate({ transform: ["scale(.2)", "scale(1.25)"], opacity: [0.9, 0] }, { duration: 420, easing: "ease-out", fill: "forwards" });
    if (el.closest(MAIN)) for (var i = 0; i < 6; i++) {
      var d = document.createElement("i"), a = i * Math.PI / 3 + 0.4; d.className = "d"; d.style.background = ["#F97A16", "#2F6BFF", "#1FB866"][i % 3]; r.appendChild(d);
      d.animate({ transform: ["translate(0,0) scale(1)", "translate(" + Math.cos(a) * 36 + "px," + Math.sin(a) * 36 + "px) scale(.2)"], opacity: [1, 0] }, { duration: 460, easing: "cubic-bezier(.1,.7,.3,1)", fill: "forwards" });
    }
    setTimeout(function () { r.remove(); }, 480);
  }, true);

  /* ---------- popups grow out of the touched place ---------- */
  function from(card) {
    var r = card.getBoundingClientRect(), near = Date.now() - last.t < 1500;
    card.style.transformOrigin = near ? (last.x - r.left) + "px " + (last.y - r.top) + "px" : "50% 60%";
  }
  function grow(ov, card) {
    if (calm() || !card) return; from(card);
    if (/(^| )swap( |$)/.test(ov.className)) return; /* one box after another: it is simply there */
    ov.animate({ opacity: [0, 1] }, { duration: 120 });
    card.animate({ transform: ["scale(.97)", "none"], opacity: [0, 1] }, { duration: 150, easing: EASE });
  }
  function watch() {
    new MutationObserver(function (l) { l.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && /(^| )(overlay|pw-ov)( |$)/.test(n.className)) grow(n, n.firstElementChild); }); }); }).observe(document.body, { childList: true });
  }
  if (document.body) watch(); else document.addEventListener("DOMContentLoaded", watch);

  /* ---------- Tanza's details popup ---------- */
  var cur = null;
  function close(now) {
    if (!cur) return false; var c = cur; cur = null; document.documentElement.style.overflow = c.of;
    c.ov.style.pointerEvents = "none"; if (c.back && c.back.isConnected) try { c.back.focus({ preventScroll: true }); } catch (e) {}
    if (now === true || calm()) c.ov.remove();
    else { c.ov.animate({ opacity: [1, 0] }, { duration: 120, fill: "forwards" }); c.card.animate({ transform: ["none", "scale(.98)"] }, { duration: 120, easing: "ease-in", fill: "forwards" }).onfinish = function () { c.ov.remove(); }; }
    if (c.done) c.done(); return true;
  }
  window.TzPop = {
    /* o.head, o.body: HTML that is already escaped; o.label: its name for screen readers; o.done: called when it closes */
    open: function (o) {
      close(true); var ov = document.createElement("div"); ov.className = "tzp-ov";
      ov.innerHTML = '<div class="tzp" role="dialog" aria-modal="true" tabindex="-1"><div class="tzp-h">' + o.head + '</div><button type="button" class="tzp-x" aria-label="Close">✕</button><div class="tzp-b">' + o.body + '</div></div>';
      var card = ov.firstChild; if (o.label) card.setAttribute("aria-label", o.label);
      cur = { ov: ov, card: card, done: o.done, back: document.activeElement, of: document.documentElement.style.overflow }; document.documentElement.style.overflow = "hidden";
      document.body.appendChild(ov); grow(ov, card); card.focus({ preventScroll: true });
      ov.addEventListener("click", function (e) { if (e.target === ov || e.target.closest(".tzp-x")) close(); });
      return card;
    },
    close: close,
    card: function () { return cur && cur.card; }
  };
  document.addEventListener("keydown", function (e) {
    if (!cur || document.querySelector(".tz-lb,.pw-ov")) return;
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    if (e.key !== "Tab") return; /* the keyboard stays inside the popup */
    var f = Array.prototype.filter.call(cur.card.querySelectorAll("button,a[href],input,select,textarea,summary"), function (x) { return !x.disabled && x.offsetParent; }); if (!f.length) return;
    var a = document.activeElement, i = f.indexOf(a); if (e.shiftKey ? i <= 0 : i === f.length - 1 || i < 0) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  }, true);
})();

/* Tanza: words that fit their box, shared by the shop, buyer and admin apps.
   1. The example words inside typing boxes.
   They are kept short and always fit their box: "e.g." is dropped, a list shows as many examples as there is room for (three at most),
   and if one example is still too long its letters get a little smaller. It follows the box when the box or the screen changes size.
   Only the grey example is touched, never what a person typed.
   2. Page titles, the business name and the menu words: instead of being cut with dots they get smaller, then use two lines. */
(function () {
  if (window.TzFit) return;
  var EG = /^\s*(?:e\.\s?g\.|p\.\s?ej\.|p\.\s?ex\.|z\.\s?B\.|ex\.|ej\.|mfano|mf\.|urugero|urug\.|مثال|مثلًا|مثل|जैसे|例如|比如)\s*[:：]?\s*/i;
  var MID = /[,،，]\s*(?:e\.\s?g\.|p\.\s?ej\.|p\.\s?ex\.|z\.\s?B\.|ex\.|ej\.|mfano|mf\.|urugero|urug\.|مثال|مثلًا|مثل|जैसे|例如)\s*[:：]?\s*/i;
  var MIN = 11, SEL = "input[placeholder],textarea[placeholder]", cv = null, busy = false, seen = window.WeakMap ? new WeakMap() : null;
  var css = document.createElement("style");
  css.textContent = "input::placeholder,textarea::placeholder{font-size:var(--tz-ph,inherit)}input:placeholder-shown{text-overflow:ellipsis}";
  (document.head || document.documentElement).appendChild(css);
  function short(t) {
    t = String(t || ""); var m = MID.exec(t);
    if (m) return t.slice(0, m.index).trim(); /* "0 = no tax, e.g. 18" */
    return t.replace(EG, "").trim();
  }
  /* "carton, crate, box" is three examples; the comma in 2,000 is not a break */
  function parts(t) { return t.split(/,\s+|،\s*|，\s*|、\s*/); }
  function sep(t) { var m = /,\s+|،\s*|，\s*|、\s*/.exec(t); return m ? m[0] : ", "; }
  function width(t, f, size) { cv = cv || document.createElement("canvas").getContext("2d"); cv.font = f.fontStyle + " " + f.fontWeight + " " + size + "px " + f.fontFamily; return cv.measureText(t).width; }
  function fit(el) {
    var now = el.getAttribute("placeholder"), s = seen.get(el);
    if (!s || s.out !== now) seen.set(el, s = { src: now, out: now, w: -1 });
    var w = el.offsetWidth; if (!w || s.w === w) return;
    var f = getComputedStyle(el), size = parseFloat(f.fontSize) || 16, room = w - (parseFloat(f.paddingLeft) || 0) - (parseFloat(f.paddingRight) || 0) - (parseFloat(f.borderLeftWidth) || 0) - (parseFloat(f.borderRightWidth) || 0) - 1, out = short(s.src), px = size;
    if (el.nodeName === "INPUT") {
      var p = parts(out), j = sep(out), n = Math.min(3, p.length);
      if (p.length > 1) { while (n > 1 && width(p.slice(0, n).join(j), f, size) > room) n--; out = p.slice(0, n).join(j); }
      var full = width(out, f, size); if (full > room) px = Math.max(MIN, Math.floor(size * room / full * 2) / 2);
    }
    if (out !== now) el.setAttribute("placeholder", out);
    if (px < size) el.style.setProperty("--tz-ph", px + "px"); else el.style.removeProperty("--tz-ph");
    s.out = out; s.w = w;
  }
  var TEXT = ".nl-tt h1,.nl-shop b,.nav a>span:not(.badge)";
  var STY = ["fontSize", "whiteSpace", "display", "webkitLineClamp", "webkitBoxOrient", "lineHeight", "overflowWrap", "hyphens"];
  /* first every change, then every measure, so the page is laid out once and not once for each word */
  function fitAll() {
    var L = Array.prototype.map.call(document.querySelectorAll(TEXT), function (el) { return [el, el.parentElement ? el.parentElement.clientWidth : 0]; }).filter(function (x) { x[2] = x[1] + "|" + x[0].textContent; return x[1] && seen.get(x[0]) !== x[2]; });
    L.forEach(function (x) { seen.set(x[0], x[2]); var st = x[0].style; if (st.length) STY.forEach(function (k) { st[k] = ""; }); });
    L.map(function (x) { return [x[0], x[0].clientWidth, x[0].scrollWidth]; }).forEach(function (x) { if (x[1] && x[2] > x[1]) fitText(x[0], x[1], x[2]); });
  }
  function fitText(el, room, full) {
    var st = el.style;
    var size = parseFloat(getComputedStyle(el).fontSize) || 16, low = Math.min(size, Math.max(MIN, size * 0.72));
    st.fontSize = Math.max(low, Math.floor(size * room / full * 2) / 2 - 0.5) + "px";
    if (el.scrollWidth > el.clientWidth) { st.fontSize = Math.max(MIN, low - 1.5) + "px"; st.whiteSpace = "normal"; st.display = "-webkit-box"; st.webkitLineClamp = 2; st.webkitBoxOrient = "vertical"; st.lineHeight = 1.15; st.overflowWrap = "normal"; st.hyphens = "none";
      /* the longest word fits on one line: letters get a little smaller before a word is ever cut */
      for (var px = parseFloat(st.fontSize); el.scrollWidth > el.clientWidth && px > 10; ) { px -= 0.5; st.fontSize = px + "px"; }
      if (el.scrollWidth > el.clientWidth) { st.overflowWrap = "anywhere"; st.hyphens = "auto"; } }
  }
  var ro = window.ResizeObserver ? new ResizeObserver(function (l) { l.forEach(function (x) { if (x.target.isConnected) fit(x.target); else ro.unobserve(x.target); }); }) : null;
  function run() { busy = false; document.querySelectorAll(SEL).forEach(function (el) { fit(el); if (ro) ro.observe(el); }); fitAll(); }
  function soon() { if (busy) return; busy = true; requestAnimationFrame(run); }
  if (!seen) return;
  window.TzFit = { short: short, run: run };
  function start() {
    run(); addEventListener("resize", soon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { document.querySelectorAll(SEL).forEach(function (el) { var s = seen.get(el); if (s) s.w = -1; }); document.querySelectorAll(TEXT).forEach(function (el) { seen.delete(el); }); soon(); });
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["placeholder"] });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();

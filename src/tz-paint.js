/* Tanza: drawing without a flash. Shared by the shop, worker, buyer and admin apps.
   TzPaint.into(box, html, o) puts html in the box and keeps a clean copy of it. The next drawing is compared with that copy and only the
   parts that are different are changed: pictures do not blink, an open part stays open, the page does not jump and a moving finger keeps
   scrolling. If the screen does not look as expected, that part is simply drawn again.
   Parts that other code added after the last drawing (a letter for a missing photo, a "See more" button) never pile up: a changed part that
   holds one is drawn again, and in the page itself they are taken out. The code that adds them adds them again, once.
   o.keep   compare with the last drawing (without it everything is drawn again)
   o.fresh  the name of an element that is always drawn again, for example "MAIN"
   o.reset  a box somebody typed in goes back to what the html says */
(function () {
  if (window.TzPaint) return;
  var fresh = "", WHOLE = /^(INPUT|TEXTAREA|SELECT|SVG|IMG|VIDEO|AUDIO|CANVAS|IFRAME)$/i, FIELD = "input,textarea,select";
  function pair(raw, live) { raw.__l = live; for (var a = raw.firstChild, b = live.firstChild; a && b; a = a.nextSibling, b = b.nextSibling) pair(a, b); }
  function make(raw) { var c = document.importNode(raw, true); pair(raw, c); return c; }
  function dirty(e) {
    if (e.type === "checkbox" || e.type === "radio") return e.checked !== e.defaultChecked;
    if (e.nodeName === "SELECT") return Array.prototype.some.call(e.options, function (x) { return x.selected !== x.defaultSelected; }) && !(e.selectedIndex === 0 && !e.querySelector("option[selected]"));
    return e.value !== e.defaultValue;
  }
  function same(a, b) { return !a.__d && !(fresh && a.nodeType === 1 && (a.nodeName === fresh || a.querySelector(fresh))) && a.isEqualNode(b); }
  /* takes out what the last drawing did not put there */
  function clean(o, live) {
    var mine = new Set(Array.prototype.map.call(o.childNodes, function (x) { return x.__l; }));
    Array.prototype.slice.call(live.childNodes).forEach(function (x) { if (!mine.has(x)) x.remove(); });
  }
  function swap(o, n) { o.__l.replaceWith(make(n)); }
  function patch(o, n) {
    var live = o.__l, names = {}, i, v;
    if (o.nodeType !== 1 || o.nodeName !== n.nodeName || WHOLE.test(o.nodeName) || o.nodeName === fresh) return swap(o, n);
    if (live.childNodes.length !== o.childNodes.length) { if (o.querySelector("main") || o.nodeName === "MAIN") clean(o, live); else return swap(o, n); }
    for (i = 0; i < o.attributes.length; i++) names[o.attributes[i].name] = 1;
    for (i = 0; i < n.attributes.length; i++) names[n.attributes[i].name] = 1;
    var ch = Object.keys(names).filter(function (x) { return o.getAttribute(x) !== n.getAttribute(x); });
    for (i = 0; i < ch.length; i++) if (live.getAttribute(ch[i]) !== o.getAttribute(ch[i])) return swap(o, n);
    if (!kids(o, n, live)) return swap(o, n);
    for (i = 0; i < ch.length; i++) { v = n.getAttribute(ch[i]); if (v == null) live.removeAttribute(ch[i]); else live.setAttribute(ch[i], v); }
    /* a card that was short enough before is measured again */
    if (live.classList.contains("see-ok") && !(live.nextElementSibling && live.nextElementSibling.classList.contains("see-more"))) live.classList.remove("see-ok");
    n.__l = live;
  }
  function kind(x) { return x.nodeType !== 1 ? "#" + x.nodeType : x.nodeName + "|" + x.id + "|" + (x.getAttribute("data-id") || x.getAttribute("data-rid") || "") + "|" + (x.getAttribute("class") || "").split(" ")[0]; }
  /* is this very part still coming further on? Then the new ones before it are put in, instead of changing it */
  function later(b, i, e, x) { for (; i < e; i++) if (same(x, b[i])) return true; return false; }
  /* false: the screen was changed by something else, so this part cannot be compared */
  function kids(o, n, live) {
    var a = Array.prototype.slice.call(o.childNodes), b = Array.prototype.slice.call(n.childNodes), i, s = 0, ea = a.length, eb = b.length;
    for (i = 0; i < ea; i++) if (!a[i].__l || a[i].__l.parentNode !== live) return false;
    while (s < ea && s < eb && same(a[s], b[s])) { n.replaceChild(a[s], b[s]); s++; }
    while (ea > s && eb > s && same(a[ea - 1], b[eb - 1])) { ea--; eb--; n.replaceChild(a[ea], b[eb]); }
    if (ea === eb) { for (i = s; i < ea; i++) if (same(a[i], b[i])) n.replaceChild(a[i], b[i]); else patch(a[i], b[i]); return true; }
    /* some parts came or went: the ones of the same kind that are still there are compared, the others are put in or taken out */
    var last = s ? a[s - 1].__l : null, j = s, k, el;
    for (i = s; i < eb; i++) {
      for (k = j; k < ea && kind(a[k]) !== kind(b[i]); k++);
      if (k < ea && !(!same(a[k], b[i]) && later(b, i + 1, eb, a[k]))) {
        while (j < k) a[j++].__l.remove();
        var o1 = a[j++], n1 = b[i]; if (same(o1, n1)) { n.replaceChild(o1, n1); el = o1.__l; } else { patch(o1, n1); el = n1.__l; }
      } else { el = make(b[i]); if (last) last.after(el); else live.insertBefore(el, live.firstChild); }
      last = el;
    }
    while (j < ea) a[j++].__l.remove();
    return true;
  }
  window.TzPaint = {
    into: function (el, html, o) {
      o = o || {}; var t = document.createElement("template"), was = el.__raw, ok = false; t.innerHTML = html; var raw = t.content;
      if (o.keep && was && was.firstChild) try {
        if (o.reset) Array.prototype.forEach.call(was.querySelectorAll(FIELD), function (x) { if (x.__l && dirty(x.__l)) for (var p = x; p; p = p.parentNode) p.__d = 1; });
        fresh = o.fresh || ""; clean(was, el); ok = kids(was, raw, el);
      } catch (e) { ok = false; }
      fresh = "";
      if (!ok) { var c = make(raw); el.textContent = ""; el.appendChild(c); }
      el.__raw = raw; return ok;
    }
  };
})();

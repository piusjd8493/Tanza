/* The app opens in the look this person chose, from the very first picture on the screen.
   ShopPro.html writes the look down each time it changes (saveLook); this puts it back on the page before anything is drawn.
   The build puts this file, tz-boxes.js and tz-themes.js inside index.html itself, so there is nothing to wait for. */
(function () {
  "use strict";
  var L = null, r = document.documentElement;
  try { L = JSON.parse(localStorage.getItem("tz-look") || "null"); } catch (e) {}
  if (!L || L.v !== 1) return;
  try {
    /* "Same as my device": the phone may have changed between light and dark while Tanza was closed */
    var dark = !!L.dark;
    if (L.sys && window.matchMedia) {
      var now = matchMedia("(prefers-color-scheme: dark)").matches;
      if (now !== dark) { dark = now; (L.sys[now ? 1 : 0] || []).forEach(function (x, i) { L.st[["--accent", "--accent-soft", "--accent-ink"][i]] = x; }); ["--muted", "--good", "--warn", "--bad"].forEach(function (n) { delete L.st[n]; }); }
    }
    r.className = (L.c || []).concat("forced", dark ? "app-dark" : "app-light").join(" ");
    Object.keys(L.a || {}).forEach(function (k) { r.setAttribute(k, L.a[k]); });
    Object.keys(L.st || {}).forEach(function (k) { r.style.setProperty(k, L.st[k]); });
    if (L.bgu) r.style.setProperty("--bgx", 'url("' + L.bgu + '") center/cover no-repeat');
    if (r.classList.contains("pc-glass") && window.tanzaPC && tanzaPC.glass) tanzaPC.glass(true);
  } catch (e) {}
  /* the part that needs the page's body: the background and the moving picture */
  L.body = function () { try { (L.b || []).forEach(function (c) { document.body.classList.add(c); }); if (window.TZThemes) TZThemes.apply(L.t || "", L.still); } catch (e) {} };
  window.__tzLook = L;
})();

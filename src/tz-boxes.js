/* Themes for the four boxes on Home (Settings > Appearance > Boxes and buttons).
   Each theme is a full design: its own drawing, colours, icon shape and edge.
   Drawings are 200 high and stick to the top right corner (x = 400). A wide box shows more of the left side and a
   tall box more of the bottom, so ground and sea are drawn far past both edges. Bright parts (sun, snow, moon, sails)
   stay above y = 105, so they never sit behind the words. */
(function () {
  function n(x) { return Math.round(x * 10) / 10; }
  function rep(c, f) { var s = ""; for (var i = 0; i < c; i++) s += f(i); return s; }
  function W(a) { return 'fill="#fff" fill-opacity="' + a + '"'; }
  function K(a) { return 'fill="#000" fill-opacity="' + a + '"'; }
  /* fades a pattern out towards the words */
  var FADE = '<linearGradient id="f"><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="m"><rect width="400" height="500" fill="url(#f)"/></mask>';

  function sun(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r * 3 + '" fill="#FFD27A" fill-opacity=".1"/><circle cx="' + x + '" cy="' + y + '" r="' + r * 1.9 + '" fill="#FFD27A" fill-opacity=".16"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#FFD27A"/>'; }
  function acacia(x, y, k, a) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" ' + K(a) + '><path d="M-4 0C-2-26-3-42-22-62l5-3C-6-54-1-46 1-38 5-50 14-58 26-66l4 4C14-50 7-32 7 0z"/><path d="M-62-60c4-12 20-14 28-13 6-10 26-13 38-9 12-6 32-3 38 5 14-1 24 6 26 15-40 7-92 8-130 2z"/></g>';
  }
  function star(x, y, r, a) { var q = n(r * .2); return '<path transform="translate(' + x + ' ' + y + ')" d="M0-' + r + 'Q' + q + '-' + q + ' ' + r + ' 0Q' + q + ' ' + q + ' 0 ' + r + 'Q-' + q + ' ' + q + '-' + r + ' 0Q-' + q + '-' + q + ' 0-' + r + 'z" ' + W(a) + '/>'; }
  function cloud(x, y, k, fill) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M22 60a22 22 0 0 1-2-44A32 32 0 0 1 80 10a26 26 0 0 1 32 24 14 14 0 0 1-4 26z" ' + fill + '/>'; }
  /* a palm branch: small leaves along a bent stem */
  function palm(x, y, rot, k, a) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + k + ')"><path d="M0 0Q80-26 176 6" fill="none" stroke="#fff" stroke-opacity="' + a + '" stroke-width="2.5"/>' +
      rep(13, function (i) { var t = .12 + i * .068, px = n(2 * t * (1 - t) * 80 + t * t * 176), py = n(-52 * t * (1 - t) + 6 * t * t), L = n(64 * Math.sin(Math.PI * (.24 + t * .7)) + 8), d = "M0 0Q" + n(L * .45) + "-9 " + L + " 0Q" + n(L * .45) + " 5 0 0z";
        return '<g transform="translate(' + px + ' ' + py + ')" ' + W(a) + '><path transform="rotate(' + n(-68 + t * 48) + ')" d="' + d + '"/><path transform="rotate(' + n(72 - t * 44) + ')" d="' + d + '"/></g>'; }) + '</g>';
  }
  function flower(x, y, r, rot, a) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + n(r / 50 * 10) / 10 + ')">' +
      rep(5, function (i) { return '<g transform="rotate(' + i * 72 + ')"><path d="M0 0C-30-14-30-50-10-52-5-53-3-49 0-47 3-49 5-53 10-52 30-50 30-14 0 0z" ' + W(a) + '/><path d="M0-10V-32" stroke="#000" stroke-opacity=".16" stroke-width="2" stroke-linecap="round"/></g>'; }) +
      '<circle r="9" fill="#FFD27A" fill-opacity="' + Math.min(1, a * 2.6) + '"/></g>';
  }
  function sea(x, y, h, a) { return '<path d="M' + (x - 1360) + ' ' + y + 'q34-' + h + ' 68 0' + rep(26, function () { return "t68 0"; }) + 'V500H' + (x - 1360) + 'z" ' + a + '/>'; }
  function glow(id, c, a) { return '<radialGradient id="' + id + '"><stop stop-color="' + c + '" stop-opacity="' + a + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }

  var ART = {
    kili: sun(222, 62, 15) +
      '<g transform="translate(6 -9)"><path d="M-350 531 214 100q28-24 44-26l16 3 14-4 20 3q14 4 30 18l92 66v365z" ' + W(.15) + '/>' +
      '<path d="M226 92q18-16 32-18l16 3 14-4 20 3q12 4 26 14l-13 5-12-6-12 13-13-12-14 14-12-13-13 9-6-9z" ' + W(.95) + '/></g>' +
      '<path d="M0 200q90-46 190-30t210-22v352H-700z" ' + K(.18) + '/><path d="M120 200q130-34 280-22v322H-700z" ' + K(.22) + '/>' + acacia(352, 184, .5, .5) + acacia(300, 190, .3, .45),
    savanna: sun(262, 64, 20) +
      '<path d="M-1200 500v-314q700 6 1200-14 110-22 220-10t180-12v350z" ' + K(.14) + '/>' + acacia(338, 184, 1.12, .5) + acacia(214, 176, .42, .34) +
      '<path d="M90 200q150-30 310-20v320H-700z" ' + K(.4) + '/>' +
      '<path d="M200 40q6-7 11 0 5-7 11 0M190 60q5-6 9 0 4-6 9 0" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>',
    sea: '<circle cx="214" cy="52" r="12" fill="#FFE3A3"/><circle cx="214" cy="52" r="24" fill="#FFE3A3" fill-opacity=".16"/>' +
      '<g transform="translate(48 8) scale(.78)"><path d="M318 26q46 34 48 80-34 4-84-4 30-30 36-76z" ' + W(.94) + '/><path d="M310 40q-14 40-40 60 14 4 26 4 14-28 14-64z" ' + W(.55) + '/>' +
      '<path d="M314 24v92" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M256 116q60 12 126-4-8 34-34 38h-62q-22-8-30-34z" ' + K(.5) + '/></g>' +
      '' + sea(0, 156, 16, W(.13)) + sea(-30, 170, 15, K(.16)) + sea(0, 186, 13, K(.16)),
    kitenge: '<defs>' + FADE + '<pattern id="p" width="56" height="56" patternUnits="userSpaceOnUse" x="8" y="4"><path d="M28 0 56 28 28 56 0 28z" ' + W(.16) + '/><path d="M28 9 47 28 28 47 9 28z" ' + K(.2) + '/><path d="M28 17 39 28 28 39 17 28z" fill="#FFC857" fill-opacity=".62"/><circle cx="28" cy="28" r="3.5" ' + K(.45) + '/><path d="M0 0h10L0 10zM56 0v10L46 0zM0 56V46l10 10zM56 56H46l10-10z" ' + W(.42) + '/></pattern></defs><rect width="400" height="500" fill="url(#p)" mask="url(#m)"/>',
    leaves: palm(420, 214, 205, 1.28, .12) + palm(408, 226, 238, 1.12, .15) + palm(424, 190, 176, 1.05, .12) + palm(400, 232, 268, .9, .12),
    flowers: flower(366, 166, 76, 12, .17) + flower(270, 182, 40, 40, .14) + flower(284, 64, 30, 0, .34) + flower(214, 206, 26, 20, .12),
    night: '<path d="M306 34a31 31 0 1 0 22 50 27 27 0 0 1-22-50z" fill="#FFE9B0"/>' +
      star(232, 44, 9, .95) + star(196, 84, 6, .7) + star(258, 92, 6, .85) + star(340, 104, 7, .8) + star(212, 108, 5, .55) +
      rep(16, function (i) { return '<circle cx="' + (118 + i * 71 % 276) + '" cy="' + (16 + i * 47 % 150) + '" r="' + (1 + i % 3 * .5) + '" ' + W(.3 + i % 4 * .12) + '/>'; }) +
      cloud(292, 146, 1.2, W(.14)) + cloud(206, 168, .95, W(.12)) + cloud(150, 186, .6, W(.1)),
    glow: '<defs>' + glow("a", "#FF7AC6", .62) + glow("b", "#4FD8FF", .55) + glow("c", "#B7A1FF", .6) + '</defs><ellipse cx="390" cy="200" rx="190" ry="130" fill="url(#a)"/><ellipse cx="380" cy="20" rx="170" ry="110" fill="url(#b)"/><ellipse cx="190" cy="210" rx="180" ry="90" fill="url(#c)"/>' +
      '<path d="M130 200C190 90 300 160 400 40" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/><path d="M160 200C220 110 310 176 400 70" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.5"/><path d="M190 200C250 130 320 190 400 100" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.5"/>',
    cute: cloud(224, 28, .98, 'fill="#fff"') + '<g fill="#3A3350"><circle cx="268" cy="62" r="3.4"/><circle cx="290" cy="62" r="3.4"/></g><path d="M274 66q5 6 10 0" fill="none" stroke="#3A3350" stroke-width="2.6" stroke-linecap="round"/><circle cx="260" cy="69" r="4.6" fill="#FF8FB1" fill-opacity=".8"/><circle cx="298" cy="69" r="4.6" fill="#FF8FB1" fill-opacity=".8"/>' +
      '<path d="M206 48c-7-6-11-9-11-14a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 5-4 8-11 14z" fill="#FF8FB1" fill-opacity=".85"/>' + cloud(296, 130, 1.3, W(.42)) + cloud(196, 160, 1, W(.34)) + cloud(110, 178, .7, W(.28)) + star(352, 104, 7, .9) + star(338, 122, 4, .8),
    gold: '<defs>' + FADE + '<pattern id="p" width="72" height="36" patternUnits="userSpaceOnUse"><g fill="none" stroke="#E9C46A" stroke-width="1.4">' +
      rep(4, function (i) { var r = 9 + i * 9; return '<path d="M' + (36 - r) + ' 36a' + r + ' ' + r + ' 0 0 1 ' + 2 * r + ' 0"/>'; }) + '</g></pattern></defs><g mask="url(#m)" opacity=".62"><rect width="400" height="520" y="-16" fill="url(#p)"/></g>'
  };
  function url(k) { return "url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="100 0 300 200" preserveAspectRatio="xMaxYMin meet">' + ART[k] + "</svg>").replace(/'/g, "%27") + "')"; }

  /* [id, name, colours of the four boxes: first and second of each] */
  var LIST = [
    ["", "Circles", ["#2563FF", "#0B36BD", "#12803F", "#07552A", "#7F3FEE", "#4A1A9E", "#BC5A08", "#853A05"]],
    ["kili", "Kilimanjaro", ["#3557B7", "#152A6B", "#1F7A6E", "#0B453F", "#7A4BB0", "#3E2170", "#B4533A", "#6E2622"]],
    ["savanna", "Savanna", ["#C2410C", "#7A1F0A", "#A15C07", "#5F3306", "#B0305A", "#64163A", "#7C5A12", "#47330A"]],
    ["sea", "Zanzibar", ["#0A7EA4", "#064663", "#0B8074", "#054840", "#2E62C9", "#143479", "#C0533B", "#7A2A22"]],
    ["kitenge", "Kitenge", ["#1D4FA8", "#0E2A63", "#9A3412", "#5E1B08", "#0F766E", "#07423E", "#86198F", "#4C0D55"]],
    ["leaves", "Palm leaves", ["#15803D", "#0A4823", "#0F766E", "#074540", "#4D7C0F", "#2B4807", "#166470", "#0A3841"]],
    ["flowers", "Flowers", ["#C02672", "#7D1450", "#8B3FC7", "#4F1F7D", "#C8374A", "#7E1A2E", "#4C5FD0", "#28347F"]],
    ["night", "Starry night", ["#27348B", "#0E1440", "#3B2A7E", "#170F3D", "#14506E", "#071F33", "#5B2A6E", "#260F35"]],
    ["glow", "Soft glow", ["#3730A3", "#1E1B6B", "#1D4E89", "#102C5C", "#6D28A8", "#3B1269", "#9D2463", "#4E1145"]],
    ["cute", "Happy clouds", ["#5B8DEF", "#2F56A8", "#3FAE7A", "#1D6B47", "#A07BEA", "#5B3DA0", "#F0915A", "#9A4A1C"]],
    ["clean", "Clean white", ["#2563EB", "#1D4ED8", "#15803D", "#166534", "#7C3AED", "#6D28D9", "#C2570C", "#9A3412"]],
    ["gold", "Black and gold", ["#23262E", "#0B0C10", "#23262E", "#0B0C10", "#23262E", "#0B0C10", "#23262E", "#0B0C10"]],
    /* simple ones without a drawing. An app theme gives them its own colours (--tb0 to --tb7) */
    ["plain", "Plain", ["#2456C8", "#1B4096", "#1B7A4B", "#125736", "#6B45B8", "#4C2E8A", "#A9551E", "#7C3B10"]],
    ["soft", "Soft colours", ["#6F9BF5", "#1F4FB5", "#5CC08F", "#12633A", "#AE8CF0", "#5B34A8", "#F2A46B", "#8A4412"]],
    ["line", "Thin lines", ["#2456C8", "#1B4096", "#1B7A4B", "#125736", "#6B45B8", "#4C2E8A", "#A9551E", "#7C3B10"]]
  ], SIMPLE = {plain: 1, soft: 1, line: 1};

  /* the same rules draw the boxes in the app: Home, Stock, Money and More (html.bxt-x), and the small pictures in Settings (.bxt-x.bxt-pv) */
  function both(k, end) { return "html.bxt-" + k + " .nl :is(.nl-card,.nl-hero)" + end + ",.bxt-" + k + ".bxt-pv .bxt-b" + end; }
  function icon(k) { return "html.bxt-" + k + " .nl .nl-card .nl-ci svg:first-child,.bxt-" + k + ".bxt-pv .bxt-b svg:first-child"; }
  function own(k, i, c) { return SIMPLE[k] ? "var(--tb" + i + "," + c[i] + ")" : c[i]; }
  function css() {
    var s = LIST.map(function (x) {
      if (!x[0]) return "";
      var k = x[0], c = x[2], out = "";
      for (var i = 0; i < 4; i++) out += "html.bxt-" + k + " .nl .nl-card.c" + (i + 1) + "" + (i ? "" : ",html.bxt-" + k + " .nl .nl-hero") + "{--g1:var(--bx-c" + (i + 1) + "a," + own(k, i * 2, c) + ");--g2:var(--bx-c" + (i + 1) + "b," + own(k, i * 2 + 1, c) + ")}";
      if (ART[k]) out += both(k, "::after") + "{background:" + url(k) + " right bottom/100% 100% no-repeat}";
      return out;
    }).join("");
    s += "html.bxt .nl :is(.nl-card,.nl-hero){position:relative;overflow:hidden;color:#fff;background:linear-gradient(135deg,var(--g1),var(--g2));box-shadow:0 14px 26px -16px var(--g2)}html.bxt .nl :is(.nl-card,.nl-hero)>*{position:relative;z-index:1}html.bxt .nl .nl-card .nl-ci svg:first-child{background:rgba(255,255,255,.2);color:#fff}html.bxt .nl .nl-card.on{outline:3px solid var(--accent);outline-offset:2px}" +
      "html.bxt .nl :is(.nl-card,.nl-hero)::after{content:\"\";position:absolute}html.bxt .nl :is(.nl-card,.nl-hero)::after,.bxt-pv:not(.bxt-) .bxt-b::after{inset:0;width:auto;height:auto;border-radius:inherit;animation:none}" +
      "html.bxt[dir=rtl] .nl :is(.nl-card,.nl-hero)::after,[dir=rtl] .bxt-pv .bxt-b::after{transform:scaleX(-1)}";
    /* each theme has its own icon shape and edge */
    s += [icon("kitenge") + "{border-radius:8px;background:#FFC857;color:#2A1A05}", icon("night") + "," + icon("leaves") + "," + icon("sea") + "{border-radius:50%}",
      icon("flowers") + "{border-radius:50% 50% 50% 14px}",
      both("glow", "") + "{box-shadow:inset 0 0 0 1px rgba(255,255,255,.22),0 14px 26px -16px var(--g2)}",
      icon("glow") + "{background:rgba(255,255,255,.16);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}",
      both("gold", "") + "{box-shadow:inset 0 0 0 1.5px rgba(233,196,106,.6),0 14px 26px -16px #000}",
      icon("gold") + "{border-radius:50%;background:none;color:#F0CF7C;box-shadow:inset 0 0 0 1.5px #E9C46A}",
      "html.bxt-gold .nl :is(.nl-card,.nl-hero) b,html.bxt-gold .nl .nl-card .nl-ci svg:last-child,.bxt-gold.bxt-pv b{color:#F6DC9A}",
      /* light boxes with dark words */
      both("cute", "") + "{background:linear-gradient(135deg,color-mix(in srgb,var(--g1) 24%,#fff),color-mix(in srgb,var(--g1) 48%,#fff));color:color-mix(in srgb,var(--g2) 42%,#14121F);border-radius:26px;box-shadow:0 12px 22px -16px var(--g2)}",
      icon("cute") + "{border-radius:50%;background:#fff;color:var(--g2)}",
      both("clean", "") + "{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line),0 10px 22px -18px rgba(15,36,102,.5)}",
      both("clean", "::after") + "{background:radial-gradient(circle at 100% 100%,color-mix(in srgb,var(--g1) 13%,transparent) 0 27%,transparent 27.4%),radial-gradient(circle at 100% 100%,color-mix(in srgb,var(--g1) 9%,transparent) 0 44%,transparent 44.4%)}",
      icon("clean") + "{background:var(--g1);color:#fff}",
      "html.bxt-clean .nl .nl-card .nl-ci svg:last-child{color:var(--muted)}",
      /* simple boxes: one calm colour, a light tint, or only a thin line. The words of the last two follow the page, light or dark */
      both("plain", "") + "{background:var(--g1);box-shadow:none;border-radius:20px}", both("plain", "::after") + "{display:none}",
      both("soft", "") + "{background:color-mix(in srgb,var(--g1) 17%,var(--surface));color:var(--ink);box-shadow:none;border-radius:24px}", both("soft", "::after") + "{display:none}",
      icon("soft") + "{border-radius:14px;background:var(--g2);color:var(--surface)}",
      both("line", "") + "{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--g1) 70%,transparent);border-radius:18px}", both("line", "::after") + "{display:none}",
      icon("line") + "{border-radius:50%;background:none;color:var(--g1);box-shadow:inset 0 0 0 1.5px var(--g1)}",
      "html:is(.bxt-soft,.bxt-line) .nl .nl-card .nl-ci svg:last-child{color:var(--muted)}",
      /* the profile panel on More is low and wide, so its arrow can meet the snow or a sail: give it a dark circle */
      "html.bxt:not(.bxt-cute,.bxt-clean,.bxt-soft,.bxt-line) .nl .nl-me>svg{box-sizing:content-box;padding:4px;border-radius:50%;background:rgba(0,0,0,.34)}",
      "html:is(.bxt-cute,.bxt-clean,.bxt-soft,.bxt-line) .nl .nl-card::before{display:none}"].join("");
    /* the picker */
    s += ".bxt-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:12px 10px}" +
      ".bxt-pv{display:block;min-width:0;padding:4px;border:0;border-radius:20px;background:none;color:var(--ink);font:inherit;font-size:14px;text-align:start;cursor:pointer}" +
      ".bxt-pv .bxt-b{position:relative;display:flex;flex-direction:column;justify-content:space-between;aspect-ratio:1.72;padding:11px 12px;border-radius:16px;overflow:hidden;color:#fff;background:linear-gradient(135deg,var(--g1),var(--g2))}" +
      ".bxt-pv .bxt-b::after{content:\"\";position:absolute}.bxt-pv .bxt-b>*{position:relative;z-index:1}.bxt-pv .bxt-b svg{width:30px;height:30px;padding:6px;border-radius:9px;background:rgba(255,255,255,.2)}.bxt-pv .bxt-b b{font-size:19px;font-weight:600;font-variant-numeric:tabular-nums}" +
      ".bxt-.bxt-pv .bxt-b::after{inset-inline-end:-40px;bottom:-50px;width:120px;height:120px;border-radius:50%;background:repeating-radial-gradient(circle,rgba(255,255,255,.13) 0 9px,transparent 9px 19px)}" +
      ".bxt-n{display:flex;align-items:center;gap:6px;padding:8px 4px 2px;min-height:30px}.bxt-n span{flex:1;min-width:0}.bxt-n svg{width:18px;height:18px;flex:none;color:var(--accent)}" +
      ".bxt-pv.on{box-shadow:0 0 0 2.5px var(--accent)}.bxt-pv.on .bxt-n{font-weight:600}.bxt-pv:focus-visible{outline:3px solid var(--accent);outline-offset:3px}" +
      ".bx-t{margin:6px 0 0;font-size:16px;font-weight:600}";
    return s;
  }
  var st = document.createElement("style"); st.id = "tz-boxes"; st.textContent = css(); document.head.appendChild(st);

  function find(id) { return LIST.filter(function (x) { return x[0] === id; })[0] || LIST[0]; }
  window.TZBoxes = {
    list: LIST,
    get: find,
    apply: function (id) {
      var c = document.documentElement.classList; id = find(id)[0];
      LIST.forEach(function (x) { if (x[0]) c.toggle("bxt-" + x[0], x[0] === id); }); c.toggle("bxt", !!id);
    }
  };
})();

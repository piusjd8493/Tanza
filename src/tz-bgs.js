/* Professional backgrounds for Settings › Appearance › Background: soft light, fine lines and quiet texture.
   Each one is drawn from one colour (the app's own, or one the person picks) and lies see-through on the page colour,
   so it suits light and dark and words stay easy to read on it. Nothing is downloaded. */
(function () {
  "use strict";
  var svg = function (w, h, body, defs) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' + (defs ? "<defs>" + defs + "</defs>" : "") + body + "</svg>") + '")'; };
  var n1 = function (x) { return Math.round(x * 10) / 10; };
  /* a colour beside the given one: h turns it, l makes it lighter or darker */
  function near(hex, h, l) {
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, L = (M + m) / 2;
    var S = d ? d / (1 - Math.abs(2 * L - 1)) : 0, H = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    H = (H * 60 + h + 360) % 360; L = Math.max(.05, Math.min(.95, L + (l || 0)));
    var a = S * Math.min(L, 1 - L), f = function (n) { var k = (n + H / 30) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); };
    return "#" + f(0) + f(8) + f(4);
  }
  var mix = function (c, n) { return "color-mix(in srgb," + c + " " + n + "%,transparent)"; };
  var glow = function (c, n, x, y, w, h) { return "radial-gradient(" + w + "% " + h + "% at " + x + "% " + y + "%," + mix(c, n) + "," + mix(c, n * .45) + " 45%,transparent)"; };
  var wash = function (c, n) { return "linear-gradient(160deg," + mix(c, n) + ",transparent 55%," + mix(c, n * .7) + ")"; };
  /* the page colour coming in from a side, so a pattern fades away instead of filling the page */
  var fade = function (dir, a, b) { return "linear-gradient(" + dir + ",var(--bg) " + a + "%,transparent " + b + "%)"; };
  var seed = 1, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  /* rings of a landscape map around a point; every ring is a little different from the last, and they never cross */
  function contour(cx, cy, n, step, c, t) {
    var s = "";
    for (var i = 1; i <= n; i++) {
      var d = "", k = i / n;
      for (var a = 0; a <= 72; a++) { var q = a / 72 * Math.PI * 2, r = step * i * (1 + .17 * Math.sin(2 * q + t + k * .9) + .09 * Math.sin(3 * q - t * 2 + k * 1.3) + .045 * Math.sin(5 * q + t + k)); d += (a ? "L" : "M") + n1(cx + Math.cos(q) * r * 1.25) + " " + n1(cy + Math.sin(q) * r); }
      s += '<path d="' + d + 'Z" stroke-width="' + (i % 4 ? 1.1 : 2.2) + '" opacity="' + n1(1 - k * .6) + '"/>';
    }
    return '<g fill="none" stroke="' + c + '" stroke-linejoin="round">' + s + "</g>";
  }
  function facets(c, c2) {
    var W = 1400, H = 900, nx = 9, ny = 6, p = [], s = "", i, j; seed = 41;
    for (j = 0; j <= ny; j++) { p[j] = []; for (i = 0; i <= nx; i++) p[j][i] = [i === 0 || i === nx ? i / nx * W : n1((i + (rnd() - .5) * .7) / nx * W), j === 0 || j === ny ? j / ny * H : n1((j + (rnd() - .5) * .7) / ny * H)]; }
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      var A = p[j][i], B = p[j][i + 1], C = p[j + 1][i + 1], D = p[j + 1][i], tri = (i + j) % 2 ? [[A, B, D], [B, C, D]] : [[A, B, C], [A, C, D]];
      tri.forEach(function (t) { var o = .03 + rnd() * .2 * (.45 + .55 * Math.abs(i / nx - .5) * 2); s += '<path d="M' + t.map(function (q) { return q.join(" "); }).join("L") + 'Z" fill="' + (rnd() > .5 ? c : c2) + '" fill-opacity="' + o.toFixed(3) + '"/>'; });
    }
    return svg(W, H, '<g stroke="' + c + '" stroke-opacity=".08">' + s + "</g>");
  }
  /* sheets of paper lying on each other, each with a soft shadow at its edge */
  function sheets(c, c2) {
    var s = "", defs = "", i, E = [["M1400 0V900H930C1010 700 760 560 860 330S1010 90 960 0Z", c2], ["M1400 0V900H1080C1140 720 930 590 1010 360S1150 110 1110 0Z", c], ["M1400 0V900H1220C1260 740 1090 610 1160 390S1290 130 1250 0Z", c2], ["M0 900V560C120 540 180 650 300 690S470 800 520 900Z", c], ["M0 900V700C90 690 140 760 220 790S320 850 350 900Z", c2]];
    for (i = 0; i < E.length; i++) s += '<path d="' + E[i][0] + '" fill="' + E[i][1] + '" fill-opacity=".05" stroke="' + E[i][1] + '" stroke-opacity=".05" stroke-width="26"/><path d="' + E[i][0] + '" fill="none" stroke="' + E[i][1] + '" stroke-opacity=".07" stroke-width="11"/><path d="' + E[i][0] + '" fill="' + E[i][1] + '" fill-opacity=".07" stroke="' + E[i][1] + '" stroke-opacity=".28" stroke-width="1.2"/>';
    return svg(1400, 900, s, defs);
  }
  function rings(c, c2) {
    var s = "", i, g = '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + c + '" stop-opacity="0"/><stop offset=".5" stop-color="' + c + '" stop-opacity=".42"/><stop offset="1" stop-color="' + c2 + '" stop-opacity=".1"/></linearGradient>';
    for (i = 0; i < 9; i++) s += '<circle cx="700" cy="100" r="' + (110 + i * 66) + '" fill="none" stroke="url(#g)" stroke-width="' + (i % 3 === 1 ? 22 : i % 3 ? 1.5 : 7) + '" opacity="' + n1(1 - i * .07) + '"/>';
    return svg(800, 800, s, g);
  }
  /* a sheet of dots bending like a wave */
  function dots(c, c2) {
    var B = {}, i, j, s = "";
    for (j = 0; j < 20; j++) for (i = 0; i < 58; i++) {
      var z = j / 19, x = 700 + (i - 28.5) * (17 + z * 15), y = 90 + z * z * 290 + z * 60 + Math.sin(i * .24 + j * .3) * (12 + z * 30) + Math.cos(i * .11 - j * .2) * 16;
      if (x < -5 || x > 1405) continue; var r = Math.round((1.4 + z * 3.4 + Math.sin(i * .24 + j * .3 + 1) * .9) * 2) / 2; (B[r] = B[r] || []).push("M" + Math.round(x) + " " + Math.round(y) + "h0");
    }
    Object.keys(B).forEach(function (r) { s += '<path d="' + B[r].join("") + '" stroke-width="' + r + '"/>'; });
    return svg(1400, 520, '<g fill="none" stroke="url(#g)" stroke-linecap="round">' + s + "</g>", '<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1400" y2="0"><stop stop-color="' + c + '" stop-opacity=".25"/><stop offset=".45" stop-color="' + c + '" stop-opacity=".55"/><stop offset="1" stop-color="' + c2 + '" stop-opacity=".35"/></linearGradient>');
  }
  function hexes(c, c2) {
    var s = "", f = "", r = 46, w = r * Math.sqrt(3), i, j; seed = 97;
    /* 11 across and 12 down join with themselves, so the picture can repeat without a seam */
    var one = function (x, y) { return "M" + n1(x) + " " + n1(y - r) + "l" + n1(w / 2) + " " + r / 2 + "v" + r + "l" + n1(-w / 2) + " " + r / 2 + "l" + n1(-w / 2) + " " + -r / 2 + "v" + -r + "z"; }, W = 11 * w, H = 18 * r;
    for (j = 0; j < 12; j++) for (i = 0; i < 11; i++) {
      var x = i * w + (j % 2 ? w / 2 : 0), y = j * r * 1.5, d = one(x, y) + (i ? "" : one(x + W, y)) + (j ? "" : one(x, y + H)) + (i || j ? "" : one(x + W, y + H));
      s += d; if (rnd() > .74) f += '<path d="' + d + '" fill="' + (rnd() > .5 ? c : c2) + '" fill-opacity="' + (.06 + rnd() * .16).toFixed(2) + '"/>';
    }
    return svg(n1(W), H, f + '<path d="' + s + '" fill="none" stroke="' + c + '" stroke-opacity=".2"/>');
  }
  var grid = function (c) { return svg(160, 160, '<path d="M32 0V160M64 0V160M96 0V160M128 0V160M0 32H160M0 64H160M0 96H160M0 128H160" stroke="' + c + '" stroke-opacity=".14"/><path d="M0 0H160M0 0V160" stroke="' + c + '" stroke-opacity=".3" stroke-width="2"/><path d="M-7 0H7M0-7V7M153 0H167M160-7V7M-7 160H7M0 153V167M153 160H167M160 153V167" stroke="' + c + '" stroke-opacity=".42" stroke-width="3"/>'); };
  /* fine threads, like good cloth */
  function linen(c) {
    var s = "", i; seed = 5;
    for (i = 0; i < 80; i++) { s += '<path d="M' + (i * 3 + 1.5) + ' 0V240" stroke-opacity="' + (.03 + rnd() * .15).toFixed(2) + '"/><path d="M0 ' + (i * 3 + 1.5) + 'H240" stroke-opacity="' + (.03 + rnd() * .15).toFixed(2) + '"/>'; }
    return svg(240, 240, '<g stroke="' + c + '" stroke-width="1.4">' + s + "</g>");
  }
  var beam = function (c, n, a, b, w) { return "linear-gradient(112deg,transparent " + a + "%," + mix(c, n) + " " + (a + .15) + "%," + mix(c, n * .25) + " " + b + "%,transparent " + w + "%)"; };

  /* each gives its layers from the colour c, a colour beside it c2, and s = the small picture in Settings */
  var D = {
    light: ["Soft light", function (c, c2, s, c3) { return glow(c, 34, 8, 4, 62, 70) + "," + glow(c2, 34, 96, 22, 52, 66) + "," + glow(c3, 26, 62, 104, 70, 58) + "," + glow(c, 18, 20, 92, 46, 46); }],
    beams: ["Light beams", function (c, c2) { return beam(c, 20, 8, 27, 28) + "," + beam(c2, 22, 34, 47, 48) + "," + beam(c, 16, 52, 77, 78) + "," + beam(c2, 20, 80, 97, 98) + "," + wash(c, 9); }],
    contour: ["Contour lines", function (c, c2, s) { return svg(1400, 900, '<g opacity=".7">' + contour(1130, 210, 13, 34, c, 1) + contour(180, 800, 10, 33, c2, 2.4) + "</g>") + " center/cover no-repeat," + wash(c, 9); }],
    sheets: ["Paper layers", function (c, c2, s) { return sheets(c, c2) + " center/cover no-repeat," + wash(c, 7); }],
    facets: ["Facets", function (c, c2, s) { return facets(c, c2) + " center/cover no-repeat"; }],
    rings: ["Rings", function (c, c2, s) { return rings(c, c2) + (s ? " right top/auto 170% no-repeat," : " right top/clamp(520px,68vw,1100px) auto no-repeat,") + glow(c, 16, 6, 100, 60, 55); }],
    dotwave: ["Dot wave", function (c, c2, s) { return dots(c, c2) + (s ? " center bottom/170% auto no-repeat," : " center bottom 40px/max(100%,1000px) auto no-repeat,") + wash(c, 10); }],
    hexes: ["Hexagons", function (c, c2, s) { return fade("250deg", 0, 0).replace("var(--bg) 0%,transparent 0%", "transparent 25%,var(--bg) 82%") + "," + hexes(c, c2) + " right top/" + (s ? "130px" : "760px") + " auto," + wash(c, 8); }],
    finegrid: ["Fine grid", function (c, c2, s) { return "radial-gradient(100% 105% at 78% 0%,transparent 25%,var(--bg))," + grid(c) + " center top/" + (s ? "52px" : "160px") + "," + glow(c2, 18, 80, 0, 60, 60); }],
    linen: ["Linen", function (c, c2, s) { return linen(c) + " 0 0/" + (s ? "120px" : "240px") + "," + glow(c, 14, 15, 0, 70, 60) + "," + glow(c2, 12, 90, 100, 70, 60); }]
  };
  var kept = {};
  window.TZBgs = {
    list: Object.keys(D).map(function (k) { return [k, D[k][0]]; }),
    has: function (k) { return D.hasOwnProperty(k); },
    css: function (k, c, small) {
      if (!/^#[0-9a-f]{6}$/i.test(c)) c = "#1D47B8"; var q = k + c + (small ? "-s" : "");
      return kept[q] || (kept[q] = D[k][1](c, near(c, 34, .06), small, near(c, -32, .1)) + ",var(--bg)");
    }
  };
})();

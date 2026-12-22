/* Search everything: the matching part of the search button at the top of the app.
   The app (ShopPro.html, "search everything") gives it a list of things to find; this file decides what fits what was typed.
   Every new word shown on the search page is in TR below, in all the app's languages. */
(function () {
  "use strict";
  /* same order as TZAI.LG: sw, fr, pt, es, ar, zh, hi, de, rw */
  var TR = {
    "Search anything in Tanza": ["Tafuta chochote kwenye Tanza", "Tout chercher dans Tanza", "Procure tudo no Tanza", "Busca todo en Tanza", "ابحث عن أي شيء في Tanza", "在 Tanza 中搜索任何内容", "Tanza में कुछ भी खोजें", "Alles in Tanza suchen", "Shakisha icyo ari cyo cyose muri Tanza"],
    "Pages and features": ["Kurasa na huduma", "Pages et fonctions", "Páginas e funções", "Páginas y funciones", "الصفحات والميزات", "页面和功能", "पेज और सुविधाएँ", "Seiten und Funktionen", "Impapuro n'ibikorwa"],
    "Recent searches": ["Ulizotafuta karibuni", "Recherches récentes", "Pesquisas recentes", "Búsquedas recientes", "عمليات البحث الأخيرة", "最近搜索", "हाल की खोजें", "Letzte Suchen", "Ibyo uherutse gushakisha"],
    "Filter the products on this page": ["Chuja bidhaa kwenye ukurasa huu", "Filtrer les produits de cette page", "Filtrar os produtos desta página", "Filtrar los productos de esta página", "تصفية المنتجات في هذه الصفحة", "筛选此页面的产品", "इस पेज के उत्पाद छाँटें", "Produkte auf dieser Seite filtern", "Yungurura ibicuruzwa biri kuri uru rupapuro"],
    "Show all products again": ["Onyesha bidhaa zote tena", "Afficher à nouveau tous les produits", "Mostrar todos os produtos de novo", "Mostrar otra vez todos los productos", "إظهار كل المنتجات مرة أخرى", "重新显示所有产品", "सभी उत्पाद फिर से दिखाएँ", "Alle Produkte wieder anzeigen", "Ongera werekane ibicuruzwa byose"],
    "Nothing found for {0}": ["Hakuna kilichopatikana kwa {0}", "Rien trouvé pour {0}", "Nada encontrado para {0}", "No se encontró nada para {0}", "لا توجد نتائج لـ {0}", "没有找到 {0}", "{0} के लिए कुछ नहीं मिला", "Nichts gefunden für {0}", "Nta kintu kibonetse kuri {0}"],
    "Try a shorter word, or ask the Assistant.": ["Jaribu neno fupi zaidi, au muulize Msaidizi.", "Essayez un mot plus court ou demandez à l'Assistant.", "Tente uma palavra mais curta ou pergunte ao Assistente.", "Prueba una palabra más corta o pregunta al Asistente.", "جرّب كلمة أقصر أو اسأل المساعد.", "试试更短的词，或询问助手。", "छोटा शब्द आज़माएँ या सहायक से पूछें।", "Versuche ein kürzeres Wort oder frage den Assistenten.", "Gerageza ijambo rigufi, cyangwa ubaze Umufasha."],
    "Ask the Assistant: {0}": ["Muulize Msaidizi: {0}", "Demander à l'Assistant : {0}", "Perguntar ao Assistente: {0}", "Preguntar al Asistente: {0}", "اسأل المساعد: {0}", "询问助手：{0}", "सहायक से पूछें: {0}", "Den Assistenten fragen: {0}", "Baza Umufasha: {0}"]
  };
  if (window.TZAI && window.TZAI.TR) Object.assign(window.TZAI.TR, TR);

  function norm(x) {
    return String(x == null ? "" : x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0652]/g, "").replace(/['’`]/g, "")
      .replace(/(\d)[,\s](?=\d{3}(?!\d))/g, "$1").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  }
  /* words that say nothing about what is wanted: "how do I add a worker" means "add worker" */
  var STOP = " how do does can could i to the a an my in on at and of for is it what where show open jinsi gani kwa ya na ni vipi namna nawezaje ninawezaje nifanyeje naweza je la wa za cha vya kwenye wapi fungua onyesha le la les de des du un une comment el los las como o os um uma ";
  function words(q) {
    var all = norm(q).split(" ").filter(Boolean), w = all.filter(function (x) { return STOP.indexOf(" " + x + " ") < 0; });
    return w.length ? w : all;
  }
  /* letters to change to turn a into b, stopping early once it is more than max */
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      var c = [i], lo = i;
      for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < lo) lo = c[j]; }
      if (lo > max) return max + 1; p = c;
    }
    return p[b.length];
  }
  var CJK = /[\u3040-\u30ff\u3400-\u9fff]/;
  /* how well one typed word fits one entry: its name counts most, then the words that describe it.
     l[0] is the name on the screen; only there may the word also be in the middle of another word */
  function one(w, e, loose) {
    var s = 0, i, l;
    for (i = 0; i < e.l.length; i++) {
      l = " " + e.l[i] + " ";
      if (l.indexOf(" " + w + " ") >= 0) return 10;
      if (l.indexOf(" " + w) >= 0) s = Math.max(s, 8);
      else if (!i && (w.length > 2 || CJK.test(w)) && !/^\d+$/.test(w) && l.indexOf(w) >= 0) s = Math.max(s, 5);
    }
    if (s) return s;
    if (e.k && (w.length > 1 || CJK.test(w))) { l = " " + e.k + " "; if (l.indexOf(" " + w + " ") >= 0) return 4; if (l.indexOf(" " + w) >= 0) return 3; if (CJK.test(w) && l.indexOf(w) >= 0) return 3; }
    if (loose && w.length > 3 && !/\d/.test(w)) {
      var max = w.length > 6 ? 2 : 1;
      for (i = 0; i < e.l.length; i++) if (e.l[i].split(" ").some(function (x) { return x.length > 2 && (dist(w, x, max) <= max || (x.length > w.length && dist(w, x.slice(0, w.length), 1) <= 1)); })) return 2;
    }
    return 0;
  }
  function score(ws, full, e, syn, loose) {
    var t = 0, hit = 0;
    for (var i = 0; i < ws.length; i++) {
      var s = one(ws[i], e, loose), y = syn && syn[ws[i]]; if (s < 10 && y) s = Math.max(s, one(y, e, false) - 1);
      if (s > 0) { hit++; t += s; } else if (!loose) return 0;
    }
    if (!hit || (loose && hit * 2 < ws.length)) return 0;
    t = t / ws.length;
    for (i = 0; i < e.l.length; i++) { if (e.l[i] === full) { t += 6; break; } if (e.l[i].indexOf(full) === 0) { t += 3; break; } }
    return t + (e.w || 0);
  }
  /* list: [{l:[names], k:"more words", g:"group", w:extra}] with l and k already through norm().
     Returns the groups, best first: [{g, l:[entries, best first]}]. Small spelling mistakes are forgiven only when nothing fits exactly. */
  function find(q, list, syn) {
    var ws = words(q), full = norm(q), out = []; if (!ws.length) return [];
    for (var pass = 0; pass < 2 && !out.length; pass++)
      list.forEach(function (e, i) { var s = score(ws, full, e, syn, pass === 1); if (s > 0) out.push({ e: e, s: s, i: i }); });
    out.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    var by = {}, gs = [];
    out.forEach(function (x) { var g = by[x.e.g]; if (!g) gs.push(g = by[x.e.g] = { g: x.e.g, l: [] }); g.l.push(x.e); });
    return gs;
  }
  window.TzFind = { TR: TR, norm: norm, find: find };
})();

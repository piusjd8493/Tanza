/* Tanza smart brain: one place that works out, after every change, how fast each product sells, when it finishes, how many to buy,
   and which prices, counts and stock need the owner. Every page and the Assistant read these same numbers.
   It only advises: it never changes a price, a count or a name. No internet and no paid AI.

   The maths, for each product:
   - speed    = weighted average of what left the stock per 24 hours over the last 42 days. A day loses half its weight every 14 days.
                24-hour periods in which the shelf was empty are left out, because nothing could be sold. One unusually big sale is capped.
   - days left = stock now / speed
   - buy      = speed x days to cover + safety stock - stock now
   - safety   = 1.28 x standard deviation x square root of 3 delivery days (covers about 9 cases in 10), never more than 3 days of sales */
(function () {
  "use strict";
  var DAY = 864e5, WIN = 42, HALF = 14, LEAD = 3, Z = 1.28;
  function n(v) { v = +v; return isFinite(v) ? v : 0; }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function median(l) { if (!l.length) return 0; l = l.slice().sort(function (a, b) { return a - b; }); var m = l.length >> 1; return l.length % 2 ? l[m] : (l[m - 1] + l[m]) / 2; }

  /* what one line of a sale took out of stock, in single units: packs are opened, made items become their ingredients */
  function moves(i, p) {
    if (i.use) return i.use.map(function (u) { return { pid: u.pid, qty: n(u.qty) }; });
    if (i.svc || !i.pid) return [];
    var k = (p && p.kind) || "stock";
    if (k === "service" || k === "rent") return [];
    if (k === "made") return (p.ing || []).map(function (g) { return { pid: g.pid, qty: r3(n(g.qty) * n(i.qty)) }; });
    return [{ pid: i.pid, qty: r3(n(i.qty) * (n(i.pk) > 0 ? n(i.pk) : 1)) }];
  }
  /* a price that is easy to say, always rounded up */
  function nice(v, dec) { var st = v >= 10000 ? 500 : v >= 1000 ? 50 : v >= 100 ? 10 : v >= 20 || !dec ? 1 : 0.05; return Math.round(Math.ceil(v / st - 1e-9) * st * 100) / 100; }

  /* x: how many left the stock in each 24 hours (0 = the last 24 hours), ok: was there stock to sell */
  function speed(x, ok, H) {
    var pos = x.filter(function (v, k) { return k < H && v > 0; }), cap = pos.length >= 4 ? 4 * median(pos) : Infinity, sw = 0, s = 0, v2 = 0, k, w;
    for (k = 0; k < H; k++) if (ok[k]) { w = Math.pow(0.5, k / HALF); sw += w; s += w * Math.min(cap, Math.max(0, x[k])); }
    if (!sw || !s) return { rate: 0, sd: 0, sure: false };
    var m = s / sw; for (k = 0; k < H; k++) if (ok[k]) v2 += Math.pow(0.5, k / HALF) * Math.pow(Math.min(cap, Math.max(0, x[k])) - m, 2);
    return { rate: m, sd: Math.sqrt(v2 / sw), sure: pos.length >= 2 };
  }

  /* e: {products, sales, restocks, now, days, level(p), ucost(p), packs(p), net(sale), dec} */
  function think(e) {
    var now = +e.now, by = {}, at = {}, out = {}, left = {}, inn = {}, first = {}, lastIn = {}, own = {}, start = now, cover = n(e.days) >= 1 ? n(e.days) : 14, week = [];
    var bk = function (t) { return Math.max(0, Math.floor((now - t) / DAY)); };
    e.products.forEach(function (p) { by[p.id] = p; out[p.id] = []; left[p.id] = []; inn[p.id] = []; });
    e.sales.forEach(function (s) { at[s.id] = +new Date(s.at); });
    e.sales.forEach(function (s) {
      /* a return belongs to the day of the sale it takes back */
      var t = s.ret && at[s.ret] ? at[s.ret] : +new Date(s.at); if (isNaN(t)) return; if (t < start) start = t;
      var k = bk(t), kr = bk(+new Date(s.at)), w = Math.floor(kr / 7); week[w] = (week[w] || 0) + n(e.net(s));
      (s.items || []).forEach(function (i) { moves(i, by[i.pid]).forEach(function (u) {
        if (!out[u.pid]) return; if (!first[u.pid] || t < first[u.pid]) first[u.pid] = t; if (k < WIN) out[u.pid][k] = (out[u.pid][k] || 0) + u.qty;
        if (!s.ret) { if (k < WIN) left[u.pid][k] = (left[u.pid][k] || 0) + u.qty; } else if (!i.nb && kr < WIN) inn[u.pid][kr] = (inn[u.pid][kr] || 0) - u.qty; }); });
    });
    (e.restocks || []).forEach(function (x) { var t = +new Date(x.at); if (isNaN(t) || !inn[x.pid] || x.type === "cost") return; if (t < start) start = t;
      if (!first[x.pid] || t < first[x.pid]) first[x.pid] = t; if (n(x.qty) > 0 && t > (lastIn[x.pid] || 0)) lastIn[x.pid] = t; if (x.own) own[x.pid] = 1;
      var k = bk(t); if (k < WIN) inn[x.pid][k] = (inn[x.pid][k] || 0) + n(x.qty); });

    var R = { by: {}, list: [], out: [], soon: [], low: [], neg: [], loss: [], thin: [], up: [], nocost: [], slow: [], waste: [], drop: null, cover: cover };
    /* the shop's usual profit on top of the buy price, for each category and for the whole shop */
    var mk = {}, all = []; e.products.forEach(function (p) { var c = n(e.ucost(p)); if (c > 0 && n(p.price) > c) { var m = Math.min(1.5, n(p.price) / c - 1); all.push(m); (mk[p.category || ""] = mk[p.category || ""] || []).push(m); } });
    R.margin = Math.max(0.05, all.length ? median(all) : 0.25);
    var usual = function (p) { var l = mk[p.category || ""] || []; return Math.max(0.05, l.length >= 3 ? median(l) : R.margin); };

    e.products.forEach(function (p) {
      var kind = p.kind || "stock", c = n(e.ucost(p)), price = n(p.price), q = n(p.qty), it = { p: p, kind: kind, cost: c, price: price, qty: q, rate: 0, left: null, want: 0 };
      R.by[p.id] = it;
      /* prices, for everything that is sold */
      if (kind !== "rent" && c > 0 && price > 0) {
        if (price < c - 0.001) R.loss.push({ p: p, it: it, cost: c, price: price, unit: "", tip: nice(c * (1 + usual(p)), e.dec) });
        else {
          if (price < c * 1.05) R.thin.push({ p: p, it: it, cost: c, price: price, unit: "", tip: nice(c * (1 + usual(p)), e.dec) });
          /* the buy price went up in the last 7 days and the selling price stayed the same */
          var old = null; (p.ph || []).some(function (h) { if (now - new Date(h.at) > 7 * DAY || n(h.p) !== price) return true; if (n(h.c) > 0) old = n(h.c); return false; });
          if (old && c > old * 1.03 && price > old) R.up.push({ p: p, it: it, cost: c, old: old, price: price, tip: nice(price * c / old, e.dec) });
        }
      }
      e.packs(p).forEach(function (o) { var oc = n(o.cost) > 0 ? n(o.cost) : c * n(o.n); if (oc > 0 && n(o.price) < oc - 0.001) R.loss.push({ p: p, it: it, cost: oc, price: n(o.price), unit: o.u, tip: nice(oc * (1 + usual(p)), e.dec) }); });
      if (kind !== "stock") return;

      if (q < 0) R.neg.push(it);
      if (!(n(p.cost) > 0) && q > 0 && !own[p.id]) R.nocost.push(it);

      /* walk back from the stock now, to know on which days the shelf was empty */
      var x = [], ok = [], f = first[p.id] || start, H = Math.min(WIN, Math.max(3, Math.ceil((now - f) / DAY))), lv = q, k;
      for (k = 0; k < WIN; k++) { var so = left[p.id][k] || 0, si = inn[p.id][k] || 0, beg = lv - si + so; x[k] = out[p.id][k] || 0; ok[k] = so > 0 || beg > 0.0001; lv = beg; }
      var sp = speed(x, ok, H); it.rate = sp.rate; it.sure = sp.sure; it.sd = sp.sd;
      var have = Math.max(0, q), lvl = n(e.level(p)), low = q <= lvl, set = p.reorder != null && p.reorder !== "";
      if (sp.rate > 0) it.left = have / sp.rate;
      it.low = low; it.soon = sp.sure && it.left <= 7;
      it.safety = Math.min(Z * sp.sd * Math.sqrt(LEAD), sp.rate * LEAD);
      var need = it.soon || (low && (set || q <= 0 || !sp.sure || it.left <= cover));
      if (need && q >= 0) { /* a count below zero must be counted first */
        it.want = sp.sure ? Math.ceil(r3(sp.rate * cover + it.safety - have)) : 0;
        if (low && (it.want <= 0 || !sp.sure)) it.want = Math.max(1, Math.ceil(r3((lvl || 5) * 2 - have)));
        it.want = Math.max(0, it.want); if (it.want > 0) R.list.push(it);
      }
      it.lost = sp.sure ? sp.rate * Math.max(0, price - c) : 0;
      if (q <= 0) { if (q === 0) R.out.push(it); } else if (it.soon) R.soon.push(it); else if (low && need) R.low.push(it);
      /* money standing still: in stock for 30 days with nothing sold */
      var sold30 = x.slice(0, 30).some(function (v) { return v > 0; });
      if (q > 0 && !sold30 && now - f >= 30 * DAY && now - (lastIn[p.id] || 0) >= 30 * DAY) { it.val = q * (c || price); R.slow.push(it); }
      if (p.exp && q > 0 && sp.sure) { var d = Math.round((new Date(p.exp + "T00:00:00") - new Date(new Date(now).setHours(0, 0, 0, 0))) / DAY), over = Math.floor(q - sp.rate * (d + 1)); if (d >= 0 && d <= 60 && over >= 1) R.waste.push({ p: p, it: it, days: d, over: over, val: over * c }); }
    });
    var byLeft = function (a, b) { return (a.left == null ? 1e9 : a.left) - (b.left == null ? 1e9 : b.left) || b.lost - a.lost; };
    R.list.sort(byLeft); R.soon.sort(byLeft); R.low.sort(byLeft); R.out.sort(function (a, b) { return b.lost - a.lost; });
    R.loss.sort(function (a, b) { return (b.cost - b.price) * (1 + b.it.rate) - (a.cost - a.price) * (1 + a.it.rate); });
    R.slow.sort(function (a, b) { return b.val - a.val; }); R.up.sort(function (a, b) { return b.cost / b.old - a.cost / a.old; });

    /* this week against the 4 weeks before it: only told when it is clearly below what normally moves up and down */
    if (now - start >= 35 * DAY) {
      var w4 = [1, 2, 3, 4].map(function (k) { return week[k] || 0; }), av = (w4[0] + w4[1] + w4[2] + w4[3]) / 4, sd = Math.sqrt(w4.reduce(function (s, v) { return s + (v - av) * (v - av); }, 0) / 3), l7 = week[0] || 0;
      if (av > 0 && l7 < av * 0.75 && l7 < av - sd) R.drop = { pct: Math.round((1 - l7 / av) * 100), last: l7, usual: av };
    }
    return R;
  }

  /* a short mark of everything the answer depends on: when it is the same, the last answer is still right */
  function mark(e) {
    var h = 7, s = Math.floor(+e.now / 36e5) + "|" + e.days + "|" + e.lowDef + "|" + e.sales.length + "|" + (e.restocks || []).length;
    var add = function (v) { v = String(v); for (var i = 0; i < v.length; i++) h = (h * 31 + v.charCodeAt(i)) | 0; };
    e.products.forEach(function (p) { add([p.id, p.name, p.kind, p.category, p.qty, p.cost, e.ucost(p), p.price, p.reorder, p.exp, p.unit, p.supplier, (p.ph || []).length, p.ing ? JSON.stringify(p.ing) : "", p.pk ? JSON.stringify(p.pk) : "", p.pks ? JSON.stringify(p.pks) : ""].join("~")); });
    e.sales.forEach(function (x) { add(x.id + x.total + x.at); }); (e.restocks || []).forEach(function (x) { add(x.id + x.qty); });
    return s + "|" + h;
  }
  var memo = {};
  function run(id, e) { var k = mark(e), m = memo[id]; if (m && m.k === k) return m.v; var v = think(e); v.k = k; memo[id] = { k: k, v: v }; return v; }

  var LG = ["sw", "fr", "pt", "es", "ar", "zh", "hi", "de", "rw"], TR = /*TR*/{
    "{0} sells for less than it costs": ["{0} inauzwa chini ya bei ya kununua", "{0} se vend moins cher que son coût", "{0} vende-se abaixo do custo", "{0} se vende por menos de lo que cuesta", "{0} يُباع بأقل من تكلفته", "{0} 的售价低于进价", "{0} लागत से कम में बिक रहा है", "{0} wird unter Einkaufspreis verkauft", "{0} igurishwa munsi y'icyo yaguzwe"],
    "{0} is finished": ["{0} imeisha", "{0} est épuisé", "{0} acabou", "{0} se acabó", "{0} نفد", "{0} 卖完了", "{0} खत्म हो गया", "{0} ist ausverkauft", "{0} yarashize"],
    "{0} will finish soon": ["{0} itaisha karibuni", "{0} sera bientôt épuisé", "{0} vai acabar em breve", "{0} se acabará pronto", "{0} سينفد قريبًا", "{0} 快卖完了", "{0} जल्द खत्म हो जाएगा", "{0} ist bald ausverkauft", "{0} irashira vuba"],
    "{0} products will finish this week": ["Bidhaa {0} zitaisha wiki hii", "{0} produits seront épuisés cette semaine", "{0} produtos vão acabar esta semana", "{0} productos se acabarán esta semana", "{0} منتجات ستنفد هذا الأسبوع", "{0} 种商品本周会卖完", "{0} उत्पाद इस हफ्ते खत्म हो जाएंगे", "{0} Produkte sind diese Woche ausverkauft", "Ibicuruzwa {0} birashira muri iki cyumweru"],
    "The count of {0} is wrong": ["Idadi ya {0} si sahihi", "Le compte de {0} est faux", "A contagem de {0} está errada", "La cuenta de {0} está mal", "عدد {0} غير صحيح", "{0} 的数量不对", "{0} की गिनती गलत है", "Der Bestand von {0} stimmt nicht", "Umubare wa {0} si wo"],
    "{0} products have a wrong count": ["Bidhaa {0} zina idadi isiyo sahihi", "{0} produits ont un compte faux", "{0} produtos têm a contagem errada", "{0} productos tienen mal la cuenta", "{0} منتجات عددها غير صحيح", "{0} 种商品的数量不对", "{0} उत्पादों की गिनती गलत है", "Bei {0} Produkten stimmt der Bestand nicht", "Ibicuruzwa {0} bifite umubare utari wo"],
    "Tanza shows {0}. Count it again.": ["Tanza inaonyesha {0}. Hesabu tena.", "Tanza affiche {0}. Recomptez.", "O Tanza mostra {0}. Conte de novo.", "Tanza muestra {0}. Cuéntalo otra vez.", "تعرض Tanza ‏{0}. أعد العد.", "Tanza 显示 {0}，请重新清点。", "Tanza {0} दिखाता है। फिर से गिनें।", "Tanza zeigt {0}. Bitte neu zählen.", "Tanza yerekana {0}. Ongera ubare."],
    "{0} now costs you more to buy": ["{0} sasa unainunua kwa bei ya juu zaidi", "{0} vous coûte maintenant plus cher", "{0} agora custa-lhe mais a comprar", "{0} ahora te cuesta más comprarlo", "{0} أصبح شراؤه أغلى عليك", "{0} 的进价涨了", "{0} अब आपको महंगा पड़ रहा है", "{0} kostet dich jetzt mehr im Einkauf", "{0} ubu uyigura ahenze kurushaho"],
    "{0} products now cost you more to buy": ["Bidhaa {0} sasa unazinunua kwa bei ya juu zaidi", "{0} produits vous coûtent maintenant plus cher", "{0} produtos agora custam-lhe mais a comprar", "{0} productos ahora te cuestan más", "{0} منتجات أصبح شراؤها أغلى عليك", "{0} 种商品的进价涨了", "{0} उत्पाद अब आपको महंगे पड़ रहे हैं", "{0} Produkte kosten dich jetzt mehr im Einkauf", "Ibicuruzwa {0} ubu ubigura bihenze kurushaho"],
    "{0} may expire before you sell it": ["{0} inaweza kuisha muda kabla hujaiuza", "{0} risque de périmer avant d'être vendu", "{0} pode passar da validade antes de vender", "{0} puede caducar antes de venderse", "{0} قد تنتهي صلاحيته قبل بيعه", "{0} 可能在卖完前过期", "{0} बिकने से पहले एक्सपायर हो सकता है", "{0} läuft vielleicht vor dem Verkauf ab", "{0} ishobora kurangiza igihe utarayigurisha"],
    "{0} products may expire before you sell them": ["Bidhaa {0} zinaweza kuisha muda kabla hujaziuza", "{0} produits risquent de périmer avant d'être vendus", "{0} produtos podem passar da validade antes de vender", "{0} productos pueden caducar antes de venderse", "{0} منتجات قد تنتهي صلاحيتها قبل بيعها", "{0} 种商品可能在卖完前过期", "{0} उत्पाद बिकने से पहले एक्सपायर हो सकते हैं", "{0} Produkte laufen vielleicht vor dem Verkauf ab", "Ibicuruzwa {0} bishobora kurangiza igihe utarabigurisha"],
    "about {0} too many": ["takriban {0} zimezidi", "environ {0} en trop", "cerca de {0} a mais", "unos {0} de más", "حوالي {0} زائدة", "约多出 {0}", "लगभग {0} ज़्यादा", "etwa {0} zu viel", "hafi {0} birenze"],
    "Sales are {0}% lower than a usual week": ["Mauzo yako chini kwa {0}% kuliko wiki ya kawaida", "Les ventes sont {0} % plus basses qu'une semaine normale", "As vendas estão {0}% abaixo de uma semana normal", "Las ventas están un {0}% por debajo de una semana normal", "المبيعات أقل بنسبة {0}% من الأسبوع المعتاد", "销售额比平常一周低 {0}%", "बिक्री आम हफ्ते से {0}% कम है", "Der Umsatz ist {0} % niedriger als in einer normalen Woche", "Ibyagurishijwe biri munsi ho {0}% ugereranyije n'icyumweru gisanzwe"],
    "Last 7 days {0}, usual {1}": ["Siku 7 zilizopita {0}, kawaida {1}", "7 derniers jours {0}, d'habitude {1}", "Últimos 7 dias {0}, normal {1}", "Últimos 7 días {0}, normal {1}", "آخر 7 أيام {0}، والمعتاد {1}", "最近 7 天 {0}，平常 {1}", "पिछले 7 दिन {0}, आम तौर पर {1}", "Letzte 7 Tage {0}, sonst {1}", "Iminsi 7 ishize {0}, ubusanzwe {1}"],
    "{0} is running low": ["{0} inakaribia kuisha", "Il reste peu de {0}", "{0} está a acabar", "Queda poco de {0}", "{0} على وشك النفاد", "{0} 存货不多了", "{0} कम बचा है", "{0} wird knapp", "{0} iri hafi gushira"],
    "{0} has no buy price": ["{0} haina bei ya kununua", "{0} n'a pas de prix d'achat", "{0} não tem preço de compra", "{0} no tiene precio de compra", "{0} بدون سعر شراء", "{0} 没有进价", "{0} का खरीद मूल्य नहीं है", "{0} hat keinen Einkaufspreis", "{0} nta giciro cyo kuranguza ifite"],
    "{0} products have no buy price": ["Bidhaa {0} hazina bei ya kununua", "{0} produits n'ont pas de prix d'achat", "{0} produtos não têm preço de compra", "{0} productos no tienen precio de compra", "{0} منتجات بدون سعر شراء", "{0} 种商品没有进价", "{0} उत्पादों का खरीद मूल्य नहीं है", "{0} Produkte haben keinen Einkaufspreis", "Ibicuruzwa {0} nta giciro cyo kuranguza bifite"],
    "Add it so your profit is right.": ["Iweke ili faida yako iwe sahihi.", "Ajoutez-le pour que votre bénéfice soit juste.", "Adicione-o para o seu lucro ficar certo.", "Añádelo para que tu ganancia sea correcta.", "أضفه ليكون ربحك صحيحًا.", "请补上，这样利润才准确。", "इसे जोड़ें ताकि आपका मुनाफा सही दिखे।", "Trage ihn ein, damit dein Gewinn stimmt.", "Cyongeremo kugira ngo inyungu yawe ibe yo."],
    "{0} has not sold for 30 days": ["{0} haijauzwa kwa siku 30", "{0} ne s'est pas vendu depuis 30 jours", "{0} não vende há 30 dias", "{0} no se vende desde hace 30 días", "لم يُبع {0} منذ 30 يومًا", "{0} 已 30 天没有卖出", "{0} 30 दिनों से नहीं बिका", "{0} wurde seit 30 Tagen nicht verkauft", "{0} imaze iminsi 30 itagurishwa"],
    "{0} products have not sold for 30 days": ["Bidhaa {0} hazijauzwa kwa siku 30", "{0} produits ne se sont pas vendus depuis 30 jours", "{0} produtos não vendem há 30 dias", "{0} productos no se venden desde hace 30 días", "{0} منتجات لم تُبع منذ 30 يومًا", "{0} 种商品已 30 天没有卖出", "{0} उत्पाद 30 दिनों से नहीं बिके", "{0} Produkte wurden seit 30 Tagen nicht verkauft", "Ibicuruzwa {0} bimaze iminsi 30 bitagurishwa"],
    "Buy price was {0}, now {1}": ["Bei ya kununua ilikuwa {0}, sasa {1}", "Prix d'achat : {0} avant, {1} maintenant", "O preço de compra era {0}, agora {1}", "El precio de compra era {0}, ahora {1}", "كان سعر الشراء {0} وأصبح {1}", "进价原为 {0}，现为 {1}", "खरीद मूल्य {0} था, अब {1}", "Einkaufspreis war {0}, jetzt {1}", "Igiciro cyo kuranguza cyari {0}, ubu ni {1}"],
    "you sell at {0}": ["unauza kwa {0}", "vous vendez à {0}", "vende a {0}", "vendes a {0}", "تبيع بسعر {0}", "您卖 {0}", "आप {0} में बेचते हैं", "du verkaufst für {0}", "ugurisha kuri {0}"],
    "Enough for about {0} days, with a little extra for busy days.": ["Zinatosha takriban siku {0}, na ziada kidogo kwa siku zenye wateja wengi.", "Assez pour environ {0} jours, avec un peu plus pour les jours chargés.", "Chega para cerca de {0} dias, com um pouco mais para os dias movimentados.", "Suficiente para unos {0} días, con un poco más para los días de mucha venta.", "يكفي لحوالي {0} يومًا، مع زيادة بسيطة للأيام المزدحمة.", "约够卖 {0} 天，并为忙碌的日子多备一点。", "लगभग {0} दिनों के लिए काफी, व्यस्त दिनों के लिए थोड़ा अतिरिक्त।", "Reicht etwa {0} Tage, mit etwas Reserve für starke Tage.", "Bihagije iminsi hafi {0}, hiyongereyeho bike by'iminsi y'abakiriya benshi."],
    "Tanza works out by itself how many to buy to last {0} days. The newest sales count most.": ["Tanza inahesabu yenyewe ununue ngapi zitoshe siku {0}. Mauzo mapya ndiyo yanahesabika zaidi.", "Tanza calcule tout seul combien acheter pour tenir {0} jours. Les ventes récentes comptent le plus.", "O Tanza calcula sozinho quanto comprar para {0} dias. As vendas mais recentes contam mais.", "Tanza calcula solo cuánto comprar para {0} días. Las ventas más nuevas cuentan más.", "يحسب Tanza تلقائيًا كم تشتري ليكفي {0} يومًا. المبيعات الأحدث لها الوزن الأكبر.", "Tanza 自动计算够卖 {0} 天的进货量，越新的销售影响越大。", "Tanza खुद हिसाब लगाता है कि {0} दिनों के लिए कितना खरीदें। नई बिक्री का असर ज़्यादा होता है।", "Tanza rechnet selbst aus, wie viel für {0} Tage reicht. Die neuesten Verkäufe zählen am meisten.", "Tanza yibarira ubwayo ibyo ugura byamara iminsi {0}. Ibyagurishijwe vuba ni byo bifite uburemere."]
  }/*END*/;
  if (typeof window !== "undefined" && window.TZAI) Object.keys(TR).forEach(function (k) { if (!window.TZAI.TR[k]) window.TZAI.TR[k] = TR[k]; });
  var api = { think: think, run: run, moves: moves, nice: nice, TR: TR, LG: LG };
  if (typeof window !== "undefined") window.TZBrain = api; else if (typeof globalThis !== "undefined") globalThis.TZBrain = api;
})();

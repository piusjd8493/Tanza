/* Example photos for common products. The name of the product picks the photo, or a drawing when there is no photo; the shop's own photo always comes first.
   The photos are in pics/ and their authors in pics/credits.html. */
(function () {
  "use strict";
  /* the name is about something else made for, or made from, the thing: "tomato seeds", "phone cover", "orange juice" */
  var NOT = /\b(seeds?|seedlings?|mbegu|miche|juice|juisi|sharubati|soda|jam|jem|sauce|paste|ketchup|powder|unga|flour|mix|flavou?r(ed)?|crisps|chips|chipsi|mash|feed|chakula|pumba|bran|manure|samadi|mbolea|fertili[sz]er|dawa|medicine|vaccine|chanjo|dewormer|spray|charger|chaji|chaja|cable|waya|wire|cover|covers|kava|case|cases|protector|screen|kioo|battery|batteries|betri|holder|stand|rack|parts?|spea|spare|repairs?|fundi|service|wash|cleaner|polish|dye|cream|krimu|lotion|soap|sabuni|shampoo|oil|mafuta|perfume oil|sweets?|pipi|candy|drinks?|tyres?|tires?|tairi|tube|chain|cheni|hire|rent|kukodi|delivery|refill|ink|wino|toner|cartridge|bulbs?|nets?|hooks?|ndoana|skin|ngozi|meat|nyama|liver|maini|soup|supu|leather|fabric|kitambaa|thread|uzi|sticker|stika|racks?|lace|laces|polishing|cutter|opener|starter|filter|pump|insurance|wrapping|lining|bags? of)\b/;
  /* [photo, words]; the first line that fits wins, so the longer names come first */
  var R = [
    ["toiletpaper", "toilet papers?|toilet rolls?|toilet tissues?|tissue rolls?|karatasi za? choo|tishu za chooni|papier toilette|papel higienico"],
    ["handwash", "hand ?wash|handwash|hand sanitizers?|sanitizers?|sanitiser|sabuni ya mikono"],
    ["perfume", "perfumes?|manukato|marashi|cologne|eau de (parfum|toilette)|parfum"],
    ["diaper", "diapers?|pampers|huggies|nepi|nappy|nappies|couches bebe"],
    ["popcorn", "pop ?corns?|bisi"],
    ["hairdryer", "hair ?dryers?|blow ?dryers?|dryer ya nywele"],
    ["motorbike", "motorbikes?|motorcycles?|pikipiki|bodaboda|boda ?boda"],
    ["toy", "toy cars?|toys?|gari la (mtoto|kuchezea)|midoli|vinyago vya watoto"],
    ["teddy", "teddy( bears?)?|dubu"],
    ["alarm", "alarm clocks?|saa ya alarm|saa ya kengele"],
    ["clock", "wall clocks?|clocks?|saa ya ukutani|saa za ukutani|horloge|reloj de pared"],
    ["watch", "watch|watches|wrist ?watch|smart ?watch|saa ya mkononi|saa za mkononi|saa"],
    ["keyphone", "button phones?|feature phones?|kitochi|vitochi|simu ndogo|simu ya batani"],
    ["tablet", "tablet pc|ipads?|android tablets?|samsung tab|kishikwambi|vishikwambi"],
    ["camera", "cameras?|kamera"],
    ["phone", "smart ?phones?|phones?|simu|iphones?|tecno|infinix|itel|redmi|samsung (galaxy )?[as]\\d+|telephone|telefono"],
    ["laptop", "laptops?|macbook|notebook pc|kompyuta mpakato|computers?(?! (mouse|keyboard|desk|table|bag))|kompyuta"],
    ["keyboard", "key ?boards?|kibodi"],
    ["mouse", "computer mouse|wireless mouse|usb mouse|mouse"],
    ["printer", "printers?|printa"],
    ["remote", "remotes?|remote controls?|rimoti"],
    ["calculator", "calculators?|kikokotoo|kikokoto(o|zi)"],
    ["washer", "washing machines?|mashine ya kufulia"],
    ["microwave", "microwaves?|maikrowevu"],
    ["cooker", "gas cookers?|electric cookers?|cookers?|ovens?|jiko la (gesi|umeme) la oveni|cuisiniere"],
    ["blender", "blenders?|blenda"],
    ["mixer", "cake mixers?|stand mixers?|dough mixers?"],
    ["socket", "sockets?|soketi"],
    ["drill", "drills?|drill machines?|drili"],
    ["spanner", "spanners?|wrench|wrenches|spana"],
    ["flask", "thermos( flasks?)?|flasks?|chupa ya chai|chupa za chai|themosi"],
    ["teapot", "tea ?pots?|birika"],
    ["mug", "mugs?|cups?(?! ?cakes?)|vikombe|kikombe|tasse|taza"],
    ["bowl", "bowls?|bakuli|mabakuli"],
    ["spoon", "spoons?|kijiko|vijiko|cuillere|cuchara"],
    ["knife", "kitchen (knife|knives)|knife|knives|visu|kisu|couteau|cuchillo"],
    ["pan", "frying pans?|pans?|kikaango|vikaango|kikaangio|kikaangizi"],
    ["pot", "cooking pots?|sauce ?pans?|sufuria|masufuria|marmite"],
    ["bin", "dust ?bins?|waste bins?|rubbish bins?|trash cans?|pipa la taka|ndoo ya taka"],
    ["drum", "water drums?|plastic drums?|drums?|pipa|mapipa"],
    ["frame", "picture frames?|photo frames?|fremu|frames?"],
    ["pillow", "pillows?|cushions?|mito|mto wa (kulalia|kitanda|kochi)"],
    ["towel", "towels?|taulo|serviette de bain|toalla"],
    ["sofa", "sofas?|sofa sets?|couch|couches|kochi|makochi|sofa set"],
    ["drawers", "chest of drawers|drawers?|kabati|makabati|cabinets?|cupboards?"],
    ["tap", "water taps?|taps?|faucets?|bomba la maji|koki"],
    ["toilet", "toilet (seats?|bowls?)|toilets?|sinki la choo"],
    ["candle", "candles?|mshumaa|mishumaa|bougie|vela"],
    ["torch", "torch|torches|flash ?lights?|tochi|kurunzi"],
    ["envelope", "envelopes?|bahasha|enveloppe"],
    ["scissors", "scissors?|mkasi|mikasi|ciseaux|tijeras"],
    ["ruler", "rulers?|rula"],
    ["pen", "pens?|ball ?pens?|biro|kalamu( za wino| ya wino)?|stylo|boligrafo"],
    ["book", "(text|story|note)? ?books?|dictionary|dictionaries|novels?|bible|biblia|quran|kitabu|vitabu|kamusi|livre|libro"],
    ["lipstick", "lip ?sticks?|lipstiki|rouge a levres"],
    ["guitar", "guitars?|gitaa"],
    ["ball", "footballs?|soccer balls?|balls?|mpira wa miguu|mipira"],
    ["box", "empty boxes|cartons? boxes?|boksi tupu"],
    ["sunflower", "sunflowers?"],
    ["flower", "flowers?|flowers bouquet|bouquets?|roses?|maua|ua la waridi|waridi"],
    ["heels", "high ?heels?|heels"],
    ["boot", "boots?|buti|mabuti|gumboots?"],
    ["sneaker", "sneakers?|raba|trainers|sports shoes?|running shoes?|converse"],
    ["shoe", "shoes?|viatu( vya ngozi)?|kiatu|chaussures?|zapatos?"],
    ["sock", "socks?|soksi|chaussettes?|calcetines"],
    ["gloves", "winter gloves|gloves?|glovu"],
    ["belt", "belts?|mikanda|mkanda( wa suruali)?|ceinture"],
    ["tie", "ties?|neck ?ties?|tai|cravate|corbata"],
    ["scarf", "scarf|scarves|skafu|skafu"],
    ["beanie", "beanies?|woolen hats?|kofia ya sufi"],
    ["hat", "hats?|kofia( ya jua)?|chapeau|sombrero"],
    ["backpack", "back ?packs?|school bags?|begi la (shule|mgongoni)|mabegi ya shule|laptop bags?"],
    ["suitcase", "suit ?cases?|travel(ling)? bags?|begi la (safari|nguo)|sanduku la (safari|nguo)|luggage"],
    ["handbag", "hand ?bags?|ladies bags?|mikoba|mkoba|pochi ya kike|sac a main"],
    ["jeans", "jeans?|jinzi"],
    ["tshirt", "t ?shirts?|tisheti|fulana|polo shirts?|camiseta"],
    ["suit", "suits?|blazers?|coats?|koti|makoti|suti"],
    ["shorts", "shorts|kaptula|bukta|boxers?"],
    ["trousers", "trousers?|pants|suruali|pantalons?|pantalones"],
    ["skirt", "skirts?|sketi|jupe|falda"],
    ["blouse", "blouses?|blauzi"],
    ["gown", "gowns?|wedding dress(es)?|gauni la (harusi|sherehe)|magauni ya harusi"],
    ["dress", "dress|dresses|gauni|magauni|robe|vestido"],
    ["shirt", "shirts?|shati|mashati|chemise|camisa"],
    ["burger", "burgers?|hamburgers?|baga"],
    ["hotdog", "hot ?dogs?"],
    ["sandwich", "sandwich(es)?|sandwichi"],
    ["pizza", "pizzas?|piza"],
    ["roast", "roast(ed)? chickens?|grilled chickens?|fried chickens?|kuku (choma|wa kuchoma|wa kukaanga)"],
    ["cake", "cakes?|keki|gateau"],
    ["muffin", "muffins?|cup ?cakes?|queen cakes?"],
    ["doughnut", "dough ?nuts?|donuts?|donati"],
    ["biscuit", "biscuits?|biskuti|cookies?|biskuit|galletas?"],
    ["bread", "bread( loaf| loaves)?|loaf|loaves|mkate|mikate|pain|pan de molde"],
    ["cheese", "cheese|jibini|fromage|queso"],
    ["watermelon", "water ?melons?|tikiti( maji)?|matikiti( maji)?|pasteque|sandia"],
    ["tomato", "tomato(es)?|nyanya|tomates?"],
    ["potato", "potato(es)?|irish potato(es)?|viazi( mviringo| ulaya)?|kiazi|pommes? de terre|papas"],
    ["cabbage", "cabbages?|kabichi|chou|repollo"],
    ["carrot", "carrots?|karoti|carottes?|zanahorias?"],
    ["cucumber", "cucumbers?|matango|tango|concombres?|pepinos?"],
    ["pepper", "bell peppers?|green peppers?|hoho|pilipili hoho|poivrons?"],
    ["broccoli", "broccoli|brokoli"],
    ["mushroom", "mushrooms?|uyoga|champignons?"],
    ["pumpkin", "pumpkins?|maboga|boga|citrouille|calabaza"],
    ["banana", "bananas?|ndizi( mbivu)?|bananes?|platanos?"],
    ["orange", "oranges?|chungwa|machungwa|naranjas?"],
    ["lemon", "lemons?|limau|malimau|ndimu|citrons?|limones"],
    ["apple", "apples?|tufaa|matufaa|epo|pommes?|manzanas?"],
    ["mango", "mango(es)?|maembe|embe|mangues?"],
    ["pear", "pears?|peasi|mapeasi|poires?"],
    ["fish", "fish|samaki|tilapia|sato|poisson|pescado"],
    ["hen", "chickens?|hens?|kuku|broilers?|layers|jogoo|poulet|pollo"],
    ["duck", "ducks?|bata"],
    ["goat", "goats?|mbuzi|chevre|cabra"],
    ["cow", "cows?|cattle|ng ombe|heifers?|bulls?|vache|vaca"],
    ["sheep", "sheep|kondoo|mouton|oveja"],
    ["rabbit", "rabbits?|sungura|lapin|conejo"],
    ["car", "cars?|gari|magari|voiture"]
  ].map(function (r) { return [r[0], new RegExp("\\b(" + r[1] + ")\\b")]; });
  /* words of NOT that are part of the thing itself */
  var OK = /\b(tikiti maji|matikiti maji|laptop bags?|tea ?pots?|sauce ?pans?|cake mixers?|stand mixers?|screen touch|(shoes?|viatu|bags?|mikoba|mkoba|belts?|mikanda|mkanda|jackets?) (vya |ya |za |cha |wa )?(leather|ngozi)|leather (shoes?|bags?|belts?|jackets?|sofas?|boots?)|remote controls?|hand ?wash|sabuni ya mikono|chupa (ya|za) chai|gas cookers?|flash ?lights?|suit ?cases?)\b/g;
  /* a different kind of the thing than the one in the photo */
  var DIFF = /\b(ice cream|exercise|counter ?book|daftari|receipt|cheque|note ?books?|account|coloring|colouring|sweet potato(es)?|viazi vitamu|bra|sports bra|pen drive|sim ?card|head ?phones?|ear ?phones?|micro ?phones?|walkie|sandals?|ndala|slippers?|sendo|kids?|baby|watoto|mtoto|cctv|web ?cam|smart ?watch|hot plate|rice cookers?|pressure cookers?|plastic cups?|menstrual|cake (stand|board|box|boxes|tins?)|paper cups?|disposable|bread ?crumbs?|cat ?fish|cuttle ?fish|star ?fish|dagaa|toast(er)?|(play|tennis|basket|volley|base|golf|hand) ?balls?|eggs?|mayai|milk|maziwa|yai|fish fingers|green bananas?|matoke|plantains?|dried|canned|tinned|frozen|shower|car seats?|watch straps?|hoses?|mats?|wa ukutani|ear ?rings?|key ?rings?|rods?|bearings?|jerseys?|jezi|traps?|bits?|wings?|grass|fanta|coca|pepsi|mirinda|printer paper|pads?|gift|surgical|latex|gloves box|desks?|tables?|meza|pillow ?cases?|foronya|covers?|bed ?sheets?|shuka)\b/;
  var mem = {};
  function clean(s) { s = String(s == null ? "" : s).toLowerCase(); try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {} return s.replace(/[^a-z0-9]+/g, " ").trim(); }
  /* the name of the example photo for a product, "" when none fits */
  function key(name) {
    var n = clean(name); if (!n) return ""; if (n in mem) return mem[n];
    var k = "", i, rest = n.replace(OK, " ");
    if (!DIFF.test(n)) for (i = 0; i < R.length && !k; i++) if (R[i][1].test(n) && (!NOT.test(rest) || R[i][0] === "toiletpaper" || R[i][0] === "handwash" || R[i][0] === "perfume")) k = R[i][0];
    return mem[n] = k;
  }
  /* drawings for goods with no photo here: a pack with the word on it, or a small picture */
  var TONE = [["#1f55f0","#5b86ff","#1238b0"],["#138a3f","#35b566","#0c5f2a"],["#c4261d","#ea5147","#8f150e"],["#7c3aed","#a274f5","#5420ad"],["#c76a00","#f0a02c","#8f4a00"],["#0e7f92","#2bb3c9","#085764"]];
  function ppSvg(kind, w, h){
    var c = TONE[h], G = function(a, b, d){ return '<defs><linearGradient id="g"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + (d || b) + '"/></linearGradient></defs>'; };
    var L = function(y, f, max, wide, x){ return '<text x="' + (x || 32) + '" y="' + y + '" text-anchor="middle" font-family="Roboto,Arial,sans-serif" font-weight="800" font-size="' + Math.min(max, wide / (Math.max(3, w.length) * 0.76)).toFixed(1) + '" fill="' + f + '">' + w.replace(/[&<>"]/g, "") + '</text>'; };
    var sack = function(a, b, d, top, band, lab){ return G(a, b, d) + '<path d="M17 14q-6 22-2 41q17 6 34 0q4-19-2-41q-15 5-30 0z" fill="url(#g)"/><path d="M17 14q2-5-1-9q16 5 32 0q-3 4-1 9q-15 5-30 0z" fill="' + top + '"/><path d="M17 14q15 5 30 0" stroke="' + band + '" stroke-width="2.600" fill="none"/><ellipse cx="32" cy="36" rx="14" ry="11" fill="' + lab + '"/>' + L(39, "#fff", 9, 25); };
    var bot = function(cap, a, b, d, lf, lt){ return '<rect x="27" y="2" width="10" height="6" rx="1.500" fill="' + cap + '"/>' + G(a, b, d) + '<path d="M28 8h8v7q7 6 7 14v26a5 5 0 0 1-5 5H26a5 5 0 0 1-5-5V29q0-8 7-14z" fill="url(#g)"/><path d="M21 30h22v13H21z" fill="' + lf + '"/>' + L(39.3, lt, 8, 21) + '<path d="M26.500 21q-2 3-2 6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7" fill="none"/>'; };
    var pbox = function(k){ return G(k[0], k[1]) + '<path d="M13 14l7-7h32l-7 7z" fill="' + k[1] + '"/><path d="M13 14l7-7h32l-7 7z" fill="#fff" opacity=".4"/><path d="M45 14l7-7v43l-7 8z" fill="' + k[2] + '"/><rect x="13" y="14" width="32" height="44" fill="url(#g)"/>'; };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' + (
      kind === "sugar" || kind === "salt" ? G("#e3eaf5", "#fff", "#cbd5e6") + '<path d="M16 12l3-6h26l3 6 2 44q-18 5-36 0z" fill="url(#g)"/><path d="M16 12h32" stroke="#b7c3da" stroke-width="1.500"/><path d="M14.800 26h34.500l1 19H14z" fill="' + (kind === "salt" ? "#0e7f92" : "#1f55f0") + '"/>' + L(38.500, "#fff", 9.500, 33) :
      kind === "rice" ? sack("#e2c48c", "#f8e6bf", "#d2ae6c", "#c79b52", "#a8322a", "#138a3f") :
      kind === "flour" ? sack("#e6e8ee", "#fff", "#cfd4df", "#c3cad8", "#1f55f0", "#c76a00") :
      kind === "sack" ? sack("#e2c48c", "#f8e6bf", "#d2ae6c", "#c79b52", c[2], c[0]) :
      kind === "oil" ? G("#e79a00", "#ffd34d", "#d98a00") + '<rect x="26" y="3" width="12" height="7" rx="2" fill="#c4261d"/><path d="M27 10h10v6q9 4 9 13v26a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V29q0-9 9-13z" fill="url(#g)"/><rect x="18" y="32" width="28" height="17" fill="#fff"/>' + L(44, "#c4261d", 11, 26) + '<path d="M23 25v4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>' :
      kind === "soda" ? bot("#f2f2f2", "#8d1010", "#e2382e", "#7a0c0c", "#fff", "#b3170f") :
      kind === "water" ? bot("#1f55f0", "#9fd3f5", "#d9f0ff", "#86c2ea", "#1f7fd6", "#fff") :
      kind === "beer" ? bot("#e8b93a", "#5b2e0c", "#96551f", "#4a2408", "#ffe9ad", "#6b360d") :
      kind === "bottle" ? bot("#f2f2f2", c[2], c[1], c[2], "#fff", c[2]) :
      kind === "soap" ? G("#7fd8a4", "#3fb673") + '<path d="M7 28l9-9h43l-9 9z" fill="#b7f0cf"/><path d="M50 28l9-9v18l-9 10z" fill="#1f8a4f"/><rect x="7" y="28" width="43" height="19" rx="2" fill="url(#g)"/>' + L(41, "#0c5a30", 10, 38, 28.5) :
      kind === "tea" || kind === "coffee" ? pbox(kind === "tea" ? ["#c4261d", "#e8493f", "#8f150e"] : ["#6b3d17", "#96602f", "#46260c"]) + '<circle cx="29" cy="31" r="11" fill="#ffe08a"/>' + (kind === "tea" ? '<path d="M22 34q2-12 14-10q0 12-14 10z" fill="#138a3f"/>' : '<ellipse cx="29" cy="31" rx="5" ry="7.500" transform="rotate(30 29 31)" fill="#6b3d17"/><path d="M32 25q-6 6-6 12" stroke="#ffe08a" stroke-width="1.500" fill="none"/>') + L(53, "#fff", 9.500, 29, 29) :
      kind === "washp" || kind === "pbox" ? pbox(kind === "washp" ? TONE[0] : c) + '<circle cx="29" cy="33" r="13" fill="#fff"/>' + L(36.500, kind === "washp" ? "#1238b0" : c[2], 9, 23, 29) :
      kind === "bread" ? G("#d98b3a", "#f0b566", "#c97827") + '<path d="M6 30q-2-14 12-14h28q14 0 12 14q-1 4-4 5v15q0 3-3 3H13q-3 0-3-3V35q-3-1-4-5z" fill="url(#g)"/><path d="M20 22l5 8M31 22l5 8M42 22l5 8" stroke="#8f4f12" stroke-width="3" stroke-linecap="round"/>' :
      kind === "milk" || kind === "juice" ? G("#fff", "#dfe9fb") + '<path d="M16 22l8-12h20l4 12v36H16z" fill="url(#g)"/><path d="M24 4h20v6H24z" fill="' + (kind === "milk" ? "#1f49b6" : "#138a3f") + '"/><path d="M40 22l4-12 4 12v36h-8z" fill="' + (kind === "milk" ? "#b9caee" : "#e9a23c") + '"/><path d="M16 36q12-7 24 0v22H16z" fill="' + (kind === "milk" ? "#2f7df0" : "#f08a12") + '"/>' + L(50, "#fff", 8.500, 22, 28) :
      kind === "eggs" ? G("#e9c9a0", "#fbe6c8", "#dcb283") + '<ellipse cx="20" cy="31" rx="9" ry="12" fill="url(#g)"/><ellipse cx="44" cy="31" rx="9" ry="12" fill="url(#g)"/><ellipse cx="32" cy="28" rx="9.500" ry="13" fill="url(#g)"/><path d="M6 36q6 5 13 0t13 0 13 0 13 0l-4 15q-1 3-4 3H14q-3 0-4-3z" fill="#8a7a6a"/>' :
      kind === "gas" ? G("#2f6fe0", "#6fa0ff", "#1d49b8") + '<path d="M25 8h14v7H25z" fill="none" stroke="#8a94a8" stroke-width="3"/><rect x="29" y="10" width="6" height="7" fill="#c9a23a"/><rect x="17" y="16" width="30" height="40" rx="10" fill="url(#g)"/><rect x="20" y="55" width="24" height="4" rx="1.500" fill="#1d3f94"/>' + L(40, "#fff", 10, 28) :
    kind === "jerrycan" ? G("#e3b423", "#ffdf6b", "#cf9a0c") + '<path d="M16 18l8-10h20q5 0 5 5v40q0 5-5 5H21q-5 0-5-5z" fill="url(#g)"/><path d="M29 14h12v6H26z" fill="#fff"/><path d="M22 26l21 26M43 26L22 52" stroke="#b98508" stroke-width="2.500" opacity=".6"/><rect x="17" y="6" width="9" height="6" rx="1.500" fill="#c4261d"/>' :
    kind === "bucket" ? G(c[2], c[1], c[0]) + '<path d="M14 22q18-28 36 0" fill="none" stroke="#8a94a8" stroke-width="2.500"/><path d="M12 22h40l-5 34q-15 5-30 0z" fill="url(#g)"/><ellipse cx="32" cy="22" rx="20" ry="5" fill="' + c[2] + '"/>' :
    kind === "tyre" ? '<circle cx="32" cy="32" r="26" fill="#23272f"/><circle cx="32" cy="32" r="22" fill="none" stroke="#4a515e" stroke-width="2" stroke-dasharray="4 3"/><circle cx="32" cy="32" r="14" fill="#c9d0db"/><circle cx="32" cy="32" r="4" fill="#5d6675"/><path d="M32 20v8M32 36v8M20 32h8M36 32h8" stroke="#5d6675" stroke-width="3"/>' :
    kind === "mattress" ? G("#dfe9fb", "#fff", "#c5d5f2") + '<path d="M6 30l14-12h38l-8 12z" fill="#fff"/><path d="M6 30l14-12h38l-8 12z" fill="' + c[1] + '" opacity=".35"/><rect x="6" y="30" width="44" height="16" rx="3" fill="url(#g)"/><path d="M50 30l8-12v15l-8 13z" fill="#b4c6ea"/><path d="M6 35h44M6 41h44" stroke="' + c[0] + '" stroke-width="1.500"/>' :
    kind === "fridge" ? G("#cfd8e6", "#fff", "#b7c3da") + '<rect x="17" y="4" width="30" height="54" rx="4" fill="url(#g)"/><path d="M17 23h30" stroke="#8a94a8" stroke-width="2"/><path d="M42 11v7M42 28v12" stroke="#5d6675" stroke-width="3" stroke-linecap="round"/>' :
    kind === "paste" ? G("#fff", "#eaf1ff", "#c5d5f2") + '<path d="M6 26l40-4v20L6 38z" fill="url(#g)"/><rect x="46" y="25" width="10" height="14" rx="2" fill="#1f55f0"/><path d="M6 31l40-3v6L6 34z" fill="#c4261d"/>' :
    /* tin */ G(c[0], c[1], c[2]) + '<path d="M15 13v38q0 7 17 7t17-7V13z" fill="#c9d0db"/><path d="M15 19v27q0 7 17 7t17-7V19q0 6-17 6t-17-6z" fill="url(#g)"/><ellipse cx="32" cy="13" rx="17" ry="6" fill="#eef1f6"/><ellipse cx="32" cy="13" rx="13" ry="4" fill="#c4ccd8"/>' + L(42, "#fff", 9, 31)) + '</svg>';
  }
  /* what is drawn for the names in tz-know.js: [kind of pack] or a small picture. Only pictures that older phones have too. */
  var DRAW = { oil: "oil", honey: "\ud83c\udf6f", sugar: "sugar", rice: "rice", flour: "flour", salt: "salt", pasta: "\ud83c\udf5d", tea: "tea", coffee: "coffee", tin: "tin", can: "tin", sauce: "bottle", bottle: "bottle", cleaner: "bottle", lotion: "bottle", pbox: "pbox", snack: "pbox", matches: "pbox", cig: "pbox", med: "\ud83d\udc8a",
    engine: "jerrycan", maize: "\ud83c\udf3d", grain: "\ud83c\udf3e", beans: "sack", feed: "sack", fert: "sack", cement: "sack", charcoal: "sack", sand: "sack", nuts: "\ud83e\udd5c", root: "\ud83c\udf60", water: "water", soda: "soda", juice: "juice", beer: "beer", milk: "milk", eggs: "eggs", sweets: "\ud83c\udf6c", choc: "\ud83c\udf6b",
    onion: "\ud83e\uddc5", garlic: "\ud83e\uddc4", greens: "\ud83e\udd6c", chilli: "\ud83c\udf36\ufe0f", pineapple: "\ud83c\udf4d", avocado: "\ud83e\udd51", coconut: "\ud83e\udd65", meat: "\ud83e\udd69", chicken: "\ud83c\udf57", chick: "\ud83d\udc25", dfish: "\ud83d\udc1f", sausage: "\ud83c\udf2d", icecream: "\ud83c\udf68",
    soap: "soap", washp: "washp", gas: "gas", bucket: "bucket", jerrycan: "jerrycan", broom: "\ud83e\uddf9", toothpaste: "paste", seeds: "\ud83c\udf31", paint: "tin", nails: "\ud83d\udd29", brick: "\ud83e\uddf1", lock: "\ud83d\udd12", hammer: "\ud83d\udd28", bulb: "\ud83d\udca1", battery: "\ud83d\udd0b", carbat: "\ud83d\udd0b", tyre: "tyre", charger: "\ud83d\udd0c", earphones: "\ud83c\udfa7", tv: "\ud83d\udcfa", radio: "\ud83d\udcfb", fridge: "fridge",
    dish: "\ud83c\udf7d\ufe0f", glass: "\ud83e\udd5b", stove: "\ud83d\udd25", mattress: "mattress", bed: "\ud83d\udecf\ufe0f", chair: "\ud83e\ude91", sandal: "\ud83d\udc61", notebook: "\ud83d\udcd3", pencil: "\u270f\ufe0f", paper: "\ud83d\udcc4", toy: "\ud83e\uddf8", bicycle: "\ud83d\udeb2" };
  function draw(kind, w, name) {
    var s, h = 0, i; w = String(w || ""); if (w.length > 9) w = w.slice(0, 8) + "."; for (i = 0; i < String(name).length; i++) h = (h * 31 + String(name).charCodeAt(i)) % 6;
    if (/^[a-z]+$/.test(kind)) s = ppSvg(kind, w.toUpperCase(), h);
    else s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text x="32" y="48" font-size="46" text-anchor="middle" font-family="Noto Color Emoji,Apple Color Emoji,Segoe UI Emoji,sans-serif">' + kind + '</text></svg>';
    return "data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29");
  }
  /* words next to a known name that make it another thing: "oil filter", "water tank", "rice cooker" */
  var OTHER = /\b(cookers?|tanks?|tanki|pumps?|pampu|heaters?|dispensers?|makers?|machines?|mashine|jugs?|glass(es)?|bowls?|tray holders?|plates?|racks?|bottles? opener|lamps?|noodles|rolls?|boilers?|poachers?|cutters?|peelers?|scale|mizani|tins?|empty|tupu)\b/;
  var url_ = {};
  /* the picture for a name when no photo fits: found by what the product is, in any language */
  function known(name) {
    if (!window.TzKnow) return "";
    var lg = (document.documentElement.lang || "").slice(0, 2), r = TzKnow.find(name, { exact: 1, lang: lg }); if (!r || !r.pic) return "";
    var ks = r.key.split(" "), rest = TzKnow.words(name).filter(function (w) { return ks.indexOf(w) < 0; }).join(" "), low = clean(name);
    if (NOT.test(rest) || (OTHER.test(rest) && !/^@(tin|paint)$/.test(r.pic))) return "";
    if (r.pic.charAt(0) !== "@") return DIFF.test(low) ? "" : "pics/" + r.pic + ".webp";
    var d = DRAW[r.pic.slice(1)]; if (!d) return "";
    var l = String(name).split(/[\s,./()-]+/).filter(function (w) { return w && !/^\d/.test(w); }), w = l.filter(function (x) { var f = TzKnow.find(x, { exact: 1, lang: lg }); return f && f.id === r.id; })[0] || l[0] || "";
    return draw(d, /[\u4e00-\u9fff]/.test(r.key) ? r.key : w, name);
  }
  window.TzPic = {
    key: key,
    url: function (name) { var k = key(name); if (k) return "pics/" + k + ".webp"; var m = (document.documentElement.lang || "") + "|" + name; return m in url_ ? url_[m] : (url_[m] = known(name)); },
    draw: draw,
    credits: "pics/credits.html"
  };
})();

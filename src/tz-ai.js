/* Tanza AI helpers: free, they work on the phone with the business's own data and send nothing anywhere.
   - say it and it is ready: "sold 2 sugar and 1 rice", "paid transport 5000", "received 20 soda", "Asha paid 5000"
   - suggested replies to customers, in the customer's own language
   - next week's sales, products bought together, customers who stopped coming
   - buyers: a shopping list, and which business has everything on it
   Nothing is ever saved by itself: the person always sees the sale or the form first and finishes it.
   Every word shown here is in TR below, in all the app's languages. */
(function () {
  "use strict";
  var LG = ["sw", "fr", "pt", "es", "ar", "zh", "hi", "de", "rw"];
  var TR = /*TR*/{
    "Tell me a sale": ["Niambie mauzo", "Dites-moi une vente", "Diga-me uma venda", "Dime una venta", "أخبرني عن عملية بيع", "告诉我一笔销售", "बिक्री बताएं", "Verkauf ansagen", "Mbwira igurisha"],
    "Next 7 days": ["Siku 7 zijazo", "7 prochains jours", "Próximos 7 dias", "Próximos 7 días", "الأيام السبعة القادمة", "未来 7 天", "अगले 7 दिन", "Nächste 7 Tage", "Iminsi 7 iri imbere"],
    "Bought together": ["Zinazonunuliwa pamoja", "Achetés ensemble", "Comprados juntos", "Comprados juntos", "تُشترى معًا", "一起购买", "साथ में खरीदे गए", "Zusammen gekauft", "Bigurirwa hamwe"],
    "Customers who stopped coming": ["Wateja walioacha kuja", "Clients qui ne viennent plus", "Clientes que deixaram de vir", "Clientes que dejaron de venir", "زبائن توقفوا عن المجيء", "不再来的顾客", "जो ग्राहक अब नहीं आते", "Kunden, die nicht mehr kommen", "Abakiriya batakiza"],
    "Added": ["Imeongezwa", "Ajouté", "Adicionado", "Añadido", "تمت الإضافة", "已添加", "जोड़ा गया", "Hinzugefügt", "Byongewemo"],
    "Speak": ["Ongea", "Parler", "Falar", "Hablar", "تحدث", "说话", "बोलें", "Sprechen", "Vuga"],
    "Expense": ["Matumizi", "Dépense", "Despesa", "Gasto", "مصروف", "支出", "खर्च", "Ausgabe", "Amafaranga yasohotse"],
    "Sugar": ["Sukari", "Sucre", "Açúcar", "Azúcar", "سكر", "糖", "चीनी", "Zucker", "Isukari"],
    "Rice": ["Mchele", "Riz", "Arroz", "Arroz", "أرز", "米", "चावल", "Reis", "Umuceri"],
    "Sold 2 {0}": ["Nimeuza {0} 2", "Vendu 2 {0}", "Vendi 2 {0}", "Vendí 2 {0}", "بعت 2 {0}", "卖了 2 {0}", "2 {0} बेचा", "2 {0} verkauft", "Nagurishije {0} 2"],
    "Sold 2 {0} and 1 {1}, cash": ["Nimeuza {0} 2 na {1} 1, taslimu", "Vendu 2 {0} et 1 {1}, espèces", "Vendi 2 {0} e 1 {1}, dinheiro", "Vendí 2 {0} y 1 {1}, efectivo", "بعت 2 {0} و 1 {1}، نقدا", "卖了 2 {0} 和 1 {1}，现金", "2 {0} और 1 {1} बेचा, नकद", "2 {0} und 1 {1} verkauft, Bargeld", "Nagurishije {0} 2 na {1} 1, amafaranga"],
    "Paid transport 5000": ["Nimelipa usafiri 5000", "Payé transport 5000", "Paguei transporte 5000", "Pagué transporte 5000", "دفعت نقل 5000", "付了车费 5000", "परिवहन पर 5000 खर्च", "5000 für Transport bezahlt", "Nishyuye ubwikorezi 5000"],
    "Received 20 {0}": ["Nimepokea {0} 20", "Reçu 20 {0}", "Recebi 20 {0}", "Recibí 20 {0}", "استلمت 20 {0}", "收到 20 {0}", "20 {0} मिला", "20 {0} erhalten", "Nakiriye {0} 20"],
    "{0} paid 5000": ["{0} amelipa 5000", "{0} a payé 5000", "{0} pagou 5000", "{0} pagó 5000", "دفع {0} 5000", "{0} 付了 5000", "{0} ने 5000 दिया", "{0} hat 5000 bezahlt", "{0} yishyuye 5000"],
    "Tell me in your own words and I fill it in for you": ["Niambie kwa maneno yako nami nakujazia", "Dites-le avec vos mots et je le remplis pour vous", "Diga com as suas palavras e eu preencho para você", "Dímelo con tus palabras y yo lo relleno", "قلها بكلماتك وسأملؤها لك", "用您自己的话告诉我，我来填写", "अपने शब्दों में बताएं, मैं भर दूंगा", "Sag es mit deinen Worten, ich fülle es aus", "Mbwira mu magambo yawe nkuzurize"],
    "Nothing is saved until you check it and finish it yourself.": ["Hakuna kinachohifadhiwa mpaka ukague na umalize mwenyewe.", "Rien n'est enregistré avant que vous ne vérifiiez et terminiez.", "Nada é guardado até você verificar e concluir.", "No se guarda nada hasta que lo revises y lo termines.", "لا يُحفظ شيء حتى تراجعه وتنهيه بنفسك.", "在您检查并完成之前，不会保存任何内容。", "जब तक आप खुद जांचकर पूरा नहीं करते, कुछ सेव नहीं होता।", "Nichts wird gespeichert, bis du es prüfst und abschließt.", "Nta kibikwa utarakireba ngo ukirangize ubwawe."],
    "To speak, tap the microphone on your phone's keyboard.": ["Ili kuongea, gusa maikrofoni kwenye kibodi ya simu yako.", "Pour parler, touchez le micro du clavier de votre téléphone.", "Para falar, toque no microfone do teclado do telefone.", "Para hablar, toca el micrófono del teclado de tu teléfono.", "للتحدث، اضغط على الميكروفون في لوحة مفاتيح هاتفك.", "要说话，请点手机键盘上的麦克风。", "बोलने के लिए फोन के कीबोर्ड पर माइक दबाएं।", "Zum Sprechen tippe auf das Mikrofon deiner Handytastatur.", "Kugira ngo uvuge, kanda mikoro iri kuri klaviye ya telefoni."],
    "I need at least 2 weeks of sales to see what comes next. Keep selling in Tanza and ask me again.": ["Nahitaji angalau wiki 2 za mauzo ili kuona yajayo. Endelea kuuza kwenye Tanza kisha uniulize tena.", "Il me faut au moins 2 semaines de ventes pour prévoir la suite. Continuez à vendre dans Tanza et redemandez-moi.", "Preciso de pelo menos 2 semanas de vendas para prever. Continue a vender no Tanza e pergunte de novo.", "Necesito al menos 2 semanas de ventas para prever. Sigue vendiendo en Tanza y pregúntame otra vez.", "أحتاج إلى أسبوعين من المبيعات على الأقل لأتوقع القادم. واصل البيع في Tanza واسألني مرة أخرى.", "我至少需要 2 周的销售记录才能预测。请继续在 Tanza 销售，然后再问我。", "आगे का अनुमान लगाने के लिए मुझे कम से कम 2 हफ्ते की बिक्री चाहिए। Tanza में बेचते रहें और फिर पूछें।", "Ich brauche mindestens 2 Wochen Verkäufe für eine Vorhersage. Verkaufe weiter in Tanza und frag mich dann wieder.", "Nkeneye nibura ibyumweru 2 by'igurisha kugira ngo mbone ibizaza. Komeza ugurishe muri Tanza wongere umbaze."],
    "I expect about {0} in sales": ["Natarajia mauzo ya takriban {0}", "Je prévois environ {0} de ventes", "Espero cerca de {0} em vendas", "Espero unos {0} en ventas", "أتوقع مبيعات بحوالي {0}", "预计销售额约 {0}", "लगभग {0} की बिक्री की उम्मीद है", "Ich erwarte etwa {0} Umsatz", "Niteze igurisha rigera kuri {0}"],
    "The last 7 days were {0}": ["Siku 7 zilizopita zilikuwa {0}", "Les 7 derniers jours : {0}", "Os últimos 7 dias foram {0}", "Los últimos 7 días fueron {0}", "كانت الأيام السبعة الماضية {0}", "过去 7 天为 {0}", "पिछले 7 दिन {0} रहे", "Die letzten 7 Tage waren {0}", "Iminsi 7 ishize yari {0}"],
    "Your busiest time is {0} around {1}": ["Muda wenye wateja wengi ni {0} saa {1} hivi", "Votre moment le plus chargé : {0} vers {1}", "O seu horário mais movimentado é {0} por volta das {1}", "Tu momento de más ventas es {0} sobre las {1}", "أكثر أوقاتك ازدحامًا {0} حوالي {1}", "最忙的时间是{0} {1} 左右", "सबसे व्यस्त समय {0} को करीब {1} है", "Am meisten los ist {0} gegen {1}", "Igihe ugira abakiriya benshi ni {0} ahagana {1}"],
    "Order these before then: {0}": ["Agiza hizi kabla ya hapo: {0}", "Commandez ceci avant : {0}", "Encomende isto antes: {0}", "Pide esto antes: {0}", "اطلب هذه قبل ذلك: {0}", "请提前订购：{0}", "इन्हें पहले मंगा लें: {0}", "Bestelle vorher: {0}", "Tumiza ibi mbere yaho: {0}"],
    "This is an estimate from the same days in past weeks. Holidays and rain can change it.": ["Haya ni makadirio kutoka siku kama hizo za wiki zilizopita. Sikukuu na mvua vinaweza kubadilisha.", "C'est une estimation d'après les mêmes jours des semaines passées. Les fêtes et la pluie peuvent la changer.", "É uma estimativa pelos mesmos dias das semanas passadas. Feriados e chuva podem mudá-la.", "Es una estimación según los mismos días de semanas pasadas. Los festivos y la lluvia pueden cambiarla.", "هذا تقدير من الأيام نفسها في الأسابيع الماضية. قد تغيّره العطل والمطر.", "这是根据过去几周相同日子的估计。节假日和下雨可能会有影响。", "यह पिछले हफ्तों के उन्हीं दिनों से लगाया अनुमान है। छुट्टियां और बारिश इसे बदल सकती हैं।", "Das ist eine Schätzung aus denselben Tagen der letzten Wochen. Feiertage und Regen können sie ändern.", "Iri ni igereranya rivuye ku minsi nk'iyo y'ibyumweru bishize. Iminsi mikuru n'imvura bishobora kurihindura."],
    "I don't see products that are often bought together yet. I look again after every sale.": ["Bado sioni bidhaa zinazonunuliwa pamoja mara nyingi. Naangalia tena baada ya kila mauzo.", "Je ne vois pas encore de produits souvent achetés ensemble. Je regarde à nouveau après chaque vente.", "Ainda não vejo produtos comprados juntos com frequência. Verifico de novo após cada venda.", "Aún no veo productos que se compren juntos a menudo. Miro otra vez después de cada venta.", "لا أرى بعد منتجات تُشترى معًا كثيرًا. أتحقق مرة أخرى بعد كل عملية بيع.", "还没有发现经常一起购买的产品。每次销售后我会再看。", "अभी ऐसे उत्पाद नहीं दिखे जो अक्सर साथ खरीदे जाते हों। हर बिक्री के बाद मैं फिर देखता हूं।", "Ich sehe noch keine Produkte, die oft zusammen gekauft werden. Ich schaue nach jedem Verkauf wieder.", "Sindabona ibicuruzwa bikunda kugurirwa hamwe. Nongera kureba nyuma ya buri gurisha."],
    "Often bought together": ["Mara nyingi hununuliwa pamoja", "Souvent achetés ensemble", "Muitas vezes comprados juntos", "A menudo comprados juntos", "كثيرًا ما تُشترى معًا", "经常一起购买", "अक्सर साथ खरीदे जाते हैं", "Oft zusammen gekauft", "Bikunda kugurirwa hamwe"],
    "Often bought with this": ["Mara nyingi hununuliwa na hii", "Souvent acheté avec ceci", "Muitas vezes comprado com isto", "A menudo se compra con esto", "كثيرًا ما يُشترى مع هذا", "经常与此一起购买", "इसके साथ अक्सर खरीदा जाता है", "Oft dazu gekauft", "Bikunda kugurwa hamwe n'iki"],
    "{0} sales": ["mauzo {0}", "{0} ventes", "{0} vendas", "{0} ventas", "{0} عمليات بيع", "{0} 笔销售", "{0} बिक्री", "{0} Verkäufe", "amagurisha {0}"],
    "Put them next to each other. When you sell one, I show the other on the sale so you can offer it.": ["Ziweke karibu karibu. Ukiuza moja, nakuonyesha nyingine kwenye mauzo ili umpendekezee mteja.", "Placez-les côte à côte. Quand vous en vendez un, je montre l'autre dans la vente pour que vous le proposiez.", "Coloque-os lado a lado. Quando vende um, mostro o outro na venda para você o oferecer.", "Ponlos uno al lado del otro. Cuando vendes uno, muestro el otro en la venta para que lo ofrezcas.", "ضعها بجانب بعضها. عندما تبيع أحدها أعرض الآخر في عملية البيع لتقترحه.", "把它们放在一起。当您卖其中一个时，我会在销售中显示另一个，方便您推荐。", "इन्हें पास-पास रखें। एक बेचने पर मैं बिक्री में दूसरा दिखाता हूं ताकि आप उसे भी पेश करें।", "Stell sie nebeneinander. Wenn du eines verkaufst, zeige ich im Verkauf das andere, damit du es anbieten kannst.", "Bishyire hamwe. Iyo ugurishije kimwe, nkwereka ikindi ku igurisha kugira ngo ugitange."],
    "Good news: no regular customer has stopped coming. I can only see customers whose name you type when you sell.": ["Habari njema: hakuna mteja wa kawaida aliyeacha kuja. Naona tu wateja unaoandika majina yao unapouza.", "Bonne nouvelle : aucun client régulier n'a cessé de venir. Je ne vois que les clients dont vous écrivez le nom à la vente.", "Boa notícia: nenhum cliente habitual deixou de vir. Só vejo clientes cujo nome você escreve ao vender.", "Buena noticia: ningún cliente habitual dejó de venir. Solo veo a los clientes cuyo nombre escribes al vender.", "خبر جيد: لم يتوقف أي زبون دائم عن المجيء. أرى فقط الزبائن الذين تكتب أسماءهم عند البيع.", "好消息：没有老顾客停止光顾。我只能看到您销售时输入姓名的顾客。", "अच्छी खबर: किसी नियमित ग्राहक ने आना बंद नहीं किया। मैं केवल वही ग्राहक देख सकता हूं जिनका नाम आप बेचते समय लिखते हैं।", "Gute Nachricht: Kein Stammkunde bleibt weg. Ich sehe nur Kunden, deren Namen du beim Verkauf eingibst.", "Inkuru nziza: nta mukiriya usanzwe waretse kuza. Mbona gusa abakiriya wandika amazina yabo ugurisha."],
    "Hello {0}, we miss you at {1}. Come and see what is new. Welcome!": ["Habari {0}, tumekukumbuka hapa {1}. Njoo uone vitu vipya. Karibu!", "Bonjour {0}, vous nous manquez chez {1}. Venez voir les nouveautés. Bienvenue !", "Olá {0}, sentimos a sua falta em {1}. Venha ver as novidades. Bem-vindo!", "Hola {0}, te echamos de menos en {1}. Ven a ver las novedades. ¡Te esperamos!", "مرحبًا {0}، اشتقنا إليك في {1}. تعال وشاهد الجديد. أهلًا بك!", "您好 {0}，{1} 想念您。欢迎来看看新品！", "नमस्ते {0}, {1} में हमें आपकी याद आती है। आइए और नया सामान देखिए। आपका स्वागत है!", "Hallo {0}, wir vermissen dich bei {1}. Komm vorbei und sieh dir das Neue an. Willkommen!", "Muraho {0}, turagukumbuye kuri {1}. Ngwino urebe ibishya. Murakaza neza!"],
    "last came {0} days ago": ["alikuja mara ya mwisho siku {0} zilizopita", "dernière visite il y a {0} jours", "veio há {0} dias", "vino hace {0} días", "آخر زيارة قبل {0} يومًا", "上次来是 {0} 天前", "आखिरी बार {0} दिन पहले आए", "zuletzt vor {0} Tagen hier", "aheruka mu minsi {0} ishize"],
    "spent {0}": ["ametumia {0}", "a dépensé {0}", "gastou {0}", "gastó {0}", "أنفق {0}", "消费 {0}", "{0} खर्च किए", "hat {0} ausgegeben", "yakoresheje {0}"],
    "You don't have permission for this. Ask the owner.": ["Huna ruhusa ya hili. Muulize mwenye biashara.", "Vous n'avez pas la permission. Demandez au propriétaire.", "Você não tem permissão para isto. Pergunte ao dono.", "No tienes permiso para esto. Pregunta al dueño.", "ليس لديك إذن لهذا. اسأل المالك.", "您没有此权限。请询问老板。", "आपको इसकी अनुमति नहीं है। मालिक से पूछें।", "Du hast dafür keine Berechtigung. Frag den Inhaber.", "Nta burenganzira ubifitiye. Baza nyir'ubucuruzi."],
    "This cannot be changed here now.": ["Hili haliwezi kubadilishwa hapa sasa.", "Cela ne peut pas être modifié ici maintenant.", "Isto não pode ser alterado aqui agora.", "Esto no se puede cambiar aquí ahora.", "لا يمكن تغيير هذا هنا الآن.", "现在无法在此更改。", "इसे अभी यहां नहीं बदला जा सकता।", "Das kann hier gerade nicht geändert werden.", "Ibi ntibishobora guhindurwa hano ubu."],
    "I could not find these in your products: {0}": ["Sikuzipata hizi kwenye bidhaa zako: {0}", "Je n'ai pas trouvé ceci dans vos produits : {0}", "Não encontrei isto nos seus produtos: {0}", "No encontré esto en tus productos: {0}", "لم أجد هذه في منتجاتك: {0}", "在您的产品中找不到：{0}", "ये आपके उत्पादों में नहीं मिले: {0}", "Das habe ich in deinen Produkten nicht gefunden: {0}", "Ibi sinabibonye mu bicuruzwa byawe: {0}"],
    "Add the product in Stock first, or write its name the way it is in Stock.": ["Ongeza bidhaa kwenye Stoo kwanza, au andika jina lake kama lilivyo kwenye Stoo.", "Ajoutez d'abord le produit dans Stock, ou écrivez son nom comme dans Stock.", "Adicione primeiro o produto em Stock, ou escreva o nome como está em Stock.", "Añade primero el producto en Stock, o escribe su nombre como está en Stock.", "أضف المنتج في المخزون أولًا، أو اكتب اسمه كما هو في المخزون.", "请先在库存中添加该产品，或按库存中的名称书写。", "पहले स्टॉक में उत्पाद जोड़ें, या उसका नाम वैसे ही लिखें जैसे स्टॉक में है।", "Füge das Produkt zuerst im Lager hinzu oder schreibe den Namen wie im Lager.", "Banza wongere igicuruzwa mu bubiko, cyangwa wandike izina ryacyo uko riri mu bubiko."],
    "Ready. Check it:": ["Tayari. Kagua:", "C'est prêt. Vérifiez :", "Pronto. Verifique:", "Listo. Revísalo:", "جاهز. راجعه:", "已准备好，请检查：", "तैयार है। जांच लें:", "Fertig. Bitte prüfen:", "Byateguwe. Reba:"],
    "Open this sale": ["Fungua mauzo haya", "Ouvrir cette vente", "Abrir esta venda", "Abrir esta venta", "افتح هذا البيع", "打开此销售", "यह बिक्री खोलें", "Diesen Verkauf öffnen", "Fungura iri gurisha"],
    "Open Restock": ["Fungua Ongeza stoo", "Ouvrir Réapprovisionner", "Abrir Repor stock", "Abrir Reponer", "افتح إعادة التخزين", "打开补货", "स्टॉक भरना खोलें", "Nachfüllen öffnen", "Fungura kongera ububiko"],
    "Open this expense": ["Fungua matumizi haya", "Ouvrir cette dépense", "Abrir esta despesa", "Abrir este gasto", "افتح هذا المصروف", "打开此支出", "यह खर्च खोलें", "Diese Ausgabe öffnen", "Fungura aya mafaranga yasohotse"],
    "Open this payment": ["Fungua malipo haya", "Ouvrir ce paiement", "Abrir este pagamento", "Abrir este pago", "افتح هذه الدفعة", "打开此付款", "यह भुगतान खोलें", "Diese Zahlung öffnen", "Fungura ubu bwishyu"],
    "Owes {0} now": ["Anadaiwa {0} sasa", "Doit {0} maintenant", "Deve {0} agora", "Debe {0} ahora", "عليه {0} الآن", "现在欠 {0}", "अभी {0} बाकी है", "Schuldet jetzt {0}", "Afite ideni rya {0} ubu"],
    "This was opened already.": ["Hii imeshafunguliwa.", "Déjà ouvert.", "Isto já foi aberto.", "Esto ya se abrió.", "تم فتح هذا بالفعل.", "已经打开过了。", "यह पहले ही खोला जा चुका है।", "Das wurde schon geöffnet.", "Ibi byamaze gufungurwa."],
    "Allow the microphone to speak to the Assistant.": ["Ruhusu maikrofoni ili uongee na Msaidizi.", "Autorisez le micro pour parler à l'Assistant.", "Permita o microfone para falar com o Assistente.", "Permite el micrófono para hablar con el Asistente.", "اسمح بالميكروفون للتحدث إلى المساعد.", "请允许使用麦克风以便与助手说话。", "सहायक से बोलने के लिए माइक की अनुमति दें।", "Erlaube das Mikrofon, um mit dem Assistenten zu sprechen.", "Emera mikoro kugira ngo uvugane n'Umufasha."],
    "Speaking does not work here now. Type your question.": ["Kuongea hakufanyi kazi hapa sasa. Andika swali lako.", "La voix ne marche pas ici maintenant. Écrivez votre question.", "A fala não funciona aqui agora. Escreva a sua pergunta.", "La voz no funciona aquí ahora. Escribe tu pregunta.", "التحدث لا يعمل هنا الآن. اكتب سؤالك.", "此处暂时无法语音输入。请打字提问。", "यहां अभी बोलना काम नहीं कर रहा। अपना सवाल लिखें।", "Sprechen geht hier gerade nicht. Schreib deine Frage.", "Kuvuga ntibikora hano ubu. Andika ikibazo cyawe."],
    "I did not hear anything. Tap the microphone and try again.": ["Sikusikia chochote. Gusa maikrofoni ujaribu tena.", "Je n'ai rien entendu. Touchez le micro et réessayez.", "Não ouvi nada. Toque no microfone e tente de novo.", "No oí nada. Toca el micrófono e inténtalo otra vez.", "لم أسمع شيئًا. اضغط على الميكروفون وحاول مرة أخرى.", "我没有听到。请点麦克风再试一次。", "कुछ सुनाई नहीं दिया। माइक दबाकर फिर कोशिश करें।", "Ich habe nichts gehört. Tippe auf das Mikrofon und versuche es noch einmal.", "Nta cyo numvise. Kanda mikoro wongere ugerageze."],
    "Suggested replies": ["Majibu yaliyopendekezwa", "Réponses suggérées", "Respostas sugeridas", "Respuestas sugeridas", "ردود مقترحة", "建议回复", "सुझाए गए जवाब", "Vorgeschlagene Antworten", "Ibisubizo byatanzwe"],
    "Thank you. Let me check the payment and I will confirm now.": ["Asante. Naangalia malipo kisha nakuthibitishia sasa hivi.", "Merci. Je vérifie le paiement et je confirme tout de suite.", "Obrigado. Vou verificar o pagamento e confirmo já.", "Gracias. Reviso el pago y te confirmo ahora.", "شكرًا. سأتحقق من الدفع وأؤكد لك الآن.", "谢谢。我查一下付款，马上确认。", "धन्यवाद। मैं भुगतान देखकर अभी पुष्टि करता हूं।", "Danke. Ich prüfe die Zahlung und bestätige gleich.", "Murakoze. Reka ndebe ubwishyu mbemeze nonaha."],
    "Your order is ready.": ["Oda yako iko tayari.", "Votre commande est prête.", "O seu pedido está pronto.", "Tu pedido está listo.", "طلبك جاهز.", "您的订单已准备好。", "आपका ऑर्डर तैयार है।", "Deine Bestellung ist fertig.", "Komande yawe irateguye."],
    "We are preparing your order now. I will tell you when it is ready.": ["Tunaandaa oda yako sasa. Nitakuambia ikiwa tayari.", "Nous préparons votre commande. Je vous préviens quand elle est prête.", "Estamos a preparar o seu pedido. Aviso quando estiver pronto.", "Estamos preparando tu pedido. Te aviso cuando esté listo.", "نحن نجهز طلبك الآن. سأخبرك عندما يصبح جاهزًا.", "我们正在准备您的订单，好了会告诉您。", "हम आपका ऑर्डर तैयार कर रहे हैं। तैयार होने पर बता दूंगा।", "Wir bereiten deine Bestellung vor. Ich sage Bescheid, wenn sie fertig ist.", "Turimo gutegura komande yawe. Nzakubwira niyitegurwa."],
    "Your order is complete. Thank you!": ["Oda yako imekamilika. Asante!", "Votre commande est terminée. Merci !", "O seu pedido está concluído. Obrigado!", "Tu pedido está completo. ¡Gracias!", "اكتمل طلبك. شكرًا!", "您的订单已完成，谢谢！", "आपका ऑर्डर पूरा हो गया। धन्यवाद!", "Deine Bestellung ist abgeschlossen. Danke!", "Komande yawe yarangiye. Murakoze!"],
    "Let me check your order and tell you now.": ["Naangalia oda yako nikuambie sasa hivi.", "Je vérifie votre commande et je vous dis tout de suite.", "Vou verificar o seu pedido e já lhe digo.", "Reviso tu pedido y te digo ahora.", "سأتحقق من طلبك وأخبرك الآن.", "我查一下您的订单，马上告诉您。", "मैं आपका ऑर्डर देखकर अभी बताता हूं।", "Ich prüfe deine Bestellung und sage gleich Bescheid.", "Reka ndebe komande yawe nkubwire nonaha."],
    "Yes, we have: {0}. Which one would you like?": ["Ndiyo, tunazo: {0}. Ungependa ipi?", "Oui, nous avons : {0}. Lequel voulez-vous ?", "Sim, temos: {0}. Qual deseja?", "Sí, tenemos: {0}. ¿Cuál quieres?", "نعم، لدينا: {0}. أيها تريد؟", "有的：{0}。您要哪一种？", "हां, हमारे पास है: {0}। आपको कौन सा चाहिए?", "Ja, wir haben: {0}. Welches möchtest du?", "Yego, dufite: {0}. Urashaka ikihe?"],
    "Yes, we have {0}. The price is {1}. How many would you like?": ["Ndiyo, tuna {0}. Bei ni {1}. Ungependa ngapi?", "Oui, nous avons {0}. Le prix est de {1}. Combien en voulez-vous ?", "Sim, temos {0}. O preço é {1}. Quantos deseja?", "Sí, tenemos {0}. El precio es {1}. ¿Cuántos quieres?", "نعم، لدينا {0}. السعر {1}. كم تريد؟", "有 {0}，价格是 {1}。您要多少？", "हां, हमारे पास {0} है। कीमत {1} है। आपको कितने चाहिए?", "Ja, wir haben {0}. Der Preis ist {1}. Wie viele möchtest du?", "Yego, dufite {0}. Igiciro ni {1}. Urashaka bingahe?"],
    "Sorry, {0} is finished for now.": ["Samahani, {0} imeisha kwa sasa.", "Désolé, {0} est épuisé pour le moment.", "Desculpe, {0} está esgotado de momento.", "Lo siento, {0} está agotado por ahora.", "عذرًا، {0} نفد حاليًا.", "抱歉，{0} 暂时卖完了。", "माफ कीजिए, {0} अभी खत्म है।", "Leider ist {0} gerade ausverkauft.", "Mutubabarire, {0} yashize ubu."],
    "Sorry, {0} is finished for now. We have {1} at {2}. Would you like that?": ["Samahani, {0} imeisha kwa sasa. Tuna {1} kwa {2}. Ungependa hiyo?", "Désolé, {0} est épuisé pour le moment. Nous avons {1} à {2}. Cela vous convient ?", "Desculpe, {0} está esgotado de momento. Temos {1} por {2}. Serve?", "Lo siento, {0} está agotado por ahora. Tenemos {1} a {2}. ¿Te sirve?", "عذرًا، {0} نفد حاليًا. لدينا {1} بسعر {2}. هل يناسبك؟", "抱歉，{0} 暂时卖完了。我们有 {1}，价格 {2}，可以吗？", "माफ कीजिए, {0} अभी खत्म है। हमारे पास {1} {2} में है। क्या वह चलेगा?", "Leider ist {0} gerade ausverkauft. Wir haben {1} für {2}. Möchtest du das?", "Mutubabarire, {0} yashize ubu. Dufite {1} kuri {2}. Urayishaka?"],
    "Sorry, we are closed today. You can send your order now and we will prepare it when we open.": ["Samahani, leo tumefunga. Unaweza kutuma oda sasa nasi tutaiandaa tukifungua.", "Désolé, nous sommes fermés aujourd'hui. Envoyez votre commande et nous la préparerons à l'ouverture.", "Desculpe, hoje estamos fechados. Pode enviar o pedido e preparamos quando abrirmos.", "Lo siento, hoy está cerrado. Puedes enviar tu pedido y lo preparamos al abrir.", "عذرًا، نحن مغلقون اليوم. يمكنك إرسال طلبك الآن وسنجهزه عندما نفتح.", "抱歉，今天不营业。您可以现在下单，我们开门后准备。", "माफ कीजिए, आज हम बंद हैं। आप अभी ऑर्डर भेज सकते हैं, खुलने पर हम तैयार करेंगे।", "Leider haben wir heute geschlossen. Schick deine Bestellung, wir bereiten sie vor, sobald wir öffnen.", "Mutubabarire, uyu munsi turafunze. Ohereza komande yawe tuzayitegura dufunguye."],
    "Today we are open from {0} to {1}. Welcome!": ["Leo tuko wazi kuanzia {0} hadi {1}. Karibu!", "Aujourd'hui nous sommes ouverts de {0} à {1}. Bienvenue !", "Hoje estamos abertos das {0} às {1}. Bem-vindo!", "Hoy abrimos de {0} a {1}. ¡Bienvenido!", "نحن مفتوحون اليوم من {0} إلى {1}. أهلًا بك!", "今天营业时间 {0} 到 {1}，欢迎光临！", "आज हम {0} से {1} तक खुले हैं। आपका स्वागत है!", "Heute haben wir von {0} bis {1} geöffnet. Willkommen!", "Uyu munsi dufunguye kuva {0} kugeza {1}. Murakaza neza!"],
    "You will find us at {0}. Welcome!": ["Tunapatikana {0}. Karibu!", "Vous nous trouverez à {0}. Bienvenue !", "Estamos em {0}. Bem-vindo!", "Nos encuentras en {0}. ¡Bienvenido!", "تجدنا في {0}. أهلًا بك!", "我们在 {0}，欢迎光临！", "हम {0} पर मिलेंगे। आपका स्वागत है!", "Du findest uns hier: {0}. Willkommen!", "Mudusanga {0}. Murakaza neza!"],
    "Yes, we deliver. Please send me your location.": ["Ndiyo, tunaleta. Tafadhali nitumie mahali ulipo.", "Oui, nous livrons. Envoyez-moi votre position s'il vous plaît.", "Sim, entregamos. Envie-me a sua localização, por favor.", "Sí, hacemos entregas. Envíame tu ubicación, por favor.", "نعم، نوصل. من فضلك أرسل لي موقعك.", "可以送货。请发给我您的位置。", "हां, हम डिलीवरी करते हैं। कृपया अपना पता भेजें।", "Ja, wir liefern. Bitte schick mir deinen Standort.", "Yego, turageza ku bakiriya. Nyohereza aho uherereye."],
    "We do not deliver yet, but you can order here and pick it up.": ["Bado hatuleti mizigo, lakini unaweza kuagiza hapa kisha uje kuchukua.", "Nous ne livrons pas encore, mais vous pouvez commander ici et venir chercher.", "Ainda não entregamos, mas pode encomendar aqui e vir buscar.", "Aún no hacemos entregas, pero puedes pedir aquí y recogerlo.", "لا نوصل بعد، لكن يمكنك الطلب هنا واستلامه بنفسك.", "我们暂不送货，但您可以在这里下单并自取。", "हम अभी डिलीवरी नहीं करते, पर आप यहां ऑर्डर देकर खुद ले जा सकते हैं।", "Wir liefern noch nicht, aber du kannst hier bestellen und abholen.", "Ntiturageza ku bakiriya, ariko ushobora gutumiza hano ukaza kubifata."],
    "You can pay here: {0}. Tell me when you have paid.": ["Unaweza kulipa hapa: {0}. Niambie ukishalipa.", "Vous pouvez payer ici : {0}. Dites-moi quand c'est payé.", "Pode pagar aqui: {0}. Avise-me quando pagar.", "Puedes pagar aquí: {0}. Avísame cuando hayas pagado.", "يمكنك الدفع هنا: {0}. أخبرني عندما تدفع.", "您可以付款到：{0}。付款后请告诉我。", "आप यहां भुगतान कर सकते हैं: {0}। भुगतान के बाद बताएं।", "Hier kannst du bezahlen: {0}. Sag Bescheid, wenn du bezahlt hast.", "Ushobora kwishyura hano: {0}. Mbwira umaze kwishyura."],
    "You are welcome! Thank you for buying from us.": ["Karibu sana! Asante kwa kununua kwetu.", "Avec plaisir ! Merci de votre achat.", "De nada! Obrigado por comprar connosco.", "¡De nada! Gracias por comprar con nosotros.", "على الرحب والسعة! شكرًا لشرائك منا.", "不客气！感谢惠顾。", "आपका स्वागत है! हमसे खरीदने के लिए धन्यवाद।", "Gern! Danke für deinen Einkauf.", "Murakaza neza! Murakoze kutugurira."],
    "Hello! Welcome to {0}. How can I help you?": ["Habari! Karibu {0}. Nikusaidie nini?", "Bonjour ! Bienvenue chez {0}. Comment puis-je vous aider ?", "Olá! Bem-vindo a {0}. Como posso ajudar?", "¡Hola! Bienvenido a {0}. ¿En qué puedo ayudarte?", "مرحبًا! أهلًا بك في {0}. كيف أساعدك؟", "您好！欢迎光临 {0}，有什么可以帮您？", "नमस्ते! {0} में आपका स्वागत है। मैं आपकी क्या मदद करूं?", "Hallo! Willkommen bei {0}. Wie kann ich helfen?", "Muraho! Murakaza neza kuri {0}. Nabafasha iki?"],
    "Write a sale the way you say it, for example: Sold 2 sugar and 1 rice, cash. The Assistant fills it in and you finish it.": ["Andika mauzo kama unavyoongea, mfano: Nimeuza sukari 2 na mchele 1, taslimu. Msaidizi anajaza nawe unamalizia.", "Écrivez une vente comme vous la dites, par exemple : Vendu 2 sucre et 1 riz, espèces. L'Assistant la remplit et vous la terminez.", "Escreva uma venda como a diz, por exemplo: Vendi 2 açúcar e 1 arroz, dinheiro. O Assistente preenche e você conclui.", "Escribe una venta como la dices, por ejemplo: Vendí 2 azúcar y 1 arroz, efectivo. El Asistente la rellena y tú la terminas.", "اكتب البيع كما تقوله، مثلًا: بعت 2 سكر و 1 أرز، نقدا. المساعد يملؤه وأنت تنهيه.", "像说话一样写下销售，例如：卖了 2 糖 和 1 米，现金。助手会填写，由您完成。", "बिक्री वैसे ही लिखें जैसे बोलते हैं, जैसे: 2 चीनी और 1 चावल बेचा, नकद। सहायक भर देता है और आप पूरा करते हैं।", "Schreib einen Verkauf, wie du ihn sagst, zum Beispiel: 2 Zucker und 1 Reis verkauft, Bargeld. Der Assistent füllt ihn aus und du schließt ihn ab.", "Andika igurisha uko urivuga, urugero: Nagurishije isukari 2 na umuceri 1, amafaranga. Umufasha araryuzuza ukarirangiza."],
    "Write an expense the same way, for example: Paid transport 5000.": ["Andika matumizi vivyo hivyo, mfano: Nimelipa usafiri 5000.", "Écrivez une dépense de la même façon, par exemple : Payé transport 5000.", "Escreva uma despesa da mesma forma, por exemplo: Paguei transporte 5000.", "Escribe un gasto igual, por ejemplo: Pagué transporte 5000.", "اكتب المصروف بالطريقة نفسها، مثلًا: دفعت نقل 5000.", "支出也这样写，例如：付了车费 5000。", "खर्च भी ऐसे ही लिखें, जैसे: परिवहन पर 5000 खर्च।", "Schreib eine Ausgabe genauso, zum Beispiel: 5000 für Transport bezahlt.", "Andika amafaranga yasohotse kimwe, urugero: Nishyuye ubwikorezi 5000."],
    "Shopping list": ["Orodha ya manunuzi", "Liste de courses", "Lista de compras", "Lista de compras", "قائمة التسوق", "购物清单", "खरीदारी की सूची", "Einkaufsliste", "Urutonde rwo guhaha"],
    "Write what you need. See which shop has it and the total.": ["Andika unachohitaji. Ona duka lipi linacho na jumla yake.", "Écrivez ce qu'il vous faut. Voyez quel magasin l'a et le total.", "Escreva o que precisa. Veja qual loja tem e o total.", "Escribe lo que necesitas. Mira qué tienda lo tiene y el total.", "اكتب ما تحتاجه. شاهد أي متجر لديه ذلك والمجموع.", "写下您需要的东西，看看哪家店有以及总价。", "जो चाहिए लिखें। देखें किस दुकान में है और कुल कितना होगा।", "Schreib auf, was du brauchst. Sieh, welcher Laden es hat und was es kostet.", "Andika ibyo ukeneye. Reba iduka ribifite n'igiteranyo."],
    "What do you need?": ["Unahitaji nini?", "De quoi avez-vous besoin ?", "Do que precisa?", "¿Qué necesitas?", "ماذا تحتاج؟", "您需要什么？", "आपको क्या चाहिए?", "Was brauchst du?", "Ukeneye iki?"],
    "e.g. 2 sugar, 1 rice, 3 soap": ["mfano: sukari 2, mchele 1, sabuni 3", "ex. 2 sucre, 1 riz, 3 savon", "ex.: 2 açúcar, 1 arroz, 3 sabão", "p. ej. 2 azúcar, 1 arroz, 3 jabón", "مثلًا: 2 سكر، 1 أرز، 3 صابون", "例如：2 糖，1 米，3 肥皂", "जैसे: 2 चीनी, 1 चावल, 3 साबुन", "z. B. 2 Zucker, 1 Reis, 3 Seife", "urugero: isukari 2, umuceri 1, isabune 3"],
    "Find the best shop": ["Tafuta duka bora", "Trouver le meilleur magasin", "Encontrar a melhor loja", "Buscar la mejor tienda", "ابحث عن أفضل متجر", "找到最合适的店", "सबसे अच्छी दुकान खोजें", "Besten Laden finden", "Shaka iduka ryiza"],
    "Write what you need first.": ["Andika kwanza unachohitaji.", "Écrivez d'abord ce qu'il vous faut.", "Escreva primeiro o que precisa.", "Escribe primero lo que necesitas.", "اكتب أولًا ما تحتاجه.", "请先写下您需要的东西。", "पहले लिखें कि आपको क्या चाहिए।", "Schreib zuerst auf, was du brauchst.", "Banza wandike ibyo ukeneye."],
    "No shop has these now. Try other words, or one product on each line.": ["Hakuna duka lenye hizi sasa. Jaribu maneno mengine, au bidhaa moja kila mstari.", "Aucun magasin n'a cela maintenant. Essayez d'autres mots, ou un produit par ligne.", "Nenhuma loja tem isto agora. Tente outras palavras, ou um produto por linha.", "Ninguna tienda tiene esto ahora. Prueba otras palabras, o un producto por línea.", "لا يوجد متجر لديه هذه الآن. جرّب كلمات أخرى أو منتجًا واحدًا في كل سطر.", "现在没有店有这些。请换个词，或每行写一个产品。", "अभी किसी दुकान में ये नहीं हैं। दूसरे शब्द आजमाएं, या हर लाइन में एक उत्पाद लिखें।", "Kein Laden hat das gerade. Versuch andere Wörter oder ein Produkt pro Zeile.", "Nta duka rifite ibi ubu. Gerageza andi magambo, cyangwa igicuruzwa kimwe ku murongo."],
    "Has everything": ["Lina vyote", "A tout", "Tem tudo", "Tiene todo", "لديه كل شيء", "全部都有", "सब कुछ है", "Hat alles", "Rifite byose"],
    "{0} of {1} products": ["bidhaa {0} kati ya {1}", "{0} produits sur {1}", "{0} de {1} produtos", "{0} de {1} productos", "{0} من {1} منتجات", "{1} 件中有 {0} 件", "{1} में से {0} उत्पाद", "{0} von {1} Produkten", "ibicuruzwa {0} kuri {1}"],
    "Not found here: {0}": ["Havipo hapa: {0}", "Pas trouvé ici : {0}", "Não há aqui: {0}", "No está aquí: {0}", "غير موجود هنا: {0}", "这里没有：{0}", "यहां नहीं मिला: {0}", "Hier nicht gefunden: {0}", "Ntibibonetse hano: {0}"],
    "Put in basket": ["Weka kwenye kikapu", "Mettre au panier", "Pôr no cesto", "Poner en la cesta", "ضع في السلة", "放入购物篮", "टोकरी में डालें", "In den Korb", "Shyira mu gitebo"],
    "Your list is in the basket. Check it and send the order.": ["Orodha yako iko kwenye kikapu. Kagua kisha utume oda.", "Votre liste est dans le panier. Vérifiez et envoyez la commande.", "A sua lista está no cesto. Verifique e envie o pedido.", "Tu lista está en la cesta. Revísala y envía el pedido.", "قائمتك في السلة. راجعها وأرسل الطلب.", "您的清单已放入购物篮。请检查后发送订单。", "आपकी सूची टोकरी में है। जांचकर ऑर्डर भेजें।", "Deine Liste ist im Korb. Prüfe sie und schick die Bestellung ab.", "Urutonde rwawe ruri mu gitebo. Rurebe wohereze komande."],
    "{0} of {1} products are in the basket. The others are finished now.": ["Bidhaa {0} kati ya {1} ziko kwenye kikapu. Nyingine zimeisha sasa.", "{0} produits sur {1} sont dans le panier. Les autres sont épuisés.", "{0} de {1} produtos estão no cesto. Os outros esgotaram.", "{0} de {1} productos están en la cesta. Los demás se agotaron.", "{0} من {1} منتجات في السلة. الباقي نفد الآن.", "{1} 件中有 {0} 件已放入购物篮，其他的已卖完。", "{1} में से {0} उत्पाद टोकरी में हैं। बाकी अभी खत्म हैं।", "{0} von {1} Produkten sind im Korb. Die anderen sind ausverkauft.", "Ibicuruzwa {0} kuri {1} biri mu gitebo. Ibindi byashize."]
  }/*END*/;
  function trIn(L, s) { var i = LG.indexOf(L), r = TR[s]; return i >= 0 && r && r[i] || s; }
  function fill(s, a) { return s.replace(/\{(\d)\}/g, function (m, i) { var v = a[+i]; return v == null ? "" : v; }); }

  /* ---------- words and numbers ---------- */
  var NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, twenty: 20, half: .5, quarter: .25,
    moja: 1, mmoja: 1, kimoja: 1, limoja: 1, mbili: 2, wawili: 2, viwili: 2, mawili: 2, tatu: 3, vitatu: 3, matatu: 3, mitatu: 3, nne: 4, vinne: 4, manne: 4, tano: 5, vitano: 5, matano: 5, sita: 6, saba: 7, nane: 8, tisa: 9, kumi: 10, ishirini: 20, nusu: .5, robo: .25,
    un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, sept: 7, huit: 8, neuf: 9, dix: 10, demi: .5,
    um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10,
    uno: 1, una: 1, dos: 2, cuatro: 4, siete: 7, ocho: 8, nueve: 9, diez: 10, medio: .5, media: .5,
    ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, halb: .5,
    rimwe: 1, kabiri: 2, gatatu: 3, kane: 4, gatanu: 5, "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "½": .5, "¼": .25, "¾": .75 };
  var SCALE = { mia: 100, hundred: 100, cent: 100, elfu: 1000, thousand: 1000, mille: 1000, mil: 1000, tausend: 1000, laki: 100000, lakh: 100000, million: 1e6, milioni: 1e6, "हज़ार": 1000, "हजार": 1000 };
  var UNIT = { kg: "kg", kgs: "kg", kilo: "kg", kilos: "kg", kilogram: "kg", g: "g", gm: "g", gram: "g", grams: "g", gramu: "g", l: "l", lt: "l", ltr: "l", lita: "l", litre: "l", litres: "l", liter: "l", liters: "l", litro: "l", litros: "l", ml: "ml", m: "m", cm: "cm" };
  function low(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[०-९]/g, function (c) { return c.charCodeAt(0) - 2406; })
      .replace(/(\d)[, ](?=\d{3}(?!\d))/g, "$1").replace(/(\d),(\d{1,2})(?!\d)/g, "$1.$2").replace(/dawa ya meno/g, "toothpaste").replace(/[’'`]/g, "").replace(/(\d)\s*[个袋瓶包盒箱]/g, "$1 ").replace(/了/g, " ").replace(/，|、|；|;|\n|،/g, ",");
  }
  /* -> [{w:"sugar"} | {n:2} | {z:"1kg", n:1, u:"kg"}] */
  function toks(s) {
    var raw = low(s).replace(/([一-鿿])(\d)/g, "$1 $2").replace(/(\d)([一-鿿])/g, "$1 $2").replace(/([一-鿿])([a-z])/g, "$1 $2").replace(/([½¼¾])/g, " $1 ").replace(/[()!?:"“”*×\/_-]/g, " ").replace(/\.(?!\d)/g, " ").split(/\s+/).filter(Boolean), out = [];
    raw.forEach(function (w) {
      var m = w.match(/^x?(\d+(?:\.\d+)?)([a-z]*)$/);
      if (m) {
        if (m[2] === "k") return out.push({ n: m[1] * 1000 });
        if (UNIT[m[2]]) return out.push({ z: +m[1] + UNIT[m[2]], n: +m[1], u: UNIT[m[2]] });
        if (!m[2] || m[2] === "x" || m[2] === "pcs" || m[2] === "pc") return out.push({ n: +m[1] });
      }
      var p = out[out.length - 1];
      if (SCALE[w]) { if (p && p.n != null && !p.z && !p.sc) { p.n *= SCALE[w]; p.sc = 1; } else out.push({ n: SCALE[w], open: SCALE[w], sc: 1 }); return; }
      if (NUM[w] != null) {
        if (p && p.open) { p.n = p.n - p.open + p.open * NUM[w]; p.open = 0; return; }
        return out.push({ n: NUM[w], wd: 1 });
      }
      if (UNIT[w]) { if (p && p.n != null && !p.z && !p.sc) { p.z = p.n + UNIT[w]; p.u = UNIT[w]; } else out.push({ unit: UNIT[w] }); return; }
      out.push({ w: w });
    });
    /* "elfu 5", and "elfu tano mia tano" = 5500 */
    for (var i = 0; i < out.length - 1; i++) {
      var a = out[i], b = out[i + 1];
      if (a.open && b.n != null && !b.z && !b.sc) { a.n = a.open * b.n; a.open = 0; out.splice(i + 1, 1); i--; continue; }
      if (a.sc && b.sc && b.n < a.n) { a.n += b.n; out.splice(i + 1, 1); i--; }
    }
    return out;
  }
  var STOP = {};
  ("a an the of and to for my our some please at in on by with x pcs pc piece pieces kila kwa ya za wa la cha vya na ni hii nimeuza nauza uza tumeuza sold sell selling sale nime de du des le les la el los las et y e o os as do da dos das der die das und von zu mit ai j jai i we have today leo now sasa vendu vends vendi vendo vendido vendimos vendemos verkauft verkaufe habe ich nagurishije kandi bya cya add put ongeza weka received receive restock bought got nimepokea pokea nimenunua stoo stock ingiza recu achete recebi comprei recibi compre erhalten gekauft nakiriye naguze en au aux piece vipande kipande worth thamani").split(" ").forEach(function (w) { STOP[w] = 1; });
  /* containers count only when they are in the product's own name ("school bag"), or name the pack that is sold */
  var SOFT = {};
  "bottle bottles chupa packet packets pakiti tin tins kopo mfuko mifuko gunia bag bags box boxes boksi carton cartons katoni crate crates kreti tray trei dozen dazani".split(" ").forEach(function (w) { SOFT[w] = 1; });
  var MORE = { biskuti: "biscuit", pipi: "sweets", kiberiti: "matches", mshumaa: "candle", mishumaa: "candle", betri: "battery", nyanya: "tomato", kitunguu: "onion", vitunguu: "onion", viazi: "potato", ndizi: "banana", chungwa: "orange", machungwa: "orange", embe: "mango", maembe: "mango", tofaa: "apple", kalamu: "pen", daftari: "notebook", kahawa: "coffee", asali: "honey", siagi: "butter", karanga: "groundnuts", mahindi: "maize", njegere: "peas", dengu: "lentils", tambi: "spaghetti", ndoo: "bucket", sahani: "plate", sufuria: "pot", shati: "shirt", suruali: "trousers", gauni: "dress", kofia: "hat", mswaki: "toothbrush", huile: "oil", lait: "milk", pain: "bread", savon: "soap", eau: "water", sel: "salt", oeuf: "egg", oeufs: "egg", farine: "flour", aceite: "oil", leche: "milk", pan: "bread", jabon: "soap", huevos: "egg", harina: "flour", oleo: "oil", leite: "milk", pao: "bread", sabao: "soap", ovos: "egg", farinha: "flour", milch: "milk", brot: "bread", seife: "soap", eier: "egg", mehl: "flour", amata: "milk", umugati: "bread", isabune: "soap", amagi: "egg", "चीनी": "sugar", "चावल": "rice", "दूध": "milk", "साबुन": "soap", "糖": "sugar", "米": "rice", "肥皂": "soap", "سكر": "sugar", "أرز": "rice", "صابون": "soap" };
  function syn(w) { var S = window.AS_SYN || {}; return Object.prototype.hasOwnProperty.call(S, w) ? S[w] : Object.prototype.hasOwnProperty.call(MORE, w) ? MORE[w] : ""; }
  function same(a, b) { /* a: a word of the product's name, b: a typed word */
    if (a === b) return true; if (b.length < 3 || a.length < 3) return false;
    var a1 = a.replace(/e?s$/, ""), b1 = b.replace(/e?s$/, ""); if (a1.length > 2 && a1 === b1) return true;
    return b.length >= 4 && (a.indexOf(b) === 0 || (a.length >= 4 && b.indexOf(a) === 0));
  }
  var nameC = {};
  function nameT(n) { return nameC[n] || (nameC[n] = toks(n)); }
  /* how well a name fits the typed words: number of words found, then how little of the name is left over */
  function score(name, seg) {
    var N = nameT(name), hits = 0, soft = 0, left = 0, size = false, used = {};
    var words = []; seg.forEach(function (t) { if (t.w && !STOP[t.w]) words.push(t.w); });
    if (!words.length) return null;
    words.forEach(function (w) {
      var alt = [w]; if (syn(w)) alt = alt.concat(syn(w).split(" "));
      var need = syn(w) ? syn(w).split(" ").length : 1, got = 0, direct = false;
      N.forEach(function (t, i) { if (!t.w || used[i]) return; if (same(t.w, w)) { direct = true; used[i] = 1; } else if (alt.slice(1).some(function (s) { return same(t.w, s); })) { got++; used[i] = 1; } });
      if (direct || got >= need) hits++; else if (got) hits += .5; else if (SOFT[w]) soft++; else if (/[^\x00-\x7f]/.test(w) && low(name).indexOf(w) >= 0) hits++;
    });
    if (!hits) return null;
    N.forEach(function (t, i) { if (t.w && !used[i] && !STOP[t.w]) left++; if (t.z && seg.some(function (s) { return s.z === t.z; })) size = t.z; });
    return { hits: hits, miss: words.length - hits - soft, left: left, size: size, v: hits * 10 + (size ? 6 : 0) - left };
  }
  /* list: [{name, ...}] -> best first; same: the ones that fit equally well */
  function best(list, seg, rank) {
    var ex = seg.filter(function (t) { return t.w && t.w[0] === "§"; })[0]; if (ex && list[+ex.w.slice(1)]) { ex = list[+ex.w.slice(1)]; return { x: ex, s: { hits: 1, miss: 0, left: 0, size: false }, alts: [ex] }; }
    var L = []; list.forEach(function (x) { var s = score(x.name, seg); if (s && s.hits > s.miss) L.push({ x: x, s: s, r: rank ? rank(x) : 0 }); });
    if (!L.length) return null;
    L.sort(function (a, b) { return (b.s.hits - a.s.hits) || ((b.s.size ? 1 : 0) - (a.s.size ? 1 : 0)) || (b.r - a.r) || (a.s.left - b.s.left); });
    var top = L[0]; return { x: top.x, s: top.s, alts: L.filter(function (l) { return l.s.hits === top.s.hits && !!l.s.size === !!top.s.size; }).map(function (l) { return l.x; }) };
  }
  /* one text -> parts of one product each: by commas and "and", then by the numbers ("2 sugar 1 rice", "sugar 2 rice 1") */
  var AND = /\s*(?:,|\+|&|\s(?:and|na|et|y|und|kandi|plus|then|halafu|pia|और|و)\s|和)\s*/;
  function parts(text, names) {
    var out = [], tx = low(text);
    (names || []).map(function (n, i) { return [low(n).trim(), i]; }).filter(function (x) { return x[0].length > 2; }).sort(function (a, b) { return b[0].length - a[0].length; }).forEach(function (x) {
      var at = 0, k; while ((k = tx.indexOf(x[0], at)) >= 0) { var e = k + x[0].length, ok = (!k || /[^\p{L}\d§]/u.test(tx[k - 1])) && (e >= tx.length || /[^\p{L}\d]/u.test(tx[e])); if (ok) { tx = tx.slice(0, k) + " §" + x[1] + " " + tx.slice(e); at = k + 3; } else at = k + 1; }
    });
    tx.split(AND).forEach(function (s) {
      var t = toks(s); if (!t.length) return;
      var plain = function (x) { return x.n != null && !x.z; }, first = t.filter(function (x) { return x.n != null || (x.w && !STOP[x.w]); })[0];
      if (t.filter(plain).length < 2) { out.push(t); return; }
      var lead = !!(first && plain(first)), cur = [];
      t.forEach(function (x) {
        if (lead) { if (plain(x) && cur.some(function (c) { return c.w && !STOP[c.w]; })) { out.push(cur); cur = []; } cur.push(x); }
        else { cur.push(x); if (plain(x)) { out.push(cur); cur = []; } }
      });
      if (cur.length) out.push(cur);
    });
    return out;
  }
  function hasWords(seg) { return seg.some(function (t) { return t.w && !STOP[t.w]; }); }
  function wordsOf(seg) { return seg.map(function (t) { return t.w && !STOP[t.w] ? t.w : t.z || ""; }).filter(Boolean).join(" "); }
  /* the amount in a part: a size that is in the product's own name ("sugar 1kg") is not an amount */
  function qtyOf(seg, size) {
    var q = null; seg.forEach(function (t) { if (q == null && t.n != null && !(t.z && t.z === size)) q = t.n; });
    if (q != null && seg.some(function (t) { return t.w === "dozen" || t.w === "dazani"; })) q *= 12;
    return q;
  }
  var PACKW = { carton: "carton", cartons: "carton", katoni: "carton", box: "box", boxes: "box", boksi: "box", crate: "crate", crates: "crate", kreti: "crate", bag: "bag", bags: "bag", gunia: "bag", mfuko: "bag", packet: "packet", packets: "packet", pakiti: "packet", tray: "tray", trei: "tray", dozen: "dozen", dazani: "dozen" };

  /* ---------- "sold 2 sugar and 1 rice", "paid transport 5000", … ---------- */
  function has(list, s) { var t = " " + s.replace(/[.,!:]/g, " ").replace(/\s+/g, " ") + " "; return list.some(function (w) { return /[^\x00-\x7f]/.test(w) ? t.indexOf(w) >= 0 : t.indexOf(" " + w + " ") >= 0; }); }
  function wl(s) { return s.split("|"); }
  var V_SALE = wl("sold|sell|nimeuza|nauza|uza|tumeuza|vendu|vends|vendi|vendo|vendido|vendimos|vendemos|verkauft|verkaufe|nagurishije|بعت|卖|बेचा|बेची|बेचे");
  var V_IN = wl("received|receive|restock|restocked|add stock|bought|got|nimepokea|pokea|nimenunua|ongeza stoo|ingiza|recu|achete|recebi|comprei|recibi|compre|erhalten|gekauft|nakiriye|naguze|استلمت|اشتريت|收到|进货|खरीदा|मिला");
  var V_PAY = wl("paid|pays|amelipa|kalipa|amenilipa|paye|pago|pagou|bezahlt|yishyuye|دفع|付|दिया|चुकाया");
  var V_EXP = wl("expense|spent|paid|pay|bought|matumizi|nimelipa|nimetumia|nimenunua|lipa|tumelipa|gharama|depense|paye|achete|gaste|pague|gasto|gastei|paguei|despesa|ausgegeben|bezahlt|ausgabe|nishyuye|nakoresheje|صرفت|دفعت|مصروف|花|付|支出|खर्च");
  var ASK = /\?|？|؟|^(how|what|which|who|when|where|why|did|do|does|show|compare|can|je|nini|nani|lini|nifanyeje|jinsi|onyesha|linganisha|que|quel|quelle|qui|comment|como|cual|quien|wie|was|wer|wo)\s|ngapi|kiasi gani|bei gani|combien|cuanto|quanto|wie viel|angahe|多少|怎么|कितन|कैसे|كم/;
  var CATW = [["Taxes & licences", "tax|taxes|tra|leseni|licence|license|ushuru|kodi ya serikali|impot|impots|imposto|impuesto|steuer|ضريبة|税|umusoro"], ["Wages", "wage|wages|salary|mshahara|mishahara|salaire|salario|salaire|lohn|gehalt|راتب|工资|वेतन|umushahara"],
    ["Rent", "rent|kodi|pango|loyer|aluguel|renda|alquiler|miete|ايجار|إيجار|房租|किराया|ubukode"], ["Electricity & water", "electricity|electric|umeme|luku|water|maji|electricite|eau|luz|agua|electricidad|eletricidade|strom|wasser|كهرباء|ماء|电费|水费|बिजली|पानी|amashanyarazi|amazi"],
    ["Transport", "transport|nauli|usafiri|bodaboda|boda|taxi|bus|delivery|transporte|نقل|运费|车费|परिवहन|ubwikorezi"], ["Phone & internet", "airtime|bundle|vocha|internet|bando|phone|simu|credit telephonique|recarga|telefon|انترنت|话费|网费|इंटरनेट|मोबाइल"],
    ["Repairs", "repair|repairs|fundi|matengenezo|reparation|reparo|reparacion|reparatur|اصلاح|维修|मरम्मत|gusana"], ["Fuel", "fuel|petrol|diesel|petroli|dizeli|essence|gasolina|combustivel|benzin|وقود|油费|पेट्रोल|lisansi"],
    ["Security", "security|mlinzi|ulinzi|gardien|guarda|seguridad|wachmann|umuzamu"], ["Packaging", "packaging|vifungashio|emballage|embalagem|embalaje|verpackung"], ["Cleaning supplies", "cleaning|usafi|nettoyage|limpeza|limpieza|reinigung|isuku"], ["Casual labour", "labour|labor|kibarua|vibarua"]];
  var MWORD = [["mobile", "mpesa|m pesa|mobile money|mobile|tigopesa|tigo pesa|airtel money|airtel|halopesa|mixx|momo|kwa simu"], ["credit", "credit|on credit|mkopo|kwa mkopo|deni|kwa deni|a credit|fiado|a prazo|auf kredit|ideni|بالدين|赊账|उधार"], ["bank", "bank|card|benki|kadi|carte|cartao|tarjeta|karte|بطاقة|刷卡"], ["merchant", "lipa namba|merchant"], ["cash", "cash|taslimu|keshi|especes|dinheiro|efectivo|bargeld|نقدا|现金|नकद|amafaranga"]];
  function clean(s, words) { var t = " " + s.replace(/\s+/g, " ") + " "; words.slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (w) { if (/[^\x00-\x7f]/.test(w)) t = t.split(w).join(" "); else t = t.replace(new RegExp("([ ,])" + w + "(?=[ ,.!])", "g"), "$1"); }); return t.trim(); }
  function amountIn(s) { var m = null; toks(s).forEach(function (t) { if (t.n != null && !t.z && (m == null || t.n > m)) m = t.n; }); return m; }
  /* env: {products, sold(id), staff:[{id,name}], debtors:[{name,owed}], cats:[…], may(what)} */
  function parse(text, env) {
    var s = low(text).replace(/m-pesa/g, "mpesa").trim(); if (!s || ASK.test(s) || s.length > 400) return null;
    var amt = amountIn(s), i;
    /* a customer who owes pays */
    if (amt && has(V_PAY, s) && env.may("debts")) {
      var d = env.debtors.filter(function (x) { var n = low(x.name).trim(); return n.length > 1 && has([n], s); }).sort(function (a, b) { return b.name.length - a.name.length; })[0];
      if (d) return { kind: "debt", name: d.name, owed: d.owed, amount: amt };
    }
    var sale = has(V_SALE, s), inn = !sale && has(V_IN, s);
    if (sale || inn) {
      var method = "", cust = "", body = s;
      if (sale) {
        for (i = 0; i < MWORD.length; i++) if (has(wl(MWORD[i][1]), s)) { method = MWORD[i][0]; body = clean(body, wl(MWORD[i][1])); break; }
        var cm = String(text).match(/(?:^|\s)(?:to|for|kwa|à|para|an|für|kuri)\s+(\p{Lu}[\p{L}'-]+(?:\s+\p{Lu}[\p{L}'-]+)?)/u);
        if (cm && !MWORD.some(function (m) { return has(wl(m[1]), low(cm[1])); }) && !best(env.products, toks(cm[1]))) { cust = cm[1]; body = body.replace(low(cust), " "); }
      }
      body = clean(body, sale ? V_SALE : V_IN);
      var lines = [], miss = [];
      parts(body, env.products.map(function (p) { return p.name; })).forEach(function (seg) {
        if (!hasWords(seg)) return;
        var b = best(env.products, seg, function (p) { return env.sold(p.id); });
        if (!b) { miss.push(wordsOf(seg)); return; }
        var p = b.x, q = qtyOf(seg, b.s.size), pk = null, money = false;
        var pw = seg.map(function (t) { return t.w && PACKW[t.w]; }).filter(Boolean)[0];
        if (pw) (p.packs || []).forEach(function (o, k) { if (pk == null) { var u = low(o.u).trim().split(/\s+/)[0]; if ((PACKW[u] || u) === pw) pk = k; } });
        if (sale && q != null && q >= 100 && p.price > 0 && q >= p.price * .5) { var r = q / p.price; if (p.weighed) { q = Math.round(r * 1000) / 1000; money = true; } else if (Math.abs(r - Math.round(r)) < 1e-6) { q = Math.round(r); money = true; } else q = 1; }
        if (q != null && q % 1 && !p.weighed && !pw) q = Math.max(1, Math.round(q));
        lines.push({ id: p.id, q: q == null ? 1 : q, noq: q == null, pk: pk, alts: b.alts.map(function (a) { return a.id; }).slice(0, 8), money: money });
      });
      var firstV = has(sale ? V_SALE : V_IN, s.split(/\s+/).slice(0, 3).join(" "));
      if (lines.length && (lines.some(function (l) { return !l.noq; }) || (sale && firstV))) {
        if (sale && env.may("sell")) return { kind: "sale", lines: lines, miss: miss, method: method, customer: cust };
        if (inn && env.may("stock")) return { kind: "stock", lines: lines.slice(0, 1), miss: miss };
        return { kind: "no" };
      }
      if (sale && miss.length && amt) return { kind: "none", miss: miss };
    }
    if (amt && has(V_EXP, s)) {
      if (!env.may("expenses")) return { kind: "no" };
      var cat = ""; for (i = 0; i < CATW.length && !cat; i++) if (env.cats.indexOf(CATW[i][0]) >= 0 && has(wl(CATW[i][1]), s)) cat = CATW[i][0];
      var st = env.staff.filter(function (x) { var n = low(x.name).trim(); return n.length > 1 && (has([n], s) || has([n.split(" ")[0]], s)); })[0];
      if (st && !cat && env.cats.indexOf("Wages") >= 0) cat = "Wages";
      return { kind: "expense", amount: amt, category: cat, staffId: cat === "Wages" && st ? st.id : "", note: String(text).trim().slice(0, 120) };
    }
    return null;
  }

  /* ---------- replies to a customer, in the language the customer wrote ---------- */
  var LW = { sw: "habari mambo hujambo naomba nataka ninataka mna kuna iko ipo bei gani ngapi kiasi asante mnafungua mnafunga saa wapi mnaleta oda yangu je ni ya kwa hii nimelipa tayari sawa hamjambo shikamoo", en: "hello hi do you have how much price is the what where open close deliver my order thanks thank please want need available when can i", fr: "bonjour salut avez vous combien prix est ou ouvert livrez ma commande merci je veux voudrais quand du le la", es: "hola tienen tiene cuanto precio donde abierto entregan mi pedido gracias quiero necesito cuando el esta", pt: "ola tem quanto preco onde aberto entregam meu pedido obrigado obrigada quero preciso quando o esta voces", de: "hallo haben sie wie viel preis wo offen liefern meine bestellung danke ich mochte wann ist der", rw: "muraho mwiriwe mufite angahe igiciro he murakoze ndashaka komande yanjye mufungura ryari ni" };
  function langOf(text, dflt) {
    var t = String(text || ""); if (/[一-鿿]/.test(t)) return "zh"; if (/[ऀ-ॿ]/.test(t)) return "hi"; if (/[؀-ۿ]/.test(t)) return "ar";
    var ws = low(t).replace(/[?!.,]/g, " ").split(/\s+/), top = "", n = 0;
    Object.keys(LW).forEach(function (L) { var W = " " + LW[L] + " ", c = 0; ws.forEach(function (w) { if (w && W.indexOf(" " + w + " ") >= 0) c++; }); if (c > n || (c === n && c && L === dflt)) { n = c; top = L; } });
    return top || dflt;
  }
  var R_HI = wl("hi|hello|hey|habari|mambo|hujambo|hamjambo|salama|shikamoo|bonjour|salut|hola|ola|hallo|muraho|mwiriwe|good morning|good evening|مرحبا|السلام|你好|नमस्ते"),
    R_TH = wl("thanks|thank you|thank|asante|asanteni|merci|gracias|obrigado|obrigada|danke|murakoze|شكرا|谢谢|धन्यवाद"),
    R_OPEN = wl("open|close|closed|closing|hours|mnafungua|mmefungua|mnafunga|mmefunga|saa ngapi|ouvert|fermez|heures|abierto|abren|cierran|horario|aberto|abrem|fecham|offen|geoffnet|offnungszeiten|mufungura|مفتوح|营业|开门|खुला|बंद"),
    R_WHERE = wl("where|location|located|address|wapi|mko wapi|mahali|ou etes|adresse|donde|direccion|onde|endereco|wo|hehe|اين|أين|عنوان|哪里|地址|कहाँ|कहां|पता"),
    R_DEL = wl("deliver|delivery|delivered|mnaleta|mleta|kuletewa|niletee|livrez|livraison|entregan|entrega|entregam|envio|liefern|lieferung|muzana|توصيل|送货|配送|डिलीवरी"),
    R_PAY = wl("how to pay|can i pay|pay with|lipa namba|nilipe|nalipaje|nilipaje|namba ya kulipa|mpesa|payer|paiement|pagar|pago|bezahlen|kwishyura|الدفع|付款|भुगतान"),
    R_ORD = wl("my order|order ready|oda yangu|mzigo wangu|ma commande|mi pedido|meu pedido|meine bestellung|komande yanjye|طلبي|我的订单|मेरा ऑर्डर"),
    R_PAID = wl("i paid|i have paid|nimelipa|nimeshalipa|jai paye|ya pague|ja paguei|habe bezahlt|nishyuye|دفعت|已付|भुगतान कर दिया");
  /* env: {lang, products:[{name, price, out, cat}], money(n), hours:[from,to]|"closed"|"", place, deliver, delNote, pays:[text], order:status|"", name} */
  function replies(text, env) {
    var s = low(text).replace(/m-pesa/g, "mpesa").replace(/[?？؟!]/g, " "), L = langOf(text, env.lang), out = [];
    function say(k) { var t = fill(trIn(L, k), Array.prototype.slice.call(arguments, 1)); if (out.indexOf(t) < 0) out.push(t); }
    if (!s.trim()) return [];
    if (has(R_PAID, s)) say("Thank you. Let me check the payment and I will confirm now.");
    else if (has(R_ORD, s)) say(env.order === "ready" ? "Your order is ready." : env.order === "accepted" ? "We are preparing your order now. I will tell you when it is ready." : env.order === "done" ? "Your order is complete. Thank you!" : "Let me check your order and tell you now.");
    var got = {};
    parts(clean(s, wl("do you have|how much|how much is|mna|kuna|bei gani|bei ya|naomba|nataka|ninataka|je|avez vous|combien|combien coute|tienen|cuanto cuesta|cuanto|tem|quanto custa|quanto|haben sie|wie viel|mufite|ndashaka|price|i want|i need|you|have|is|there|iko|ipo|ngapi"))).slice(0, 6).forEach(function (seg) {
      if (!hasWords(seg)) return; var b = best(env.products, seg); if (!b || got[b.x.name]) return; got[b.x.name] = 1;
      var p = b.x, inS = b.alts.filter(function (a) { return !a.out; });
      if (p.out && inS.length) p = inS[0];
      if (!p.out) {
        var more = inS.filter(function (a) { return a !== p; }).slice(0, 3);
        if (more.length) say("Yes, we have: {0}. Which one would you like?", [p].concat(more).map(function (a) { return a.name + " " + env.money(a.price); }).join(", "));
        else say("Yes, we have {0}. The price is {1}. How many would you like?", p.name, env.money(p.price));
      } else {
        var alt = env.products.filter(function (a) { return !a.out && a.cat && a.cat === p.cat && a !== p; })[0];
        say("Sorry, {0} is finished for now.", p.name);
        if (alt) say("Sorry, {0} is finished for now. We have {1} at {2}. Would you like that?", p.name, alt.name, env.money(alt.price));
      }
    });
    if (has(R_OPEN, s) && env.hours) { if (env.hours === "closed") say("Sorry, we are closed today. You can send your order now and we will prepare it when we open."); else say("Today we are open from {0} to {1}. Welcome!", env.hours[0], env.hours[1]); }
    if (has(R_WHERE, s) && env.place) say("You will find us at {0}. Welcome!", env.place);
    if (has(R_DEL, s)) { if (env.deliver) say("Yes, we deliver. Please send me your location."); else say("We do not deliver yet, but you can order here and pick it up."); }
    if (has(R_PAY, s) && !has(R_PAID, s) && env.pays.length) say("You can pay here: {0}. Tell me when you have paid.", env.pays.join(" · "));
    if (!out.length && has(R_TH, s)) { say("You are welcome! Thank you for buying from us."); }
    if (!out.length && has(R_HI, s)) { say("Hello! Welcome to {0}. How can I help you?", env.name); }
    return out.slice(0, 3);
  }

  /* ---------- what the sales show ---------- */
  function dk(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function day0(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function plus(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  /* next 7 days: each weekday is worked out from the same weekday in the last 8 weeks, newer weeks count more */
  function forecast(sales, net, now) {
    var t = day0(now), by = {}, first = null, hr = {}, i;
    sales.forEach(function (s) { var d = new Date(s.at); if (isNaN(d) || d >= t) return; var k = dk(d); by[k] = (by[k] || 0) + net(s); if (!first || d < first) first = d; if (d >= plus(t, -56)) { var h = d.getDay() * 24 + d.getHours(); hr[h] = (hr[h] || 0) + 1; } });
    if (!first) return null; first = day0(first); if (first > plus(t, -14)) return { few: Math.round((t - first) / 864e5) };
    var from = first > plus(t, -56) ? first : plus(t, -56), rows = [], tot = 0, last = 0;
    for (i = 0; i < 7; i++) {
      var d = plus(t, i), v = 0, w = 0; for (var k = 1; k <= 8; k++) { var p = plus(d, -7 * k); if (p < from) break; if (p >= t) continue; var wt = 9 - k; v += (by[dk(p)] || 0) * wt; w += wt; }
      v = w ? v / w : 0; rows.push({ d: d, v: v }); tot += v;
    }
    for (i = 1; i <= 7; i++) last += by[dk(plus(t, -i))] || 0;
    var hb = Object.keys(hr).sort(function (a, b) { return hr[b] - hr[a]; })[0];
    return { rows: rows, total: tot, last: last, busy: hb == null || hr[hb] < 3 ? null : { wd: Math.floor(hb / 24), h: hb % 24 } };
  }
  /* products that are often in the same sale, last 90 days */
  function pairs(sales, now) {
    var from = plus(day0(now), -90), cnt = {}, pr = {}, n = 0;
    sales.forEach(function (s) { if (new Date(s.at) < from || s.ret) return; var ids = {}; s.items.forEach(function (i) { if (i.pid) ids[i.pid] = 1; }); ids = Object.keys(ids).sort(); if (!ids.length || ids.length > 25) return; n++;
      ids.forEach(function (a, i) { cnt[a] = (cnt[a] || 0) + 1; for (var j = i + 1; j < ids.length; j++) { var k = a + "|" + ids[j]; pr[k] = (pr[k] || 0) + 1; } }); });
    return Object.keys(pr).map(function (k) { var x = k.split("|"), c = pr[k]; return { a: x[0], b: x[1], n: c, lift: c * n / (cnt[x[0]] * cnt[x[1]]), pa: c / cnt[x[0]], pb: c / cnt[x[1]] }; })
      .filter(function (x) { return x.n >= 3 && x.lift > 1.2; }).sort(function (a, b) { return b.n * b.lift - a.n * a.lift; });
  }
  /* what to offer with the products already in the sale */
  function offer(ps, ids) {
    var m = {}; ps.forEach(function (x) { [[x.a, x.b, x.pa], [x.b, x.a, x.pb]].forEach(function (y) { if (ids.indexOf(y[0]) >= 0 && ids.indexOf(y[1]) < 0 && y[2] >= .25) m[y[1]] = Math.max(m[y[1]] || 0, y[2]); }); });
    return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; });
  }
  /* customers who used to come and have not come for much longer than usual */
  function away(sales, net, now) {
    var m = {}; sales.forEach(function (s) { var c = String(s.customer || "").trim(); if (!c || s.ret) return; var k = c.toLowerCase(), o = m[k] || (m[k] = { name: c, days: {}, spent: 0, last: 0, phone: "" }); var t = +new Date(s.at); o.days[dk(new Date(t))] = +day0(new Date(t)); o.spent += net(s); if (t > o.last) { o.last = t; o.name = c; } if (s.phone) o.phone = s.phone; });
    return Object.keys(m).map(function (k) { var o = m[k], ds = Object.keys(o.days).map(function (x) { return o.days[x]; }).sort(function (a, b) { return a - b; }); o.n = ds.length; o.gap = o.n > 1 ? (ds[o.n - 1] - ds[0]) / 864e5 / (o.n - 1) : 0; o.off = Math.floor((day0(now) - ds[o.n - 1]) / 864e5); return o; })
      .filter(function (o) { return o.n >= 3 && o.off >= Math.max(14, o.gap * 2.5) && o.off < 365; }).sort(function (a, b) { return b.spent - a.spent; });
  }

  /* ---------- buyers: one shopping list, every business ---------- */
  /* shops: [{id, …, pl:[{i,n,p,s}]}] -> best first: most of the list, then the lowest total, then the nearest */
  function shopList(text, shops, dist) {
    var want = parts(clean(low(text), wl("i want|i need|nataka|ninataka|naomba|nahitaji|je veux|quiero|quero|ich mochte|ndashaka"))).filter(hasWords).slice(0, 30);
    if (!want.length) return { want: 0, rows: [] };
    var rows = [];
    shops.forEach(function (d) {
      var L = (d.pl || []).filter(function (x) { return x.s !== "out" && x.p > 0; }).map(function (x) { return { name: x.n, i: x.i, p: x.p, x: x }; }); if (!L.length) return;
      var hit = [], miss = [], tot = 0;
      want.forEach(function (seg) { var b = best(L, seg, function (x) { return -x.p; }); if (!b) { miss.push(wordsOf(seg)); return; } var q = qtyOf(seg, b.s.size); q = q == null ? 1 : Math.max(1, Math.min(999, Math.ceil(q))); hit.push({ i: b.x.i, n: b.x.name, p: b.x.p, q: q }); tot += b.x.p * q; });
      if (hit.length) rows.push({ d: d, hit: hit, miss: miss, total: tot, k: dist ? dist(d) : null });
    });
    rows.sort(function (a, b) { return (b.hit.length - a.hit.length) || (a.d.cur === b.d.cur ? a.total - b.total : 0) || ((a.k == null ? 1e9 : a.k) - (b.k == null ? 1e9 : b.k)); });
    return { want: want.length, rows: rows };
  }
  /* "sukari" also finds "Sugar 1kg" */
  function finds(q, name) { var t = toks(q); return hasWords(t) && t.some(function (x) { return x.w && syn(x.w); }) && !!best([{ name: name }], t); }

  /* ---------- speaking instead of typing: only where the browser itself can do it (Chrome, Edge) ---------- */
  function micOK() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition) && !window.Capacitor && !/Electron|; wv\)/.test(navigator.userAgent); }
  function listen(loc, onText, onEnd) {
    var R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(), err = ""; r.lang = loc; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = function (e) { var t = ""; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; onText(t, e.results[e.results.length - 1].isFinal); };
    r.onerror = function (e) { err = e.error || "error"; }; r.onend = function () { onEnd(err); };
    r.start(); return r;
  }

  window.TZAI = { tr: function (L, s) { var i = LG.indexOf(L), r = Object.prototype.hasOwnProperty.call(TR, s) ? TR[s] : null; return r && i >= 0 ? r[i] : null; }, TR: TR, LG: LG,
    parse: parse, replies: replies, langOf: langOf, forecast: forecast, pairs: pairs, offer: offer, away: away, shopList: shopList, finds: finds, micOK: micOK, listen: listen, toks: toks };
})();

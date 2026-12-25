/* App themes: the look of the whole app (page, menu, boxes and buttons), chosen in Settings › Appearance.
   Some of them move. Everything that moves only changes its place or how clear it is (transform and opacity),
   so it stays smooth on simple phones, and it stands still when the phone asks for less motion.
   Sizes inside a scene are in em: the same scene is drawn big behind the app and tiny in the picker. */
(function () {
  "use strict";
  var svg = function (w, h, body) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none">' + body + "</svg>") + '")'; };
  /* a wave that joins with itself, so it can slide for ever */
  function wave(col, amp) {
    var d = "M0 " + (20 + amp), y = 20 + amp;
    d += "Q75 " + (y - 2 * amp) + " 150 " + y + "T300 " + y + "T450 " + y + "T600 " + y + "V200H0Z";
    return svg(600, 200, '<path fill="' + col + '" d="' + d + '"/>');
  }
  /* thin lines that swing together like cloth */
  function silk(col, n, amp, shift) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var d = "", k = i / (n - 1);
      for (var x = 0; x <= 600; x += 12) {
        var a = x / 600 * Math.PI * 2;
        var y = 150 + (k - 0.5) * 150 * (0.35 + 0.65 * Math.pow(Math.cos(a / 2 + shift), 2)) + Math.sin(a + shift + k * 1.1) * amp;
        d += (x ? "L" : "M") + x + " " + y.toFixed(1);
      }
      s += '<path d="' + d + '" opacity="' + (0.35 + 0.65 * k).toFixed(2) + '"/>';
    }
    return svg(600, 300, '<g fill="none" stroke="' + col + '" stroke-width="1.3">' + s + "</g>");
  }
  function hills(a, b) {
    return svg(600, 200, '<path fill="' + a + '" d="M0 150L120 118 210 96 262 58Q276 48 290 50L322 50Q336 50 350 62L410 104 500 128 600 150V200H0Z"/><path fill="#fff" opacity=".85" d="M262 58Q276 48 290 50L322 50Q336 50 350 62L366 73 346 78 334 68 318 82 304 68 286 84 274 70 248 68Z"/><path fill="' + b + '" d="M0 172Q100 150 210 164T430 160T600 172V200H0Z"/>');
  }
  var cloud = function (col) { return svg(120, 60, '<path fill="' + col + '" d="M24 52a17 17 0 0 1 1-34 25 25 0 0 1 46-6 19 19 0 0 1 27 13 14 14 0 0 1-2 27z"/>'); };
  var petal = svg(20, 20, '<path fill="#F39BB9" d="M10 1C17 5 18 13 10 19 2 13 3 5 10 1z"/><path fill="#fff" opacity=".35" d="M10 3C13 7 13 13 10 17z"/>');
  function lanes(cls, list) { return list.map(function (x) { return '<i class="' + cls + '" style="left:' + x[0] + "%;font-size:" + x[1] + "em;animation-duration:" + x[2] + "s;animation-delay:-" + x[3] + 's"></i>'; }).join(""); }

  /* id, name, dark?, page [bg, surface, sunk, line, ink, muted], colour [accent, soft, words on it],
     menu [top, bottom, chosen], Sell [colour, words], Get paid [two colours], welcome bar [sky, three hills], Home boxes, moving? */
  var LIST = [
    {id: "", name: "Tanza", d: 0, v: ["#F3F6FC", "#FFFFFF", "#F3F6FC", "#DCE3F0", "#14203A", "#5A6680"], a: ["#1D47B8", "#E3EAFB", "#FFFFFF"], m: ["#0A1F56", "#07153C", "#2857D8"], s: ["#F97A16", "#1B1206"], p: ["#2059FB", "#0C3CCB"], box: ""},
    {id: "white", name: "Clean white", d: 0, v: ["#FAFAFB", "#FFFFFF", "#F4F5F7", "#E6E8EC", "#14171C", "#5F6672"], a: ["#22262E", "#ECEEF1", "#FFFFFF"], m: ["#1C2027", "#12151A", "#3D4552"], s: ["#22262E", "#FFFFFF"], p: ["#2B303A", "#14171C"], k: ["linear-gradient(100deg,#20242C,#3A4250 55%,#6B7688)", "#4A5363", "#333A47", "#1E232B"], box: "clean"},
    {id: "midnight", name: "Midnight", d: 1, v: ["#0A0E1A", "#141A2B", "#0F1422", "#26304A", "#EAF0FF", "#9DA9C6"], a: ["#8AB4FF", "#1A2947", "#08122A"], m: ["#0C1222", "#070B16", "#2B4A8C"], s: ["#8AB4FF", "#08122A"], p: ["#3563D9", "#1F3FA0"], k: ["linear-gradient(100deg,#0B1226,#16244A 50%,#2C4688)", "#1E3160", "#142244", "#0B142B"], box: "glow"},
    {id: "savanna", name: "Savanna", d: 0, v: ["#FBF3E6", "#FFFDF8", "#F7EDDD", "#EADCC4", "#2E2013", "#705C45"], a: ["#A64B12", "#FBE8D8", "#FFFFFF"], m: ["#5A2A12", "#36170A", "#A64B12"], s: ["#F2A33A", "#2E1500"], p: ["#A64B12", "#7A310A"], k: ["linear-gradient(100deg,#6E2A16,#B9531E 45%,#E98F35 75%,#F6BE62)", "#8E4A24", "#65301A", "#3D1B0E"], box: "savanna"},
    {id: "emerald", name: "Emerald", d: 0, v: ["#EEF6F1", "#FFFFFF", "#F2F9F5", "#CFE3D8", "#10241B", "#4F6A5D"], a: ["#0B6B4B", "#DDF1E8", "#FFFFFF"], m: ["#0B4A35", "#062B1F", "#0F8059"], s: ["#F2B632", "#2A1D00"], p: ["#0F7D58", "#075239"], k: ["linear-gradient(100deg,#063A2A,#0E6B4C 50%,#3BA577)", "#1A7A58", "#0E5740", "#063527"], box: "leaves"},
    {id: "rose", name: "Rose", d: 0, v: ["#FCF1F4", "#FFFFFF", "#FCF5F7", "#F0D6DE", "#2E161E", "#785862"], a: ["#A82C5A", "#FBE3EB", "#FFFFFF"], m: ["#6B1D3C", "#410F23", "#B83B6A"], s: ["#F08FB0", "#36091A"], p: ["#B23163", "#7E1B42"], k: ["linear-gradient(100deg,#5E1A3A,#A83A66 50%,#E88AA6)", "#93436A", "#6E2A4C", "#46152F"], box: "flowers"},
    /* the box style of these is plain, soft or line (src/tz-boxes.js), in the theme's own four pairs of colours: b */
    {id: "ink", name: "Ink and red", d: 0, v: ["#F5F5F3", "#FFFFFF", "#F0F0ED", "#DCDCD7", "#111111", "#5B5B57"], a: ["#C4281C", "#FBE7E4", "#FFFFFF"], m: ["#161616", "#000000", "#C4281C"], s: ["#C4281C", "#FFFFFF"], p: ["#2B2B2B", "#0A0A0A"], k: ["linear-gradient(100deg,#0B0B0B,#2A2A2A 60%,#7E1A12)", "#3A3A3A", "#262626", "#121212"], box: "line", b: ["#C4281C", "#8E170E", "#1C1C1C", "#000000", "#1C1C1C", "#000000", "#C4281C", "#8E170E"]},
    {id: "lemon", name: "Lemon", d: 0, v: ["#FFFBE8", "#FFFFFF", "#FFFDF4", "#EFE5B8", "#1F1B0C", "#665F45"], a: ["#6E5600", "#FFF0AD", "#FFFFFF"], m: ["#211D11", "#12100A", "#6E5600"], s: ["#FFD426", "#1F1B0C"], p: ["#332D18", "#16130A"], k: ["linear-gradient(100deg,#1F1B0C,#4F4100 55%,#A88700)", "#5C4D0D", "#3E3408", "#231D05"], box: "soft", b: ["#F2C200", "#6E5600", "#F2A900", "#7A4B00", "#D9CB00", "#5C5600", "#F2C200", "#6E5600"]},
    {id: "lavender", name: "Lavender", d: 0, v: ["#F6F4FD", "#FFFFFF", "#FAF9FE", "#DED8F3", "#1E1A33", "#5E597A"], a: ["#5B3FC4", "#EAE5FB", "#FFFFFF"], m: ["#33266B", "#1F1647", "#6A4FD0"], s: ["#FFB8A6", "#3A1208"], p: ["#6246CE", "#432CA0"], k: ["linear-gradient(100deg,#2A1E5E,#5B43B0 55%,#A894EA)", "#5A48A3", "#41327F", "#241A52"], box: "soft", b: ["#8E77E8", "#4C33AE", "#E58BB4", "#8E2F5E", "#6FA3EA", "#25529A", "#F0A58F", "#8F3F28"]},
    {id: "ice", name: "Ice", d: 0, v: ["#EDF3F6", "#FFFFFF", "#F4F8FA", "#CFDCE3", "#12222C", "#4F6370"], a: ["#1F6078", "#DDECF2", "#FFFFFF"], m: ["#243944", "#15232B", "#33748D"], s: ["#A6DBEC", "#0B2A36"], p: ["#2B6F88", "#1A4B5E"], k: ["linear-gradient(100deg,#1B3440,#3A7189 55%,#A3CFDF)", "#4F7F93", "#35606F", "#1A3541"], box: "plain", b: ["#2B6F88", "#1C5165", "#3F5B69", "#2B414C", "#4A6E9A", "#304E73", "#5C6F7A", "#3F4F58"]},
    {id: "olive", name: "Olive", d: 0, v: ["#F5F5EC", "#FFFFFF", "#F9F9F3", "#DDDEC9", "#21241A", "#5E624C"], a: ["#55661B", "#EBEFD4", "#FFFFFF"], m: ["#363D1E", "#20250F", "#677A1F"], s: ["#E6B75C", "#2B1B00"], p: ["#5F7220", "#3E4B12"], k: ["linear-gradient(100deg,#2B3212,#5F7220 55%,#B9B871)", "#6A7636", "#4C5722", "#272E0E"], box: "plain", b: ["#5F7220", "#46551A", "#9A5B34", "#74411F", "#7C6A1E", "#5B4D12", "#5B6655", "#3F4A3A"]},
    {id: "lagoon", name: "Lagoon", d: 0, v: ["#F0F7F7", "#FFFFFF", "#F7FBFB", "#CDE1E1", "#0F272A", "#4C6568"], a: ["#0C6B6F", "#DAEFEF", "#FFFFFF"], m: ["#0E4A4E", "#072C2F", "#C24A35"], s: ["#FF8370", "#300A04"], p: ["#0E777B", "#084F52"], k: ["linear-gradient(100deg,#0A3F43,#13868A 50%,#FF9B84)", "#1E7B7E", "#135B5E", "#083538"], box: "plain", b: ["#0E777B", "#085457", "#C24A35", "#943020", "#23656F", "#13464E", "#A85A2C", "#7D3E19"]},
    {id: "black", name: "Pure black", d: 1, v: ["#000000", "#101012", "#09090A", "#2B2B30", "#F5F5F7", "#A3A3AB"], a: ["#FFFFFF", "#26262A", "#000000"], m: ["#000000", "#000000", "#3A3A41"], s: ["#FFFFFF", "#000000"], p: ["#34343B", "#1F1F24"], k: ["linear-gradient(100deg,#000000,#1A1A1E 60%,#3C3C44)", "#26262B", "#19191D", "#0A0A0C"], box: "line", b: ["#FFFFFF", "#B9B9C2", "#FFFFFF", "#B9B9C2", "#FFFFFF", "#B9B9C2", "#FFFFFF", "#B9B9C2"]},
    {id: "lime", name: "Lime night", d: 1, v: ["#111311", "#1B1E1B", "#161816", "#323832", "#F0F4EE", "#A4ACA1"], a: ["#B6E84A", "#2B3619", "#141C02"], m: ["#171A17", "#0B0D0B", "#4F6B16"], s: ["#B6E84A", "#141C02"], p: ["#4C6A12", "#33490A"], k: ["linear-gradient(100deg,#0E100E,#2C3A14 60%,#7CA12C)", "#33401C", "#242E14", "#11160A"], box: "soft", b: ["#B6E84A", "#D3F58A", "#7ED9A6", "#A9EFC8", "#E8D84A", "#F6EC8E", "#9FB0A0", "#CBD6CB"]},
    {id: "coffee", name: "Coffee", d: 1, v: ["#1A1310", "#261C17", "#1F1713", "#45352B", "#F7ECE3", "#BFA998"], a: ["#E3AE80", "#3E2B1F", "#2A1404"], m: ["#21160F", "#120B07", "#7A4F31"], s: ["#E3AE80", "#2A1404"], p: ["#8A5A38", "#603B22"], k: ["linear-gradient(100deg,#160E0A,#4A2E1D 55%,#A8744B)", "#573826", "#3C2619", "#1D120B"], box: "plain", b: ["#8A5A38", "#64402A", "#6B4A3A", "#4A3227", "#7A5A2B", "#553D1B", "#8C4A34", "#643222"]},
    {id: "plum", name: "Plum", d: 1, v: ["#180F1C", "#24182B", "#1D1323", "#412E4C", "#F8ECFA", "#BCA6C5"], a: ["#F4A3C6", "#45243C", "#360A20"], m: ["#1F1326", "#110A16", "#8A3A68"], s: ["#F4A3C6", "#360A20"], p: ["#9A3F72", "#6B2650"], k: ["linear-gradient(100deg,#160C1A,#4E2450 55%,#B2568A)", "#5A2F5E", "#3E1F44", "#1D0F22"], box: "soft", b: ["#F4A3C6", "#FFC9DF", "#C3A0F5", "#DECBFF", "#F7B58A", "#FFD6BC", "#8FC1F2", "#C2DFFF"]},

    {id: "ocean", name: "Ocean", mv: 1, d: 0, v: ["#EAF6FA", "#FFFFFF", "#F1F9FC", "#C9E2EB", "#0E2630", "#48636F"], a: ["#0A6A85", "#DAF0F6", "#FFFFFF"], m: ["#07485E", "#042C3B", "#0E7F9E"], s: ["#FFB45C", "#2E1600"], p: ["#0B7694", "#064D63"], k: ["linear-gradient(100deg,#05445E,#0F7F9F 50%,#56BFD3)", "#2B7F99", "#146079", "#073C50"], box: "sea",
      sc: "linear-gradient(#CDEBF4,#EAF6FA 46%,#DDF1F7)", h: '<i class="sun"></i>' + lanes("up bub", [[8, 1, 19, 3], [24, .6, 15, 9], [47, .8, 22, 14], [68, .5, 16, 2], [86, 1.1, 24, 18]]) + '<i class="wv w1"></i><i class="wv w2"></i><i class="wv w3"></i>'},
    {id: "clouds", name: "Happy sky", mv: 1, d: 0, v: ["#EDF5FF", "#FFFFFF", "#F4F9FF", "#CFE0F5", "#16253D", "#50627E"], a: ["#2A62C9", "#E0EBFD", "#FFFFFF"], m: ["#2A5CB8", "#1B3F86", "#3A74DA"], s: ["#FFC94D", "#2E2000"], p: ["#3470DC", "#1D4BA5"], k: ["linear-gradient(100deg,#2A62C9,#5A9BEF 50%,#A9D2FF)", "#5C8FD6", "#3E70BC", "#254E92"], box: "cute",
      sc: "linear-gradient(#BFDDFF,#E3F0FF 40%,#FDEFF6)", h: '<i class="ray"></i><i class="sun"></i><i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i><i class="cl c4"></i>'},
    {id: "sunrise", name: "Sunrise", mv: 1, d: 0, v: ["#FFF4EC", "#FFFFFF", "#FFF9F4", "#F3DCCB", "#321A14", "#7A5A4C"], a: ["#B23F24", "#FDE6DD", "#FFFFFF"], m: ["#5E2440", "#381430", "#B24A4F"], s: ["#FFB347", "#331800"], p: ["#C24A2A", "#8C2D2A"], k: ["linear-gradient(100deg,#4A1F4D,#B24A5A 42%,#F08A5B 72%,#FBC57C)", "#8A4064", "#63294F", "#3C1638"], box: "kili",
      sc: "linear-gradient(#FFD9C0,#FFE9D8 32%,#FFF4EC 62%,#FFEBDD)", h: '<i class="ray"></i><i class="sun"></i><i class="cl c2"></i><i class="cl c4"></i><i class="hl"></i>'},
    {id: "blossom", name: "Blossom", mv: 1, d: 0, v: ["#FDF3F6", "#FFFFFF", "#FEF8FA", "#F2D8E1", "#2F1820", "#775964"], a: ["#AD2F63", "#FCE4EC", "#FFFFFF"], m: ["#7A2650", "#4B1432", "#C04A7C"], s: ["#F59AB8", "#3A0A1E"], p: ["#B83A6C", "#842149"], k: ["linear-gradient(100deg,#6B2048,#B84A78 50%,#F2A5BE)", "#A04E78", "#7A315A", "#4F1A39"], box: "flowers",
      sc: "linear-gradient(#FBD7E3,#FDEBF1 38%,#FDF3F6)", h: '<i class="gw g1"></i><i class="gw g2"></i>' + lanes("dn pt", [[5, 1, 18, 2], [18, .75, 23, 12], [33, .9, 20, 7], [49, .65, 26, 19], [63, 1, 21, 15], [78, .7, 24, 5], [92, .95, 19, 10]])},
    {id: "silk", name: "Silk", mv: 1, d: 0, v: ["#F2F5FB", "#FFFFFF", "#F6F8FD", "#D9E0EF", "#121C33", "#56617B"], a: ["#2B4BB5", "#E4EAFB", "#FFFFFF"], m: ["#17244F", "#0D1634", "#3557C6"], s: ["#C9A45C", "#211600"], p: ["#3154C4", "#1C3488"], k: ["linear-gradient(100deg,#101B40,#2B4690 55%,#7C97DA)", "#3A549C", "#26397A", "#131F4B"], box: "clean",
      sc: "linear-gradient(#E3E9F8,#F2F5FB 55%,#E9EEFA)", h: '<i class="sk s1"></i><i class="sk s2"></i>'},
    {id: "aurora", name: "Northern lights", mv: 1, d: 1, v: ["#081120", "#111D30", "#0C1626", "#22344D", "#E6F4F4", "#97AFBE"], a: ["#5CE0B8", "#123A3A", "#03221A"], m: ["#0A1A2C", "#060F1C", "#17685F"], s: ["#5CE0B8", "#03221A"], p: ["#0E7F68", "#3B3F9E"], k: ["linear-gradient(100deg,#081428,#0E5A5C 45%,#4B3F9E 85%)", "#1C4F66", "#123A50", "#081E30"], box: "glow",
      sc: "linear-gradient(#0A1730,#081120 70%)", h: '<i class="st a"></i><i class="au a1"></i><i class="au a2"></i><i class="au a3"></i>'},
    {id: "stars", name: "Starry night", mv: 1, d: 1, v: ["#0A0D22", "#151938", "#0F132B", "#2A3060", "#ECEBFF", "#A6A9D0"], a: ["#A9A4FF", "#252556", "#100C36"], m: ["#11143A", "#090B22", "#4A44B8"], s: ["#FFD66B", "#2B1E00"], p: ["#5A50D6", "#3A3199"], k: ["linear-gradient(100deg,#0B0E2E,#2A2470 50%,#5B4BB5)", "#322C78", "#211D56", "#110F33"], box: "night",
      sc: "linear-gradient(#141846,#0A0D22 65%)", h: '<i class="moon"></i><i class="st a"></i><i class="st b"></i><i class="sh"></i>'},
    {id: "golddust", name: "Gold dust", mv: 1, d: 1, v: ["#0E0C09", "#1A1712", "#14110D", "#38301F", "#F8F1E1", "#B8AB90"], a: ["#E6BE68", "#352A14", "#241900"], m: ["#17130C", "#0B0906", "#7A5C1E"], s: ["#E6BE68", "#241900"], p: ["#8A6418", "#5E420C"], k: ["linear-gradient(100deg,#14100A,#4A3714 55%,#A9813A)", "#5C4519", "#3C2D10", "#1E1608"], box: "gold",
      sc: "linear-gradient(#231B0E,#0E0C09 60%)", h: '<i class="gw g1"></i><i class="gw g2"></i>' + lanes("up gd", [[6, 1, 20, 4], [17, .6, 26, 15], [29, .8, 22, 9], [42, .5, 28, 21], [55, .9, 24, 2], [66, .6, 19, 12], [79, 1, 27, 18], [93, .7, 21, 7]])},
    {id: "mist", name: "Colour mist", mv: 1, d: 0, v: ["#F5F5FC", "#FFFFFF", "#F9F9FE", "#DADBEE", "#1A1B30", "#585A76"], a: ["#4A4CC0", "#E6E7FA", "#FFFFFF"], m: ["#2C2D6B", "#1A1A45", "#5E60D8"], s: ["#FFBE9B", "#351303"], p: ["#5254CC", "#36379A"], k: ["linear-gradient(100deg,#2C2D6B,#7A6BD8 50%,#F3B39A)", "#6660B8", "#4A4694", "#28285E"], box: "soft", b: ["#8587EC", "#3B3DAA", "#F2A183", "#8F3D1E", "#C08AE6", "#6B2F95", "#6CB6E0", "#1C5A80"],
      sc: "#F5F5FC", h: '<i class="ms m1"></i><i class="ms m2"></i><i class="ms m3"></i>'},
    {id: "ripples", name: "Ripples", mv: 1, d: 0, v: ["#EFF4F3", "#FFFFFF", "#F6F9F8", "#D0DDDA", "#14241F", "#50635E"], a: ["#2A625A", "#DDEBE8", "#FFFFFF"], m: ["#1F3E39", "#112622", "#3B7A70"], s: ["#F0C68A", "#2B1800"], p: ["#34756B", "#214E47"], k: ["linear-gradient(100deg,#17332E,#3B7A70 55%,#A9CFC5)", "#4B8278", "#32625A", "#193833"], box: "line", b: ["#2A625A", "#1B453F", "#8A5A1E", "#5F3C10", "#3E5C86", "#28405F", "#7A4A5C", "#55303F"],
      sc: "linear-gradient(#E6EFED,#F3F7F6)", h: '<i class="rp r1"></i><i class="rp r2"></i><i class="rp r3"></i><i class="rp r4"></i>'},
    {id: "blueprint", name: "Blueprint", mv: 1, d: 1, v: ["#0B1B33", "#122746", "#0E203A", "#2A466B", "#E8F1FF", "#A0B7D5"], a: ["#7FD1FF", "#163D5E", "#03202F"], m: ["#0E223F", "#081528", "#1F5F93"], s: ["#7FD1FF", "#03202F"], p: ["#1F6AA8", "#144977"], k: ["linear-gradient(100deg,#0A1A32,#174A7C 60%,#3E8FC4)", "#1D4A75", "#143658", "#0A1D35"], box: "line", b: ["#7FD1FF", "#B5E5FF", "#8CE0C0", "#BFF2DF", "#B9B6FF", "#DAD8FF", "#FFC98A", "#FFE0BD"],
      sc: "linear-gradient(#0E2342,#0B1B33)", h: '<i class="gr"></i><i class="bm b1"></i><i class="bm b2"></i>'},
    {id: "city", name: "City lights", mv: 1, d: 1, v: ["#0D0C14", "#191722", "#13111B", "#343044", "#F3F0FA", "#ABA5BE"], a: ["#FFB86B", "#3B2A1B", "#2A1400"], m: ["#14121C", "#0A0910", "#8A4B1C"], s: ["#FFB86B", "#2A1400"], p: ["#94501D", "#683410"], k: ["linear-gradient(100deg,#0D0C14,#3A2440 50%,#C06A3A)", "#3E2C48", "#2A1F35", "#14101B"], box: "plain", b: ["#8F4F24", "#643312", "#1F6470", "#12434C", "#8A3558", "#5F203A", "#554A9C", "#383070"],
      sc: "linear-gradient(#0D0C14,#17131F)", h: [["7%", 6, "58%", "255,184,107", 17, 2], ["30%", 9, "72%", "255,130,150", 23, 9], ["58%", 7, "62%", "90,200,215", 20, 5], ["82%", 10, "76%", "255,184,107", 26, 14], ["16%", 5, "14%", "150,140,255", 21, 11], ["70%", 6, "10%", "255,130,150", 24, 3], ["44%", 4, "34%", "255,214,150", 18, 7]].map(function (x) { return '<i class="bk" style="left:' + x[0] + ";top:" + x[2] + ";width:" + x[1] + "em;height:" + x[1] + "em;--k:" + x[3] + ";animation-duration:" + x[4] + "s;animation-delay:-" + x[5] + 's"></i>'; }).join("")}
  ];
  function find(id) { return LIST.filter(function (x) { return x.id === id; })[0] || LIST[0]; }

  function css() {
    var s = "", S = function (id, c) { return ".apt-s.s-" + id + " " + c; };
    LIST.forEach(function (x) {
      if (!x.id) return;
      s += ":root.forced.apt.apt-" + x.id + "{--bg:" + x.v[0] + ";--surface:" + x.v[1] + ";--sunk:" + x.v[2] + ";--line:" + x.v[3] + ";--ink:" + x.v[4] + ";--muted:" + x.v[5] +
        ";--bx-mna:" + x.m[0] + ";--bx-mnb:" + x.m[1] + ";--bx-mno:" + x.m[2] + ";--bx-sla:" + x.s[0] + ";--bx-slk:" + x.s[1] + ";--bx-pya:" + x.p[0] + ";--bx-pyb:" + x.p[1] + (x.b ? x.b.map(function (c, i) { return ";--tb" + i + ":" + c; }).join("") : "") + "}" +
        "html.apt-" + x.id + " .nl .nl-sky.nl-sky{--sk:" + x.k[0] + ";--m1:" + x.k[1] + ";--m2:" + x.k[2] + ";--m3:" + x.k[3] + "}";
    });
    /* the moving picture behind the pages */
    s += "#apt-bg{position:fixed;inset:0;z-index:-1;pointer-events:none;font-size:16px;contain:strict}body.has-bg #apt-bg,html.pc-glass #apt-bg{display:none}" +
      ".apt-s{position:absolute;inset:0;overflow:hidden}.apt-s i{position:absolute;display:block}" +
      "#apt-bg .apt-s i{will-change:transform,opacity}.apt-off i,.apt-off i::before,.apt-pv .apt-s i,.apt-pv .apt-s i::before{animation-play-state:paused!important;will-change:auto!important}" +
      "@media (min-width:821px){#apt-bg{inset-inline-start:236px;font-size:20px}}" +
      /* the app's own rule for less motion leaves out the parts drawn with ::before */
      "@media (prefers-reduced-motion:reduce){.apt-s i,.apt-s i::before{animation:none!important}}" +
      /* the white cards let a little of the picture through; popups stay solid */
      "html.apt-mv body:not(.has-bg) .nl .main :is(.card,.tile,.nl-box,.rbox,.bz-kpi,details.sec){background-color:color-mix(in srgb,var(--surface) 86%,transparent)}";
    /* the simple themes: a plain welcome bar and menu, without the drawings */
    s += "html.apt-calm .nl .nl-skb svg,html.apt-calm .nl .rail::after{display:none}";
    /* parts used by more than one theme */
    s += ".apt-s .sun{width:9em;height:9em;border-radius:50%;top:-1.5em;right:6%;background:radial-gradient(circle,#FFF3C4 0 32%,rgba(255,225,140,.55) 34%,transparent 70%);animation:aptPulse 9s ease-in-out infinite alternate}" +
      ".apt-s .ray{width:34em;height:34em;top:-14em;right:calc(6% - 12.5em);border-radius:50%;background:repeating-conic-gradient(rgba(255,255,255,.5) 0 9deg,transparent 9deg 24deg);-webkit-mask:radial-gradient(circle,#000 12%,transparent 66%);mask:radial-gradient(circle,#000 12%,transparent 66%);animation:aptSpin 160s linear infinite}" +
      ".apt-s .cl{left:0;width:100%;height:7em;background:" + cloud("#fff") + " no-repeat;animation:aptCross 90s linear infinite}" +
      ".apt-s .c1{top:4%;background-size:9em 4.5em;background-position:20% 0;animation-delay:-52s}.apt-s .c2{top:17%;background-size:6em 3em;background-position:80% 0;animation-duration:120s;animation-delay:-66s;opacity:.85}.apt-s .c3{top:52%;background-size:11em 5.5em;background-position:10% 0;animation-duration:140s;animation-delay:-84s;opacity:.8}.apt-s .c4{top:76%;background-size:8em 4em;background-position:60% 0;animation-duration:110s;animation-delay:-48s;opacity:.9}" +
      ".apt-s .gw{width:26em;height:26em;border-radius:50%;animation:aptPulse 12s ease-in-out infinite alternate}.apt-s .g1{top:-10em;right:-6em}.apt-s .g2{bottom:-9em;left:-9em;animation-delay:-6s}" +
      ".apt-s .up,.apt-s .dn{top:0;height:100%;width:1.6em}.apt-s .up{animation:aptUp 20s linear infinite}.apt-s .dn{animation:aptDown 20s linear infinite}.apt-s :is(.up,.dn)::before{content:\"\";position:absolute;left:0;width:1.6em;height:1.6em}.apt-s .up::before{bottom:0}.apt-s .dn::before{top:0}" +
      ".apt-s .st{inset:0;background-size:15em 15em}" +
      ".apt-s .st.a{background-image:radial-gradient(circle at 12% 18%,#fff 0 .07em,transparent .1em),radial-gradient(circle at 58% 9%,#CFD6FF 0 .05em,transparent .08em),radial-gradient(circle at 81% 47%,#fff 0 .08em,transparent .11em),radial-gradient(circle at 33% 66%,#FFE9B8 0 .06em,transparent .09em),radial-gradient(circle at 70% 86%,#fff 0 .05em,transparent .08em);animation:aptTw 6s ease-in-out infinite alternate}" +
      ".apt-s .st.b{background-image:radial-gradient(circle at 40% 28%,#fff 0 .06em,transparent .09em),radial-gradient(circle at 90% 14%,#FFE9B8 0 .08em,transparent .11em),radial-gradient(circle at 8% 78%,#CFD6FF 0 .07em,transparent .1em),radial-gradient(circle at 52% 58%,#fff 0 .05em,transparent .08em);animation:aptTw 6s ease-in-out -6s infinite alternate}";
    s += S("ocean", ".wv") + "{left:0;width:calc(100% + 30em);height:11em;background-size:30em 11em;background-repeat:repeat-x;animation:aptWave 24s linear infinite}" +
      S("ocean", ".w1") + "{bottom:3em;background-image:" + wave("#A9DBE8", 13) + "}" + S("ocean", ".w2") + "{bottom:.8em;background-image:" + wave("#7CC5D8", 15) + ";animation-duration:18s;animation-direction:reverse}" + S("ocean", ".w3") + "{bottom:-2.6em;background-image:" + wave("#4FACC5", 12) + ";animation-duration:13s}" +
      S("ocean", ".bub::before") + "{border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0 14%,rgba(255,255,255,.35) 34%,rgba(120,200,220,.35));box-shadow:inset 0 0 0 .08em rgba(255,255,255,.9)}" +
      S("sunrise", ".sun") + "{width:12em;height:12em;top:-2.5em;right:4%;background:radial-gradient(circle,#FFE3A0 0 34%,rgba(255,170,110,.55) 36%,transparent 70%)}" + S("sunrise", ".cl") + "{opacity:.75}" +
      S("sunrise", ".hl") + "{left:0;right:0;bottom:0;height:13em;background:" + hills("#F3B595", "#EBA07E") + " center bottom/max(100%,34em) 100% no-repeat}" +
      S("blossom", ".pt::before") + "{width:2.1em;height:2.1em;background:" + petal + " center/contain no-repeat;animation:aptSway 5s ease-in-out infinite alternate}" + S("blossom", ".gw") + "{background:radial-gradient(circle,rgba(246,160,190,.5),transparent 68%)}" +
      S("silk", ".sk") + "{left:0;width:calc(100% + 60em);height:30em;background-size:60em 30em;background-repeat:repeat-x;animation:aptSilk 70s linear infinite;opacity:.42}" +
      S("silk", ".s1") + "{top:-10em;background-image:" + silk("#8FA6E0", 16, 38, 0) + "}" + S("silk", ".s2") + "{bottom:-9em;background-image:" + silk("#CDB27A", 13, 46, 1.6) + ";animation-duration:95s;animation-direction:reverse;opacity:.5}" +
      S("aurora", ".au") + "{width:150%;height:26em;left:-25%;border-radius:50%;animation:aptDrift 26s ease-in-out infinite alternate}" +
      S("aurora", ".a1") + "{top:-13em;background:radial-gradient(closest-side,rgba(64,224,170,.42),transparent)}" + S("aurora", ".a2") + "{top:-7em;background:radial-gradient(closest-side,rgba(110,96,240,.4),transparent);animation-duration:34s;animation-delay:-12s;animation-direction:alternate-reverse}" + S("aurora", ".a3") + "{bottom:-15em;background:radial-gradient(closest-side,rgba(36,170,190,.34),transparent);animation-duration:40s;animation-delay:-20s}" +
      S("stars", ".moon") + "{width:5em;height:5em;top:.6em;right:12%;border-radius:50%;background:radial-gradient(circle at 38% 38%,#FFF7DC,#F3DFA6);opacity:.24;box-shadow:0 0 4em 1em rgba(255,240,190,.4)}" +
      S("stars", ".sh") + "{top:9%;left:12%;width:9em;height:.16em;border-radius:9em;background:linear-gradient(90deg,transparent,#fff);opacity:0;animation:aptShoot 13s ease-in infinite}" +
      S("golddust", ".gw") + "{background:radial-gradient(circle,rgba(230,190,104,.24),transparent 66%)}" + S("golddust", ".gd::before") + "{width:2em;height:2em;border-radius:50%;background:radial-gradient(circle,#FFF0C8 0 13%,rgba(240,200,115,.6) 22%,transparent 64%);animation:aptTw 3.4s ease-in-out infinite alternate}";
    /* calm ones: colour that drifts, rings on still water, a drawing sheet, lamps far away */
    s += S("mist", ".ms") + "{width:36em;height:36em;border-radius:50%;animation:aptDrift 30s ease-in-out infinite alternate}" + S("mist", ".m1") + "{top:-14em;left:-12em;background:radial-gradient(closest-side,rgba(140,142,250,.5),transparent)}" + S("mist", ".m2") + "{top:18%;right:-18em;background:radial-gradient(closest-side,rgba(255,176,146,.5),transparent);animation-duration:38s;animation-delay:-14s;animation-direction:alternate-reverse}" + S("mist", ".m3") + "{bottom:-16em;left:-6em;background:radial-gradient(closest-side,rgba(120,205,240,.45),transparent);animation-duration:44s;animation-delay:-25s}" +
      S("ripples", ".rp") + "{width:44em;height:44em;right:-14em;top:-12em;border-radius:50%;box-shadow:inset 0 0 0 .12em rgba(42,98,90,.34),inset 0 0 0 1.6em rgba(42,98,90,.035);opacity:0;animation:aptRing 20s linear infinite}" + S("ripples", ".r2") + "{animation-delay:-5s}" + S("ripples", ".r3") + "{animation-delay:-10s}" + S("ripples", ".r4") + "{animation-delay:-15s}" +
      S("blueprint", ".gr") + "{inset:-6em;background:linear-gradient(rgba(127,209,255,.13) .07em,transparent .07em) 0 0/6em 6em,linear-gradient(90deg,rgba(127,209,255,.13) .07em,transparent .07em) 0 0/6em 6em,linear-gradient(rgba(127,209,255,.055) .06em,transparent .06em) 0 0/1.5em 1.5em,linear-gradient(90deg,rgba(127,209,255,.055) .06em,transparent .06em) 0 0/1.5em 1.5em;animation:aptGrid 40s linear infinite}" +
      S("blueprint", ".bm") + "{width:40em;height:40em;border-radius:50%;background:radial-gradient(closest-side,rgba(70,160,230,.26),transparent);animation:aptDrift 28s ease-in-out infinite alternate}" + S("blueprint", ".b1") + "{top:-16em;right:-10em}" + S("blueprint", ".b2") + "{bottom:-18em;left:-14em;animation-delay:-13s;animation-direction:alternate-reverse}" +
      S("city", ".bk") + "{border-radius:50%;background:radial-gradient(circle,rgba(var(--k),.2) 0 58%,rgba(var(--k),.3) 64%,transparent 70%);animation:aptBokeh 20s ease-in-out infinite alternate}";
    s += "@keyframes aptRing{from{transform:scale(.04);opacity:0}12%{opacity:1}to{transform:scale(1.15);opacity:0}}@keyframes aptGrid{to{transform:translate3d(6em,6em,0)}}@keyframes aptBokeh{from{transform:translate3d(-1.5em,1.5em,0) scale(.94);opacity:.45}50%{opacity:1}to{transform:translate3d(2em,-2em,0) scale(1.08);opacity:.55}}@keyframes aptPulse{from{transform:scale(1);opacity:.8}to{transform:scale(1.12);opacity:1}}@keyframes aptSpin{to{transform:rotate(360deg)}}" +
      "@keyframes aptCross{from{transform:translate3d(-100%,0,0)}to{transform:translate3d(100%,0,0)}}@keyframes aptWave{to{transform:translate3d(-30em,0,0)}}@keyframes aptSilk{to{transform:translate3d(-60em,0,0)}}" +
      "@keyframes aptUp{from{transform:translate3d(0,4%,0)}to{transform:translate3d(0,-104%,0)}}@keyframes aptDown{from{transform:translate3d(0,-6%,0)}to{transform:translate3d(0,104%,0)}}" +
      "@keyframes aptSway{from{transform:translate3d(-1.6em,0,0) rotate(-40deg)}to{transform:translate3d(1.8em,0,0) rotate(70deg)}}@keyframes aptTw{from{opacity:.35}to{opacity:1}}" +
      "@keyframes aptDrift{from{transform:translate3d(-12%,-6%,0) scale(1)}to{transform:translate3d(12%,8%,0) scale(1.1)}}" +
      "@keyframes aptShoot{0%,88%{transform:rotate(24deg) translate3d(0,0,0);opacity:0}90%{opacity:.9}97%,100%{transform:rotate(24deg) translate3d(26em,0,0);opacity:0}}";
    /* the picker: each theme is a tiny picture of the app */
    s += ".apt-tabs{display:flex;gap:4px;padding:4px;border-radius:16px;background:var(--sunk);border:1px solid var(--line)}.apt-tabs button{flex:1 1 auto;min-width:0;min-height:44px;padding:4px 6px;border:0;border-radius:12px;background:none;color:var(--muted);font:inherit;font-size:14.5px;font-weight:600;line-height:1.2;overflow-wrap:anywhere;cursor:pointer}.apt-tabs button.on{background:var(--accent);color:var(--accent-ink)}.apt-tabs small{font-size:12px;font-weight:500}" +
      ".apt-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(132px,46%),1fr));gap:12px 8px;align-items:start}" +
      ".apt-pv{display:block;min-width:0;padding:4px;border:0;border-radius:20px;background:none;color:var(--ink);font:inherit;font-size:14px;text-align:start;cursor:pointer}" +
      ".apt-pv.on{box-shadow:0 0 0 2.5px var(--accent)}.apt-pv.on .apt-n{font-weight:600}.apt-pv:focus-visible{outline:3px solid var(--accent);outline-offset:3px}" +
      ".apt-m{position:relative;display:block;aspect-ratio:1.24;border-radius:16px;overflow:hidden;background:var(--v0);box-shadow:inset 0 0 0 1px rgba(20,30,60,.12);isolation:isolate;direction:ltr}.apt-m .apt-s{font-size:4.2px}.apt-m::after{content:\"\";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(20,30,60,.14)}" +
      ".apt-m b{position:absolute;display:block}.apt-m .r{left:0;top:0;bottom:0;width:17%;background:linear-gradient(var(--m0),var(--m1))}.apt-m .r::before{content:\"\";position:absolute;left:24%;right:24%;top:10%;height:4px;border-radius:4px;background:rgba(255,255,255,.85);box-shadow:0 12px rgba(255,255,255,.4),0 21px rgba(255,255,255,.4),0 30px rgba(255,255,255,.4)}" +
      ".apt-m .h{left:23%;top:9%;width:34%;height:6px;border-radius:6px;background:var(--v4);opacity:.85}.apt-m .x{width:33%;height:23%;border-radius:7px}.apt-m .x1{left:23%;top:21%;background:linear-gradient(135deg,var(--c0),var(--c1))}.apt-m .x2{left:60%;top:21%;background:linear-gradient(135deg,var(--c2),var(--c3))}" +
      ".apt-m .x::before{content:none}.apt-m.b-soft .x1{background:color-mix(in srgb,var(--c0) 17%,var(--v1))}.apt-m.b-soft .x2{background:color-mix(in srgb,var(--c2) 17%,var(--v1))}.apt-m.b-soft .x::before,.apt-m.b-line .x::before{content:\"\";position:absolute;left:12%;top:20%;width:9px;height:9px;border-radius:4px;background:var(--c1)}.apt-m.b-soft .x2::before,.apt-m.b-line .x2::before{background:var(--c3)}.apt-m.b-line .x{background:var(--v1);box-shadow:inset 0 0 0 1.5px var(--c0)}.apt-m.b-line .x2{box-shadow:inset 0 0 0 1.5px var(--c2)}" +
      ".apt-m .c{left:23%;width:70%;top:50%;height:21%;border-radius:7px;background:var(--v1);border:1px solid var(--v3)}.apt-m .c::before{content:\"\";position:absolute;left:8%;top:28%;width:46%;height:4px;border-radius:4px;background:var(--v4);opacity:.7;box-shadow:0 8px 0 -.5px var(--v5)}" +
      ".apt-m .g{left:23%;width:42%;bottom:9%;height:13%;border-radius:7px;background:var(--a0)}.apt-m .o{right:7%;width:22%;bottom:9%;height:13%;border-radius:7px;background:var(--s0)}" +
      ".apt-n{display:flex;align-items:center;gap:6px;padding:8px 4px 2px;min-height:30px}.apt-n span{flex:1;min-width:0}.apt-n svg{width:18px;height:18px;flex:none;color:var(--accent)}.apt-t{margin:8px 0 2px;font-size:16px;font-weight:600}.apt-t:first-child{margin-top:0}.apt{display:grid;gap:10px}";
    return s;
  }
  var st = document.createElement("style"); st.id = "tz-themes"; st.textContent = css(); document.head.appendChild(st);

  var shown = null;
  function scene(x) { return x.mv ? '<span class="apt-s s-' + x.id + '" style="background:' + x.sc + '">' + x.h + "</span>" : ""; }
  window.TZThemes = {
    list: LIST,
    get: find,
    /* a tiny picture of the app in this theme; c = the four pairs of box colours */
    mini: function (x, c) {
      var v = "", put = function (n, a) { a.forEach(function (y, i) { v += "--" + n + i + ":" + y + ";"; }); };
      put("v", x.v); put("m", x.m.slice(0, 2)); put("a", x.a.slice(0, 1)); put("s", x.s.slice(0, 1)); put("c", c.slice(0, 4));
      return '<span class="apt-m b-' + x.box + '" style="' + v + '">' + scene(x) + '<b class="r"></b><b class="h"></b><b class="x x1"></b><b class="x x2"></b><b class="c"></b><b class="g"></b><b class="o"></b></span>';
    },
    apply: function (id, still) {
      var x = find(id), c = document.documentElement.classList, el = document.getElementById("apt-bg");
      LIST.forEach(function (y) { if (y.id) c.toggle("apt-" + y.id, y === x); }); c.toggle("apt", !!x.id); c.toggle("apt-mv", !!x.mv); c.toggle("apt-calm", !!x.b);
      if (!x.mv) { if (el) el.remove(); shown = null; return; }
      if (!document.body) return;
      if (!el) { el = document.createElement("div"); el.id = "apt-bg"; el.setAttribute("aria-hidden", "true"); document.body.insertBefore(el, document.body.firstChild); shown = null; }
      if (shown !== x.id) { el.innerHTML = scene(x); shown = x.id; }
      el.classList.toggle("apt-off", !!still);
    }
  };
})();

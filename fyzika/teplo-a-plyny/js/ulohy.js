/* Fyzika: teplo a plyny. Vychází z laboratorek LC3 (kalorimetrie) a LC4 (děje s plynem) v repu skola.
   Úloha = { id, tema, druh, udelej() }. udelej() vrátí { q, dano, spravne, spatne: [3], proc }, výpočty mají pokaždé jiná čísla.
   Texty jsou HTML (zlomky a indexy), proto sem nepatří nic od uživatele. Kontrola: node nastroje/kontrola.js */
var ULOHY = [];
var TEMATA = [];
(function () {
  "use strict";
  var MEZ = "\u00a0", KRAT = " · ";

  /* ---------- pomocné ---------- */
  function z(p) { return p[Math.floor(Math.random() * p.length)]; }
  function zaokr(x, mist) { return x === 0 ? 0 : +(x * (1 + 1e-12)).toPrecision(mist || 3); }
  /* číslo česky: 3 platné číslice, desetinná čárka, mezera mezi tisíci */
  function n(x, mist) {
    var s = String(Math.abs(zaokr(x, mist))).split(".");
    s[0] = s[0].length > 3 ? s[0].replace(/\B(?=(\d{3})+$)/g, MEZ) : s[0];
    return (x < 0 ? "−" : "") + s.join(",");
  }
  function eq(x) { return Math.abs(x - zaokr(x)) < 1e-9 * Math.abs(x) ? " = " : " ≐ "; }
  function zl(a, b) { return '<span class="zl"><span>' + a + "</span><span>" + b + "</span></span>"; }
  function i(a, b) { return a + "<sub>" + b + "</sub>"; }
  var CJ = "J/(kg" + "·" + "°C)", p0 = i("p", "0"), V0 = i("V", "0"), T0 = i("T", "0"), t0 = i("t", "0");

  /* Možnosti výpočtu: chyby jsou výsledky typických omylů, doplní se násobky. Musí se od správné i od sebe lišit aspoň o 4 %. */
  function vyber(spravne, chyby, j) {
    var hodnoty = [spravne];
    chyby.concat([spravne * 2, spravne / 2, spravne * 10, spravne / 10, spravne * 1.5]).forEach(function (x) {
      if (hodnoty.length < 4 && isFinite(x) && hodnoty.every(function (y) { return Math.abs(x - y) > 0.04 * Math.max(Math.abs(x), Math.abs(y)); })) hodnoty.push(x);
    });
    var t = hodnoty.map(function (x) { return n(x) + MEZ + j; });
    return { spravne: t[0], spatne: t.slice(1) };
  }
  function vypocet(tema, id, f) { ULOHY.push({ id: id, tema: tema, druh: "vypocet", udelej: function () {
    var u = f(), v = vyber(u.v, u.chyby, u.j);
    return { q: u.q, dano: u.dano, spravne: v.spravne, spatne: v.spatne, proc: u.proc, hodnota: u.v };
  } }); }
  function pevna(druh) { return function (tema, id, q, spravne, spatne, proc) { ULOHY.push({ id: id, tema: tema, druh: druh, udelej: function () { return { q: q, spravne: spravne, spatne: spatne, proc: proc }; } }); }; }
  var teorie = pevna("teorie"), vzorec = pevna("vzorec"), grafy = pevna("graf");

  /* Malý graf: tvar je izoterma, svisla, vodorovna, primka (roste od počátku), klesa (přímka dolů) */
  function graf(y, x, tvar) {
    var c = { izoterma: "M30 14C33 52 46 72 98 78", svisla: "M60 14V78", vodorovna: "M26 46H98", primka: "M20 86L94 20", klesa: "M26 20L94 80" }[tvar];
    var popis = { izoterma: "klesající křivka", svisla: "svislá čára", vodorovna: "vodorovná čára", primka: "rostoucí přímka", klesa: "klesající přímka" }[tvar];
    return '<svg class="graf" viewBox="0 0 116 104" role="img" aria-label="Graf ' + y + "-" + x + ": " + popis + '"><path class="osy" d="M20 6V86H108M16 11l4-6 4 6M103 82l6 4-6 4"/><path class="cara" d="' + c + '"/><text x="8" y="14">' + y + '</text><text x="102" y="101">' + x + "</text></svg>";
  }

  /* ---------- Teplo a kalorimetr ---------- */
  var T = "teplo";
  TEMATA.push({ id: T, nazev: "Teplo a kalorimetr",
    vzorce: [["Q = m" + KRAT + "c" + KRAT + "(t − " + t0 + ")", "teplo, které těleso přijme (+) nebo odevzdá (−)"], [i("Q", "k") + " + " + i("Q", "v") + " + " + i("Q", "t") + " = 0", "kalorimetrická rovnice: kalorimetr, voda, těleso"], [i("c", "vody") + " = 4" + MEZ + "180 " + CJ, "voda se ohřívá pomalu"]],
    pozor: ["Hmotnost dosazuj v kilogramech.", "Těleso, které chladne, má t &lt; " + t0 + ", takže mu teplo vyjde záporné."] });
  teorie(T, "t-jednotka", "V jaké jednotce se měří teplo Q?", "joule (J)", ["watt (W)", "stupeň Celsia (°C)", "pascal (Pa)"], "Teplo je energie, a ta se měří v joulech.");
  teorie(T, "t-co-je-c", "Co říká měrná tepelná kapacita c?", "Kolik tepla ohřeje 1 kg látky o 1 °C", ["Jakou nejvyšší teplotu látka vydrží", "Kolik tepla je v 1 kg látky", "Jak rychle látka vede teplo"], "Proto má jednotku " + CJ + ". Voda má 4" + MEZ + "180, na 1 kg a 1 °C tedy potřebuje 4" + MEZ + "180 J.");
  teorie(T, "t-voda-zelezo", "Kilogram vody a kilogram železa dostanou stejné teplo. Co se ohřeje víc?", "Železo, má menší c", ["Voda, má větší c", "Obojí stejně, mají stejnou hmotnost", "Železo, má větší c"], "Z Q = m · c · Δt plyne, že při stejném Q a m se víc ohřeje látka s menším c.");
  teorie(T, "t-kalorimetr", "K čemu je kalorimetr?", "Omezí výměnu tepla s okolím", ["Ohřívá vodu na danou teplotu", "Měří hmotnost vody", "Udržuje stálý tlak"], "Je to tepelně izolovaná nádoba. Díky tomu můžeme počítat, že si teplo vymění jen kalorimetr, voda a těleso.");
  teorie(T, "t-znamenko", "Horká voda v kalorimetru chladne. Jaké znaménko má její teplo Q = m · c · (t − " + t0 + ")?", "Záporné, protože t je menší než " + t0, ["Kladné, protože voda je teplá", "Kladné, protože teplo je vždy kladné", "Nulové, protože se teplo neztrácí"], "Co teplo odevzdává, má Q záporné. Co ho přijímá, má Q kladné. Dohromady dají nulu.");
  teorie(T, "t-rovnovaha", "Kdy přestane studený váleček v horké vodě přijímat teplo?", "Když mají váleček a voda stejnou teplotu", ["Když má váleček stejné teplo jako voda", "Když voda vychladne na 0 °C", "Když má váleček původní teplotu vody"], "Teplo přechází z teplejšího na chladnější, dokud se teploty nevyrovnají. Té společné říkáme výsledná teplota t.");
  vzorec(T, "v-q", "Vzorec pro teplo je…", "Q = m" + KRAT + "c" + KRAT + "(t − " + t0 + ")", ["Q = " + zl("m" + KRAT + "c", "t − " + t0), "Q = m" + KRAT + "c" + KRAT + "(" + t0 + " + t)", "Q = " + zl("t − " + t0, "m" + KRAT + "c")], "Čím větší hmotnost, kapacita nebo změna teploty, tím víc tepla. Všechno se proto násobí.");
  vzorec(T, "v-c", "Jak z Q = m · c · (t − " + t0 + ") vyjádříš c?", "c = " + zl("Q", "m" + KRAT + "(t − " + t0 + ")"), ["c = " + zl("m" + KRAT + "(t − " + t0 + ")", "Q"), "c = Q" + KRAT + "m" + KRAT + "(t − " + t0 + ")", "c = " + zl("Q" + KRAT + "m", "t − " + t0)], "Obě strany vydělíš vším, čím je c vynásobené: hmotností i rozdílem teplot.");
  vzorec(T, "v-rovnice", "Která rovnice platí pro kalorimetr (k), vodu (v) a těleso (t)?", i("Q", "k") + " + " + i("Q", "v") + " + " + i("Q", "t") + " = 0", [i("Q", "k") + " = " + i("Q", "v") + " = " + i("Q", "t"), i("Q", "k") + " + " + i("Q", "v") + " = " + i("Q", "t"), i("Q", "k") + KRAT + i("Q", "v") + KRAT + i("Q", "t") + " = 0"], "Teplo se neztratí: co jedni odevzdají (záporné Q), druzí přijmou (kladné Q). Součet je nula.");
  vypocet(T, "p-q-voda", function () {
    var m = z([0.1, 0.2, 0.25, 0.5, 1.5, 2]), a = z([15, 20, 25]), d = z([10, 20, 30, 40]), v = m * 4180 * d / 1000;
    return { q: "Kolik tepla potřebuješ, abys vodu ohřál z " + a + " °C na " + (a + d) + " °C?", dano: ["m = " + n(m) + " kg", "c = 4" + MEZ + "180 " + CJ], v: v, j: "kJ", chyby: [m * 4180 * (a + d) / 1000, v * 10, v / m],
      proc: "Q = m · c · (t − " + t0 + ") = " + n(m) + " · 4" + MEZ + "180 · " + d + " = " + n(v * 1000, 4) + " J" + eq(v) + n(v) + " kJ. Dosazuje se rozdíl teplot, ne konečná teplota." };
  });
  vypocet(T, "p-q-gramy", function () {
    var m = z([200, 300, 400, 500]), d = z([20, 25, 40, 50]), l = z([["hliníkový", 896], ["železný", 450]]), v = m / 1000 * l[1] * d;
    return { q: "Kolik tepla přijme " + l[0] + " váleček, když se ohřeje o " + d + " °C?", dano: ["m = " + m + " g", "c = " + l[1] + " " + CJ], v: v, j: "J", chyby: [v * 1000, v / 10, l[1] * d],
      proc: "Nejdřív gramy na kilogramy: " + m + " g = " + n(m / 1000) + " kg. Pak Q = " + n(m / 1000) + " · " + l[1] + " · " + d + "" + eq(v) + n(v) + " J." };
  });
  vypocet(T, "p-c", function () {
    var m = z([0.2, 0.4, 0.5]), d = z([10, 20, 25]), l = z([["hliník", 900], ["železo", 450], ["měď", 380], ["olovo", 130]]), Q = m * l[1] * d;
    return { q: "Těleso přijalo teplo a ohřálo se o " + d + " °C. Jakou má měrnou tepelnou kapacitu?", dano: ["Q = " + n(Q, 4) + " J", "m = " + n(m) + " kg"], v: l[1], j: CJ, chyby: [Q / d, Q / m, Q * m / d],
      proc: "c = " + zl("Q", "m · Δt") + " = " + zl(n(Q, 4), n(m) + " · " + d) + " = " + l[1] + " " + CJ + ". Tomu odpovídá " + l[0] + "." };
  });
  vypocet(T, "p-dt", function () {
    var m = z([0.5, 1, 2]), d = z([5, 10, 15, 20]), Q = m * 4180 * d;
    return { q: "O kolik stupňů se voda ohřeje?", dano: ["Q = " + n(Q / 1000, 4) + " kJ", "m = " + n(m) + " kg", "c = 4" + MEZ + "180 " + CJ], v: d, j: "°C", chyby: [d * m * m, d / 1000, d * 4.18],
      proc: "Δt = " + zl("Q", "m · c") + " = " + zl(n(Q, 5), n(m) + " · 4" + MEZ + "180") + " = " + d + " °C. Kilojouly převeď na jouly." };
  });
  vypocet(T, "p-smichani", function () {
    var m1 = z([1, 2, 3]), m2 = z([1, 2, 4]), a = z([10, 20]), b = z([60, 70, 80, 90]), v = (m1 * a + m2 * b) / (m1 + m2);
    return { q: "Smícháš studenou a horkou vodu. Jaká bude výsledná teplota? Ztráty do okolí zanedbej.", dano: [m1 + " kg vody o teplotě " + a + " °C", m2 + " kg vody o teplotě " + b + " °C"], v: v, j: "°C", chyby: [(m2 * a + m1 * b) / (m1 + m2), (a + b) / 2, b - a, a + b],
      proc: "Kapacita c se vykrátí: t = " + zl(m1 + " · " + a + " + " + m2 + " · " + b, m1 + " + " + m2) + "" + eq(v) + n(v) + " °C. Výsledek musí ležet mezi oběma teplotami, blíž k té, které je víc." };
  });
  vypocet(T, "p-ct", function () {
    var d = z([4, 5, 6]), m = z([0.1, 0.2]), t = z([55, 60, 65]), s = z([20, 25]), Q = 0.1 * 4180 * d, v = Q / (m * (t - s));
    return { q: "Studené těleso dáš do horké vody, teploty se ustálí na " + t + " °C. Jaké c má těleso? Kalorimetr zanedbej.", dano: ["voda: 0,1 kg, z " + (t + d) + " °C na " + t + " °C", "těleso: " + n(m) + " kg, ze " + s + " °C na " + t + " °C"], v: v, j: CJ, chyby: [Q / (m * d), Q / (t - s), Q / (m * t)],
      proc: "Voda odevzdala 0,1 · 4" + MEZ + "180 · " + d + " = " + n(Q, 4) + " J. Stejné teplo přijalo těleso: c = " + zl(n(Q, 4), n(m) + " · " + (t - s)) + "" + eq(v) + n(v) + " " + CJ + "." };
  });

  /* ---------- Hustota ---------- */
  T = "hustota";
  TEMATA.push({ id: T, nazev: "Hustota",
    vzorce: [["ρ = " + zl("m", "V"), "hustota = hmotnost / objem"], ["V = π" + KRAT + "r<sup>2</sup>" + KRAT + "v", "objem válečku, r je poloměr"], ["1 g/cm<sup>3</sup> = 1" + MEZ + "000 kg/m<sup>3</sup>", "převod jednotek"], ["1 mol plynu: 22,4 l", "za normálních podmínek (0 °C)"]],
    pozor: ["Ve vzorci pro válec je poloměr, ne průměr.", "Vzduch: m = 0,79 · 28 + 0,21 · 32 = 28,84 g na mol, ρ ≐ 1,29 kg/m<sup>3</sup>."] });
  teorie(T, "h-identifikace", "Tři válečky mají stejný objem. Který má největší hustotu?", "Ten nejtěžší", ["Ten nejlehčí", "Všechny stejnou", "Bez teploty to nejde určit"], "ρ = m / V. Při stejném objemu rozhoduje jen hmotnost.");
  teorie(T, "h-pul", "Váleček rozřízneš napůl. Co se stane s hustotou poloviny?", "Zůstane stejná", ["Bude poloviční", "Bude dvojnásobná", "Bude čtvrtinová"], "Hmotnost i objem klesnou na polovinu, jejich podíl se nezmění. Hustota je vlastnost látky.");
  teorie(T, "h-vzduch", "Z čeho je hlavně vzduch?", "79 % dusíku a 21 % kyslíku", ["79 % kyslíku a 21 % dusíku", "50 % dusíku a 50 % kyslíku", "79 % dusíku a 21 % oxidu uhličitého"], "S těmito podíly jsi v laboratorce počítal hmotnost jednoho molu vzduchu.");
  vzorec(T, "h-ro", "Vzorec pro hustotu je…", "ρ = " + zl("m", "V"), ["ρ = " + zl("V", "m"), "ρ = m" + KRAT + "V", "ρ = " + zl("m", "V<sup>2</sup>")], "Pomůže jednotka: kg/m<sup>3</sup> znamená kilogramy děleno metry krychlovými.");
  vzorec(T, "h-valec", "Jak spočítáš objem válečku s poloměrem r a výškou v?", "V = π" + KRAT + "r<sup>2</sup>" + KRAT + "v", ["V = 2" + KRAT + "π" + KRAT + "r" + KRAT + "v", "V = π" + KRAT + "r" + KRAT + "v<sup>2</sup>", "V = π" + KRAT + "d<sup>2</sup>" + KRAT + "v"], "Obsah podstavy π · r<sup>2</sup> krát výška. Vzorec 2 · π · r · v je obsah pláště.");
  vypocet(T, "h-ro-g", function () {
    var l = z([["hliník", 2.7], ["železo", 7.9], ["měď", 9], ["olovo", 11.3]]), V = z([10, 20, 50]), m = l[1] * V;
    return { q: "Jakou hustotu má váleček?", dano: ["m = " + n(m) + " g", "V = " + V + " cm³"], v: l[1] * 1000, j: "kg/m³", chyby: [l[1], m * V, l[1] * 100],
      proc: "ρ = " + zl(n(m) + " g", V + " cm³") + " = " + n(l[1]) + " g/cm³ = " + n(l[1] * 1000) + " kg/m³. Odpovídá to látce: " + l[0] + "." };
  });
  vypocet(T, "h-m", function () {
    var l = z([["hliníku", 2700], ["železa", 7900], ["mosazi", 8500]]), V = z([0.002, 0.01, 0.02]), v = l[1] * V;
    return { q: "Kolik váží kus " + l[0] + "?", dano: ["V = " + n(V) + " m³", "ρ = " + n(l[1]) + " kg/m³"], v: v, j: "kg", chyby: [v * 1000, v / 10, v * 10],
      proc: "m = ρ · V = " + n(l[1]) + " · " + n(V) + "" + eq(v) + n(v) + " kg." };
  });
  vypocet(T, "h-valec-v", function () {
    var r = z([1, 2, 3]), v = z([4, 5, 10]), V = Math.PI * r * r * v;
    return { q: "Jaký objem má váleček?", dano: ["průměr d = " + 2 * r + " cm", "výška v = " + v + " cm"], v: V, j: "cm³", chyby: [V * 4, 2 * Math.PI * r * v, Math.PI * r * v * v, V / Math.PI],
      proc: "Poloměr je polovina průměru, r = " + r + " cm. V = π · " + r + "² · " + v + " ≐ " + n(V) + " cm³." };
  });
  vypocet(T, "h-plyn", function () {
    var l = z([["dusíku N<sub>2</sub>", 28], ["kyslíku O<sub>2</sub>", 32], ["oxidu uhličitého CO<sub>2</sub>", 44], ["helia He", 4]]), v = l[1] / 22.4;
    return { q: "Jakou hustotu má plyn za normálních podmínek? 1 mol zabírá 22,4 l.", dano: ["plyn: 1 mol " + l[0], "M = " + l[1] + " g/mol"], v: v, j: "kg/m³", chyby: [22.4 / l[1], l[1] * 22.4, v * 10],
      proc: "ρ = " + zl("m", "V") + " = " + zl(n(l[1] / 1000) + " kg", "0,0224 m³") + "" + eq(v) + n(v) + " kg/m³. Pro srovnání vzduch má 1,29 kg/m³." };
  });

  /* ---------- Izotermický děj ---------- */
  T = "izoterma";
  TEMATA.push({ id: T, nazev: "Izotermický děj",
    vzorce: [["T = konst.", "teplota se nemění"], [p0 + KRAT + V0 + " = p" + KRAT + "V", "tlak a objem jsou nepřímo úměrné"], [graf("p", "V", "izoterma"), "izoterma v p-V diagramu je hyperbola"]],
    pozor: ["Poloviční objem znamená dvojnásobný tlak.", "Jednotky objemu a tlaku stačí mít na obou stranách stejné."] });
  teorie(T, "i-konst", "Co se nemění při izotermickém ději?", "teplota", ["tlak", "objem", "tlak ani objem"], "Isos = stejný, thermos = teplý. Stálá je teplota.");
  teorie(T, "i-pul", "Plyn v injekční stříkačce pomalu stlačíš na polovinu objemu. Teplota se nezmění. Co tlak?", "Zdvojnásobí se", ["Klesne na polovinu", "Nezmění se", "Vzroste čtyřikrát"], "Součin p · V zůstává stejný. V laboratorce ti při zmenšení z 20 ml na 10 ml stoupl tlak z 97,96 kPa na 194,81 kPa, skoro přesně dvakrát.");
  teorie(T, "i-pomalu", "Proč se má plyn při izotermickém ději stlačovat pomalu?", "Aby se teplota stihla vyrovnat s okolím", ["Aby plyn neunikl", "Aby se nezměnil tlak", "Aby se nezměnil objem"], "Rychlým stlačením se plyn zahřeje, a pak už děj není izotermický.");
  vzorec(T, "i-vz", "Který vztah platí při izotermickém ději?", p0 + KRAT + V0 + " = p" + KRAT + "V", [zl(p0, T0) + " = " + zl("p", "T"), zl(V0, T0) + " = " + zl("V", "T"), zl(p0, V0) + " = " + zl("p", "V")], "Ve stavové rovnici se vykrátí stálá teplota a zbude součin tlaku a objemu.");
  vzorec(T, "i-p", "Jak spočítáš nový tlak při izotermickém ději?", "p = " + zl(p0 + KRAT + V0, "V"), ["p = " + zl(p0 + KRAT + "V", V0), "p = " + zl("V", p0 + KRAT + V0), "p = p<sub>0</sub>" + KRAT + "V<sub>0</sub>" + KRAT + "V"], "Kontrola: menší V ve jmenovateli dá větší tlak, a tak to má být.");
  grafy(T, "i-graf", "Který graf ukazuje izotermický děj?", graf("p", "V", "izoterma"), [graf("p", "V", "svisla"), graf("p", "V", "vodorovna"), graf("p", "V", "primka")], "Když objem klesá, tlak roste, a čím je objem menší, tím rychleji. Křivka se jmenuje izoterma, je to část hyperboly.");
  vypocet(T, "i-p-v", function () {
    var a = z([100, 98, 120]), b = z([[20, 10], [20, 16], [30, 12], [50, 20], [12, 18]]), v = a * b[0] / b[1];
    return { q: "Objem plynu se změní při stálé teplotě. Jaký bude tlak?", dano: [p0 + " = " + a + " kPa", V0 + " = " + b[0] + " ml", "V = " + b[1] + " ml"], v: v, j: "kPa", chyby: [a * b[1] / b[0], a + b[0] - b[1], a],
      proc: "p = " + zl(a + " · " + b[0], b[1]) + "" + eq(v) + n(v) + " kPa. Objem se " + (b[1] < b[0] ? "zmenšil, tlak proto stoupl." : "zvětšil, tlak proto klesl.") };
  });
  vypocet(T, "i-v-v", function () {
    var a = z([100, 150, 200]), k = z([2, 4, 0.5, 2.5]), V = z([10, 20, 40]), v = V / k;
    return { q: "Tlak plynu se změní při stálé teplotě. Jaký bude objem?", dano: [p0 + " = " + a + " kPa", V0 + " = " + V + " l", "p = " + n(a * k) + " kPa"], v: v, j: "l", chyby: [V * k, V, V / k / k],
      proc: "V = " + zl(p0 + " · " + V0, "p") + " = " + zl(a + " · " + V, n(a * k)) + "" + eq(v) + n(v) + " l." };
  });

  /* ---------- Izochorický děj ---------- */
  T = "izochora";
  TEMATA.push({ id: T, nazev: "Izochorický děj",
    vzorce: [["V = konst.", "objem se nemění (uzavřená nádoba)"], [zl(p0, T0) + " = " + zl("p", "T"), "tlak a teplota jsou přímo úměrné"], ["p = " + zl(p0 + KRAT + "T", T0), "nový tlak"], ["δ = " + zl("p<sub>e</sub> − p", "p") + KRAT + "100 %", "odchylka naměřeného tlaku p<sub>e</sub> od vypočítaného p"], [graf("p", "V", "svisla"), "izochora v p-V diagramu je svislá"]],
    pozor: ["Teplotu dosazuj v kelvinech: T = t + 273.", "Dvojnásobek stupňů Celsia není dvojnásobek kelvinů."] });
  teorie(T, "o-konst", "Co se nemění při izochorickém ději?", "objem", ["tlak", "teplota", "tlak ani teplota"], "Plyn je v uzavřené pevné nádobě, třeba v zazátkované zkumavce. Mění se tlak a teplota.");
  teorie(T, "o-sprej", "Proč se nesmí sprej házet do ohně?", "Objem je stálý, takže s teplotou roste tlak", ["Plyn se ohřátím smrští", "S teplotou klesá tlak a nádoba se promáčkne", "Teplota plynu zůstává stálá"], "Uzavřená nádoba znamená izochorický děj: p / T je stálé, s teplotou roste tlak.");
  teorie(T, "o-kelvin", "Proč se do p / T dosazují kelviny?", "Tlak je přímo úměrný teplotě jen v kelvinech", ["Kelviny jsou přesnější než stupně Celsia", "Jinak by vyšel tlak v pascalech", "Je to jen zvyk, vyjde to stejně"], "Nula kelvinů je absolutní nula. Se stupni Celsia by plyn při 0 °C měl nulový tlak, a to není pravda.");
  teorie(T, "o-odchylka", "Naměřený tlak je menší než vypočítaný. Jaká vyjde odchylka δ = (p<sub>e</sub> − p) / p · 100 %?", "Záporná", ["Kladná", "Nulová", "Větší než 100 %"], "Od menšího čísla odečítáš větší. V laboratorce to vyšlo −6,7 %, nejspíš proto, že se vzduch neohřál úplně na teplotu vody.");
  vzorec(T, "o-vz", "Který vztah platí při izochorickém ději?", zl(p0, T0) + " = " + zl("p", "T"), [p0 + KRAT + V0 + " = p" + KRAT + "V", p0 + KRAT + T0 + " = p" + KRAT + "T", zl(V0, T0) + " = " + zl("V", "T")], "Ve stavové rovnici se vykrátí stálý objem.");
  vzorec(T, "o-p", "Jak spočítáš nový tlak při izochorickém ději?", "p = " + zl(p0 + KRAT + "T", T0), ["p = " + zl(p0 + KRAT + T0, "T"), "p = " + zl("T", p0 + KRAT + T0), "p = p<sub>0</sub>" + KRAT + "T" + KRAT + "T<sub>0</sub>"], "Kontrola: když se plyn ohřeje, T je větší než " + T0 + " a tlak vyjde větší.");
  grafy(T, "o-graf-pv", "Který graf ukazuje izochorický děj?", graf("p", "V", "svisla"), [graf("p", "V", "izoterma"), graf("p", "V", "vodorovna"), graf("p", "V", "primka")], "Objem je pořád stejný, mění se jen tlak. Čára je proto svislá.");
  grafy(T, "o-graf-pt", "Jak závisí tlak na teplotě v kelvinech při stálém objemu?", graf("p", "T", "primka"), [graf("p", "T", "izoterma"), graf("p", "T", "vodorovna"), graf("p", "T", "klesa")], "Přímá úměrnost: přímka, která míří do počátku.");
  vypocet(T, "o-p-v", function () {
    var a = z([100, 98, 150, 200]), t = z([[7, 77], [27, 87], [27, 127], [20, 80], [17, 75]]), v = a * (t[1] + 273) / (t[0] + 273);
    return { q: "Plyn v uzavřené nádobě se ohřeje. Jaký bude tlak?", dano: [p0 + " = " + a + " kPa", t0 + " = " + t[0] + " °C", "t = " + t[1] + " °C"], v: v, j: "kPa", chyby: [a * t[1] / t[0], a * (t[0] + 273) / (t[1] + 273), a + t[1] - t[0]],
      proc: "Nejdřív kelviny: " + T0 + " = " + (t[0] + 273) + " K, T = " + (t[1] + 273) + " K. p = " + zl(a + " · " + (t[1] + 273), t[0] + 273) + "" + eq(v) + n(v) + " kPa." };
  });
  vypocet(T, "o-t-v", function () {
    var t = z([300, 280, 290]), k = z([1.1, 1.2, 1.25, 1.5]), a = z([100, 200]), v = t * k;
    return { q: "Tlak v uzavřené nádobě stoupl. Na jakou teplotu se plyn ohřál?", dano: [p0 + " = " + a + " kPa", T0 + " = " + t + " K", "p = " + n(a * k) + " kPa"], v: v, j: "K", chyby: [t / k, t + a * k - a, (t - 273) * k],
      proc: "T = " + zl("p · " + T0, p0) + " = " + zl(n(a * k) + " · " + t, a) + "" + eq(v) + n(v) + " K, to je " + n(v - 273) + " °C." };
  });
  vypocet(T, "o-delta", function () {
    var p = z([100, 120, 200]), d = z([-8, -5, -4, 5, 10]), e = p * (1 + d / 100);
    return { q: "Jaká je odchylka měření?", dano: ["vypočítaný tlak p = " + p + " kPa", "naměřený tlak p<sub>e</sub> = " + n(e, 4) + " kPa"], v: d, j: "%", chyby: [-d, e - p, d * 10, 100 + d],
      proc: "δ = " + zl(n(e, 4) + " − " + p, p) + " · 100 = " + n(d) + " %. Znaménko říká, jestli je naměřená hodnota menší (−), nebo větší (+)." };
  });

  /* ---------- Všechny děje a stavová rovnice ---------- */
  T = "stav";
  TEMATA.push({ id: T, nazev: "Stavová rovnice",
    vzorce: [[zl(p0 + KRAT + V0, T0) + " = " + zl("p" + KRAT + "V", "T"), "platí pro každý děj se stálým množstvím plynu"], ["T = t + 273", "převod °C na K"], [zl(V0, T0) + " = " + zl("V", "T"), "izobarický děj, tlak je stálý (v laboratorce nebyl)"], [graf("p", "V", "vodorovna"), "izobara v p-V diagramu je vodorovná"]],
    pozor: ["Co je stálé, ve stavové rovnici vykrať. Zbyde ti vzorec pro daný děj.", "Přesně je 0 °C = 273,15 K, na školní výpočty stačí 273."] });
  teorie(T, "s-kratit", "Jak ze stavové rovnice dostaneš vzorec pro izochorický děj?", "Vykrátíš objem, protože je stálý", ["Vykrátíš tlak, protože je stálý", "Vykrátíš teplotu, protože je stálá", "Dosadíš za objem nulu"], "Stejným postupem dostaneš i ostatní děje, stačí pamatovat si jednu rovnici.");
  teorie(T, "s-zkumavka", "Zazátkovanou zkumavku se vzduchem ponoříš do horké vody. Jaký je to děj?", "izochorický", ["izotermický", "izobarický", "žádný, nic se nemění"], "Zkumavka nemění objem. Teplota a tlak rostou.");
  teorie(T, "s-strikacka", "Zmenšuješ objem vzduchu v ucpané stříkačce a teplota zůstává stejná. Jaký je to děj?", "izotermický", ["izochorický", "izobarický", "žádný, nic se nemění"], "Stálá teplota znamená izotermický děj. Objem klesá, tlak roste.");
  teorie(T, "s-balonek", "Vzduch pod volným pístem se ohřívá, píst se posouvá a tlak zůstává stejný. Jaký je to děj?", "izobarický", ["izotermický", "izochorický", "žádný, nic se nemění"], "Baros = tíha. Stálý je tlak, s teplotou roste objem.");
  teorie(T, "s-dvakrat", "Plyn má 20 °C. Při které teplotě bude mít ve stejném objemu dvojnásobný tlak?", "313 °C", ["40 °C", "293 °C", "586 °C"], "20 °C = 293 K. Dvojnásobek je 586 K, a to je 586 − 273 = 313 °C.");
  vzorec(T, "s-vz", "Jak zní stavová rovnice pro stálé množství plynu?", zl(p0 + KRAT + V0, T0) + " = " + zl("p" + KRAT + "V", "T"), [zl(p0 + KRAT + T0, V0) + " = " + zl("p" + KRAT + "T", "V"), zl(V0 + KRAT + T0, p0) + " = " + zl("V" + KRAT + "T", "p"), p0 + KRAT + V0 + KRAT + T0 + " = p" + KRAT + "V" + KRAT + "T"], "Tlak krát objem lomeno teplota je pořád stejné číslo.");
  vzorec(T, "s-bar", "Který vztah platí při stálém tlaku?", zl(V0, T0) + " = " + zl("V", "T"), [zl(p0, T0) + " = " + zl("p", "T"), p0 + KRAT + V0 + " = p" + KRAT + "V", V0 + KRAT + T0 + " = V" + KRAT + "T"], "Ve stavové rovnici vykrátíš stálý tlak. Je to izobarický děj.");
  grafy(T, "s-graf", "Který graf ukazuje děj se stálým tlakem?", graf("p", "V", "vodorovna"), [graf("p", "V", "svisla"), graf("p", "V", "izoterma"), graf("p", "V", "primka")], "Tlak je na svislé ose a nemění se, čára je vodorovná. Říká se jí izobara.");
  vypocet(T, "s-kelvin", function () {
    var t = z([-20, -10, 15, 22, 36, 50, 100]), v = t + 273;
    return { q: "Kolik je to kelvinů?", dano: ["t = " + n(t) + " °C"], v: v, j: "K", chyby: [273 - t, t + 100, t + 373],
      proc: "T = t + 273 = " + (t < 0 ? "(" + n(t) + ")" : t) + " + 273 = " + v + " K." };
  });
  vypocet(T, "s-v-t", function () {
    var V = z([2, 5, 10]), t = z([[27, 87], [27, 177], [7, 77]]), v = V * (t[1] + 273) / (t[0] + 273);
    return { q: "Plyn se ohřeje při stálém tlaku. Jaký bude mít objem?", dano: [V0 + " = " + V + " l", t0 + " = " + t[0] + " °C", "t = " + t[1] + " °C"], v: v, j: "l", chyby: [V * t[1] / t[0], V * (t[0] + 273) / (t[1] + 273), V],
      proc: "V = " + zl(V0 + " · T", T0) + " = " + zl(V + " · " + (t[1] + 273), t[0] + 273) + "" + eq(v) + n(v) + " l." };
  });
  vypocet(T, "s-vse", function () {
    var a = z([100, 200]), V = z([[10, 5], [20, 10], [12, 8]]), t = z([[300, 330], [300, 360], [280, 350]]), v = a * V[0] * t[1] / t[0] / V[1];
    return { q: "Plyn stlačíš a zároveň ohřeješ. Jaký bude tlak?", dano: [p0 + " = " + a + " kPa, " + V0 + " = " + V[0] + " l, " + T0 + " = " + t[0] + " K", "V = " + V[1] + " l, T = " + t[1] + " K"], v: v, j: "kPa", chyby: [a * V[0] / V[1], a * V[1] * t[1] / t[0] / V[0], a * V[0] * t[0] / t[1] / V[1]],
      proc: "p = " + zl(p0 + " · " + V0 + " · T", T0 + " · V") + " = " + zl(a + " · " + V[0] + " · " + t[1], t[0] + " · " + V[1]) + "" + eq(v) + n(v) + " kPa. Stlačení i ohřátí tlak zvyšují." };
  });
})();
if (typeof module !== "undefined") module.exports = { ULOHY: ULOHY, TEMATA: TEMATA };

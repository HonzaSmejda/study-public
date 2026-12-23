/* Chemie: rychlost reakcí a rovnováha. Vychází z pracovních listů LC1 (rychlost) a LC2 (Le Chatelierův princip) v repu skola.
   Úloha = { id, tema, druh, udelej() }. udelej() vrátí { q, dano, spravne, spatne, proc }. Kontrola: node nastroje/kontrola.js */
var ULOHY = [];
var TEMATA = [];
(function () {
  "use strict";
  var MEZ = "\u00a0";
  function z(p) { return p[Math.floor(Math.random() * p.length)]; }
  function zaokr(x) { return +(x * (1 + 1e-12)).toPrecision(3); }
  function n(x) { return String(zaokr(x)).replace(".", ","); }
  function eq(x) { return Math.abs(x - zaokr(x)) < 1e-9 * Math.abs(x) ? " = " : " ≐ "; }
  function zl(a, b) { return '<span class="zl"><span>' + a + "</span><span>" + b + "</span></span>"; }
  /* chemický zápis: číslo za písmenem nebo závorkou je dolní index, {2+} je náboj */
  function c(s) { return s.replace(/([A-Za-z)\]])(\d+)/g, "$1<sub>$2</sub>").replace(/\{(.+?)\}/g, "<sup>$1</sup>"); }
  function pevna(druh) { return function (tema, id, q, spravne, spatne, proc, dano) { ULOHY.push({ id: id, tema: tema, druh: druh, udelej: function () {
    return { q: c(q), dano: dano && dano.map(c), spravne: c(spravne), spatne: spatne.map(c), proc: c(proc) };
  } }); }; }
  var teorie = pevna("teorie"), rovnice = pevna("rovnice");
  function nahodna(druh, tema, id, f) { ULOHY.push({ id: id, tema: tema, druh: druh, udelej: f }); }
  function vypocet(tema, id, f) { nahodna("vypocet", tema, id, function () {
    var u = f(), h = [u.v];
    u.chyby.concat([u.v * 2, u.v / 2, u.v * 10, u.v / 10, u.v * 1.5]).forEach(function (x) {
      if (h.length < 4 && isFinite(x) && h.every(function (y) { return Math.abs(x - y) > 0.04 * Math.max(Math.abs(x), Math.abs(y)); })) h.push(x);
    });
    var t = h.map(function (x) { return n(x) + (u.j ? MEZ + u.j : ""); });
    return { q: u.q, dano: u.dano, spravne: t[0], spatne: t.slice(1), proc: u.proc };
  }); }

  /* ---------- Rychlost reakce ---------- */
  var T = "rychlost";
  TEMATA.push({ id: T, nazev: "Co mění rychlost",
    vzorce: [["vyšší koncentrace", "rychleji, částice se častěji srážejí"], ["vyšší teplota", "rychleji, víc srážek má dost energie"], ["větší povrch (prášek)", "rychleji, k reakci se dostane víc částic"], ["katalyzátor", "rychleji, sníží aktivační energii a sám se nespotřebuje"], ["vyšší tlak", "rychleji jen u plynů, zvýší jejich koncentraci"]],
    pozor: ["Kratší čas znamená vyšší rychlost.", "Účinná srážka potřebuje dost energie a vhodnou orientaci částic."] });
  teorie(T, "r-reakce", "Co se děje při chemické reakci s atomy?", "Přeskupí se, staré vazby zaniknou a vzniknou nové", ["Některé zaniknou a jiné vzniknou", "Změní se na atomy jiných prvků", "Nic, změní se jen skupenství"], "Atomů je před reakcí i po ní stejně. Mění se jen to, jak jsou spojené.");
  teorie(T, "r-srazka", "Kdy je srážka dvou částic účinná?", "Když mají dost energie a vhodnou orientaci", ["Vždy, když se potkají", "Jen když je přítomen katalyzátor", "Když se částice pohybují co nejpomaleji"], "Bez dostatečné energie nebo ve špatném natočení se částice jen odrazí.");
  teorie(T, "r-hodiny", "Čím se roztok v „chemických hodinách“ zbarví domodra?", "Jodem, který vytvoří komplex se škrobem", ["Jodičnanem draselným", "Kyselinou sírovou", "Siřičitanem sodným"], "Dokud je v roztoku siřičitan, hned vznikající jod spotřebuje. Když dojde, jod zůstane a se škrobem zmodrá.");
  teorie(T, "r-voda", "Do které baňky přidáš nejvíc vody, ta zmodrá…", "jako poslední", ["jako první", "stejně rychle jako ostatní", "vůbec nezmodrá"], "Voda sníží koncentraci, srážek je méně. V laboratorce to bylo 30 s bez vody a 143 s se 75 ml vody.");
  teorie(T, "r-mangan", "Roztok manganistanu s kyselinou šťavelovou zahřeješ z 20 °C na 60 °C. Kdy se odbarví?", "Dřív", ["Později", "Za stejnou dobu", "Teplý roztok se neodbarví"], "Při vyšší teplotě se částice pohybují rychleji a víc srážek má potřebnou energii.");
  teorie(T, "r-zinek", "Do kyseliny chlorovodíkové dáš stejnou hmotnost zinku jako granuli a jako prášek. Co reaguje rychleji?", "Prášek, má větší povrch", ["Granule, má větší povrch", "Granule, je těžší", "Obojí stejně, hmotnost je stejná"], "Reakce běží jen na povrchu zinku. Prášek ho má při stejné hmotnosti mnohem víc.");
  teorie(T, "r-propustka", "Hořčíkový prášek reaguje s 2,0M kyselinou sírovou při 25 °C. Co reakci zrychlí?", "Zvýšení teploty na 35 °C", ["Použití 1,0M kyseliny", "Páska hořčíku místo prášku", "Přidání vody do kyseliny"], "Zředění kyseliny sníží koncentraci a páska má menší povrch. Obojí reakci zpomalí.");
  teorie(T, "r-tlak", "U které reakce změní tlak rychlost nejvíc?", "N2 + 3 H2 → 2 NH3 (všechno plyny)", ["Zn + 2 HCl → ZnCl2 + H2 (kov a roztok)", "H{+} + OH{−} → H2O (roztok)", "Na každou stejně"], "Tlak stlačí jen plyny. Jejich částice jsou pak blíž u sebe a častěji se srážejí.");
  teorie(T, "r-kat", "Co udělá katalyzátor?", "Reakci zrychlí a sám se nespotřebuje", ["Reakci zrychlí a změní se na produkt", "Zvýší množství produktu v rovnováze", "Zvýší teplotu směsi"], "Umožní reakci cestu s nižší aktivační energií.");
  nahodna("posun", T, "r-zmena", function () {
    var a = z([["roztok zředíš vodou", 0, "Klesne koncentrace, srážek je méně."], ["směs zahřeješ", 1, "Částice jsou rychlejší a víc srážek má dost energie."], ["směs ochladíš", 0, "Částice jsou pomalejší a méně srážek má dost energie."], ["pevnou látku rozdrtíš na prášek", 1, "Zvětší se povrch, na kterém reakce běží."], ["přidáš katalyzátor", 1, "Sníží se aktivační energie."], ["zvýšíš koncentraci kyseliny", 1, "Ve stejném objemu je víc částic a častěji se srážejí."]]);
    return { q: "Kov reaguje s kyselinou. Co se stane s rychlostí, když " + a[0] + "?", spravne: a[1] ? "Zvýší se" : "Sníží se", spatne: [a[1] ? "Sníží se" : "Zvýší se", "Nezmění se"], proc: a[2] };
  });
  vypocet(T, "r-krat", function () {
    var t = z([[30, 60], [30, 90], [20, 80], [40, 100], [25, 100], [30, 75]]), v = t[1] / t[0];
    return { q: "Stejná reakce doběhla v baňce 1 a v baňce 2 za různou dobu. Kolikrát rychlejší byla v baňce 1?", dano: ["baňka 1: " + t[0] + " s", "baňka 2: " + t[1] + " s"], v: v, j: "×", chyby: [t[0] / t[1], t[1] - t[0], v * v],
      proc: "Rychlost je nepřímo úměrná času: " + zl(t[1], t[0]) + " = " + n(v) + ". Kratší čas znamená rychlejší reakci." };
  });
  vypocet(T, "r-prumer", function () {
    var a = z([0.5, 0.8, 1]), u = z([0.1, 0.2, 0.3]), t = z([10, 20, 50]), v = u / t;
    return { q: "Jaká byla průměrná rychlost úbytku reaktantu?", dano: ["na začátku " + n(a) + " mol/l", "po " + t + " s " + n(a - u) + " mol/l"], v: v, j: "mol/(l·s)", chyby: [(a - u) / t, a / t, u * t],
      proc: "v = " + zl("změna koncentrace", "čas") + " = " + zl(n(a) + " − " + n(a - u), t) + eq(v) + n(v) + " mol/(l·s)." };
  });
  vypocet(T, "r-redeni", function () {
    var k = z([0.02, 0.04, 0.1, 0.2]), V = z([[50, 50], [50, 100], [50, 150], [100, 100], [20, 80]]), v = k * V[0] / (V[0] + V[1]);
    return { q: "K roztoku přiliješ vodu. Jaká bude koncentrace?", dano: ["roztok: " + V[0] + " ml, " + n(k) + " mol/l", "voda: " + V[1] + " ml"], v: v, j: "mol/l", chyby: [k * V[0] / V[1], k * V[1] / (V[0] + V[1]), k * (V[0] + V[1]) / V[0], k],
      proc: "Látky je pořád stejně, jen ve větším objemu: c = " + zl(n(k) + " · " + V[0], V[0] + V[1]) + eq(v) + n(v) + " mol/l. Dělí se celkovým objemem, ne jen vodou." };
  });

  /* ---------- Rovnováha ---------- */
  T = "rovnovaha";
  TEMATA.push({ id: T, nazev: "Chemická rovnováha",
    vzorce: [["rovnováha", "přímá i zpětná reakce běží stejně rychle, koncentrace se nemění"], ["Le Chatelierův princip", "soustava se snaží účinek zásahu zmenšit"], [c("a A + b B ⇌ c C"), "obecná reakce"], ["K = " + zl(c("[C]{c}"), c("[A]{a} · [B]{b}")), "produkty nahoře, reaktanty dole, koeficienty jsou mocniny"]],
    pozor: ["Rovnovážná konstanta K závisí jen na teplotě.", "Rovnováha neznamená, že je všeho stejně, ani že se nic neděje."] });
  teorie(T, "k-co", "Co platí v chemické rovnováze?", "Přímá i zpětná reakce běží stejně rychle", ["Obě reakce se zastavily", "Reaktantů a produktů je stejně", "Všechny reaktanty se spotřebovaly"], "Reakce běží dál oběma směry, jen se jejich účinky vyruší. Koncentrace se proto nemění.");
  teorie(T, "k-lch", "Co říká Le Chatelierův princip?", "Soustava se snaží účinek vnějšího zásahu zmenšit", ["Soustava účinek zásahu zesílí", "Soustava se po zásahu vždy vrátí do původního stavu", "Rovnováhu nejde zvenku ovlivnit"], "Když něco přidáš, část toho se spotřebuje. Když zahřeješ, posílí reakce, která teplo spotřebovává.");
  teorie(T, "k-vpravo", "Co znamená, že se rovnováha posunula doprava?", "Vzniklo víc produktů", ["Vzniklo víc reaktantů", "Zvětšila se rovnovážná konstanta", "Reakce se zastavila"], "Produkty jsou v rovnici napravo. Konstanta se mění jen s teplotou.");
  teorie(T, "k-konst", "Za stálé teploty přidáš reaktant. Co se stane s rovnovážnou konstantou?", "Nezmění se", ["Zvětší se", "Zmenší se", "Klesne na nulu"], "Změní se složení směsi, a to právě tak, aby hodnota K zůstala stejná.");
  teorie(T, "k-teplota", "Co jediné změní hodnotu rovnovážné konstanty dané reakce?", "Změna teploty", ["Změna koncentrace", "Změna tlaku", "Přidání katalyzátoru"], "Koncentrace a tlak mění složení směsi, katalyzátor jen rychlost. K závisí na teplotě.");
  [["k-nh3", "N2 + 3 H2 ⇌ 2 NH3", "[NH3]{2}", "[N2] · [H2]{3}", "2 [NH3]", "[N2] · 3 [H2]"], ["k-hi", "H2 + I2 ⇌ 2 HI", "[HI]{2}", "[H2] · [I2]", "2 [HI]", "[H2] + [I2]"], ["k-so3", "2 SO2 + O2 ⇌ 2 SO3", "[SO3]{2}", "[SO2]{2} · [O2]", "2 [SO3]", "2 [SO2] · [O2]"]].forEach(function (r) {
    rovnice(T, r[0], "Jak se zapíše rovnovážná konstanta?", "K = " + zl(c(r[2]), c(r[3])), ["K = " + zl(c(r[3]), c(r[2])), "K = " + zl(c(r[4]), c(r[5])), "K = " + c(r[2]) + " · " + c(r[3])], "Produkty nahoru, reaktanty dolů. Čísla z rovnice se píšou jako mocniny.", [r[1]]);
  });
  vypocet(T, "k-vypocet", function () {
    var a = z([0.1, 0.2, 0.5]), b = z([0.1, 0.2, 0.4]), h = z([0.6, 0.8, 1]), v = h * h / (a * b);
    return { q: "Spočítej rovnovážnou konstantu.", dano: [c("H2 + I2 ⇌ 2 HI"), c("[H2] = ") + n(a) + c(" mol/l, [I2] = ") + n(b) + " mol/l", "[HI] = " + n(h) + " mol/l"], v: v, j: "", chyby: [h / (a * b), 2 * h / (a * b), a * b / (h * h), h * h / (a + b)],
      proc: "K = " + zl(c("[HI]{2}"), c("[H2] · [I2]")) + " = " + zl(n(h) + "²", n(a) + " · " + n(b)) + eq(v) + n(v) + ". Nezapomeň na druhou mocninu." };
  });

  /* ---------- Posun rovnováhy ---------- */
  T = "posun";
  TEMATA.push({ id: T, nazev: "Kam se posune",
    vzorce: [["přidáš reaktant", "doprava"], ["odebereš produkt", "doprava"], ["přidáš produkt", "doleva"], ["zahřeješ", "ve směru, který teplo spotřebuje (endotermickém)"], ["zvýšíš tlak", "na stranu s menším počtem molekul plynu"], ["přidáš katalyzátor", "neposune se, jen se dřív ustaví"]],
    pozor: ["Exotermická reakce teplo uvolňuje: zahřátí ji posune doleva.", "Je-li plynů na obou stranách stejně, tlak rovnováhu neposune."] });
  /* [rovnice, exotermická, molekul plynu vlevo, vpravo, reaktant, produkt] */
  var R = [["N2 + 3 H2 ⇌ 2 NH3", 1, 4, 2, "N2", "NH3"], ["2 SO2 + O2 ⇌ 2 SO3", 1, 3, 2, "O2", "SO3"], ["CO + 2 H2 ⇌ CH3OH", 1, 3, 1, "CO", "CH3OH"], ["N2O4 ⇌ 2 NO2", 0, 1, 2, "N2O4", "NO2"], ["PCl5 ⇌ PCl3 + Cl2", 0, 1, 2, "PCl5", "Cl2"], ["N2 + O2 ⇌ 2 NO", 0, 2, 2, "O2", "NO"]];
  var RUZNE = R.filter(function (r) { return r[2] !== r[3]; }), SMER = ["Doleva", "Doprava", "Neposune se"];
  function posun(id, vyber, f) { nahodna("posun", T, id, function () {
    var r = z(vyber), o = f(r);   // o = [zásah, směr, vysvětlení]
    return { q: "Kam se posune rovnováha, když " + c(o[0]) + "?", dano: [c(r[0]), "všechny látky jsou plyny, přímá reakce je " + (r[1] ? "exotermická" : "endotermická")], spravne: SMER[o[1]], spatne: SMER.filter(function (_, i) { return i !== o[1]; }), proc: c(o[2]) };
  }); }
  posun("p-reaktant", R, function (r) { return ["přidáš " + r[4], 1, "Soustava část přidaného " + r[4] + " spotřebuje, a tím vznikne víc produktů."]; });
  posun("p-produkt-pryc", R, function (r) { return ["budeš odebírat " + r[5], 1, "Soustava chybějící produkt doplňuje. Tak se v praxi zvyšuje výtěžek."]; });
  posun("p-produkt", R, function (r) { return ["přidáš " + r[5], 0, "Soustava se přebytku produktu zbavuje zpětnou reakcí."]; });
  posun("p-reaktant-pryc", R, function (r) { return ["odebereš " + r[4], 0, "Soustava chybějící reaktant doplňuje zpětnou reakcí."]; });
  posun("p-zahrat", R, function (r) { return ["směs zahřeješ", r[1] ? 0 : 1, "Zahřátí posílí reakci, která teplo spotřebovává. Přímá reakce je " + (r[1] ? "exotermická, teplo tedy spotřebovává ta zpětná." : "endotermická, takže právě ta.")]; });
  posun("p-chladit", R, function (r) { return ["směs ochladíš", r[1] ? 1 : 0, "Ochlazení posílí reakci, která teplo uvolňuje. Přímá reakce je " + (r[1] ? "exotermická, takže právě ta." : "endotermická, teplo tedy uvolňuje ta zpětná.")]; });
  posun("p-tlak", RUZNE, function (r) { return ["zvýšíš tlak zmenšením objemu", r[3] < r[2] ? 1 : 0, "Vlevo je molekul plynu " + r[2] + ", vpravo " + r[3] + ". Soustava tlak snižuje tím, že jde tam, kde je jich méně."]; });
  posun("p-tlak-dolu", RUZNE, function (r) { return ["snížíš tlak zvětšením objemu", r[3] > r[2] ? 1 : 0, "Vlevo je molekul plynu " + r[2] + ", vpravo " + r[3] + ". Při nižším tlaku jde soustava tam, kde je jich víc."]; });
  posun("p-tlak-nic", [R[5]], function () { return ["zvýšíš tlak zmenšením objemu", 2, "Na obou stranách jsou dvě molekuly plynu. Posun by tlak nezměnil, takže se nic neposune."]; });
  posun("p-kat", R, function () { return ["přidáš katalyzátor", 2, "Katalyzátor zrychlí přímou i zpětnou reakci stejně. Rovnováha se jen dřív ustaví."]; });

  /* ---------- Sraženiny ---------- */
  T = "srazeniny";
  TEMATA.push({ id: T, nazev: "Sraženiny a hydroxidy",
    vzorce: [[c("Zn(OH)2 ⇌ Zn{2+} + 2 OH{−}"), "rozpouštění sraženiny"], [c("H{+} + OH{−} → H2O"), "kyselina odebírá OH<sup>−</sup>, sraženina se rozpustí"], [c("Zn{2+} + 4 OH{−} ⇌ [Zn(OH)4]{2−}"), "v nadbytku NaOH vzniká rozpustný komplex"], [c("Zn{2+} + 4 NH3 ⇌ [Zn(NH3)4]{2+}"), "komplex s amoniakem"]],
    pozor: [c("Zn(OH)2 je amfoterní: rozpustí ho kyselina i nadbytek hydroxidu. Mg(OH)2 rozpustí jen kyselina."), "V tvé laboratorce to s amoniakem vyšlo jinak než podle teorie. Tady se učíš teorii."] });
  teorie(T, "z-co", "Co je sraženina?", "Málo rozpustná pevná látka, která vznikne reakcí v roztoku", ["Zbytek látky, která se nestihla rozpustit", "Plyn unikající z roztoku", "Každá bílá látka ve vodě"], "Vyloučí se z roztoku, protože se v něm rozpustí jen velmi málo.");
  teorie(T, "z-amf", "Co znamená, že je Zn(OH)2 amfoterní?", "Reaguje s kyselinami i se zásadami", ["Nereaguje s ničím", "Reaguje jen s kyselinami", "Reaguje jen se zásadami"], "Proto se rozpustí v HCl i v nadbytku NaOH. Mg(OH)2 amfoterní není.");
  [["z-zn-hcl", "Zn(OH)2", "HCl", 1, "Ionty H{+} vážou OH{−} na vodu. Rovnováha rozpouštění se posune doprava."], ["z-mg-hcl", "Mg(OH)2", "HCl", 1, "Ionty H{+} vážou OH{−} na vodu. V kyselině se proto rozpustí oba hydroxidy."], ["z-zn-naoh", "Zn(OH)2", "nadbytek NaOH", 1, "Vzniká rozpustný komplex [Zn(OH)4]{2−}, protože je Zn(OH)2 amfoterní."], ["z-mg-naoh", "Mg(OH)2", "nadbytek NaOH", 0, "Mg(OH)2 není amfoterní. Další ionty OH{−} naopak posunou rovnováhu k pevné látce."], ["z-zn-nh3", "Zn(OH)2", "nadbytek NH3", 1, "Amoniak váže Zn{2+} do rozpustného komplexu [Zn(NH3)4]{2+}. V laboratorce se to nepovedlo, nejspíš bylo činidla málo."]].forEach(function (r) {
    teorie(T, r[0], "Ke sraženině " + r[1] + " přidáš " + r[2] + ". Co se má stát podle teorie?", r[3] ? "Rozpustí se" : "Nerozpustí se", [r[3] ? "Nerozpustí se" : "Rozpustí se", "Zmodrá"], r[4]);
  });
  teorie(T, "z-proc-hcl", "Proč kyselina rozpustí hydroxid?", "Její H{+} odebírají OH{−} a rovnováha rozpouštění se posune doprava", ["Její H{+} vytvoří s kovem komplex", "Zvýší koncentraci OH{−}", "Sníží rovnovážnou konstantu"], "H{+} + OH{−} → H2O. Soustava chybějící OH{−} doplňuje rozpouštěním sraženiny.");
  teorie(T, "z-volne", "Co se stane s volnými ionty Zn{2+}, když vzniká komplex [Zn(NH3)4]{2+}?", "Jejich koncentrace klesne", ["Jejich koncentrace stoupne", "Nezmění se", "Změní se na kov"], "Jsou navázané v komplexu. Sraženina je proto začne doplňovat a rozpouští se.");
  rovnice(T, "z-vznik", "Která iontová rovnice popisuje vznik sraženiny hydroxidu hořečnatého?", "Mg{2+} + 2 OH{−} → Mg(OH)2", ["Mg{2+} + OH{−} → MgOH", "Mg + 2 H2O → Mg(OH)2 + H2", "Mg(OH)2 → Mg{2+} + 2 OH{−}"], "Náboje se musí vyrovnat: na jeden Mg{2+} připadají dva OH{−}.");
  rovnice(T, "z-neutr", "Která rovnice popisuje, co udělá kyselina s ionty OH{−}?", "H{+} + OH{−} → H2O", ["H{+} + OH{−} → H2 + O2", "2 H{+} + OH{−} → H3O", "H2O → H{+} + OH{−}"], "Je to neutralizace, vzniká voda.");
  rovnice(T, "z-komplex", "Která rovnice popisuje rozpouštění zinečnatých iontů v nadbytku hydroxidu?", "Zn{2+} + 4 OH{−} ⇌ [Zn(OH)4]{2−}", ["Zn{2+} + 4 NH3 ⇌ [Zn(NH3)4]{2+}", "Zn{2+} + 2 OH{−} → Zn(OH)2", "Zn + 2 HCl → ZnCl2 + H2"], "Kontrola náboje: 2+ a čtyřikrát 1− dá dohromady 2−.");

  /* ---------- Rovnice: koeficienty ---------- */
  T = "koeficienty";
  TEMATA.push({ id: T, nazev: "Vyčíslení rovnic",
    vzorce: [[c("Zn + 2 HCl → ZnCl2 + H2"), "vodík uniká jako bublinky"], [c("Mg + H2SO4 → MgSO4 + H2"), "hořčík s kyselinou sírovou"], [c("KIO3 + 3 Na2SO3 → KI + 3 Na2SO4"), "první krok chemických hodin"]],
    pozor: ["Na obou stranách musí být od každého prvku stejně atomů.", "Mění se jen čísla před vzorci, nikdy indexy ve vzorci."] });
  [["e-zn", ["Zn", "HCl"], ["ZnCl2", "H2"], [1, 2, 1, 1]], ["e-kio3", ["KIO3", "Na2SO3"], ["KI", "Na2SO4"], [1, 3, 1, 3]], ["e-jod", ["KI", "KIO3", "H2SO4"], ["I2", "K2SO4", "H2O"], [5, 1, 3, 3, 3, 3]], ["e-kmno4", ["(COOH)2", "KMnO4", "H2SO4"], ["MnSO4", "K2SO4", "CO2", "H2O"], [5, 2, 3, 2, 1, 10, 8]], ["e-nh3", ["N2", "H2"], ["NH3"], [1, 3, 2]], ["e-so3", ["SO2", "O2"], ["SO3"], [2, 1, 2]], ["e-al", ["Al", "HCl"], ["AlCl3", "H2"], [2, 6, 2, 3]], ["e-mgoh", ["Mg(OH)2", "HCl"], ["MgCl2", "H2O"], [1, 2, 1, 2]]].forEach(function (r) {
    var latky = r[1].concat(r[2]), L = r[1].length;
    function zapis(k) { return latky.map(function (x, i) { return (i ? i === L ? " → " : " + " : "") + (k(i) === 1 ? "" : k(i) + MEZ) + c(x); }).join(""); }
    ULOHY.push({ id: r[0], tema: T, druh: "rovnice", latky: latky, leva: L, koef: r[3], udelej: function () {
      var i = z(r[3].map(function (_, j) { return j; })), v = r[3][i], jine = [1, 2, 3, 4, 5, 6, 8, 10].filter(function (x) { return x !== v; }).sort(function (a, b) { return Math.abs(a - v) - Math.abs(b - v); }).slice(0, 3);
      return { q: "Které číslo patří místo otazníku? (Když tam nic nepíšeš, je to 1.)", dano: [zapis(function (j) { return j === i ? "?" : r[3][j]; })], spravne: String(v), spatne: jine.map(String), proc: "Celá rovnice: " + zapis(function (j) { return r[3][j]; }) + ". Od každého prvku je na obou stranách stejně atomů." };
    } });
  });
})();
if (typeof module !== "undefined") module.exports = { ULOHY: ULOHY, TEMATA: TEMATA };

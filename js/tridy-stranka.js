/* Stránka tříd: seznam (#/), jedna třída (#/trida/ID) a pozvánka (#/kod/ABC123).
   Názvy a přezdívky píšou uživatelé, proto se do stránky vkládají jen jako text, nikdy jako HTML. */
import { zapnuto, firebase, nactiProfil, posliBody, tyden, minulyTyden, POSTAVICKY } from "./ucet.js";
import * as T from "./tridy.js";

const obsah = document.getElementById("obsah"), zprava = document.getElementById("zprava"), zpet = document.getElementById("zpet");
const POZVANKA = "aprendo-pozvanka";

/* ---------- pomocné ---------- */
function p(znacka, vlastnosti, ...deti) {
  const el = document.createElement(znacka);
  for (const [k, v] of Object.entries(vlastnosti || {})) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...deti.flat().filter(d => d != null && d !== false));
  return el;
}
const obrazek = (slozka, id, seznam, velikost, trida) =>
  p("img", { src: "../img/" + slozka + "/" + (seznam[id] ? id : Object.keys(seznam)[0]) + ".svg", alt: "", width: velikost, height: velikost, className: trida || "" });
const znak = id => obrazek("znaky", id, T.ZNAKY, 48, "znak");
const postavicka = id => obrazek("postavicky", id, POSTAVICKY, 40);
function sklonuj(n, jeden, dva, pet) { return n + " " + (n === 1 ? jeden : n >= 2 && n <= 4 ? dva : pet); }
const lidi = n => sklonuj(n, "člověk", "lidi", "lidí");
const bodu = n => sklonuj(n, "bod", "body", "bodů");
function rekni(text, chyba) { zprava.textContent = text || ""; zprava.className = chyba ? "chyba" : ""; if (text) zprava.scrollIntoView({ block: "nearest" }); }

let pracuje = false;
async function delej(prace) {
  if (pracuje) return;
  pracuje = true; rekni("");
  const tl = [...document.querySelectorAll("button")]; tl.forEach(b => b.disabled = true);
  try { await prace(); }
  catch (e) {
    if (e instanceof T.ChybaTridy) rekni(e.message, true);
    else { console.error(e); rekni(e.code === "unavailable" || !navigator.onLine ? "Nejde se připojit. Zkontroluj internet a zkus to znovu." : "Něco se nepovedlo. Zkus to prosím znovu.", true); }
  }
  tl.forEach(b => b.disabled = false);
  pracuje = false;
}
const tl = (text, prace, trida = "tl") => p("button", { type: "button", className: trida, onclick: () => delej(prace) }, text);
/* Co nejde vrátit, chce druhé klepnutí. */
function tlJisteni(text, otazka, prace, trida = "tl pozor") {
  let jiste = false;
  const b = p("button", { type: "button", className: trida, onclick: () => {
    if (jiste) { delej(prace); return; }
    jiste = true; b.textContent = otazka;
    setTimeout(() => { jiste = false; b.textContent = text; }, 4000);
  } }, text);
  return b;
}
function vyberZnaku(vychozi) {
  let vybrany = vychozi;
  const mrizka = p("div", { className: "postavicky" }, Object.entries(T.ZNAKY).map(([id, nazev]) =>
    p("button", { type: "button", "aria-pressed": String(id === vychozi), onclick: e => {
      vybrany = id;
      mrizka.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
    } }, obrazek("znaky", id, T.ZNAKY, 64), nazev)));
  return { prvek: p("fieldset", null, p("legend", null, "Znak"), mrizka), hodnota: () => vybrany };
}
const poleNazvu = hodnota => p("input", { type: "text", minLength: 2, maxLength: 30, required: true, autocomplete: "off", value: hodnota || "" });
const formular = (prace, ...deti) => p("form", { onsubmit: e => { e.preventDefault(); delej(prace); } }, ...deti);
function nazevZ(pole) {
  const n = pole.value.trim().replace(/\s+/g, " ");
  if (n.length < 2) throw new T.ChybaTridy("Název musí mít aspoň 2 znaky.");
  return n;
}
const jdi = kam => { if (location.hash === kam) ukaz(); else location.hash = kam; };

/* Po odchodu ze třídy: beze stopy v historii a až po vykreslení, ať se dá ukázat potvrzení. */
async function naSeznam() { history.replaceState(null, "", "#/"); await ukaz(); }

/* ---------- seznam ---------- */
async function seznam() {
  const [tridy, zadosti] = await Promise.all([T.mojeTridy(), T.mojeZadosti()]);
  const kod = p("input", { type: "text", maxLength: 8, autocomplete: "off", autocapitalize: "characters", spellcheck: false, required: true });
  const hledani = p("input", { type: "search", maxLength: 30, autocomplete: "off", required: true });
  const vysledky = p("div", { role: "status" });
  const nazev = poleNazvu(), znaky = vyberZnaku("raketa");

  async function najdi() {
    const nalezene = await T.hledej(hledani.value), moje = new Set((await T.mojeTridy()).map(t => t.id));
    const cekaji = new Set((await T.mojeZadosti()).map(z => z.id));
    vysledky.replaceChildren(...(nalezene.length ? nalezene.map(t => p("div", { className: "karta" }, znak(t.znak),
      p("div", null, p("strong", null, t.nazev), p("span", { className: "tise" }, lidi(t.pocet))),
      moje.has(t.id) ? p("a", { className: "tl", href: "#/trida/" + t.id }, "Otevřít")
        : cekaji.has(t.id) ? p("span", { className: "tise" }, "Čeká na přijetí")
          : tl("Požádat", async () => { await T.pozadej(t); await ukaz(); rekni("Žádost je odeslaná. Až ji správce přijme, uvidíš třídu tady."); })))
      : [p("p", { className: "tise" }, "Nic takového tu není. Třída jde najít, jen když to její správce povolil. Zkus si říct o kód.")]));
  }

  return [
    p("h1", null, "Třídy"),
    p("p", { className: "tise" }, "Ve třídě sbíráte body společně. Bod je za správnou odpověď, za stejnou otázku jen jednou denně."),
    tridy.map(t => p("a", { className: "karta", href: "#/trida/" + t.id }, znak(t.znak),
      p("div", null, p("strong", null, t.nazev), p("span", { className: "tise" }, lidi(t.clenove.length))))),
    zadosti.map(z => p("div", { className: "karta" },
      p("div", null, p("strong", null, z.nazev), p("span", { className: "tise" }, "Čeká na přijetí")),
      tl("Zrušit", async () => { await T.zrusZadost(z.id); await ukaz(); }))),

    p("h2", { className: "nadpis" }, "Mám kód"),
    formular(async () => { jdi("#/kod/" + (await T.podleKodu(kod.value)).kod); },
      p("div", { className: "spolu" }, p("label", null, "Kód třídy ", kod), p("button", { type: "submit", className: "tl" }, "Pokračovat"))),

    p("h2", { className: "nadpis" }, "Najít třídu"),
    formular(najdi, p("div", { className: "spolu" }, p("label", null, "Název ", hledani), p("button", { type: "submit", className: "tl" }, "Hledat"))),
    p("div", { style: "height:12px" }), vysledky,

    p("details", { id: "zalozit", open: !tridy.length && !zadosti.length }, p("summary", null, "Založit třídu"),
      formular(async () => { const id = await T.zaloz(nazevZ(nazev), znaky.hodnota()); jdi("#/trida/" + id); },
        p("label", null, "Název třídy ", nazev), znaky.prvek,
        p("button", { type: "submit", className: "tl hlavni" }, "Založit třídu")))
  ];
}

/* ---------- pozvánka ---------- */
async function pozvanka(kod) {
  const t = await T.podleKodu(kod);
  if ((await T.mojeTridy()).some(m => m.id === t.trida)) { location.replace("#/trida/" + t.trida); return null; }
  return [
    p("div", { className: "hlavicka" }, znak(t.znak), p("h1", null, t.nazev)),
    p("p", null, "Lidé ve třídě uvidí tvoji přezdívku, postavičku a týdenní body. E-mail ani chyby neuvidí."),
    tl("Připojit se do třídy", async () => { jdi("#/trida/" + await T.pripojKodem(kod)); }, "tl hlavni"),
    p("a", { className: "tl", href: "#/" }, "Teď ne")
  ];
}

/* ---------- jedna třída ---------- */
async function trida(id) {
  const t = await T.nactiTridu(id);
  if (!t) return [p("h1", null, "Tady nic není"), p("p", null, "Třída už neexistuje, nebo v ní nejsi."), p("a", { className: "tl hlavni", href: "#/" }, "Moje třídy")];
  const ted = tyden(), minule = minulyTyden();
  const poradi = t.lide.map(c => ({ ...c, b: T.bodyZa(c, ted) })).sort((a, b) => b.b - a.b || a.prezdivka.localeCompare(b.prezdivka, "cs"));
  poradi.forEach((c, i) => { c.misto = i && poradi[i - 1].b === c.b ? poradi[i - 1].misto : i + 1; });
  const soucet = poradi.reduce((s, c) => s + c.b, 0);
  const nejMinule = Math.max(0, ...t.lide.map(c => T.bodyZa(c, minule)));
  const vitezove = nejMinule ? t.lide.filter(c => T.bodyZa(c, minule) === nejMinule).map(c => c.prezdivka) : [];
  const odkaz = location.origin + location.pathname + "#/kod/" + t.kod;
  const znovu = async (text) => { await ukaz(); if (text) rekni(text); };

  const zadosti = t.zadosti.length ? [
    p("h2", { className: "nadpis" }, "Chtějí do třídy"),
    p("ul", { className: "zebricek" }, t.zadosti.map(z => p("li", { className: "clen" }, postavicka(z.postavicka),
      p("div", null, p("strong", null, z.prezdivka)),
      tl("Přijmout", async () => { await T.prijmi(t, z); await znovu(z.prezdivka + " je ve třídě."); }),
      tl("Odmítnout", async () => { await T.odmitni(t, z); await znovu(); }))))
  ] : [];

  const cil = [
    p("h2", { className: "nadpis" }, "Společný cíl na tento týden"),
    p("div", { className: "radek" }, p("strong", null, soucet + " z " + bodu(t.cil)), soucet >= t.cil ? p("strong", null, "Splněno!") : p("span", { className: "tise" }, "Zbývá " + bodu(t.cil - soucet))),
    p("div", { className: "cil", role: "progressbar", "aria-label": "Společný cíl", "aria-valuemin": 0, "aria-valuemax": t.cil, "aria-valuenow": Math.min(soucet, t.cil) },
      p("i", { style: "width:" + Math.min(100, soucet / t.cil * 100) + "%" }))
  ];

  const zebricek = [
    p("h2", { className: "nadpis" }, "Žebříček"),
    p("ol", { className: "zebricek" }, poradi.map(c => p("li", { className: "clen" + (c.uid === t.ja ? " ja" : "") },
      p("span", { className: "misto" }, c.b ? c.misto + "." : "–"), postavicka(c.postavicka),
      p("div", null, p("strong", null, c.prezdivka), c.uid === t.spravce ? p("span", { className: "tise" }, "správce") : null),
      p("span", { className: "body" }, bodu(c.b))))),
    p("p", { className: "tise" }, "V pondělí začínají všichni znovu od nuly." +
      (vitezove.length ? " Minulý týden: " + vitezove.join(", ") + ", " + bodu(nejMinule) + "." : ""))
  ];

  const pozvat = [
    p("h2", { className: "nadpis" }, "Pozvat do třídy"),
    p("p", { className: "kod" }, t.kod),
    p("div", { className: "dvojice" },
      tl("Zkopírovat odkaz", async () => {
        try { await navigator.clipboard.writeText(odkaz); rekni("Odkaz je zkopírovaný."); }
        catch (e) { rekni("Odkaz: " + odkaz); }
      }),
      navigator.share ? tl("Poslat", async () => { try { await navigator.share({ title: t.nazev, text: "Přidej se do třídy " + t.nazev + " na Aprendu, kód " + t.kod, url: odkaz }); } catch (e) { /* zavřel nabídku */ } }) : null)
  ];

  let sprava;
  if (t.spravuji) {
    const nazev = poleNazvu(t.nazev), znaky = vyberZnaku(t.znak);
    const poleCil = p("input", { type: "number", inputMode: "numeric", min: 10, max: 20000, step: 1, required: true, value: t.cil });
    const ostatni = poradi.filter(c => c.uid !== t.ja);
    sprava = p("details", { id: "sprava" }, p("summary", null, "Správa třídy"),
      formular(async () => { await T.uprav(t, { nazev: nazevZ(nazev), znak: znaky.hodnota(), cil: Math.round(+poleCil.value) }); await znovu("Uloženo."); },
        p("label", null, "Název třídy ", nazev), p("label", null, "Týdenní cíl v bodech ", poleCil), znaky.prvek,
        p("button", { type: "submit", className: "tl hlavni" }, "Uložit")),
      p("h2", { className: "nadpis" }, "Hledání podle názvu"),
      p("p", { className: "tise" }, t.hledani
        ? "Zapnuté. Cizí uvidí jen název, znak a počet lidí a můžou požádat o přijetí. Dovnitř je pouštíš ty."
        : "Vypnuté. Dovnitř se dostane jen ten, kdo má kód."),
      tl(t.hledani ? "Vypnout hledání" : "Zapnout hledání", async () => { await T.uprav(t, { hledani: !t.hledani }); await znovu(t.hledani ? "Třída už najít nejde." : "Třída jde najít podle názvu."); }),
      p("h2", { className: "nadpis" }, "Kód"),
      tlJisteni("Vyměnit kód", "Opravdu? Starý přestane platit", async () => { await T.zmenKod(t); await znovu("Platí nový kód."); }, "tl"),
      ostatni.length ? [p("h2", { className: "nadpis" }, "Lidé"),
        p("p", { className: "tise" }, "Když někoho odebereš, vymění se i kód, aby se nemohl hned vrátit."),
        p("ul", { className: "zebricek" }, ostatni.map(c => p("li", { className: "clen" }, postavicka(c.postavicka), p("div", null, p("strong", null, c.prezdivka)),
          p("div", { className: "akce" },
            tlJisteni("Předat správu", "Opravdu předat?", async () => { await T.predej(t, c.uid); await znovu("Správcem je teď " + c.prezdivka + "."); }, "tl"),
            tlJisteni("Odebrat", "Opravdu odebrat?", async () => { await T.odeber(t, c.uid); await znovu(c.prezdivka + " už ve třídě není. Kód je nový."); })))))] : null,
      p("h2", { className: "nadpis" }, "Konec třídy"),
      ostatni.length ? p("p", { className: "tise" }, "Chceš odejít a třídu nechat? Nejdřív předej správu.") : null,
      tlJisteni("Smazat třídu", "Opravdu smazat všem?", async () => { await T.smazTridu(id); await naSeznam(); rekni("Třída je smazaná."); }));
  } else {
    sprava = p("div", { style: "margin-top:32px" },
      tlJisteni("Odejít ze třídy", "Opravdu odejít? Body tu zmizí", async () => { await T.opust(id); await naSeznam(); rekni("Už ve třídě nejsi."); }));
  }

  return [
    p("div", { className: "hlavicka" }, znak(t.znak), p("div", null, p("h1", null, t.nazev), p("p", { className: "tise" }, lidi(t.lide.length)))),
    zadosti, cil, zebricek, pozvat, sprava
  ];
}

/* ---------- směrování ---------- */
let poradove = 0;
async function ukaz() {
  const moje = ++poradove, [kam, co] = location.hash.replace(/^#\/?/, "").split("/");
  const sprava = document.getElementById("sprava"), otevrena = sprava && sprava.open && location.hash === obsah.dataset.kde;
  zpet.href = kam ? "#/" : "../"; zpet.textContent = kam ? "Moje třídy" : "Zpět na Aprendo";
  if (!obsah.childElementCount) rekni("Načítám…");
  let deti;
  try { deti = await (kam === "trida" && co ? trida(co) : kam === "kod" && co ? pozvanka(co) : seznam()); }
  catch (e) {
    if (moje !== poradove) return;
    obsah.replaceChildren(p("h1", null, "Třídy"), kam ? p("a", { className: "tl", href: "#/" }, "Moje třídy") : tl("Zkusit znovu", ukaz));
    if (!(e instanceof T.ChybaTridy)) console.error(e);
    rekni(e instanceof T.ChybaTridy ? e.message : "Nejde to načíst. Zkontroluj internet a zkus to znovu.", true);
    return;
  }
  if (moje !== poradove || !deti) return;   // mezitím se přešlo jinam
  const stejna = obsah.dataset.kde === location.hash;
  obsah.replaceChildren(...deti.flat(2).filter(Boolean));
  obsah.dataset.kde = location.hash;
  if (otevrena) document.getElementById("sprava").open = true;
  if (!stejna) window.scrollTo(0, 0);
  rekni("");
}

async function start() {
  if (!zapnuto) {
    obsah.replaceChildren(p("h1", null, "Třídy budou brzy"),
      p("p", null, "Ještě nefungují, čekají na přihlašování. Takhle to bude:"),
      p("ul", null,
        p("li", null, "Třídu založí kdokoli a ostatní pozve kódem nebo odkazem."),
        p("li", null, "Za správnou odpověď je bod, za stejnou otázku jen jednou denně."),
        p("li", null, "Body se sčítají do společného cíle, na začátek " + bodu(T.VYCHOZI_CIL) + " za týden."),
        p("li", null, "Žebříček začíná každé pondělí znovu od nuly.")),
      p("a", { className: "tl hlavni", href: "../" }, "Jít se učit"));
    return;
  }
  rekni("Načítám…");
  const { auth } = await firebase();
  const kod = location.hash.match(/^#\/kod\/([^/]+)/);
  if (!auth.currentUser || !await nactiProfil()) {
    if (kod) sessionStorage.setItem(POZVANKA, kod[1]);
    rekni("");
    obsah.replaceChildren(p("h1", null, "Třídy"),
      p("p", null, kod ? "Pozvánka platí. Nejdřív si ale založ účet nebo se přihlas, pak se vrátíš sem." : "Na třídy potřebuješ účet. Učit se dá i bez něj."),
      p("a", { className: "tl hlavni", href: "../ucet/" }, "Přihlásit se nebo vytvořit účet"));
    return;
  }
  const odlozena = sessionStorage.getItem(POZVANKA);
  sessionStorage.removeItem(POZVANKA);
  if (odlozena && !location.hash.replace(/^#\/?/, "")) history.replaceState(null, "", "#/kod/" + odlozena);
  await posliBody().catch(e => console.warn(e));   // body z právě zavřené aplikace
  window.addEventListener("hashchange", ukaz);
  /* po návratu do okna načti nové body, ale nesmaž rozepsaný formulář */
  document.addEventListener("visibilitychange", () => {
    const pise = document.activeElement && document.activeElement.tagName === "INPUT";
    if (document.visibilityState === "visible" && location.hash.startsWith("#/trida/") && !pise && !pracuje && !(document.getElementById("sprava") || {}).open) ukaz();
  });
  await ukaz();
}
start().catch(e => { console.error(e); rekni("Třídy se nenačetly. Zkontroluj internet a načti stránku znovu.", true); });

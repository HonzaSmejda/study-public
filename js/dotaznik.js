/* Dotazník. Obrazovky: 0 úvod, 1–8 otázky, 9 poděkování, 10–13 těžší otázky, 14 závěr, 15 konec.
   Osm odpovědí se odešle hned po osmé otázce, takže nezáleží na tom, jestli někdo dodělá i Level 2. */
import { OTAZKY, TEZSI, ZAVER } from "./dotaznik-otazky.js";
import { FORMULARE } from "./dotaznik-config.js";

const N = OTAZKY.length, DIKY = N + 1, L2 = DIKY + 1, KONTAKT = L2 + TEZSI.length, KONEC = KONTAKT + 1;
const obsah = document.getElementById("obsah"), trasa = document.getElementById("trasa");
const KLIC = "aprendo-dotaznik", ROZDELANO = "aprendo-dotaznik-rozdelano";
const OSTRY = FORMULARE !== null;

/* Kód jen spojí osm odpovědí s Levelem 2 od stejného člověka, nic o něm neříká. */
const novy = () => ({ ostry: OSTRY, kod: [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(36).padStart(2, "0")).join(""), krok: 0, odpovedi: {}, jine: {}, texty: {}, poslano1: false, poslano2: false });
let stav = novy();
const cti = (uloziste, klic) => { try { return JSON.parse(uloziste.getItem(klic)); } catch (e) { return null; } };
const uloz = () => {
  try {
    sessionStorage.setItem(ROZDELANO, JSON.stringify(stav));
    if (OSTRY && stav.poslano1) localStorage.setItem(KLIC, JSON.stringify({ kod: stav.kod, level2: stav.poslano2 }));
  } catch (e) { /* bez úložiště to jede dál, jen se nic nepamatuje */ }
};

const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const ikona = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/* ---------- odesílání ---------- */
/* Google nedovolí přečíst odpověď, takže poznáme jen to, že požadavek neodešel (třeba bez signálu). */
async function posli(formular, dvojice) {
  if (!OSTRY) return;
  const telo = new URLSearchParams();
  for (const [id, hodnota] of dvojice) if (formular.pole[id] && hodnota) {
    if (typeof hodnota === "object") { telo.append(formular.pole[id], "__other_option__"); telo.append(formular.pole[id] + ".other_option_response", hodnota.jine); }
    else telo.append(formular.pole[id], hodnota);
  }
  await fetch(formular.adresa, { method: "POST", mode: "no-cors", body: telo, keepalive: true });
}
const klikaci = () => [["kod", stav.kod], ...OTAZKY.flatMap(o => (stav.odpovedi[o.id] || []).map(x =>
  [o.id, x === "Jiné" ? { jine: (stav.jine[o.id] || "").trim() || "nenapsáno" } : x]))];
const psane = () => [["kod", stav.kod], ...[...TEZSI, ...ZAVER].map(o => [o.id, (stav.texty[o.id] || "").trim()])];

async function odesli(tlacitko, ktery) {
  const text = tlacitko.textContent;
  tlacitko.disabled = true; tlacitko.textContent = "Odesílám";
  obsah.querySelector(".chyba")?.remove();
  try {
    if (ktery === 1) { if (!stav.poslano1) await posli(FORMULARE?.klikaci, klikaci()); stav.poslano1 = true; }
    else {
      const neco = psane().slice(1).some(([, t]) => t);
      if (neco && !stav.poslano2) await posli(FORMULARE?.tezsi, psane());
      stav.poslano2 = true;
    }
    jdi(ktery === 1 ? DIKY : KONEC);
  } catch (e) {
    tlacitko.disabled = false; tlacitko.textContent = text;
    tlacitko.parentElement.before(el(`<p class="chyba" role="alert">Odpovědi se neodeslaly. Zkontroluj připojení a zkus to znovu, nic se neztratilo.</p>`));
  }
}

/* ---------- pohyb ---------- */
/* Každá obrazovka je krok v historii, takže funguje i tlačítko Zpět v telefonu. */
function povoleny(krok) {
  if (stav.poslano2) return KONEC;
  if (stav.poslano1) return krok < DIKY ? DIKY : Math.min(krok, KONTAKT);
  krok = Math.min(krok, N);
  const chybi = OTAZKY.findIndex(o => !stav.odpovedi[o.id]?.length);     // dopředu jen přes zodpovězené
  return chybi < 0 ? krok : Math.min(krok, chybi + 1);
}
function jdi(krok) {
  stav.krok = povoleny(krok); uloz();
  history.pushState({ krok: stav.krok }, "");
  kresli();
}
addEventListener("popstate", e => { stav.krok = povoleny(e.state?.krok ?? 0); uloz(); kresli(); });

function kresli() {
  const k = stav.krok;
  const druha = k >= L2 && k < KONEC, celkem = druha ? TEZSI.length + 1 : N, ted = druha ? k - L2 : k - 1;
  trasa.hidden = !(druha || (k >= 1 && k <= N));
  if (!trasa.hidden) {
    document.getElementById("kde").textContent = druha ? (k === KONTAKT ? "Level 2, konečná" : `Level 2, otázka ${ted + 1} z ${TEZSI.length}`) : `Otázka ${ted + 1} z ${N}`;
    const ol = trasa.querySelector("ol");
    if (ol.children.length !== celkem) ol.replaceChildren(...Array.from({ length: celkem }, () => document.createElement("li")));
    [...ol.children].forEach((li, i) => { li.className = i < ted ? "byl" : i === ted ? "tady" : ""; });
    ol.style.setProperty("--ujeto", ted / (celkem - 1));
  }
  const obrazovka = k === 0 ? uvod() : k <= N ? otazka(OTAZKY[k - 1]) : k === DIKY ? diky() : k < KONTAKT ? psana(TEZSI[k - L2]) : k === KONTAKT ? kontakt() : konec();
  obsah.replaceChildren(obrazovka);
  scrollTo(0, 0);
  if (!prvni) { const h = obrazovka.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  prvni = false;
}
let prvni = true;

/* ---------- obrazovky ---------- */
function uvod() {
  const s = el(`<section class="uvodni"><h1>Pomoz vylepšit Aprendo</h1>
    <ul class="body">
      <li>${ikona('<path d="M9 11V5.5a1.8 1.8 0 0 1 3.6 0V11l4.7 1a2.4 2.4 0 0 1 1.9 2.7L18.5 19a3 3 0 0 1-3 2.5h-3.2a4 4 0 0 1-3.2-1.6L5.5 15.5a1.7 1.7 0 0 1 2.6-2.1L9 14.300z"/>')}8 otázek, jen klikáš</li>
      <li>${ikona('<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>')}Zabere to 1 minutu 18 sekund</li>
      <li>${ikona('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>')}Anonymní</li>
    </ul>
    <button class="tl svetlo velke siroke" type="button">Spustit dotazník</button>
    <p class="drobne"><a href="../zasady/#dotaznik">Co se s odpověďmi děje</a></p></section>`);
  s.querySelector("button").addEventListener("click", () => jdi(1));
  return s;
}

const poradi = {};
function serazene(o) {
  if (!poradi[o.id]) {
    const m = [...o.moznosti];
    if (o.michat) for (let i = m.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [m[i], m[j]] = [m[j], m[i]]; }
    poradi[o.id] = [...m, ...(o.naKonec || []), ...(o.jine ? ["Jiné"] : []), ...(o.sama ? [o.sama] : [])];
  }
  return poradi[o.id];
}

function otazka(o) {
  const posledni = o === OTAZKY[N - 1];
  const s = el(`<section class="otazka ${o.vic ? "vic" : ""}"><h1></h1><p class="rada">${o.vic ? "Vyber všechno, co sedí." : "Vyber jednu možnost."}</p>
    <div class="moznosti" role="group"></div>
    <label class="pole jine" hidden>Co to bylo? Psát nemusíš.<input type="text" maxlength="200" autocomplete="off"></label>
    <div class="ovladani"><button class="tl sklo" type="button">Zpět</button><button class="tl svetlo dal" type="button">${posledni ? "Odeslat" : "Další"}</button></div></section>`);
  s.querySelector("h1").textContent = o.text;
  const skupina = s.querySelector(".moznosti"), jine = s.querySelector(".jine"), pole = jine.querySelector("input"), dal = s.querySelector(".dal");
  skupina.setAttribute("aria-label", o.text);
  let vybrano = new Set(stav.odpovedi[o.id] || []);
  const obnov = () => {
    for (const b of skupina.children) b.setAttribute("aria-pressed", vybrano.has(b.textContent));
    jine.hidden = !vybrano.has("Jiné"); dal.disabled = !vybrano.size;
    stav.odpovedi[o.id] = [...vybrano]; uloz();
  };
  for (const m of serazene(o)) {
    const b = el(`<button class="moznost sklo" type="button"></button>`); b.textContent = m;
    if (m === o.sama) b.classList.add("sama");   // „Nic“ stojí stranou, protože ruší ostatní
    b.addEventListener("click", () => {
      if (!o.vic) vybrano = new Set([m]);
      else if (vybrano.has(m)) vybrano.delete(m);
      else if (m === o.sama) vybrano = new Set([m]);
      else { vybrano.delete(o.sama); vybrano.add(m); }
      obnov();
    });
    skupina.append(b);
  }
  pole.value = stav.jine[o.id] || "";
  pole.addEventListener("input", () => { stav.jine[o.id] = pole.value; uloz(); });
  dal.addEventListener("click", () => { if (posledni) odesli(dal, 1); else jdi(stav.krok + 1); });
  s.querySelector(".ovladani .tl").addEventListener("click", () => jdi(stav.krok - 1));
  obnov();
  return s;
}

function diky() {
  const s = el(`<section class="uvodni"><h1>Díky, máme to</h1><p>Tvoje odpovědi jsou odeslané.</p>
    <button class="tl svetlo dva siroke" type="button"><span class="velky">Chci pomoct víc</span><small>4 těžší otázky, odpovídáš vlastními slovy. Co nechceš, přeskočíš.</small></button>
    <a class="tl sklo siroke druhe" href="../">Zpět na Aprendo</a></section>`);
  if (!OSTRY) s.querySelector("p").textContent = "Tady by se odpovědi odeslaly.";
  s.querySelector("button").addEventListener("click", () => jdi(L2));
  return s;
}

function textove(o, trida = "") {
  const l = el(`<label class="pole ${trida}"><span></span>${o.kratke ? '<input type="text" maxlength="60" autocomplete="off" autocapitalize="none" spellcheck="false">' : '<textarea maxlength="1500"></textarea>'}</label>`);
  const p = l.querySelector("input, textarea");
  p.value = stav.texty[o.id] || "";
  p.addEventListener("input", () => { stav.texty[o.id] = p.value; uloz(); });
  return l;
}
function psana(o) {
  const s = el(`<section class="otazka"><h1></h1><div class="ovladani"><button class="tl sklo" type="button">Zpět</button><button class="tl svetlo dal" type="button"></button></div></section>`);
  s.querySelector("h1").textContent = o.text;
  const l = textove(o), p = l.querySelector("textarea"), dal = s.querySelector(".dal");
  l.querySelector("span").textContent = "Tvoje odpověď";
  const popis = () => { dal.textContent = p.value.trim() ? "Další" : "Přeskočit"; };
  p.addEventListener("input", popis); popis();
  s.querySelector("h1").after(l);
  s.querySelector(".ovladani .tl").addEventListener("click", () => jdi(stav.krok - 1));
  dal.addEventListener("click", () => jdi(stav.krok + 1));
  return s;
}
function kontakt() {
  const s = el(`<section class="otazka"><h1>Poslední dvě věci</h1><p class="rada">Obě můžeš nechat prázdné.</p>
    <p class="rada" id="pozor">Když vyplníš Instagram, tvoje odpovědi už nebudou anonymní.</p>
    <div class="ovladani"><button class="tl sklo" type="button">Zpět</button><button class="tl svetlo dal" type="button">Odeslat</button></div></section>`);
  const pozor = s.querySelector("#pozor");
  for (const o of ZAVER) {
    const l = textove(o, "male"); l.querySelector("span").textContent = o.text;
    if (o.kratke) l.querySelector("input").setAttribute("aria-describedby", "pozor");
    pozor.before(l);
  }
  pozor.style.margin = "-6px 0 20px";
  s.querySelector(".ovladani .tl").addEventListener("click", () => jdi(stav.krok - 1));
  const dal = s.querySelector(".dal");
  dal.addEventListener("click", () => odesli(dal, 2));
  return s;
}
function konec() {
  return el(`<section class="uvodni"><h1>Hotovo, díky moc</h1><p>Víc už od tebe nepotřebujeme.</p>
    <a class="tl svetlo velke siroke" style="margin-top:24px" href="../">Zpět na Aprendo</a></section>`);
}

/* ---------- start ---------- */
document.getElementById("zkusebni").hidden = OSTRY;
document.getElementById("znovu").addEventListener("click", () => { stav = novy(); jdi(0); });   // jen ve zkušební verzi
const rozdelano = cti(sessionStorage, ROZDELANO), hotovo = OSTRY && cti(localStorage, KLIC);
if (rozdelano?.kod && rozdelano.ostry === OSTRY && (OSTRY || !rozdelano.poslano1)) stav = { ...stav, ...rozdelano };
else if (hotovo) stav = { ...stav, kod: hotovo.kod, poslano1: true, poslano2: !!hotovo.level2 };
stav.krok = povoleny(stav.krok);
history.replaceState({ krok: stav.krok }, "");
kresli();

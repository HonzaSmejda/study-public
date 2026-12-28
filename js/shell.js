/* Společná lišta a menu všech stránek Aprenda (úvod, účet, statistiky, moje procvičování).
   Stránka má jen <main>; lištu s logem a výsuvné menu sem dosadí tenhle skript. Menu se mění podle toho, jestli je člověk přihlášený. */
import { zapnuto, prihlasen, postavicka } from "./ucet.js";

const R = new URL("../", import.meta.url).pathname;
const SIP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const ikony = {
  statistiky: SIP + '<path d="M5 20V10M12 20V4M19 20v-7"/></svg>',
  moje: SIP + '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM9 9h6M9 13h6"/></svg>',
  nastup: SIP + '<path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  chat: SIP + '<path d="M4 5h16v11H9l-5 4z"/></svg>',
  plocha: SIP + '<path d="M12 4v10M8 10l4 4 4-4M5 20h14"/></svg>'
};
const ucetOdkaz = R + "ucet/";
const dnes = location.pathname.replace(/index\.html$/, "");
const tady = adresa => (new URL(adresa, location.href).pathname === dnes ? ' aria-current="page"' : "");

function pilulky() {
  const ano = prihlasen();
  const avatar = postavicka() ? `<img src="${R}img/postavicky/${postavicka()}.svg" alt="" width="38" height="38">` : "";
  const ucet = !zapnuto ? "" : ano
    ? `<a class="pilulka" href="${ucetOdkaz}"${tady(ucetOdkaz)}>${avatar}Můj profil</a>
       <a class="pilulka" href="${R}statistiky/"${tady(R + "statistiky/")}>${ikony.statistiky}Statistiky</a>
       <a class="pilulka" href="${R}moje/"${tady(R + "moje/")}>${ikony.moje}Moje procvičování</a>`
    : `<a class="pilulka" href="${ucetOdkaz}"${tady(ucetOdkaz)}>${ikony.nastup}Nastup (přihlásit se)</a>`;
  return `${ucet}
    <span class="pilulka vypnuta" aria-disabled="true">${ikony.chat}Třídy a chaty <em>Brzy</em></span>
    <details class="pilulka-plocha">
      <summary>${ikony.plocha}Přidat na plochu</summary>
      <div class="navod-telo">
        <p>Aprendo pak otevřeš jedním klepnutím jako aplikaci. Na iPhonu v Safari:</p>
        <ol>
          <li><img src="${R}img/navod/plocha-1.jpg" width="720" height="217" loading="lazy" alt="Dole v Safari je podsvícené tlačítko Sdílet, čtverec se šipkou nahoru"><span>Klepni dole na <b>Sdílet</b>, čtverec se šipkou nahoru.</span></li>
          <li><img src="${R}img/navod/plocha-2.jpg" width="720" height="201" loading="lazy" alt="V nabídce je podsvícený řádek Přidat na plochu"><span>V nabídce sjeď níž a vyber <b>Přidat na plochu</b>.</span></li>
          <li><img src="${R}img/navod/plocha-3.jpg" width="720" height="320" loading="lazy" alt="Vpravo nahoře je podsvícené modré tlačítko Přidat"><span>Vpravo nahoře klepni na <b>Přidat</b>. Hotovo, ikona je na ploše.</span></li>
        </ol>
        <p>Na Androidu v Chromu klepni na tři tečky vpravo nahoře a vyber <b>Přidat na plochu</b> nebo <b>Nainstalovat aplikaci</b>.</p>
      </div>
    </details>`;
}

const main = document.querySelector("main");
main.insertAdjacentHTML("afterbegin", `
  <header class="lista sklo">
    <a class="logo" href="${R}" aria-label="Aprendo, úvodní stránka"><img src="${R}img/logo.svg" alt="" width="400" height="90"></a>
    <button class="tl menu-ikona sklo" id="menu-otevri" type="button" aria-label="Otevřít menu" aria-expanded="false" aria-controls="menu">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="2.2"/><circle cx="12" cy="5" r="2.2"/><circle cx="19" cy="5" r="2.2"/><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2" fill="#ffb52e"/><circle cx="19" cy="12" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="12" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/></svg>
    </button>
  </header>`);
document.body.insertAdjacentHTML("beforeend", `
  <div class="clona" id="clona" hidden></div>
  <aside class="zasuvka" id="menu" aria-label="Menu" aria-hidden="true" inert>
    <div class="zasuvka-hlava">
      <strong>Menu</strong>
      <button class="tl zavri" id="menu-zavri" type="button" aria-label="Zavřít menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <nav class="zasuvka-odkazy" aria-label="Hlavní nabídka">
      <div class="pilulky">${pilulky()}</div>
      <div class="obycejne">
        <a href="${R}dotaznik/" class="zpetna"><span>Zajímá nás, co si myslíš</span><small>Řekni nám to v krátkém dotazníku</small></a>
        <a href="${R}zasady/" class="drobne">Ochrana osobních údajů</a>
      </div>
    </nav>
  </aside>
  <div class="toast" id="toast" role="status" hidden></div>`);

const tlacitko = document.getElementById("menu-otevri"), menu = document.getElementById("menu"), clona = document.getElementById("clona"), zavri = document.getElementById("menu-zavri");
const prepni = ano => {
  tlacitko.setAttribute("aria-expanded", ano);
  menu.setAttribute("aria-hidden", !ano); menu.inert = !ano;
  menu.classList.toggle("otevrene", ano);
  document.documentElement.style.overflow = ano ? "hidden" : "";
  if (ano) { clona.hidden = false; requestAnimationFrame(() => clona.classList.add("otevrene")); zavri.focus(); }
  else { clona.classList.remove("otevrene"); setTimeout(() => { if (!menu.classList.contains("otevrene")) clona.hidden = true; }, 260); }
};
tlacitko.addEventListener("click", () => prepni(true));
zavri.addEventListener("click", () => { prepni(false); tlacitko.focus(); });
clona.addEventListener("click", () => prepni(false));
menu.querySelector(".zasuvka-odkazy").addEventListener("click", e => { if (e.target.closest("a[href]")) prepni(false); });
addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("otevrene")) { prepni(false); tlacitko.focus(); } });

/* krátká hláška dole na obrazovce */
let casovac;
export function toast(text) {
  const t = document.getElementById("toast");
  t.textContent = text; t.hidden = false;
  clearTimeout(casovac); casovac = setTimeout(() => { t.hidden = true; }, 2800);
}

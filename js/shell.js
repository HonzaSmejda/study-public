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
  domu: SIP + '<path d="M4 11l8-7 8 7M6 10v10h12V10"/></svg>',
  hvezda: SIP + '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.8 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
  kniha: SIP + '<path d="M5 5a2 2 0 012-2h12v16H7a2 2 0 00-2 2zM5 19V5M9 7h6M9 11h6"/></svg>',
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
  return `<a class="pilulka" href="${R}"${tady(R)}>${ikony.domu}Hlavní stránka</a>
    ${ucet}
    <span class="pilulka vypnuta" aria-disabled="true">${ikony.chat}Třídy a chaty <em>Brzy</em></span>
    <a class="pilulka" href="${R}plocha/"${tady(R + "plocha/")}>${ikony.plocha}Přidat na plochu</a>`;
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
        <a class="pilulka" href="${R}dotaznik/">${ikony.hvezda}Zajímá nás, co si myslíš</a>
        <a class="pilulka" href="${R}pribeh/"${tady(R + "pribeh/")}>${ikony.kniha}Příběh Aprenda</a>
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

/* Okno se na iPhonu při psaní schová pod klávesnici: Safari klávesnicí nezmenší stránku, jen posune viditelnou část.
   Ztmavené pozadí proto zůstává přes celou stránku (a ještě 100 vh přesahu v css/appka.css, ať pod klávesnicí nezůstane světlý pruh)
   a posouvá se jen samotné okno za viditelnou částí. Po zavření vrátí funkce původní stav. */
export function prilepNaViditelnou(clona) {
  const vv = window.visualViewport, okno = clona.firstElementChild;
  if (!vv || !okno) return () => {};
  const uprav = () => { okno.style.transform = vv.offsetTop > 0 ? "translateY(" + vv.offsetTop + "px)" : ""; };
  uprav(); vv.addEventListener("resize", uprav); vv.addEventListener("scroll", uprav);
  return () => { vv.removeEventListener("resize", uprav); vv.removeEventListener("scroll", uprav); okno.style.transform = ""; };
}

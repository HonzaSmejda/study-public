/* Úvodní stránka: karta Vytvořit procvičování, Kde jsem skončil a ukázky jako zastávky na lince.
   Nová ukázka = nová položka v PREDMETY: jednotlivá procvičování se ukážou až po rozbalení předmětu. */
import { prihlasen } from "./ucet.js";
import { toast } from "./shell.js";
import { tvorbaZapnuta } from "./tvorba.js";

/* [id předmětu (barva v css/appka.css), kresba z img/predmety.svg, název, [[adresa, název, popis]]] */
const PREDMETY = [
  ["zemepis", "asie", "Zeměpis", [["zemepis/asie-naslepo/", "Asie naslepo", "Slepá mapa, kvíz, test"]]],
  ["spanelstina", "slovicka", "Španělština", [["spanelstina/slovicka/", "Slovíčka", "Aventura nueva 2, lekce 6 a 7"]]],
  ["cestina", "literatura", "Čeština", [
    ["cestina/literatura/", "Literatura", "Komenský, klasicismus, osvícenství"],
    ["cestina/jazyky-sveta/", "Jazyky světa", "Funkce jazyka, jazykové skupiny, útvary češtiny"]]],
  ["ivt", "ivt", "Informatika", [["ivt/python/", "Python", "Co program vypíše, najdi chybu, test"]]],
  ["fyzika", "fyzika", "Fyzika", [["fyzika/teplo-a-plyny/", "Teplo a plyny", "Výpočty s postupem, vzorce, grafy"]]],
  ["chemie", "chemie", "Chemie", [["chemie/reakce-a-rovnovaha/", "Reakce a rovnováha", "Rychlost, Le Chatelier, rovnice"]]]
];
const KLIC = "aprendo-naposledy";   // naposledy otevřená aplikace, jen v tomhle prohlížeči
const linka = document.getElementById("linka");

for (const [p, kresba, nazev, apky] of PREDMETY) {
  const li = document.createElement("li");
  li.className = "zast"; li.dataset.p = p;
  const b = document.createElement("button");
  b.type = "button"; b.setAttribute("aria-expanded", "false");
  b.innerHTML = `<span class="ik"><svg aria-hidden="true"><use href="img/predmety.svg#${kresba}"/></svg></span><span><strong></strong></span><svg class="sipka" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4l6 6-6 6"/></svg>`;
  b.querySelector("strong").textContent = nazev;
  const ul = document.createElement("ul");
  for (const [adresa, jmeno, popis] of apky) {
    const a = document.createElement("a"), s = document.createElement("span");
    a.href = adresa; a.append(jmeno); s.textContent = popis; a.append(s);
    const k = document.createElement("li"); k.append(a); ul.append(k);
  }
  li.append(b, ul); linka.append(li);
}
/* poslední zastávka: Vytvořit procvičování */
const posledni = document.createElement("li");
posledni.className = "zast posledni";
posledni.innerHTML = `<a class="tl tvorba" href="ucet/?tvorba=1"><span class="vk-text"><strong>Vytvořit procvičování</strong></span><span class="plus-kolo" aria-hidden="true">+</span></a>`;
linka.append(posledni);
linka.addEventListener("click", e => {
  const a = e.target.closest("ul a");
  if (a) { try { localStorage.setItem(KLIC, a.getAttribute("href")); } catch (x) { /* nic */ } return; }
  const b = e.target.closest(".zast > button");
  if (!b) return;
  const li = b.parentElement, ano = !li.classList.contains("otevrena");
  for (const x of linka.querySelectorAll(".otevrena")) { x.classList.remove("otevrena"); x.firstElementChild.setAttribute("aria-expanded", "false"); }
  if (ano) { li.classList.add("otevrena"); b.setAttribute("aria-expanded", "true"); if (typeof Ulice !== "undefined") Ulice.jed(); }
});

/* Kde jsem skončil */
function ukazPosledni() {
  const karta = document.getElementById("pokracuj");
  let adresa = null; try { adresa = localStorage.getItem(KLIC); } catch (e) { /* nic */ }
  for (const [, , predmet, apky] of PREDMETY) for (const [a, jmeno] of apky) if (a === adresa) {
    karta.href = a; karta.querySelector("em").textContent = jmeno + " · " + predmet;
    if (karta.hidden) { karta.classList.remove("vyjede"); void karta.offsetWidth; karta.classList.add("vyjede"); }   // poprvé se ukáže, vyjede zdola
    karta.hidden = false; return;
  }
  karta.hidden = true;
}
ukazPosledni();
addEventListener("pageshow", ukazPosledni);   // návrat tlačítkem Zpět

/* Vytvořit procvičování: hostovi se nejdřív nabídne účet. Když tvorba ještě neběží, jen hláška. */
if (prihlasen()) for (const tvorba of document.querySelectorAll(".tvorba")) {
  const host = tvorba.querySelector(".host-jen"); if (host) host.hidden = true;
  if (tvorbaZapnuta()) { tvorba.href = "tvorba/"; continue; }
  tvorba.href = "#";
  tvorba.addEventListener("click", e => { e.preventDefault(); toast("Tvorba procvičování se teprve chystá."); });
}

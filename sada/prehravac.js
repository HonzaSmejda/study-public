/* Přehrávač: z JSON, který vrátí výroba (rozbor + kapitoly), udělá procvičování. Vzhled a ovládání jsou jen tady, agent dodává obsah.
   Očekává globální SADA = { id, rozbor, kapitoly, kody, asie }. Adresy: #/ · #/k/<kapitola>/<krok> · #/michane · #/test · #/chyby · #/tahak */
import { naHtml, naHoly, vypocet, zamichej, semeno, TVARY_GRAFU, norm, klic } from "./spolecne.js";

const S = window.SADA, app = document.getElementById("app"), KLIC = "aprendo-sada-" + S.id;
const h = s => naHtml(s), fakta = new Map(S.rozbor.fakta.map(f => [f.id, f]));
let P = { hotovo: {}, chyby: {}, nahlaseno: {}, lekce: {} };
try { Object.assign(P, JSON.parse(localStorage.getItem(KLIC)) || {}); } catch (e) { /* bez úložiště to jede taky */ }
const uloz = () => { try { localStorage.setItem(KLIC, JSON.stringify(P)); } catch (e) {} };
const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };
const navic = ids => ids.length && ids.every(f => fakta.get(f)?.puvod === "doplneno");

/* otisk textu úlohy: po přegenerování sady se starý postup nepřilepí na jinou otázku se stejným id */
const otisk = x => Math.floor(semeno(JSON.stringify(x))() * 1e9).toString(36);

/* ---------- z kapitol udělat úlohy jednoho tvaru: {klic, kap, typ, navic, kresli(box, hotovo(spravne))} ---------- */
function ulohyKapitoly(k) {
  const u = [], dej = (id, typ, ids, kresli, extra = {}, obsah = "") => u.push({ klic: k.id + "/" + id + "-" + otisk(obsah), kap: k.id, typ, navic: navic(ids), kresli, ...extra });
  for (const o of k.otazky) dej(o.id, "poznej", o.fakta, vyber(() => ({ otazka: o.otazka, uryvek: o.uryvek, moznosti: [o.spravne, ...o.spatne.map(x => x.text)], omyly: o.spatne.map(x => x.omyl), proc: o.vysvetleni })), { uroven: o.uroven }, o);
  for (const a of k.anone) dej(a.id, "poznej", a.fakta, vyber(() => ({ otazka: a.tvrzeni, moznosti: a.plati ? ["ANO", "NE"] : ["NE", "ANO"], pevne: ["ANO", "NE"], proc: a.vysvetleni })), { uroven: a.uroven }, a);
  for (const v of k.vypocty || []) dej(v.id, "pouzij", v.fakta, vyber(() => { const x = vypocet(v, v.sady[Math.floor(Math.random() * v.sady.length)]); return { otazka: x.otazka, dano: x.dano, moznosti: [x.spravne, ...x.spatne.map(y => y.text)], omyly: x.spatne.map(y => y.omyl), proc: x.vysvetleni }; }), { uroven: v.uroven }, v);
  for (const g of k.grafy || []) dej(g.id, "pouzij", g.fakta, vyber(() => ({ otazka: g.otazka, grafy: g, moznosti: [g.spravne, ...g.spatne.map(x => x.tvar)], omyly: g.spatne.map(x => x.omyl), proc: g.vysvetleni })), { uroven: g.uroven }, g);
  for (const s of k.serazeni || []) dej(s.id, "pouzij", s.fakta, radit(s), {}, s);
  for (const t of k.trideni || []) dej(t.id, "pouzij", t.skupiny.flatMap(s => s.prvky).flatMap(x => x.fakta), tridit(t), {}, t);
  for (const s of k.slovicka || []) for (const zpet of [false, true]) {
    const jine = () => zamichej(k.slovicka.filter(x => x !== s && !s.nenabizet.includes(x.id) && norm(x.cesky) !== norm(s.cesky))).sort((a, b) => (b.okruh === s.okruh) - (a.okruh === s.okruh)).slice(0, 3);
    dej(s.id + (zpet ? "-z" : ""), "poznej", s.fakta, vyber(() => { const j = jine(), co = x => zpet ? x.cizi : x.cesky; return { otazka: zpet ? s.cesky : s.cizi, moznosti: [co(s), ...j.map(co)], proc: s.cizi + " = " + s.cesky }; }), {}, [s.cizi, s.cesky]);
  }
  for (const o of k.mapa?.otazky || []) { const kat = new Map((S.asie || []).map(x => [x.id, x])), sp = kat.get(o.spravne[0]); if (!sp) continue;
    dej(o.id, "pouzij", o.fakta, vyber(() => ({ otazka: o.otazka, moznosti: [sp.nazev, ...zamichej(S.asie.filter(x => x.kategorie === sp.kategorie && !o.spravne.includes(x.id) && !o.nenabizet.includes(x.id))).slice(0, 3).map(x => x.nazev)], proc: o.vysvetleni })), {}, o); }
  const kody = S.kody?.[k.id] || { vystupy: {}, poradi: {} };
  const kodem = (c, navrch) => `<p class="otazka">${escHtml(c.zadani)}</p>${(c.soubory || []).map(s => `<p class="mala">${escHtml(s.nazev)}</p><pre>${escHtml(s.obsah)}</pre>`).join("")}<pre>${escHtml(navrch ?? c.kod)}</pre>`;
  for (const c of k.kod_vystup || []) if (kody.vystupy[c.id] != null) dej(c.id, "pouzij", c.fakta, vyber(() => ({ html: kodem(c), moznosti: [kody.vystupy[c.id], ...c.spatne.map(x => x.text)], omyly: c.spatne.map(x => x.omyl), proc: c.vysvetleni, kod: true })), {}, c);
  for (const c of k.kod_dopln || []) dej(c.id, "pouzij", c.fakta, vyber(() => ({ html: kodem(c), moznosti: [c.spravne, ...c.spatne.map(x => x.text)], omyly: c.spatne.map(x => x.omyl), proc: c.vysvetleni, kod: true })), {}, c);
  for (const c of k.kod_chyba || []) dej(c.id, "pouzij", c.fakta, vyber(() => { const r = c.kod.split("\n"), i = c.vadny_radek - 1, jine = zamichej(r.map((x, j) => j).filter(j => j !== i && r[j].trim())).slice(0, 3); return { html: kodem(c) + '<p class="mala">Na kterém řádku je chyba?</p>', moznosti: [i, ...jine].map(j => (j + 1) + ": " + r[j].trim()), proc: c.vysvetleni + " Správně: " + c.opraveny_radek.trim(), kod: true }; }), {}, c);
  for (const c of k.kod_sloz || []) if (kody.poradi[c.id]) dej(c.id, "pouzij", c.fakta, sloz(c, kody.poradi[c.id]), {}, c);
  return u;
}
function escHtml(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

/* ---------- druhy úloh ---------- */
function vysledek(box, ok, proc, omyl) {
  box.append(el(`<div class="vysledek ${ok ? "ok" : "ne"}" role="status"><strong>${ok ? "Správně" : "Tentokrát ne"}</strong>${omyl ? "<div>" + h(omyl) + "</div>" : ""}<div>${proc ? h(proc) : ""}</div></div>`));
}
function vyber(data) {
  return (box, hotovo, { test } = {}) => {
    const q = data(), t = q.kod ? escHtml : h, spravne = q.moznosti[0];
    if (q.html) box.append(...el("<div>" + q.html + "</div>").childNodes);
    else box.append(el(`<p class="otazka">${h(q.otazka)}</p>`));
    if (q.dano?.length) box.append(el(`<p class="mala">${q.dano.map(h).join(" · ")}</p>`));
    if (q.uryvek) box.insertBefore(el(`<blockquote class="uryvek">${escHtml(q.uryvek)}</blockquote>`), box.firstChild);
    if (q.grafy) box.append(el(`<p class="mala">Svislá osa ${h(q.grafy.svisla_osa)}, vodorovná ${h(q.grafy.vodorovna_osa)}</p>`));
    const m = el(`<div class="${q.grafy ? "grafy" : ""}"></div>`); box.append(m);
    for (const x of q.pevne || zamichej(q.moznosti)) {
      const obsah = q.grafy ? `<svg class="graf" viewBox="0 0 120 100" role="img" aria-label="${TVARY_GRAFU[x][1]}"><path d="M16 8V88H112" fill="none" stroke="currentColor" opacity=".5"/><path d="${TVARY_GRAFU[x][0]}" fill="none" stroke="currentColor" stroke-width="3"/></svg>` : q.kod ? "<code>" + escHtml(x).replace(/\n/g, "<br>") + "</code>" : t(x);
      const b = el(`<button type="button" class="moznost">${obsah}</button>`); b.dataset.x = x;
      b.onclick = () => {
        const ok = x === spravne;
        [...m.children].forEach(c => { c.disabled = true; if (!test && c.dataset.x === spravne) c.classList.add("ok"); });
        b.classList.add(test ? "vyb" : ok ? "ok" : "ne");
        if (!test) vysledek(box, ok, q.proc, ok ? "" : q.omyly?.[q.moznosti.indexOf(x) - 1]);
        hotovo(ok, { otazka: q.otazka || q.html, spravne, proc: q.proc });
      };
      m.append(b);
    }
  };
}
/* klikáním ve správném pořadí */
function poradove(box, zadani, polozky, spravna, popisek, hotovo, test) {
  box.append(el(`<p class="otazka">${h(zadani)}</p>`), el('<p class="mala">Klikej od prvního k poslednímu.</p>'));
  const ven = el("<ol></ol>"), m = el("<div></div>"); box.append(ven, m); let n = 0, chyb = 0;
  for (const i of zamichej(polozky.map((x, j) => j))) {
    const b = el(`<button type="button" class="moznost">${polozky[i]}</button>`);
    b.onclick = () => {
      if (!spravna(n, i)) { chyb++; b.classList.add("ne"); setTimeout(() => b.classList.remove("ne"), 600); return; }
      n++; ven.append(el(`<li>${polozky[i]}${popisek(i)}</li>`)); b.remove();
      if (n === polozky.length) hotovo(chyb === 0, {});
    };
    m.append(b);
  }
}
function radit(s) { return (box, hotovo, o = {}) => poradove(box, s.zadani, s.polozky.map(x => h(x.text)), (n, i) => n === i, i => ` <span class="mala">${h(s.polozky[i].popisek)}</span>`, (ok, d) => { if (!o.test) vysledek(box, ok, s.vysvetleni); hotovo(ok, d); }, o.test); }
function sloz(c, poradi) { return (box, hotovo) => { const r = c.kod.split("\n"), zvoleno = []; poradove(box, c.zadani, r.map(x => "<code>" + escHtml(x).replace(/ /g, "&nbsp;") + "</code>"), (n, i) => { const ok = poradi.some(p => zvoleno.every((z, j) => p[j] === z) && p[n] === i); if (ok) zvoleno[n] = i; return ok; }, () => "", ok => { vysledek(box, ok, c.vysvetleni); hotovo(ok, {}); }); }; }
function tridit(t) {
  return (box, hotovo, { test } = {}) => {
    const fronta = zamichej(t.skupiny.flatMap((s, i) => s.prvky.map(x => [x.text, i]))); let n = 0, chyb = 0;
    box.append(el(`<p class="otazka">${h(t.otazka)}</p>`)); const co = el('<div class="karta"></div>'), m = el("<div></div>"), info = el('<p class="mala" role="status"></p>'); box.append(co, m, info);
    const dalsi = () => { co.innerHTML = `<span class="mala">${n + 1} z ${fronta.length}</span><strong>${h(fronta[n][0])}</strong>`; };
    t.skupiny.forEach((s, i) => { const b = el(`<button type="button" class="moznost">${h(s.nazev)}</button>`); b.onclick = () => {
      if (n >= fronta.length) return;
      const ok = fronta[n][1] === i; if (!ok) chyb++;
      info.innerHTML = test ? "" : ok ? "Správně." : "Patří do: " + h(t.skupiny[fronta[n][1]].nazev) + ". " + h(t.skupiny[fronta[n][1]].vysvetleni);
      if (++n < fronta.length) dalsi(); else { [...m.children].forEach(c => c.disabled = true); if (!test) vysledek(box, chyb === 0, ""); hotovo(chyb === 0, {}); }
    }; m.append(b); });
    dalsi();
  };
}

/* ---------- kolo: úlohy po jedné ---------- */
const VSE = S.kapitoly.flatMap(ulohyKapitoly);
let kolo = null;
window.aprendoRozdelano = () => kolo?.test && kolo.i < kolo.u.length && kolo.i > 0 ? `Test není dokončený (${kolo.i} z ${kolo.u.length}) a výsledek se neuloží.` : "";
function hraj(box, ulohy, { test = false, poradi = false, konec } = {}) {
  const u = ulohy.filter(x => !P.nahlaseno[x.klic]); kolo = { u, i: 0, test, dobre: 0, chyby: [] };
  const tah = () => {
    box.innerHTML = "";
    if (!u.length) { box.append(el('<p class="karta">Tady teď nic k procvičení není.</p>')); return; }
    if (kolo.i >= u.length) {
      box.append(el(`<div class="karta"><strong>${kolo.dobre} z ${u.length} správně</strong><span class="mala">${kolo.dobre === u.length ? "Všechno sedí." : "Chyby najdeš v opakování chyb."}</span></div>`));
      if (test) for (const c of kolo.chyby) box.append(el(`<div class="karta">${c.otazka ? h(naOtazku(c.otazka)) : ""}${c.spravne ? `<div>Správně: <b>${escHtml(naHoly(c.spravne))}</b></div>` : ""}<div class="mala">${c.proc ? h(c.proc) : ""}</div></div>`));
      const z = el('<button type="button" class="tl hlavni">Ještě jednou</button>'); z.onclick = () => hraj(box, poradi ? ulohy : zamichej(ulohy), { test, poradi, konec }); box.append(z);
      konec?.(kolo.dobre / u.length); return;
    }
    const x = u[kolo.i];
    box.append(el(`<p class="mala">${kolo.i + 1} z ${u.length}</p>`)); if (x.navic) box.append(el('<span class="navic">Není ve tvých zápiscích</span>'));
    const telo = el("<div></div>"), dole = el("<div></div>"); box.append(telo, dole);
    x.kresli(telo, (ok, detail) => {
      if (ok) { kolo.dobre++; P.hotovo[x.klic] = 1; delete P.chyby[x.klic]; window.dispatchEvent(new CustomEvent("aprendo-bod", { detail: S.id + "|" + x.klic })); } else { P.chyby[x.klic] = 1; kolo.chyby.push(detail); }
      uloz(); const d = el(`<button type="button" class="tl hlavni">${kolo.i + 1 < u.length ? "Další" : "Výsledek"}</button>`); d.onclick = () => { kolo.i++; tah(); scrollTo(0, 0); }; dole.append(d);
    }, { test });
    const nahlas = el('<button type="button" class="nahlas">Tahle úloha je špatně</button>'); nahlas.onclick = () => { P.nahlaseno[x.klic] = 1; uloz(); window.dispatchEvent(new CustomEvent("aprendo-nahlaseno", { detail: S.id + "|" + x.klic })); u.splice(kolo.i, 1); tah(); }; box.append(nahlas);
  };
  tah();
}
const naOtazku = s => s.startsWith("<") ? "" : s;

/* ---------- obrazovky ---------- */
const kap = id => S.kapitoly.find(k => k.id === id);
const pocet = k => { const u = VSE.filter(x => x.kap === k.id && !P.nahlaseno[x.klic]); return [u.filter(x => P.hotovo[x.klic]).length, u.length]; };
function domu() {
  app.append(el(`<span class="stitek">Tvoje procvičování</span>`), el(`<h1>${escHtml(S.rozbor.nazev)}</h1>`), el(`<p class="mala">${escHtml(S.rozbor.popis)}</p>`));
  for (const k of S.kapitoly) { const [a, b] = pocet(k); app.append(el(`<a class="karta" href="#/k/${k.id}/seznam"><span class="stitek">${escHtml(k.stitek)}</span><strong>${escHtml(k.nazev)}</strong><span class="mala">${a} z ${b} hotovo</span><div class="pruh"><i style="width:${b ? 100 * a / b : 0}%"></i></div></a>`)); }
  const ch = VSE.filter(x => P.chyby[x.klic] && !P.nahlaseno[x.klic]).length;
  app.append(el("<h2>Před písemkou</h2>"), el(`<div class="mrizka"><a class="karta" href="#/michane"><strong>Míchané</strong><span class="mala">12 úloh ze všeho</span></a><a class="karta" href="#/test"><strong>Test nanečisto</strong><span class="mala">výsledek až na konci</span></a><a class="karta" href="#/chyby"><strong>Moje chyby</strong><span class="mala">${ch} k opakování</span></a><a class="karta" href="#/tahak"><strong>Tahák</strong><span class="mala">všechno na jednom místě</span></a></div>`));
  const nej = S.rozbor.fakta.filter(f => f.stav === "sporne" || f.stav === "nejiste");
  if (nej.length) app.append(el("<h2>Zkontroluj si v sešitě</h2>"), el(`<div class="karta">${nej.map(f => `<p>${h(f.poznamka || f.text)}</p>`).join("")}</div>`));
  app.append(el('<p class="mala">Vytvořila AI z tvých zápisků. Může v tom být chyba, sporné věci si ověř v sešitě nebo u učitele.</p>'));
  if (S.druha) app.append(el(`<p class="mala"><a href="${S.druha[0]}">${escHtml(S.druha[1])}</a></p>`));
}
function lekce(k, krok) {
  const kroky = [["seznam", "Seznam se", true], ["dopln", "Doplň", !!k.doplnovacka.text.trim()], ["poznej", "Poznej", VSE.some(x => x.kap === k.id && x.typ === "poznej")], ["pouzij", "Použij", VSE.some(x => x.kap === k.id && x.typ === "pouzij")]].filter(x => x[2]);
  if (!kroky.some(x => x[0] === krok)) krok = "seznam";
  app.append(el(`<span class="stitek">${escHtml(k.stitek)}</span>`), el(`<h1>${escHtml(k.nazev)}</h1>`), el(`<nav class="kroky">${kroky.map((x, i) => `<a href="#/k/${k.id}/${x[0]}"${x[0] === krok ? ' aria-current="step"' : ""}>${i + 1}<br>${x[1]}</a>`).join("")}</nav>`));
  const box = el("<div></div>"); app.append(box);
  const i = kroky.findIndex(x => x[0] === krok), dal = kroky[i + 1];
  if (krok === "seznam") {
    box.append(el(`<p>${h(k.uvod)}</p>`));
    for (const v of k.vyklad) box.append(el(`<div><h2>${escHtml(v.nadpis)}</h2><ul>${v.body.map(b => `<li>${h(b.text)}</li>`).join("")}</ul></div>`));
    if (k.vzorce?.length) box.append(el(`<div><h2>Vzorce</h2>${k.vzorce.map(z => `<div class="karta"><strong>${h(z.zapis)}</strong><span>${h(z.popis)}</span><div class="mala">${z.veliciny.map(v => h(v.znacka) + " " + h(v.nazev) + (v.jednotka ? " [" + h(v.jednotka) + "]" : "")).join(", ")}</div></div>`).join("")}</div>`));
    if (k.pozor.length) box.append(el(`<div><h2>Pozor na tohle</h2><div class="karta">${k.pozor.map(x => `<p>${h(x.text)}</p>`).join("")}</div></div>`));
    if (k.karticky.length) { box.append(el("<h2>Kartičky</h2>")); for (const c of k.karticky) { const b = el(`<button type="button" class="moznost" aria-expanded="false">${h(c.predni)}</button>`); b.onclick = () => { const o = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", !o); b.innerHTML = o ? h(c.predni) : h(c.predni) + "<br><b>" + h(c.zadni) + "</b>"; }; box.append(b); } }
  } else if (krok === "dopln") doplnovacka(box, k);
  else { const u = VSE.filter(x => x.kap === k.id && x.typ === krok); u.sort((a, b) => (a.uroven || 2) - (b.uroven || 2)); hraj(box, u, { poradi: true }); }
  if (dal) app.append(el(`<a class="tl" href="#/k/${k.id}/${dal[0]}">Pokračovat: ${dal[1]}</a>`));
  else { const n = S.kapitoly[S.kapitoly.indexOf(k) + 1]; if (n) app.append(el(`<a class="tl" href="#/k/${n.id}/seznam">Další: ${escHtml(n.nazev)}</a>`)); }
}
function doplnovacka(box, k) {
  const d = k.doplnovacka, casti = d.text.split(/\{([^{}]*)\}/), mz = casti.filter((x, i) => i % 2);
  const t = el('<div class="dopl"></div>'), banka = el('<div class="banka"></div>'); let j = 0, n = 0, chyb = 0;
  casti.forEach((c, i) => t.append(el(i % 2 ? `<span class="mez">${++j}</span>` : `<span>${h(c) || "&#8203;"}</span>`), " "));
  const mezery = t.querySelectorAll(".mez"), oznac = () => mezery[n]?.classList.add("akt");
  for (const w of zamichej([...mz, ...d.navic])) { const b = el(`<button type="button" class="cip">${h(w)}</button>`); b.onclick = () => {
    if (klic(w) !== klic(mz[n])) { chyb++; b.classList.add("ne"); setTimeout(() => b.classList.remove("ne"), 600); return; }
    mezery[n].innerHTML = h(mz[n]); mezery[n].className = "mez ok"; b.remove(); n++; oznac();
    if (n === mz.length) { banka.remove(); vysledek(box, chyb === 0, chyb ? "Chybných kliknutí: " + chyb : ""); }
  }; banka.append(b); }
  box.append(t, banka); oznac();
}
function tahak() {
  app.append(el("<h1>Tahák</h1>"));
  for (const k of S.kapitoly) if (k.tahak.length) app.append(el(`<div><h2>${escHtml(k.nazev)}</h2><table>${k.tahak.map(r => `<tr><td><b>${h(r.co)}</b></td><td>${h(r.popis)}</td></tr>`).join("")}</table></div>`));
  if (window.self === window.top) { const b = el('<button type="button" class="tl">Vytisknout</button>'); b.onclick = () => print(); app.append(b); }   // v rámu cizí stránky tisk nejde
}
function kresli() {
  kolo = null; app.innerHTML = ""; const c = location.hash.replace(/^#\/?/, "").split("/");
  if (c[0] === "k" && kap(c[1])) lekce(kap(c[1]), c[2]);
  else if (c[0] === "michane") { app.append(el("<h1>Míchané</h1>")); const box = el("<div></div>"); app.append(box); hraj(box, zamichej(VSE).slice(0, 12)); }
  else if (c[0] === "test") { app.append(el("<h1>Test nanečisto</h1>"), el('<p class="mala">Jen učivo z tvých zápisků. Co bylo dobře, uvidíš na konci.</p>')); const box = el("<div></div>"); app.append(box); hraj(box, zamichej(VSE.filter(x => !x.navic)).slice(0, 15), { test: true }); }
  else if (c[0] === "chyby") { app.append(el("<h1>Moje chyby</h1>")); const box = el("<div></div>"); app.append(box); hraj(box, zamichej(VSE.filter(x => P.chyby[x.klic]))); }
  else if (c[0] === "tahak") tahak();
  else domu();
  scrollTo(0, 0); app.focus({ preventScroll: true });
}
addEventListener("hashchange", kresli); kresli();

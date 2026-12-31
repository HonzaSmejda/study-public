/* Aprendo bez signálu.
   Se signálem se vždy bere čerstvá verze ze sítě, uložená kopie se použije jen offline nebo když síť do 3 s neodpoví.
   Firebase (lib/firebase/) a postavičky tu schválně nejsou, uloží se samy při první návštěvě přihlášeného.
   Nová aplikace nebo nový soubor: připiš ho do SOUBORY a zvyš VERZE. */
"use strict";
const VERZE = "aprendo-38";
const PISMA = "aprendo-pisma";
const SOUBORY = [
  "./",
  "cestina/jazyky-sveta/",
  "cestina/literatura/css/styl.css",
  "cestina/literatura/",
  "cestina/literatura/js/app.js",
  "cestina/literatura/js/data.js",
  "css/uvod.css",
  "css/appka.css",
  "js/shell.js",
  "js/domu.js",
  "statistiky/",
  "moje/",
  "tvorba/",
  "js/tvorba.js",
  "js/tvorba-config.js",
  "sada/",
  "sada/prehravac.js",
  "sada/spolecne.js",
  "sada/styl.css",
  "plocha/",
  "pribeh/",
  "css/navigace.css",
  "js/navigace.js",
  "css/zaklad.css",
  "css/ucet.css",
  "css/dotaznik.css",
  "dotaznik/",
  "js/dotaznik.js",
  "js/dotaznik-otazky.js",
  "js/dotaznik-config.js",
  "js/ulice.js",
  "img/logo.svg",
  "js/ucet.js",
  "js/mereni.js",
  "img/navod/plocha-1.jpg",
  "img/navod/plocha-2.jpg",
  "img/navod/plocha-3.jpg",
  "js/firebase-config.js",
  "js/tridy.js",
  "js/tridy-stranka.js",
  "ucet/",
  "tridy/",
  "zasady/",
  "chemie/reakce-a-rovnovaha/css/styl.css",
  "chemie/reakce-a-rovnovaha/",
  "chemie/reakce-a-rovnovaha/js/app.js",
  "chemie/reakce-a-rovnovaha/js/ulohy.js",
  "fyzika/teplo-a-plyny/css/styl.css",
  "fyzika/teplo-a-plyny/",
  "fyzika/teplo-a-plyny/js/app.js",
  "fyzika/teplo-a-plyny/js/ulohy.js",
  "ivt/python/css/styl.css",
  "ivt/python/",
  "ivt/python/js/app.js",
  "ivt/python/js/data.js",
  "ivt/python/js/tahak.js",
  "spanelstina/slovicka/",
  "zemepis/asie-naslepo/css/mapa.css",
  "zemepis/asie-naslepo/css/stranky.css",
  "zemepis/asie-naslepo/css/styl.css",
  "zemepis/asie-naslepo/data/zaklad.json",
  "zemepis/asie-naslepo/",
  "zemepis/asie-naslepo/js/app.js",
  "zemepis/asie-naslepo/js/data.js",
  "zemepis/asie-naslepo/js/kolo.js",
  "zemepis/asie-naslepo/js/komponenty.js",
  "zemepis/asie-naslepo/js/mapa.js",
  "zemepis/asie-naslepo/js/nastaveni.js",
  "zemepis/asie-naslepo/js/otazky.js",
  "zemepis/asie-naslepo/js/projekce.js",
  "zemepis/asie-naslepo/js/stranky/karticky.js",
  "zemepis/asie-naslepo/js/stranky/kviz.js",
  "zemepis/asie-naslepo/js/stranky/mapa.js",
  "zemepis/asie-naslepo/js/stranky/slepa.js",
  "zemepis/asie-naslepo/js/stranky/souvislosti.js",
  "zemepis/asie-naslepo/js/stranky/start.js",
  "zemepis/asie-naslepo/js/stranky/tahak.js",
  "zemepis/asie-naslepo/js/stranky/test.js",
  "zemepis/asie-naslepo/js/stranky/trenink.js",
  "zemepis/asie-naslepo/js/util.js",
  "zemepis/asie-naslepo/js/zasah.js",
  "zemepis/asie-naslepo/lib/d3.v7.min.js",
  "img/predmety.svg"
];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERZE);
    /* Každý soubor zvlášť: když jeden chybí, ostatní se uloží. */
    await Promise.all(SOUBORY.map(async url => {
      try { const r = await fetch(new Request(url, { cache: "no-cache" })); if (r.ok) await cache.put(url, r); } catch (err) { /* uloží se při návštěvě */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    /* Mazat jen vlastní staré verze, na stejné adrese můžou bydlet i jiné weby. */
    let aktualizace = false;
    for (const k of await caches.keys()) if (k.startsWith("aprendo-") && k !== VERZE && k !== PISMA) { await caches.delete(k); aktualizace = true; }
    await self.clients.claim();
    /* Po aktualizaci se otevřené stránky Aprenda (úvod, účet, statistiky, moje, plocha) samy načtou znovu, ať nezůstane stará verze.
       Aplikace s procvičováním se nechávají být, aby nikomu nezmizel rozdělaný test. */
    if (aktualizace) for (const c of await self.clients.matchAll({ type: "window" })) {
      const cesta = new URL(c.url).pathname.replace(/index\.html$/, "");
      if (/^(\/[^/]+)?\/(ucet\/|statistiky\/|moje\/|plocha\/)?$/.test(cesta) || /\/(ucet|statistiky|moje|plocha)\/$/.test(cesta)) c.navigate(c.url).catch(() => {});
    }
  })());
});

async function zeSite(req) {
  const cache = await caches.open(VERZE);
  const sit = fetch(req, { cache: "no-cache" }).then(async r => { if (r.ok && r.status === 200) await cache.put(req, r.clone()); return r; });
  const pojistka = new Promise(ok => setTimeout(ok, 3000));
  try {
    const r = await Promise.race([sit, pojistka]);
    if (r) return r;
  } catch (err) { /* bez signálu */ }
  sit.catch(() => {});
  return (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true })) ||
    (await cache.match(req.url.replace(/index\.html(?=$|[?#])/, ""), { ignoreSearch: true })) || sit;
}

async function pismo(req) {
  const cache = await caches.open(PISMA);
  const mam = await cache.match(req);
  if (mam) return mam;
  const r = await fetch(req);
  if (r.ok) await cache.put(req, r.clone());
  return r;
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || e.request.headers.has("range")) return;
  const url = new URL(e.request.url);
  if (url.href.startsWith(self.registration.scope)) e.respondWith(zeSite(e.request));
  else if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") e.respondWith(pismo(e.request));
});

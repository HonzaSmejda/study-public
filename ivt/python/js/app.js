/* Python (IVT). Otázky jsou v data.js (vytváří je nastroje/sestav.py), tahák a názvy témat v tahak.js. */
(function () {
  "use strict";
  var app = document.getElementById("app");
  var KLIC = "aprendo-ivt-python-v1";
  var KOLO = 10;
  var DRUHY = {
    vystup: ["Co to vypíše?", "Přečti program a vyber výstup"],
    chyba: ["Najdi chybu", "Klepni na řádek, který to kazí"],
    sloz: ["Slož program", "Poskládej řádky do správného pořadí"],
    dopln: ["Doplň kód", "Co patří na prázdné místo"]
  };
  /* umim: { id: 1 } naposledy správně, chyby: [id], nejlepsi: procenta z testu */
  var S = { umim: {}, chyby: [], nejlepsi: null };
  try { var u = JSON.parse(localStorage.getItem(KLIC)); if (u && u.umim && u.chyby) S = u; } catch (e) { /* bez úložiště to jde taky */ }
  function uloz() { try { localStorage.setItem(KLIC, JSON.stringify(S)); } catch (e) { /* nic */ } }

  var PODLE_ID = {};
  OTAZKY.forEach(function (o) { PODLE_ID[o.id] = o; });
  S.chyby = S.chyby.filter(function (id) { return PODLE_ID[id]; });   // otázka mohla mezitím zmizet

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function zamichat(p) { p = p.slice(); for (var i = p.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = p[i]; p[i] = p[j]; p[j] = t; } return p; }
  function sklon(n, a, b, c) { return n + " " + (n === 1 ? a : n > 1 && n < 5 ? b : c); }
  function $(s) { return app.querySelector(s); }

  /* ---------- kód ---------- */
  var ZNAKY = /(#.*)|(f?"[^"]*")|\b(def|return|if|elif|else|for|in|import|with|as)\b|\b(\d+(?:\.\d+)?)\b|\b(print|input|int|float|str|len|sum|min|max|range|sorted|zip|open)(?=\()|(___)/g;
  function barvy(radek, doplneno) {
    var ven = "", od = 0;
    radek.replace(ZNAKY, function (m, c, s, k, n, f, mezera, poz) {
      ven += esc(radek.slice(od, poz));
      od = poz + m.length;
      if (mezera) ven += doplneno == null ? '<span class="mezera" aria-label="prázdné místo">?</span>' : '<span class="mezera plna">' + esc(doplneno) + '</span>';
      else ven += '<span class="' + (c ? "c" : s ? "s" : k ? "k" : n ? "n" : "f") + '">' + esc(m) + '</span>';
      return m;
    });
    return ven + esc(radek.slice(od));
  }
  function kod(text, doplneno) {
    return '<div class="kod">' + text.split("\n").map(function (r) { return '<span class="r">' + (barvy(r, doplneno) || " ") + '</span>'; }).join("") + '</div>';
  }

  /* ---------- úvod ---------- */
  function umimZ(p) { return p.filter(function (o) { return S.umim[o.id]; }).length; }
  function karta(h, t, m, hl, dil) {
    return '<a class="karta' + (hl ? " hl" : "") + '" href="' + h + '"><strong>' + t + '</strong><span class="mala">' + m + '</span>' +
      (dil == null ? "" : '<span class="prubeh" style="display:block"><i style="width:' + dil + '%"></i></span>') + '</a>';
  }
  function start() {
    K = null;
    var n = S.chyby.length;
    app.innerHTML = '<span class="stitek">Informatika</span><h1>Python</h1>' +
      '<p class="veta">Čti programy, hledej chyby a skládej kód. Všechno jen klepáním.</p>' +
      '<div class="mrizka2">' + karta("#/tahak", "Tahák", "Všechno podstatné na jedné stránce", true) +
      karta("#/test", "Test", "12 úloh, výsledek až na konci" + (S.nejlepsi == null ? "" : ". Nejlepší: " + S.nejlepsi + " %")) +
      (n ? karta("#/chyby", "Opakuj chyby", sklon(n, "úloha", "úlohy", "úloh") + " k zopakování") : "") + '</div>' +
      '<h2>Podle tématu</h2><div class="mrizka2 vic">' + TAHAK.map(function (t) {
        var p = OTAZKY.filter(function (o) { return o.tema === t.id; }), k = umimZ(p);
        return karta("#/tema/" + t.id, t.nazev, "Umíš " + k + " z " + p.length, false, Math.round(100 * k / p.length));
      }).join("") + '</div>' +
      '<h2>Podle typu úlohy</h2><div class="mrizka2">' + Object.keys(DRUHY).map(function (d) { return karta("#/druh/" + d, DRUHY[d][0], DRUHY[d][1]); }).join("") + '</div>';
  }

  function tahak() {
    K = null;
    app.innerHTML = '<h1>Tahák</h1>' + TAHAK.map(function (t) {
      return '<section><h2>' + t.nazev + '</h2>' + kod(t.k) + '<div class="blok"><table class="tabulka"><tbody>' +
        t.t.map(function (r) { return '<tr><td><code>' + esc(r[0]) + '</code></td><td>' + esc(r[1]) + '</td></tr>'; }).join("") + '</tbody></table>' +
        t.p.map(function (p) { return '<p class="pozn">' + p + '</p>'; }).join("") + '</div>' +
        '<a class="tl neprint" href="#/tema/' + t.id + '">Procvičit: ' + t.nazev.toLowerCase() + '</a></section>';
    }).join("");
  }

  /* ---------- kolo ---------- */
  var K = null;   // { sada, i, dobre, test, zpet, chybne: [] }

  /* nejdřív, co ještě neumíš. Uvnitř obou skupin náhodně. */
  function vyber(p, n) {
    p = zamichat(p);
    return p.filter(function (o) { return !S.umim[o.id]; }).concat(p.filter(function (o) { return S.umim[o.id]; })).slice(0, n);
  }
  function sadaTest() {
    var pocty = { teorie: 2, vystup: 5, dopln: 2, chyba: 2, sloz: 1 }, z = [];
    Object.keys(pocty).forEach(function (d) { z = z.concat(zamichat(OTAZKY.filter(function (o) { return o.druh === d; })).slice(0, pocty[d])); });
    return zamichat(z);
  }
  function hraj(sada, nastaveni) {
    K = { sada: sada, i: 0, dobre: 0, chybne: [], test: nastaveni.test, nazev: nastaveni.nazev };
    if (sada.length) uloha(); else prazdno();
  }
  function prazdno() {
    K = null;
    app.innerHTML = '<h1>Žádné chyby</h1><p class="veta">Co spleteš, objeví se tady, dokud to neodpovíš správně.</p><a class="tl hlavni" href="#/">Zpátky na úvod</a>';
  }

  var ZADANI = { vystup: "Co program vypíše?", dopln: "Co patří na prázdné místo?" };
  function uloha() {
    var o = K.sada[K.i], hlavicka = '<div class="mala">' + esc(K.nazev) + " · " + (K.i + 1) + " z " + K.sada.length + '</div>' +
      '<div class="prubeh"><i style="width:' + (100 * K.i / K.sada.length) + '%"></i></div>';
    var text = o.q || ZADANI[o.druh] || o.zadani;
    app.innerHTML = hlavicka + '<h1 class="otazka" tabindex="-1">' + esc(text) + '</h1>' +
      (o.druh === "chyba" ? '<p class="popisek">Klepni na vadný řádek.</p>' : o.druh === "sloz" ? '<p class="popisek">Klepej na řádky v pořadí, v jakém mají jít za sebou.</p>' : "") +
      '<div id="uloha"></div><div id="vysledek" aria-live="polite"></div>';
    ({ vystup: moznosti, dopln: moznosti, teorie: moznosti, chyba: radky, sloz: skladani })[o.druh](o);
    if (o.druh !== "teorie" || K.i) $(".otazka").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function moznosti(o) {
    var jakoKod = o.druh !== "teorie", m = zamichat([o.spravne].concat(o.spatne));
    $("#uloha").innerHTML = (o.kod ? kod(o.kod) : "") + '<div class="moznosti">' + m.map(function (x, i) {
      var popis = x === "" ? "(nechat prázdné)" : x === "Nic" ? "Nevypíše nic" : x;
      return '<button class="moznost" data-i="' + i + '">' + (jakoKod && popis === x ? '<pre class="vystup">' + esc(popis) + '</pre>' : esc(popis)) + '</button>';
    }).join("") + '</div>';
    app.querySelectorAll(".moznost").forEach(function (b) {
      b.addEventListener("click", function () {
        var vybral = m[+b.dataset.i], ok = vybral === o.spravne;
        app.querySelectorAll(".moznost").forEach(function (c) {
          c.disabled = true;
          if (K.test) return;
          if (m[+c.dataset.i] === o.spravne) c.classList.add("spravne");
          else if (c === b) c.classList.add("spatne");
        });
        if (K.test) b.classList.add("vybrano");
        else if (o.druh === "dopln") $(".kod").outerHTML = kod(o.kod, o.spravne);
        hotovo(o, ok);
      });
    });
  }

  function radky(o) {
    var r = o.kod.split("\n");
    $("#uloha").innerHTML = '<div class="kod radky">' + r.map(function (x, i) {
      var c = '<span class="cislo">' + (i + 1) + '</span>';
      return x ? '<button class="r" data-i="' + (i + 1) + '" aria-label="Řádek ' + (i + 1) + ': ' + esc(x.trim()) + '">' + c + barvy(x) + '</button>' : '<span class="r">' + c + '</span>';
    }).join("") + '</div>';
    app.querySelectorAll("button.r").forEach(function (b) {
      b.addEventListener("click", function () {
        var ok = o.radky.indexOf(+b.dataset.i) >= 0;
        app.querySelectorAll("button.r").forEach(function (c) {
          c.disabled = true;
          if (!K.test && o.radky.indexOf(+c.dataset.i) >= 0) c.classList.add("dobra");
        });
        if (K.test) b.style.background = "#22384a"; else if (!ok) b.classList.add("spatna");
        hotovo(o, ok);
      });
    });
  }

  function skladani(o) {
    var r = o.kod.split("\n"), zbyva, hotove = [];
    function jeSpravne(p) { return o.poradi.some(function (x) { return x.join() === p.join(); }); }
    do { zbyva = zamichat(r.map(function (_, i) { return i; })); } while (jeSpravne(zbyva));
    var nabidka = zbyva.slice();
    function kresli(konec) {
      var tl = function (i, kam) { return '<button class="r" data-i="' + i + '" data-kam="' + kam + '"' + (konec ? " disabled" : "") + '>' + barvy(r[i]) + '</button>'; };
      $("#uloha").innerHTML = '<p class="popisek">Tvůj program</p>' +
        (hotove.length ? '<div class="kod">' + hotove.map(function (i) { return tl(i, "zpet"); }).join("") + '</div>' : '<div class="kod prazdny">Zatím prázdný. Klepnutím na řádek dole ho přidáš sem.</div>') +
        (konec || hotove.length === r.length ? "" : '<p class="popisek">Zbývající řádky</p><div class="kod">' + nabidka.filter(function (i) { return hotove.indexOf(i) < 0; }).map(function (i) { return tl(i, "tam"); }).join("") + '</div>') +
        (!konec && hotove.length === r.length ? '<button class="tl hlavni siroke" id="zkontroluj">' + (K.test ? "Odevzdat" : "Zkontrolovat") + '</button><p class="mala">Klepnutím řádek vrátíš.</p>' : "");
      app.querySelectorAll("#uloha button.r").forEach(function (b) {
        b.addEventListener("click", function () {
          var i = +b.dataset.i;
          if (b.dataset.kam === "tam") hotove.push(i); else hotove.splice(hotove.indexOf(i), 1);
          kresli();
          var dal = $("#zkontroluj") || $('#uloha button[data-kam="tam"]') || $("#uloha button.r");
          if (dal) dal.focus({ preventScroll: true });
        });
      });
      if ($("#zkontroluj")) $("#zkontroluj").addEventListener("click", function () { var ok = jeSpravne(hotove); kresli(true); hotovo(o, ok); });
    }
    kresli();
  }

  function reseni(o) {
    if (o.druh === "chyba") return '<p>Opravený řádek:</p>' + kod(o.opraveno.join("\n"));
    if (o.druh === "sloz") return kod(o.kod);
    return "";
  }
  function hotovo(o, ok) {
    if (ok) { K.dobre++; S.umim[o.id] = 1; S.chyby = S.chyby.filter(function (id) { return id !== o.id; });
      window.dispatchEvent(new CustomEvent("aprendo-bod", { detail: "python|" + o.id })); }   // body do třídy počítá js/ucet.js
    else { K.chybne.push(o); delete S.umim[o.id]; if (S.chyby.indexOf(o.id) < 0) S.chyby.push(o.id); }
    uloz();
    var posledni = K.i === K.sada.length - 1;
    $("#vysledek").innerHTML = (K.test ? "" : '<div class="vysledek ' + (ok ? "ok" : "ne") + '"><strong>' + (ok ? "Správně" : "Tentokrát ne") + '</strong>' + esc(o.proc) +
      (ok && o.druh === "sloz" ? "" : reseni(o)) + '</div>') +
      '<div class="dole"><button class="tl hlavni" id="dalsi">' + (posledni ? "Vyhodnotit" : "Další") + '</button></div>';
    $("#dalsi").addEventListener("click", function () { K.i++; if (posledni) konec(); else uloha(); });
    $("#dalsi").focus({ preventScroll: true });
    if (!K.test) $(".vysledek").scrollIntoView({ block: "nearest" });
  }

  /* test se vyhodnotí až na konci, odchodem uprostřed by odpovědi zmizely. Ptá se js/navigace.js. */
  window.aprendoRozdelano = function () {
    var n = K && K.test && !K.hotovo ? K.dobre + K.chybne.length : 0;
    return n ? "Test není dokončený. Máš " + n + " z " + K.sada.length + " a výsledek se neuloží." : "";
  };

  function konec() {
    K.hotovo = true;
    var n = K.sada.length, p = Math.round(100 * K.dobre / n);
    if (K.test && (S.nejlepsi == null || p > S.nejlepsi)) { S.nejlepsi = p; uloz(); }
    app.innerHTML = '<span class="stitek">' + esc(K.nazev) + '</span><div class="skore">' + K.dobre + " / " + n + '</div>' +
      '<p class="veta">' + (p === 100 ? "Bez jediné chyby." : "To je " + p + " %. Chyby najdeš níž i v části Opakuj chyby.") + '</p>' +
      '<div class="mrizka2"><button class="tl hlavni" id="znovu">Další kolo</button><a class="tl" href="#/">Na úvod</a></div>' +
      (K.chybne.length ? '<h2>Co se nepovedlo</h2>' + K.chybne.map(function (o) {
        return '<div class="chyba-polozka"><p style="margin:0 0 8px;font-weight:600">' + esc(o.q || ZADANI[o.druh] || o.zadani) + '</p>' + (o.kod && o.druh !== "sloz" ? kod(o.kod, o.druh === "dopln" ? o.spravne : null) : "") +
          (o.druh === "vystup" || o.druh === "teorie" ? '<pre class="vystup spravna">' + esc(o.spravne === "Nic" ? "Nevypíše nic" : o.spravne) + '</pre>' : "") + reseni(o) + '<p class="mala">' + esc(o.proc) + '</p></div>';
      }).join("") : "");
    $("#znovu").addEventListener("click", trasa);
    window.scrollTo(0, 0);
  }

  function trasa() {
    var h = location.hash.replace(/^#\/?/, "").split("/"), t = h[0] === "tema" && TAHAK.filter(function (x) { return x.id === h[1]; })[0];
    if (h[0] === "tahak") tahak();
    else if (t) hraj(vyber(OTAZKY.filter(function (o) { return o.tema === t.id; }), KOLO), { nazev: t.nazev });
    else if (h[0] === "druh" && DRUHY.hasOwnProperty(h[1])) hraj(vyber(OTAZKY.filter(function (o) { return o.druh === h[1]; }), KOLO), { nazev: DRUHY[h[1]][0] });
    else if (h[0] === "test") hraj(sadaTest(), { nazev: "Test", test: true });
    else if (h[0] === "chyby") hraj(zamichat(S.chyby).slice(0, KOLO).map(function (id) { return PODLE_ID[id]; }), { nazev: "Opakuj chyby" });
    else start();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", trasa);
  trasa();
})();

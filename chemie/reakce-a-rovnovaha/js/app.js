/* Chemie: rychlost reakcí a rovnováha. Úlohy, vzorce a tahák jsou v ulohy.js. */
(function () {
  "use strict";
  var app = document.getElementById("app");
  var KLIC = "aprendo-chemie-reakce-v1";
  var KOLO = 10;
  var DRUHY = {
    posun: ["Co se stane?", "Rychleji, pomaleji, doleva, doprava"],
    rovnice: ["Rovnice", "Koeficienty, konstanta, ionty"],
    teorie: ["Otázky", "Pojmy a proč to tak je"],
    vypocet: ["Počítej", "Pokaždé jiná čísla, s postupem"]
  };
  /* umim: { id: 1 } naposledy správně, chyby: [id], nejlepsi: procenta z testu */
  var S = { umim: {}, chyby: [], nejlepsi: null };
  try { var u = JSON.parse(localStorage.getItem(KLIC)); if (u && u.umim && u.chyby) S = u; } catch (e) { /* bez úložiště to jde taky */ }
  function uloz() { try { localStorage.setItem(KLIC, JSON.stringify(S)); } catch (e) { /* nic */ } }

  var PODLE_ID = {};
  ULOHY.forEach(function (o) { PODLE_ID[o.id] = o; });
  S.chyby = S.chyby.filter(function (id) { return PODLE_ID[id]; });   // úloha mohla mezitím zmizet

  function zamichat(p) { p = p.slice(); for (var i = p.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = p[i]; p[i] = p[j]; p[j] = t; } return p; }
  function sklon(n, a, b, c) { return n + " " + (n === 1 ? a : n > 1 && n < 5 ? b : c); }
  function $(s) { return app.querySelector(s); }

  /* ---------- úvod a tahák ---------- */
  function karta(h, t, m, hl, dil) {
    return '<a class="karta' + (hl ? " hl" : "") + '" href="' + h + '"><strong>' + t + '</strong><span class="mala">' + m + '</span>' +
      (dil == null ? "" : '<span class="prubeh" style="display:block"><i style="width:' + dil + '%"></i></span>') + '</a>';
  }
  function start() {
    K = null;
    var n = S.chyby.length;
    app.innerHTML = '<span class="stitek">Chemie</span><h1>Reakce a rovnováha</h1>' +
      '<p class="veta">K laboratorkám o rychlosti reakcí a Le Chatelierově principu. Část úloh má pokaždé jiné zadání.</p>' +
      '<div class="mrizka2">' + karta("#/tahak", "Tahák", "Všechno podstatné na jedné stránce", true) +
      karta("#/test", "Test", "12 úloh, výsledek až na konci" + (S.nejlepsi == null ? "" : ". Nejlepší: " + S.nejlepsi + " %")) +
      (n ? karta("#/chyby", "Opakuj chyby", sklon(n, "úloha", "úlohy", "úloh") + " k zopakování") : "") + '</div>' +
      '<h2>Podle tématu</h2><div class="mrizka2 vic">' + TEMATA.map(function (t) {
        var p = ULOHY.filter(function (o) { return o.tema === t.id; }), k = p.filter(function (o) { return S.umim[o.id]; }).length;
        return karta("#/tema/" + t.id, t.nazev, "Umíš " + k + " z " + p.length, false, Math.round(100 * k / p.length));
      }).join("") + '</div>' +
      '<h2>Podle typu úlohy</h2><div class="mrizka2">' + Object.keys(DRUHY).map(function (d) { return karta("#/druh/" + d, DRUHY[d][0], DRUHY[d][1]); }).join("") + '</div>';
  }
  function tahak() {
    K = null;
    app.innerHTML = '<h1>Tahák</h1>' + TEMATA.map(function (t) {
      return '<section><h2>' + t.nazev + '</h2><div class="blok"><table class="tabulka"><tbody>' +
        t.vzorce.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join("") + '</tbody></table>' +
        t.pozor.map(function (p) { return '<p class="pozn">' + p + '</p>'; }).join("") + '</div>' +
        '<a class="tl neprint" href="#/tema/' + t.id + '">Procvičit: ' + t.nazev.toLowerCase() + '</a></section>';
    }).join("");
  }

  /* ---------- kolo ---------- */
  var K = null;   // { sada, i, dobre, test, nazev, chybne: [] }

  /* nejdřív, co ještě neumíš. Uvnitř obou skupin náhodně. */
  function vyber(p, n) {
    p = zamichat(p);
    p = p.filter(function (o) { return !S.umim[o.id]; }).concat(p.filter(function (o) { return S.umim[o.id]; }));
    return zamichat(p.slice(0, n));
  }
  function sadaTest() {
    var pocty = { teorie: 4, posun: 3, rovnice: 3, vypocet: 2 }, z = [];
    Object.keys(pocty).forEach(function (d) { z = z.concat(zamichat(ULOHY.filter(function (o) { return o.druh === d; })).slice(0, pocty[d])); });
    return zamichat(z);
  }
  function hraj(sada, nazev, test) {
    K = { i: 0, dobre: 0, chybne: [], test: test, nazev: nazev, sada: sada.map(function (o) {
      var q = o.udelej(); q.id = o.id; q.druh = o.druh; return q;
    }) };
    if (sada.length) uloha(); else prazdno();
  }
  function prazdno() {
    K = null;
    app.innerHTML = '<h1>Žádné chyby</h1><p class="veta">Co spleteš, objeví se tady, dokud to neodpovíš správně.</p><a class="tl hlavni" href="#/">Zpátky na úvod</a>';
  }
  function dano(o) { return o.dano ? '<ul class="dano">' + o.dano.map(function (d) { return "<li>" + d + "</li>"; }).join("") + "</ul>" : ""; }

  function uloha() {
    var o = K.sada[K.i], m = zamichat([o.spravne].concat(o.spatne));
    app.innerHTML = '<div class="mala">' + K.nazev + " · " + (K.i + 1) + " z " + K.sada.length + '</div>' +
      '<div class="prubeh"><i style="width:' + (100 * K.i / K.sada.length) + '%"></i></div>' +
      '<h1 class="otazka" tabindex="-1">' + o.q + '</h1>' + dano(o) +
      '<div class="moznosti' + (m.every(function (x) { return x.replace(/<[^>]+>/g, "").length < 16; }) && m.length === 4 ? " dve" : o.druh === "rovnice" ? " vzorce" : "") + '">' +
      m.map(function (x, i) { return '<button class="moznost" data-i="' + i + '">' + x + '</button>'; }).join("") + '</div><div id="vysledek" aria-live="polite"></div>';
    app.querySelectorAll(".moznost").forEach(function (b) {
      b.addEventListener("click", function () {
        app.querySelectorAll(".moznost").forEach(function (c) {
          c.disabled = true;
          if (K.test) return;
          if (m[+c.dataset.i] === o.spravne) c.classList.add("spravne"); else if (c === b) c.classList.add("spatne");
        });
        if (K.test) b.classList.add("vybrano");
        hotovo(o, m[+b.dataset.i] === o.spravne);
      });
    });
    $(".otazka").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function hotovo(o, ok) {
    if (ok) { K.dobre++; S.umim[o.id] = 1; S.chyby = S.chyby.filter(function (id) { return id !== o.id; });
      window.dispatchEvent(new CustomEvent("aprendo-bod", { detail: "chemie|" + o.id })); }   // body do třídy počítá js/ucet.js
    else { K.chybne.push(o); delete S.umim[o.id]; if (S.chyby.indexOf(o.id) < 0) S.chyby.push(o.id); }
    uloz();
    var posledni = K.i === K.sada.length - 1;
    $("#vysledek").innerHTML = (K.test ? "" : '<div class="vysledek ' + (ok ? "ok" : "ne") + '"><strong>' + (ok ? "Správně" : "Tentokrát ne") + '</strong><p>' + o.proc + '</p></div>') +
      '<div class="dole"><button class="tl hlavni" id="dalsi">' + (posledni ? "Vyhodnotit" : "Další") + '</button></div>';
    $("#dalsi").addEventListener("click", function () { K.i++; if (posledni) konec(); else uloha(); });
    $("#dalsi").focus({ preventScroll: true });
    if (!K.test) {   // výsledek nesmí zůstat schovaný pod spodní lištou
      var pod = $(".vysledek").getBoundingClientRect().bottom - $(".dole").getBoundingClientRect().top + 12;
      if (pod > 0) window.scrollBy(0, pod);
    }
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
    app.innerHTML = '<span class="stitek">' + K.nazev + '</span><div class="skore">' + K.dobre + " / " + n + '</div>' +
      '<p class="veta">' + (p === 100 ? "Bez jediné chyby." : "To je " + p + " %. Chyby najdeš níž i v části Opakuj chyby.") + '</p>' +
      '<div class="mrizka2"><button class="tl hlavni" id="znovu">Další kolo</button><a class="tl" href="#/">Na úvod</a></div>' +
      (K.chybne.length ? '<h2>Co se nepovedlo</h2>' + K.chybne.map(function (o) {
        return '<div class="chyba-polozka"><p style="margin:0 0 8px;font-weight:600">' + o.q + '</p>' + dano(o) + '<div class="spravna">' + o.spravne + '</div><p class="mala">' + o.proc + '</p></div>';
      }).join("") : "");
    $("#znovu").addEventListener("click", trasa);
    window.scrollTo(0, 0);
  }

  function trasa() {
    var h = location.hash.replace(/^#\/?/, "").split("/"), t = h[0] === "tema" && TEMATA.filter(function (x) { return x.id === h[1]; })[0];
    if (h[0] === "tahak") tahak();
    else if (t) hraj(vyber(ULOHY.filter(function (o) { return o.tema === t.id; }), KOLO), t.nazev);
    else if (h[0] === "druh" && DRUHY.hasOwnProperty(h[1])) hraj(vyber(ULOHY.filter(function (o) { return o.druh === h[1]; }), KOLO), DRUHY[h[1]][0]);
    else if (h[0] === "test") hraj(sadaTest(), "Test", true);
    else if (h[0] === "chyby") hraj(zamichat(S.chyby).slice(0, KOLO).map(function (id) { return PODLE_ID[id]; }), "Opakuj chyby");
    else start();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", trasa);
  trasa();
})();

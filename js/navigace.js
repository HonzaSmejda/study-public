/* Jednotná navigace všech procvičování. Vkládá se hned za <body>, před skripty aplikace:
     <script src="../../js/navigace.js" data-nazev="Literatura"></script>
   Vlevo „Aprendo“ (ven na všechny předměty), vedle název procvičování (na jeho začátek, tedy #/). Barva je z <html data-predmet="…">.
   Aplikace může nastavit window.aprendoRozdelano = () => "text", když by odchod něco zahodil (rozdělaný test). Prázdný text = nic nehrozí.
   Pak se lišta, tlačítko Zpět v telefonu i zavření stránky nejdřív zeptají. */
(function () {
  "use strict";
  var skript = document.currentScript, nazev = skript.dataset.nazev;
  var ven = new URL("../", skript.src).href;
  var stara = document.querySelector("header.lista"); if (stara) stara.remove();   // Asie naslepo má vlastní lištu pro běh mimo Aprendo

  var lista = document.createElement("header");
  lista.className = "nav-aprendo";
  lista.innerHTML = '<a class="nav-ven" aria-label="Aprendo, všechny předměty"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7M6 10v10h12V10"/></svg><span>Aprendo</span></a>' +
    '<svg class="nav-delic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>' +
    '<a class="nav-zacatek" href="#/"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span></span></a>';
  var odkazVen = lista.querySelector(".nav-ven"), zacatek = lista.querySelector(".nav-zacatek");
  odkazVen.href = ven;
  zacatek.lastElementChild.textContent = nazev;
  skript.before(lista);

  function naZacatku() { return /^#?\/?$/.test(location.hash); }
  function oznac() {
    if (naZacatku()) { zacatek.setAttribute("aria-current", "page"); zacatek.removeAttribute("aria-label"); }
    else { zacatek.removeAttribute("aria-current"); zacatek.setAttribute("aria-label", "Zpět na začátek: " + nazev); }
  }
  oznac();

  /* ---------- odchod uprostřed testu ---------- */
  var tady = location.hash, volno = false, okno = null;
  function rozdelano() { try { return !volno && window.aprendoRozdelano ? window.aprendoRozdelano() : ""; } catch (e) { return ""; } }
  function zeptej(text, odejdi) {
    if (okno) return;
    var d = document.createElement("dialog");
    if (!d.showModal) { if (window.confirm(text + " Opravdu odejít?")) odejdi(); return; }
    okno = d; d.className = "nav-okno"; d.setAttribute("aria-labelledby", "nav-okno-nadpis");
    d.innerHTML = '<strong id="nav-okno-nadpis">Opravdu odejít?</strong><p></p><button type="button" class="nav-zustat">Pokračovat</button><button type="button" class="nav-odejit">Odejít</button>';
    d.querySelector("p").textContent = text;
    var jde = false;
    d.querySelector(".nav-zustat").onclick = function () { d.close(); };
    d.querySelector(".nav-odejit").onclick = function () { jde = true; d.close(); };
    d.addEventListener("close", function () { d.remove(); okno = null; if (jde) odejdi(); });
    document.body.append(d); d.showModal();
  }
  /* odkazy: lišta i cokoli uvnitř stránky, co vede jinam */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target === "_blank") return;
    if (a === zacatek && naZacatku()) { e.preventDefault(); window.scrollTo(0, 0); return; }
    var text = a.href === location.href ? "" : rozdelano();
    if (!text) return;
    e.preventDefault(); e.stopPropagation();
    zeptej(text, function () { volno = true; location.href = a.href; });
  }, true);
  /* tlačítko nebo gesto Zpět: aplikace o změně adresy neví, dokud student nepotvrdí odchod */
  window.addEventListener("hashchange", function (e) {
    var text = rozdelano();
    if (text && location.hash !== tady) {
      e.stopImmediatePropagation();
      history.pushState(null, "", tady || "#/");
      zeptej(text, function () { volno = true; history.back(); });
      return;
    }
    volno = false; tady = location.hash; oznac();
  });
  window.addEventListener("beforeunload", function (e) { if (rozdelano()) { e.preventDefault(); e.returnValue = ""; } });
  window.addEventListener("pageshow", function () { volno = false; });
})();

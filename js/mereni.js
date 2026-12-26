/* Anonymní měření návštěvnosti přes GoatCounter (goatcounter.com).
   Bez cookies, bez ukládání čehokoli do prohlížeče, bez účtů a jmen.
   Počítá se jen otevřená stránka, odkud člověk přišel, hrubý typ zařízení a země.
   Dokud je KOD prázdný, nic se nenačítá. Nastavení: firebase/MERENI.md.
   Nevolá se z localhostu a z prohlížečů s nastaveným „Do Not Track“. */
(function () {
  var KOD = "aprendo"; // sem název z https://NAZEV.goatcounter.com
  if (!KOD) return;
  var h = location.hostname;
  if (h === "localhost" || h === "127.0.0.1" || h === "") return;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "https://" + KOD + ".goatcounter.com/count");
  document.head.appendChild(s);
})();

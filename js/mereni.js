/* Anonymní měření návštěvnosti přes GoatCounter (goatcounter.com).
   Bez cookies, bez ukládání čehokoli do prohlížeče, bez účtů a jmen.
   Počítá se jen otevřená stránka, odkud člověk přišel, hrubý typ zařízení a země.
   Dokud je KOD prázdný, nic se nenačítá. Nastavení: firebase/MERENI.md.
   Nevolá se z localhostu a z prohlížečů s nastaveným „Do Not Track“. */
/* Dny, kdy byl člověk na webu, si pamatuje jen jeho prohlížeč (aprendo-dny-v1). Ukazují se ve Statistikách a nikam se neposílají. */
(function () {
  try {
    var d = new Date(), t = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(function (x) { return String(x).padStart(2, "0"); }).join("-");
    var dny = JSON.parse(localStorage.getItem("aprendo-dny-v1")) || [];
    if (dny.indexOf(t) < 0) { dny.push(t); localStorage.setItem("aprendo-dny-v1", JSON.stringify(dny.slice(-120))); }
  } catch (e) { /* bez úložiště se dny nepočítají */ }
})();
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

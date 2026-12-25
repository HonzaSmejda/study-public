/* Ulice za oknem a kapky na skle. Používá úvod i dotazník. Venku je jen Ulice.jed(): autobus na chvíli zrychlí. */
const Ulice = (() => {
  const klid = matchMedia("(prefers-reduced-motion: reduce)").matches || "stoji" in document.querySelector(".ulice").dataset;   // data-stoji: autobus stojí (dotazník)
  const nahoda = (a, b) => a + Math.random() * (b - a);

  /* Ulice: čtyři pruhy v různé vzdálenosti (domy a tři vrstvy světel). Každý se nakreslí jen jednou, ve čtvrtinovém
     rozlišení (zvětšením se sám rozostří), a pak ho prohlížeč posouvá mimo hlavní vlákno, takže jízda nebrzdí stránku.
     Konec pruhu navazuje na začátek. Při přejezdu na jinou zastávku autobus na chvíli zrychlí. */
  const ulice = document.querySelector(".ulice");
  const BARVY = ["255,154,60", "255,196,110", "255,64,52", "72,220,160", "120,190,255", "255,236,205"];
  const VYBER = [0, 0, 1, 2, 2, 3, 4, 5];                 // oranžových a červených světel je ve městě nejvíc
  const ZMENSENI = 4;
  const naDilky = x => Math.ceil(x / ZMENSENI) * ZMENSENI;   // celé body, ať na konci pruhu není vidět šev
  let jizdy = [];

  function pruhUlice(delka, rychlost, kresba) {           // rychlost v px za vteřinu
    const W = innerWidth, H = innerHeight, c = document.createElement("canvas"), k = c.getContext("2d");
    const sirka = naDilky(delka + W);
    c.width = sirka / ZMENSENI; c.height = Math.ceil(H / ZMENSENI); c.style.width = sirka + "px";
    k.scale(1 / ZMENSENI, 1 / ZMENSENI);
    kresba(k, H);
    ulice.append(c);
    if (!klid) jizdy.push(c.animate({ transform: ["translate3d(0,0,0)", `translate3d(${-delka}px,0,0)`] }, { duration: delka / rychlost * 1000, iterations: Infinity }));
  }
  function svetla(pocet, od, po, rychlost) {              // od, po = vzdálenost, 0 daleko, 1 blízko
    const delka = naDilky(innerWidth + 300);
    pruhUlice(delka, rychlost, (k, H) => {
      k.globalCompositeOperation = "lighter";
      for (let i = 0; i < Math.round(pocet * (1 + delka / 700)); i++) {
        const z = nahoda(od, po), r = 10 + z * z * 74, y = H * (.5 + (Math.random() - .5) * (.35 + z * .75));
        const b = BARVY[VYBER[Math.random() * VYBER.length | 0]], a = nahoda(.45, .95) * (1 - z * .4), misto = nahoda(0, delka);
        for (const x of [misto - delka, misto, misto + delka]) {
          const g = k.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, `rgba(${b},${a * .92})`); g.addColorStop(.8, `rgba(${b},${a})`); g.addColorStop(1, `rgba(${b},0)`);
          k.fillStyle = g; k.fillRect(x - r, y - r, r * 2, r * 2);
          if (y < H * .62 && z < .5) { k.fillStyle = `rgba(${b},${a * .16})`; k.fillRect(x - r * .5, H * .6, r, H * .3); }   // odraz na mokré silnici
        }
      }
    });
  }
  function priprav() {
    ulice.replaceChildren(); jizdy = [];
    const domy = []; let delka = 0;                       // tmavé bloky s rozsvícenými okny
    while (delka < innerWidth + 200) {
      const s = nahoda(78, 180), v = nahoda(.16, .4), okna = [];
      for (let a = 14; a < s - 18; a += 25) for (let b = 16; b < v * innerHeight - 18; b += 28)
        if (Math.random() < .34) okna.push([a, b, `rgba(${Math.random() < .8 ? "255,206,130" : "170,214,255"},${nahoda(.3, .8)})`]);
      domy.push([delka, s, v, okna]); delka += s + nahoda(0, 30);
    }
    delka = naDilky(delka);
    pruhUlice(delka, 5, (k, H) => {
      for (const [zacatek, s, v, okna] of domy) for (const x of [zacatek, zacatek + delka]) {
        k.fillStyle = "#0b1114"; k.fillRect(x, H * (.57 - v), s, H * v);
        for (const [a, b, barva] of okna) { k.fillStyle = barva; k.fillRect(x + a, H * (.57 - v) + b, 12, 15); }
      }
    });
    svetla(9, 0, .4, 9); svetla(5, .4, .7, 16); svetla(4, .7, 1, 26);
    kapky();
  }
  let rozjezd = 0;
  function jed() {                                        // zrychlí na sedminásobek a zase zvolní
    cancelAnimationFrame(rozjezd);
    const zacatek = performance.now(), nyni = jizdy[0] ? jizdy[0].playbackRate : 1;
    (function krok() {
      const t = Math.min(1, (performance.now() - zacatek) / 2200);
      const rychlost = t < .3 ? nyni + (7 - nyni) * (1 - (1 - t / .3) ** 2) : 1 + 6 * (1 - (t - .3) / .7) ** 2;
      for (const j of jizdy) j.playbackRate = rychlost;
      if (t < 1) rozjezd = requestAnimationFrame(krok);
    })();
  }

  /* kapky na skle */
  function kapky() {
    const c = document.querySelector(".kapky"), k = c.getContext("2d"), m = Math.min(2, devicePixelRatio);
    c.width = innerWidth * m; c.height = innerHeight * m; k.scale(m, m);
    const n = innerWidth * innerHeight / 3600;
    for (let i = 0; i < n; i++) {
      const r = Math.random() ** 3 * 5 + .7, x = nahoda(0, innerWidth), y = nahoda(0, innerHeight);
      const g = k.createLinearGradient(x, y - r, x, y + r * 1.3);
      g.addColorStop(0, "rgba(5,10,12,.55)"); g.addColorStop(.6, "rgba(150,180,190,.12)"); g.addColorStop(1, "rgba(255,240,215,.6)");
      k.fillStyle = g; k.beginPath(); k.ellipse(x, y, r, r * nahoda(1, 1.35), 0, 0, 7); k.fill();
      if (r > 1.8) { k.fillStyle = "rgba(255,255,255,.75)"; k.beginPath(); k.arc(x - r * .3, y - r * .4, r * .17, 0, 7); k.fill(); }
      if (r > 4.6) {
        const d = nahoda(30, 120), s = k.createLinearGradient(x, y - d, x, y);
        s.addColorStop(0, "rgba(200,220,230,0)"); s.addColorStop(1, "rgba(200,220,230,.16)");
        k.fillStyle = s; k.fillRect(x - r * .5, y - d, r, d);
      }
    }
  }

  priprav();
  let sirka = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== sirka) { sirka = innerWidth; priprav(); } });   // schování lišty v mobilu mění jen výšku
  return { jed: () => { if (!klid) jed(); } };
})();

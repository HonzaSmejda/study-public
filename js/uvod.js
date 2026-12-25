/* Úvodní stránka: ulice za oknem, zastávky (předměty), tlačítko Pokračovat a psaní do páry. */
{
  const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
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

  /* Předměty = zastávky. Nabídka se skládá sama z karet: data-p je předmět, <em> jeho název. */
  const linka = document.querySelector(".linka"), pruh = linka.firstElementChild, smer = document.getElementById("smer");
  const karty = [...document.querySelectorAll(".zastavky li")], predmety = new Map([["", "Vše"]]);
  for (const li of karty) predmety.set(li.dataset.p, li.querySelector("em").textContent);
  for (const [id, nazev] of predmety) {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.f = b.dataset.p = id; b.textContent = nazev; pruh.append(b);
  }
  linka.hidden = false;
  const hodina = new Date().getHours();
  const uvitani = hodina >= 22 || hodina < 4 ? "Poslední spoj, nastup si" : hodina < 9 ? "Ranní spoj, nastup si" : "Kam to dneska bude?";
  function zastav(id) {
    if (!predmety.has(id)) id = "";
    for (const b of pruh.children) {
      const tady = b.dataset.f === id;
      b.setAttribute("aria-pressed", tady);
      if (tady) pruh.scrollLeft = b.offsetLeft - (pruh.clientWidth - b.offsetWidth) / 2;
    }
    for (const li of karty) li.hidden = !!id && li.dataset.p !== id;
    smer.textContent = id ? "Zastávka " + predmety.get(id) : uvitani;
  }
  pruh.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || b.getAttribute("aria-pressed") === "true") return;
    zastav(b.dataset.f);
    history.replaceState(null, "", b.dataset.f ? "#" + b.dataset.f : location.pathname + location.search);
    scrollTo({ top: 0, behavior: klid ? "auto" : "smooth" });
    if (!klid) jed();
  });
  zastav(location.hash.slice(1));
  addEventListener("hashchange", () => zastav(location.hash.slice(1)));

  /* Pokračovat: naposledy otevřená aplikace, jen v tomhle prohlížeči */
  const KLIC = "aprendo-naposledy", pokracovat = document.getElementById("pokracovat");
  function ukazPosledni() {
    let adresa = null; try { adresa = localStorage.getItem(KLIC); } catch (e) { /* nic */ }
    const li = adresa && karty.find(x => x.querySelector("a").getAttribute("href") === adresa);
    pokracovat.hidden = !li; if (!li) return;
    pokracovat.href = adresa; pokracovat.dataset.p = li.dataset.p;
    pokracovat.querySelector("b").textContent = li.querySelector("strong").textContent;
  }
  document.querySelector(".zastavky").addEventListener("click", e => {
    const a = e.target.closest("a");
    if (a) try { localStorage.setItem(KLIC, a.getAttribute("href")); } catch (e) { /* nic */ }
  });
  ukazPosledni();
  addEventListener("pageshow", ukazPosledni);   // návrat tlačítkem Zpět

  /* pára */
  const pc = document.getElementById("para"), p = pc.getContext("2d");
  let pm;
  function zamlz(text) {
    const s = pc.getBoundingClientRect(); pm = Math.min(2, devicePixelRatio);
    pc.width = s.width * pm; pc.height = s.height * pm; p.scale(pm, pm);
    p.fillStyle = "rgba(196,212,218,.5)"; p.fillRect(0, 0, s.width, s.height);
    for (let i = 0; i < s.width * 3; i++) { p.fillStyle = `rgba(255,255,255,${nahoda(.02, .16)})`; p.beginPath(); p.arc(nahoda(0, s.width), nahoda(0, s.height), nahoda(.4, 1.6), 0, 7); p.fill(); }
    if (!text) return;
    const v = Math.min(62, s.width / 8.2);
    p.save(); p.globalCompositeOperation = "destination-out"; p.translate(s.width / 2, s.height * .47); p.rotate(-.045);
    p.fillStyle = p.strokeStyle = "#000"; p.font = `700 ${v}px Kalam`; p.textAlign = "center"; p.lineWidth = v / 26; p.lineJoin = "round";
    p.fillText("Elen je frajerka", 0, 0); p.strokeText("Elen je frajerka", 0, 0);
    const sir = p.measureText("Elen je frajerka").width;
    for (const [x, d] of [[-.46, 46], [-.17, 30], [.13, 58], [.37, 36]]) {   // stékající kapky
      p.fillRect(sir * x, 0, 2.4, d); p.beginPath(); p.arc(sir * x + 1.2, d, 3, 0, 7); p.fill();
    }
    p.restore();
  }
  let posl = null;
  const misto = e => { const s = pc.getBoundingClientRect(); return [e.clientX - s.left, e.clientY - s.top]; };
  pc.addEventListener("pointerdown", e => { pc.setPointerCapture(e.pointerId); posl = misto(e); tah(posl, [posl[0] + .1, posl[1]]); });
  pc.addEventListener("pointermove", e => { if (posl) { const n = misto(e); tah(posl, n); posl = n; } });
  for (const x of ["pointerup", "pointercancel"]) pc.addEventListener(x, () => { posl = null; });
  function tah(a, b) { p.save(); p.globalCompositeOperation = "destination-out"; p.lineCap = "round"; p.lineWidth = 15; p.beginPath(); p.moveTo(...a); p.lineTo(...b); p.stroke(); p.restore(); }
  document.getElementById("zamlzit").addEventListener("click", () => zamlz(false));

  priprav(); zamlz(true);
  document.fonts.load("700 40px Kalam").then(() => zamlz(true));
  let sirka = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== sirka) { sirka = innerWidth; priprav(); zamlz(true); } });   // schování lišty v mobilu mění jen výšku
}

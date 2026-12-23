/* Úvodní stránka: ulice za oknem, zastávky (předměty), tlačítko Pokračovat a psaní do páry. */
{
  const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nahoda = (a, b) => a + Math.random() * (b - a);

  /* Ulice: rozostřená světla ve třech vzdálenostech. Autobus jede jen při načtení a při přejezdu
     na jinou zastávku, jinak stojí a nic se nepřekresluje (šetří baterku). */
  const ulice = document.querySelector(".ulice"), u = ulice.getContext("2d");
  const BARVY = ["255,154,60", "255,154,60", "255,196,110", "255,64,52", "255,64,52", "72,220,160", "120,190,255", "255,236,205"];
  let W, H, svetla = [], domy = [], delka = 0, posun = 0, rychlost = 0, cil = 0, bezi = 0;
  function priprav() {
    W = ulice.width = Math.ceil(innerWidth / 3); H = ulice.height = Math.ceil(innerHeight / 3);
    svetla = Array.from({ length: Math.round(34 + W / 10) }, () => {
      const z = Math.random();                          // 0 daleko, 1 blízko
      return { x: nahoda(-40, W + 40), y: H * (.5 + (Math.random() - .5) * (.35 + z * .75)), r: 3 + z * z * 24, z, b: BARVY[Math.random() * BARVY.length | 0], a: nahoda(.45, .95) * (1 - z * .4) };
    });
    // domy v pozadí: tmavé bloky s rozsvícenými okny
    domy = []; let x = -20;
    while (x < W + 60) {
      const s = nahoda(26, 60), v = nahoda(.16, .4) * H, okna = [];
      for (let a = 4; a < s - 5; a += 8) for (let b = 5; b < v - 6; b += 9) if (Math.random() < .34) okna.push([a, b, Math.random() < .8 ? "255,206,130" : "170,214,255", nahoda(.35, .9)]);
      domy.push({ x, s, v, okna }); x += s + nahoda(0, 10);
    }
    delka = x + 20;
    kresli(); kapky();
  }
  function kresli() {
    const g = u.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#142228"); g.addColorStop(.5, "#2c4248"); g.addColorStop(.56, "#141c1e"); g.addColorStop(1, "#0a0d0f");
    u.globalCompositeOperation = "source-over"; u.fillStyle = g; u.fillRect(0, 0, W, H);
    for (const d of domy) {
      const x = ((d.x - posun + 60) % delka + delka) % delka - 60, y = H * .57 - d.v;
      u.fillStyle = "#0b1114"; u.fillRect(x, y, d.s, d.v);
      for (const [a, b, c, j] of d.okna) { u.fillStyle = `rgba(${c},${j})`; u.fillRect(x + a, y + b, 4, 5); }
    }
    u.globalCompositeOperation = "lighter";
    for (const s of svetla) {
      const d = Math.abs(rychlost) * (.3 + s.z) * 5;     // při jízdě se světla protáhnou
      u.fillStyle = `rgba(${s.b},${s.a / (1 + d / 60)})`;
      u.beginPath(); u.ellipse(s.x, s.y, s.r + d, s.r, 0, 0, 7); u.fill();
      if (s.y < H * .62 && s.z < .5) {                   // odraz na mokré silnici
        u.fillStyle = `rgba(${s.b},${s.a * .16})`; u.fillRect(s.x - s.r * .5 - d, H * .6, s.r + d * 2, H * .3);
      }
    }
  }
  function krok(cas) {
    if (cas > cil) rychlost *= .955; else rychlost += (7 - rychlost) * .05;
    posun += rychlost * .22;
    for (const s of svetla) {
      s.x -= rychlost * (.25 + s.z * 1.3);
      if (s.x < -90) { s.x = W + nahoda(40, 90); s.y = H * (.5 + (Math.random() - .5) * (.35 + s.z * .75)); }
    }
    kresli();
    if (cas > cil && rychlost < .04) { rychlost = 0; bezi = 0; kresli(); return; }
    bezi = requestAnimationFrame(krok);
  }
  function jed(ms) { if (klid) return; cil = performance.now() + ms; if (!bezi) bezi = requestAnimationFrame(krok); }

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
    jed(700);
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
  jed(1400);
}

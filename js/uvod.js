/* Úvodní stránka: zastávky (předměty), tlačítko Pokračovat a menu. Ulice za oknem je v js/ulice.js. */
{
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
    Ulice.jed();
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

  /* menu: panel zprava, ikona v liště */
  const tlacitko = document.getElementById("menu-otevri"), menu = document.getElementById("menu"), clona = document.getElementById("clona"), zavri = document.getElementById("menu-zavri");
  const prepni = ano => {
    tlacitko.setAttribute("aria-expanded", ano);
    menu.setAttribute("aria-hidden", !ano); menu.inert = !ano;
    menu.classList.toggle("otevrene", ano);
    document.documentElement.style.overflow = ano ? "hidden" : "";
    if (ano) { clona.hidden = false; requestAnimationFrame(() => clona.classList.add("otevrene")); zavri.focus(); }
    else { clona.classList.remove("otevrene"); setTimeout(() => { if (!menu.classList.contains("otevrene")) clona.hidden = true; }, 260); }
  };
  tlacitko.addEventListener("click", () => prepni(true));
  zavri.addEventListener("click", () => { prepni(false); tlacitko.focus(); });
  clona.addEventListener("click", () => prepni(false));
  menu.querySelector(".zasuvka-odkazy").addEventListener("click", e => { if (e.target.closest("a")) prepni(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("otevrene")) { prepni(false); tlacitko.focus(); } });

  /* kdo dotazník vyplnil, tomu se výzva už neukazuje (odkaz v menu zůstává) */
  try { if (localStorage.getItem("aprendo-dotaznik")) document.getElementById("vyzva").hidden = true; } catch (e) { /* nic */ }
}

/* Společné funkce pro kontrolu, sestavení i přehrávač: čísla po česku, bezpečné počítání vzorců, zápis textu.
   Čistý JavaScript bez závislostí, běží na serveru i v prohlížeči. */

export const TVARY_GRAFU = {
  "klesajici-krivka": ["M30 14C33 52 46 72 98 78", "klesající křivka"],
  "rostouci-krivka": ["M22 82C60 80 82 62 92 16", "čím dál strmější křivka"],
  "nasycena-krivka": ["M20 86C28 40 48 28 100 24", "křivka, která se vyrovnává"],
  "parabola": ["M26 18C40 104 76 104 90 18", "parabola otevřená nahoru"],
  "rostouci-primka": ["M20 86L94 20", "rostoucí přímka"],
  "klesajici-primka": ["M26 20L94 80", "klesající přímka"],
  "vodorovna": ["M26 46H98", "vodorovná čára"],
  "svisla": ["M60 14V78", "svislá čára"]
};

/* ---------- čísla ---------- */
export const zaokr = (x, mist = 3) => x === 0 ? 0 : +(x * (1 + 1e-12)).toPrecision(mist);
export function cislo(x, mist = 3) {
  const z = zaokr(x, mist);
  if (z !== 0 && (Math.abs(z) < 1e-4 || Math.abs(z) >= 1e9)) {   // 3,2 · 10^(8)
    const e = Math.floor(Math.log10(Math.abs(z)));
    return cislo(z / 10 ** e, mist) + " · 10^(" + (e < 0 ? "−" + -e : e) + ")";
  }
  const s = String(Math.abs(z)).split(".");
  if (s[0].length > 4) s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  return (z < 0 ? "−" : "") + s.join(",");
}
export const jePresne = (x, mist = 3) => Math.abs(x - zaokr(x, mist)) <= 1e-9 * Math.abs(x);

/* ---------- vzorce: jen čísla, proměnné, + - * / ^ ( ) a vyjmenované funkce. Žádný eval. ---------- */
const FUNKCE = {
  sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10,
  sin: x => Math.sin(x * Math.PI / 180), cos: x => Math.cos(x * Math.PI / 180), tan: x => Math.tan(x * Math.PI / 180)   // stupně
};
export function spocitej(vzorec, hodnoty) {
  const t = String(vzorec).match(/\s*(\d+(?:\.\d+)?(?:e[+-]?\d+)?|[A-Za-z][A-Za-z0-9]*|[-+*/^()])\s*/gy) || [];
  if (t.join("") !== String(vzorec)) throw new Error("vzorec „" + vzorec + "“ obsahuje nepovolené znaky (desetinná čísla s tečkou, násobení vždy *)");
  const z = t.map(x => x.trim()); let i = 0;
  const soucet = () => { let v = soucin(); while (z[i] === "+" || z[i] === "-") v = z[i++] === "+" ? v + soucin() : v - soucin(); return v; };
  const soucin = () => { let v = znamenko(); while (z[i] === "*" || z[i] === "/") v = z[i++] === "*" ? v * znamenko() : v / znamenko(); return v; };
  const znamenko = () => z[i] === "-" ? (i++, -znamenko()) : mocnina();
  const mocnina = () => { const v = clen(); return z[i] === "^" ? (i++, v ** znamenko()) : v; };
  const zavorka = () => { if (z[i++] !== "(") throw new Error("čekám ( ve vzorci „" + vzorec + "“"); const v = soucet(); if (z[i++] !== ")") throw new Error("chybí ) ve vzorci „" + vzorec + "“"); return v; };
  const clen = () => {
    const x = z[i];
    if (x === "(") return zavorka();
    i++;
    if (/^\d/.test(x || "")) return +x;
    if (x === "pi") return Math.PI;
    if (Object.hasOwn(FUNKCE, x) && z[i] === "(") return FUNKCE[x](zavorka());
    if (Object.hasOwn(hodnoty, x)) return hodnoty[x];
    throw new Error("ve vzorci „" + vzorec + "“ je neznámé „" + x + "“");
  };
  const v = soucet();
  if (i !== z.length) throw new Error("vzorec „" + vzorec + "“ má na konci něco navíc");
  return v;
}

/* Jedno zadání výpočtu pro konkrétní sadu čísel. Správný výsledek i omyly počítá program, nikdy agent. */
export function vypocet(u, sada) {
  const h = {}; u.promenne.forEach((p, i) => { h[p] = sada[i]; });
  for (const m of u.mezivysledky) h[m.jmeno] = spocitej(m.vzorec, h);
  const v = spocitej(u.vysledek, h), ukaz = x => cislo(x) + (u.jednotka ? "\u00a0" + u.jednotka : "");
  const daleko = (a, b) => Math.abs(a - b) > 0.04 * Math.max(Math.abs(a), Math.abs(b));
  const hodnoty = [v], spatne = [];
  for (const o of u.omyly) {
    const x = spocitej(o.vzorec, h);
    if (spatne.length < 3 && Number.isFinite(x) && hodnoty.every(y => daleko(x, y))) { hodnoty.push(x); spatne.push({ text: ukaz(x), omyl: o.omyl }); }
  }
  /* „= {x}“ se samo změní na „≐ {x}“, když je číslo zaokrouhlené */
  const dosad = s => String(s).replace(/(= )?(?<![_^])\{([A-Za-z][A-Za-z0-9]*)\}/g, (cele, rovno = "", jm) => {
    const x = jm === "vysledek" ? v : h[jm];
    if (x === undefined) throw new Error("text odkazuje na neznámé {" + jm + "}");
    const vstup = u.promenne.includes(jm), mist = vstup ? 8 : 4, m = jm === "vysledek" ? 3 : mist;
    return (rovno && !jePresne(x, m) ? "≐ " : rovno) + (x < 0 && !rovno ? "(" + cislo(x, m) + ")" : cislo(x, m));
  });
  return { otazka: dosad(u.otazka), dano: u.dano.map(dosad), spravne: ukaz(v), spatne, vysvetleni: dosad(u.postup), hodnota: v };
}

/* ---------- zápis textu: _(index) ^(mocnina) zlomek(čitatel|jmenovatel) **tučně** ---------- */
function konecZavorky(s, od) { let h = 1; for (let i = od; i < s.length; i++) { if (s[i] === "(") h++; if (s[i] === ")" && --h === 0) return i; } return -1; }
export function prevedText(s, f) {
  let ven = "", i = 0, holy = "";
  const vypust = () => { ven += f.text(holy); holy = ""; };
  while (i < s.length) {
    const z = s.startsWith("zlomek(", i) ? 7 : (s[i] === "_" || s[i] === "^") && s[i + 1] === "(" ? 2 : 0;
    if (!z) {
      if (s.startsWith("**", i)) { const k = s.indexOf("**", i + 2); if (k < 0) throw new Error("neuzavřené ** v textu „" + s + "“"); vypust(); ven += f.tucne(prevedText(s.slice(i + 2, k), f)); i = k + 2; continue; }
      holy += s[i++]; continue;
    }
    const k = konecZavorky(s, i + z); if (k < 0) throw new Error("neuzavřená závorka v zápisu „" + s + "“");
    const uvnitr = s.slice(i + z, k); vypust();
    if (z === 7) {
      let h = 0, d = -1; for (let j = 0; j < uvnitr.length; j++) { if (uvnitr[j] === "(") h++; if (uvnitr[j] === ")") h--; if (uvnitr[j] === "|" && !h) { d = j; break; } }
      if (d < 0) throw new Error("zlomek bez | v textu „" + s + "“");
      ven += f.zlomek(prevedText(uvnitr.slice(0, d), f), prevedText(uvnitr.slice(d + 1), f));
    } else ven += s[i] === "_" ? f.dole(prevedText(uvnitr, f)) : f.nahore(prevedText(uvnitr, f));
    i = k + 1;
  }
  vypust(); return ven;
}
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const naHtml = s => prevedText(String(s), { text: esc, tucne: x => "<b>" + x + "</b>", dole: x => "<sub>" + x + "</sub>", nahore: x => "<sup>" + x + "</sup>", zlomek: (a, b) => '<span class="zl"><span>' + a + "</span><span>" + b + "</span></span>" });
export const naHoly = s => prevedText(String(s), { text: x => x, tucne: x => x, dole: x => x, nahore: x => x, zlomek: (a, b) => a + "/" + b });

/* ---------- porovnávání textů ---------- */
export const norm = s => String(s).normalize("NFC").toLowerCase().replace(/[„“”"'’‚‘]/g, "").replace(/[–—−]/g, "-").replace(/\s+/g, " ").trim();
export const slova = s => norm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/* texty, které se zapsaly jinak, ale znamenají totéž: „1719“ = „r. 1719“, „v Paříži.“ = „v Paříži“ */
export const klic = s => norm(s).replace(/[.!?…]+$/, "").replace(/[()]/g, "").trim();

export function zamichej(p, nahoda = Math.random) { p = p.slice(); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(nahoda() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; }
/* opakovatelná náhoda pro testy a pro slepou kontrolu */
export function semeno(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }

/* Otázky dotazníku. Jediné místo, kde se mění.
   Texty možností musí přesně sedět s formulářem Google, takže po každé změně spusť
   node dotaznik/nastroje/vyrob-skript.mjs a formulář založ znovu (postup je v dotaznik/NAVOD.md).
   vic = jde vybrat víc možností, jine = přidá se „Jiné“, sama = možnost, která ruší ostatní, michat = náhodné pořadí. */
export const OTAZKY = [
  { id: "aplikace", text: "Co jsi na Aprendu použil/a?", vic: true,
    moznosti: ["Asie naslepo", "Slovíčka", "Literatura", "Jazyky světa", "Python", "Teplo a plyny", "Reakce a rovnováha"] },
  { id: "kolikrat", text: "Kolikrát jsi ho použil/a?",
    moznosti: ["Jednou", "2–3krát", "Víckrát"] },
  { id: "kdy", text: "Kdy ses z něj učil/a?", vic: true,
    moznosti: ["Pár dní před písemkou", "Večer předtím", "Těsně před ní", "Jen ze zvědavosti"] },
  { id: "co", text: "Co jsi tam dělal/a?", vic: true, michat: true, jine: true,
    moznosti: ["Kvíz", "Test nanečisto", "Kartičky a slovíčka", "Mapa", "Přehled látky"], naKonec: ["Jen jsem to prošel/prošla"] },
  { id: "jak", text: "Jak ses na tu písemku učil/a?", jine: true,
    moznosti: ["Jen z Aprenda", "Z Aprenda i odjinud", "Hlavně odjinud", "Neučil/a jsem se"] },
  { id: "sedlo", text: "Co ti sedlo?", vic: true, michat: true, jine: true, sama: "Nic",
    moznosti: ["Klikání místo čtení", "Přesně naše látka", "Vysvětlení chyb", "Rychlost", "Vzhled"] },
  { id: "nesedlo", text: "Co ti nesedlo?", vic: true, michat: true, jine: true, sama: "Nic",
    moznosti: ["Chyběla látka", "Moc lehké", "Moc těžké", "Chyby v obsahu", "Nevyznal/a jsem se v tom", "Sekalo se to"] },
  { id: "jinak", text: "Když tam tvoje látka není, čím se učíš?", vic: true, michat: true, jine: true, sama: "Ničím",
    moznosti: ["Sešit", "Cizí výpisky", "ChatGPT nebo Gemini", "Quizlet", "Videa"] }
];

/* Level 2: píše se a všechno jde přeskočit. */
export const TEZSI = [
  { id: "naposledy", text: "Kdy jsi Aprendo otevřel/a naposledy, co jsi potřeboval/a a povedlo se to?" },
  { id: "zmena", text: "Kdybys na Aprendu mohl/a změnit jednu věc, co by to bylo?" },
  { id: "zmizi", text: "Kdyby Aprendo zítra zmizelo, co bys dělal/a místo něj?" },
  { id: "chybelo", text: "Jaká látka ti tam naposledy chyběla a jak ses ji naučil/a?" }
];
/* Poslední obrazovka Levelu 2 */
export const ZAVER = [
  { id: "dodat", text: "Chceš něco dodat?" },
  { id: "instagram", text: "Můžu se ti ozvat? Nech mi Instagram.", kratke: true }
];

/* Všechny možnosti otázky v základním pořadí (bez „Jiné“) */
export const vsechny = o => [...o.moznosti, ...(o.naKonec || []), ...(o.sama ? [o.sama] : [])];

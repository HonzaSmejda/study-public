/* Vyrobeno programem vyrob-skript.mjs, ručně neupravovat. Návod: dotaznik/NAVOD.md */
var KLIKACI = [
 {
  "id": "kod",
  "text": "Kód (spojuje oba formuláře)",
  "typ": "kratke"
 },
 {
  "id": "aplikace",
  "text": "Co jsi na Aprendu použil/a?",
  "typ": "vic",
  "jine": false,
  "moznosti": [
   "Asie naslepo",
   "Slovíčka",
   "Literatura",
   "Jazyky světa",
   "Python",
   "Teplo a plyny",
   "Reakce a rovnováha"
  ]
 },
 {
  "id": "kolikrat",
  "text": "Kolikrát jsi ho použil/a?",
  "typ": "jedna",
  "jine": false,
  "moznosti": [
   "Jednou",
   "2–3krát",
   "Víckrát"
  ]
 },
 {
  "id": "kdy",
  "text": "Kdy většinou?",
  "typ": "jedna",
  "jine": false,
  "moznosti": [
   "Pár dní před písemkou",
   "Večer předtím",
   "Těsně před ní",
   "Jen ze zvědavosti"
  ]
 },
 {
  "id": "co",
  "text": "Co jsi tam dělal/a nejvíc?",
  "typ": "jedna",
  "jine": true,
  "moznosti": [
   "Kvíz",
   "Test nanečisto",
   "Kartičky a slovíčka",
   "Mapa",
   "Přehled látky",
   "Jen jsem to prošel/prošla"
  ]
 },
 {
  "id": "jak",
  "text": "Jak ses na tu písemku učil/a?",
  "typ": "jedna",
  "jine": true,
  "moznosti": [
   "Jen z Aprenda",
   "Z Aprenda i odjinud",
   "Hlavně odjinud",
   "Neučil/a jsem se"
  ]
 },
 {
  "id": "sedlo",
  "text": "Co ti sedlo?",
  "typ": "vic",
  "jine": true,
  "moznosti": [
   "Klikání místo čtení",
   "Přesně naše látka",
   "Vysvětlení chyb",
   "Rychlost",
   "Vzhled",
   "Nic"
  ]
 },
 {
  "id": "nesedlo",
  "text": "Co ti nesedlo?",
  "typ": "vic",
  "jine": true,
  "moznosti": [
   "Chyběla látka",
   "Moc lehké",
   "Moc těžké",
   "Chyby v obsahu",
   "Nevyznal/a jsem se v tom",
   "Sekalo se to",
   "Nic"
  ]
 },
 {
  "id": "jinak",
  "text": "Když tam tvoje látka není, čím se učíš?",
  "typ": "vic",
  "jine": true,
  "moznosti": [
   "Sešit",
   "Cizí výpisky",
   "ChatGPT nebo Gemini",
   "Quizlet",
   "Videa",
   "Ničím"
  ]
 }
];
var TEZSI = [
 {
  "id": "kod",
  "text": "Kód (spojuje oba formuláře)",
  "typ": "kratke"
 },
 {
  "id": "naposledy",
  "text": "Kdy jsi Aprendo otevřel/a naposledy, co jsi potřeboval/a a povedlo se to?",
  "typ": "dlouhe"
 },
 {
  "id": "zmena",
  "text": "Kdybys na Aprendu mohl/a změnit jednu věc, co by to bylo?",
  "typ": "dlouhe"
 },
 {
  "id": "zmizi",
  "text": "Kdyby Aprendo zítra zmizelo, co bys dělal/a místo něj?",
  "typ": "dlouhe"
 },
 {
  "id": "chybelo",
  "text": "Jaká látka ti tam naposledy chyběla a jak ses ji naučil/a?",
  "typ": "dlouhe"
 },
 {
  "id": "dodat",
  "text": "Chceš něco dodat?",
  "typ": "dlouhe"
 },
 {
  "id": "instagram",
  "text": "Můžu se ti ozvat? Nech mi Instagram.",
  "typ": "kratke"
 }
];

function zalozFormulare() {
  var a = zaloz("Aprendo dotazník: 8 otázek", KLIKACI), b = zaloz("Aprendo dotazník: těžší otázky", TEZSI);
  Logger.log("Výsledky 1: " + a.uprava + "\nVýsledky 2: " + b.uprava);
  Logger.log("TOHLE POŠLI CLAUDOVI:\n" + JSON.stringify({ klikaci: { adresa: a.adresa, pole: a.pole }, tezsi: { adresa: b.adresa, pole: b.pole } }));
}

function zaloz(nazev, otazky) {
  var f = FormApp.create(nazev), pole = {};
  f.setCollectEmail(false).setAllowResponseEdits(false);
  try { f.setLimitOneResponsePerUser(false); } catch (e) {}
  try { f.setRequireLogin(false); } catch (e) {}          // jen školní a firemní účty
  try { f.setPublished(true); } catch (e) {}              // novější formuláře vznikají nezveřejněné
  otazky.forEach(function (o) {
    var p, vzor;
    if (o.typ === "vic" || o.typ === "jedna") {
      p = o.typ === "vic" ? f.addCheckboxItem() : f.addMultipleChoiceItem();
      p.setTitle(o.text).setChoiceValues(o.moznosti);
      if (o.jine) p.showOtherOption(true);
      vzor = o.typ === "vic" ? [o.moznosti[0]] : o.moznosti[0];
    } else {
      p = o.typ === "dlouhe" ? f.addParagraphTextItem() : f.addTextItem();
      p.setTitle(o.text); vzor = "x";
    }
    p.setRequired(false);
    var odkaz = f.createResponse().withItemResponse(p.createResponse(vzor)).toPrefilledUrl();
    pole[o.id] = odkaz.match(/entry\.\d+/)[0];            // číslo pole, pod kterým ho web posílá
  });
  return { adresa: f.getPublishedUrl().replace(/viewform.*$/, "formResponse"), uprava: f.getEditUrl(), pole: pole };
}

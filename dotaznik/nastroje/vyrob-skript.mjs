/* Z otázek v js/dotaznik-otazky.js vyrobí dotaznik/nastroje/formulare.gs, skript, který v Google Forms založí oba formuláře.
   Spuštění z kořene repa: node dotaznik/nastroje/vyrob-skript.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const zdroj = readFileSync(new URL("../../js/dotaznik-otazky.js", import.meta.url), "utf8");
const { OTAZKY, TEZSI, ZAVER, vsechny } = await import("data:text/javascript;charset=utf-8," + encodeURIComponent(zdroj));
const kod = { id: "kod", text: "Kód (spojuje oba formuláře)", typ: "kratke" };
const klikaci = [kod, ...OTAZKY.map(o => ({ id: o.id, text: o.text, typ: o.vic ? "vic" : "jedna", jine: !!o.jine, moznosti: vsechny(o) }))];
const tezsi = [kod, ...[...TEZSI, ...ZAVER].map(o => ({ id: o.id, text: o.text, typ: o.kratke ? "kratke" : "dlouhe" }))];

writeFileSync(new URL("formulare.gs", import.meta.url), `/* Vyrobeno programem vyrob-skript.mjs, ručně neupravovat. Návod: dotaznik/NAVOD.md */
var KLIKACI = ${JSON.stringify(klikaci, null, 1)};
var TEZSI = ${JSON.stringify(tezsi, null, 1)};

function zalozFormulare() {
  var a = zaloz("Aprendo dotazník: 8 otázek", KLIKACI), b = zaloz("Aprendo dotazník: těžší otázky", TEZSI);
  Logger.log("Výsledky 1: " + a.uprava + "\\nVýsledky 2: " + b.uprava);
  Logger.log("TOHLE POŠLI CLAUDOVI:\\n" + JSON.stringify({ klikaci: { adresa: a.adresa, pole: a.pole }, tezsi: { adresa: b.adresa, pole: b.pole } }));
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
    pole[o.id] = odkaz.match(/entry\\.\\d+/)[0];            // číslo pole, pod kterým ho web posílá
  });
  return { adresa: f.getPublishedUrl().replace(/viewform.*$/, "formResponse"), uprava: f.getEditUrl(), pole: pole };
}
`);
console.log("Hotovo: dotaznik/nastroje/formulare.gs");

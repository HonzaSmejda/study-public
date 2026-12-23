/* Třídy: založení, připojení kódem, hledání, správa a týdenní body.
   Data ve Firestore (pravidla: firebase/firestore.rules):
     tridy/{id}               { nazev, znak, spravce, clenove: [uid], kod, cil, hledani }  čtou jen členové
     tridy/{id}/clenove/{uid} { prezdivka, postavicka, kod, tyden, body, minulyTyden, minule }
     tridy/{id}/zadosti/{uid} { prezdivka, postavicka }  čeká na správce
     kody/{KOD}               { trida, nazev, znak }     kdo zná kód, může se připojit
     katalog/{id}             { nazev, znak, pocet, hledej }  jen třídy se zapnutým hledáním */
import { firebase, nactiProfil, ulozProfil, tyden, minulyTyden } from "./ucet.js";

/* Nový znak = obrázek v img/znaky/, řádek tady a název ve firebase/firestore.rules. */
export const ZNAKY = {
  raketa: "Raketa", blesk: "Blesk", koruna: "Koruna", hora: "Hora",
  kniha: "Kniha", planeta: "Planeta", ohen: "Oheň", diamant: "Diamant"
};
export const VYCHOZI_CIL = 200;
export const NEJVIC_LIDI = 60;

export class ChybaTridy extends Error {}   // zpráva je rovnou pro uživatele

async function spojeni() {
  const { F, auth, db } = await firebase();
  if (!auth.currentUser) throw new ChybaTridy("Nejdřív se přihlas.");
  return {
    F, db, ja: auth.currentUser.uid,
    trida: id => F.doc(db, "tridy", id),
    clen: (id, uid) => F.doc(db, "tridy", id, "clenove", uid),
    zadost: (id, uid) => F.doc(db, "tridy", id, "zadosti", uid),
    kod: k => F.doc(db, "kody", k),
    katalog: id => F.doc(db, "katalog", id)
  };
}

/* bez I, O, 0 a 1, ať se kód dá diktovat */
function novyKod() {
  const znaky = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), b => znaky[b % 32]).join("");
}
export const upravKod = t => t.toUpperCase().replace(/[^A-Z0-9]/g, "");

const bezHacku = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const slova = t => bezHacku(t).split(/[^a-z0-9]+/).filter(Boolean);
/* Firestore neumí hledat uvnitř textu, proto se ukládají začátky slov: "Sekunda" = s, se, sek… */
function zacatky(nazev) {
  const v = new Set();
  for (const s of slova(nazev)) for (let i = 1; i <= s.length; i++) v.add(s.slice(0, i));
  return [...v];
}
const zaznamKatalogu = t => ({ nazev: t.nazev, znak: t.znak, pocet: t.clenove.length, hledej: zacatky(t.nazev) });
const novyClen = p => ({ prezdivka: p.prezdivka, postavicka: p.postavicka, tyden: tyden(), body: 0, minulyTyden: "", minule: 0 });

/* body člena v daném týdnu; kdo tenhle týden ještě nehrál, má v záznamu starší týden */
export function bodyZa(clen, t) {
  return clen.tyden === t ? clen.body : clen.minulyTyden === t ? clen.minule : 0;
}

/* ---------- čtení ---------- */
export async function mojeTridy() {
  const { F, db, ja } = await spojeni();
  const v = await F.getDocs(F.query(F.collection(db, "tridy"), F.where("clenove", "array-contains", ja)));
  return v.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.nazev.localeCompare(b.nazev, "cs"));
}

/* Třída i s lidmi a, u správce, s žádostmi. null = neexistuje nebo v ní nejsem. */
export async function nactiTridu(id) {
  const s = await spojeni(), { F } = s;
  let t;
  try { t = await F.getDoc(s.trida(id)); }
  catch (e) { if (e.code === "permission-denied") return null; throw e; }
  const data = t.data(), spravuji = data.spravce === s.ja;
  const [clenove, zadosti] = await Promise.all([
    F.getDocs(F.collection(s.db, "tridy", id, "clenove")),
    spravuji ? F.getDocs(F.collection(s.db, "tridy", id, "zadosti")) : { docs: [] }
  ]);
  const lide = d => ({ uid: d.id, ...d.data() });
  return { id, ...data, ja: s.ja, spravuji, lide: clenove.docs.map(lide), zadosti: zadosti.docs.map(lide) };
}

export async function hledej(text) {
  const { F, db } = await spojeni(), hledana = slova(text);
  if (!hledana.length) return [];
  hledana.sort((a, b) => b.length - a.length);
  const v = await F.getDocs(F.query(F.collection(db, "katalog"), F.where("hledej", "array-contains", hledana[0]), F.limit(20)));
  return v.docs.map(d => ({ id: d.id, ...d.data() })).filter(t => hledana.every(h => t.hledej.includes(h)));
}

export async function podleKodu(kod) {
  const s = await spojeni();
  kod = upravKod(kod);
  if (kod.length !== 6) throw new ChybaTridy("Kód má 6 znaků.");
  const k = await s.F.getDoc(s.kod(kod));
  if (!k.exists()) throw new ChybaTridy("Tenhle kód neplatí. Řekni si o nový.");
  return { kod, ...k.data() };
}

/* ---------- vstup do třídy ---------- */
export async function zaloz(nazev, znak) {
  const s = await spojeni(), { F } = s, profil = await nactiProfil();
  const id = F.doc(F.collection(s.db, "tridy")).id, kod = novyKod();
  const d = F.writeBatch(s.db);
  d.set(s.trida(id), { nazev, znak, spravce: s.ja, clenove: [s.ja], kod, cil: VYCHOZI_CIL, hledani: false });
  d.set(s.kod(kod), { trida: id, nazev, znak });
  d.set(s.clen(id, s.ja), novyClen(profil));
  await d.commit();
  return id;
}

export async function pripojKodem(kod) {
  const s = await spojeni(), { F } = s, k = await podleKodu(kod);
  if ((await mojeTridy()).some(t => t.id === k.trida)) return k.trida;
  const d = F.writeBatch(s.db);
  d.set(s.clen(k.trida, s.ja), { ...novyClen(await nactiProfil()), kod: k.kod });
  d.update(s.trida(k.trida), { clenove: F.arrayUnion(s.ja) });
  try { await d.commit(); }
  catch (e) {
    if (e.code === "permission-denied") throw new ChybaTridy("Do třídy se teď nejde připojit. Buď je plná, nebo se právě změnil kód.");
    throw e;
  }
  await zapomenZadost(k.trida);
  await opravPocet(k.trida);
  return k.trida;
}

/* počet v katalogu je jen orientační, kvůli němu nesmí nic selhat */
async function opravPocet(id) {
  try {
    const s = await spojeni(), t = (await s.F.getDoc(s.trida(id))).data();
    if (t.hledani) await s.F.updateDoc(s.katalog(id), { pocet: t.clenove.length });
  } catch (e) { console.warn(e); }
}

export async function pozadej(trida) {
  const s = await spojeni(), profil = await nactiProfil();
  const zadosti = (profil.zadosti || []).filter(z => z.id !== trida.id);
  if (zadosti.length >= 10) throw new ChybaTridy("Máš moc čekajících žádostí. Nějakou nejdřív zruš.");
  await s.F.setDoc(s.zadost(trida.id, s.ja), { prezdivka: profil.prezdivka, postavicka: profil.postavicka });
  await ulozProfil({ ...profil, zadosti: [...zadosti, { id: trida.id, nazev: trida.nazev }] });
}

/* Žádosti, které ještě čekají. Vyřízené (přijaté i odmítnuté) z profilu uklidí. */
export async function mojeZadosti() {
  const s = await spojeni(), profil = await nactiProfil(), vsechny = (profil && profil.zadosti) || [];
  if (!vsechny.length) return [];
  const ceka = await Promise.all(vsechny.map(z => s.F.getDoc(s.zadost(z.id, s.ja)).then(d => d.exists())));
  const zbyva = vsechny.filter((_, i) => ceka[i]);
  if (zbyva.length !== vsechny.length) await ulozProfil({ ...profil, zadosti: zbyva });
  return zbyva;
}

export async function zrusZadost(id) {
  const s = await spojeni();
  await s.F.deleteDoc(s.zadost(id, s.ja));
  await zapomenZadost(id, true);
}
async function zapomenZadost(id, smazana) {
  const s = await spojeni(), profil = await nactiProfil();
  if (!(profil.zadosti || []).some(z => z.id === id)) return;
  if (!smazana) await s.F.deleteDoc(s.zadost(id, s.ja));
  await ulozProfil({ ...profil, zadosti: profil.zadosti.filter(z => z.id !== id) });
}

/* ---------- správce ---------- */
export async function prijmi(t, kdo) {
  if (t.clenove.length >= NEJVIC_LIDI) throw new ChybaTridy("Třída je plná, vejde se do ní " + NEJVIC_LIDI + " lidí.");
  const s = await spojeni(), { F } = s;
  /* mezitím se mohl připojit kódem, pak stačí žádost smazat */
  if ((await F.getDoc(s.trida(t.id))).data().clenove.includes(kdo.uid)) return odmitni(t, kdo);
  const d = F.writeBatch(s.db);
  d.update(s.trida(t.id), { clenove: F.arrayUnion(kdo.uid) });
  d.set(s.clen(t.id, kdo.uid), novyClen(kdo));
  d.delete(s.zadost(t.id, kdo.uid));
  await d.commit();
  await opravPocet(t.id);
}
export async function odmitni(t, kdo) {
  const s = await spojeni();
  await s.F.deleteDoc(s.zadost(t.id, kdo.uid));
}

/* zmena = { nazev, znak, cil, hledani }, stačí jen něco z toho */
export async function uprav(t, zmena) {
  const s = await spojeni(), { F } = s;
  await F.runTransaction(s.db, async tr => {
    const stara = (await tr.get(s.trida(t.id))).data(), nova = { ...stara, ...zmena };
    tr.update(s.trida(t.id), zmena);
    if (nova.nazev !== stara.nazev || nova.znak !== stara.znak) tr.set(s.kod(nova.kod), { trida: t.id, nazev: nova.nazev, znak: nova.znak });
    if (nova.hledani) tr.set(s.katalog(t.id), zaznamKatalogu(nova));
    else if (stara.hledani) tr.delete(s.katalog(t.id));
  });
}

export async function zmenKod(t, odeber) {
  const s = await spojeni(), { F } = s, kod = novyKod();
  await F.runTransaction(s.db, async tr => {
    const stara = (await tr.get(s.trida(t.id))).data();
    tr.update(s.trida(t.id), odeber ? { kod, clenove: stara.clenove.filter(u => u !== odeber) } : { kod });
    tr.delete(s.kod(stara.kod));
    tr.set(s.kod(kod), { trida: t.id, nazev: stara.nazev, znak: stara.znak });
    if (odeber) tr.delete(s.clen(t.id, odeber));
  });
  if (odeber) await opravPocet(t.id);
}
/* Kdo byl odebrán, zná starý kód, proto se zároveň vymění. */
export const odeber = (t, uid) => zmenKod(t, uid);

export async function predej(t, uid) {
  const s = await spojeni();
  await s.F.updateDoc(s.trida(t.id), { spravce: uid });
}

/* ---------- odchod ---------- */
export async function opust(id) {
  const s = await spojeni(), { F } = s;
  await F.runTransaction(s.db, async tr => {
    const t = (await tr.get(s.trida(id))).data(), clenove = t.clenove.filter(u => u !== s.ja);
    if (t.spravce === s.ja) throw new ChybaTridy("Nejdřív předej správu někomu jinému, nebo třídu smaž.");
    tr.update(s.trida(id), { clenove });
    tr.delete(s.clen(id, s.ja));
    if (t.hledani) tr.update(s.katalog(id), { pocet: clenove.length });
  });
}

export async function smazTridu(id) {
  const s = await spojeni(), { F } = s, t = (await F.getDoc(s.trida(id))).data();
  const [zadosti, clenove] = await Promise.all(["zadosti", "clenove"].map(c => F.getDocs(F.collection(s.db, "tridy", id, c))));
  await Promise.all([...zadosti.docs, ...clenove.docs].map(d => F.deleteDoc(d.ref)));
  const d = F.writeBatch(s.db);
  if (t.hledani) d.delete(s.katalog(id));
  d.delete(s.kod(t.kod));
  d.delete(s.trida(id));
  await d.commit();
}

/* Před smazáním účtu: správu dostane ten, kdo je ve třídě nejdéle. Prázdná třída se smaže. */
export async function opustVsechny() {
  const s = await spojeni();
  for (const t of await mojeTridy()) {
    const dalsi = t.clenove.find(u => u !== s.ja);
    if (!dalsi) { await smazTridu(t.id); continue; }
    if (t.spravce === s.ja) await predej(t, dalsi);
    await opust(t.id);
  }
  const profil = await nactiProfil();
  for (const z of (profil && profil.zadosti) || []) await s.F.deleteDoc(s.zadost(z.id, s.ja));
}

/* ---------- přezdívka, postavička a body ve všech mých třídách ---------- */
export async function prejmenujVeTridach({ prezdivka, postavicka }) {
  const s = await spojeni();
  await Promise.all((await mojeTridy()).map(t => s.F.updateDoc(s.clen(t.id, s.ja), { prezdivka, postavicka })));
}

export async function prictiBody(n) {
  const tridy = await mojeTridy();
  if (!tridy.length) return;
  const s = await spojeni(), t = tyden();
  await s.F.runTransaction(s.db, async tr => {
    const stare = await Promise.all(tridy.map(x => tr.get(s.clen(x.id, s.ja))));
    stare.forEach(d => {
      const c = d.data();
      if (c) tr.update(d.ref, c.tyden === t ? { body: c.body + n }
        : { tyden: t, body: n, minulyTyden: minulyTyden(), minule: bodyZa(c, minulyTyden()) });
    });
  });
}

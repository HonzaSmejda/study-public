/* Účet, profil a přenášení postupu mezi zařízeními.
   Aplikace si dál ukládají postup do localStorage a o účtu nic nevědí. Tenhle skript jejich
   klíče u přihlášeného člověka porovnává s kopií ve Firestore (postup/{uid}).
   Kdo přihlášený není, tomu se z Firebase nic nestahuje. */
import { CONFIG } from "./firebase-config.js";

const KLIC_UCTU = "aprendo-ucet-v1";   // { uid, zaklad: { klíč: text při poslední synchronizaci }, postavicka, odhlasen }

/* Nová postavička = obrázek v img/postavicky/, řádek tady a název ve firebase/firestore.rules. */
export const POSTAVICKY = {
  kaktus: "Kaktus", toust: "Toust", duch: "Duch", brambora: "Brambora",
  chobotnice: "Chobotnice", ponozka: "Ponožka", avokado: "Avokádo", tucnak: "Tučňák"
};

/* Nová aplikace s postupem = nová položka tady a nový klíč ve firebase/firestore.rules.
   Funkce spojí postup ze dvou zařízení, když se změnil na obou (m = tady, c = v cloudu). */
const KLICE = {
  "aprendo-literatura-v1": (m, c) => {
    const a = { ...c.a };
    for (const [id, st] of Object.entries(m.a || {})) {
      const jiny = a[id];
      if (!jiny) { a[id] = st; continue; }
      const kroky = { ...jiny.kroky };
      for (const [k, s] of Object.entries(st.kroky || {})) kroky[k] = kroky[k] == null ? s : Math.max(kroky[k], s);
      a[id] = { ...jiny, ...st, kroky, umim: !!(st.umim || jiny.umim) };
    }
    return { ...c, ...m, a, chyby: spojChyby(m.chyby, c.chyby) };
  },
  "aprendo-jazyky-sveta-v1": (m, c) => {
    const n = [m.nejlepsi, c.nejlepsi].filter(x => x != null);
    return { ...c, ...m, chyby: spojChyby(m.chyby, c.chyby), nejlepsi: n.length ? Math.max(...n) : null };
  },
  "aventura2-v4": (m, c) => ({ ...c, ...m, views: { ...c.views, ...m.views } }),
  "aprendo-ivt-python-v1": spojUlohy,
  "aprendo-fyzika-teplo-v1": spojUlohy,
  "aprendo-chemie-reakce-v1": spojUlohy,
  /* dny, kdy byl člověk na webu: ["2026-12-28", ...] */
  "aprendo-dny-v1": (m, c) => [...new Set([...(c || []), ...(m || [])])].sort().slice(-120)
};

/* Dny v kuse jsou volitelné: dokud se pravidla ve Firebase neaktualizují, DB je odmítne.
   Pak se synchronizace opakuje bez nich a postup v aplikacích se ukládá dál. */
let bezDnu = false;
const vsechny = () => Object.keys(KLICE).filter(k => !(bezDnu && k === "aprendo-dny-v1"));

/* { umim: { id: 1 }, chyby: [id], nejlepsi } */
function spojUlohy(m, c) {
  const umim = { ...c.umim, ...m.umim }, n = [m.nejlepsi, c.nejlepsi].filter(x => x != null);
  return { ...c, ...m, umim, nejlepsi: n.length ? Math.max(...n) : null,
    chyby: [...new Set([...(m.chyby || []), ...(c.chyby || [])])].filter(id => !umim[id]) };
}

function spojChyby(m = [], c = []) {
  const klic = o => [o.velke, o.q, [].concat(o.spravne).join(","), o.uryvek && o.uryvek.text].join("|");
  const mame = new Set(m.map(klic));
  return m.concat(c.filter(o => !mame.has(klic(o))));
}

function spoj(klic, mistni, cloud) {
  try { return JSON.stringify(KLICE[klic](JSON.parse(mistni), JSON.parse(cloud))); }
  catch (e) { return cloud; }
}

const cti = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const pis = (k, v) => localStorage.setItem(k, v);
const smaz = k => { try { localStorage.removeItem(k); } catch (e) { /* nic */ } };

/* ---------- týden a body do třídy ---------- */
/* Týden se jmenuje podle svého pondělí, např. "2026-12-21". */
const datum = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, "0")).join("-");
function pondeli(posun) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + posun); return datum(d); }
export const tyden = () => pondeli(0);
export const minulyTyden = () => pondeli(-7);

const KLIC_BODU = "aprendo-body-v1";   // { den, tyden, hotove: [otisk otázky], cekaji: počet neodeslaných bodů }
function ctiBody() {
  let b = null;
  try { b = JSON.parse(cti(KLIC_BODU)); } catch (e) { /* nic */ }
  const den = datum(new Date()), t = tyden();
  if (!b || b.den !== den) b = { den, tyden: t, hotove: [], cekaji: b && b.tyden === t ? b.cekaji : 0 };
  return b;
}
function otisk(text) { let h = 5381; for (let i = 0; i < text.length; i++) h = (h * 33 ^ text.charCodeAt(i)) >>> 0; return h.toString(36); }
/* Bod za správnou odpověď, za stejnou otázku jen jednou denně. */
function zapisBod(otazka) {
  if (!TRIDY) return;
  const b = ctiBody(), o = otisk(otazka);
  if (b.hotove.includes(o)) return;
  b.hotove.push(o); b.cekaji++;
  try { pis(KLIC_BODU, JSON.stringify(b)); } catch (e) { /* plné úložiště */ }
}
async function odesliBody() {
  if (!TRIDY) return;
  const n = ctiBody().cekaji;
  if (!n) return;
  const { auth } = await firebase(), u = ctiUcet();
  if (!u || !auth.currentUser || auth.currentUser.uid !== u.uid) return;
  await (await import("./tridy.js")).prictiBody(n);
  const b = ctiBody();
  b.cekaji = Math.max(0, b.cekaji - n);
  pis(KLIC_BODU, JSON.stringify(b));
}
/* dvě otevřená okna nesmí poslat stejné body dvakrát */
export function posliBody() {
  const prace = () => (fronta = fronta.then(odesliBody, odesliBody));
  return navigator.locks ? navigator.locks.request("aprendo-body", prace) : prace();
}

function ctiUcet() { try { return JSON.parse(cti(KLIC_UCTU)); } catch (e) { return null; } }
function upravUcet(zmena) { pis(KLIC_UCTU, JSON.stringify({ ...ctiUcet(), ...zmena })); }

/* Účty se spolužákům otevřou přepsáním OTEVRENO na true. Do té doby je zapne jen ten, kdo otevře
   libovolnou stránku s ?ucty=ano (zapamatuje se v prohlížeči), vypne ?ucty=ne. Slouží k zkoušení na ostrém webu. */
const OTEVRENO = true;
const ZKOUSKA = (() => {
  try {
    const q = new URLSearchParams(location.search).get("ucty");
    if (q === "ano") localStorage.setItem("aprendo-ucty-zkouska", "1");
    if (q === "ne") localStorage.removeItem("aprendo-ucty-zkouska");
    return localStorage.getItem("aprendo-ucty-zkouska") === "1";
  } catch (e) { return false; }
})();
export const zapnuto = CONFIG !== null && (OTEVRENO || ZKOUSKA);
/* Třídy jsou zatím vypnuté: účet je jen kvůli postupu na víc zařízeních. Kód tříd (js/tridy.js) zůstává. */
export const TRIDY = false;
export const prihlasen = () => { const u = ctiUcet(); return !!(u && !u.odhlasen); };
export const postavicka = () => { const u = ctiUcet(); return u && POSTAVICKY[u.postavicka] ? u.postavicka : null; };

/* ---------- Firebase (stahuje se, až když je potřeba) ---------- */
let pripojeni = null;
export function firebase(sOknem = false) {
  return pripojeni || (pripojeni = (async () => {
    const [A, U, F] = await Promise.all([
      import("../lib/firebase/firebase-app.js"),
      import("../lib/firebase/firebase-auth.js"),
      import("../lib/firebase/firebase-firestore-lite.js")
    ]);
    const app = A.initializeApp(CONFIG);
    const auth = U.initializeAuth(app, {
      persistence: [U.indexedDBLocalPersistence, U.browserLocalPersistence],
      ...(sOknem ? { popupRedirectResolver: U.browserPopupRedirectResolver } : {})
    });
    const db = F.getFirestore(app);
    if (CONFIG.emulator) {   // jen pro testy na vlastním počítači
      U.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
      F.connectFirestoreEmulator(db, "127.0.0.1", 8080);
    }
    auth.languageCode = "cs";
    await auth.authStateReady();
    return { U, F, auth, db };
  })().catch(e => { pripojeni = null; throw e; }));
}

/* ---------- synchronizace ---------- */
/* cela = true: při otevření stránky, smí přepsat i postup v prohlížeči. Vrací, jestli ho přepsala.
   cela = false: během učení jen posílá nahoru. Co se mezitím změnilo jinde, nechá na příští otevření,
   protože rozběhnutá aplikace má postup v paměti a stejně by ho přepsala zpátky. */
let fronta = Promise.resolve();
export function synchronizuj(cela) {
  const dalsi = fronta.then(() => jednaSynchronizace(cela));
  fronta = dalsi.catch(() => {});
  return dalsi;
}

async function jednaSynchronizace(cela) {
  try { return await synchronizace(cela); }
  catch (e) {
    if (bezDnu || !e || e.code !== "permission-denied") throw e;
    bezDnu = true;
    return synchronizace(cela);
  }
}

async function synchronizace(cela) {
  const { F, auth, db } = await firebase();
  const ucet = ctiUcet(), uzivatel = auth.currentUser;
  if (!ucet) return false;
  if (!uzivatel || uzivatel.uid !== ucet.uid) { upravUcet({ odhlasen: true }); return false; }
  const odkaz = F.doc(db, "postup", uzivatel.uid);
  const klice = vsechny(), mistni = {};
  for (const k of klice) mistni[k] = cti(k);

  const zaklad = await F.runTransaction(db, async t => {
    const snimek = await t.get(odkaz);
    const cloud = snimek.exists() ? snimek.data().data : {};
    const novy = { ...cloud }, z = { ...ucet.zaklad };
    let zapsat = false;
    for (const k of klice) {
      const m = mistni[k], c = cloud[k] ?? null, b = ucet.zaklad[k] ?? null;
      let v;
      if (m === c || m === null || m === b) v = c;      // tady se nic nezměnilo
      else if (c === null || c === b) v = m;            // změna jen tady
      else if (cela) v = spoj(k, m, c);                 // změna na obou místech
      else continue;
      if (v !== m && !cela) continue;
      if (v !== c) { novy[k] = v; zapsat = true; }
      if (v !== null) z[k] = v;
    }
    if (zapsat) t.set(odkaz, { data: novy });
    return z;
  });

  if (!ctiUcet()) return false;   // mezitím se odhlásil v jiném okně
  let prepsano = false;
  if (cela) for (const k of klice) {
    if (zaklad[k] == null || zaklad[k] === mistni[k]) continue;
    if (cti(k) === mistni[k]) { pis(k, zaklad[k]); if (k !== KLIC_DNY) prepsano = true; }
    else zaklad[k] = ucet.zaklad[k];   // aplikace mezitím uložila něco nového, spojí se to příště
  }
  upravUcet({ zaklad, odhlasen: undefined });
  return prepsano;
}

/* Profil { prezdivka, postavicka, vek }. Kdo ho nemá, nedokončil registraci a nic se mu neukládá. */
export async function nactiProfil() {
  const { F, auth, db } = await firebase();
  const profil = await F.getDoc(F.doc(db, "profily", auth.currentUser.uid));
  return profil.exists() ? profil.data() : null;
}

export async function ulozProfil(profil) {
  const { F, auth, db } = await firebase();
  await F.setDoc(F.doc(db, "profily", auth.currentUser.uid), profil);
  if (ctiUcet()) upravUcet({ postavicka: profil.postavicka });
}

/* Po přihlášení: postup z tohohle prohlížeče se spojí s postupem v účtu.
   Zbyl-li tu postup někoho jiného (vypršelo mu přihlášení), do cizího účtu nepatří. */
export async function pripoj(uid, profil) {
  let ucet = ctiUcet();
  if (ucet && ucet.uid !== uid) { uklidPostup(); ucet = null; }
  pis(KLIC_UCTU, JSON.stringify({ zaklad: {}, ...ucet, uid, postavicka: profil.postavicka, odhlasen: undefined }));
  await synchronizuj(true);
}

/* Tohle všechno patří jen tomu, kdo je v prohlížeči přihlášený, a při odhlášení nebo při cizím účtu se uklidí:
   postup v aplikacích, body, ukazatel „Kde jsem skončil“ (js/domu.js) a dny pro Statistiky (js/mereni.js). */
const KLIC_POSLEDNI = "aprendo-naposledy", KLIC_DNY = "aprendo-dny-v1";
/* odpovědi u vytvořených sad (sada/prehravac.js) */
function uklidSady() { try { Object.keys(localStorage).filter(k => k.startsWith("aprendo-sada-")).forEach(smaz); } catch (e) { /* bez úložiště */ } }
function uklidPostup() { [...Object.keys(KLICE), KLIC_BODU, KLIC_POSLEDNI, KLIC_DNY].forEach(smaz); uklidSady(); }

/* Odhlášení uklidí postup z prohlížeče, aby ho na společném počítači nedostal někdo další. */
export async function odhlas() {
  const { U, auth } = await firebase();
  smaz(KLIC_UCTU);
  uklidPostup();
  await U.signOut(auth);
}

/* Procvičování vytvořená z fotek leží na serveru tvorby, ne ve Firebase. Když je nejde smazat, účet se nesmaže,
   ať po něm na serveru nic nezbude. 404 a 405: server bez mazání všeho (starší verze) nebo nic nemá. */
async function smazTvorby() {
  if (!(await import("./tvorba-config.js")).SERVER) return;
  try { await (await import("./tvorba.js")).server("/tvorby", { method: "DELETE" }); }
  catch (e) { if (e.stav !== 404 && e.stav !== 405) throw e; }
}

export async function smazUcet() {
  const { U, F, auth, db } = await firebase();
  const uid = auth.currentUser.uid;
  await smazTvorby();
  if (TRIDY) await (await import("./tridy.js")).opustVsechny();
  await F.deleteDoc(F.doc(db, "postup", uid));
  await F.deleteDoc(F.doc(db, "profily", uid));
  await U.deleteUser(auth.currentUser);
  smaz(KLIC_UCTU);
  smaz(KLIC_BODU);
  uklidSady();
}

/* ---------- v aplikacích: <script type="module" src="../../js/ucet.js" data-aplikace> ---------- */
if (zapnuto && prihlasen() && document.querySelector("script[data-aplikace]")) {
  const zmeneno = () => {
    const u = ctiUcet();
    return !!u && !u.odhlasen && vsechny().some(k => cti(k) !== (u.zaklad[k] ?? null));
  };
  window.addEventListener("aprendo-bod", e => { if (prihlasen()) zapisBod(e.detail); });
  const posli = () => {
    if (!prihlasen()) return;
    if (zmeneno()) synchronizuj(false).catch(() => {});
    if (TRIDY && ctiBody().cekaji) posliBody().catch(() => {});
  };
  const spust = () => {
    setInterval(posli, 10000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") posli(); });
  };
  synchronizuj(true).then(prepsano => { if (prepsano) location.reload(); else spust(); }, spust);   // bez internetu se učí dál a pošle se to později
}

/* Zkoušky pravidel databáze (firebase/firestore.rules) na místním emulátoru. Spuštění: npm ci && npm test (chce Javu 21). */
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { readFileSync } from "node:fs";
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection } from "firebase/firestore";

const env = await initializeTestEnvironment({ projectId: "demo-aprendo", firestore: { rules: readFileSync(new URL("../../firebase/firestore.rules", import.meta.url), "utf8"), host: "127.0.0.1", port: 8080 } });
const A = env.authenticatedContext("A").firestore(), B = env.authenticatedContext("B").firestore(), C = env.authenticatedContext("C").firestore(), nikdo = env.unauthenticatedContext().firestore();
let spatne = 0;
async function over(popis, co) { try { await co(); console.log("ok        " + popis); } catch (e) { spatne++; console.log("PROPADLO  " + popis + " (" + e.message.slice(0, 120) + ")"); } }
const profil = { prezdivka: "Ada", postavicka: "kaktus", vek: "15" }, postup = { data: { "aprendo-dny-v1": "[]" } };

await over("A si založí profil a postup", async () => { await assertSucceeds(setDoc(doc(A, "profily/A"), profil)); await assertSucceeds(setDoc(doc(A, "postup/A"), postup)); });
await over("A čte svoje", async () => { await assertSucceeds(getDoc(doc(A, "profily/A"))); await assertSucceeds(getDoc(doc(A, "postup/A"))); });
for (const [kdo, db] of [["nepřihlášený", nikdo], ["uživatel B", B]]) for (const cesta of ["profily/A", "postup/A"]) {
  await over(kdo + " nečte " + cesta, () => assertFails(getDoc(doc(db, cesta))));
  await over(kdo + " nepřepíše " + cesta, () => assertFails(setDoc(doc(db, cesta), cesta[1] === "r" ? profil : postup)));
  await over(kdo + " nezmění " + cesta, () => assertFails(updateDoc(doc(db, cesta), cesta[1] === "r" ? { prezdivka: "Bob" } : { data: {} })));
  await over(kdo + " nesmaže " + cesta, () => assertFails(deleteDoc(doc(db, cesta))));
}
for (const k of ["profily", "postup", "tridy", "kody", "katalog"]) await over("nikdo nevypíše " + k, async () => { await assertFails(getDocs(collection(A, k))); await assertFails(getDocs(collection(nikdo, k))); });
await over("zavřené kolekce a neznámé cesty nejdou zapsat", async () => { for (const c of ["tridy/x", "kody/ABCDEF", "katalog/x", "jine/x", "postup/A/pod/x"]) await assertFails(setDoc(doc(A, c), { a: 1 })); });
await over("cizí pole v profilu (role, kredity)", async () => { await assertFails(updateDoc(doc(A, "profily/A"), { role: "admin" })); await assertFails(updateDoc(doc(A, "profily/A"), { kredity: 100 })); });
await over("špatné typy a hodnoty v profilu", async () => { for (const x of [{ prezdivka: 1 }, { prezdivka: "a".repeat(21) }, { postavicka: "x" }, { vek: "5" }]) await assertFails(updateDoc(doc(A, "profily/A"), x)); });
await over("postup: neznámý klíč, jiný typ, moc dlouhý text, pole navíc", async () => { for (const x of [{ data: { x: "1" } }, { data: { "aprendo-dny-v1": 1 } }, { data: { "aprendo-dny-v1": "a".repeat(300001) } }, { data: {}, navic: 1 }]) await assertFails(setDoc(doc(A, "postup/A"), x)); });
await over("bez profilu se postup neuloží", () => assertFails(setDoc(doc(C, "postup/C"), postup)));
await over("A si svoje smaže", async () => { await assertSucceeds(deleteDoc(doc(A, "postup/A"))); await assertSucceeds(deleteDoc(doc(A, "profily/A"))); });

await env.cleanup();
console.log(spatne ? spatne + " zkoušek propadlo" : "Pravidla v pořádku");
process.exit(spatne ? 1 : 0);

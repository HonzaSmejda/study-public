/* Volání serveru tvorby s přihlášením z účtu Aprenda. */
import { firebase, prihlasen } from "./ucet.js";
import { SERVER } from "./tvorba-config.js";

export const tvorbaZapnuta = () => !!SERVER && prihlasen();

export async function server(cesta, volby = {}) {
  const { auth } = await firebase();
  if (!auth.currentUser) throw Object.assign(new Error("Přihlas se znovu."), { stav: 401 });
  const u = auth.currentUser;
  /* Ověření e-mailu se do přihlášení propíše až po obnovení; bez toho by člověk čekal až hodinu. */
  if (!u.emailVerified) await u.reload().catch(() => {});
  let token = await u.getIdToken();
  if (u.emailVerified && (await u.getIdTokenResult()).claims.email_verified !== true) token = await u.getIdToken(true);
  const r = await fetch(SERVER + cesta, { ...volby, headers: { authorization: "Bearer " + token } });
  const telo = await r.json().catch(() => ({}));
  if (!r.ok) {
    const chyba = r.status === 403 && !u.emailVerified ? "Nejdřív ověř e-mail: na stránce Účet si nech poslat odkaz a klikni na něj." : telo.chyba || "Server neodpověděl.";
    throw Object.assign(new Error(chyba), { stav: r.status });
  }
  return telo;
}

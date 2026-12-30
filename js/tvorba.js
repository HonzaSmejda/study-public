/* Volání serveru tvorby s přihlášením z účtu Aprenda. */
import { firebase, prihlasen } from "./ucet.js";
import { SERVER } from "./tvorba-config.js";

export const tvorbaZapnuta = () => !!SERVER && prihlasen();

export async function server(cesta, volby = {}) {
  const { auth } = await firebase();
  if (!auth.currentUser) throw Object.assign(new Error("Přihlas se znovu."), { stav: 401 });
  const r = await fetch(SERVER + cesta, { ...volby, headers: { authorization: "Bearer " + await auth.currentUser.getIdToken() } });
  const telo = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(telo.chyba || "Server neodpověděl."), { stav: r.status });
  return telo;
}

# Když se něco stane

Postupuj shora. Nic nemaž, dokud nemáš důkazy. Když může být napadený tvůj počítač, všechno dělej z jiného, čistého zařízení.

## 1. Zastav útratu
1. Claude: platform.claude.com > API keys > klíč Aprenda vypnout (Disable). Auto-reload vypnout (Billing).
2. Cloudflare: Workers & Pages > aprendo-api > Settings > Domains & Routes > vypnout workers.dev. Tvorba se zastaví, web běží dál.
3. Firebase: na tarifu Spark peníze účtovat nemůže. Kdybys přešel na Blaze: Usage and billing > odpojit fakturační účet (shodí placené služby).

## 2. Ulož důkazy
Snímky obrazovky a export: Cloudflare logy (Workers > Logs), Claude Console usage, Firebase Authentication (seznam účtů) a Firestore Usage, GitHub Settings > Security log. Zapiš čas, kdy sis toho všiml.

## 3. Vyměň klíče a hesla
- Claude klíč: vytvořit nový, starý smazat, nový vložit jen do Cloudflare Secrets (`ANTHROPIC_API_KEY`).
- GitHub: Settings > Sessions, Applications, Developer settings > tokeny: odebrat neznámé.
- Cloudflare: My Profile > API Tokens a Sessions.
- Hesla: e-mail jako první, pak Google, GitHub, Cloudflare, Active24, Claude. Zkontroluj 2FA a přeposílání pošty.
- Klíč, který byl v gitu, se musí zneplatnit u poskytovatele. Smazání ze souboru nestačí.

## 4. Zkontroluj účty
Firebase > Authentication: neznámé účty vypnout (Disable), nemazat. Project settings > Users and permissions: jen tvoje účty. GitHub: spolupracovníci a commity v main.

## 5. Obnov
- Web: v GitHubu revert špatného commitu v main.
- Server: Cloudflare > aprendo-api > Deployments > Rollback.
- Pravidla databáze: znovu publikovat `firebase/firestore.rules`.
- Data: na tarifu Spark nejsou automatické zálohy Firestore. Postup mají lidé i ve svém prohlížeči.

## 6. Osobní údaje: do 72 hodin
Když se někdo mohl dostat k údajům lidí (e-maily, přezdívky, fotky zápisků), posuď riziko. Pokud riziko pro ně není nepravděpodobné, nahlas to Úřadu pro ochranu osobních údajů (uoou.gov.cz) do 72 hodin od zjištění. Při vysokém riziku napiš i dotčeným lidem. Zapiš si i rozhodnutí nehlásit a proč.

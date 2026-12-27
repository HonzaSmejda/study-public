# Přechod na vlastní doménu aprenduj.cz

Stav 27. 12. 2026: doména není koupená, web běží na `honzasmejda.github.io/study-public/`. Nic z toho se nepřepíná, dokud doména nefunguje.

## Pořadí
1. **Koupit doménu** a dát ji pod účet, který bude mít Honza po ruce.
2. **Banner před stěhováním** (Claude): na staré adrese upozornit „Aprendo se stěhuje, přihlas se, ať ti zůstane postup“. Postup bez účtu je jen v prohlížeči pod adresou `honzasmejda.github.io` a na novou se nepřenese.
3. **DNS** u registrátora (viz níže). Počkat, až se rozšíří (minuty až hodiny).
4. **GitHub**: Honza (nebo Claude commitem) dá do kořene `study-public` soubor `CNAME` s textem `aprenduj.cz`. V repu Settings > Pages se pole Custom domain vyplní samo. Po vydání certifikátu (do hodiny) zaškrtnout **Enforce HTTPS**. Stará adresa pak sama přesměruje na novou.
5. **Firebase**: Authentication > Settings > Authorized domains přidat `aprenduj.cz` a `www.aprenduj.cz` (`honzasmejda.github.io` nechat).
6. **Claude** v jednom commitu přepíše `og:url` a `og:image` v `index.html` a `dotaznik/index.html` na `https://aprenduj.cz/…`, zvýší `VERZE` v `sw.js` a vyzkouší přihlášení e-mailem i Googlem na nové adrese.
7. Lidem s ikonou na ploše říct, ať ikonu smažou a přidají znovu z nové adresy. Dotazník a odkazy rozeslané dřív se přesměrují samy.

## DNS záznamy (apex aprenduj.cz)
| Typ | Název | Hodnota |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | honzasmejda.github.io |

Doporučeno navíc: ověření domény na GitHubu (github.com > Settings > Pages > Add a domain), které vypíše TXT záznam `_github-pages-challenge-HonzaSmejda` s hodnotou. Chrání doménu před převzetím cizím projektem.
Staré záznamy A, AAAA, ALIAS a CNAME na @ u registrátora smazat, ať nejsou smíchané se starým hostingem.

## Adresa v přihlašovacím okně Googlu a odesílatel e-mailů (volitelné, později)
Obě mají teď tvar `aprendo-b5872.firebaseapp.com`. Nejdou změnit samotnou doménou webu:
- **E-maily** (ověření, obnova hesla): Firebase > Authentication > Templates > Customize domain (vlastní doména pro e-maily). Firebase vypíše DNS záznamy, po ověření odesílá z `noreply@aprenduj.cz`.
- **Okno Googlu:** potřebuje Firebase Hosting na subdoméně (například `prihlaseni.aprenduj.cz`), v `js/firebase-config.js` pak `authDomain` na ni a v Google Cloud > APIs & Services > Credentials u webového klienta přidat `https://prihlaseni.aprenduj.cz/__/auth/handler` do Authorized redirect URIs. Je to víc kroků, stojí to až za spuštění domény.

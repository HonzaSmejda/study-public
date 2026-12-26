# Měření návštěvnosti (GoatCounter)

Bez cookies, bez osobních údajů, zdarma pro nekomerční web. Skript je `js/mereni.js`, načítá se na každé stránce.

1. Na https://www.goatcounter.com/signup si založ účet. Vyber si kód (např. `aprendo`), vznikne `aprendo.goatcounter.com`.
2. V `js/mereni.js` doplň `KOD` tímto kódem, zvyš `VERZE` v `sw.js` a pushni.
3. Přehled (stránky, odkazy, zařízení, země) je na `https://KOD.goatcounter.com`. V nastavení lze zapnout veřejný přehled, nech ho vypnutý.

Počítají se stránky podle adresy, takže vidíš, které aplikace se otevírají. Jednotlivé lidi to nerozliší. Změní-li se, co se měří, uprav text v `zasady/index.html` (část Měření návštěvnosti).

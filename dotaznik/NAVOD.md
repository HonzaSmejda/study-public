# Dotazník: jak zapnout sběr odpovědí

Otázky jsou v `js/dotaznik-otazky.js`, stránka je `dotaznik/`. Odpovědi padají do dvou formulářů Google (8 klikacích otázek a těžší otázky), v obou je stejný náhodný kód. Dokud je v `js/dotaznik-config.js` hodnota `null`, web nic neposílá a nahoře píše „Zkušební verze“.

## Založení formulářů (asi 5 minut, na počítači)
1. Přihlas se soukromým účtem Google (školní účet může pustit jen lidi ze školy) a otevři https://script.google.com.
2. Dej **Nový projekt**, smaž, co tam je, a vlož celý obsah souboru `dotaznik/nastroje/formulare.gs`.
3. Ulož ho, nahoře vyber funkci `zalozFormulare` a dej **Spustit**.
4. Google se zeptá na oprávnění. Skript je tvůj vlastní, takže napíše, že ho neověřil: **Rozšířené** a pak **Přejít na projekt**. Oprávnění k formulářům potřebuje, aby je mohl založit.
5. Dole v protokolu se objeví řádek „TOHLE POŠLI CLAUDOVI“ a pod ním text ve složených závorkách. Ten pošli. Nic tajného v něm není.
6. Claude ho vloží do `js/dotaznik-config.js` místo `null`.

## Než se odkaz pošle lidem
- [ ] Vyplnit dotazník z telefonu otevřený z Instagramu, i s „Jiné“ a Levelem 2.
- [ ] Zkontrolovat, že v obou formulářích přibyla odpověď. Web to sám nepozná, Google mu výsledek nevrací.
- [ ] Zkušební odpovědi smazat.
- [x] Čas změřil Honza 26. 12.: 1 minuta 18 sekund. Když se otázky změní, změřit znovu a opravit text (`js/dotaznik.js`, `index.html`, `dotaznik/index.html`).

## Změna otázek
Po úpravě `js/dotaznik-otazky.js` spusť `node dotaznik/nastroje/vyrob-skript.mjs` a založ formuláře znovu. Možnost, kterou formulář nezná, Google odmítne.

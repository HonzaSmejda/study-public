# Jak zapnout účty na Aprendu

Zabere to asi 20 minut. Firebase konzole je anglicky a názvy tlačítek se občas mění, takže když něco nesedí, pošli snímek obrazovky.

**Než začneš:** Podmínky Googlu smí přijmout jen člověk, který může uzavřít smlouvu. Projekt proto založ s rodičem pod jeho účtem Google. Stejný člověk bude i správcem údajů v zásadách.

## 1. Projekt
1. Otevři https://console.firebase.google.com a klikni na **Create a project**.
2. Název: `aprendo`. Google Analytics **vypni**, sbíraly by údaje, které v zásadách nejsou.
3. Zůstaň na tarifu **Spark** (zdarma). Kartu nezadávej.

## 2. Přihlašování
1. Vlevo **Security > Authentication**, pak **Get started**.
2. Záložka **Sign-in method**: zapni **Email/Password** (druhý přepínač, Email link, nech vypnutý) a **Google**. U Googlu vyber podpůrný e-mail. Uživatelé ho uvidí v přihlašovacím okně.
3. Záložka **Settings > Authorized domains**: přidej `aprenduj.cz`, `www.aprenduj.cz` a `honzasmejda.github.io`.
4. **Settings > Password policy**: nejmíň 8 znaků, **Require**.
5. **Settings > User actions**: ochrana proti zjišťování e-mailů (Email enumeration protection) má být zapnutá.

## 3. Databáze
1. Vlevo **Databases & Storage > Firestore**, pak **Create database**. Když se ptá na edici, vyber **Standard**.
2. Umístění: **eur3 (Europe)**. Později už změnit nejde a zásady slibují Evropskou unii.
3. Režim: **Production mode**. Test mode ne, ten pustí k datům kohokoli.
4. Záložka **Rules**: smaž všechno, vlož celý obsah souboru [`firestore.rules`](firestore.rules) a dej **Publish**. Bez toho se nic neuloží.

## 4. Nastavení pro web
1. Ozubené kolo **Project settings > General > Your apps**, ikona `</>` (Web). Název `Aprendo`, Firebase Hosting nezaškrtávej.
2. Zkopíruj blok `firebaseConfig` a pošli ho Claudovi. Tyhle údaje nejsou tajné, data chrání pravidla z kroku 3.

## 5. Zbývá před spuštěním
- [ ] V `zasady/index.html` doplnit datum spuštění, jméno správce a kontaktní e-mail (první odstavec a část „Kdo za údaje odpovídá“).
- [ ] Nastavení z kroku 4 dát do `js/firebase-config.js` místo `null`. Tím se účty zapnou.
- [ ] Vyzkoušet na iPhonu, Androidu i počítači: registraci přes Google, registraci e-mailem, zapomenuté heslo, přenos postupu mezi dvěma zařízeními a smazání účtu.
- [ ] Rodiče vědí o tom, že si účet můžou založit i mladší 15 let, a souhlas rodiče se jen zaškrtává.

## Když přibude aplikace, která si pamatuje postup
Přidej její klíč z localStorage a způsob spojení do `KLICE` v `js/ucet.js` a do `firestore.rules` (a pravidla znovu publikuj) a na konec její stránky vlož `<script type="module" src="../../js/ucet.js" data-aplikace></script>`.

## Třídy (zatím vypnuté)
Vypíná je `TRIDY = false` v `js/ucet.js`. Účet teď slouží jen k přenosu postupu. Kód tříd zůstává, ale pravidla tříd jsou v databázi zavřená (29. 12.), takže do `tridy`, `kody` a `katalog` nejde nic zapsat. Při zapnutí tříd je vrať z historie gitu (commit před „Zavřít třídy“) a znovu projdi zásady ochrany údajů.

Dny v kuse (`aprendo-dny-v1`) se ukládají do účtu jako další klíč postupu. Dokud nejsou zveřejněná nová pravidla, web je při odmítnutí přeskočí a zbytek postupu se ukládá dál.

## Body do třídy (až se třídy zapnou)
Aplikace při správné odpovědi zavolá `window.dispatchEvent(new CustomEvent("aprendo-bod", { detail: "nazev-aplikace|otazka" }))`. Text otázky musí být pokaždé stejný, protože za stejnou otázku je bod jen jednou denně. Počítá se to na každém zařízení zvlášť.

Body počítá prohlížeč, takže kdo umí programovat, může si je připsat. Pohlídat by to uměl jen vlastní server. Cizí body ale nezmění nikdo.

## Správa webu
Nevhodnou třídu smažeš ve Firestore: dokument v `katalog` (zmizí z hledání), v `kody` (nejde se připojit) a v `tridy`. Účet zablokuješ v Authentication přes **Disable account**.

## Stav
Projekt `aprendo-b5872` je v `js/firebase-config.js`. Účty se otevřely pro všechny 27. 12. 2026 (`OTEVRENO = true` v `js/ucet.js`). Dřív šly zapnout jen přes `?ucty=ano`. Když se firestore.rules změní, musí se znovu publikovat ve Firebase konzoli.

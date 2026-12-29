# Navigace a barvy předmětů

Všechna procvičování mají nahoře stejnou lištu. Vlastní lištu ani vlastní odkaz domů si procvičování nevymýšlí.

- **Aprendo** (domeček vlevo): ven na všechny předměty.
- **Název procvičování** vedle: zpátky na jeho začátek (`#/`). Uvnitř je to barevné tlačítko se šipkou, na začátku jen název.

## Jak ji dát do procvičování
1. Předmět do `<html>`: `<html lang="cs" data-predmet="cestina">`
2. Styl do `<head>` před styl aplikace: `<link rel="stylesheet" href="../../css/navigace.css">`
3. Hned za `<body>`, před skripty aplikace a bez `defer`: `<script src="../../js/navigace.js" data-nazev="Literatura"></script>`
4. Procvičování musí mít úvodní obrazovku na adrese `#/` (i s prázdným hashem) a každá další obrazovka vlastní adresu (`#/test`). Jinak nefunguje tlačítko Zpět v telefonu.
5. Nedávej do obsahu odkazy „Zpět na úvod“ nahoru, od toho je lišta. Odkaz o jednu úroveň výš (autor → kapitola) je v pořádku.
6. Když by odchod zahodil odpovědi (test s výsledkem až na konci), nastav funkci, která vrátí větu, nebo prázdný text, když nic nehrozí:
   `window.aprendoRozdelano = function () { return bezi ? "Test není dokončený. Máš 4 z 12 a výsledek se neuloží." : ""; };`
   Lišta, odkazy, Zpět v telefonu i zavření stránky se pak nejdřív zeptají. U běžného procvičování se neptej.
7. Pevné prvky pod lištou počítej od 56 px.

## Barvy
Jsou jen v `css/navigace.css`, světlý i tmavý režim. Aplikace bere:
`--predmet` (výplň tlačítek), `--na-predmetu` (text na výplni), `--predmet-odkaz` (odkazy a text na pozadí), `--predmet-jemna` (jemný podklad).

| `data-predmet` | Barva |
|---|---|
| `cestina` | žlutá |
| `zemepis` | oranžová |
| `spanelstina` | fialová |
| `fyzika` | fialovo-modrá |
| `ivt` | tyrkysová |
| `chemie` | zelená |
| `dejepis` | červená |
| `anglictina` | růžová |
| `matematika` | modrá |
| `biologie` | olivová |
| `nemcina` | hnědá |
| cokoli jiného | šedá |

Prvních sedm určil Honza, zbytek je návrh. Úvodní stránka má stejné barvy v `css/appka.css` (`.zast[data-p]`).

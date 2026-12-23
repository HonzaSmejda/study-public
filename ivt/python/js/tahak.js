/* Tahák: témata ve stejném pořadí jako v procvičování. t = tabulka [zápis, co dělá], k = ukázka kódu, p = pozor na. */
var TAHAK = [
  { id: "metody", nazev: "Metody", popis: "def, parametry, return",
    k: "def cenaPaliva(km, spotreba, cena):\n    return spotreba / 100 * km * cena\n\nprint(cenaPaliva(200, 6, 40))  # 480.0",
    t: [["def nazev(a, b):", "definice metody se dvěma parametry"], ["return x", "vrátí výsledek a metodu ukončí"], ["nazev(3, 4)", "zavolání metody"], ["int(input())", "načte od uživatele celé číslo"]],
    p: ["Bez <code>return</code> metoda vrátí <code>None</code>.", "Samotná definice nic neudělá, metodu musíš zavolat.", "<code>input()</code> vrací text, na počítání ho převeď."] },
  { id: "podminky", nazev: "Podmínky a cykly", popis: "if, elif, else, for, %",
    k: "soucet = 0\nfor i in range(1, 6):\n    if i % 2 == 0:\n        soucet = soucet + i\nprint(soucet)  # 2 + 4 = 6",
    t: [["a == b", "rovná se (jedno = jen ukládá)"], ["a % 2 == 0", "a je sudé (zbytek po dělení je 0)"], ["range(5)", "0, 1, 2, 3, 4"], ["range(1, 6)", "1, 2, 3, 4, 5"], ["elif", "další podmínka, zkusí se jen když předchozí neplatí"]],
    p: ["Horní mez v <code>range</code> se nepočítá.", "Součet vynuluj před cyklem, vypiš až po něm.", "Co patří do cyklu nebo podmínky, musí být odsazené."] },
  { id: "seznamy", nazev: "Seznamy", popis: "indexy, append, sort, zip",
    k: "zaci = [\"Petr\", \"Eva\"]\nznamky = [2, 1]\nfor i in range(len(zaci)):\n    print(zaci[i], znamky[i])",
    t: [["s[0], s[-1]", "první a poslední prvek"], ["len(s)", "počet prvků"], ["s.append(x)", "přidá na konec"], ["s.insert(1, x)", "vloží na index 1"], ["s.remove(x)", "smaže hodnotu x (první výskyt)"], ["s.pop(0)", "smaže prvek na indexu 0"], ["s.sort()", "seřadí přímo seznam, nic nevrací"], ["sorted(s)", "vrátí seřazenou kopii"], ["sorted(s, reverse=True)", "sestupně"], ["zip(a, b)", "prochází dva seznamy najednou"]],
    p: ["<code>mesice</code> je celý seznam, <code>mesice[i]</code> jeden prvek.", "Jména a známky řaď dohromady: <code>sorted(zip(zaci, znamky))</code>."] },
  { id: "statistika", nazev: "Statistika", popis: "průměr, medián, modus",
    k: "import statistics\nz = [2, 5, 3, 4, 1, 2]\nprint(statistics.median(z))  # 2.5",
    t: [["sum(s), min(s), max(s)", "součet, nejmenší, největší"], ["statistics.mean(s)", "průměr: součet / počet"], ["statistics.median(s)", "prostřední hodnota po seřazení"], ["statistics.mode(s)", "nejčetnější hodnota (modus)"], ["s.count(x)", "kolikrát je x v seznamu"], ["f\"{x:.2f}\"", "zaokrouhlí na 2 desetinná místa"]],
    p: ["Nahoře nezapomeň <code>import statistics</code>.", "Sudý počet hodnot: medián je průměr dvou prostředních."] },
  { id: "soubory", nazev: "Soubory", popis: "r, w, a, read, write",
    k: "with open(\"eura.txt\", \"r\", encoding=\"utf-8\") as s:\n    eura = int(s.read().strip())\nwith open(\"obnos.txt\", \"w\", encoding=\"utf-8\") as s:\n    s.write(str(eura * 25))",
    t: [["\"r\"", "čtení, soubor musí existovat"], ["\"w\"", "zápis, původní obsah smaže"], ["\"a\"", "připíše na konec"], ["s.read()", "celý soubor jako text"], [".strip()", "odstraní mezery a konce řádků na krajích"], ["s.write(str(x))", "zapíše číslo jako text"], ["\"\\n\"", "nový řádek"]],
    p: ["<code>read()</code> vrací text, na číslo ho převede <code>int()</code> nebo <code>float()</code>.", "<code>write()</code> bere jen text.", "Kvůli háčkům a čárkám přidej <code>encoding=\"utf-8\"</code>. V úlohách ho kvůli délce řádků vynecháváme."] }
];

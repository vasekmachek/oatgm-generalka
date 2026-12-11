# Losovací úkolníček

> Seznam úkolů, který ti na jedno ťuknutí vylosuje, do čeho se pustit teď, a za každý splněný úkol tě pochválí náhodnou hláškou.

Aplikaci vymyslela třída (nápad #28), analýzu napsal Claude a schválil Václav.

## Pro koho

Pro studenty obchodní akademie, kteří mají na mobilu hromadu drobných úkolů (úkol z účetnictví, vytisknout referát, zaplatit obědy) a nemůžou se rozhodnout, čím začít.

## Co umí první verze

1. **Přidání úkolu:** Napíšeš úkol do políčka, ťukneš na „Přidat“ a úkol se objeví v seznamu.
2. **Odškrtnutí a smazání:** Zaškrtnutím označíš úkol jako hotový (přeškrtne se), křížkem ho úplně smažeš.
3. **🎲 Vylosuj mi úkol:** Velké tlačítko náhodně vybere jeden nesplněný úkol, zvýrazní ho a ukáže nahoře jako „Teď dělej tohle“. Když nic nezbývá, napíše, že máš hotovo.
4. **Náhodná pochvala:** Po odškrtnutí úkolu se na chvíli ukáže náhodná motivační hláška z připraveného seznamu, třeba „Jedeš jak dráha!“ nebo „Další z krku 💪“.
5. **Uložení v telefonu:** Úkoly zůstanou v seznamu i po zavření prohlížeče.

## Obrazovky

- Hlavička s názvem a počítadlem „Hotovo 3 z 7“
- Políčko pro nový úkol s tlačítkem Přidat
- Velké tlačítko 🎲 Vylosuj mi úkol a pod ním karta s vylosovaným úkolem
- Seznam úkolů se zaškrtávátkem a tlačítkem smazat
- Bublina s náhodnou pochvalou, která po pár sekundách zmizí

## Data

V localStorage pod jedním klíčem se ukládá pole úkolů ve formátu JSON. Každý úkol má id, text a příznak hotovo. Motivační hlášky jsou napevno v kódu, ukládat se nemusí.

## Co v první verzi nebude

- Termíny a připomínky úkolů
- Kategorie, priority a štítky
- Úprava textu existujícího úkolu
- Sdílení seznamu s ostatními nebo synchronizace mezi zařízeními
- Body, levely a jiné herní prvky

## Co ověří testy

- Přidání úkolu ho uloží do seznamu a prázdný text se nepřidá
- Odškrtnutí změní stav úkolu na hotový a smazání ho odstraní
- Losování vybírá jen z nesplněných úkolů a když žádný nezbývá, vrátí prázdný výsledek
- Náhodná pochvala je vždy jedna z připravených hlášek
- Úkoly se uloží do localStorage a po znovunačtení se správně načtou

## Nápady na později

- Animace kostky nebo kola štěstí při losování
- Body za splněné úkoly a denní série („3 dny v kuse“)
- Možnost přidat si do pochval vlastní hlášky

## Technika

Vite + TypeScript bez frameworku, testy ve Vitestu. Data jen v `localStorage`, žádný server.

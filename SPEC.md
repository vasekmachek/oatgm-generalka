# Úkolníček

> Seznam úkolů, kde si každý větší úkol rozdělíš na menší kroky a vidíš, kolik už máš hotovo.

Aplikaci vymyslela třída (nápad #24), analýzu napsal Claude a schválil Václav.

## Pro koho

Studenti obchodní akademie na mobilu, kteří si chtějí rozplánovat větší věc (seminárku, přípravu na test, projekt) na menší kroky a odškrtávat je třeba cestou ve vlaku.

## Co umí první verze

1. **Přidání úkolu:** Do políčka nahoře napíšeš název úkolu (např. „Seminárka z ekonomie“), ťukneš na Přidat a úkol se objeví v seznamu.
2. **Podúkoly:** Pod každým úkolem je malé políčko, kam přidáš jednotlivé kroky (např. „Najít zdroje“, „Napsat úvod“).
3. **Odškrtávání:** Úkoly i podúkoly se dají odškrtnout zaškrtávátkem a hotové se přeškrtnou.
4. **Ukazatel postupu:** U každého úkolu je vidět, kolik podúkolů je hotovo, např. „2/5 hotovo“.
5. **Mazání:** Úkol i podúkol smažeš tlačítkem ✕. Když smažeš úkol, zmizí i jeho podúkoly.

## Obrazovky

- Hlavička s názvem aplikace a políčkem pro nový úkol
- Seznam úkolů jako karty: název, zaškrtávátko, postup X/Y a tlačítko smazat
- Uvnitř karty seznam podúkolů a políčko pro přidání dalšího podúkolu
- Prázdný stav s textem „Zatím žádné úkoly – přidej první!“

## Data

Všechny úkoly se ukládají jako JSON do localStorage v telefonu: seznam úkolů, každý má id, název, stav hotovo a seznam podúkolů (id, název, hotovo). Uloží se po každé změně a při otevření stránky se zase načtou.

## Co v první verzi nebude

- Podúkoly v podúkolech (jen jedna úroveň)
- Přetahování a změna pořadí
- Termíny, připomínky a notifikace
- Úprava textu už vytvořeného úkolu
- Sdílení úkolů s ostatními nebo synchronizace mezi zařízeními

## Co ověří testy

- Přidání úkolu ho zařadí do seznamu a prázdný název se nepřidá
- Přidání podúkolu ho uloží ke správnému úkolu
- Odškrtnutí podúkolu změní postup (např. z 0/2 na 1/2)
- Smazání úkolu smaže i jeho podúkoly
- Data se uloží do localStorage a po načtení zůstanou stejná

## Nápady na později

- Termín odevzdání u úkolu a řazení podle toho, co hoří nejdřív
- Barevné štítky podle předmětu (ekonomika, účetnictví, angličtina…)
- Automatické odškrtnutí úkolu, když jsou hotové všechny podúkoly, a malá oslava 🎉

## Technika

Vite + TypeScript bez frameworku, testy ve Vitestu. Data jen v `localStorage`, žádný server.

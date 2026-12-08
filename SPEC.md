# Kde se učí?

> Na mobilu hned vidíš, jaká hodina právě běží v které učebně.

Aplikaci vymyslela třída (nápad #9), analýzu napsal Claude a schválil Václav.

## Pro koho

Pro studenty obchodní akademie, kteří o přestávce hledají učitele nebo spolužáka, nebo chtějí zjistit, jestli je učebna volná.

## Co umí první verze

1. **Seznam učeben s aktuální hodinou:** Každá učebna má kartičku a na ní je podle dnešního dne a času napsané, co se v ní zrovna učí, nebo že je volná.
2. **Přidání a úprava učebny:** Napíšeš název učebny (např. „U12 – IT“), můžeš ho později přejmenovat a učebnu i smazat.
3. **Rozvrh učebny:** Po kliknutí na učebnu do ní zadáš hodiny ve tvaru den, číslo hodiny a předmět (třeba „Út, 3. hodina, Účetnictví“) a můžeš je i mazat.
4. **Pevné časy zvonění:** V aplikaci je natvrdo zapsaná tabulka, kdy začíná a končí každá hodina (1.–8.), a podle ní se pozná, která hodina právě probíhá.
5. **Plánek školy:** Na hlavní obrazovce přepneš ze Seznamu na Plánek a uvidíš budovu po patrech (přízemí až 3. patro). Učebny jsou barevné dlaždice: zelená je volná, fialová znamená, že se tam učí. Kliknutím otevřeš detail učebny, kde jí nastavíš patro.

## Obrazovky

- Hlavní obrazovka: nahoře dnešní den, čas a číslo právě probíhající hodiny, pod tím kartičky učeben
- Formulář pro přidání nové učebny
- Detail učebny: seznam hodin v rozvrhu, formulář pro přidání hodiny a tlačítka pro přejmenování a smazání

## Data

V localStorage se pod jedním klíčem ukládá seznam učeben. Každá učebna má id, název a pole hodin, kde je u každé hodiny den v týdnu (1–5), číslo hodiny (1–8) a předmět. Časy zvonění jsou přímo v kódu a neukládají se.

## Co v první verzi nebude

- Automatické načtení skutečného školního rozvrhu (např. z Bakalářů)
- Přesný nákres budovy s chodbami (plánek ukazuje jen patra)
- Sdílení rozvrhu mezi telefony, protože každý má svá data jen u sebe
- Úprava časů zvonění v aplikaci
- Učitelé, třídy a suplování

## Co ověří testy

- Podle času se správně určí číslo hodiny (např. 8:50 je 2. hodina, o přestávce a po vyučování žádná)
- Učebna s hodinou v aktuální den a hodinu ukáže správný předmět, jinak napíše „volno“
- O víkendu se u všech učeben ukáže „volno“
- Přidání, přejmenování a smazání učebny se uloží do localStorage a po načtení stránky tam zůstane
- Přidání a smazání hodiny v rozvrhu učebny se správně uloží

## Nápady na později

- Vyhledávání a filtr „jen volné učebny“, když chceš najít, kde se dá o volné hodině sedět
- Export a import rozvrhu jako text nebo QR kód, aby jeden spolužák vše zadal a ostatní si to jen načetli
- Zobrazení, co bude v učebně příští hodinu, a odpočet do konce přestávky

## Technika

Vite + TypeScript bez frameworku, testy ve Vitestu. Data jen v `localStorage`, žádný server.

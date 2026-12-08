# Fakturka

> Jednoduchá fakturace v telefonu: klienti, faktury s položkami a součty s DPH.

Aplikaci vymyslela třída (nápad #14), analýzu napsal Claude a schválil Václav.

## Pro koho

Pro začínajícího živnostníka (třeba studenta s brigádou na IČO), který potřebuje rychle vystavit fakturu z mobilu, jakmile dodělá zakázku.

## Co umí první verze

1. **Seznam klientů:** Klienta přidáš se jménem, IČO a adresou a můžeš ho upravit nebo smazat.
2. **Nová faktura:** Vybereš klienta, číslo faktury se doplní samo (např. 2026-001), nastavíš datum vystavení a splatnosti.
3. **Položky a automatické součty:** K faktuře přidáš položky (název, počet, cena za kus) a aplikace sama spočítá základ, DPH 21 % a celkovou částku.
4. **Úprava a mazání faktur:** Každou fakturu v seznamu otevřeš, změníš nebo smažeš (smazání se nejdřív potvrdí).
5. **Stav zaplaceno:** Fakturu jedním klepnutím označíš jako zaplacenou a v seznamu hned uvidíš, kdo ti ještě dluží.
6. **Světlý a tmavý režim:** Tlačítkem v horní liště přepneš vzhled. Volba se uloží v telefonu, bez ní se aplikace řídí nastavením systému.

## Obrazovky

- Horní přepínač: Faktury / Klienti
- Seznam faktur (číslo, klient, částka, stav zaplaceno/nezaplaceno)
- Formulář faktury s položkami a souhrnem (základ, DPH, celkem)
- Seznam klientů s formulářem pro přidání a úpravu

## Data

V localStorage se ukládají dva seznamy ve formátu JSON: klienti (id, jméno, IČO, adresa) a faktury (id, číslo, id klienta, data, položky, zaplaceno). Součty se neukládají, vždy se znovu spočítají z položek.

## Co v první verzi nebude

- Export do PDF a tisk
- QR platba
- Odesílání faktur e-mailem
- Více sazeb DPH nebo režim neplátce
- Synchronizace mezi zařízeními a zálohy

## Co ověří testy

- Součet položek: 2 × 500 Kč + 1 × 300 Kč dá základ 1 300 Kč, DPH 273 Kč a celkem 1 573 Kč
- Číslo faktury se samo zvyšuje (2026-001, 2026-002, …)
- Klient i faktura se po uložení a znovunačtení z localStorage vrátí beze změny
- Smazání faktury ji odstraní ze seznamu i z localStorage
- Faktura bez klienta nebo bez položek nejde uložit

## Nápady na později

- Export faktury do PDF nebo hezký náhled pro tisk
- QR kód pro platbu, aby klient zaplatil jedním naskenováním
- Přehled příjmů za měsíc a seznam faktur po splatnosti

## Technika

Vite + TypeScript bez frameworku, testy ve Vitestu. Data jen v `localStorage`, žádný server.

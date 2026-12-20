# LOT-FM-001 / BASIC — REQUEST FOR QUOTE

Issued by LOT Systems Corporation. Quote landed unit cost (USD) delivered to a US fulfillment dock,
per ration unit as specified. State MOQ, lead time, quote validity (days) and country of origin.
Unit volume tiers assume 100 / 500 / 1000 operators over 12 issues.

| LINE | NOMENCLATURE | SPEC | CADENCE | UNITS/OPERATOR/YR | UNITS/YR @100 / 500 / 1000 |
|------|--------------|------|---------|-------------------|-----------------------------|
| 001 | SOCK, COTTON, CREW | 2 PR | MONTHLY | 12 | 1200 / 6000 / 12000 |
| 002 | BRIEF, COTTON | 1 EA | MO 1,3,5,7,9,11 | 6 | 600 / 3000 / 6000 |
| 003 | SHIRT, TEE, COTTON, BLACK | 1 EA | MO 2,6,10 | 3 | 300 / 1500 / 3000 |
| 004 | BRUSH, TOOTH | 1 EA | MO 1,4,7,10 | 4 | 400 / 2000 / 4000 |
| 005 | PASTE, TOOTH, TUBE | 1 EA | MO 1,3,5,7,9,11 | 6 | 600 / 3000 / 6000 |
| 006 | FLOSS, DENTAL | 1 EA | MO 2,5,8,11 | 4 | 400 / 2000 / 4000 |
| 007 | SOAP, BAR | 1 EA | MONTHLY | 12 | 1200 / 6000 / 12000 |
| 008 | DEODORANT, STICK | 1 EA | MO 1,3,5,7,9,11 | 6 | 600 / 3000 / 6000 |
| 009 | PAD, COTTON, PACK | 1 PK | MO 2,4,6,8,10,12 | 6 | 600 / 3000 / 6000 |
| 010 | SWAB, COTTON, BOX | 1 BX | MO 3,9 | 2 | 200 / 1000 / 2000 |
| 011 | BLADE, RAZOR, HEAD | 4 PK | MO 2,5,8,11 | 4 | 400 / 2000 / 4000 |
| 012 | HANDLE, RAZOR | 1 EA | MO 1 ONLY | 1 | 100 / 500 / 1000 |
| 013 | SOAP, SHAVE | 1 EA | MO 4,10 | 2 | 200 / 1000 / 2000 |
| 014 | BAR, SHAMPOO | 1 EA | MO 2,6,10 | 3 | 300 / 1500 / 3000 |
| 015 | CLIPPER, NAIL | 1 EA | MO 3 ONLY | 1 | 100 / 500 / 1000 |
| 016 | HANDKERCHIEF, COTTON, BLACK | 1 EA | MO 4,8,12 | 3 | 300 / 1500 / 3000 |
| 017 | BALM, LIP | 1 EA | MO 1,7 | 2 | 200 / 1000 / 2000 |
| 018 | CREAM, HAND/FACE, TUBE | 1 EA | MO 5,11 | 2 | 200 / 1000 / 2000 |
| 019 | STICK, SUN, SPF | 1 EA | MO 6 (SEASONAL) | 1 | 100 / 500 / 1000 |
| 020 | TOWEL, COTTON/MICROFIBER | 1 EA | MO 7 ONLY | 1 | 100 / 500 / 1000 |
| 021 | CAP, COTTON / BEANIE | 1 EA | MO 9 (SEASONAL) | 1 | 100 / 500 / 1000 |
| 022 | BAG, COTTON, REUSABLE | 1 EA | MO 1,12 | 2 | 200 / 1000 / 2000 |
| 023 | CARD, MANIFEST, PRINTED | 1 EA | MONTHLY | 12 | 1200 / 6000 / 12000 |

Return each answer as: line, supplier, unit USD, MOQ, lead time days, valid days, quote date.
Entry point for answers: CSV in this row order -> `npm run basics:quotes -- sheet.csv [--write]`. Gate: `npm run basics:envelope`.

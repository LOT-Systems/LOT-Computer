# LOT-FM-001 — CIVILIAN RATION SUBSCRIPTION — SYSTEM, STYLE & SOFTWARE SPEC

```
CLASS:  UNRESTRICTED // OPEN TAB
REV:    A
DATE:   2026-05-28
SOURCE: Google Drive "LOT_RATION_SYSTEM_SPEC.md" (owner copy, rev A)
```

Repo copy of the field manual the BASICS build is assembled against. Code is
the source of truth for shipped behavior; this file is the source of truth for
intent. Where they disagree, the session reports record the decision.

## §1 DOCTRINE

LOT issues, it does not sell. The subscriber is **on strength** — carried on the
roster and supplied accordingly. Daily-routine consumables are removed from the
subscriber's cognitive load and delivered on a fixed cadence. The subscriber
ceases to decide; the System decides.

DESIGN PRINCIPLE: **ELIMINATE ONE DISTRACTION.**

### §1.2 ECONOMIC ENVELOPE (INTERNAL — NOT PUBLIC)

```
TIER:            BASIC (ration)
PRICE:           USD 100.00 / MONTH
TARGET MARGIN:   >= 60% GROSS
COGS CEILING:    <= USD 40.00 / MONTH (goods + fulfillment + packaging)
GOODS BUDGET:    ~ USD 15.00 / MONTH (average)
FULFILLMENT:     ~ USD 07.00 / SHIPMENT
PACKAGING:       ~ USD 03.00 / SHIPMENT
ACHIEVED MARGIN: ~ 75% GROSS
```

## §2 RATION LOAD — 23 ITEMS

Implemented 1:1 in `src/shared/constants/ration.ts` (nomenclature + cadence) and
`src/server/utils/ration-envelope.ts` (EST COGS, server-only).

```
ITEM  NOMENCLATURE                    CLASS        ISSUE CADENCE        EST COGS
----  ------------------------------  -----------  -------------------  --------
001   SOCK, COTTON, CREW, 2 PAIR      CONSUMABLE   MONTHLY              $3.00
002   BRIEF, COTTON                   CONSUMABLE   MO 1,3,5,7,9,11      $3.50
003   SHIRT, TEE, COTTON, BLACK       DURABLE      MO 2,6,10            $5.00
004   BRUSH, TOOTH                    DURABLE      MO 1,4,7,10          $0.40
005   PASTE, TOOTH, TUBE              CONSUMABLE   MO 1,3,5,7,9,11      $1.20
006   FLOSS, DENTAL                   CONSUMABLE   MO 2,5,8,11          $0.50
007   SOAP, BAR                       CONSUMABLE   MONTHLY              $0.70
008   DEODORANT, STICK                CONSUMABLE   MO 1,3,5,7,9,11      $1.80
009   PAD, COTTON, PACK               CONSUMABLE   MO 2,4,6,8,10,12     $0.90
010   SWAB, COTTON, BOX               CONSUMABLE   MO 3,9               $0.80
011   BLADE, RAZOR, HEAD, 4-PACK      CONSUMABLE   MO 2,5,8,11          $2.50
012   HANDLE, RAZOR                   DURABLE      MO 1 ONLY            $1.50
013   SOAP, SHAVE                     CONSUMABLE   MO 4,10              $1.80
014   BAR, SHAMPOO                    CONSUMABLE   MO 2,6,10            $1.50
015   CLIPPER, NAIL                   DURABLE      MO 3 ONLY            $0.90
016   HANDKERCHIEF, COTTON, BLACK     DURABLE      MO 4,8,12            $1.20
017   BALM, LIP                       CONSUMABLE   MO 1,7               $0.70
018   CREAM, HAND/FACE, TUBE          CONSUMABLE   MO 5,11              $1.80
019   STICK, SUN, SPF                 CONSUMABLE   MO 6 (SEASONAL)      $2.50
020   TOWEL, COTTON/MICROFIBER        DURABLE      MO 7 ONLY            $4.00
021   CAP, COTTON / BEANIE            DURABLE      MO 9 (SEASONAL)      $3.50
022   BAG, COTTON, REUSABLE           DURABLE      MO 1,12              $2.50
023   CARD, MANIFEST, PRINTED         BRAND        MONTHLY              $0.30
```

CLASSES: CONSUMABLE (depletes; refilled on cadence) · DURABLE (multi-month life)
· BRAND (non-functional; carries the manifest).

## §3 VISUAL IDENTITY

Monochrome only. Matte. One monospace bold face (LiberationMono-Bold), one size
per field, uppercase markings, emphasis by inversion only, no icons, no logos at
item level. Fixed character grid, 2px horizontal rules only, equal-rectangle keys
with 2px outline and 6px pad, left-flush ledger layout. Reference: IBM 3270 /
dot-matrix / DD-form ledger. Voice: imperative, terse, quartermaster.
Permitted strings: "ON STRENGTH." "ISSUED." "RETURN WHEN SPENT." "ELIMINATE ONE
DISTRACTION." Prohibited: marketing adjectives, exclamation, emoji, hype.

## §4 SOFTWARE TOKENS

```
--lot-bg:        #FFFFFF        --lot-ink:       #000000
--lot-invert-bg: #000000        --lot-invert-fg: #FFFFFF
--lot-rule:      2px solid #000 --lot-font:      "LiberationMono-Bold", ui-monospace, monospace
--lot-pad:       6px            --lot-radius:    0
```

Screen archetypes: STATUS LINE · MANIFEST (23-line ledger, inverted header) ·
ISSUE LOG · TAB (public ledger) · UPGRADE (plan transition control).

## §5 OPEN TAB

Public by default, read-only to non-members. Content: doctrine (abridged),
23-item manifest (nomenclature + cadence; **COGS withheld**), price line, terms,
upgrade control (rendered, gated by auth state).

```
STATE          AUDIENCE        CAPABILITY
TAB / OPEN     PUBLIC          READ-ONLY: MANIFEST, DOCTRINE, PRICE, TERMS
TAB / OPEN     USERSHIP (AI)   READ + UPGRADE CONTROL VISIBLE
TAB / OPEN     BASIC (RATION)  READ + STATUS (ON STRENGTH) + ISSUE LOG
```

## §6 UPGRADE PATH

BASIC is an add-on to Usership (AI), USD 100.00/mo recurring, additive.

```
[USERSHIP/AI] --UPGRADE--> [PENDING] --payment authorized--> [ON STRENGTH]
     --cadence runs--> [STEADY STATE]  (NEXT ISSUE advances monthly)
STAND DOWN: issue ceases at end of paid cycle. "OFF STRENGTH. AI PLAN RETAINED."
```

UPGRADE control: default "UPGRADE → BASIC"; hover = underline only; active =
inverted "GOING ON STRENGTH…"; done = status line "ON STRENGTH | NEXT ISSUE: DD-MM".

## §8 DIRECTIVE SUMMARY

1. ISSUE, DO NOT SELL. THE USER IS ON STRENGTH.
2. 23 ITEMS. MONOCHROME. UNBRANDED AT ITEM LEVEL. LABELED AS EQUIPMENT.
3. USD 100 / MO. ≥60% MARGIN. ≤USD 40 LANDED. NEVER BREACH THE CEILING.
4. ONE FONT. ONE WEIGHT. INVERSION FOR HIERARCHY. 2PX RULES. SQUARE CORNERS.
5. OPEN THE TAB. THE LEDGER IS THE MARKETING. NO LAYER BETWEEN.
6. UPGRADE PROMOTES USERSHIP (AI) → BASIC (RATION). AI PLAN PERSISTS BENEATH.
7. ELIMINATE ONE DISTRACTION.

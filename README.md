# Jumelia Scape — app

**Status:** POC · **Owner:** Bappaditya · **Last updated:** 2026-08-14

React Native (Expo) client. This is the **proof of concept** — the first running
version, built to be shown to people and reacted to.

---

## Run it

```bash
cd app
npm install
npm run web        # opens in the browser — no phone setup, always works
```

`npm run web` and `npm start` both rebuild the content bundle first, so edits to
`data/seed/plants/*.yaml` show up on the next start.

### On a phone

**Expo Go from the Play Store will not work.** This project is on **Expo SDK 57**,
and the Play Store build of Expo Go targets an older SDK — it fails with
*"Project is incompatible with this version of Expo Go"*.

Expo publishes a matching Expo Go for each SDK. Install the SDK 57 one directly:

- **Android:** https://github.com/expo/expo-go-releases/releases/download/Expo-Go-57.0.3/Expo-Go-57.0.3.apk
- **iOS:** SDK-specific builds are not installable outside TestFlight; use the web build instead.

Then `npm start` and scan the QR code.

> Uninstall the Play Store Expo Go first, or Android will refuse the install as a
> signature conflict.

### Showing it to other people

Use the web build, not Expo Go. Asking someone to sideload an APK before they can
look at your app loses most of them before they see a plant.

```bash
npm run build:web     # static site in dist/
npm run serve:web     # preview locally at http://localhost:8080
```

`dist/` is a plain static site — deploy it to Vercel or Netlify by pointing at
this folder, and share a URL.

## Commands

| Command | What it does |
|---|---|
| `npm run content` | Compiles `data/seed/plants/*.yaml` → `src/content/plants.json` |
| `npm run check` | Rebuilds content, then asserts the safety invariants below |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run art:scenery` | Repaints the app's pictures into `assets/` from the scripts in `tools/art/` |
| `npm run art:lessons` | Repaints the lesson pictures (`tools/art/lessons/`) → `assets/lessons/*.webp` and `src/illustrations/sprites.ts` |
| `npm run build:web` | Static web build into `dist/` — deployable to Vercel or Netlify |

## How it is put together

```
app/
├── App.tsx                  five-tab shell, plain state, no router
├── src/
│   ├── care/engine.ts       pure, deterministic, total, explainable
│   ├── content/             the bundle + its types
│   ├── shop/                product catalogue + its art
│   ├── i18n/                English + Bengali strings, fallback rules
│   ├── screens/             Garden · Season · Discover · Shop · Settings · PlantDetail
│   ├── components/ui.tsx    shared primitives
│   ├── scenery/             the drawn, moving terrace, plants and care pictures
│   ├── motion.tsx           animation helpers; all stop for "reduce motion"
│   └── theme.ts             design tokens
└── tools/
    ├── art/                 the drawing kit; every painted layer in assets/ comes from it
    ├── build-content.mjs    YAML → JSON, with safety filters
    └── check-content.mjs    asserts the filters actually worked
```

**Content flows one way.** Plants are authored as YAML in `data/seed/plants/`,
reviewed there, and compiled into a single JSON file the app ships with. The app
never parses YAML and never fetches content — it works fully offline, which is
the architecture already decided in ADR-0002, not a POC shortcut.

**Screens follow the [Care Cadence Model](../docs/00-product/08-care-cadence-model.md).**
Plant Detail is Now / Season / Guide. Nothing in Guide carries a date; if a piece
of content needs one it belongs in Season. That single test is what stops the
Guide silently turning back into a schedule.

**Compost guides are the exception.** They belong to no plant, so they are
authored directly in `src/content/compost.ts`, opened from a card in Discover, and
checked by `tools/check-compost.mjs`. Each step names a small scene that
`src/components/compost/Scene.tsx` draws and animates, so a new recipe needs data
and not new artwork. Recipe sources are listed at the top of the content file.

## What the build deliberately excludes

`build-content.mjs` drops content at compile time rather than hiding it in the
UI. A hidden field can be un-hidden by accident; a field that was never bundled
cannot.

| Excluded | Why |
|---|---|
| Every `approach: chemical` treatment | No agrochemical in our content has a dated CIB&RC legality check yet. See the [banned-pesticide gate](../docs/03-data/04-content-sourcing-policy.md#the-banned-pesticide-gate). |
| Soil pH targets | `rosa` S1-C11 is recorded **CONTRADICTED** in [verification](../research/sources/rosa/verification.md); following it would push soil away from optimal. The rest are unverified. |
| Named products (Ridomil, Confidor, mancozeb, …) | Unchecked, and several appear on a prophylactic spray cadence the sourcing policy rejects outright. |
| `outstandingResearch`, reviewer `notes` | Authoring metadata. Essential in the repo, alarming in a user's hands — one note reads "Contains one recommendation for a BANNED PESTICIDE". |

`npm run check` fails the build if any of these reappear in user-visible text.

## Known gaps — read before showing this to anyone

- **Content is thin and unreviewed.** Four plants; only jasmine is complete
  across all eight content blocks. No plant has passed CR-4 horticultural review.
  Settings carries a one-line preview notice saying so.
- **Bengali covers the interface, not the content.** UI strings and plant names
  are translated. Care explanations are English-only, because that is all that
  has been authored. This is honest fallback per the localization strategy, but
  a Bengali-first user will see a lot of English.
- **The engine does not adjust for zone, container or rooftop.** Those need
  sourced numbers we do not have, so every value reports `baseline` confidence
  and the UI labels it "general". This is deliberate — inventing a multiplier
  would be exactly the failure the project exists to avoid.
- **The shop is browse-only and every product is a sample.** No order, payment,
  stock or price exists. Replace the records in `src/shop/catalogue.ts` with real
  ones before release.
- **Nothing persists.** Garden state is in memory and resets on reload. The
  garden is seeded with two plants so the first screen is never empty.
- **No photos.** Image licensing is an unresolved legal risk (Q14).
- **Hindi is absent.** POC scope is EN + BN. Adding `hi` to `strings.ts` is a
  data change, not a code change.

## Divergence from the documented architecture

[ADR-0001](../docs/02-architecture/adr/0001-mobile-and-backend-stack.md) chose
**Flutter**. This is React Native. That is a real architectural change and needs
a superseding ADR — accepted ADRs are never edited. Until that ADR is written,
treat this app as a spike ([D20](../docs/07-operations/03-decision-log.md)) rather
than as the agreed client.

There is also no backend. That is not a divergence: care advice was always
specified to compute on-device, and there is deliberately no advice endpoint
([ADR-0002](../docs/02-architecture/adr/0002-offline-first-architecture.md)).

## Related

- [Care Cadence Model](../docs/00-product/08-care-cadence-model.md) · [Feature Spec](../docs/00-product/04-feature-spec.md)
- [Information Architecture](../docs/05-design/02-information-architecture.md) · [Design Principles](../docs/05-design/01-design-principles.md)
- [Care Rules Engine](../docs/03-data/02-care-rules-engine.md) · [Plant Data Model](../docs/03-data/01-plant-data-model.md)

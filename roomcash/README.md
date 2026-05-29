# RoomCash 💵

**Your room has money in it. Scan it.**

Take a photo of anything you own → RoomCash tells you what it is, what it's
probably worth, where to sell it, and writes a ready-to-post marketplace
listing. Think *Cal AI, but for resale*.

This is the **MVP**: photo upload → AI analysis → resale estimate → listing
generation → copy/export → saved drafts. It does **not** auto-post to any
marketplace (that's a later phase).

---

## Quick start

```bash
cd roomcash
npm install
cp .env.example .env.local   # optional — runs in mock mode without keys
npm run dev
```

Open http://localhost:3000.

> **Runs with zero config.** With no API keys, RoomCash uses **mock mode** and
> returns a clearly-labeled placeholder analysis so you can click through the
> whole flow. Add a key for real, photo-based results.

### Enable real AI analysis

Put **one** of these in `.env.local`:

```bash
# Preferred — Anthropic Claude (vision)
ANTHROPIC_API_KEY=sk-ant-...

# or OpenAI
OPENAI_API_KEY=sk-...
```

Provider is auto-detected (Anthropic → OpenAI → mock). Force one with
`AI_PROVIDER=anthropic|openai|mock`. Override models with `ANTHROPIC_MODEL` /
`OPENAI_MODEL`.

---

## How it works

| Step | What happens |
| ---- | ------------ |
| **Scan** (`/scan`) | Upload 1–3 photos + optional notes (condition, brand/model, accessories, location). Images are read in-browser as data URLs. |
| **Analyze** (`/api/analyze`) | Posts images + notes to the server, which calls `analyzeItemFromImages()` and returns a strict `ItemAnalysis` JSON. |
| **Results** (`/results/[id]`) | Polished card: item identity, confidence, condition, price range, recommended marketplace, editable listing, copy buttons. |
| **Drafts** (`/drafts`) | Saved listings, stored in `localStorage`. Open / copy / delete. |

### The AI contract

`analyzeItemFromImages({ images, notes })` returns strict JSON
(`lib/types.ts` → `ItemAnalysis`): item name, category, brand/model,
condition, **identity & pricing confidence (0–1)**, a 3-tier price range
(sell-fast / fair / high-ask), recommended marketplace + reason, generated
title/description/keywords/photo-tips, risk flags, and a disclaimer.

**Guardrails baked into the prompt + post-processing:**

- Conservative ranges, never one fake exact price.
- Never claims authenticity for luxury / sneakers / collectibles.
- Asks for label/tag/serial/box photos when unsure.
- Refuses prohibited / dangerous / illegal / stolen / counterfeit /
  age-restricted items (`safetyFlag` → prices zeroed, no listing copy).
- Low identity confidence forces a "needs review" warning + photo tips.

If a provider call fails, it **degrades gracefully** to a flagged mock result
instead of erroring.

---

## Project structure

```
roomcash/
├─ app/
│  ├─ page.tsx                 Homepage
│  ├─ scan/page.tsx            Upload + notes + analyze
│  ├─ results/[id]/page.tsx    Result detail
│  ├─ drafts/page.tsx          Saved drafts
│  └─ api/
│     ├─ analyze/route.ts      AI analysis endpoint
│     └─ drafts/route.ts       Stub (501) — Phase 2 Supabase seam
├─ components/                 UploadBox, ResultCard, PriceRangeCard,
│                              MarketplaceRecommendation, ListingDraftEditor,
│                              DraftCard, ConfidenceBadge, CopyButton
├─ lib/
│  ├─ ai.ts                    Provider calls + prompt + mock fallback
│  ├─ pricing.ts               Price normalization + comp blending
│  ├─ mockComps.ts             Mock comps + full mock analysis
│  ├─ storage.ts               localStorage drafts + session handoff
│  ├─ types.ts                 Data model
│  └─ utils.ts                 Formatting, clipboard, id helpers
└─ .env.example
```

---

## Pricing (MVP)

The AI proposes a range from the photos/notes; `lib/pricing.ts` normalizes it
and, when **pricing confidence is low**, blends it toward a category comp
anchor from `lib/mockComps.ts`. Every result carries the disclaimer:

> *Estimated range only. Actual sale price depends on condition, demand,
> shipping, fees, and buyer interest.*

- `TODO(phase2)` eBay Browse API for live active comps.
- `TODO(phase2)` sold-comps pipeline where ToS-accessible.
- `TODO(phase3)` category sources (StockX sneakers, Rebag bags).

---

## Deployment

**Vercel-ready.** This is a Next.js (App Router) server app — set the project
root to `roomcash/`, add your API key env var(s), and deploy.

> Note: this lives inside a GitHub Pages repo, but RoomCash itself is **not** a
> static site and won't run on GitHub Pages — it needs the Next.js server
> runtime for `/api/analyze`. Use Vercel (or any Node host).

---

## Roadmap

- **Phase 2:** eBay Browse API comps · better pricing engine · Supabase
  auth/storage/db · paid scan packs.
- **Phase 3:** eBay OAuth + draft/offer creation (publish after user review) ·
  platform-specific templates.
- **Phase 4:** guided room scan · referral loops · reported-sale feedback.

## Not in the MVP (by design)

Real marketplace posting, payments, scraping, browser automation, shipping
labels, in-app messaging, escrow, multi-user accounts, full room scan, exact
sold-comp engine.

## Tech

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Anthropic/OpenAI vision.
Stack: keys-optional, `localStorage` drafts, Supabase/eBay seams stubbed for
later.

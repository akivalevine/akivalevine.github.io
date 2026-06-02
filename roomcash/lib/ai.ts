// ----------------------------------------------------------------------------
// AI layer: analyzeItemFromImages
//
// Accepts 1-3 images (data URLs or remote URLs) + optional user notes and
// returns a strict ItemAnalysis JSON object.
//
// Provider resolution order:
//   AI_PROVIDER env, else auto-detect from available keys, else "mock".
//
// We call the provider HTTP APIs directly with fetch() to avoid SDK deps.
// If no key is configured, we return a deterministic mock analysis so the
// whole product runs out of the box.
// ----------------------------------------------------------------------------

import { buildMockAnalysis } from "./mockComps";
import { blendWithComps, PRICE_DISCLAIMER } from "./pricing";
import { clamp } from "./utils";
import type {
  ConditionEstimate,
  ItemAnalysis,
  UserNotes,
} from "./types";

export type AiProvider = "anthropic" | "openai" | "mock";

export interface AnalyzeArgs {
  /** 1-3 images, as data: URLs (base64) or remote https URLs. */
  images: string[];
  notes?: UserNotes;
}

export interface AnalyzeResult {
  analysis: ItemAnalysis;
  source: AiProvider;
}

const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o";

/** Decide which provider to use based on env + available keys. */
export function resolveProvider(): AiProvider {
  const forced = (process.env.AI_PROVIDER || "").toLowerCase();
  if (forced === "anthropic" || forced === "openai" || forced === "mock") {
    return forced as AiProvider;
  }
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (process.env.OPENAI_API_KEY) return "openai";
  return "mock";
}

// ----------------------------------------------------------------------------
// Prompt
// ----------------------------------------------------------------------------

const SYSTEM_PROMPT = `You are RoomCash, an expert resale appraiser and marketplace copywriter.
You look at photos of an item a person owns and help them resell it.

CORE RULES — follow strictly:
- Be conservative. Never pretend exact certainty. Use ranges, never one fake exact price.
- If you cannot identify the item well, say so via low identityConfidence and ask for better photos in listing.photoTips and riskFlags.notes (e.g. request label/tag/serial/box photos).
- NEVER claim authenticity for luxury goods, designer items, sneakers, or collectibles. Recommend the user verify authenticity themselves.
- For luxury / sneakers / collectibles / electronics, request serial/tag/model/box photos when relevant and set needsUserReview=true.
- Do NOT hallucinate accessories, included items, or condition details that are not visible in the photos or stated in the user's notes.
- Refuse to help resell prohibited, dangerous, illegal, stolen, counterfeit, recalled, or age-restricted items: set safetyFlag=true, needsUserReview=true, set prices to 0, and explain in riskFlags.notes. Do not write a sales listing for such items.
- Write marketplace-ready copy in clear, plain English. No emojis in the title.
- Choose ONE primary marketplace from: eBay, Facebook Marketplace, Mercari, Poshmark, Depop, OfferUp, and (only for fitting niches) StockX (sneakers) or Rebag (luxury bags). Briefly justify it.

OUTPUT — return ONLY a single JSON object, no markdown, no commentary, matching exactly this TypeScript type:
{
  "itemName": string,
  "category": string,
  "subcategory": string | null,
  "brand": string | null,
  "model": string | null,
  "conditionEstimate": "new" | "like_new" | "good" | "fair" | "poor" | "unknown",
  "conditionNotes": string[],
  "identityConfidence": number,   // 0..1
  "pricingConfidence": number,    // 0..1
  "priceSuggestions": { "sellFastPrice": number, "fairMarketPrice": number, "highAskPrice": number },
  "recommendedMarketplace": { "primary": string, "reason": string, "secondary": string[] },
  "listing": { "title": string, "description": string, "keywords": string[], "photoTips": string[] },
  "riskFlags": { "needsUserReview": boolean, "safetyFlag": boolean, "notes": string[] },
  "disclaimer": string
}
Prices are in USD. sellFastPrice <= fairMarketPrice <= highAskPrice.`;

function buildUserText(notes?: UserNotes): string {
  const lines: string[] = [
    "Analyze the attached photo(s) of an item I want to resell and return the JSON object.",
  ];
  if (notes?.condition) lines.push(`Condition (reported by me): ${notes.condition}`);
  if (notes?.brandModel) lines.push(`Brand/model (if I know it): ${notes.brandModel}`);
  if (notes?.accessories) lines.push(`Included accessories: ${notes.accessories}`);
  if (notes?.location) lines.push(`My location/country: ${notes.location}`);
  lines.push(
    "Remember: be conservative, use a price range, never claim authenticity, and ask for better photos if unsure."
  );
  return lines.join("\n");
}

// ----------------------------------------------------------------------------
// Public entry point
// ----------------------------------------------------------------------------

export async function analyzeItemFromImages(
  args: AnalyzeArgs
): Promise<AnalyzeResult> {
  const provider = resolveProvider();
  const images = (args.images || []).filter(Boolean).slice(0, 3);

  if (provider === "mock" || images.length === 0) {
    const analysis = finalizeAnalysis(buildMockAnalysis(args.notes));
    return { analysis, source: "mock" };
  }

  try {
    const raw =
      provider === "anthropic"
        ? await callAnthropic(images, args.notes)
        : await callOpenAI(images, args.notes);
    const analysis = finalizeAnalysis(coerceAnalysis(raw, args.notes));
    return { analysis, source: provider };
  } catch (err) {
    // Network / parsing / quota failure: degrade gracefully to mock so the
    // user still gets a usable (clearly-flagged) result instead of an error.
    console.error("[ai] provider call failed, falling back to mock:", err);
    const analysis = finalizeAnalysis(buildMockAnalysis(args.notes));
    analysis.riskFlags.notes.unshift(
      "AI provider call failed; showing a mock estimate. Try again later."
    );
    return { analysis, source: "mock" };
  }
}

// ----------------------------------------------------------------------------
// Anthropic
// ----------------------------------------------------------------------------

async function callAnthropic(
  images: string[],
  notes?: UserNotes
): Promise<unknown> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY missing");

  const imageBlocks = await Promise.all(images.map(toAnthropicImageBlock));

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            ...imageBlocks,
            { type: "text", text: buildUserText(notes) },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  const text: string =
    data?.content?.map((b: { text?: string }) => b.text || "").join("") || "";
  return extractJson(text);
}

async function toAnthropicImageBlock(src: string) {
  if (src.startsWith("data:")) {
    const [meta, b64] = src.split(",");
    const media = meta.slice(5, meta.indexOf(";")) || "image/jpeg";
    return {
      type: "image",
      source: { type: "base64", media_type: media, data: b64 },
    };
  }
  // Remote URL — Anthropic supports url image sources.
  return { type: "image", source: { type: "url", url: src } };
}

// ----------------------------------------------------------------------------
// OpenAI
// ----------------------------------------------------------------------------

async function callOpenAI(
  images: string[],
  notes?: UserNotes
): Promise<unknown> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY missing");

  const content = [
    { type: "text", text: buildUserText(notes) },
    ...images.map((url) => ({
      type: "image_url" as const,
      image_url: { url },
    })),
  ];

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      max_tokens: 1500,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  const text: string = data?.choices?.[0]?.message?.content || "";
  return extractJson(text);
}

// ----------------------------------------------------------------------------
// Parsing + validation
// ----------------------------------------------------------------------------

/** Pull the first JSON object out of a model response that may have stray text. */
function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    /* try to locate a JSON object substring */
  }
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return JSON.parse(trimmed.slice(start, end + 1));
  }
  throw new Error("No JSON object found in model response");
}

const CONDITIONS: ConditionEstimate[] = [
  "new",
  "like_new",
  "good",
  "fair",
  "poor",
  "unknown",
];

/** Coerce arbitrary parsed JSON into a valid ItemAnalysis, filling gaps. */
function coerceAnalysis(raw: unknown, notes?: UserNotes): ItemAnalysis {
  const o = (raw ?? {}) as Record<string, any>;
  const ps = (o.priceSuggestions ?? {}) as Record<string, any>;
  const rm = (o.recommendedMarketplace ?? {}) as Record<string, any>;
  const li = (o.listing ?? {}) as Record<string, any>;
  const rf = (o.riskFlags ?? {}) as Record<string, any>;

  const condition: ConditionEstimate = CONDITIONS.includes(o.conditionEstimate)
    ? o.conditionEstimate
    : "unknown";

  return {
    itemName: str(o.itemName) || "Unidentified item",
    category: str(o.category) || "General resale",
    subcategory: o.subcategory != null ? str(o.subcategory) : null,
    brand: o.brand != null ? str(o.brand) : null,
    model: o.model != null ? str(o.model) : null,
    conditionEstimate: condition,
    conditionNotes: strArr(o.conditionNotes),
    identityConfidence: num01(o.identityConfidence),
    pricingConfidence: num01(o.pricingConfidence),
    priceSuggestions: {
      sellFastPrice: num(ps.sellFastPrice),
      fairMarketPrice: num(ps.fairMarketPrice),
      highAskPrice: num(ps.highAskPrice),
    },
    recommendedMarketplace: {
      primary: str(rm.primary) || "eBay",
      reason: str(rm.reason) || "General-purpose marketplace with broad demand.",
      secondary: strArr(rm.secondary),
    },
    listing: {
      title: str(li.title) || str(o.itemName) || "Item for sale",
      description: str(li.description) || "",
      keywords: strArr(li.keywords),
      photoTips: strArr(li.photoTips),
    },
    riskFlags: {
      needsUserReview: Boolean(rf.needsUserReview),
      safetyFlag: Boolean(rf.safetyFlag),
      notes: strArr(rf.notes),
    },
    disclaimer: str(o.disclaimer) || PRICE_DISCLAIMER,
  };
}

/**
 * Final pass applied to every analysis (AI or mock): normalize prices, blend
 * with comps when confidence is low, force a disclaimer, and raise the
 * review flag when identity confidence is weak or a safety flag is set.
 */
function finalizeAnalysis(a: ItemAnalysis): ItemAnalysis {
  a.priceSuggestions = blendWithComps(a);

  if (!a.disclaimer) a.disclaimer = PRICE_DISCLAIMER;

  // Low identity confidence => force user review + a helpful nudge.
  if (a.identityConfidence < 0.5 && !a.riskFlags.needsUserReview) {
    a.riskFlags.needsUserReview = true;
  }
  if (a.identityConfidence < 0.5) {
    const tip =
      "Low confidence in item identity — add clearer, well-lit photos and any brand tags, labels, serial numbers, or model markings.";
    if (!a.listing.photoTips.some((t) => t.toLowerCase().includes("serial"))) {
      a.listing.photoTips.push(tip);
    }
  }

  // Safety flag => zero out prices and refuse listing copy.
  if (a.riskFlags.safetyFlag) {
    a.priceSuggestions = {
      sellFastPrice: 0,
      fairMarketPrice: 0,
      highAskPrice: 0,
    };
    a.riskFlags.needsUserReview = true;
  }

  return a;
}

// --- tiny coercion helpers ---

function str(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}
function strArr(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => str(x)).filter(Boolean);
}
function num(v: unknown): number {
  const n = typeof v === "number" ? v : parseFloat(str(v));
  return Number.isFinite(n) ? n : 0;
}
function num01(v: unknown): number {
  return clamp(num(v), 0, 1);
}

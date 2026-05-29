// ----------------------------------------------------------------------------
// Mock comparable-sales ("comps") system.
//
// In the MVP we do NOT hit a live resale API. This module provides:
//   1. A small lookup of rough price anchors by category keyword.
//   2. A deterministic full mock ItemAnalysis used when no AI key is set.
//
// TODO(phase2): Replace getMockComps() with eBay Browse API active listings.
// TODO(phase2): Add a sold-comps pipeline (where ToS-accessible) for accuracy.
// TODO(phase3): Category-specific sources (StockX for sneakers, Rebag for bags).
// ----------------------------------------------------------------------------

import type { ItemAnalysis, Marketplace, UserNotes } from "./types";

export interface MockComp {
  /** Typical fair-market anchor for the category, in USD. */
  anchor: number;
  /** Default marketplace that tends to perform well for the category. */
  marketplace: Marketplace;
  secondary: Marketplace[];
}

/** Rough, intentionally-conservative anchors keyed by a category keyword. */
const CATEGORY_ANCHORS: Record<string, MockComp> = {
  sneakers: { anchor: 110, marketplace: "StockX", secondary: ["eBay", "Depop"] },
  shoes: { anchor: 45, marketplace: "Poshmark", secondary: ["eBay", "Mercari"] },
  handbag: { anchor: 180, marketplace: "Rebag", secondary: ["eBay", "Poshmark"] },
  clothing: { anchor: 28, marketplace: "Poshmark", secondary: ["Depop", "Mercari"] },
  electronics: { anchor: 95, marketplace: "eBay", secondary: ["Facebook Marketplace", "Mercari"] },
  phone: { anchor: 160, marketplace: "eBay", secondary: ["Facebook Marketplace", "Mercari"] },
  laptop: { anchor: 240, marketplace: "eBay", secondary: ["Facebook Marketplace"] },
  furniture: { anchor: 80, marketplace: "Facebook Marketplace", secondary: ["OfferUp"] },
  appliance: { anchor: 60, marketplace: "Facebook Marketplace", secondary: ["OfferUp"] },
  toys: { anchor: 25, marketplace: "eBay", secondary: ["Mercari", "Facebook Marketplace"] },
  collectibles: { anchor: 40, marketplace: "eBay", secondary: ["Mercari"] },
  books: { anchor: 12, marketplace: "eBay", secondary: ["Mercari"] },
  jewelry: { anchor: 55, marketplace: "eBay", secondary: ["Poshmark", "Mercari"] },
  tools: { anchor: 45, marketplace: "Facebook Marketplace", secondary: ["OfferUp", "eBay"] },
  default: { anchor: 30, marketplace: "eBay", secondary: ["Facebook Marketplace", "Mercari"] },
};

/** Look up a rough comp anchor from a free-text category/name string. */
export function getMockComps(categoryOrName: string): MockComp {
  const hay = categoryOrName.toLowerCase();
  for (const key of Object.keys(CATEGORY_ANCHORS)) {
    if (key !== "default" && hay.includes(key)) {
      return CATEGORY_ANCHORS[key];
    }
  }
  return CATEGORY_ANCHORS.default;
}

/**
 * Deterministic, fully-formed mock analysis used when AI_PROVIDER=mock or no
 * API key is configured. Lets the entire app run end-to-end with zero setup.
 */
export function buildMockAnalysis(notes?: UserNotes): ItemAnalysis {
  const hint =
    `${notes?.brandModel ?? ""} ${notes?.accessories ?? ""}`.trim() || "";
  const comp = getMockComps(hint || "default");

  const fair = comp.anchor;
  const sellFast = Math.round(fair * 0.75);
  const highAsk = Math.round(fair * 1.4);

  const itemName = hint
    ? `${hint} (mock estimate)`
    : "Unidentified household item";

  return {
    itemName,
    category: "General resale",
    subcategory: null,
    brand: notes?.brandModel ? notes.brandModel.split(" ")[0] : null,
    model: null,
    conditionEstimate: parseCondition(notes?.condition),
    conditionNotes: [
      "Mock mode: condition not visually verified.",
      notes?.accessories ? `Reported accessories: ${notes.accessories}` : "",
    ].filter(Boolean),
    identityConfidence: 0.35,
    pricingConfidence: 0.3,
    priceSuggestions: {
      sellFastPrice: sellFast,
      fairMarketPrice: fair,
      highAskPrice: highAsk,
    },
    recommendedMarketplace: {
      primary: comp.marketplace,
      reason:
        "Mock recommendation based on a generic category anchor. Configure an AI key for a real, photo-based recommendation.",
      secondary: comp.secondary,
    },
    listing: {
      title: itemName,
      description:
        "This listing was generated in MOCK mode without analyzing the actual photos. " +
        "Add an ANTHROPIC_API_KEY or OPENAI_API_KEY to get a real, photo-based listing. " +
        (notes?.condition ? `Reported condition: ${notes.condition}. ` : "") +
        (notes?.accessories ? `Included: ${notes.accessories}. ` : ""),
      keywords: ["resale", "secondhand", "preowned"],
      photoTips: [
        "Shoot in bright, natural light against a plain background.",
        "Capture any brand tags, labels, serial numbers, or model markings.",
        "Photograph flaws honestly (scratches, wear) to build buyer trust.",
      ],
    },
    riskFlags: {
      needsUserReview: true,
      safetyFlag: false,
      notes: [
        "Generated in mock mode — review every field before listing.",
      ],
    },
    disclaimer:
      "Estimated range only. Actual sale price depends on condition, demand, shipping, fees, and buyer interest. (Mock mode — no AI analysis was performed.)",
  };
}

function parseCondition(
  s?: string
): ItemAnalysis["conditionEstimate"] {
  if (!s) return "unknown";
  const v = s.toLowerCase();
  if (v.includes("new") && v.includes("like")) return "like_new";
  if (v.includes("new")) return "new";
  if (v.includes("good")) return "good";
  if (v.includes("fair")) return "fair";
  if (v.includes("poor")) return "poor";
  return "unknown";
}

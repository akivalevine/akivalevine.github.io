// ----------------------------------------------------------------------------
// RoomCash core data model
// Single source of truth for the shapes used across the app, the analyze API,
// and the AI layer. Keep this in sync with the JSON contract in lib/ai.ts.
// ----------------------------------------------------------------------------

export type ConditionEstimate =
  | "new"
  | "like_new"
  | "good"
  | "fair"
  | "poor"
  | "unknown";

/** A marketplace we may recommend. Free-form string kept loose on purpose so the
 *  AI can suggest niche platforms (StockX, Rebag, etc.) for relevant categories. */
export type Marketplace =
  | "eBay"
  | "Facebook Marketplace"
  | "Mercari"
  | "Poshmark"
  | "Depop"
  | "OfferUp"
  | "StockX"
  | "Rebag"
  | (string & {});

export interface PriceSuggestions {
  /** Price to move it quickly. */
  sellFastPrice: number;
  /** Realistic fair-market price. */
  fairMarketPrice: number;
  /** Optimistic "high ask" anchor. */
  highAskPrice: number;
}

export interface MarketplaceRecommendation {
  primary: Marketplace;
  reason: string;
  secondary: Marketplace[];
}

export interface ListingContent {
  title: string;
  description: string;
  keywords: string[];
  photoTips: string[];
}

export interface RiskFlags {
  /** True when the result should be reviewed by the user before trusting it. */
  needsUserReview: boolean;
  /** True for prohibited / dangerous / restricted item categories. */
  safetyFlag: boolean;
  notes: string[];
}

/** The strict JSON contract returned by analyzeItemFromImages / the AI model. */
export interface ItemAnalysis {
  itemName: string;
  category: string;
  subcategory: string | null;
  brand: string | null;
  model: string | null;
  conditionEstimate: ConditionEstimate;
  conditionNotes: string[];
  /** 0..1 — how sure we are about WHAT the item is. */
  identityConfidence: number;
  /** 0..1 — how sure we are about the PRICE. */
  pricingConfidence: number;
  priceSuggestions: PriceSuggestions;
  recommendedMarketplace: MarketplaceRecommendation;
  listing: ListingContent;
  riskFlags: RiskFlags;
  disclaimer: string;
}

/** An image the user uploaded, held in-browser as a data URL for the MVP. */
export interface UploadedImage {
  id: string;
  /** data: URL (base64) or remote URL. */
  dataUrl: string;
  name: string;
  /** Bytes, best-effort. */
  size?: number;
  mimeType?: string;
}

/** Optional context the user types in on the scan page. */
export interface UserNotes {
  condition?: string;
  brandModel?: string;
  accessories?: string;
  location?: string;
}

/** A saved listing draft (persisted in localStorage for the MVP). */
export interface ListingDraft {
  id: string;
  imageUrls: string[];
  itemName: string;
  category: string;
  brand: string | null;
  model: string | null;
  conditionEstimate: ConditionEstimate;
  priceSuggestions: PriceSuggestions;
  recommendedMarketplace: MarketplaceRecommendation;
  title: string;
  description: string;
  keywords: string[];
  photoTips: string[];
  /** Convenience copy of identity/pricing confidence + risk flags. */
  confidence: {
    identity: number;
    pricing: number;
  };
  riskFlags: RiskFlags;
  disclaimer: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/** Request body for POST /api/analyze. */
export interface AnalyzeRequest {
  /** data: URLs or remote URLs, 1-3 images. */
  images: string[];
  notes?: UserNotes;
}

/** Response body for POST /api/analyze. */
export interface AnalyzeResponse {
  analysis: ItemAnalysis;
  /** Which backend produced this result. */
  source: "anthropic" | "openai" | "mock";
}

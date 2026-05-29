// ----------------------------------------------------------------------------
// Pricing helpers.
//
// MVP strategy: the AI model proposes a price range directly from the photos +
// notes. This module sanity-checks / normalizes that range and can blend it
// with the mock comp anchor so numbers stay sensible even if the model is off.
//
// TODO(phase2): Pull active eBay listings via the Browse API and weight them in.
// TODO(phase2): Add sold-comps where ToS-accessible for true market pricing.
// ----------------------------------------------------------------------------

import { getMockComps } from "./mockComps";
import type { ItemAnalysis, PriceSuggestions } from "./types";

export const PRICE_DISCLAIMER =
  "Estimated range only. Actual sale price depends on condition, demand, shipping, fees, and buyer interest.";

/**
 * Normalize a price suggestion: ensure positive, integer, and correctly
 * ordered (sellFast <= fair <= highAsk).
 */
export function normalizePrices(p: PriceSuggestions): PriceSuggestions {
  let fast = Math.max(0, Math.round(p.sellFastPrice || 0));
  let fair = Math.max(0, Math.round(p.fairMarketPrice || 0));
  let high = Math.max(0, Math.round(p.highAskPrice || 0));

  // Derive missing values from whichever we have.
  if (!fair && (fast || high)) fair = Math.round((fast + high) / 2) || fast || high;
  if (!fast && fair) fast = Math.round(fair * 0.75);
  if (!high && fair) high = Math.round(fair * 1.4);

  // Enforce ordering.
  const sorted = [fast, fair, high].sort((a, b) => a - b);
  return {
    sellFastPrice: sorted[0],
    fairMarketPrice: sorted[1],
    highAskPrice: sorted[2],
  };
}

/**
 * Blend the AI's price range toward the category comp anchor when pricing
 * confidence is low. High confidence ⇒ trust the model; low ⇒ lean on comps.
 */
export function blendWithComps(analysis: ItemAnalysis): PriceSuggestions {
  const base = normalizePrices(analysis.priceSuggestions);
  const conf = clamp01(analysis.pricingConfidence);

  // If the model is confident, keep its numbers.
  if (conf >= 0.6) return base;

  const comp = getMockComps(
    `${analysis.category} ${analysis.subcategory ?? ""} ${analysis.itemName}`
  );
  const compFair = comp.anchor;
  const compRange: PriceSuggestions = {
    sellFastPrice: Math.round(compFair * 0.75),
    fairMarketPrice: compFair,
    highAskPrice: Math.round(compFair * 1.4),
  };

  // Weight: lower confidence pulls harder toward comps.
  const w = conf; // weight on the AI estimate
  return normalizePrices({
    sellFastPrice: lerp(compRange.sellFastPrice, base.sellFastPrice, w),
    fairMarketPrice: lerp(compRange.fairMarketPrice, base.fairMarketPrice, w),
    highAskPrice: lerp(compRange.highAskPrice, base.highAskPrice, w),
  });
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

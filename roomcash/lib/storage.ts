// ----------------------------------------------------------------------------
// Draft storage.
//
// MVP: drafts live in the browser's localStorage. No accounts, no server DB.
// We also stash the most recent analysis in sessionStorage so the scan page
// can hand off to the results page without a backend round-trip.
//
// TODO(phase2): Move drafts to Supabase (auth + Postgres + storage) so they
// sync across devices. Keep this module's public API stable when doing so.
// ----------------------------------------------------------------------------

import type { ItemAnalysis, ListingDraft, UploadedImage } from "./types";
import { genId } from "./utils";

const DRAFTS_KEY = "roomcash.drafts.v1";
const PENDING_KEY = "roomcash.pendingResult.v1";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

// ---------------------------------------------------------------------------
// Drafts CRUD (localStorage)
// ---------------------------------------------------------------------------

export function listDrafts(): ListingDraft[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(DRAFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ListingDraft[];
    return Array.isArray(parsed)
      ? parsed.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      : [];
  } catch {
    return [];
  }
}

export function getDraft(id: string): ListingDraft | null {
  return listDrafts().find((d) => d.id === id) ?? null;
}

function writeAll(drafts: ListingDraft[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
}

export function saveDraft(draft: ListingDraft): ListingDraft {
  const drafts = listDrafts();
  const idx = drafts.findIndex((d) => d.id === draft.id);
  const now = new Date().toISOString();
  const next = { ...draft, updatedAt: now };
  if (idx >= 0) {
    drafts[idx] = next;
  } else {
    drafts.unshift(next);
  }
  writeAll(drafts);
  return next;
}

export function deleteDraft(id: string): void {
  writeAll(listDrafts().filter((d) => d.id !== id));
}

/** Build a ListingDraft from an analysis + the images it was based on. */
export function draftFromAnalysis(
  analysis: ItemAnalysis,
  images: UploadedImage[]
): ListingDraft {
  const now = new Date().toISOString();
  return {
    id: genId("draft"),
    imageUrls: images.map((i) => i.dataUrl),
    itemName: analysis.itemName,
    category: analysis.category,
    brand: analysis.brand,
    model: analysis.model,
    conditionEstimate: analysis.conditionEstimate,
    priceSuggestions: analysis.priceSuggestions,
    recommendedMarketplace: analysis.recommendedMarketplace,
    title: analysis.listing.title,
    description: analysis.listing.description,
    keywords: analysis.listing.keywords,
    photoTips: analysis.listing.photoTips,
    confidence: {
      identity: analysis.identityConfidence,
      pricing: analysis.pricingConfidence,
    },
    riskFlags: analysis.riskFlags,
    disclaimer: analysis.disclaimer,
    createdAt: now,
    updatedAt: now,
  };
}

// ---------------------------------------------------------------------------
// Pending result handoff (sessionStorage): scan page -> results page
// ---------------------------------------------------------------------------

export interface PendingResult {
  id: string;
  analysis: ItemAnalysis;
  images: UploadedImage[];
  source: string;
  createdAt: string;
}

export function setPendingResult(p: PendingResult): void {
  if (!isBrowser()) return;
  window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(p));
}

export function getPendingResult(): PendingResult | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as PendingResult) : null;
  } catch {
    return null;
  }
}

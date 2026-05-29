import type { ConditionEstimate, Marketplace } from "./types";

/** Generate a reasonably-unique id without pulling in a dependency. */
export function genId(prefix = "rc"): string {
  const rnd = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rnd}`;
}

/** Format a number as USD with no cents. */
export function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

/** Human-readable label for a condition enum value. */
export function conditionLabel(c: ConditionEstimate): string {
  const map: Record<ConditionEstimate, string> = {
    new: "New",
    like_new: "Like new",
    good: "Good",
    fair: "Fair",
    poor: "Poor",
    unknown: "Unknown",
  };
  return map[c] ?? "Unknown";
}

/** Format an ISO date as a short, friendly string. */
export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

/** Clamp a number into [min, max]. */
export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * Build a plain-text "full listing" blob suitable for pasting into any
 * marketplace composer.
 */
export function buildFullListing(args: {
  title: string;
  description: string;
  keywords: string[];
  price: number;
  marketplace: Marketplace;
}): string {
  const { title, description, keywords, price, marketplace } = args;
  const tags = keywords.length ? `\n\nTags: ${keywords.join(", ")}` : "";
  return [
    title,
    "",
    `Price: ${formatUsd(price)} (${marketplace})`,
    "",
    description.trim(),
    tags,
  ]
    .join("\n")
    .trim();
}

/** Copy text to the clipboard, with a legacy fallback. Returns success. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

"use client";

import Link from "next/link";
import type { ListingDraft } from "@/lib/types";
import { formatDate, formatUsd } from "@/lib/utils";
import CopyButton from "./CopyButton";
import { buildFullListing } from "@/lib/utils";

interface DraftCardProps {
  draft: ListingDraft;
  onDelete: (id: string) => void;
}

/** Compact card for the saved-drafts list. */
export default function DraftCard({ draft, onDelete }: DraftCardProps) {
  const full = buildFullListing({
    title: draft.title,
    description: draft.description,
    keywords: draft.keywords,
    price: draft.priceSuggestions.fairMarketPrice,
    marketplace: draft.recommendedMarketplace.primary,
  });

  return (
    <div className="rc-card flex flex-col overflow-hidden">
      <div className="flex gap-3 p-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-neutral-100">
          {draft.imageUrls[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={draft.imageUrls[0]}
              alt={draft.itemName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="grid h-full place-items-center text-2xl">📦</div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <Link
            href={`/results/${draft.id}`}
            className="line-clamp-2 font-bold leading-snug hover:underline"
          >
            {draft.title || draft.itemName}
          </Link>
          <p className="mt-0.5 text-sm text-neutral-500">
            {draft.category}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="font-extrabold text-cash-700">
              {formatUsd(draft.priceSuggestions.sellFastPrice)}–
              {formatUsd(draft.priceSuggestions.highAskPrice)}
            </span>
            <span className="rc-chip py-0.5 text-xs">
              {draft.recommendedMarketplace.primary}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-neutral-100 px-3 py-2">
        <span className="text-xs text-neutral-400">
          {formatDate(draft.createdAt)}
        </span>
        <div className="flex gap-1.5">
          <Link
            href={`/results/${draft.id}`}
            className="rounded-xl px-3 py-1.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
          >
            Open
          </Link>
          <CopyButton
            text={full}
            label="Copy"
            className="px-3 py-1.5 text-sm"
          />
          <button
            onClick={() => onDelete(draft.id)}
            className="rounded-xl px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

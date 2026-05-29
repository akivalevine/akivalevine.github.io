"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ItemAnalysis } from "@/lib/types";
import {
  draftFromAnalysis,
  getDraft,
  saveDraft,
} from "@/lib/storage";
import { conditionLabel } from "@/lib/utils";
import ConfidenceBadge from "./ConfidenceBadge";
import PriceRangeCard from "./PriceRangeCard";
import MarketplaceRecommendation from "./MarketplaceRecommendation";
import ListingDraftEditor from "./ListingDraftEditor";

interface ResultCardProps {
  analysis: ItemAnalysis;
  imageUrls: string[];
  source: string;
  /** If present, this result is backed by an existing saved draft. */
  draftId?: string;
}

/**
 * The "satisfying result screen": image gallery + identity + price range +
 * marketplace + editable listing, with save / copy / analyze-again actions.
 */
export default function ResultCard({
  analysis,
  imageUrls,
  source,
  draftId,
}: ResultCardProps) {
  const router = useRouter();
  const [title, setTitle] = useState(analysis.listing.title);
  const [description, setDescription] = useState(analysis.listing.description);
  const [savedId, setSavedId] = useState<string | null>(draftId ?? null);
  const [justSaved, setJustSaved] = useState(false);

  const lowConfidence = analysis.identityConfidence < 0.5;
  const blocked = analysis.riskFlags.safetyFlag;

  function handleSave() {
    // Reuse the existing draft id when editing one; otherwise create new.
    const base = savedId ? getDraft(savedId) : null;
    const draft = base
      ? { ...base }
      : draftFromAnalysis(analysis, imageUrls.map((u, i) => ({
          id: `img_${i}`,
          dataUrl: u,
          name: `photo-${i + 1}`,
        })));

    // Apply edits the user made on this screen.
    draft.title = title;
    draft.description = description;

    const saved = saveDraft(draft);
    setSavedId(saved.id);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  }

  return (
    <div className="rc-rise flex flex-col gap-4">
      {/* Safety block banner */}
      {blocked && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
          <p className="font-bold">⚠️ This item can&apos;t be appraised here</p>
          <p className="mt-1 text-sm">
            {analysis.riskFlags.notes.join(" ") ||
              "This item appears to be prohibited, dangerous, or restricted. RoomCash won't generate a sales listing for it."}
          </p>
        </div>
      )}

      {/* Source / mock notice */}
      {source === "mock" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <span className="font-semibold">Mock mode:</span> these results were
          generated without analyzing your photos. Add an{" "}
          <code className="rounded bg-amber-100 px-1">ANTHROPIC_API_KEY</code>{" "}
          or <code className="rounded bg-amber-100 px-1">OPENAI_API_KEY</code>{" "}
          for real, photo-based results.
        </div>
      )}

      {/* Low confidence warning */}
      {lowConfidence && !blocked && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <span className="font-semibold">Low confidence:</span> we&apos;re not
          sure exactly what this is. Add clearer photos and any brand tags,
          labels, serial numbers, or model markings to improve the estimate.
        </div>
      )}

      {/* Identity header */}
      <div className="rc-card overflow-hidden">
        <div className="grid gap-0 sm:grid-cols-[200px_1fr]">
          {/* Image gallery */}
          <div className="bg-neutral-100">
            {imageUrls[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrls[0]}
                alt={analysis.itemName}
                className="h-full max-h-64 w-full object-cover sm:max-h-none"
              />
            ) : (
              <div className="grid h-48 place-items-center text-4xl">📦</div>
            )}
            {imageUrls.length > 1 && (
              <div className="flex gap-1 p-2">
                {imageUrls.slice(1, 3).map((u, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={u}
                    alt=""
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Identity details */}
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <ConfidenceBadge value={analysis.identityConfidence} label="ID" />
              <span className="rc-chip">{conditionLabel(analysis.conditionEstimate)}</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold leading-tight">
              {analysis.itemName}
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              {analysis.category}
              {analysis.subcategory ? ` · ${analysis.subcategory}` : ""}
            </p>
            {(analysis.brand || analysis.model) && (
              <p className="mt-1 text-sm text-neutral-500">
                {[analysis.brand, analysis.model].filter(Boolean).join(" ")}
              </p>
            )}
            {analysis.conditionNotes.length > 0 && (
              <ul className="mt-3 list-disc space-y-0.5 pl-5 text-sm text-neutral-600">
                {analysis.conditionNotes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {!blocked && (
        <>
          <PriceRangeCard
            prices={analysis.priceSuggestions}
            pricingConfidence={analysis.pricingConfidence}
          />

          <MarketplaceRecommendation rec={analysis.recommendedMarketplace} />

          <ListingDraftEditor
            title={title}
            description={description}
            keywords={analysis.listing.keywords}
            photoTips={analysis.listing.photoTips}
            fairPrice={analysis.priceSuggestions.fairMarketPrice}
            marketplace={analysis.recommendedMarketplace.primary}
            onTitleChange={setTitle}
            onDescriptionChange={setDescription}
          />
        </>
      )}

      {/* Disclaimer */}
      <p className="px-1 text-xs text-neutral-500">{analysis.disclaimer}</p>

      {/* Actions */}
      <div className="sticky bottom-4 z-10 flex flex-wrap gap-2 rounded-2xl border border-neutral-200 bg-white/90 p-3 shadow-card backdrop-blur">
        {!blocked && (
          <button onClick={handleSave} className="rc-btn-cash flex-1 sm:flex-none">
            {justSaved ? "✓ Saved" : savedId ? "Update draft" : "Save draft"}
          </button>
        )}
        {savedId && (
          <Link href="/drafts" className="rc-btn-ghost flex-1 sm:flex-none">
            View drafts
          </Link>
        )}
        <button
          onClick={() => router.push("/scan")}
          className="rc-btn-primary flex-1 sm:flex-none"
        >
          Analyze another item
        </button>
      </div>
    </div>
  );
}

"use client";

import CopyButton from "./CopyButton";
import type { Marketplace } from "@/lib/types";
import { buildFullListing } from "@/lib/utils";

interface ListingDraftEditorProps {
  title: string;
  description: string;
  keywords: string[];
  photoTips: string[];
  /** Used to compose the "copy full listing" blob. */
  fairPrice: number;
  marketplace: Marketplace;
  onTitleChange: (v: string) => void;
  onDescriptionChange: (v: string) => void;
  /** Hide photo tips when rendering inside a tight draft editor. */
  showPhotoTips?: boolean;
}

/** Editable listing copy (title + description) with copy-to-clipboard actions. */
export default function ListingDraftEditor({
  title,
  description,
  keywords,
  photoTips,
  fairPrice,
  marketplace,
  onTitleChange,
  onDescriptionChange,
  showPhotoTips = true,
}: ListingDraftEditorProps) {
  const fullListing = buildFullListing({
    title,
    description,
    keywords,
    price: fairPrice,
    marketplace,
  });

  return (
    <div className="rc-card p-5">
      <h3 className="mb-3 font-bold">Your ready-to-post listing</h3>

      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Title
      </label>
      <input
        className="rc-input"
        value={title}
        maxLength={140}
        onChange={(e) => onTitleChange(e.target.value)}
      />

      <label className="mb-1 mt-4 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Description
      </label>
      <textarea
        className="rc-input min-h-[160px] resize-y"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
      />

      {keywords.length > 0 && (
        <div className="mt-4">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Keywords / hashtags
          </div>
          <div className="flex flex-wrap gap-2">
            {keywords.map((k) => (
              <span key={k} className="rc-chip">
                #{k.replace(/^#/, "")}
              </span>
            ))}
          </div>
        </div>
      )}

      {showPhotoTips && photoTips.length > 0 && (
        <div className="mt-4 rounded-2xl bg-neutral-50 p-4">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            📷 Photo tips to sell faster
          </div>
          <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-700">
            {photoTips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <CopyButton text={title} label="Copy title" />
        <CopyButton text={description} label="Copy description" />
        <CopyButton text={fullListing} label="Copy full listing" variant="primary" />
      </div>
    </div>
  );
}

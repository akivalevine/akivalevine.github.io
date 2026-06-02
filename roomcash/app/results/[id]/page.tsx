"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ResultCard from "@/components/ResultCard";
import type { ItemAnalysis } from "@/lib/types";
import { getDraft, getPendingResult } from "@/lib/storage";

interface LoadedResult {
  analysis: ItemAnalysis;
  imageUrls: string[];
  source: string;
  draftId?: string;
}

export default function ResultsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [state, setState] = useState<
    { status: "loading" } | { status: "ready"; data: LoadedResult } | { status: "missing" }
  >({ status: "loading" });

  useEffect(() => {
    if (!id) {
      setState({ status: "missing" });
      return;
    }

    // 1) A freshly-analyzed result handed off from the scan page.
    const pending = getPendingResult();
    if (pending && pending.id === id) {
      setState({
        status: "ready",
        data: {
          analysis: pending.analysis,
          imageUrls: pending.images.map((i) => i.dataUrl),
          source: pending.source,
        },
      });
      return;
    }

    // 2) An existing saved draft opened from the drafts list.
    const draft = getDraft(id);
    if (draft) {
      const analysis: ItemAnalysis = {
        itemName: draft.itemName,
        category: draft.category,
        subcategory: null,
        brand: draft.brand,
        model: draft.model,
        conditionEstimate: draft.conditionEstimate,
        conditionNotes: [],
        identityConfidence: draft.confidence.identity,
        pricingConfidence: draft.confidence.pricing,
        priceSuggestions: draft.priceSuggestions,
        recommendedMarketplace: draft.recommendedMarketplace,
        listing: {
          title: draft.title,
          description: draft.description,
          keywords: draft.keywords,
          photoTips: draft.photoTips,
        },
        riskFlags: draft.riskFlags,
        disclaimer: draft.disclaimer,
      };
      setState({
        status: "ready",
        data: {
          analysis,
          imageUrls: draft.imageUrls,
          source: "saved",
          draftId: draft.id,
        },
      });
      return;
    }

    setState({ status: "missing" });
  }, [id]);

  if (state.status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-neutral-500">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700" />
        <p className="mt-3 text-sm">Loading result…</p>
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <div className="text-4xl">🤔</div>
        <h1 className="mt-3 text-2xl font-bold">Result not found</h1>
        <p className="mt-1 text-neutral-600">
          This result may have expired (results are kept only in this browser
          tab). Try scanning the item again.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/scan" className="rc-btn-cash">
            Scan an item
          </Link>
          <Link href="/drafts" className="rc-btn-ghost">
            My drafts
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <ResultCard
        analysis={state.data.analysis}
        imageUrls={state.data.imageUrls}
        source={state.data.source}
        draftId={state.data.draftId}
      />
    </div>
  );
}

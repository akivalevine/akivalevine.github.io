"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DraftCard from "@/components/DraftCard";
import type { ListingDraft } from "@/lib/types";
import { deleteDraft, listDrafts } from "@/lib/storage";

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<ListingDraft[] | null>(null);

  useEffect(() => {
    setDrafts(listDrafts());
  }, []);

  function handleDelete(id: string) {
    if (!window.confirm("Delete this draft? This can't be undone.")) return;
    deleteDraft(id);
    setDrafts(listDrafts());
  }

  // Loading
  if (drafts === null) {
    return (
      <div className="flex justify-center py-24 text-neutral-500">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-2">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">My drafts</h1>
          <p className="mt-1 text-neutral-600">
            {drafts.length} saved {drafts.length === 1 ? "listing" : "listings"} ·
            stored in this browser
          </p>
        </div>
        <Link href="/scan" className="rc-btn-cash hidden sm:inline-flex">
          Scan an item
        </Link>
      </div>

      {/* Empty state */}
      {drafts.length === 0 ? (
        <div className="rc-card flex flex-col items-center py-16 text-center">
          <div className="text-5xl">🗂️</div>
          <h2 className="mt-4 text-xl font-bold">No drafts yet</h2>
          <p className="mt-1 max-w-sm text-neutral-600">
            Scan something you own and save the listing here. Your room has
            money in it — let&apos;s find it.
          </p>
          <Link href="/scan" className="rc-btn-cash mt-6">
            Scan your first item
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {drafts.map((d) => (
            <DraftCard key={d.id} draft={d} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Note about local storage */}
      <p className="text-center text-xs text-neutral-400">
        Drafts live only in this browser. Clearing site data removes them.
        {" "}
        {/* TODO(phase2): sync drafts to Supabase so they persist across devices. */}
        Cross-device sync is coming soon.
      </p>
    </div>
  );
}

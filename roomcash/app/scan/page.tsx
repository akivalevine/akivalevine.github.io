"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UploadBox from "@/components/UploadBox";
import type {
  AnalyzeResponse,
  UploadedImage,
  UserNotes,
} from "@/lib/types";
import { setPendingResult } from "@/lib/storage";
import { genId } from "@/lib/utils";

export default function ScanPage() {
  const router = useRouter();
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [notes, setNotes] = useState<UserNotes>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = images.length > 0 && !loading;

  async function handleAnalyze() {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          images: images.map((i) => i.dataUrl),
          notes,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const data = (await res.json()) as AnalyzeResponse;
      const id = genId("res");
      setPendingResult({
        id,
        analysis: data.analysis,
        images,
        source: data.source,
        createdAt: new Date().toISOString(),
      });
      router.push(`/results/${id}`);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong. Please try again."
      );
      setLoading(false);
    }
  }

  function updateNote(key: keyof UserNotes, value: string) {
    setNotes((n) => ({ ...n, [key]: value }));
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 py-2">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Scan an item
        </h1>
        <p className="mt-1 text-neutral-600">
          Add 1–3 photos. Notes are optional but improve accuracy.
        </p>
      </div>

      <UploadBox images={images} onChange={setImages} max={3} />

      {/* Optional notes */}
      <div className="rc-card p-5">
        <h2 className="mb-3 font-bold">Add details (optional)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Condition"
            placeholder="e.g. like new, light scratches"
            value={notes.condition ?? ""}
            onChange={(v) => updateNote("condition", v)}
          />
          <Field
            label="Brand / model"
            placeholder="e.g. Sony WH-1000XM4"
            value={notes.brandModel ?? ""}
            onChange={(v) => updateNote("brandModel", v)}
          />
          <Field
            label="Included accessories"
            placeholder="e.g. box, charger, cables"
            value={notes.accessories ?? ""}
            onChange={(v) => updateNote("accessories", v)}
          />
          <Field
            label="Location / country"
            placeholder="e.g. United States"
            value={notes.location ?? ""}
            onChange={(v) => updateNote("location", v)}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        onClick={handleAnalyze}
        disabled={!canSubmit}
        className="rc-btn-cash w-full py-4 text-lg"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <Spinner /> Finding resale value…
          </span>
        ) : (
          "Find resale value"
        )}
      </button>

      {images.length === 0 && (
        <p className="text-center text-sm text-neutral-500">
          Add at least one photo to continue.
        </p>
      )}
    </div>
  );
}

function Field({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
        {label}
      </span>
      <input
        className="rc-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function Spinner() {
  return (
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
  );
}

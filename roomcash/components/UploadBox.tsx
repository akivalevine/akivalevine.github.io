"use client";

import { useRef, useState } from "react";
import type { UploadedImage } from "@/lib/types";
import { genId } from "@/lib/utils";

interface UploadBoxProps {
  images: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  max?: number;
}

const MAX_BYTES = 8 * 1024 * 1024; // 8MB per file guard

/** Drag/drop + tap-to-capture image uploader. Holds images as data URLs. */
export default function UploadBox({
  images,
  onChange,
  max = 3,
}: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function readFile(file: File): Promise<UploadedImage> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve({
          id: genId("img"),
          dataUrl: String(reader.result),
          name: file.name,
          size: file.size,
          mimeType: file.type,
        });
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const incoming = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (incoming.length === 0) {
      setError("Please choose image files.");
      return;
    }

    const tooBig = incoming.find((f) => f.size > MAX_BYTES);
    if (tooBig) {
      setError(`"${tooBig.name}" is over 8MB. Try a smaller photo.`);
      return;
    }

    const remaining = max - images.length;
    if (remaining <= 0) {
      setError(`You can add up to ${max} photos.`);
      return;
    }

    try {
      const read = await Promise.all(
        incoming.slice(0, remaining).map(readFile)
      );
      onChange([...images, ...read]);
    } catch {
      setError("Could not read one of those files. Try again.");
    }
  }

  function removeAt(id: string) {
    onChange(images.filter((i) => i.id !== id));
  }

  const full = images.length >= max;

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !full && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !full) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition ${
          dragging
            ? "border-cash-500 bg-cash-50"
            : "border-neutral-300 bg-white hover:border-neutral-400"
        } ${full ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <div className="text-3xl">📸</div>
        <p className="mt-2 font-semibold">
          {full ? "Maximum photos added" : "Tap to take or upload a photo"}
        </p>
        <p className="mt-1 text-sm text-neutral-500">
          Up to {max} photos · drag & drop works too
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {images.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {images.map((img) => (
            <div
              key={img.id}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.dataUrl}
                alt={img.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeAt(img.id);
                }}
                className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white opacity-90 transition hover:bg-black"
                aria-label={`Remove ${img.name}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { copyToClipboard } from "@/lib/utils";

interface CopyButtonProps {
  text: string;
  label: string;
  variant?: "primary" | "ghost" | "cash";
  className?: string;
}

/** Button that copies `text` to the clipboard and shows a transient "Copied!". */
export default function CopyButton({
  text,
  label,
  variant = "ghost",
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const base =
    variant === "primary"
      ? "rc-btn-primary"
      : variant === "cash"
      ? "rc-btn-cash"
      : "rc-btn-ghost";

  async function handleClick() {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`${base} ${className}`}
      aria-live="polite"
    >
      {copied ? "✓ Copied!" : label}
    </button>
  );
}

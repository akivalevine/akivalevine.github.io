interface ConfidenceBadgeProps {
  /** 0..1 confidence value. */
  value: number;
  label?: string;
}

/** Color-coded badge for a 0..1 confidence score. */
export default function ConfidenceBadge({ value, label }: ConfidenceBadgeProps) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const tier =
    pct >= 70 ? "high" : pct >= 45 ? "med" : "low";

  const styles: Record<string, string> = {
    high: "bg-cash-50 text-cash-700 ring-cash-200",
    med: "bg-amber-50 text-amber-700 ring-amber-200",
    low: "bg-red-50 text-red-700 ring-red-200",
  };
  const dot: Record<string, string> = {
    high: "bg-cash-500",
    med: "bg-amber-500",
    low: "bg-red-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[tier]}`}
      title={`${label ?? "Confidence"}: ${pct}%`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot[tier]}`} />
      {label ? `${label} ` : ""}
      {pct}%
    </span>
  );
}

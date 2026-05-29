import type { PriceSuggestions } from "@/lib/types";
import { formatUsd } from "@/lib/utils";

interface PriceRangeCardProps {
  prices: PriceSuggestions;
  pricingConfidence: number;
}

/** Three-tier resale price display with the fair price emphasized. */
export default function PriceRangeCard({
  prices,
  pricingConfidence,
}: PriceRangeCardProps) {
  const tiers = [
    {
      key: "fast",
      label: "Sell fast",
      sub: "Move it quickly",
      value: prices.sellFastPrice,
      accent: false,
    },
    {
      key: "fair",
      label: "Fair price",
      sub: "Realistic market value",
      value: prices.fairMarketPrice,
      accent: true,
    },
    {
      key: "high",
      label: "High ask",
      sub: "Optimistic anchor",
      value: prices.highAskPrice,
      accent: false,
    },
  ];

  return (
    <div className="rc-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold">Estimated resale range</h3>
        <span className="text-xs text-neutral-500">
          Pricing confidence {Math.round(pricingConfidence * 100)}%
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {tiers.map((t) => (
          <div
            key={t.key}
            className={`rounded-2xl p-3 text-center sm:p-4 ${
              t.accent
                ? "bg-cash-600 text-white shadow-card"
                : "bg-neutral-100 text-neutral-900"
            }`}
          >
            <div
              className={`text-xs font-semibold uppercase tracking-wide ${
                t.accent ? "text-cash-50" : "text-neutral-500"
              }`}
            >
              {t.label}
            </div>
            <div className="mt-1 text-xl font-extrabold sm:text-2xl">
              {formatUsd(t.value)}
            </div>
            <div
              className={`mt-0.5 text-[11px] ${
                t.accent ? "text-cash-50/90" : "text-neutral-500"
              }`}
            >
              {t.sub}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

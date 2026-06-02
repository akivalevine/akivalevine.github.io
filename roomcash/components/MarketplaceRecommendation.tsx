import type { MarketplaceRecommendation as Rec } from "@/lib/types";

interface Props {
  rec: Rec;
}

/** Emoji per known marketplace, for a little visual flavor. */
const ICONS: Record<string, string> = {
  ebay: "🛒",
  "facebook marketplace": "📘",
  mercari: "📦",
  poshmark: "👗",
  depop: "🧥",
  offerup: "📍",
  stockx: "👟",
  rebag: "👜",
};

function iconFor(name: string): string {
  return ICONS[name.toLowerCase()] ?? "🏪";
}

/** Recommended marketplace card with reason + secondary options. */
export default function MarketplaceRecommendation({ rec }: Props) {
  return (
    <div className="rc-card p-5">
      <h3 className="mb-3 font-bold">Where to sell it</h3>

      <div className="flex items-center gap-3 rounded-2xl bg-cash-50 p-4">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-white text-2xl shadow-sm">
          {iconFor(rec.primary)}
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-cash-700">
            Best marketplace
          </div>
          <div className="text-lg font-extrabold">{rec.primary}</div>
        </div>
      </div>

      {rec.reason && (
        <p className="mt-3 text-sm text-neutral-600">{rec.reason}</p>
      )}

      {rec.secondary.length > 0 && (
        <div className="mt-4">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Also worth trying
          </div>
          <div className="flex flex-wrap gap-2">
            {rec.secondary.map((m) => (
              <span key={m} className="rc-chip">
                <span className="mr-1">{iconFor(m)}</span>
                {m}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

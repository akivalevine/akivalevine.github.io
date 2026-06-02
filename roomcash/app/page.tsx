import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16 py-6">
      {/* Hero */}
      <section className="rc-rise flex flex-col items-center text-center">
        <span className="rc-chip mb-5 bg-cash-50 text-cash-700">
          📷 Photo → 💵 resale value, instantly
        </span>
        <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          Your room has money in it.{" "}
          <span className="text-cash-600">Scan it.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-neutral-600 sm:text-xl">
          Take a photo of anything you own and get a resale price, the best
          marketplace, and a ready-to-post listing.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Link href="/scan" className="rc-btn-cash w-full px-8 py-4 text-lg sm:w-auto">
            Scan an item
          </Link>
          <Link href="/drafts" className="rc-btn-ghost w-full px-8 py-4 text-lg sm:w-auto">
            View my drafts
          </Link>
        </div>
        <p className="mt-4 text-sm text-neutral-500">
          No sign-up needed. Works in your browser.
        </p>
      </section>

      {/* How it works */}
      <section className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <div key={s.title} className="rc-card p-6">
            <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-neutral-900 text-sm font-bold text-white">
              {i + 1}
            </div>
            <h3 className="text-lg font-bold">{s.title}</h3>
            <p className="mt-1 text-sm text-neutral-600">{s.body}</p>
          </div>
        ))}
      </section>

      {/* Value props */}
      <section className="rc-card overflow-hidden">
        <div className="grid gap-px bg-neutral-100 sm:grid-cols-3">
          {PROPS.map((p) => (
            <div key={p.title} className="bg-white p-6">
              <div className="text-2xl">{p.emoji}</div>
              <h3 className="mt-2 font-bold">{p.title}</h3>
              <p className="mt-1 text-sm text-neutral-600">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="rc-card bg-neutral-900 p-10 text-center text-white">
        <h2 className="text-3xl font-extrabold tracking-tight">
          Before you donate it, scan it.
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-neutral-300">
          Turn clutter into cash. The AI writes the listing for you.
        </p>
        <Link href="/scan" className="rc-btn-cash mt-6 px-8 py-4 text-lg">
          Scan an item
        </Link>
      </section>
    </div>
  );
}

const STEPS = [
  {
    title: "Snap a photo",
    body: "Upload or take 1–3 pictures of anything you own. Add notes if you want.",
  },
  {
    title: "AI appraises it",
    body: "We identify the item, estimate condition, and pull a realistic resale range.",
  },
  {
    title: "Post & get paid",
    body: "Get a ready-to-post title, description, and the best marketplace. Copy & go.",
  },
];

const PROPS = [
  {
    emoji: "💵",
    title: "Know what it's worth",
    body: "Conservative sell-fast, fair, and high-ask prices — never a fake exact number.",
  },
  {
    emoji: "🏪",
    title: "Best place to sell",
    body: "eBay, Facebook, Mercari, Poshmark, Depop, OfferUp — matched to your item.",
  },
  {
    emoji: "✍️",
    title: "Listing written for you",
    body: "Title, description, and keywords ready to paste. Save drafts for later.",
  },
];

import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "RoomCash — Your room has money in it.",
  description:
    "Take a photo of anything you own and get a resale price, the best marketplace, and a ready-to-post listing.",
};

export const viewport: Viewport = {
  themeColor: "#039855",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-50 text-neutral-900">
        <header className="sticky top-0 z-20 border-b border-neutral-200/70 bg-white/80 backdrop-blur">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-cash-600 text-white">
                $
              </span>
              <span className="text-lg">RoomCash</span>
            </Link>
            <div className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/drafts"
                className="rounded-xl px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
              >
                My drafts
              </Link>
              <Link href="/scan" className="rc-btn-cash px-4 py-2 text-sm">
                Scan an item
              </Link>
            </div>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6">{children}</main>

        <footer className="border-t border-neutral-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-6 text-center text-xs text-neutral-500">
            RoomCash gives estimates only. Actual sale price depends on
            condition, demand, shipping, fees, and buyer interest.
          </div>
        </footer>
      </body>
    </html>
  );
}

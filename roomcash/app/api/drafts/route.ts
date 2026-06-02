import { NextResponse } from "next/server";

// ----------------------------------------------------------------------------
// Drafts API — STUB for the MVP.
//
// In the MVP, drafts are stored client-side in localStorage (see lib/storage.ts)
// so there is no server persistence and no auth. This route exists as the seam
// for Phase 2, when drafts move to Supabase.
//
// TODO(phase2): Wire these handlers to Supabase (auth'd user -> drafts table).
//   GET  /api/drafts        -> list current user's drafts
//   POST /api/drafts        -> create/update a draft
//   DELETE /api/drafts?id=  -> delete a draft
// ----------------------------------------------------------------------------

export const runtime = "nodejs";

const NOT_IMPLEMENTED = {
  error:
    "Server-side drafts are not enabled in the MVP. Drafts are stored in your browser (localStorage). Server storage arrives in Phase 2 with Supabase.",
};

export async function GET() {
  return NextResponse.json(NOT_IMPLEMENTED, { status: 501 });
}

export async function POST() {
  return NextResponse.json(NOT_IMPLEMENTED, { status: 501 });
}

export async function DELETE() {
  return NextResponse.json(NOT_IMPLEMENTED, { status: 501 });
}

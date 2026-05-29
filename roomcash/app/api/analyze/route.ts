import { NextResponse } from "next/server";
import { analyzeItemFromImages } from "@/lib/ai";
import type { AnalyzeRequest, AnalyzeResponse } from "@/lib/types";

// Vision analysis can take a few seconds; run on the Node runtime.
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  let body: AnalyzeRequest;
  try {
    body = (await req.json()) as AnalyzeRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const images = Array.isArray(body.images) ? body.images.filter(Boolean) : [];
  if (images.length === 0) {
    return NextResponse.json(
      { error: "At least one image is required." },
      { status: 400 }
    );
  }
  if (images.length > 3) {
    return NextResponse.json(
      { error: "A maximum of 3 images is allowed." },
      { status: 400 }
    );
  }

  try {
    const { analysis, source } = await analyzeItemFromImages({
      images,
      notes: body.notes,
    });
    const payload: AnalyzeResponse = { analysis, source };
    return NextResponse.json(payload);
  } catch (err) {
    console.error("[/api/analyze] unexpected error:", err);
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}

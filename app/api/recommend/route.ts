import { NextResponse } from "next/server";
import { getRecommendation } from "@/lib/claude";
import type { Food } from "@/lib/types";

// Anthropic SDK needs the Node runtime.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const likes: Food[] = Array.isArray(body?.likes) ? body.likes : [];
    const passes: Food[] = Array.isArray(body?.passes) ? body.passes : [];
    const recommendation = await getRecommendation(likes, passes);
    return NextResponse.json(recommendation);
  } catch (err) {
    console.error("/api/recommend error:", err);
    return NextResponse.json(
      {
        dish: "Margherita Pizza",
        emoji: "🍕",
        reason:
          "Something hiccuped on our end, but pizza is the universal safe bet. Grab a classic Margherita and you can't go wrong.",
      },
      { status: 200 },
    );
  }
}

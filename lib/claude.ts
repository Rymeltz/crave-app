import Anthropic from "@anthropic-ai/sdk";
import type { Food, Recommendation, TasteProfile } from "./types";
import { buildProfile, profileToPromptText } from "./taste";

const MODEL = "claude-sonnet-4-6";

const SYSTEM_PROMPT = `You are Crave, a bold and decisive food-recommendation engine.
A user swiped through food cards, and we built a structured taste profile from what they
liked and passed on. Use the FULL profile — not just the liked dishes — to recommend exactly
ONE specific dish they should eat tonight. Name a real, orderable dish (e.g. "Spicy Miso Ramen"),
never a vague category. Respect the avoided traits strictly: if a trait is on the avoid list,
do not recommend a dish with that trait.

Respond with ONLY a JSON object, no markdown fences or extra prose, in this exact shape:
{"dish": string, "emoji": string, "reason": string}

- "dish": the specific dish name (2-5 words).
- "emoji": a single food emoji that fits the dish.
- "reason": exactly two sentences. Direct, fun, a little bold. Reference their taste profile.`;

/**
 * Recommend a dish from the user's likes + passes. Builds a taste profile and
 * sends it to Claude; falls back to a deterministic local pick if there's no
 * API key or the call fails, so the app always returns a usable result.
 */
export async function getRecommendation(
  likes: Food[],
  passes: Food[],
): Promise<Recommendation> {
  const safeLikes = Array.isArray(likes) ? likes : [];
  const safePasses = Array.isArray(passes) ? passes : [];
  const profile = buildProfile(safeLikes, safePasses);

  if (safeLikes.length === 0 && safePasses.length === 0) {
    return localFallback(profile);
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return localFallback(profile);
  }

  try {
    const client = new Anthropic({ apiKey });

    const profileText = profileToPromptText(profile);
    const avoid = profile.avoidedTags.join(", ") || "none";

    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 400,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Based on this taste profile:\n${profileText}\n\nRecommend ONE specific dish they should eat tonight. Avoid anything with these traits: ${avoid}. Be specific — name a real dish, not a category.`,
        },
      ],
    });

    const text = message.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("");

    const parsed = parseRecommendation(text);
    return parsed ?? localFallback(profile);
  } catch (err) {
    console.error("Claude recommendation failed, using local fallback:", err);
    return localFallback(profile);
  }
}

/** Tolerant JSON extraction — handles clean JSON or JSON embedded in stray text. */
function parseRecommendation(text: string): Recommendation | null {
  const candidates: string[] = [];
  const trimmed = text.trim();
  candidates.push(trimmed);

  const match = trimmed.match(/\{[\s\S]*\}/);
  if (match) candidates.push(match[0]);

  for (const c of candidates) {
    try {
      const obj = JSON.parse(c);
      if (
        obj &&
        typeof obj.dish === "string" &&
        typeof obj.reason === "string"
      ) {
        return {
          dish: obj.dish.trim(),
          emoji:
            typeof obj.emoji === "string" && obj.emoji.trim()
              ? obj.emoji.trim()
              : "🍽️",
          reason: obj.reason.trim(),
        };
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

/** Deterministic recommendation derived from the taste profile's top cuisine. */
function localFallback(profile: TasteProfile): Recommendation {
  const topCuisine = profile.topCuisines[0];
  const topFlavor = profile.topTags[0];

  if (!topCuisine) {
    return {
      dish: "Margherita Pizza",
      emoji: "🍕",
      reason:
        "Your swipes didn't lean any one way, so we're going with the undefeated crowd-pleaser. A bubbling Margherita never misses — go get a slice.",
    };
  }

  const pick = CUISINE_PICKS[topCuisine] ?? {
    dish: profile.liked[0] ?? "Margherita Pizza",
    emoji: "🍽️",
  };

  const flavorPhrase = topFlavor ? `${topFlavor} ` : "";
  const likedExample = profile.liked[0] ? ` like ${profile.liked[0]}` : "";

  return {
    dish: pick.dish,
    emoji: pick.emoji,
    reason: `You kept craving ${flavorPhrase}${topCuisine.toLowerCase()} picks${likedExample}. Tonight is a ${pick.dish} night — order it and thank yourself later.`,
  };
}

const CUISINE_PICKS: Record<string, { dish: string; emoji: string }> = {
  American: { dish: "Double Bacon Smash Burger", emoji: "🍔" },
  Italian: { dish: "Truffle Mushroom Pizza", emoji: "🍕" },
  Mexican: { dish: "Al Pastor Tacos", emoji: "🌮" },
  Japanese: { dish: "Tonkotsu Ramen", emoji: "🍜" },
  Chinese: { dish: "Soup Dumplings", emoji: "🥟" },
  Korean: { dish: "Gochujang Fried Chicken", emoji: "🍗" },
  Thai: { dish: "Drunken Noodles", emoji: "🍤" },
  Indian: { dish: "Butter Chicken with Garlic Naan", emoji: "🍛" },
  Mediterranean: { dish: "Falafel Mezze Plate", emoji: "🧆" },
  "Middle Eastern": { dish: "Chicken Shawarma Wrap", emoji: "🌯" },
  Vietnamese: { dish: "Beef Pho", emoji: "🍲" },
  Ethiopian: { dish: "Doro Wat with Injera", emoji: "🍗" },
  Spanish: { dish: "Seafood Paella", emoji: "🥘" },
  French: { dish: "Steak Frites", emoji: "🥩" },
  Caribbean: { dish: "Jerk Chicken Plate", emoji: "🍗" },
  Peruvian: { dish: "Lomo Saltado", emoji: "🥩" },
  Hawaiian: { dish: "Ahi Poke Bowl", emoji: "🥢" },
  Brazilian: { dish: "Açaí Bowl", emoji: "🍇" },
};

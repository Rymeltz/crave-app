import type { Food, TasteProfile } from "./types";

// Each swipe adjusts the score of every tag on that card.
const LIKE_POINTS = 2;
const PASS_POINTS = -1;

type Scores = Record<string, number>;

/** Coarse region for the "X-leaning" descriptor on the results screen. */
const REGION: Record<string, string> = {
  American: "American",
  Italian: "European",
  Mexican: "Latin",
  Japanese: "Asian",
  Chinese: "Asian",
  Korean: "Asian",
  Thai: "Asian",
  Vietnamese: "Asian",
  Indian: "South Asian",
  Mediterranean: "Mediterranean",
  "Middle Eastern": "Middle Eastern",
  Ethiopian: "African",
  Spanish: "European",
  French: "European",
  Caribbean: "Caribbean",
  Peruvian: "Latin",
  Hawaiian: "Pacific",
  Brazilian: "Latin",
};

// Tags that read as a "flavor" for the first results-screen descriptor.
const FLAVOR_TAGS = new Set([
  "spicy", "mild", "savory", "sweet", "umami", "fresh", "rich", "comfort",
  "smoky", "tangy", "bold", "creamy", "crispy", "brothy", "delicate", "meaty",
]);

// Tags that read as "how heavy" for the second descriptor.
const WEIGHT_LABEL: Record<string, string> = {
  light: "Light",
  hearty: "Hearty",
};

function add(scores: Scores, key: string | undefined, points: number) {
  if (!key) return;
  scores[key] = (scores[key] ?? 0) + points;
}

/** Keys sorted by score descending; optionally only those above zero. */
function rankedKeys(scores: Scores, positiveOnly = false): string[] {
  return Object.entries(scores)
    .filter(([, v]) => (positiveOnly ? v > 0 : true))
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);
}

/** All keys with a negative score, most-negative first. */
function negativeKeys(scores: Scores): string[] {
  return Object.entries(scores)
    .filter(([, v]) => v < 0)
    .sort((a, b) => a[1] - b[1])
    .map(([k]) => k);
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildDescriptors(
  tagScores: Scores,
  cuisineScores: Scores,
): string[] {
  const parts: string[] = [];
  const rankedTags = rankedKeys(tagScores, true);

  const flavor = rankedTags.find((t) => FLAVOR_TAGS.has(t));
  if (flavor) parts.push(capitalize(flavor));

  const weight = rankedTags.find((t) => t in WEIGHT_LABEL);
  if (weight) parts.push(WEIGHT_LABEL[weight]);

  const cuisine = rankedKeys(cuisineScores, true)[0];
  if (cuisine) parts.push(`${REGION[cuisine] ?? cuisine}-leaning`);

  // Always return exactly three, padding with neutral descriptors if needed.
  const fallbacks = ["Adventurous", "Balanced", "Open-minded"];
  for (const fb of fallbacks) {
    if (parts.length >= 3) break;
    if (!parts.includes(fb)) parts.push(fb);
  }

  return parts.slice(0, 3);
}

/** Build the full taste profile from the user's likes and passes. */
export function buildProfile(likes: Food[], passes: Food[]): TasteProfile {
  const cuisineScores: Scores = {};
  const tagScores: Scores = {};

  const apply = (food: Food, points: number) => {
    add(cuisineScores, food.cuisine, points);
    for (const t of food.tags ?? []) add(tagScores, t, points);
  };

  for (const f of likes) apply(f, LIKE_POINTS);
  for (const f of passes) apply(f, PASS_POINTS);

  return {
    cuisineScores,
    tagScores,
    topCuisines: rankedKeys(cuisineScores, true).slice(0, 3),
    topTags: rankedKeys(tagScores, true).slice(0, 3),
    avoidedTags: negativeKeys(tagScores),
    liked: likes.map((f) => f.name),
    passed: passes.map((f) => f.name),
    descriptors: buildDescriptors(tagScores, cuisineScores),
  };
}

/**
 * Reorder the not-yet-shown cards so the most useful signal comes next:
 * cards from cuisines we've seen least, then cards introducing new tags.
 */
export function prioritizeDeck(remaining: Food[], swiped: Food[]): Food[] {
  const cuisineSeen: Scores = {};
  const tagSeen: Scores = {};
  for (const f of swiped) {
    cuisineSeen[f.cuisine] = (cuisineSeen[f.cuisine] ?? 0) + 1;
    for (const t of f.tags ?? []) tagSeen[t] = (tagSeen[t] ?? 0) + 1;
  }

  const newTagCount = (food: Food) =>
    (food.tags ?? []).reduce((n, t) => n + (tagSeen[t] ? 0 : 1), 0);

  return [...remaining].sort((a, b) => {
    const seenA = cuisineSeen[a.cuisine] ?? 0;
    const seenB = cuisineSeen[b.cuisine] ?? 0;
    if (seenA !== seenB) return seenA - seenB; // least-seen cuisine first
    return newTagCount(b) - newTagCount(a); // then most new tags
  });
}

/** Render the profile as a compact block for the Claude prompt. */
export function profileToPromptText(profile: TasteProfile): string {
  return [
    `Top cuisines: ${profile.topCuisines.join(", ") || "unclear"}`,
    `Top flavors & traits: ${profile.topTags.join(", ") || "unclear"}`,
    `Avoid these traits: ${profile.avoidedTags.join(", ") || "none"}`,
    `Liked dishes: ${profile.liked.join(", ") || "none"}`,
    `Passed dishes: ${profile.passed.join(", ") || "none"}`,
  ].join("\n");
}

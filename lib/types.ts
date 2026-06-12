export type Food = {
  id: number;
  name: string;
  cuisine: string;
  emoji: string;
  /** Optional photo. Cards render emoji-first; an image, if present, sits behind it. */
  image?: string;
  /** 3-5 descriptors from the controlled vocab (flavor, format, weight, etc.). */
  tags: string[];
  description: string;
};

export type Recommendation = {
  /** A specific dish to eat tonight, e.g. "Spicy Miso Ramen". */
  dish: string;
  /** A single food emoji for the results screen. */
  emoji: string;
  /** A direct, fun, ~2-sentence explanation of why. */
  reason: string;
};

/** A structured taste profile built from the user's likes and passes. */
export type TasteProfile = {
  cuisineScores: Record<string, number>;
  tagScores: Record<string, number>;
  /** Top 3 cuisines with a positive score. */
  topCuisines: string[];
  /** Top 3 tags with a positive score. */
  topTags: string[];
  /** Tags with a negative score — actively avoid. */
  avoidedTags: string[];
  /** Names of liked dishes. */
  liked: string[];
  /** Names of passed dishes. */
  passed: string[];
  /** Three human-readable descriptors, e.g. ["Savory", "Hearty", "Asian-leaning"]. */
  descriptors: string[];
};

/** What we persist between the swipe deck and the results screen. */
export type CraveSession = {
  likes: Food[];
  passes: Food[];
};

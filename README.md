# Crave 🔥

A mobile-first, Tinder-style food discovery app that solves the eternal question: **what should I eat?**

Swipe through a stack of dishes, and after 10 swipes Crave analyzes what you liked and tells you exactly what to eat tonight — powered by Claude.

## How it works

1. Swipe **right** to crave a dish, **left** to pass (or tap the buttons).
2. After 10 swipes, your liked dishes are sent to the Claude API (`claude-sonnet-4-6`).
3. Claude picks **one specific dish** for tonight and explains why.
4. Hit **Try Again** to start a fresh deck.

## Tech stack

- **Next.js 14** (App Router)
- **Tailwind CSS** for styling (dark `#0D0D0D` theme, `#FF6B35` accent)
- **Framer Motion** for drag-to-swipe physics and card-stack animations
- **@anthropic-ai/sdk** for the recommendation (server-side route handler)

## Getting started

```bash
npm install

# Optional — enables the live Claude recommendation.
# Without it, the app uses a built-in local fallback recommender.
cp .env.example .env.local
# then add your key to .env.local

npm run dev
```

Open [http://localhost:3000](http://localhost:3000) on a phone-sized viewport.

> **No API key?** Crave still works — `lib/claude.ts` falls back to a deterministic
> local recommendation derived from your most-liked cuisine, so the full flow is
> always demoable.

## Project structure

```
app/
  page.tsx              # Main swipe deck UI
  results/page.tsx      # Recommendation screen
  api/recommend/route.ts# Server route that calls Claude
  layout.tsx, globals.css
components/
  FoodCard.tsx          # Draggable swipe card (Framer Motion)
  SwipeButtons.tsx      # Like / Pass buttons
data/
  foods.json            # 161 food cards (generated)
lib/
  claude.ts             # Claude recommendation + local fallback
  taste.ts              # Taste-profile scoring + deck prioritization
  types.ts              # Shared types
scripts/
  generate-foods.mjs    # Regenerates data/foods.json
```

## The dataset

`data/foods.json` holds **161 cards across 18 cuisines** (American, Italian,
Mexican, Japanese, Chinese, Korean, Thai, Indian, Mediterranean, Middle Eastern,
Vietnamese, Ethiopian, Spanish, French, Caribbean, Peruvian, Hawaiian, Brazilian),
so a 10-card session almost never repeats. It's generated from a single source of
truth — edit the rows in `scripts/generate-foods.mjs` and run:

```bash
node scripts/generate-foods.mjs
```

Each card has `id, name, cuisine, emoji, tags, description`. `tags` come from a
controlled vocab (spicy, savory, sweet, umami, fresh, rich, comfort, light, hearty,
crispy, … street-food, handheld, bowl, seafood, vegetarian, vegan, …) that the
taste-profile algorithm scores against.

## Notes

- Cards are **emoji-first**: a large dish emoji on a dark gradient with a subtle
  cuisine-colored tint, rather than external photos. Keyword image services
  (Unsplash's retired Source API, loremflickr) returned wrong/loosely-tagged
  photos, so the emoji is the primary visual — consistent and dependency-free.
  `FoodCard` still supports an optional `image` per card (rendered behind the
  emoji) if you ever want to add curated photos.
- Liked dishes are passed between the swipe and results screens via `sessionStorage`
  (no backend/database).

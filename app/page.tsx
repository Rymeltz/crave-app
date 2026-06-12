"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import foodsData from "@/data/foods.json";
import { FoodCard, type FoodCardHandle, type SwipeDir } from "@/components/FoodCard";
import { SwipeButtons } from "@/components/SwipeButtons";
import { prioritizeDeck } from "@/lib/taste";
import type { CraveSession, Food } from "@/lib/types";

const TOTAL_SWIPES = 10;
// After this many swipes, reorder the rest of the deck for better signal.
const REORDER_AFTER = 5;
const STORAGE_KEY = "crave_session";

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function Home() {
  const router = useRouter();
  const allFoods = useMemo(() => foodsData as Food[], []);

  const [deck, setDeck] = useState<Food[]>([]);
  const [index, setIndex] = useState(0);
  const likesRef = useRef<Food[]>([]);
  const passesRef = useRef<Food[]>([]);
  const swipedRef = useRef<Food[]>([]);
  const topCardRef = useRef<FoodCardHandle>(null);

  // Shuffle on the client only, to avoid a server/client hydration mismatch.
  useEffect(() => {
    setDeck(shuffle(allFoods).slice(0, TOTAL_SWIPES));
  }, [allFoods]);

  function finish() {
    const session: CraveSession = {
      likes: likesRef.current,
      passes: passesRef.current,
    };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      /* ignore storage failures */
    }
    router.push("/results");
  }

  function handleSwipe(dir: SwipeDir, food: Food) {
    if (dir === "right") {
      likesRef.current = [...likesRef.current, food];
    } else {
      passesRef.current = [...passesRef.current, food];
    }
    swipedRef.current = [...swipedRef.current, food];

    const next = index + 1;

    // Once we've learned a little, reorder the remaining cards so the next ones
    // come from the cuisines we've seen least (the most useful signal).
    if (next === REORDER_AFTER && next < deck.length) {
      const head = deck.slice(0, next);
      const rest = prioritizeDeck(deck.slice(next), swipedRef.current);
      setDeck([...head, ...rest]);
    }

    setIndex(next);
    if (next >= deck.length) {
      finish();
    }
  }

  const visible = deck.slice(index, index + 3);
  const ready = deck.length > 0;
  const done = ready && index >= deck.length;
  const progress = Math.min(index, deck.length || TOTAL_SWIPES);
  const total = deck.length || TOTAL_SWIPES;

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-5 pb-8 pt-6">
      {/* Header */}
      <header className="mb-4 flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight">
          <span className="text-crave-orange">Crave</span>
          <span className="text-xl">🔥</span>
        </h1>
        <span className="text-sm font-semibold text-white/60">
          {progress}/{total}
        </span>
      </header>

      {/* Progress bar */}
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-crave-orange"
          initial={false}
          animate={{ width: `${(progress / total) * 100}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 30 }}
        />
      </div>

      {/* Card stack */}
      <div className="relative flex-1">
        <div className="relative mx-auto aspect-[3/4.4] w-full max-w-sm">
          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center rounded-[28px] border border-white/10 bg-crave-surface">
              <span className="animate-pulse-soft text-white/50">
                Shuffling the menu…
              </span>
            </div>
          )}

          {done && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[28px] border border-white/10 bg-crave-surface text-center">
              <span className="text-4xl">🍽️</span>
              <p className="text-white/70">Reading your cravings…</p>
            </div>
          )}

          <AnimatePresence>
            {!done &&
              visible.map((food, i) => (
                <FoodCard
                  key={food.id}
                  ref={i === 0 ? topCardRef : undefined}
                  food={food}
                  isTop={i === 0}
                  stackIndex={i}
                  isFirstCard={index === 0 && i === 0}
                  onSwipe={handleSwipe}
                />
              ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-6">
        <SwipeButtons
          onPass={() => topCardRef.current?.swipe("left")}
          onLike={() => topCardRef.current?.swipe("right")}
          disabled={!ready || done}
        />
        <p className="mt-4 text-center text-xs text-white/40">
          Swipe right to crave it · left to pass
        </p>
      </div>
    </main>
  );
}

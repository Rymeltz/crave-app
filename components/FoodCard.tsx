"use client";

import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type PanInfo,
} from "framer-motion";
import type { Food } from "@/lib/types";

export type SwipeDir = "left" | "right";

export type FoodCardHandle = {
  /** Programmatically fling the card (used by the Like/Pass buttons). */
  swipe: (dir: SwipeDir) => void;
};

type Props = {
  food: Food;
  /** True only for the interactive card on top of the stack. */
  isTop: boolean;
  /** 0 = top of stack, 1 = behind it, etc. Drives the peek effect. */
  stackIndex: number;
  /** True only for the very first card of the session — plays the swipe hint. */
  isFirstCard?: boolean;
  onSwipe: (dir: SwipeDir, food: Food) => void;
};

const SWIPE_THRESHOLD = 110;
const VELOCITY_THRESHOLD = 600;

// Dark base every card shares.
const BASE_GRADIENT = "linear-gradient(160deg, #1a1a1a, #2a2a2a)";

// Subtle cuisine-colored glow behind the emoji. Anything not listed here gets a
// neutral tint.
const CUISINE_TINT: Record<string, string> = {
  American: "radial-gradient(circle at 50% 36%, rgba(242,169,0,0.20), transparent 64%)",
  Italian: "linear-gradient(140deg, rgba(192,57,43,0.18) 0%, transparent 45%, rgba(46,139,87,0.18) 100%)",
  Mexican: "radial-gradient(circle at 50% 36%, rgba(224,144,43,0.24), transparent 64%)",
  Japanese: "radial-gradient(circle at 50% 36%, rgba(231,84,122,0.22), transparent 64%)",
  Chinese: "radial-gradient(circle at 50% 36%, rgba(192,57,43,0.22), transparent 64%)",
  Korean: "radial-gradient(circle at 50% 36%, rgba(139,30,45,0.28), transparent 64%)",
  Thai: "radial-gradient(circle at 50% 36%, rgba(46,139,87,0.22), transparent 64%)",
  Indian: "radial-gradient(circle at 50% 36%, rgba(230,168,23,0.24), transparent 64%)",
  Mediterranean: "radial-gradient(circle at 50% 36%, rgba(42,157,143,0.22), transparent 64%)",
  Vietnamese: "radial-gradient(circle at 50% 36%, rgba(60,157,90,0.22), transparent 64%)",
};

const NEUTRAL_TINT =
  "radial-gradient(circle at 50% 36%, rgba(255,255,255,0.06), transparent 64%)";

function tintFor(cuisine: string): string {
  return CUISINE_TINT[cuisine] ?? NEUTRAL_TINT;
}

export const FoodCard = forwardRef<FoodCardHandle, Props>(function FoodCard(
  { food, isTop, stackIndex, isFirstCard, onSwipe },
  ref,
) {
  const x = useMotionValue(0);
  const dragRotate = useTransform(x, [-300, 300], [-22, 22]);
  // Separate channel for the one-time "swipe me" wiggle, added on top of the
  // drag-driven tilt so the two never fight over the single `rotate` style.
  const hint = useMotionValue(0);
  const rotate = useTransform(() => dragRotate.get() + hint.get());
  const likeOpacity = useTransform(x, [40, 130], [0, 1]);
  const passOpacity = useTransform(x, [-130, -40], [1, 0]);

  const [imgFailed, setImgFailed] = useState(false);
  const [gone, setGone] = useState(false);

  // Wiggle the very first card once, 1s after load, to hint it's swipeable.
  useEffect(() => {
    if (!isFirstCard) return;
    const timer = setTimeout(() => {
      animate(hint, [0, -9, 9, -5, 0], {
        duration: 0.9,
        ease: "easeInOut",
        times: [0, 0.25, 0.55, 0.8, 1],
      });
    }, 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFirstCard]);

  function leave(dir: SwipeDir) {
    const target = dir === "right" ? 640 : -640;
    animate(x, target, {
      type: "spring",
      stiffness: 220,
      damping: 34,
      velocity: 600 * (dir === "right" ? 1 : -1),
      onComplete: () => {
        setGone(true);
        onSwipe(dir, food);
      },
    });
  }

  useImperativeHandle(ref, () => ({ swipe: leave }), []);

  function handleDragEnd(_e: unknown, info: PanInfo) {
    const offX = info.offset.x;
    const velX = info.velocity.x;
    if (offX > SWIPE_THRESHOLD || velX > VELOCITY_THRESHOLD) {
      leave("right");
    } else if (offX < -SWIPE_THRESHOLD || velX < -VELOCITY_THRESHOLD) {
      leave("left");
    } else {
      animate(x, 0, { type: "spring", stiffness: 320, damping: 28 });
    }
  }

  if (gone) return null;

  const peekScale = 1 - stackIndex * 0.05;
  const peekY = stackIndex * 16;

  return (
    <motion.div
      className="absolute inset-0 no-select"
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        zIndex: 50 - stackIndex,
        pointerEvents: isTop ? "auto" : "none",
        cursor: isTop ? "grab" : "default",
      }}
      drag={isTop ? "x" : false}
      dragElastic={0.9}
      onDragEnd={isTop ? handleDragEnd : undefined}
      whileTap={isTop ? { cursor: "grabbing" } : undefined}
      initial={false}
      animate={{ scale: isTop ? 1 : peekScale, y: isTop ? 0 : peekY }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
    >
      <div
        className="relative h-full w-full overflow-hidden rounded-[28px] border border-white/10 shadow-2xl shadow-black/60"
        style={{ background: BASE_GRADIENT }}
      >
        {/* Optional photo backdrop — emoji stays the primary visual on top.
            No cards ship an image today, so this just keeps the fallback path. */}
        {food.image && !imgFailed && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={food.image}
            alt={food.name}
            draggable={false}
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-90"
          />
        )}

        {/* Subtle cuisine color tint */}
        <div
          className="absolute inset-0"
          style={{ background: tintFor(food.cuisine) }}
        />

        {/* Emoji visual — large, centered in the upper 60% of the card */}
        <div className="absolute inset-x-0 top-0 flex h-[60%] items-center justify-center">
          <span
            className="leading-none drop-shadow-[0_6px_22px_rgba(0,0,0,0.55)]"
            style={{ fontSize: "120px" }}
          >
            {food.emoji}
          </span>
        </div>

        {/* Legibility gradient for the bottom text */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

        {/* LIKE / PASS stamps */}
        {isTop && (
          <>
            <motion.div
              style={{ opacity: likeOpacity }}
              className="absolute left-5 top-6 rotate-[-14deg] rounded-xl border-4 border-emerald-400 px-4 py-1 text-2xl font-black tracking-wider text-emerald-400"
            >
              CRAVE
            </motion.div>
            <motion.div
              style={{ opacity: passOpacity }}
              className="absolute right-5 top-6 rotate-[14deg] rounded-xl border-4 border-rose-500 px-4 py-1 text-2xl font-black tracking-wider text-rose-500"
            >
              NAH
            </motion.div>
          </>
        )}

        {/* Card content */}
        <div className="absolute inset-x-0 bottom-0 p-6">
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-full bg-crave-orange/90 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
              {food.cuisine}
            </span>
          </div>
          <h2 className="flex items-center gap-2 text-3xl font-extrabold leading-tight text-white">
            <span>{food.name}</span>
            <span className="text-2xl">{food.emoji}</span>
          </h2>
          <p className="mt-1 text-sm text-white/80">{food.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {food.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white/90 backdrop-blur-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Share2 } from "lucide-react";
import { buildProfile } from "@/lib/taste";
import type { CraveSession, Food, Recommendation, TasteProfile } from "@/lib/types";

const STORAGE_KEY = "crave_session";

type Status = "loading" | "done" | "empty";

export default function ResultsPage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("loading");
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [likes, setLikes] = useState<Food[]>([]);
  const [profile, setProfile] = useState<TasteProfile | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }

    if (!raw) {
      setStatus("empty");
      return;
    }

    let session: CraveSession = { likes: [], passes: [] };
    try {
      const parsed = JSON.parse(raw);
      session = {
        likes: Array.isArray(parsed?.likes) ? parsed.likes : [],
        passes: Array.isArray(parsed?.passes) ? parsed.passes : [],
      };
    } catch {
      /* keep empty session */
    }
    setLikes(session.likes);
    setProfile(buildProfile(session.likes, session.passes));

    const controller = new AbortController();
    fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ likes: session.likes, passes: session.passes }),
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data: Recommendation) => {
        setRec(data);
        setStatus("done");
      })
      .catch(() => {
        setRec({
          dish: "Margherita Pizza",
          emoji: "🍕",
          reason:
            "We couldn't reach the kitchen, but pizza is always the answer. Grab a classic Margherita and enjoy.",
        });
        setStatus("done");
      });

    return () => controller.abort();
  }, []);

  function tryAgain() {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    router.push("/");
  }

  function findNearMe() {
    if (!rec) return;
    const base = `https://www.google.com/maps/search/${encodeURIComponent(
      `${rec.dish} near me`,
    )}`;

    // Open the tab synchronously (inside the click) so popup blockers don't
    // kill it while we wait on the async geolocation prompt.
    const tab = window.open("about:blank", "_blank");
    const go = (url: string) => {
      if (tab) tab.location.href = url;
      else window.open(url, "_blank");
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          // Bias the Maps search to the user's location.
          go(`${base}/@${latitude},${longitude},14z`);
        },
        () => go(base), // denied / unavailable → plain "near me" search
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 },
      );
    } else {
      go(base);
    }
  }

  async function shareCrave() {
    if (!rec) return;
    const url = typeof window !== "undefined" ? window.location.origin : "";
    const message = `I used Crave and it told me to eat ${rec.dish} tonight 🔥 Find out what you're craving: ${url}`;

    try {
      await navigator.clipboard.writeText(message);
    } catch {
      // Fallback for older browsers / non-secure contexts.
      const ta = document.createElement("textarea");
      ta.value = message;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* ignore */
      }
      document.body.removeChild(ta);
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-6 py-10">
      {status === "loading" && (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/15 border-t-crave-orange" />
          <p className="animate-pulse-soft text-lg font-medium text-white/70">
            Cooking up your craving…
          </p>
        </div>
      )}

      {status === "empty" && (
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="text-5xl">🤔</span>
          <h1 className="text-2xl font-bold">No swipes yet</h1>
          <p className="text-white/60">
            Swipe through a few dishes and we&apos;ll tell you what to eat.
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-2 rounded-full bg-crave-orange px-8 py-3 font-bold text-white shadow-lg shadow-crave-orange/30 transition active:scale-95 hover:bg-crave-orange-dark"
          >
            Start swiping
          </button>
        </div>
      )}

      {status === "done" && rec && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
          className="flex w-full flex-col items-center text-center"
        >
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-crave-orange">
            Tonight, eat
          </p>

          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 220, damping: 18 }}
            className="mb-4 text-7xl"
          >
            {rec.emoji}
          </motion.div>

          <h1 className="mb-4 text-4xl font-black leading-tight text-white">
            {rec.dish}
          </h1>

          <p className="mb-6 max-w-sm text-lg leading-relaxed text-white/75">
            {rec.reason}
          </p>

          {profile && (
            <div className="mb-8">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-crave-orange/80">
                Your taste
              </p>
              <p className="text-lg font-bold text-white">
                {profile.descriptors.join("  ·  ")}
              </p>
            </div>
          )}

          {likes.length > 0 && (
            <div className="mb-10 w-full">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/40">
                Because you craved
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {likes.map((f) => (
                  <span
                    key={f.id}
                    className="rounded-full border border-white/10 bg-crave-surface px-3 py-1 text-sm text-white/80"
                  >
                    {f.emoji} {f.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex w-full max-w-sm flex-col items-stretch gap-3">
            <button
              type="button"
              onClick={tryAgain}
              className="rounded-full bg-crave-orange px-10 py-4 text-lg font-bold text-white shadow-xl shadow-crave-orange/30 transition active:scale-95 hover:bg-crave-orange-dark"
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={findNearMe}
              className="flex items-center justify-center gap-2 rounded-full border-2 border-crave-orange bg-crave-bg px-8 py-3.5 font-bold text-crave-orange transition active:scale-95 hover:bg-crave-orange/10"
            >
              <MapPin className="h-5 w-5" />
              Find this near me
            </button>

            <button
              type="button"
              onClick={shareCrave}
              className="mt-1 flex items-center justify-center gap-2 rounded-full px-8 py-3 font-semibold text-white/55 transition active:scale-95 hover:text-white"
            >
              <Share2 className="h-4 w-4" />
              Crave with Friends
            </button>
          </div>
        </motion.div>
      )}

      {/* Copy-to-clipboard toast */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-center px-6"
          >
            <span className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-crave-bg shadow-xl">
              Copied! 🔥
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

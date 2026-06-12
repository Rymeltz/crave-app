"use client";

type Props = {
  onPass: () => void;
  onLike: () => void;
  disabled?: boolean;
};

export function SwipeButtons({ onPass, onLike, disabled }: Props) {
  return (
    <div className="flex items-center justify-center gap-8">
      <button
        type="button"
        aria-label="Pass"
        onClick={onPass}
        disabled={disabled}
        style={{ boxShadow: "0 14px 30px -10px rgba(255,68,68,0.45)" }}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FF4444] text-white transition active:scale-90 disabled:opacity-40 enabled:hover:bg-[#E23B3B]"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-9 w-9"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <button
        type="button"
        aria-label="Like"
        onClick={onLike}
        disabled={disabled}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-crave-orange text-white shadow-xl shadow-crave-orange/30 transition active:scale-90 disabled:opacity-40 enabled:hover:bg-crave-orange-dark"
      >
        <svg viewBox="0 0 24 24" className="h-9 w-9" fill="currentColor">
          <path d="M12 21s-6.7-4.35-9.33-8.06C.9 10.1 1.5 6.9 4.1 5.6c1.9-.96 4.16-.3 5.4 1.27L12 9.3l2.5-2.43c1.24-1.57 3.5-2.23 5.4-1.27 2.6 1.3 3.2 4.5 1.43 7.34C18.7 16.65 12 21 12 21z" />
        </svg>
      </button>
    </div>
  );
}

import React, { memo } from "react";

import { RefreshCw } from "lucide-react";

// =========================================================
// FSOCIETY — PROMOTION SPOTLIGHT STATES
// =========================================================
//
// Location:
// src/components/promotions/spotlight/
// PromotionSpotlightStates.jsx
//
// Architecture:
//
// PromotionSpotlightStates
// ├── PromotionSpotlightSkeleton (shared component)
// └── PromotionSpotlightError
//
// The skeleton implementation now lives in:
//
// ./PromotionSpotlightSkeleton.jsx
//
// This re-export preserves older named imports.
//
// =========================================================

// =========================================================
// SHARED PROMOTION SKELETON
// =========================================================

export {
  default as PromotionSpotlightSkeleton,
} from "./PromotionSpotlightSkeleton";

// =========================================================
// PROMOTION ERROR STATE
// =========================================================

const PromotionSpotlightError = memo(
  function PromotionSpotlightError({
    error,
    onRetry,
  }) {
    const canRetry =
      typeof onRetry === "function";

    return (
      <div
        role="alert"
        className="
          flex items-center
          justify-between gap-3

          rounded-2xl border
          border-red-400/25

          bg-[#fff8f8]
          px-4 py-3

          dark:border-red-400/20
          dark:bg-[#0d1117]
        "
      >
        {/* =====================================
            ERROR MESSAGE
        ===================================== */}

        <div className="min-w-0">
          <p
            className="
              text-[11px] font-black
              text-red-700
              dark:text-red-300
            "
          >
            Promotion yuklanmadi
          </p>

          <p
            className="
              mt-1 break-words

              text-[10px] leading-4

              text-slate-500
              dark:text-gray-500
            "
          >
            {typeof error === "string" &&
            error.trim()
              ? error
              : "Ma’lumotlarni yuklashda xatolik."}
          </p>
        </div>

        {/* =====================================
            RETRY BUTTON
        ===================================== */}

        {canRetry && (
          <button
            type="button"
            onClick={onRetry}
            aria-label="Promotionlarni qayta yuklash"
            title="Qayta urinish"
            className="
              grid h-9 w-9
              shrink-0 place-items-center

              rounded-xl border
              border-red-400/20

              bg-red-500/10
              text-red-700

              transition-colors

              hover:bg-red-500/20

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-red-500

              dark:text-red-300
            "
          >
            <RefreshCw
              size={15}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
    );
  }
);

// =========================================================
// EXPORT
// =========================================================

export {
  PromotionSpotlightError,
};
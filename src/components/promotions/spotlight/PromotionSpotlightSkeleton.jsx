
import React, { memo } from "react";

import {
  Megaphone,
} from "lucide-react";

// =========================================================
// FSOCIETY — PROMOTION SPOTLIGHT SKELETON
// =========================================================
//
// Location:
// src/components/promotions/spotlight/PromotionSpotlightSkeleton.jsx
//
// Mirrors PromotionSpotlightCard:
// - 32px promoted header
// - 44px project thumbnail
// - Project name
// - Author avatar + username
// - Technology stack
// - Stars and views
// - Optional carousel navigation
//
// The component has no API calls, timers or state.
// =========================================================

// =========================================================
// SKELETON BLOCK
// =========================================================

const SkeletonLine = memo(
  function SkeletonLine({
    className = "",
  }) {
    return (
      <span
        aria-hidden="true"
        className={`
          block rounded-md

          bg-slate-200/85
          dark:bg-white/[0.085]

          motion-safe:animate-pulse
          motion-reduce:animate-none

          ${className}
        `}
      />
    );
  }
);

// =========================================================
// MAIN PROMOTION SKELETON
// =========================================================

function PromotionSpotlightSkeleton({
  showNavigation = true,
  className = "",
}) {
  return (
    <section
      role="status"
      aria-label="Promotion loyihalar yuklanmoqda"
      aria-busy="true"
      data-testid="promotion-spotlight-skeleton"
      className={`
        w-full min-w-0 overflow-hidden

        rounded-2xl border
        border-[#dce5f0]

        bg-[#f9fbff]

        shadow-[0_8px_25px_rgba(30,41,59,0.05)]

        dark:border-white/10
        dark:bg-[#0d1117]
        dark:shadow-xl
        dark:shadow-black/10

        ${className}
      `}
    >
      <span className="sr-only">
        Reklama loyihalari yuklanmoqda.
      </span>

      {/* =====================================
          PROMOTED HEADER
      ===================================== */}

      <div
        aria-hidden="true"
        className="
          flex h-8 items-center
          justify-between gap-2

          border-b border-[#e2e8f2]
          px-3.5

          dark:border-white/[0.06]
        "
      >
        <div className="flex items-center gap-2">
          <Megaphone
            size={11}
            strokeWidth={2.2}
            className="
              text-indigo-600
              dark:text-indigo-300
            "
          />

          <span
            className="
              font-mono text-[9px]
              font-black uppercase
              tracking-[0.17em]

              text-indigo-700
              dark:text-indigo-300/70
            "
          >
            promoted
          </span>

          <span
            className="
              h-1 w-1
              rounded-full

              bg-emerald-500
              dark:bg-emerald-400
            "
          />
        </div>

        <SkeletonLine className="h-2 w-9" />
      </div>

      {/* =====================================
          PROJECT DETAILS
      ===================================== */}

      <div
        className="px-3.5 py-3"
        aria-hidden="true"
      >
        <div className="flex min-w-0 items-center gap-3">
          {/* PROJECT THUMBNAIL */}

          <SkeletonLine
            className="
              h-11 w-11
              shrink-0 rounded-xl
            "
          />

          <div className="min-w-0 flex-1">
            {/* PROJECT NAME + ARROW */}

            <div
              className="
                flex min-w-0
                items-center justify-between gap-2
              "
            >
              <SkeletonLine
                className="
                  h-3 w-[72%]
                  max-w-full
                "
              />

              <SkeletonLine
                className="
                  h-3 w-3
                  shrink-0
                "
              />
            </div>

            {/* AUTHOR AVATAR + USERNAME */}

            <div
              className="
                mt-0.5 flex min-w-0
                items-center gap-1.5
              "
            >
              <div
                className="
                  flex h-7 w-7
                  shrink-0
                  items-center justify-center
                "
              >
                <SkeletonLine
                  className="
                    h-[18px] w-[18px]
                    rounded-full
                  "
                />
              </div>

              <SkeletonLine
                className="
                  h-2.5 w-[78px]
                  max-w-[65%]
                "
              />
            </div>

            {/* TECHNOLOGY STACK */}

            <div
              className="
                mt-1.5 flex min-w-0
                items-center gap-1.5
              "
            >
              <SkeletonLine className="h-2 w-10" />

              <SkeletonLine className="h-2 w-1.5" />

              <SkeletonLine className="h-2 w-14" />
            </div>
          </div>
        </div>

        {/* =====================================
            STARS + VIEWS
        ===================================== */}

        <div
          className="
            mt-2.5
            flex items-center
            justify-between gap-3

            border-t border-[#e2e8f2]
            pt-2.5

            dark:border-white/[0.055]
          "
        >
          <div className="flex items-center gap-4">
            <SkeletonLine className="h-3 w-[58px]" />

            <SkeletonLine className="h-3 w-[59px]" />
          </div>

          <SkeletonLine className="h-2 w-5" />
        </div>
      </div>

      {/* =====================================
          CAROUSEL NAVIGATION
      ===================================== */}

      {showNavigation && (
        <div
          aria-hidden="true"
          className="
            flex min-h-9
            items-center
            justify-between gap-2

            border-t border-[#e2e8f2]
            px-2.5

            dark:border-white/[0.05]
          "
        >
          {/* DOT INDICATORS */}

          <div className="flex items-center gap-1.5">
            <SkeletonLine
              className="
                h-1.5 w-4
                rounded-full
              "
            />

            <SkeletonLine
              className="
                h-1.5 w-1.5
                rounded-full
              "
            />

            <SkeletonLine
              className="
                h-1.5 w-1.5
                rounded-full
              "
            />
          </div>

          {/* PREVIOUS / NEXT */}

          <div className="flex items-center gap-2">
            <SkeletonLine
              className="
                h-5 w-5
                rounded-lg
              "
            />

            <SkeletonLine
              className="
                h-5 w-5
                rounded-lg
              "
            />
          </div>
        </div>
      )}
    </section>
  );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(PromotionSpotlightSkeleton);

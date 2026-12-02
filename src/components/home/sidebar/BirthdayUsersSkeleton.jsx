
import React, { memo } from "react";

// =========================================================
// FSOCIETY — BIRTHDAY USERS SKELETON
// =========================================================
//
// Location:
// src/components/home/sidebar/BirthdayUsersSkeleton.jsx
//
// Matches:
// BirthdayUsersCard.jsx
//
// Structure:
// - Compact header
// - Birthday user avatar
// - Username / full name
// - Birthday date
// - Turning age
// - Days remaining
//
// Features:
// - YouTube-style skeleton
// - Stable layout during first load
// - Light / Dark mode
// - Responsive
// - Reduced-motion support
// - No API requests
// - No timers
//
// =========================================================

// =========================================================
// SKELETON PRIMITIVE
// =========================================================

const SkeletonBlock = memo(
  function SkeletonBlock({
    className = "",
  }) {
    return (
      <span
        aria-hidden="true"
        className={`
          block
          shrink-0
          rounded-md

          bg-slate-200/85
          dark:bg-white/[0.09]

          motion-safe:animate-pulse
          motion-reduce:animate-none

          ${className}
        `}
      />
    );
  }
);

// =========================================================
// USER ROW SKELETON
// =========================================================

const BirthdayUserSkeletonRow = memo(
  function BirthdayUserSkeletonRow({
    index = 0,
  }) {
    return (
      <div
        aria-hidden="true"
        className="
          flex w-full min-w-0
          items-center gap-2.5

          rounded-xl border
          border-slate-200/70

          bg-white/70
          px-2.5 py-2.5

          dark:border-white/[0.08]
          dark:bg-white/[0.025]
        "
      >
        {/* AVATAR / PROFILE FRAME AREA */}

        <SkeletonBlock
          className="
            h-12 w-12 rounded-full
          "
        />

        {/* USER INFORMATION */}

        <div className="min-w-0 flex-1 space-y-1.5">
          {/* FULL NAME / USERNAME */}

          <SkeletonBlock
            className={`
              h-3 max-w-full
              ${
                index % 2 === 0
                  ? "w-[85%]"
                  : "w-[66%]"
              }
            `}
          />

          {/* BIRTHDAY DATE */}

          <SkeletonBlock
            className="
              h-2.5 w-[60%]
              max-w-full
            "
          />

          {/* TURNING AGE */}

          <SkeletonBlock
            className="
              h-2 w-[72%]
              max-w-full
            "
          />
        </div>

        {/* DAYS REMAINING */}

        <SkeletonBlock
          className="
            h-7 w-[49px]
            rounded-lg
          "
        />
      </div>
    );
  }
);

// =========================================================
// MAIN SKELETON
// =========================================================

function BirthdayUsersSkeleton({
  rows = 2,
  className = "",
}) {
  const safeRows = Number.isInteger(rows)
    ? Math.max(1, Math.min(rows, 5))
    : 2;

  return (
    <section
      data-testid="birthday-users-skeleton"
      role="status"
      aria-label="Tug‘ilgan kunlar yuklanmoqda"
      aria-busy="true"
      className={`
        w-full min-w-0
        overflow-hidden

        rounded-2xl border
        border-[#dce5f0]

        bg-[#f9fbff]

        shadow-[0_8px_24px_rgba(30,41,59,0.05)]

        dark:border-white/10
        dark:bg-[#0d1117]
        dark:shadow-[0_8px_24px_rgba(0,0,0,0.15)]

        ${className}
      `}
    >
      <span className="sr-only">
        Tug‘ilgan kunlar haqidagi ma’lumotlar yuklanmoqda.
      </span>

      {/* =========================================
          HEADER
      ========================================= */}

      <div
        aria-hidden="true"
        className="
          flex items-center
          justify-between gap-3

          border-b border-[#e1e8f2]
          px-3.5 py-3

          dark:border-white/10
        "
      >
        <SkeletonBlock
          className="
            h-3.5 w-[165px]
            max-w-[80%]
          "
        />

        <SkeletonBlock
          className="
            h-[17px] w-[17px]
            rounded-md
          "
        />
      </div>

      {/* =========================================
          USER ROWS
      ========================================= */}

      <div
        aria-hidden="true"
        className="
          space-y-2 p-2.5
        "
      >
        {Array.from(
          { length: safeRows },
          (_, index) => (
            <BirthdayUserSkeletonRow
              key={index}
              index={index}
            />
          )
        )}
      </div>
    </section>
  );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(BirthdayUsersSkeleton);


import React, { memo } from "react";

import { Cake } from "lucide-react";

import BirthdayUserItem from "./BirthdayUserItem";

import {
  BirthdayLoadingState,
  BirthdayErrorState,
} from "./BirthdayStates";

// =========================================================
// FSOCIETY — BIRTHDAY USERS CARD
// =========================================================
//
// Features:
// - Same existing typography and design
// - Compact empty state
// - Monthly birthday count
// - Existing user list
// - Existing loading and error states
// - Existing retry callback
// - Dark and light mode
//
// Data fetching belongs to HomeSidebar.
//
// =========================================================

// =========================================================
// COMPACT EMPTY STATE
// =========================================================

const CompactBirthdayEmpty = memo(
  function CompactBirthdayEmpty() {
    return (
      <div
        className="
          rounded-2xl

          border border-dashed
          border-[#dce5f0]

          bg-[#f8faff]

          px-3 py-3
          text-center

          dark:border-white/10
          dark:bg-white/[0.025]
        "
      >
        {/* ICON */}

        <div
          className="
            mx-auto mb-2

            grid h-10 w-10
            place-items-center

            rounded-xl

            border border-pink-400/20

            bg-pink-500/10
            text-pink-600

            dark:text-pink-300
          "
        >
          <Cake
            size={20}
            strokeWidth={2}
            aria-hidden="true"
          />
        </div>

        {/* TITLE */}

        <p
          className="
            text-sm font-black

            text-slate-900
            dark:text-white
          "
        >
          Bu oy tug‘ilgan kun yo‘q
        </p>

        {/* DESCRIPTION */}

        <p
          className="
            mx-auto mt-1
            max-w-[230px]

            text-xs leading-5

            text-slate-500
            dark:text-gray-500
          "
        >
          Userlar profilida tug‘ilgan sana
          kiritilganda shu yerda ko‘rinadi.
        </p>
      </div>
    );
  }
);

// =========================================================
// MAIN COMPONENT
// =========================================================

function BirthdayUsersCard({
  users = [],
  count = 0,
  loading = false,
  error = null,
  onRetry,
}) {
  // =====================================================
  // SAFE DATA
  // =====================================================

  const safeUsers = Array.isArray(users)
    ? users
    : [];

  const totalUsers = Math.max(
    0,
    Number(count) || safeUsers.length
  );

  // =====================================================
  // EMPTY STATE
  // =====================================================

  const isEmpty =
    !loading &&
    !error &&
    safeUsers.length === 0;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <section
      aria-label="Tug‘ilgan kuni yaqin foydalanuvchilar"
      className="
        overflow-hidden
        rounded-3xl

        border border-[#dce5f0]

        bg-[#f9fbff]

        shadow-[0_12px_35px_rgba(30,41,59,0.06)]

        dark:border-white/10
        dark:bg-[#0d1117]

        dark:shadow-2xl
        dark:shadow-black/20
      "
    >
      {/* ==========================================
          HEADER
      ========================================== */}

      <div
        className={`
          border-b
          border-[#e1e8f2]
          dark:border-white/10

          ${
            isEmpty
              ? "px-4 py-3.5"
              : "p-5"
          }
        `}
      >
        <div
          className="
            flex items-center
            justify-between gap-4
          "
        >
          {/* HEADER TEXT */}

          <div className="min-w-0">
            <p
              className="
                text-[11px]
                font-black uppercase
                tracking-[0.25em]

                text-slate-500
                dark:text-gray-500
              "
            >
              Community
            </p>

            <h3
              className="
                mt-1 text-lg
                font-black

                text-slate-900
                dark:text-white
              "
            >
              Tug‘ilgan kuni yaqinlar
            </h3>
          </div>

          {/* CAKE ICON */}

          <div
            className="
              grid h-11 w-11
              shrink-0 place-items-center

              rounded-2xl border
              border-pink-400/30

              bg-pink-400/10
              text-pink-600

              dark:text-pink-300
            "
          >
            <Cake
              size={20}
              strokeWidth={2}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* ======================================
            MONTHLY COUNT
        ====================================== */}

        <div
          className={`
            flex items-center
            justify-between gap-3

            text-xs font-bold

            text-slate-500
            dark:text-gray-500

            ${
              isEmpty
                ? "mt-2"
                : "mt-3"
            }
          `}
        >
          <span>
            Bu oy ichidagi userlar
          </span>

          <span
            className="
              shrink-0
              rounded-full border
              border-[#dce5f0]

              bg-[#f0f5fc]

              px-2 py-1

              text-[10px] font-black
              text-cyan-700

              dark:border-white/10
              dark:bg-white/[0.035]
              dark:text-cyan-300
            "
          >
            {totalUsers} ta
          </span>
        </div>
      </div>

      {/* ==========================================
          BODY
      ========================================== */}

      <div
        className={
          isEmpty
            ? "px-4 pb-3 pt-3"
            : "p-5"
        }
      >
        {loading ? (
          <BirthdayLoadingState />
        ) : error ? (
          <BirthdayErrorState
            error={error}
            onRetry={onRetry}
          />
        ) : safeUsers.length > 0 ? (
          <div className="space-y-3">
            {safeUsers.map(
              (user, index) => (
                <BirthdayUserItem
                  key={
                    user?.id ??
                    user?.username ??
                    index
                  }
                  user={user}
                />
              )
            )}
          </div>
        ) : (
          <CompactBirthdayEmpty />
        )}
      </div>
    </section>
  );
}

export default memo(BirthdayUsersCard);

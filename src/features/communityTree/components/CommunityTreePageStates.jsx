
import React, {
  memo,
} from "react";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gift,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TreePine,
  X,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

// =========================================================
// FSOCIETY — COMMUNITY TREE PAGE STATES
// =========================================================
//
// Theme: Winter Observatory 2027
//
// - Loading skeleton
// - Error and retry
// - Empty wish collection
// - Accessible pagination
// - Success notifications
//
// Components only. No API requests or Redux actions.
//
// =========================================================

// =========================================================
// LOADING STATE
// =========================================================

export const CommunityTreeLoadingState = memo(
  function CommunityTreeLoadingState({
    count = 6,
    className = "",
  }) {
    const skeletonCount =
      Number.isFinite(count)
        ? Math.max(
            1,
            Math.min(12, Math.floor(count))
          )
        : 6;

    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Tilaklar yuklanmoqda"
        className={className}
      >
        <div
          className="
            grid gap-5
            md:grid-cols-2
            xl:grid-cols-3
          "
        >
          {Array.from(
            { length: skeletonCount },
            (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="
                  min-h-[290px]
                  overflow-hidden
                  rounded-[26px]
                  border border-slate-200
                  bg-white/80 p-6
                  dark:border-white/10
                  dark:bg-[#102231]/75
                "
              >
                <div
                  className="
                    flex items-center
                    justify-between gap-4
                  "
                >
                  <div
                    className="
                      h-3 w-24 rounded-full
                      bg-slate-200
                      dark:bg-white/10
                    "
                  />

                  <div
                    className="
                      h-6 w-14 rounded-lg
                      bg-slate-200
                      dark:bg-white/10
                    "
                  />
                </div>

                <div
                  className="
                    mt-7 flex items-center
                    gap-3
                  "
                >
                  <div
                    className="
                      h-12 w-12 shrink-0
                      rounded-full bg-slate-200
                      dark:bg-white/10
                    "
                  />

                  <div className="flex-1 space-y-2">
                    <div
                      className="
                        h-3 w-2/3 rounded
                        bg-slate-200
                        dark:bg-white/10
                      "
                    />

                    <div
                      className="
                        h-2.5 w-1/3 rounded
                        bg-slate-200
                        dark:bg-white/10
                      "
                    />
                  </div>
                </div>

                <div className="mt-9 space-y-3">
                  {[100, 90, 96, 65].map(
                    (width, line) => (
                      <div
                        key={line}
                        className="
                          h-3 rounded-full
                          bg-slate-200
                          dark:bg-white/10
                        "
                        style={{
                          width: `${width}%`,
                        }}
                      />
                    )
                  )}
                </div>

                <div
                  className="
                    mt-9 h-px w-full
                    bg-slate-200
                    dark:bg-white/10
                  "
                />

                <div
                  className="
                    mt-5 h-3 w-2/5 rounded
                    bg-slate-200
                    dark:bg-white/10
                  "
                />
              </div>
            )
          )}
        </div>

        <span className="sr-only">
          Hamjamiyat tilaklari yuklanmoqda.
        </span>
      </div>
    );
  }
);

// =========================================================
// ERROR STATE
// =========================================================

export const CommunityTreeErrorState = memo(
  function CommunityTreeErrorState({
    message = "Community Tree ma’lumotlarini yuklab bo‘lmadi.",
    onRetry,
    retrying = false,
    className = "",
  }) {
    const canRetry =
      typeof onRetry === "function";

    return (
      <div
        role="alert"
        className={`
          relative overflow-hidden
          rounded-[28px]
          border border-rose-400/20
          bg-white/80 px-6 py-12
          text-center
          dark:bg-[#161d2b]/80
          sm:px-10
          ${className}
        `}
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute left-1/2 top-0
            h-44 w-64
            -translate-x-1/2
            rounded-full bg-rose-400/10
            blur-[65px]
          "
        />

        <div
          className="
            relative mx-auto
            flex h-20 w-20
            items-center justify-center
            rounded-[26px]
            border border-rose-400/20
            bg-rose-400/10
            text-rose-500
          "
        >
          <AlertCircle
            size={35}
            aria-hidden="true"
          />
        </div>

        <p
          className="
            relative mt-6
            text-[10px] font-black
            uppercase tracking-[.22em]
            text-rose-500
          "
        >
          CONNECTION INTERRUPTED
        </p>

        <h3
          className="
            relative mt-3
            text-2xl font-black
            tracking-tight
            text-slate-900
            dark:text-white
          "
        >
          Archadagi tilaklar yuklanmadi
        </h3>

        <p
          className="
            relative mx-auto mt-4
            max-w-lg break-words
            text-sm leading-7
            text-slate-600
            dark:text-slate-300
          "
        >
          {message}
        </p>

        {canRetry && (
          <button
            type="button"
            disabled={retrying}
            onClick={onRetry}
            className="
              relative mt-7 inline-flex
              min-h-12 items-center
              justify-center gap-2
              rounded-2xl
              bg-[#102d35]
              px-6 py-3
              text-sm font-bold
              text-white
              transition-colors
              hover:bg-[#175245]
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-emerald-500
              disabled:cursor-not-allowed
              disabled:opacity-60
              dark:bg-emerald-600
              dark:hover:bg-emerald-500
            "
          >
            <RefreshCw
              size={17}
              aria-hidden="true"
              className={
                retrying
                  ? "animate-spin motion-reduce:animate-none"
                  : ""
              }
            />

            {retrying
              ? "Yuklanmoqda..."
              : "Qayta urinish"}
          </button>
        )}
      </div>
    );
  }
);

// =========================================================
// EMPTY STATE
// =========================================================

export const CommunityTreeEmptyState = memo(
  function CommunityTreeEmptyState({
    canCreate = false,
    mine = null,
    isLoggedIn = false,
    treeStatus = "disabled",
    onOpenForm,
    className = "",
  }) {
    const hasMine = Boolean(mine);

    const canOpenForm =
      canCreate &&
      !hasMine &&
      typeof onOpenForm === "function";

    const showLogin =
      !isLoggedIn &&
      treeStatus === "active";

    const isScheduled =
      treeStatus === "scheduled";

    let title =
      "Archa ilk tilaklarni kutmoqda";

    let description =
      "Hozircha tasdiqlangan ommaviy tilaklar yo‘q. Har bir katta hikoya birinchi bezakdan boshlanadi.";

    if (hasMine) {
      title =
        "Tilagingiz archamizning bir qismi";

      description =
        "Sizning bezagingiz mavjud. Bu galereyada faqat tasdiqlangan ommaviy tilaklar ko‘rsatiladi.";

      if (
        mine.moderation_status === "pending"
      ) {
        description =
          "Sizning bezagingiz moderatsiyani kutmoqda. Tasdiqlangach, ommaviy qilib belgilangan tilagingiz boshqalarga ko‘rinadi.";
      }
    } else if (isScheduled) {
      title =
        "Yangi yil archasi tez orada ochiladi";

      description =
        "Hozircha tilaklar mavjud emas. Archa bezatish davri boshlangach, foydalanuvchilar o‘z bezaklarini osishlari mumkin.";
    }

    return (
      <div
        className={`
          relative isolate
          overflow-hidden
          rounded-[30px]
          border border-dashed
          border-emerald-400/30
          bg-white/75
          px-6 py-14
          text-center
          dark:bg-[#0b2030]/75
          sm:px-10 sm:py-16
          ${className}
        `}
      >
        {/* AMBIENT BACKGROUND */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            overflow-hidden
          "
        >
          <div
            className="
              absolute left-1/2 top-0
              h-72 w-72
              -translate-x-1/2
              rounded-full
              bg-emerald-400/10
              blur-[90px]
            "
          />

          <Sparkles
            size={86}
            strokeWidth={0.6}
            className="
              absolute right-[8%] top-[12%]
              text-amber-400/10
            "
          />
        </div>

        {/* TREE ICON */}

        <div
          className="
            relative mx-auto
            flex h-24 w-24
            items-center justify-center
            rounded-[30px]
            border border-emerald-400/25
            bg-gradient-to-br
            from-emerald-400/15
            to-cyan-400/5
            text-emerald-600
            dark:text-emerald-300
          "
        >
          <TreePine
            size={47}
            strokeWidth={1.5}
            aria-hidden="true"
          />

          <span
            className="
              absolute -right-2 -top-2
              flex h-9 w-9
              items-center justify-center
              rounded-full
              border border-amber-300/25
              bg-[#122f39]
              text-amber-200
            "
          >
            <Sparkles
              size={17}
              aria-hidden="true"
            />
          </span>
        </div>

        <p
          className="
            relative mt-7
            text-[10px] font-black
            uppercase tracking-[.22em]
            text-emerald-700
            dark:text-emerald-300
          "
        >
          THE FIRST WISH
        </p>

        <h3
          className="
            relative mx-auto mt-3
            max-w-xl
            text-[23px] font-black
            tracking-tight
            text-slate-900
            dark:text-white
            sm:text-[29px]
          "
        >
          {title}
        </h3>

        <p
          className="
            relative mx-auto mt-4
            max-w-lg text-sm
            leading-7 text-slate-600
            dark:text-slate-300
          "
        >
          {description}
        </p>

        {/* ACTIONS */}

        {canOpenForm && (
          <button
            type="button"
            onClick={onOpenForm}
            className="
              relative mt-8 inline-flex
              min-h-12 items-center
              justify-center gap-2.5
              rounded-2xl
              bg-gradient-to-r
              from-[#f6da97]
              via-[#eac171]
              to-[#d2a34e]
              px-6 py-3
              text-sm font-black
              text-[#1c3029]
              shadow-[0_10px_30px_rgba(204,161,68,.18)]
              transition-transform
              hover:-translate-y-0.5
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-amber-400
              motion-reduce:transition-none
            "
          >
            <Gift
              size={18}
              aria-hidden="true"
            />
            Birinchi bezakni osish
            <ArrowRight
              size={16}
              aria-hidden="true"
            />
          </button>
        )}

        {!canOpenForm &&
          !hasMine &&
          showLogin && (
            <Link
              to="/login"
              className="
                relative mt-8 inline-flex
                min-h-12 items-center
                justify-center gap-2
                rounded-2xl
                bg-emerald-600
                px-6 py-3
                text-sm font-bold text-white
                transition-colors
                hover:bg-emerald-500
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-emerald-400
              "
            >
              <LockKeyhole
                size={17}
                aria-hidden="true"
              />
              Kirish va bezak osish
            </Link>
          )}

        <div
          className="
            relative mx-auto mt-8
            flex max-w-md items-center
            justify-center gap-2
            border-t border-slate-200/80
            pt-6
            text-xs
            text-slate-500
            dark:border-white/10
            dark:text-slate-400
          "
        >
          <ShieldCheck
            size={16}
            className="shrink-0"
            aria-hidden="true"
          />

          Ommaviy tilaklar moderatsiyadan o‘tadi
        </div>
      </div>
    );
  }
);

// =========================================================
// PAGINATION HELPERS
// =========================================================

function getVisiblePages(page, totalPages) {
  const count = Math.max(
    1,
    Math.floor(Number(totalPages) || 1)
  );

  const current = Math.min(
    count,
    Math.max(1, Math.floor(Number(page) || 1))
  );

  const visibleCount = Math.min(5, count);

  const start = Math.max(
    1,
    Math.min(
      current - Math.floor(visibleCount / 2),
      count - visibleCount + 1
    )
  );

  return Array.from(
    { length: visibleCount },
    (_, index) => start + index
  );
}

// =========================================================
// PAGINATION
// =========================================================

export const CommunityTreePagination = memo(
  function CommunityTreePagination({
    page = 1,
    totalPages = 1,
    onPageChange,
    loading = false,
    className = "",
  }) {
    const safeTotal = Math.max(
      1,
      Math.floor(Number(totalPages) || 1)
    );

    const safePage = Math.min(
      safeTotal,
      Math.max(1, Math.floor(Number(page) || 1))
    );

    if (safeTotal <= 1) {
      return null;
    }

    const canNavigate =
      typeof onPageChange === "function";

    const visiblePages =
      getVisiblePages(safePage, safeTotal);

    const changePage = (nextPage) => {
      if (
        !canNavigate ||
        loading ||
        nextPage === safePage ||
        nextPage < 1 ||
        nextPage > safeTotal
      ) {
        return;
      }

      onPageChange(nextPage);
    };

    const controlClass = `
      inline-flex h-11 w-11
      shrink-0 items-center
      justify-center rounded-xl
      border border-slate-200
      bg-white/80
      text-slate-700
      transition-colors
      hover:border-emerald-400/40
      hover:bg-emerald-500/10
      focus-visible:outline-none
      focus-visible:ring-2
      focus-visible:ring-emerald-500
      disabled:cursor-not-allowed
      disabled:opacity-35
      dark:border-white/10
      dark:bg-[#102332]/80
      dark:text-slate-200
      dark:hover:bg-emerald-400/10
    `;

    return (
      <nav
        aria-label="Community Tree tilaklar sahifalari"
        className={`
          mt-9 flex flex-col
          items-center gap-4
          ${className}
        `}
      >
        <div
          className="
            flex max-w-full
            items-center justify-center
            gap-2
          "
        >
          {/* PREVIOUS */}

          <button
            type="button"
            aria-label="Oldingi sahifa"
            disabled={
              !canNavigate ||
              loading ||
              safePage <= 1
            }
            onClick={() =>
              changePage(safePage - 1)
            }
            className={controlClass}
          >
            <ChevronLeft
              size={20}
              aria-hidden="true"
            />
          </button>

          {/* PAGE NUMBERS */}

          <div
            className="
              hidden items-center
              gap-1 sm:flex
            "
          >
            {visiblePages.map(
              (pageNumber) => {
                const active =
                  pageNumber === safePage;

                return (
                  <button
                    key={pageNumber}
                    type="button"
                    aria-label={`${pageNumber}-sahifa`}
                    aria-current={
                      active
                        ? "page"
                        : undefined
                    }
                    disabled={
                      !canNavigate ||
                      loading ||
                      active
                    }
                    onClick={() =>
                      changePage(pageNumber)
                    }
                    className={`
                      flex h-11 w-11
                      items-center justify-center
                      rounded-xl
                      border text-sm
                      font-extrabold
                      tabular-nums
                      transition-colors
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-emerald-500
                      ${
                        active
                          ? `
                            border-emerald-500
                            bg-emerald-600
                            text-white
                          `
                          : `
                            border-slate-200
                            bg-white/80
                            text-slate-700
                            hover:border-emerald-400/40
                            hover:bg-emerald-400/10
                            disabled:opacity-40
                            dark:border-white/10
                            dark:bg-[#102332]/80
                            dark:text-slate-200
                          `
                      }
                    `}
                  >
                    {pageNumber}
                  </button>
                );
              }
            )}
          </div>

          {/* MOBILE PAGE INDICATOR */}

          <span
            className="
              min-w-[92px]
              text-center
              text-sm font-bold
              tabular-nums
              text-slate-800
              dark:text-white
              sm:hidden
            "
          >
            {safePage} / {safeTotal}
          </span>

          {/* NEXT */}

          <button
            type="button"
            aria-label="Keyingi sahifa"
            disabled={
              !canNavigate ||
              loading ||
              safePage >= safeTotal
            }
            onClick={() =>
              changePage(safePage + 1)
            }
            className={controlClass}
          >
            <ChevronRight
              size={20}
              aria-hidden="true"
            />
          </button>
        </div>

        <p
          aria-live="polite"
          className="
            text-center text-xs
            text-slate-500
            dark:text-slate-400
          "
        >
          {safeTotal} sahifadan {safePage}-sahifa
        </p>
      </nav>
    );
  }
);

// =========================================================
// SUCCESS NOTICE
// =========================================================

export const CommunityTreeNotice = memo(
  function CommunityTreeNotice({
    message,
    onDismiss,
    className = "",
  }) {
    if (!message) {
      return null;
    }

    const dismissible =
      typeof onDismiss === "function";

    return (
      <div
        role="status"
        aria-live="polite"
        className={`
          relative mt-6 flex
          items-start gap-3
          rounded-[20px]
          border border-emerald-400/25
          bg-emerald-400/10
          px-5 py-4
          text-emerald-800
          dark:text-emerald-200
          ${className}
        `}
      >
        <CheckCircle2
          size={21}
          aria-hidden="true"
          className="
            mt-0.5 shrink-0
          "
        />

        <p
          className="
            min-w-0 flex-1
            text-sm font-semibold
            leading-6
          "
        >
          {message}
        </p>

        {dismissible && (
          <button
            type="button"
            aria-label="Xabarni yopish"
            onClick={onDismiss}
            className="
              flex h-8 w-8
              shrink-0 items-center
              justify-center
              rounded-lg
              transition-colors
              hover:bg-emerald-500/15
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-emerald-500
            "
          >
            <X
              size={17}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
    );
  }
);

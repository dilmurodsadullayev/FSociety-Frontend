
import React, {
  memo,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  LockKeyhole,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

import PublicFramedAvatar from "../../../components/ui/PublicFramedAvatar";

import {
  getUserAvatarUrl,
} from "../../../utils/imageUtils";

import {
  formatCommunityTreeDateShort,
} from "../../../utils/formatCommunityTreeDate";

import {
  getOrnamentInfo,
} from "./OrnamentForm";

// =========================================================
// FSOCIETY — COMMUNITY TREE WISH CARD
// =========================================================
//
// Winter Observatory 2027
//
// Features:
// - Compact layout
// - No unnecessary fixed heights
// - Equipped avatar frames
// - Full name and username
// - Responsive design
// - Public/private wish handling
// - Ornament detail action
// - Profile navigation
// - Uzbek date formatting
//
// =========================================================

// =========================================================
// AUTHOR DATA
// =========================================================

function getAuthor(ornament) {
  const user =
    ornament?.user &&
    typeof ornament.user === "object"
      ? ornament.user
      : {};

  const username = String(
    ornament?.username ||
    user.username ||
    ""
  ).trim();

  const displayName =
    ornament?.display_name ||
    user.display_name ||
    user.full_name ||
    [
      user.first_name,
      user.last_name,
    ].filter(Boolean).join(" ") ||
    username ||
    "FSociety a’zosi";

  const image =
    ornament?.image ||
    ornament?.avatar ||
    ornament?.avatar_url ||
    user.image ||
    user.avatar ||
    null;

  return {
    username,
    displayName,
    avatarUrl: getUserAvatarUrl({
      image,
      username,
    }),
  };
}

// =========================================================
// MAIN CARD
// =========================================================

function CommunityTreeWishCard({
  ornament,
  onSelect,
  className = "",
}) {
  if (!ornament) {
    return null;
  }

  // =====================================================
  // DATA
  // =====================================================

  const author = getAuthor(ornament);

  const ornamentInfo =
    getOrnamentInfo(
      ornament.ornament_type
    );

  const OrnamentIcon =
    ornamentInfo.Icon || Star;

  const isPrivate =
    ornament.is_public === false ||
    ornament.wish_visible === false ||
    ornament.wish === null;

  const wish =
    !isPrivate &&
    typeof ornament.wish === "string"
      ? ornament.wish.trim()
      : "";

  const profilePath = author.username
    ? `/${encodeURIComponent(
        author.username
      )}/profile`
    : null;

  // =====================================================
  // OPEN DETAIL
  // =====================================================

  const openDetail = () => {
    onSelect?.(ornament);
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <article
      className={`
        group relative
        flex w-full min-w-0
        flex-col overflow-hidden
        rounded-[24px]

        border border-[#dce8e5]
        bg-white/90
        text-slate-900

        shadow-[0_12px_35px_rgba(16,37,40,.055)]
        backdrop-blur-xl

        transition-[transform,border-color,box-shadow]
        duration-200

        hover:-translate-y-0.5
        hover:border-emerald-400/40
        hover:shadow-[0_16px_45px_rgba(16,37,40,.12)]

        dark:border-white/10
        dark:bg-[#0b1d2c]/95
        dark:text-white
        dark:hover:border-amber-300/25

        motion-reduce:transition-none

        ${className}
      `}
    >
      {/* GOLD TOP LINE */}

      <div
        aria-hidden="true"
        className="
          absolute inset-x-0 top-0
          h-[2px]
          bg-gradient-to-r
          from-transparent
          via-amber-300
          to-transparent
        "
      />

      {/* =========================================
          CARD HEADER
      ========================================= */}

      <header
        className="
          relative flex
          items-center justify-between
          gap-3

          border-b
          border-slate-200/80

          px-4 py-3

          dark:border-white/10

          sm:px-5
        "
      >
        <span
          className="
            inline-flex items-center
            gap-1.5

            text-[10px] font-black
            uppercase tracking-[.15em]

            text-emerald-700
            dark:text-emerald-300
          "
        >
          <Sparkles
            size={13}
            aria-hidden="true"
          />

          WINTER WISHES
        </span>

        <span
          className="
            rounded-md
            border border-amber-400/20
            bg-amber-400/[.08]

            px-2 py-1

            font-mono text-[10px]
            font-bold

            text-amber-700
            dark:text-amber-200
          "
        >
          2027
        </span>
      </header>

      {/* =========================================
          AUTHOR + ORNAMENT
      ========================================= */}

      <div
        className="
          relative flex min-w-0
          items-center justify-between
          gap-3

          px-4 pt-4

          sm:px-5
        "
      >
        <div
          className="
            flex min-w-0
            items-center gap-2.5
          "
        >
          {/* AVATAR WITH EQUIPPED FRAME */}

          <div
            className="
              relative flex
              h-[66px] w-[66px]
              shrink-0
              items-center justify-center
              overflow-visible
            "
          >
            <PublicFramedAvatar
              username={author.username}
              avatarUrl={author.avatarUrl}
              displayName={author.displayName}
              className="h-[48px] w-[48px]"
              plainClassName="rounded-full"
              showFrame={Boolean(
                author.username
              )}
              loading="lazy"
            />
          </div>

          {/* NAME + USERNAME */}

          <div className="min-w-0">
            <p
              className="
                break-words
                text-sm font-extrabold
                leading-5

                text-slate-900
                dark:text-white
              "
              style={{
                overflowWrap: "anywhere",
              }}
            >
              {author.displayName}
            </p>

            <p
              className="
                mt-1 break-all
                text-xs font-semibold
                leading-4

                text-emerald-700
                dark:text-emerald-300
              "
            >
              {author.username
                ? `@${author.username}`
                : "FSociety a’zosi"}
            </p>
          </div>
        </div>

        {/* ORNAMENT TYPE */}

        <div
          className="
            relative grid
            h-12 w-12 shrink-0
            place-items-center

            rounded-2xl
            border border-amber-300/25
            bg-[#102a34]
          "
          title={ornamentInfo.label}
        >
          <OrnamentIcon
            size={23}
            color={
              ornamentInfo.color ||
              "#e9bb72"
            }
            strokeWidth={1.8}
            aria-hidden="true"
          />

          {isPrivate && (
            <span
              aria-label="Maxfiy tilak"
              title="Maxfiy tilak"
              className="
                absolute -bottom-1 -right-1

                grid h-6 w-6
                place-items-center

                rounded-full
                border-2 border-white

                bg-amber-400
                text-[#14252b]

                dark:border-[#0b1d2c]
              "
            >
              <LockKeyhole
                size={12}
                aria-hidden="true"
              />
            </span>
          )}
        </div>
      </div>

      {/* =========================================
          WISH CONTENT
      ========================================= */}

      <div
        className="
          min-w-0
          px-4 pb-4 pt-4
          sm:px-5
        "
      >
        {isPrivate ? (
          // =====================================
          // PRIVATE WISH
          // =====================================

          <div
            className="
              rounded-2xl
              border border-dashed
              border-amber-400/25

              bg-amber-400/[.065]

              px-4 py-4
              text-center
            "
          >
            <div
              className="
                mx-auto grid
                h-11 w-11
                place-items-center

                rounded-xl
                border border-amber-400/25
                bg-amber-400/10

                text-amber-700
                dark:text-amber-200
              "
            >
              <LockKeyhole
                size={22}
                aria-hidden="true"
              />
            </div>

            <p
              className="
                mt-2 text-sm
                font-extrabold

                text-slate-900
                dark:text-white
              "
            >
              Bu tilak maxfiy saqlangan
            </p>

            <p
              className="
                mt-1 text-xs leading-5
                text-slate-600
                dark:text-slate-300
              "
            >
              Bezak ochiq, tilak matnini
              esa faqat egasi ko‘ra oladi.
            </p>

            <button
              type="button"
              onClick={openDetail}
              className="
                mt-3 inline-flex
                min-h-9
                items-center justify-center
                gap-2

                rounded-xl
                border border-amber-400/20
                bg-amber-400/10

                px-4 py-2

                text-xs font-extrabold
                text-amber-800

                hover:bg-amber-400/20

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-amber-400

                dark:text-amber-200
              "
            >
              <ShieldCheck
                size={15}
                aria-hidden="true"
              />

              Bezakni ko‘rish

              <ArrowRight
                size={14}
                aria-hidden="true"
              />
            </button>
          </div>
        ) : (
          // =====================================
          // PUBLIC WISH
          // =====================================

          <div
            className="
              rounded-2xl
              bg-slate-50/70
              px-4 py-4

              dark:bg-white/[.035]
            "
          >
            <Quote
              size={19}
              className="
                mb-2 text-amber-500/70
                dark:text-amber-300/70
              "
              aria-hidden="true"
            />

            <p
              className="
                line-clamp-4
                whitespace-pre-wrap
                break-words

                text-sm leading-6
                text-slate-700
                dark:text-slate-200
              "
            >
              {wish ||
                "Tilak matni mavjud emas."}
            </p>

            <button
              type="button"
              onClick={openDetail}
              className="
                mt-3 inline-flex
                min-h-9 items-center
                gap-2 rounded-lg

                text-xs font-extrabold
                text-emerald-700

                hover:text-emerald-500

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-emerald-400

                dark:text-emerald-300
              "
            >
              Tilakni o‘qish

              <ArrowRight
                size={15}
                aria-hidden="true"
              />
            </button>
          </div>
        )}

        {/* =====================================
            FOOTER — DATE + PROFILE
        ===================================== */}

        <footer
          className="
            mt-4 flex min-w-0
            items-center justify-between
            gap-3

            border-t border-slate-200
            pt-3

            dark:border-white/10
          "
        >
          <time
            dateTime={
              ornament.created_at ||
              undefined
            }
            className="
              inline-flex min-w-0
              items-center gap-1.5

              text-[11px] font-medium
              text-slate-500
              dark:text-slate-400
            "
          >
            <CalendarDays
              size={13}
              className="shrink-0"
              aria-hidden="true"
            />

            <span>
              {formatCommunityTreeDateShort(
                ornament.created_at
              )}
            </span>
          </time>

          {profilePath && (
            <Link
              to={profilePath}
              className="
                inline-flex shrink-0
                items-center gap-1

                rounded-lg

                text-xs font-bold
                text-emerald-700

                hover:text-emerald-500

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-emerald-400

                dark:text-emerald-300
              "
            >
              Profil

              <ArrowUpRight
                size={14}
                aria-hidden="true"
              />
            </Link>
          )}
        </footer>
      </div>
    </article>
  );
}

export default memo(
  CommunityTreeWishCard
);

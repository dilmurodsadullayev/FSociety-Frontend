
import React, { memo } from "react";

import { Link } from "react-router-dom";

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
// - Compact premium card
// - No unnecessary fixed heights
// - Public / private wishes
// - Equipped user profile frames
// - Full display name and username
// - Ornament information
// - Detail modal integration
// - User profile navigation
// - Uzbek date formatting
// - Light / Dark mode
// - Responsive layout
//
// Privacy:
// Approved ornaments are publicly visible.
// Private wish contents remain hidden.
//
// =========================================================

// =========================================================
// HELPERS
// =========================================================

const normalizeText = (value) => {
  return typeof value === "string"
    ? value.trim()
    : "";
};

// =========================================================
// AUTHOR INFORMATION
// =========================================================

function getAuthor(ornament) {
  const user =
    ornament?.user &&
    typeof ornament.user === "object"
      ? ornament.user
      : {};

  const username =
    normalizeText(ornament?.username) ||
    normalizeText(user.username);

  const firstName =
    normalizeText(user.first_name);

  const lastName =
    normalizeText(user.last_name);

  const fullName = [
    firstName,
    lastName,
  ]
    .filter(Boolean)
    .join(" ");

  const displayName =
    normalizeText(ornament?.display_name) ||
    normalizeText(user.display_name) ||
    normalizeText(user.full_name) ||
    fullName ||
    username ||
    "FSociety a’zosi";

  const image =
    ornament?.image ||
    ornament?.avatar_url ||
    ornament?.avatar ||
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
// WISH PRIVACY
// =========================================================

function isPrivateWish(ornament) {
  return (
    ornament?.is_public === false ||
    ornament?.wish_visible === false ||
    ornament?.wish === null
  );
}

// =========================================================
// AUTHOR ROW
// =========================================================

const WishAuthor = memo(
  function WishAuthor({ author }) {
    return (
      <div
        className="
          flex min-w-0 flex-1
          items-center gap-2.5
        "
      >
        {/* =====================================
            EQUIPPED AVATAR FRAME
        ===================================== */}

        <div
          className="
            relative flex h-[62px]
            w-[62px] shrink-0
            items-center justify-center
            overflow-visible
          "
        >
          <PublicFramedAvatar
            username={author.username}
            avatarUrl={author.avatarUrl}
            displayName={author.displayName}
            className="h-[46px] w-[46px]"
            plainClassName="rounded-full"
            showFrame={Boolean(author.username)}
            loading="lazy"
          />
        </div>

        {/* =====================================
            NAME + USERNAME
        ===================================== */}

        <div className="min-w-0 flex-1">
          <p
            title={author.displayName}
            className="
              break-words text-[13px]
              font-extrabold leading-5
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
            title={
              author.username
                ? `@${author.username}`
                : "FSociety a’zosi"
            }
            className="
              mt-0.5 break-all
              text-[11px] font-semibold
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
    );
  }
);

// =========================================================
// PUBLIC WISH
// =========================================================

const PublicWish = memo(
  function PublicWish({
    wish,
    onOpen,
  }) {
    return (
      <div
        className="
          rounded-[16px]
          border border-slate-200/70
          bg-gradient-to-br
          from-slate-50
          to-emerald-50/40

          px-3.5 py-3

          dark:border-white/[0.07]
          dark:from-white/[0.045]
          dark:to-emerald-400/[0.025]
        "
      >
        {/* WISH TEXT */}

        <div
          className="
            flex min-w-0
            items-start gap-2.5
          "
        >
          <Quote
            size={17}
            className="
              mt-0.5 shrink-0
              rotate-180
              text-amber-500/75
              dark:text-amber-300/75
            "
            aria-hidden="true"
          />

          <p
            className="
              line-clamp-3
              min-w-0
              whitespace-pre-wrap
              break-words

              text-[13px]
              font-medium leading-[1.7]

              text-slate-700
              dark:text-slate-200
            "
          >
            {wish ||
              "Tilak matni mavjud emas."}
          </p>
        </div>

        {/* READ FULL WISH */}

        <button
          type="button"
          onClick={onOpen}
          className="
            group/action
            mt-2.5 inline-flex
            min-h-8 items-center gap-1.5

            rounded-lg px-1.5 py-1

            text-[11px] font-extrabold
            text-emerald-700

            transition-colors

            hover:text-emerald-500

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-emerald-400

            dark:text-emerald-300
            dark:hover:text-emerald-200
          "
        >
          Tilakni o‘qish

          <ArrowRight
            size={14}
            className="
              transition-transform
              group-hover/action:translate-x-1
              motion-reduce:transition-none
            "
            aria-hidden="true"
          />
        </button>
      </div>
    );
  }
);

// =========================================================
// PRIVATE WISH
// =========================================================

const PrivateWish = memo(
  function PrivateWish({ onOpen }) {
    return (
      <div
        className="
          rounded-[16px]
          border border-dashed
          border-amber-400/25

          bg-gradient-to-br
          from-amber-400/[0.075]
          to-transparent

          px-3.5 py-3

          dark:border-amber-300/20
        "
      >
        {/* =====================================
            PRIVACY INFORMATION
        ===================================== */}

        <div
          className="
            flex items-start gap-3
          "
        >
          <div
            className="
              grid h-10 w-10
              shrink-0 place-items-center

              rounded-xl
              border border-amber-400/25
              bg-amber-400/10

              text-amber-700
              dark:text-amber-200
            "
          >
            <LockKeyhole
              size={19}
              strokeWidth={1.9}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p
              className="
                text-[13px]
                font-extrabold leading-5

                text-slate-900
                dark:text-white
              "
            >
              Bu tilak maxfiy saqlangan
            </p>

            <p
              className="
                mt-1 text-[11px]
                leading-[1.6]

                text-slate-600
                dark:text-slate-300
              "
            >
              Bezak ko‘rinadi, tilakni esa
              faqat egasi o‘qiy oladi.
            </p>
          </div>
        </div>

        {/* =====================================
            VIEW ORNAMENT
        ===================================== */}

        <button
          type="button"
          onClick={onOpen}
          className="
            group/action

            mt-2.5 inline-flex
            min-h-8 items-center
            justify-center gap-1.5

            rounded-lg
            border border-amber-400/20
            bg-amber-400/10

            px-3 py-1.5

            text-[11px] font-extrabold
            text-amber-800

            transition-colors

            hover:border-amber-400/40
            hover:bg-amber-400/20

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-amber-400

            dark:text-amber-200
          "
        >
          <ShieldCheck
            size={13}
            aria-hidden="true"
          />

          Bezakni ko‘rish

          <ArrowRight
            size={13}
            className="
              transition-transform
              group-hover/action:translate-x-1
              motion-reduce:transition-none
            "
            aria-hidden="true"
          />
        </button>
      </div>
    );
  }
);

// =========================================================
// MAIN COMPONENT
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
  // AUTHOR
  // =====================================================

  const author = getAuthor(ornament);

  const profilePath = author.username
    ? `/${encodeURIComponent(
        author.username
      )}/profile`
    : null;

  // =====================================================
  // ORNAMENT
  // =====================================================

  const ornamentInfo =
    getOrnamentInfo(
      ornament.ornament_type
    );

  const OrnamentIcon =
    ornamentInfo?.Icon || Star;

  const ornamentColor =
    ornamentInfo?.color || "#e9bb72";

  const ornamentLabel =
    ornamentInfo?.label ||
    "Bayram bezagi";

  // =====================================================
  // PRIVACY
  // =====================================================

  const privateWish =
    isPrivateWish(ornament);

  const publicWish =
    !privateWish &&
    typeof ornament.wish === "string"
      ? ornament.wish.trim()
      : "";

  // =====================================================
  // OPEN DETAIL MODAL
  // =====================================================

  const handleOpenDetail = () => {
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

        rounded-[22px]

        border border-[#dce8e5]

        bg-white/[0.94]

        text-slate-900

        shadow-[0_10px_30px_rgba(16,37,40,.055)]

        backdrop-blur-xl

        transition-[transform,border-color,box-shadow]
        duration-200

        hover:-translate-y-0.5
        hover:border-emerald-400/40
        hover:shadow-[0_16px_40px_rgba(16,37,40,.11)]

        dark:border-white/10
        dark:bg-[#0b1d2c]/95
        dark:text-white
        dark:shadow-[0_12px_35px_rgba(0,0,0,.14)]
        dark:hover:border-amber-300/30

        motion-reduce:transition-none

        ${className}
      `}
    >
      {/* =========================================
          GOLD ACCENT
      ========================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-x-0 top-0 h-[2px]

          bg-gradient-to-r
          from-transparent
          via-amber-300/90
          to-transparent
        "
      />

      {/* =========================================
          HEADER
      ========================================= */}

      <header
        className="
          relative flex items-center
          justify-between gap-3

          border-b
          border-slate-200/80

          px-4 py-2.5

          dark:border-white/[0.07]
        "
      >
        <span
          className="
            inline-flex items-center
            gap-1.5

            text-[9px] font-black
            uppercase tracking-[.16em]

            text-emerald-700
            dark:text-emerald-300
          "
        >
          <Sparkles
            size={12}
            aria-hidden="true"
          />

          WINTER WISHES
        </span>

        <span
          className="
            rounded-md
            border border-amber-400/20
            bg-amber-400/[0.08]

            px-2 py-0.5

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
          AUTHOR + ORNAMENT ROW
      ========================================= */}

      <div
        className="
          relative flex min-w-0
          items-center justify-between
          gap-2.5

          px-4 py-3
        "
      >
        {/* PROFILE FRAME */}

        <WishAuthor
          author={author}
        />

        {/* ORNAMENT ICON */}

        <div
          className="
            relative grid h-11 w-11
            shrink-0 place-items-center

            rounded-[14px]
            border border-amber-300/25

            bg-gradient-to-br
            from-[#16363d]
            to-[#0b1d2c]

            shadow-[inset_0_1px_0_rgba(255,255,255,.08)]
          "
          title={ornamentLabel}
          aria-label={ornamentLabel}
        >
          <OrnamentIcon
            size={22}
            color={ornamentColor}
            strokeWidth={1.8}
            aria-hidden="true"
          />

          {privateWish && (
            <span
              title="Maxfiy tilak"
              aria-label="Maxfiy tilak"
              className="
                absolute -bottom-1
                -right-1

                grid h-5 w-5
                place-items-center

                rounded-full

                border-2 border-white

                bg-amber-400
                text-[#14252b]

                dark:border-[#0b1d2c]
              "
            >
              <LockKeyhole
                size={10}
                aria-hidden="true"
              />
            </span>
          )}
        </div>
      </div>

      {/* =========================================
          WISH PREVIEW
      ========================================= */}

      <div
        className="
          relative min-w-0
          px-4 pb-3
        "
      >
        {privateWish ? (
          <PrivateWish
            onOpen={handleOpenDetail}
          />
        ) : (
          <PublicWish
            wish={publicWish}
            onOpen={handleOpenDetail}
          />
        )}
      </div>

      {/* =========================================
          FOOTER
      ========================================= */}

      <footer
        className="
          relative flex min-w-0
          flex-wrap items-center
          justify-between gap-2.5

          border-t
          border-slate-200/80

          px-4 py-2.5

          dark:border-white/[0.07]
        "
      >
        {/* DATE */}

        <time
          dateTime={
            ornament.created_at ||
            undefined
          }
          className="
            inline-flex min-w-0
            items-center gap-1.5

            text-[10px] font-medium
            leading-5

            text-slate-500
            dark:text-slate-400
          "
        >
          <CalendarDays
            size={13}
            className="shrink-0"
            aria-hidden="true"
          />

          <span className="break-words">
            {formatCommunityTreeDateShort(
              ornament.created_at
            )}
          </span>
        </time>

        {/* PROFILE LINK */}

        {profilePath && (
          <Link
            to={profilePath}
            className="
              inline-flex min-h-8
              shrink-0 items-center gap-1

              rounded-lg px-2 py-1

              text-[11px] font-bold

              text-emerald-700

              transition-colors

              hover:bg-emerald-400/10
              hover:text-emerald-600

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-emerald-400

              dark:text-emerald-300
              dark:hover:text-emerald-200
            "
          >
            Profil

            <ArrowUpRight
              size={13}
              aria-hidden="true"
            />
          </Link>
        )}
      </footer>
    </article>
  );
}

export default memo(
  CommunityTreeWishCard
);

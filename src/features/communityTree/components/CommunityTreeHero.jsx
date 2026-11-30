
import React, {
  memo,
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Gift,
  Heart,
  LockKeyhole,
  Pencil,
  ShieldCheck,
  Sparkles,
  Star,
  TreePine,
} from "lucide-react";

import axiosInstance from "../../../services/api";

import PublicFramedAvatar from "../../../components/ui/PublicFramedAvatar";

import {
  formatCommunityTreeDateShort,
  formatCommunityTreeTime,
} from "../../../utils/formatCommunityTreeDate";

import useAllCommunityTreeOrnaments from "../hooks/useAllCommunityTreeOrnaments";

import TreeArtwork from "./TreeArtwork";
import OrnamentFormModal from "./OrnamentFormModal";

// =========================================================
// FSOCIETY — COMMUNITY TREE HERO
// =========================================================
//
// Theme: Winter Observatory 2027
//
// Features:
// - Responsive interactive Christmas tree
// - All approved ornaments
// - Independent ornament collection
// - Create/edit modal
// - POST/PATCH integration
// - Candy cane enabled
// - Public/private wishes
// - Owner ornament state
// - Owner avatar with equipped frame
// - PublicFramedAvatar integration
// - Event status and timeline
// - Gallery links
// - Optional compatibility with parent form
// - Dark/light mode
//
// =========================================================

// =========================================================
// EVENT STATUS
// =========================================================

const EVENT_STATUS = {
  active: [
    "Archa bezatish ochiq",
    "bg-emerald-300",
    "border-emerald-300/25 bg-emerald-300/10 text-emerald-200",
  ],

  scheduled: [
    "Tez orada ochiladi",
    "bg-amber-300",
    "border-amber-300/25 bg-amber-300/10 text-amber-200",
  ],

  finished: [
    "Tadbir yakunlangan",
    "bg-slate-300",
    "border-white/15 bg-white/5 text-slate-300",
  ],

  disabled: [
    "Archa hozir yopiq",
    "bg-slate-400",
    "border-white/15 bg-white/5 text-slate-300",
  ],
};

// =========================================================
// EVENT STATUS COMPONENT
// =========================================================

const EventStatus = memo(
  function EventStatus({
    status,
  }) {
    const [
      label,
      dot,
      colors,
    ] =
      EVENT_STATUS[status] ||
      EVENT_STATUS.disabled;

    return (
      <span
        className={`
          inline-flex items-center gap-2
          rounded-full border
          px-3 py-2
          text-[11px] font-bold
          ${colors}
        `}
      >
        <span
          aria-hidden="true"
          className={`
            h-2 w-2 shrink-0
            rounded-full
            ${dot}
          `}
        />

        {label}
      </span>
    );
  }
);

// =========================================================
// OWNER ORNAMENT — PROFILE FRAME
// =========================================================
//
// TreeOrnamentMineSerializer provides:
//
// username
// display_name
// image
// ornament_type
// moderation_status
// is_public
//
// PublicFramedAvatar automatically fetches
// the equipped frame using username.
//
// =========================================================

const MyOrnament = memo(
  function MyOrnament({
    mine,
    onSelect,
  }) {
    if (!mine) {
      return null;
    }

    const labels = {
      approved: "Tasdiqlangan",
      pending: "Moderatsiyada",
      hidden: "Yashirilgan",
    };

    const statusColors = {
      approved:
        "border-emerald-300/25 bg-emerald-300/10 text-emerald-200",

      pending:
        "border-amber-300/25 bg-amber-300/10 text-amber-200",

      hidden:
        "border-rose-300/25 bg-rose-300/10 text-rose-200",
    };

    const username =
      typeof mine.username === "string"
        ? mine.username.trim()
        : typeof mine.user?.username === "string"
          ? mine.user.username.trim()
          : "";

    const displayName =
      mine.display_name ||
      mine.user?.display_name ||
      mine.user?.full_name ||
      username ||
      "FSociety a’zosi";

    const avatarUrl =
      mine.image ||
      mine.avatar_url ||
      mine.avatar ||
      mine.user?.image ||
      mine.user?.avatar ||
      null;

    const moderationStatus =
      mine.moderation_status ||
      "pending";

    const statusLabel =
      labels[moderationStatus] ||
      "Tekshirilmoqda";

    const statusClass =
      statusColors[moderationStatus] ||
      statusColors.pending;

    return (
      <button
        type="button"
        onClick={() =>
          onSelect?.({
            ...mine,
            _isMine: true,
          })
        }
        className="
          group mt-7 flex w-full
          items-center gap-3
          rounded-[20px]
          border border-emerald-300/20
          bg-gradient-to-r
          from-emerald-300/10
          to-cyan-300/[.035]
          p-4 text-left
          transition-colors
          hover:border-emerald-300/40
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-emerald-300
        "
      >
        {/* ==========================================
            OWNER AVATAR + EQUIPPED FRAME
        ========================================== */}

        <span
          className="
            relative flex h-[68px] w-[68px]
            shrink-0 items-center
            justify-center
            sm:h-[76px] sm:w-[76px]
          "
        >
          <PublicFramedAvatar
            username={username}
            avatarUrl={avatarUrl}
            displayName={displayName}
            className="h-12 w-12 sm:h-14 sm:w-14"
            plainClassName="rounded-full"
            showFrame={Boolean(username)}
            loading="lazy"
          />

          <span
            aria-hidden="true"
            className="
              pointer-events-none
              absolute bottom-0.5
              right-0.5 z-20
              h-4 w-4 rounded-full
              border-[3px]
              border-[#0b2c35]
              bg-emerald-400
            "
          />
        </span>

        {/* ==========================================
            OWNER INFO
        ========================================== */}

        <span className="min-w-0 flex-1">
          <span
            className="
              block truncate
              text-sm font-extrabold
              text-white
            "
          >
            Mening bezagim
          </span>

          <span
            className="
              mt-1 block truncate
              text-xs font-medium
              text-emerald-100/70
            "
          >
            {username
              ? `@${username}`
              : displayName}
          </span>

          <span
            className="
              mt-2 flex flex-wrap
              items-center gap-2
            "
          >
            <span
              className={`
                inline-flex items-center
                rounded-full border
                px-2 py-1
                text-[10px] font-bold
                ${statusClass}
              `}
            >
              {statusLabel}
            </span>

            {mine.is_public === false && (
              <span
                className="
                  inline-flex items-center
                  gap-1 rounded-full
                  border border-amber-300/25
                  bg-amber-300/10
                  px-2 py-1
                  text-[10px] font-bold
                  text-amber-200
                "
              >
                <LockKeyhole
                  size={11}
                  aria-hidden="true"
                />

                Maxfiy tilak
              </span>
            )}
          </span>
        </span>

        {/* ==========================================
            DETAIL ARROW
        ========================================== */}

        <ArrowUpRight
          size={18}
          aria-hidden="true"
          className="
            shrink-0 text-emerald-200
            transition-transform
            group-hover:-translate-y-0.5
            group-hover:translate-x-0.5
            motion-reduce:transition-none
          "
        />
      </button>
    );
  }
);

// =========================================================
// EVENT DATE
// =========================================================

const DateItem = memo(
  function DateItem({
    label,
    value,
    start,
  }) {
    return (
      <div className="relative min-w-0">
        <span
          aria-hidden="true"
          className={`
            mb-4 block h-3 w-3
            rounded-full border-[3px]
            border-[#061522]

            ${
              start
                ? "bg-emerald-300"
                : "bg-amber-300"
            }
          `}
        />

        <p
          className="
            text-[11px] font-medium
            text-slate-400
          "
        >
          {label}
        </p>

        <p
          className="
            mt-1.5 break-words
            text-sm font-extrabold
            leading-6 text-white
            sm:text-[15px]
          "
        >
          {formatCommunityTreeDateShort(
            value
          )}
        </p>

        {value && (
          <span
            className={`
              mt-2 inline-flex
              items-center gap-1.5
              rounded-lg border
              px-2.5 py-1.5
              text-xs font-bold
              tabular-nums

              ${
                start
                  ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-200"
                  : "border-amber-300/20 bg-amber-300/10 text-amber-200"
              }
            `}
          >
            <Clock3
              size={13}
              aria-hidden="true"
            />

            {formatCommunityTreeTime(
              value
            )}
          </span>
        )}
      </div>
    );
  }
);

// =========================================================
// EVENT TIMELINE
// =========================================================

const EventTimeline = memo(
  function EventTimeline({
    tree,
  }) {
    if (!tree) {
      return null;
    }

    return (
      <section
        aria-label="Archa bezatish taqvimi"
        className="
          relative mt-8
          overflow-hidden
          rounded-[22px]
          border border-white/10
          bg-[#061522]/75
          p-5
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-x-0 top-0
            h-px bg-gradient-to-r
            from-transparent
            via-amber-300/35
            to-transparent
          "
        />

        <div
          className="
            flex items-center
            justify-between gap-3
          "
        >
          <span
            className="
              inline-flex items-center
              gap-2
              text-[11px] font-black
              uppercase tracking-[.13em]
              text-amber-200
            "
          >
            <CalendarDays
              size={17}
              aria-hidden="true"
            />

            Bezatish taqvimi
          </span>

          <Sparkles
            size={16}
            className="text-amber-300/50"
            aria-hidden="true"
          />
        </div>

        <div
          className="
            relative mt-6 grid
            grid-cols-2 gap-4
            sm:gap-5
          "
        >
          <span
            aria-hidden="true"
            className="
              pointer-events-none
              absolute left-[6px]
              top-[5px] h-px
              bg-gradient-to-r
              from-emerald-300/65
              to-amber-300/65
            "
            style={{
              width: "calc(50% - 6px)",
            }}
          />

          <DateItem
            label="Boshlanish"
            value={tree.starts_at}
            start
          />

          <DateItem
            label="Yakun"
            value={tree.ends_at}
            start={false}
          />
        </div>

        <div
          className="
            mt-5 flex items-center
            gap-2 border-t
            border-white/[.08]
            pt-4 text-[11px]
            text-slate-400
          "
        >
          <Clock3
            size={14}
            aria-hidden="true"
          />

          Vaqt: O‘zbekiston (Toshkent)
        </div>
      </section>
    );
  }
);

// =========================================================
// MAIN HERO
// =========================================================

function CommunityTreeHero({
  tree = null,
  mine = null,
  ornaments = [],
  canCreate = false,
  canEdit = false,
  isLoggedIn = false,
  onOpenForm,
  onOrnamentSaved,
  preferExternalForm = false,
  onSelect,
  eventSlug,
  apiClient = axiosInstance,
  apiPrefix = "/community-tree",
}) {
  // =====================================================
  // EVENT SLUG
  // =====================================================

  const slug =
    eventSlug ||
    tree?.event_slug ||
    "new-year-2027";

  // =====================================================
  // INDEPENDENT MODAL STATE
  // =====================================================

  const [formOpen, setFormOpen] =
    useState(false);

  const [savedMine, setSavedMine] =
    useState(null);

  // =====================================================
  // RESET WHEN EVENT CHANGES
  // =====================================================

  useEffect(() => {
    setSavedMine(null);
    setFormOpen(false);
  }, [slug]);

  const currentMine = savedMine || mine;

  // =====================================================
  // APPROVED ORNAMENTS
  // =====================================================

  const scene =
    useAllCommunityTreeOrnaments({
      client: apiClient,
      apiPrefix,
      eventSlug: slug,
    });

  // During loading, gallery ornaments can
  // be used as an initial visual preview.

  const approvedOrnaments =
    scene.loaded
      ? scene.ornaments
      : ornaments;

  // =====================================================
  // PERMISSIONS
  // =====================================================

  const canWrite = Boolean(
    canCreate || canEdit
  );

  const showLogin =
    !isLoggedIn &&
    !currentMine &&
    tree?.status === "active";

  // =====================================================
  // OPEN FORM
  // =====================================================

  const handleOpenForm = useCallback(() => {
    if (
      preferExternalForm &&
      typeof onOpenForm === "function"
    ) {
      onOpenForm();
      return;
    }

    setFormOpen(true);
  }, [
    preferExternalForm,
    onOpenForm,
  ]);

  // =====================================================
  // SAVE ORNAMENT
  // =====================================================
  //
  // POST:
  // /community-tree/<slug>/mine/
  //
  // PATCH:
  // /community-tree/<slug>/mine/
  //
  // =====================================================

  const handleSaveOrnament = useCallback(
    async (payload) => {
      const endpoint =
        `${String(apiPrefix).replace(/\/+$/, "")}` +
        `/${encodeURIComponent(slug)}/mine/`;

      const editing = Boolean(
        currentMine?.id
      );

      const response = editing
        ? await apiClient.patch(
            endpoint,
            payload
          )
        : await apiClient.post(
            endpoint,
            payload
          );

      const body = response?.data || {};

      const nextOrnament =
        body.ornament || null;

      // =================================================
      // UPDATE OWNER STATE
      // =================================================

      if (nextOrnament) {
        setSavedMine(nextOrnament);
      }

      // =================================================
      // REFRESH APPROVED COLLECTION
      // =================================================
      //
      // Saving is already successful.
      // Refresh failures must not trigger
      // duplicate POST requests.
      //
      // =================================================

      try {
        await scene.refresh?.();
      } catch (refreshError) {
        console.warn(
          "Community Tree: bezaklar ro‘yxati yangilanmadi.",
          refreshError
        );
      }

      // =================================================
      // OPTIONAL PARENT REFRESH
      // =================================================

      if (
        typeof onOrnamentSaved === "function"
      ) {
        try {
          await onOrnamentSaved(
            nextOrnament,
            body
          );
        } catch (callbackError) {
          console.warn(
            "Community Tree: sahifa holati yangilanmadi.",
            callbackError
          );
        }
      }

      return body;
    },
    [
      apiClient,
      apiPrefix,
      slug,
      currentMine?.id,
      scene.refresh,
      onOrnamentSaved,
    ]
  );

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <section
      aria-labelledby="community-tree-title"
      className="
        relative isolate
        overflow-hidden
        rounded-[28px]
        border border-[#263d46]
        bg-[#061522]
        text-white
        shadow-[0_28px_90px_rgba(3,14,29,.20)]
        dark:border-[#24404a]
        sm:rounded-[36px]
      "
    >
      {/* ===============================================
          ATMOSPHERIC BACKGROUND
      =============================================== */}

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
            absolute -left-40 top-16
            h-[500px] w-[500px]
            rounded-full
            bg-teal-400/[.095]
            blur-[110px]
          "
        />

        <div
          className="
            absolute right-[8%] top-[5%]
            h-[340px] w-[340px]
            rounded-full
            bg-amber-300/[.075]
            blur-[100px]
          "
        />

        <div
          className="
            absolute -right-10 -top-14
            select-none
            text-[145px] font-black
            leading-none tracking-[-.09em]
            text-white/[.025]
            sm:text-[230px]
            xl:text-[300px]
          "
        >
          2027
        </div>

        <div
          className="
            absolute inset-0
            opacity-[.045]
          "
          style={{
            backgroundImage:
              "radial-gradient(circle, #b9e8e6 1px, transparent 1px)",
            backgroundSize: "38px 38px",
          }}
        />
      </div>

      {/* ===============================================
          GOLD TOP LINE
      =============================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-x-0 top-0
          z-20 h-px
          bg-gradient-to-r
          from-transparent
          via-amber-300/70
          to-transparent
        "
      />

      {/* ===============================================
          RESPONSIVE LAYOUT
      =============================================== */}

      <div
        className="
          relative grid min-w-0
          xl:grid-cols-[minmax(0,0.36fr)_minmax(0,0.64fr)]
        "
      >
        {/* =============================================
            LEFT INFORMATION
        ============================================= */}

        <div
          className="
            relative z-10 flex
            min-w-0 flex-col
            justify-center
            px-5 pb-8 pt-9
            sm:px-10 sm:pb-10 sm:pt-12
            xl:px-11 xl:py-16
          "
        >
          {/* EDITION BADGE */}

          <span
            className="
              inline-flex w-fit
              items-center gap-2.5
              rounded-full
              border border-amber-300/25
              bg-amber-300/10
              px-3.5 py-2
              text-[10px] font-black
              uppercase tracking-[.16em]
              text-amber-200
            "
          >
            <Star
              size={14}
              fill="currentColor"
              aria-hidden="true"
            />

            NEW YEAR • FSOCIETY 2027
          </span>

          {/* EYEBROW */}

          <p
            className="
              mb-3 mt-8
              flex items-center gap-2
              text-[11px] font-bold
              uppercase tracking-[.2em]
              text-emerald-300/75
            "
          >
            <TreePine
              size={15}
              aria-hidden="true"
            />

            Bir hamjamiyat. Bir archa.
          </p>

          {/* MAIN TITLE */}

          <h1
            id="community-tree-title"
            className="
              text-[42px] font-black
              leading-[1.06]
              tracking-[-.055em]
              sm:text-[58px]
              xl:text-[62px]
              2xl:text-[74px]
            "
          >
            Orzular

            <span
              className="
                block bg-gradient-to-r
                from-[#fff0bc]
                via-[#e7b85d]
                to-[#fff1c8]
                bg-clip-text
                text-transparent
              "
            >
              archasi.
            </span>
          </h1>

          {/* DESCRIPTION */}

          <p
            className="
              mt-6 max-w-[460px]
              text-sm leading-8
              text-[#b5c8d0]
              sm:text-[15px]
            "
          >
            Bu archadagi har bir o‘yinchoq —
            FSociety a’zosining bir orzusi.
            O‘zingizga yoqqan bezakni tanlang,
            2027-yil uchun tilak qoldiring
            va hamjamiyat tarixida o‘z
            izingizni qoldiring.
          </p>

          {/* ===========================================
              STATUS + MODERATION
          =========================================== */}

          <div
            className="
              mt-6 flex flex-wrap
              items-center gap-3
            "
          >
            {tree && (
              <EventStatus
                status={tree.status}
              />
            )}

            <span
              className="
                inline-flex items-center
                gap-2
                text-[11px] font-medium
                text-slate-400
              "
            >
              <ShieldCheck
                size={15}
                aria-hidden="true"
              />

              Moderatsiyalangan bezaklar
            </span>
          </div>

          {/* ===========================================
              ACTION BUTTONS
          =========================================== */}

          <div
            className="
              mt-8 flex flex-wrap
              items-center gap-3
            "
          >
            {canWrite && (
              <button
                type="button"
                onClick={handleOpenForm}
                className="
                  group inline-flex
                  min-h-12 items-center
                  justify-center gap-2.5
                  rounded-[15px]
                  bg-gradient-to-r
                  from-[#ffebac]
                  via-[#ebc26e]
                  to-[#d2a350]
                  px-5 py-3.5
                  text-sm font-black
                  text-[#182820]
                  shadow-[0_12px_30px_rgba(212,161,70,.20)]
                  transition-transform
                  hover:-translate-y-0.5
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-amber-200
                  motion-reduce:transition-none
                "
              >
                {currentMine ? (
                  <Pencil
                    size={17}
                    aria-hidden="true"
                  />
                ) : (
                  <Gift
                    size={18}
                    aria-hidden="true"
                  />
                )}

                {currentMine
                  ? "Bezagimni tahrirlash"
                  : "Archaga bezak osish"}

                <ArrowRight
                  size={16}
                  aria-hidden="true"
                />
              </button>
            )}

            {/* LOGIN BUTTON */}

            {showLogin && (
              <Link
                to="/login"
                className="
                  inline-flex min-h-12
                  items-center gap-2
                  rounded-[15px]
                  bg-gradient-to-r
                  from-amber-200
                  to-amber-400
                  px-5 py-3.5
                  text-sm font-black
                  text-slate-900
                  hover:from-amber-100
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-amber-200
                "
              >
                <LockKeyhole
                  size={17}
                  aria-hidden="true"
                />

                Kirish va bezak osish
              </Link>
            )}

            {/* WISHES LINK */}

            <a
              href="#community-wishes"
              className="
                inline-flex min-h-12
                items-center gap-2
                rounded-[15px]
                border border-white/15
                bg-white/[.055]
                px-5 py-3.5
                text-sm font-bold
                text-white
                transition-colors
                hover:bg-white/10
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-white/60
              "
            >
              <Heart
                size={17}
                aria-hidden="true"
              />

              Tilaklar

              <ArrowDown
                size={16}
                aria-hidden="true"
              />
            </a>
          </div>

          {/* ===========================================
              OWNER ORNAMENT WITH PROFILE FRAME
          =========================================== */}

          <MyOrnament
            mine={currentMine}
            onSelect={onSelect}
          />

          {/* ===========================================
              EVENT CALENDAR
          =========================================== */}

          <EventTimeline tree={tree} />

          {/* ===========================================
              SIGNATURE
          =========================================== */}

          <div
            className="
              mt-8 flex items-center
              gap-3 border-t
              border-white/10 pt-6
            "
          >
            <div
              className="
                flex h-10 w-10
                shrink-0 items-center
                justify-center
                rounded-xl
                border border-amber-300/20
                bg-amber-300/10
                text-amber-200
              "
            >
              <Sparkles
                size={19}
                aria-hidden="true"
              />
            </div>

            <p
              className="
                text-xs leading-5
                text-slate-400
              "
            >
              Har bir bezak ortida

              <span
                className="
                  block font-bold
                  text-slate-200
                "
              >
                bitta haqiqiy tilak bor.
              </span>
            </p>
          </div>
        </div>

        {/* =============================================
            RIGHT: INTERACTIVE TREE
        ============================================= */}

        <div
          className="
            relative z-10 flex
            min-w-0 flex-col
            items-center justify-center
            border-t border-white/10
            bg-gradient-to-b
            from-[#081d2c]/75
            via-[#082530]/35
            to-[#051522]/85
            px-3 pb-7 pt-6
            sm:px-6 sm:pt-8
            xl:border-l xl:border-t-0
            xl:px-8 xl:py-10
          "
        >
          {/* TOP TITLE */}

          <div
            className="
              mb-5 flex w-full
              max-w-[840px]
              flex-wrap items-center
              justify-between gap-3
            "
          >
            <div>
              <p
                className="
                  text-[10px] font-black
                  uppercase tracking-[.24em]
                  text-amber-200/70
                "
              >
                THE COMMUNITY TREE
              </p>

              <h2
                className="
                  mt-1 text-base
                  font-extrabold text-white
                "
              >
                2027 Wish Collection
              </h2>
            </div>

            <span
              className="
                inline-flex items-center
                gap-1.5 rounded-full
                border border-emerald-300/20
                bg-emerald-300/[.085]
                px-3 py-2
                text-[11px] font-bold
                text-emerald-200
              "
            >
              <Sparkles
                size={13}
                aria-hidden="true"
              />

              Interaktiv archa
            </span>
          </div>

          {/* ===========================================
              REALISTIC TREE + APPROVED ORNAMENTS
          =========================================== */}

          <TreeArtwork
            key={slug}
            className="max-w-[840px]"
            collectionKey={slug}
            ornaments={approvedOrnaments}
            mine={currentMine}
            loading={scene.loading}
            error={scene.error}
            onRefresh={scene.refresh}
            onSelect={onSelect}
          />

          {/* ===========================================
              INSTRUCTION
          =========================================== */}

          <div
            className="
              mt-3 w-full
              max-w-[840px]
              rounded-2xl
              border border-white/10
              bg-[#04111d]/65
              px-4 py-3
              text-center text-xs
              leading-6 text-slate-300
            "
          >
            <Sparkles
              size={14}
              aria-hidden="true"
              className="
                mr-1 inline-block
                text-amber-200
              "
            />

            O‘yinchoqni bosing — uning egasini
            va ochiq tilagini ko‘ring.
            Maxfiy tilaklar yashiriladi.
          </div>

          {/* GALLERY LINK */}

          <a
            href="#community-wishes"
            className="
              mt-4 inline-flex
              items-center gap-2
              text-xs font-bold
              text-emerald-200
              hover:text-white
              focus-visible:underline
            "
          >
            Tilaklar galereyasi

            <ArrowRight
              size={15}
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      {/* ===============================================
          ORNAMENT FORM MODAL
      =============================================== */}
      {/*
        OrnamentFormModal renders through
        a React Portal into document.body.

        Hero overflow-hidden cannot clip it.

        The currently equipped profile frame
        is independent of the ornament form.
      */}

      {!preferExternalForm && (
        <OrnamentFormModal
          isOpen={formOpen}
          onOpenChange={setFormOpen}
          showTrigger={false}
          onSubmit={handleSaveOrnament}
          mine={currentMine}
          enableCandyCane={true}
          closeOnSuccess={true}
        />
      )}
    </section>
  );
}

export default memo(CommunityTreeHero);

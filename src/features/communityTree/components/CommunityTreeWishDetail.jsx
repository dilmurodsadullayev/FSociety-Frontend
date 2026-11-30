
import React, {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
} from "react";

import { createPortal } from "react-dom";
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  EyeOff,
  LockKeyhole,
  Pencil,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
  X,
} from "lucide-react";

import PublicFramedAvatar from "../../../components/ui/PublicFramedAvatar";

import {
  getUserAvatarUrl,
} from "../../../utils/imageUtils";

import {
  formatCommunityTreeDateTime,
} from "../../../utils/formatCommunityTreeDate";

import {
  getOrnamentInfo,
} from "./OrnamentForm";

// =========================================================
// FSOCIETY — COMMUNITY TREE ORNAMENT DETAIL
// =========================================================
//
// Winter Observatory 2027
//
// - Responsive compact modal
// - Real user name + username
// - Equipped profile frame
// - Ornament information
// - Correct Uzbekistan date
// - Private wish protection
// - Moderation status
// - Owner edit action
// - Profile navigation
// - Keyboard and focus management
// - Portal rendering
//
// =========================================================

// =========================================================
// MODERATION STATES
// =========================================================

const MODERATION_STATES = Object.freeze({
  approved: {
    title: "Tasdiqlangan",
    description:
      "Bu bezak moderatsiyadan muvaffaqiyatli o‘tgan.",
    Icon: CheckCircle2,
    color:
      "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
  },

  pending: {
    title: "Moderatsiyada",
    description:
      "Bezagingiz tekshiruvdan o‘tishini kutmoqda.",
    Icon: ShieldCheck,
    color:
      "border-amber-400/25 bg-amber-400/10 text-amber-200",
  },

  hidden: {
    title: "Yashirilgan",
    description:
      "Ushbu bezak moderatsiya tomonidan yashirilgan.",
    Icon: EyeOff,
    color:
      "border-rose-400/25 bg-rose-400/10 text-rose-200",
  },
});

// =========================================================
// HELPERS
// =========================================================

const normalizeText = (value) =>
  typeof value === "string"
    ? value.trim()
    : "";

function getOwner(ornament) {
  const user =
    ornament?.user &&
    typeof ornament.user === "object"
      ? ornament.user
      : {};

  const username =
    normalizeText(ornament?.username) ||
    normalizeText(user.username) ||
    normalizeText(ornament?.owner?.username);

  const firstName =
    normalizeText(user.first_name);

  const lastName =
    normalizeText(user.last_name);

  const fullName = [
    firstName,
    lastName,
  ].filter(Boolean).join(" ");

  const displayName =
    normalizeText(ornament?.display_name) ||
    normalizeText(ornament?.full_name) ||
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
    image,
  };
}

function getProfilePath(username) {
  return username
    ? `/${encodeURIComponent(username)}/profile`
    : null;
}

// =========================================================
// AUTHOR WITH EQUIPPED FRAME
// =========================================================

const OrnamentAuthor = memo(
  function OrnamentAuthor({ ornament }) {
    const owner = useMemo(
      () => getOwner(ornament),
      [ornament]
    );

    const avatarUrl = useMemo(
      () =>
        getUserAvatarUrl({
          image: owner.image,
          username: owner.username,
        }),
      [owner.image, owner.username]
    );

    return (
      <div
        className="
          mt-4 rounded-2xl
          border border-white/10
          bg-white/[0.055]
          px-3 py-3
        "
      >
        <div
          className="
            flex flex-col
            items-center text-center
          "
        >
          {/* ======================================
              EQUIPPED FRAME
          ====================================== */}

          <div
            className="
              relative flex h-[94px]
              w-[94px] shrink-0
              items-center justify-center
              overflow-visible
            "
          >
            <PublicFramedAvatar
              username={owner.username}
              avatarUrl={avatarUrl}
              displayName={owner.displayName}
              showFrame={Boolean(owner.username)}
              className="h-[62px] w-[62px]"
              plainClassName="rounded-full"
              loading="eager"
            />
          </div>

          {/* ======================================
              FULL NAME
          ====================================== */}

          <div className="mt-1 w-full min-w-0">
            <p
              title={owner.displayName}
              className="
                w-full break-words
                text-sm font-extrabold
                leading-5 text-white
              "
              style={{
                overflowWrap: "anywhere",
              }}
            >
              {owner.displayName}
            </p>

            <p
              title={
                owner.username
                  ? `@${owner.username}`
                  : "FSociety a’zosi"
              }
              className="
                mt-1 w-full break-all
                text-xs font-semibold
                leading-5
                text-emerald-300
              "
            >
              {owner.username
                ? `@${owner.username}`
                : "FSociety a’zosi"}
            </p>
          </div>
        </div>
      </div>
    );
  }
);

// =========================================================
// MODERATION NOTICE
// =========================================================

const ModerationNotice = memo(
  function ModerationNotice({ status }) {
    const config =
      MODERATION_STATES[status] ||
      MODERATION_STATES.pending;

    const Icon = config.Icon;

    return (
      <div
        className={`
          flex items-start gap-3
          rounded-2xl border
          px-4 py-3
          ${config.color}
        `}
      >
        <Icon
          size={18}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />

        <div className="min-w-0">
          <p className="text-xs font-extrabold">
            {config.title}
          </p>

          <p
            className="
              mt-1 text-xs
              leading-5 opacity-90
            "
          >
            {config.description}
          </p>
        </div>
      </div>
    );
  }
);

// =========================================================
// MAIN MODAL
// =========================================================

function CommunityTreeOrnamentDetailModal({
  ornament = null,
  selectedOrnament = null,

  isOpen,
  open,

  onClose,
  onOpenChange,
  onEdit,

  isMine = false,
  canEdit = false,
  currentUsername = "",

  className = "",
}) {
  // =====================================================
  // SELECTED ITEM
  // =====================================================

  const item =
    ornament || selectedOrnament;

  const visible =
    typeof isOpen === "boolean"
      ? isOpen
      : typeof open === "boolean"
        ? open
        : Boolean(item);

  // =====================================================
  // REFS
  // =====================================================

  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const titleId = useId();

  // =====================================================
  // CLOSE
  // =====================================================

  const handleClose = useCallback(() => {
    onOpenChange?.(false);
    onClose?.();
  }, [
    onOpenChange,
    onClose,
  ]);

  // =====================================================
  // KEYBOARD AND SCROLL
  // =====================================================

  useEffect(() => {
    if (
      !visible ||
      !item ||
      typeof document === "undefined"
    ) {
      return undefined;
    }

    const previousOverflow =
      document.body.style.overflow;

    const previousFocus =
      document.activeElement;

    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();

        handleClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const elements =
        dialogRef.current?.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

      if (!elements?.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = elements[0];
      const last = elements[
        elements.length - 1
      ];

      if (
        event.shiftKey &&
        document.activeElement === first
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (
        previousFocus?.isConnected &&
        typeof previousFocus.focus === "function"
      ) {
        previousFocus.focus();
      }
    };
  }, [
    visible,
    item?.id,
    handleClose,
  ]);

  // =====================================================
  // OWNER
  // =====================================================

  const owner = useMemo(
    () => getOwner(item),
    [item]
  );

  const usernameMatches =
    Boolean(owner.username) &&
    Boolean(normalizeText(currentUsername)) &&
    owner.username.toLowerCase() ===
      normalizeText(currentUsername).toLowerCase();

  const ownerView = Boolean(
    isMine ||
    item?._isMine === true ||
    usernameMatches
  );

  const profilePath =
    getProfilePath(owner.username);

  // =====================================================
  // ORNAMENT INFORMATION
  // =====================================================

  const ornamentInfo =
    getOrnamentInfo(item?.ornament_type);

  const OrnamentIcon =
    ornamentInfo?.Icon || Star;

  const ornamentColor =
    ornamentInfo?.color || "#e7b85d";

  const ornamentLabel =
    ornamentInfo?.label || "Bayram bezagi";

  // =====================================================
  // WISH PRIVACY
  // =====================================================

  const isPrivate = Boolean(
    item?.is_public === false ||
    item?.wish_visible === false ||
    item?.wish === null
  );

  const wishAvailable =
    typeof item?.wish === "string" &&
    Boolean(item.wish.trim());

  // A private wish is readable only when the
  // authenticated owner data contains its text.
  //
  // Public serializer must still redact
  // private wish data at the backend level.

  const canReadWish =
    wishAvailable &&
    (!isPrivate || ownerView);

  const wishText = canReadWish
    ? item.wish.trim()
    : "";

  // =====================================================
  // MODERATION
  // =====================================================

  const moderationStatus =
    item?.moderation_status || "approved";

  // =====================================================
  // DATE
  // =====================================================

  const formattedDate =
    formatCommunityTreeDateTime(
      item?.created_at
    );

  // =====================================================
  // EDIT PERMISSIONS
  // =====================================================

  const showEdit = Boolean(
    ownerView &&
    canEdit &&
    typeof onEdit === "function"
  );

  const handleEdit = () => {
    if (!showEdit) {
      return;
    }

    handleClose();
    onEdit(item);
  };

  // =====================================================
  // GUARD
  // =====================================================

  if (
    !visible ||
    !item ||
    typeof document === "undefined"
  ) {
    return null;
  }

  // =====================================================
  // RENDER
  // =====================================================

  return createPortal(
    <div
      className="
        fixed inset-0 z-[99999]
        flex items-center justify-center
        overflow-y-auto
        bg-[#020a13]/85
        p-3 backdrop-blur-md
        sm:p-5
      "
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          handleClose();
        }
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`
          relative my-auto w-full
          max-w-[740px]
          overflow-y-auto
          rounded-[24px]
          border border-amber-300/20
          bg-[#0a1d2b]
          text-white
          shadow-[0_30px_90px_rgba(0,0,0,.5)]
          outline-none
          ${className}
        `}
        style={{
          maxHeight: "calc(100dvh - 24px)",
        }}
      >
        {/* ==========================================
            GOLD TOP BORDER
        ========================================== */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-x-0 top-0
            h-px bg-gradient-to-r
            from-transparent
            via-amber-300/80
            to-transparent
          "
        />

        {/* ==========================================
            HEADER
        ========================================== */}

        <header
          className="
            flex items-center
            justify-between gap-4
            border-b border-white/10
            px-5 py-4
            sm:px-6
          "
        >
          <div className="min-w-0">
            <p
              className="
                flex items-center gap-1.5
                text-[9px] font-black
                uppercase tracking-[.16em]
                text-amber-200
              "
            >
              <Sparkles
                size={12}
                aria-hidden="true"
              />

              FSOCIETY · WINTER 2027
            </p>

            <h2
              id={titleId}
              className="
                mt-1.5 text-lg
                font-extrabold
                text-white
                sm:text-xl
              "
            >
              Bezak va tilak
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Oynani yopish"
            className="
              grid h-9 w-9
              shrink-0 place-items-center
              rounded-xl
              bg-white/[0.07]
              text-slate-300
              transition-colors
              hover:bg-white/15
              hover:text-white
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-amber-300
            "
          >
            <X
              size={18}
              aria-hidden="true"
            />
          </button>
        </header>

        {/* ==========================================
            BODY
        ========================================== */}

        <div className="space-y-3 p-4 sm:p-5">
          <div
            className="
              grid grid-cols-1
              items-start gap-3
              sm:grid-cols-[220px_minmax(0,1fr)]
            "
          >
            {/* ======================================
                LEFT — ORNAMENT + USER
            ====================================== */}

            <div
              className="
                min-w-0 rounded-[20px]
                border border-emerald-300/15
                bg-gradient-to-b
                from-[#10363a]
                to-[#071b29]
                p-4
                text-center
              "
            >
              <p
                className="
                  flex items-center
                  justify-center gap-1.5
                  text-[9px] font-black
                  uppercase tracking-[.14em]
                  text-amber-200
                "
              >
                <Star
                  size={12}
                  fill="currentColor"
                  aria-hidden="true"
                />

                2027 COLLECTION
              </p>

              <div
                className="
                  mx-auto mt-4
                  flex h-[74px] w-[74px]
                  items-center justify-center
                  rounded-[21px]
                  border border-amber-200/25
                  bg-white/[0.07]
                "
              >
                <OrnamentIcon
                  size={34}
                  color={ornamentColor}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </div>

              <p
                className="
                  mt-3 text-sm
                  font-extrabold leading-6
                  text-amber-100
                "
              >
                {ornamentLabel}
              </p>

              {/* FRAMED USER */}

              <OrnamentAuthor
                ornament={item}
              />
            </div>

            {/* ======================================
                RIGHT — WISH + DATE
            ====================================== */}

            <div
              className="
                min-w-0 rounded-[20px]
                border border-white/10
                bg-white/[0.04]
                p-4 sm:p-5
              "
            >
              <div
                className="
                  flex items-center
                  justify-between gap-3
                "
              >
                <p
                  className="
                    text-[10px] font-black
                    uppercase tracking-[.15em]
                    text-emerald-300
                  "
                >
                  2027-YIL ORZUSI
                </p>

                {isPrivate ? (
                  <LockKeyhole
                    size={17}
                    className="text-amber-300"
                    aria-hidden="true"
                  />
                ) : (
                  <Quote
                    size={18}
                    className="text-amber-300/70"
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* WISH CONTENT */}

              <div className="mt-4">
                {canReadWish ? (
                  <p
                    className="
                      whitespace-pre-wrap
                      break-words text-sm
                      font-semibold leading-7
                      text-slate-100
                    "
                  >
                    {wishText}
                  </p>
                ) : isPrivate ? (
                  <div
                    className="
                      flex items-start gap-3
                      rounded-xl
                      border border-amber-300/15
                      bg-amber-300/[0.055]
                      px-3 py-3
                    "
                  >
                    <LockKeyhole
                      size={17}
                      className="
                        mt-0.5 shrink-0
                        text-amber-300
                      "
                      aria-hidden="true"
                    />

                    <div className="min-w-0">
                      <p
                        className="
                          text-sm font-bold
                          text-amber-100
                        "
                      >
                        Bu tilak maxfiy
                      </p>

                      <p
                        className="
                          mt-1 text-xs
                          leading-5
                          text-slate-300
                        "
                      >
                        Tilak matnini faqat
                        uning egasi ko‘ra oladi.
                      </p>
                    </div>
                  </div>
                ) : (
                  <p
                    className="
                      text-sm text-slate-400
                    "
                  >
                    Tilak matni mavjud emas.
                  </p>
                )}
              </div>

              {/* DATE */}

              <div
                className="
                  mt-5 flex items-start
                  gap-2 border-t
                  border-white/10
                  pt-3 text-xs
                  font-medium
                  text-slate-400
                "
              >
                <CalendarDays
                  size={15}
                  className="
                    mt-0.5 shrink-0
                    text-amber-200
                  "
                  aria-hidden="true"
                />

                <time
                  dateTime={
                    item.created_at || undefined
                  }
                  className="
                    break-words leading-5
                  "
                >
                  {formattedDate}
                </time>
              </div>
            </div>
          </div>

          {/* ======================================
              MODERATION
          ====================================== */}

          <ModerationNotice
            status={moderationStatus}
          />
        </div>

        {/* ==========================================
            FOOTER
        ========================================== */}

        <footer
          className="
            flex flex-wrap items-center
            justify-between gap-3
            border-t border-white/10
            px-4 py-3 sm:px-5
          "
        >
          <span
            className="
              inline-flex items-center
              gap-2 font-mono
              text-[9px] font-bold
              uppercase tracking-[.13em]
              text-slate-500
            "
          >
            <Star
              size={12}
              fill="currentColor"
              className="text-amber-300"
              aria-hidden="true"
            />

            FIX · SHARE · BUILD TOGETHER
          </span>

          <div
            className="
              flex flex-wrap
              items-center gap-2
            "
          >
            {/* EDIT */}

            {showEdit && (
              <button
                type="button"
                onClick={handleEdit}
                className="
                  inline-flex min-h-10
                  items-center justify-center
                  gap-2 rounded-xl
                  border border-amber-300/25
                  bg-amber-300/10
                  px-3 py-2
                  text-xs font-bold
                  text-amber-200
                  transition-colors
                  hover:bg-amber-300/20
                "
              >
                <Pencil
                  size={14}
                  aria-hidden="true"
                />

                Tahrirlash
              </button>
            )}

            {/* PROFILE */}

            {profilePath && (
              <Link
                to={profilePath}
                onClick={handleClose}
                className="
                  inline-flex min-h-10
                  items-center justify-center
                  gap-2 rounded-xl
                  bg-emerald-500
                  px-4 py-2
                  text-xs font-extrabold
                  text-white
                  transition-colors
                  hover:bg-emerald-400
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-emerald-300
                "
              >
                <UserRound
                  size={14}
                  aria-hidden="true"
                />

                Profil

                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                />
              </Link>
            )}

            {/* CLOSE */}

            <button
              type="button"
              onClick={handleClose}
              className="
                inline-flex min-h-10
                items-center justify-center
                rounded-xl
                bg-white/[0.08]
                px-4 py-2
                text-xs font-bold
                text-slate-200
                transition-colors
                hover:bg-white/15
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-white/40
              "
            >
              Yopish
            </button>
          </div>
        </footer>
      </section>
    </div>,
    document.body
  );
}

export default memo(
  CommunityTreeOrnamentDetailModal
);

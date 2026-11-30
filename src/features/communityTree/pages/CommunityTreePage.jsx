
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  useSelector,
} from "react-redux";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Gift,
  Heart,
  LockKeyhole,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  TreePine,
  Users,
} from "lucide-react";

import axiosInstance from "../../../services/api";

import {
  getUserAvatarUrl,
  handleUserImageError,
} from "../../../utils/imageUtils";

import UserImage from "../../../assests/userImage.jpeg";

import {
  createCommunityTreeApi,
} from "../api/communityTreeApi";

import TreeArtwork from "../components/TreeArtwork";

import OrnamentForm, {
  CommunityTreeDialog,
  getOrnamentInfo,
} from "../components/OrnamentForm";

// =========================================================
// FSOCIETY — COMMUNITY TREE 2027
// =========================================================
//
// Premium Winter Night Experience
//
// Features:
// - Cinematic New Year hero
// - Premium interactive Christmas tree
// - Responsive Light / Dark theme
// - Live backend tree statistics
// - Public and private ornaments
// - Ornament create/edit flow
// - Ornament placement animation
// - Public wish gallery
// - User avatars and profile links
// - Pagination
// - Moderation awareness
// - Loading and error states
// - Existing JWT Cookie / CSRF integration
//
// =========================================================

const DEFAULT_EVENT_SLUG = "new-year-2027";

const PAGE_SIZE = 24;

const EMPTY_ORNAMENTS = [];

const EMPTY_PAGE = {
  count: 0,
  results: [],
  next: null,
  previous: null,
};

// =========================================================
// HELPERS
// =========================================================

function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("uz-UZ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getProfilePath(username) {
  if (
    typeof username !== "string" ||
    !username.trim() ||
    username.startsWith("User #")
  ) {
    return null;
  }

  return `/${encodeURIComponent(username)}/profile`;
}

function getAvatarSource(ornament) {
  if (!ornament?.image) {
    return UserImage;
  }

  return (
    getUserAvatarUrl({
      image: ornament.image,
      username: ornament.username,
    }) || UserImage
  );
}

function moderationLabel(status) {
  switch (status) {
    case "approved":
      return "Tasdiqlangan";

    case "pending":
      return "Moderatsiyada";

    case "hidden":
      return "Yashirilgan";

    default:
      return "Noma’lum";
  }
}

// =========================================================
// PAGE DECORATION
// =========================================================

function BackgroundDecorations() {
  return (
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
          absolute -left-48 top-32
          h-[420px] w-[420px]
          rounded-full
          bg-emerald-400/10
          blur-[110px]
        "
      />

      <div
        className="
          absolute -right-40 top-20
          h-[520px] w-[520px]
          rounded-full
          bg-cyan-400/10
          blur-[130px]
        "
      />

      <div
        className="
          absolute left-1/3 top-[900px]
          h-[420px] w-[420px]
          rounded-full
          bg-violet-400/5
          blur-[120px]
        "
      />

      <div
        className="
          absolute inset-0
          opacity-[.025]
          dark:opacity-[.055]
        "
        style={{
          backgroundImage: `
            radial-gradient(
              circle,
              currentColor 1px,
              transparent 1px
            )
          `,
          backgroundSize: "32px 32px",
        }}
      />
    </div>
  );
}

// =========================================================
// USER AVATAR
// =========================================================

function UserAvatar({
  ornament,
  large = false,
}) {
  return (
    <img
      src={getAvatarSource(ornament)}
      alt={`${ornament?.username || "Foydalanuvchi"} avatari`}
      onError={handleUserImageError}
      loading="lazy"
      className={`
        shrink-0 rounded-full
        border-2 border-emerald-300/45
        bg-slate-200 object-cover
        shadow-[0_0_18px_rgba(16,185,129,.12)]
        dark:bg-slate-800
        ${
          large
            ? "h-[72px] w-[72px]"
            : "h-11 w-11"
        }
      `}
    />
  );
}

// =========================================================
// STATUS
// =========================================================

function StatusPill({ status }) {
  const variants = {
    active: {
      label: "Archa ochiq",
      style:
        "border-emerald-400/30 bg-emerald-400/10 text-emerald-700 dark:text-emerald-300",
    },

    scheduled: {
      label: "Tez orada",
      style:
        "border-amber-400/30 bg-amber-400/10 text-amber-700 dark:text-amber-300",
    },

    finished: {
      label: "Yakunlangan",
      style:
        "border-slate-400/30 bg-slate-400/10 text-slate-600 dark:text-slate-300",
    },

    disabled: {
      label: "Yopiq",
      style:
        "border-slate-400/30 bg-slate-400/10 text-slate-600 dark:text-slate-300",
    },
  };

  const current =
    variants[status] || variants.disabled;

  return (
    <span
      className={`
        inline-flex items-center gap-2
        rounded-full border
        px-3 py-1.5
        text-xs font-bold
        ${current.style}
      `}
    >
      <span
        className="
          h-1.5 w-1.5 rounded-full
          bg-current
        "
      />

      {current.label}
    </span>
  );
}

// =========================================================
// STAT CARD
// =========================================================

function StatCard({
  Icon,
  value,
  label,
  accent,
}) {
  return (
    <div
      className="
        group rounded-2xl
        border border-slate-200/80
        bg-white/75 p-4
        shadow-sm
        backdrop-blur-xl
        transition-colors
        hover:border-emerald-300/40
        dark:border-white/10
        dark:bg-white/[.045]
        dark:hover:border-emerald-400/25
        sm:p-5
      "
    >
      <div
        className="
          mb-4 flex h-10 w-10
          items-center justify-center
          rounded-xl
          bg-slate-100
          dark:bg-white/10
        "
      >
        <Icon
          size={20}
          className={accent}
          aria-hidden="true"
        />
      </div>

      <p
        className="
          text-2xl font-black
          tracking-tight
          tabular-nums
          sm:text-3xl
        "
      >
        {value}
      </p>

      <p
        className="
          mt-1 text-xs
          font-medium
          text-slate-500
          dark:text-slate-400
        "
      >
        {label}
      </p>
    </div>
  );
}

// =========================================================
// PUBLIC WISH CARD
// =========================================================

function WishCard({
  ornament,
  onSelect,
}) {
  const info = getOrnamentInfo(
    ornament.ornament_type
  );

  const Icon = info.Icon || Sparkles;

  const profilePath = getProfilePath(
    ornament.username
  );

  return (
    <article
      className="
        group relative flex
        min-h-[250px] flex-col
        overflow-hidden
        rounded-[24px]
        border border-slate-200
        bg-white/85 p-5
        shadow-[0_8px_32px_rgba(15,23,42,.04)]
        backdrop-blur-xl
        transition-all duration-300
        hover:-translate-y-1
        hover:border-emerald-400/40
        hover:shadow-[0_18px_42px_rgba(15,23,42,.09)]
        dark:border-white/10
        dark:bg-[#0e1d2c]/80
        dark:hover:border-emerald-400/30
        motion-reduce:transition-none
        sm:p-6
      "
    >
      {/* TOP ACCENT */}

      <div
        className="
          pointer-events-none
          absolute inset-x-0 top-0
          h-px
          bg-gradient-to-r
          from-transparent
          via-emerald-400/60
          to-transparent
          opacity-0
          transition-opacity
          group-hover:opacity-100
        "
      />

      {/* AUTHOR */}

      <div className="flex items-center gap-3">
        <UserAvatar ornament={ornament} />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold">
            {ornament.display_name ||
              ornament.username ||
              "FSociety a’zosi"}
          </p>

          <p
            className="
              mt-0.5 truncate
              text-xs font-medium
              text-emerald-600
              dark:text-emerald-300
            "
          >
            @{ornament.username || "developer"}
          </p>
        </div>

        <div
          className="
            flex h-11 w-11
            shrink-0 items-center
            justify-center
            rounded-2xl
            border border-amber-300/20
            bg-amber-400/10
          "
        >
          <Icon
            size={22}
            color={info.color}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* WISH PREVIEW */}

      <button
        type="button"
        onClick={() => onSelect(ornament)}
        aria-label={`${ornament.username || "Foydalanuvchi"} tilagini o‘qish`}
        className="
          mt-6 flex-1
          rounded-xl
          text-left
          outline-none
          focus-visible:ring-2
          focus-visible:ring-emerald-500
        "
      >
        <p
          className="
            line-clamp-4
            whitespace-pre-wrap
            break-words
            text-sm leading-7
            text-slate-700
            dark:text-slate-200
          "
        >
          “{ornament.wish}”
        </p>

        <span
          className="
            mt-4 inline-flex
            items-center gap-1.5
            text-xs font-bold
            text-emerald-700
            dark:text-emerald-300
          "
        >
          Tilakni o‘qish
          <ArrowRight size={14} />
        </span>
      </button>

      {/* FOOTER */}

      <div
        className="
          mt-5 flex items-center
          justify-between gap-3
          border-t border-slate-200
          pt-4
          dark:border-white/10
        "
      >
        <span
          className="
            text-[11px]
            text-slate-500
            dark:text-slate-400
          "
        >
          {formatDate(ornament.created_at)}
        </span>

        {profilePath && (
          <Link
            to={profilePath}
            className="
              inline-flex shrink-0
              items-center gap-1
              text-xs font-bold
              text-emerald-700
              hover:underline
              dark:text-emerald-300
            "
          >
            Profil
            <ArrowUpRight size={14} />
          </Link>
        )}
      </div>
    </article>
  );
}

// =========================================================
// ORNAMENT DETAIL
// =========================================================

function OrnamentDetail({
  ornament,
  mine,
  onClose,
}) {
  const isMine =
    Boolean(ornament._isMine) ||
    Boolean(
      mine &&
      String(mine.id) === String(ornament.id)
    );

  const data =
    isMine && mine
      ? {
          ...ornament,
          ...mine,
        }
      : ornament;

  const info = getOrnamentInfo(
    data.ornament_type
  );

  const Icon = info.Icon || Sparkles;

  const profilePath = getProfilePath(
    data.username
  );

  return (
    <CommunityTreeDialog
      title="Yangi yil tilagi"
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* USER */}

        <div
          className="
            flex items-center gap-3
            rounded-2xl
            border border-slate-200
            bg-slate-50 p-4
            dark:border-white/10
            dark:bg-white/5
          "
        >
          <UserAvatar
            ornament={data}
            large
          />

          <div className="min-w-0">
            <p className="truncate font-extrabold">
              {data.display_name ||
                data.username ||
                "FSociety a’zosi"}
            </p>

            <p
              className="
                truncate text-sm
                text-emerald-700
                dark:text-emerald-300
              "
            >
              @{data.username || "developer"}
            </p>

            <p
              className="
                mt-1 text-xs
                text-slate-500
                dark:text-slate-400
              "
            >
              FSociety Community
            </p>
          </div>
        </div>

        {/* WISH */}

        <div
          className="
            relative overflow-hidden
            rounded-[24px]
            border border-amber-300/20
            bg-gradient-to-br
            from-[#092b32]
            via-[#0a2134]
            to-[#071522]
            px-6 py-8
            text-center text-white
          "
        >
          <div
            className="
              pointer-events-none
              absolute left-1/2 top-0
              h-32 w-32
              -translate-x-1/2
              rounded-full
              bg-amber-400/15
              blur-3xl
            "
          />

          <div
            className="
              relative mx-auto mb-5
              flex h-20 w-20
              items-center justify-center
              rounded-3xl
              border border-white/20
              bg-white/10
            "
          >
            <Icon
              size={38}
              color={info.color}
              aria-hidden="true"
            />
          </div>

          <p
            className="
              text-[10px] font-black
              uppercase tracking-[.25em]
              text-amber-200
            "
          >
            FSOCIETY • 2027
          </p>

          <h3
            className="
              mt-2 text-xl font-black
            "
          >
            {info.label}
          </h3>

          <p
            className="
              mt-6 whitespace-pre-wrap
              break-words
              text-base leading-8
              text-slate-100
            "
          >
            “{data.wish}”
          </p>

          <p
            className="
              mt-6 text-xs
              text-white/55
            "
          >
            {formatDate(data.created_at)}
          </p>
        </div>

        {/* OWNER STATUS */}

        {isMine && (
          <div className="space-y-2">
            <p
              className="
                flex items-center gap-2
                rounded-xl
                bg-amber-500/10
                px-3 py-2.5
                text-xs font-semibold
                text-amber-700
                dark:text-amber-300
              "
            >
              <ShieldCheck size={15} />

              Holat: {moderationLabel(
                data.moderation_status
              )}
            </p>

            {data.is_public === false && (
              <p
                className="
                  flex items-center gap-2
                  rounded-xl
                  bg-slate-500/10
                  px-3 py-2.5
                  text-xs font-semibold
                  text-slate-600
                  dark:text-slate-300
                "
              >
                <LockKeyhole size={15} />

                Bu tilak faqat sizga ko‘rinadi.
              </p>
            )}
          </div>
        )}

        {/* PROFILE BUTTON */}

        {profilePath && (
          <Link
            to={profilePath}
            onClick={onClose}
            className="
              flex w-full items-center
              justify-center gap-2
              rounded-xl
              bg-emerald-600
              px-5 py-3.5
              text-sm font-bold
              text-white
              hover:bg-emerald-500
            "
          >
            <Users size={17} />
            Profilni ko‘rish
            <ArrowUpRight size={16} />
          </Link>
        )}

        <button
          type="button"
          onClick={onClose}
          className="
            w-full rounded-xl
            border border-slate-200
            px-4 py-3
            text-sm font-semibold
            hover:bg-slate-50
            dark:border-white/15
            dark:hover:bg-white/5
          "
        >
          Yopish
        </button>
      </div>
    </CommunityTreeDialog>
  );
}

// =========================================================
// ERROR STATE
// =========================================================

function ErrorState({
  message,
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="
        mx-auto max-w-xl
        rounded-3xl
        border border-red-500/20
        bg-red-500/5
        px-6 py-12
        text-center
      "
    >
      <AlertCircle
        size={38}
        className="
          mx-auto mb-4 text-red-500
        "
      />

      <h3 className="text-lg font-extrabold">
        Ma’lumot yuklanmadi
      </h3>

      <p
        className="
          mt-2 text-sm leading-6
          text-slate-600
          dark:text-slate-300
        "
      >
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          mt-5 inline-flex
          items-center gap-2
          rounded-xl
          bg-slate-900
          px-5 py-3
          text-sm font-bold
          text-white
          dark:bg-emerald-600
        "
      >
        <RefreshCw size={16} />
        Qayta urinish
      </button>
    </div>
  );
}

// =========================================================
// MAIN PAGE
// =========================================================

export default function CommunityTreePage({
  apiClient = axiosInstance,
  apiPrefix = "/community-tree",
  eventSlug,
}) {
  const params = useParams();

  const slug =
    eventSlug ||
    params.eventSlug ||
    params.slug ||
    DEFAULT_EVENT_SLUG;

  const reduceMotion = useReducedMotion();

  const isLoggedIn = useSelector(
    (state) => Boolean(state.auth?.isLoggedIn)
  );

  // =====================================================
  // API
  // =====================================================

  const api = useMemo(
    () =>
      createCommunityTreeApi({
        client: apiClient,
        apiPrefix,
      }),
    [apiClient, apiPrefix]
  );

  // =====================================================
  // STATE
  // =====================================================

  const [treeData, setTreeData] =
    useState(null);

  const [ornamentPage, setOrnamentPage] =
    useState(null);

  const [page, setPage] =
    useState(1);

  const [reloadCount, setReloadCount] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [formOpen, setFormOpen] =
    useState(false);

  const [formError, setFormError] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  const savingLockRef =
    useRef(false);

  const [notice, setNotice] =
    useState("");

  const [
    selectedOrnament,
    setSelectedOrnament,
  ] = useState(null);

  const [
    placedAnimation,
    setPlacedAnimation,
  ] = useState(null);

  // =====================================================
  // REFRESH
  // =====================================================

  const refresh = useCallback(() => {
    setReloadCount(
      (value) => value + 1
    );
  }, []);

  // =====================================================
  // FETCH TREE
  // =====================================================

  useEffect(() => {
    const controller =
      new AbortController();

    setLoading(true);
    setError("");

    const load = async () => {
      try {
        const detail = await api.getTree(
          slug,
          {
            signal: controller.signal,
          }
        );

        const list =
          detail?.tree?.status === "disabled"
            ? EMPTY_PAGE
            : await api.listOrnaments(
                slug,
                {
                  page,
                  pageSize: PAGE_SIZE,
                  signal: controller.signal,
                }
              );

        if (controller.signal.aborted) {
          return;
        }

        setTreeData(detail);
        setOrnamentPage(list);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err?.message ||
              "Community Tree ma’lumotlarini yuklab bo‘lmadi."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      controller.abort();
    };
  }, [
    api,
    slug,
    page,
    reloadCount,
  ]);

  // =====================================================
  // EVENT CHANGE
  // =====================================================

  useEffect(() => {
    setPage(1);
    setTreeData(null);
    setOrnamentPage(null);
    setSelectedOrnament(null);
    setNotice("");
    setPlacedAnimation(null);
  }, [slug]);

  // =====================================================
  // DATA
  // =====================================================

  const tree = treeData?.tree;

  const stats = treeData?.stats;

  const mine = treeData?.my_ornament;

  const permissions =
    treeData?.permissions;

  const publicOrnaments = Array.isArray(
    ornamentPage?.results
  )
    ? ornamentPage.results
    : EMPTY_ORNAMENTS;

  const totalPages = Math.max(
    1,
    Math.ceil(
      (Number(ornamentPage?.count) || 0) /
        PAGE_SIZE
    )
  );

  const canCreate =
    Boolean(permissions?.can_create);

  const canEdit =
    Boolean(permissions?.can_edit);

  const canWrite =
    canCreate || canEdit;

  // =====================================================
  // FORM
  // =====================================================

  const openForm = useCallback(() => {
    setNotice("");
    setFormError("");
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    if (!savingLockRef.current) {
      setFormOpen(false);
      setFormError("");
    }
  }, []);

  // =====================================================
  // SAVE ORNAMENT
  // =====================================================

  const submitOrnament = async (payload) => {
    if (savingLockRef.current) {
      return;
    }

    savingLockRef.current = true;

    setSaving(true);
    setFormError("");

    const editing = Boolean(mine);

    try {
      if (editing) {
        await api.updateMine(
          slug,
          payload
        );
      } else {
        await api.createMine(
          slug,
          payload
        );
      }

      setFormOpen(false);
      setSelectedOrnament(null);

      setNotice(
        editing
          ? "Bezak yangilandi! Tilagingiz qayta moderatsiyaga yuborildi."
          : "Bezak archaga osildi! Tasdiqlangach hamma ko‘ra oladi."
      );

      // Old approved content must not remain
      // visible locally after an edit resets
      // its moderation status to pending.

      if (editing && mine) {
        setOrnamentPage((previous) => {
          if (
            !previous ||
            !Array.isArray(previous.results)
          ) {
            return previous;
          }

          const results =
            previous.results.filter(
              (item) =>
                String(item.id) !==
                String(mine.id)
            );

          const removed =
            previous.results.length -
            results.length;

          return {
            ...previous,
            results,
            count: Math.max(
              0,
              (Number(previous.count) || 0) -
                removed
            ),
          };
        });
      }

      setPage(1);

      if (!reduceMotion) {
        setPlacedAnimation({
          key: Date.now(),
          type: payload.ornament_type,
        });
      }

      refresh();
    } catch (err) {
      setFormError(
        err?.message ||
          "Bezakni saqlashda xatolik yuz berdi."
      );
    } finally {
      savingLockRef.current = false;
      setSaving(false);
    }
  };

  // =====================================================
  // VIEW ORNAMENT
  // =====================================================

  const handleSelectOrnament = useCallback(
    (ornament) => {
      setSelectedOrnament(ornament);
    },
    []
  );

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main
      className="
        relative min-h-screen
        overflow-hidden
        bg-[#f3f8f7]
        pb-20 pt-6
        text-slate-900
        dark:bg-[#050c15]
        dark:text-white
        sm:pt-9
      "
    >
      <BackgroundDecorations />

      <div
        className="
          relative mx-auto
          max-w-[1440px]
          px-4 sm:px-6 xl:px-8
        "
      >
        {/* =====================================
            BREADCRUMB
        ===================================== */}

        <div
          className="
            mb-6 flex flex-wrap
            items-center
            justify-between gap-3
          "
        >
          <Link
            to="/events"
            className="
              inline-flex items-center
              gap-2 rounded-full
              border border-slate-200
              bg-white/70
              px-4 py-2.5
              text-xs font-bold
              text-slate-600
              backdrop-blur-md
              transition-colors
              hover:border-emerald-400/40
              hover:text-emerald-700
              dark:border-white/10
              dark:bg-white/5
              dark:text-slate-300
              dark:hover:text-emerald-300
            "
          >
            <ArrowLeft size={15} />
            Barcha tadbirlar
          </Link>

          <span
            className="
              inline-flex items-center
              gap-2 text-[10px]
              font-extrabold
              uppercase tracking-[.24em]
              text-emerald-700
              dark:text-emerald-300
            "
          >
            <Sparkles size={14} />
            FSOCIETY WINTER EDITION
          </span>
        </div>

        {/* =====================================
            HERO
        ===================================== */}

        <section
          className="
            relative overflow-hidden
            rounded-[30px]
            border border-slate-200
            bg-white/80
            shadow-[0_25px_80px_rgba(15,23,42,.07)]
            backdrop-blur-xl
            dark:border-white/10
            dark:bg-[#091726]/90
            dark:shadow-[0_25px_100px_rgba(0,0,0,.28)]
            sm:rounded-[36px]
          "
        >
          {/* TOP GOLD LINE */}

          <div
            className="
              absolute inset-x-0 top-0
              h-px
              bg-gradient-to-r
              from-transparent
              via-amber-300/70
              to-transparent
            "
          />

          {/* DECORATIVE YEAR */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute -right-8 top-5
              select-none
              text-[110px] font-black
              leading-none tracking-tighter
              text-emerald-500/[.035]
              dark:text-white/[.025]
              sm:text-[180px]
            "
          >
            2027
          </div>

          <div
            className="
              relative grid
              lg:grid-cols-[.94fr_1.06fr]
            "
          >
            {/* =================================
                LEFT — CONTENT
            ================================= */}

            <div
              className="
                relative flex flex-col
                justify-center
                px-6 pb-8 pt-9
                sm:px-10 sm:pt-12
                lg:py-14 lg:pl-12
                xl:pl-16
              "
            >
              <motion.div
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 18,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: .55,
                }}
              >
                {/* EDITION PILL */}

                <span
                  className="
                    inline-flex items-center
                    gap-2 rounded-full
                    border border-amber-400/25
                    bg-amber-400/10
                    px-4 py-2
                    text-[11px]
                    font-black uppercase
                    tracking-[.14em]
                    text-amber-700
                    dark:text-amber-200
                  "
                >
                  <Star
                    size={14}
                    fill="currentColor"
                  />

                  NEW YEAR EXPERIENCE • 2027
                </span>

                {/* MAIN TITLE */}

                <h1
                  className="
                    mt-7 max-w-[650px]
                    text-[39px] font-black
                    leading-[1.08]
                    tracking-[-.045em]
                    sm:text-[54px]
                    lg:text-[58px]
                    xl:text-[70px]
                  "
                >
                  Bir archa.

                  <span
                    className="
                      mt-1 block
                      bg-gradient-to-r
                      from-emerald-600
                      via-teal-500
                      to-cyan-600
                      bg-clip-text
                      text-transparent
                      dark:from-[#a7f3d0]
                      dark:via-[#59dec0]
                      dark:to-[#81ddfa]
                    "
                  >
                    Minglab
                    <br />
                    orzular.
                  </span>
                </h1>

                {/* DESCRIPTION */}

                <p
                  className="
                    mt-6 max-w-lg
                    text-sm leading-8
                    text-slate-600
                    dark:text-slate-300
                    sm:text-base
                  "
                >
                  Har bir bezak — bir dasturchining
                  orzusi. Har bir tilak — hamjamiyatimizga
                  iliqlik olib keladigan kichik bir nur.

                  <span className="mt-2 block">
                    2027-yilni FSociety bilan
                    birgalikda kutib olamiz!
                  </span>
                </p>

                {/* STATUS */}

                <div
                  className="
                    mt-6 flex flex-wrap
                    items-center gap-3
                  "
                >
                  {tree && (
                    <StatusPill
                      status={tree.status}
                    />
                  )}

                  <span
                    className="
                      inline-flex items-center
                      gap-2 text-xs
                      font-medium
                      text-slate-500
                      dark:text-slate-400
                    "
                  >
                    <ShieldCheck size={15} />
                    Moderatsiyalangan tilaklar
                  </span>
                </div>

                {/* ACTION BUTTONS */}

                <div
                  className="
                    mt-8 flex flex-wrap
                    gap-3
                  "
                >
                  {canWrite && (
                    <button
                      type="button"
                      onClick={openForm}
                      className="
                        group inline-flex
                        items-center gap-3
                        rounded-2xl
                        bg-gradient-to-r
                        from-[#f8de91]
                        via-[#edc875]
                        to-[#d7a34e]
                        px-6 py-4
                        text-sm font-black
                        text-[#18332c]
                        shadow-[0_12px_30px_rgba(201,157,66,.22)]
                        transition-all
                        hover:-translate-y-0.5
                        hover:shadow-[0_16px_35px_rgba(201,157,66,.3)]
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-amber-400
                        motion-reduce:transition-none
                      "
                    >
                      {mine ? (
                        <Pencil size={18} />
                      ) : (
                        <Gift size={18} />
                      )}

                      {mine
                        ? "Bezagimni tahrirlash"
                        : "Archaga bezak osish"}

                      <ArrowRight
                        size={16}
                        className="
                          transition-transform
                          group-hover:translate-x-1
                          motion-reduce:transition-none
                        "
                      />
                    </button>
                  )}

                  {!isLoggedIn &&
                    !mine &&
                    tree?.status === "active" &&
                    !canCreate && (
                      <Link
                        to="/login"
                        className="
                          inline-flex items-center
                          gap-2 rounded-2xl
                          bg-gradient-to-r
                          from-amber-200
                          to-amber-400
                          px-6 py-4
                          text-sm font-black
                          text-slate-900
                          hover:from-amber-100
                        "
                      >
                        <LockKeyhole size={17} />
                        Kirish va bezak osish
                      </Link>
                    )}

                  <a
                    href="#tree-wishes"
                    className="
                      inline-flex items-center
                      gap-2 rounded-2xl
                      border border-slate-300
                      bg-white/60
                      px-5 py-4
                      text-sm font-bold
                      text-slate-700
                      transition-colors
                      hover:border-emerald-400/40
                      hover:bg-emerald-500/5
                      dark:border-white/15
                      dark:bg-white/5
                      dark:text-slate-200
                      dark:hover:bg-white/10
                    "
                  >
                    <Heart size={17} />
                    Tilaklarni ko‘rish
                    <ArrowDown size={15} />
                  </a>
                </div>

                {/* MY ORNAMENT */}

                {mine && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectOrnament({
                        ...mine,
                        _isMine: true,
                      })
                    }
                    className="
                      mt-5 flex w-full
                      max-w-lg items-center
                      gap-3 rounded-2xl
                      border border-emerald-400/20
                      bg-emerald-500/10
                      px-4 py-3
                      text-left
                      transition-colors
                      hover:bg-emerald-500/15
                    "
                  >
                    <span
                      className="
                        flex h-9 w-9
                        shrink-0 items-center
                        justify-center
                        rounded-xl
                        bg-emerald-500/15
                        text-emerald-600
                        dark:text-emerald-300
                      "
                    >
                      <Check size={18} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className="
                          block text-xs
                          font-extrabold
                        "
                      >
                        Mening bezagim
                      </span>

                      <span
                        className="
                          mt-0.5 block
                          text-xs
                          text-slate-600
                          dark:text-slate-300
                        "
                      >
                        {moderationLabel(
                          mine.moderation_status
                        )}

                        {!mine.is_public &&
                          " · Shaxsiy tilak"}
                      </span>
                    </span>

                    <ArrowUpRight
                      size={17}
                      className="
                        shrink-0
                        text-emerald-600
                        dark:text-emerald-300
                      "
                    />
                  </button>
                )}

                {/* EVENT DATE */}

                {tree && (
                  <div
                    className="
                      mt-7 flex items-start
                      gap-2.5
                      border-t border-slate-200
                      pt-5
                      text-xs leading-6
                      text-slate-500
                      dark:border-white/10
                      dark:text-slate-400
                    "
                  >
                    <CalendarDays
                      size={16}
                      className="
                        mt-1 shrink-0
                        text-emerald-600
                        dark:text-emerald-400
                      "
                    />

                    <span>
                      Bezatish muddati:
                      <br />
                      <strong
                        className="
                          font-semibold
                          text-slate-700
                          dark:text-slate-200
                        "
                      >
                        {formatDate(tree.starts_at)}
                        {" — "}
                        {formatDate(tree.ends_at)}
                      </strong>
                    </span>
                  </div>
                )}
              </motion.div>
            </div>

            {/* =================================
                RIGHT — PREMIUM TREE GALLERY
            ================================= */}

            <div
              className="
                relative flex
                flex-col justify-center
                border-t border-slate-200
                bg-gradient-to-b
                from-[#0a1e2d]
                via-[#09272b]
                to-[#071923]
                p-3
                dark:border-l
                dark:border-t-0
                dark:border-white/10
                sm:p-5
                lg:border-l lg:border-t-0
                lg:p-7
              "
            >
              {/* ARTWORK HEADER */}

              <div
                className="
                  relative z-10
                  mb-4 flex flex-wrap
                  items-center
                  justify-between gap-3
                  px-2
                "
              >
                <div>
                  <p
                    className="
                      text-[10px] font-black
                      uppercase tracking-[.22em]
                      text-amber-200/70
                    "
                  >
                    The Community Tree
                  </p>

                  <h2
                    className="
                      mt-1 text-base
                      font-extrabold text-white
                    "
                  >
                    FSociety Christmas Tree
                  </h2>
                </div>

                <span
                  className="
                    inline-flex items-center
                    gap-1.5
                    rounded-full
                    border border-emerald-400/20
                    bg-emerald-400/10
                    px-3 py-2
                    text-[11px]
                    font-bold
                    text-emerald-200
                  "
                >
                  <Sparkles size={13} />
                  Interactive
                </span>
              </div>

              {/* TREE ARTWORK */}

              <TreeArtwork
                ornaments={publicOrnaments}
                mine={mine}
                onSelect={handleSelectOrnament}
              />

              {/* ANIMATION */}

              <AnimatePresence>
                {placedAnimation &&
                  !reduceMotion && (
                    <motion.div
                      key={placedAnimation.key}
                      initial={{
                        opacity: 0,
                        scale: .8,
                        y: 50,
                      }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        y: 0,
                      }}
                      exit={{
                        opacity: 0,
                      }}
                      transition={{
                        duration: .7,
                      }}
                      onAnimationComplete={() => {
                        setPlacedAnimation(
                          (current) =>
                            current?.key ===
                            placedAnimation.key
                              ? null
                              : current
                        );
                      }}
                      className="
                        pointer-events-none
                        absolute left-1/2
                        top-1/2 z-30
                        flex w-max max-w-[90%]
                        -translate-x-1/2
                        items-center gap-2
                        rounded-full
                        border border-amber-200/40
                        bg-[#092a2a]/95
                        px-6 py-3
                        text-sm font-black
                        text-amber-200
                        shadow-[0_0_45px_rgba(250,204,21,.2)]
                        backdrop-blur-xl
                      "
                    >
                      <Star
                        size={18}
                        fill="currentColor"
                      />

                      Bezak osildi!
                    </motion.div>
                  )}
              </AnimatePresence>

              {/* FOOTNOTE */}

              <p
                className="
                  mt-3 text-center
                  text-[11px] leading-5
                  text-emerald-100/55
                "
              >
                Yorqin bezakni bosing —
                uning ortidagi tilakni o‘qing.
              </p>

              {(Number(ornamentPage?.count) || 0) >
                publicOrnaments.length && (
                <p
                  className="
                    mt-2 text-center
                    text-[11px]
                    text-emerald-100/50
                  "
                >
                  Boshqa bezaklar pastdagi
                  sahifalarda mavjud.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* =====================================
            SUCCESS NOTICE
        ===================================== */}

        {notice && (
          <div
            role="status"
            className="
              mt-6 flex items-start
              gap-3 rounded-2xl
              border border-emerald-400/25
              bg-emerald-500/10
              px-5 py-4
              text-sm font-semibold
              text-emerald-700
              dark:text-emerald-300
            "
          >
            <Check
              size={19}
              className="shrink-0"
            />

            <span>{notice}</span>
          </div>
        )}

        {/* =====================================
            STATISTICS
        ===================================== */}

        <section
          aria-label="Community Tree statistikasi"
          className="
            mt-6 grid
            grid-cols-2 gap-3
            sm:grid-cols-3
            sm:gap-4
          "
        >
          <StatCard
            Icon={Users}
            value={
              stats?.total_ornaments ?? "—"
            }
            label="Archa ishtirokchilari"
            accent="text-emerald-500"
          />

          <StatCard
            Icon={Star}
            value={
              stats?.public_ornaments ?? "—"
            }
            label="Ommaviy bezaklar"
            accent="text-amber-500"
          />

          <div className="col-span-2 sm:col-span-1">
            <StatCard
              Icon={TreePine}
              value="2027"
              label="Yangi yil"
              accent="text-cyan-500"
            />
          </div>
        </section>

        {/* =====================================
            HOW IT WORKS
        ===================================== */}

        <section
          className="
            mt-12 rounded-[28px]
            border border-slate-200
            bg-white/65
            px-5 py-7
            backdrop-blur-xl
            dark:border-white/10
            dark:bg-white/[.035]
            sm:px-8
          "
        >
          <div
            className="
              mb-6 flex flex-wrap
              items-center
              justify-between gap-3
            "
          >
            <div>
              <p
                className="
                  text-[10px] font-black
                  uppercase tracking-[.2em]
                  text-emerald-600
                  dark:text-emerald-300
                "
              >
                SIMPLE AS 1 • 2 • 3
              </p>

              <h2
                className="
                  mt-2 text-xl font-black
                  sm:text-2xl
                "
              >
                Archamizni birga bezatamiz
              </h2>
            </div>

            <Snowflake
              size={24}
              className="
                text-cyan-500/70
              "
            />
          </div>

          <div
            className="
              grid gap-4
              md:grid-cols-3
            "
          >
            {[
              {
                number: "01",
                Icon: Gift,
                title: "Bezak tanlang",
                description:
                  "O‘zingizga yoqqan bezak turini tanlang.",
              },
              {
                number: "02",
                Icon: Heart,
                title: "Tilak yozing",
                description:
                  "2027-yil uchun samimiy tabrik qoldiring.",
              },
              {
                number: "03",
                Icon: Star,
                title: "Archaga qo‘shiling",
                description:
                  "Tilagingiz tasdiqlangach hammaga ko‘rinadi.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="
                  relative overflow-hidden
                  rounded-2xl
                  border border-slate-200
                  bg-slate-50/80 p-5
                  dark:border-white/10
                  dark:bg-white/5
                "
              >
                <div
                  className="
                    flex items-center
                    justify-between gap-3
                  "
                >
                  <span
                    className="
                      text-[11px] font-black
                      tracking-widest
                      text-emerald-600
                      dark:text-emerald-300
                    "
                  >
                    STEP {step.number}
                  </span>

                  <step.Icon
                    size={19}
                    className="
                      text-amber-500
                    "
                  />
                </div>

                <h3
                  className="
                    mt-5 text-base
                    font-extrabold
                  "
                >
                  {step.title}
                </h3>

                <p
                  className="
                    mt-2 text-sm
                    leading-6
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* =====================================
            COMMUNITY WISHES
        ===================================== */}

        <section
          id="tree-wishes"
          aria-busy={loading}
          className="
            scroll-mt-24
            pt-14 sm:pt-20
          "
        >
          {/* SECTION HEADER */}

          <div
            className="
              mb-8 flex flex-wrap
              items-end
              justify-between gap-4
            "
          >
            <div>
              <span
                className="
                  inline-flex items-center
                  gap-2
                  text-[11px] font-black
                  uppercase tracking-[.2em]
                  text-emerald-600
                  dark:text-emerald-300
                "
              >
                <Heart size={15} />
                Community Wishes
              </span>

              <h2
                className="
                  mt-3 text-3xl font-black
                  tracking-tight
                  sm:text-4xl
                "
              >
                Minglab
                <span
                  className="
                    bg-gradient-to-r
                    from-emerald-600
                    to-cyan-600
                    bg-clip-text
                    text-transparent
                    dark:from-emerald-300
                    dark:to-cyan-300
                  "
                >
                  {" "}samimiy tilaklar
                </span>
              </h2>

              <p
                className="
                  mt-3 max-w-xl
                  text-sm leading-7
                  text-slate-500
                  dark:text-slate-400
                "
              >
                FSociety a’zolarining Yangi yil
                tabriklari. Bu yerda faqat
                tasdiqlangan va ommaviy
                tilaklar ko‘rsatiladi.
              </p>
            </div>

            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="
                inline-flex items-center
                gap-2 rounded-xl
                border border-slate-200
                bg-white/80
                px-4 py-3
                text-sm font-bold
                transition-colors
                hover:border-emerald-400/35
                hover:bg-emerald-500/5
                disabled:opacity-50
                dark:border-white/10
                dark:bg-white/5
                dark:hover:bg-white/10
              "
            >
              <RefreshCw
                size={16}
                className={
                  loading
                    ? "animate-spin motion-reduce:animate-none"
                    : ""
                }
              />
              Yangilash
            </button>
          </div>

          {/* ERROR */}

          {error ? (
            <ErrorState
              message={error}
              onRetry={refresh}
            />
          ) : loading && !treeData ? (
            /* LOADING */

            <div
              className="
                grid gap-5
                md:grid-cols-2
                xl:grid-cols-3
              "
            >
              {Array.from(
                { length: 6 },
                (_, index) => (
                  <div
                    key={index}
                    className="
                      h-[250px]
                      animate-pulse
                      rounded-[24px]
                      bg-slate-200/70
                      dark:bg-white/10
                      motion-reduce:animate-none
                    "
                  />
                )
              )}
            </div>
          ) : publicOrnaments.length ? (
            /* WISH GALLERY */

            <div
              className="
                grid gap-5
                md:grid-cols-2
                xl:grid-cols-3
              "
            >
              {publicOrnaments.map(
                (ornament) => (
                  <WishCard
                    key={ornament.id}
                    ornament={ornament}
                    onSelect={
                      handleSelectOrnament
                    }
                  />
                )
              )}
            </div>
          ) : (
            /* EMPTY GALLERY */

            <div
              className="
                relative overflow-hidden
                rounded-[30px]
                border border-dashed
                border-emerald-400/30
                bg-white/70
                px-6 py-16
                text-center
                dark:bg-[#0d1c2b]/70
              "
            >
              <div
                className="
                  mx-auto mb-5
                  flex h-20 w-20
                  items-center justify-center
                  rounded-3xl
                  border border-emerald-400/20
                  bg-emerald-500/10
                "
              >
                <TreePine
                  size={37}
                  className="
                    text-emerald-600
                    dark:text-emerald-300
                  "
                />
              </div>

              <h3
                className="
                  text-xl font-black
                "
              >
                Archamiz ilk tilakni kutmoqda
              </h3>

              <p
                className="
                  mx-auto mt-3
                  max-w-md
                  text-sm leading-7
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Hozircha tasdiqlangan ommaviy
                bezak yo‘q. Har bir katta
                hikoya birinchi tilakdan
                boshlanadi. ✨
              </p>

              {canWrite && !mine && (
                <button
                  type="button"
                  onClick={openForm}
                  className="
                    mt-6 inline-flex
                    items-center gap-2
                    rounded-xl
                    bg-emerald-600
                    px-5 py-3
                    text-sm font-bold
                    text-white
                    hover:bg-emerald-500
                  "
                >
                  <Gift size={17} />
                  Birinchi bezakni osish
                </button>
              )}
            </div>
          )}

          {/* PAGINATION */}

          {!error && totalPages > 1 && (
            <nav
              aria-label="Bezaklar sahifalari"
              className="
                mt-9 flex items-center
                justify-center gap-4
              "
            >
              <button
                type="button"
                disabled={
                  page <= 1 || loading
                }
                onClick={() =>
                  setPage((value) =>
                    Math.max(1, value - 1)
                  )
                }
                aria-label="Oldingi sahifa"
                className="
                  flex h-11 w-11
                  items-center justify-center
                  rounded-xl
                  border border-slate-200
                  bg-white
                  transition-colors
                  hover:border-emerald-400/40
                  disabled:opacity-35
                  dark:border-white/10
                  dark:bg-white/5
                "
              >
                <ChevronLeft size={20} />
              </button>

              <span
                className="
                  min-w-[90px]
                  text-center
                  text-sm font-bold
                  tabular-nums
                "
              >
                {page} / {totalPages}
              </span>

              <button
                type="button"
                disabled={
                  page >= totalPages ||
                  loading
                }
                onClick={() =>
                  setPage((value) => value + 1)
                }
                aria-label="Keyingi sahifa"
                className="
                  flex h-11 w-11
                  items-center justify-center
                  rounded-xl
                  border border-slate-200
                  bg-white
                  transition-colors
                  hover:border-emerald-400/40
                  disabled:opacity-35
                  dark:border-white/10
                  dark:bg-white/5
                "
              >
                <ChevronRight size={20} />
              </button>
            </nav>
          )}
        </section>

        {/* =====================================
            BOTTOM MESSAGE
        ===================================== */}

        <div
          className="
            mt-16 flex flex-col
            items-center gap-3
            text-center
          "
        >
          <div
            className="
              flex items-center gap-3
              text-amber-500/70
            "
          >
            <span className="h-px w-12 bg-current" />
            <Star size={17} />
            <span className="h-px w-12 bg-current" />
          </div>

          <p
            className="
              text-xs font-bold
              uppercase tracking-[.22em]
              text-slate-500
              dark:text-slate-400
            "
          >
            Fix • Share • Build Together
          </p>

          <p
            className="
              text-xs text-slate-400
              dark:text-slate-500
            "
          >
            FSociety — Community Tree 2027
          </p>
        </div>
      </div>

      {/* =====================================
          CREATE / EDIT MODAL
      ===================================== */}

      {formOpen && (
        <OrnamentForm
          key={`${slug}-${mine?.id || "new"}`}
          ornament={mine}
          saving={saving}
          error={formError}
          onClose={closeForm}
          onSubmit={submitOrnament}
        />
      )}

      {/* =====================================
          ORNAMENT DETAIL MODAL
      ===================================== */}

      {selectedOrnament && (
        <OrnamentDetail
          ornament={selectedOrnament}
          mine={mine}
          onClose={() =>
            setSelectedOrnament(null)
          }
        />
      )}
    </main>
  );
}

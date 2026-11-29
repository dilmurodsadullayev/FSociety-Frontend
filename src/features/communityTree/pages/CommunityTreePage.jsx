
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
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Gift,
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
// FSOCIETY — COMMUNITY TREE PAGE
// =========================================================
//
// Features:
// - Light / Dark theme
// - Responsive layout
// - Existing Axios JWT / CSRF integration
// - Interactive Christmas tree
// - Create/edit ornament with preview
// - Ornament placement animation
// - Public wishes and pagination
// - User avatar and profile navigation
// - Owner-only private/pending ornament
// - Loading, empty and error states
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
  if (!value) return "—";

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

function moderationLabel(status) {
  switch (status) {
    case "approved":
      return "Tasdiqlangan";

    case "pending":
      return "Tekshiruvda";

    case "hidden":
      return "Moderator tomonidan yashirilgan";

    default:
      return "Noma’lum";
  }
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

// =========================================================
// USER AVATAR
// =========================================================

function OrnamentUserAvatar({
  ornament,
  size = "md",
  className = "",
}) {
  const sizes = {
    sm: "h-10 w-10",
    md: "h-12 w-12",
    lg: "h-20 w-20",
  };

  return (
    <img
      src={getAvatarSource(ornament)}
      alt={`${ornament.username || "Foydalanuvchi"} avatari`}
      onError={handleUserImageError}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={`
        shrink-0 rounded-full
        border-2 border-emerald-400/35
        bg-slate-200 object-cover
        shadow-md
        dark:bg-slate-800
        ${sizes[size] || sizes.md}
        ${className}
      `}
    />
  );
}

// =========================================================
// TREE STATUS
// =========================================================

function StatusPill({ status }) {
  const variants = {
    active: {
      label: "Bezatish davom etmoqda",
      style:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    },

    scheduled: {
      label: "Tez orada boshlanadi",
      style:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    },

    finished: {
      label: "Bezatish yakunlangan",
      style:
        "bg-slate-500/15 text-slate-600 dark:text-slate-300",
    },

    disabled: {
      label: "Hozircha yopiq",
      style:
        "bg-slate-500/15 text-slate-600 dark:text-slate-300",
    },
  };

  const current =
    variants[status] || variants.disabled;

  return (
    <span
      className={`
        inline-flex items-center gap-2
        rounded-full px-3 py-1.5
        text-xs font-bold
        ${current.style}
      `}
    >
      <span
        className="
          h-1.5 w-1.5 rounded-full
          bg-current
        "
        aria-hidden="true"
      />

      {current.label}
    </span>
  );
}

// =========================================================
// STAT CARD
// =========================================================

function StatCard({
  icon: Icon,
  value,
  label,
  color,
  className = "",
}) {
  return (
    <div
      className={`
        rounded-2xl
        border border-slate-200
        bg-slate-50 p-4
        dark:border-white/10
        dark:bg-white/5
        ${className}
      `}
    >
      <Icon
        size={21}
        className={`mb-2 ${color}`}
        aria-hidden="true"
      />

      <p
        className="
          text-2xl font-extrabold
          tabular-nums
        "
      >
        {value}
      </p>

      <p
        className="
          text-xs text-slate-500
          dark:text-slate-400
        "
      >
        {label}
      </p>
    </div>
  );
}

// =========================================================
// ORNAMENT DETAIL MODAL
// =========================================================

function OrnamentDetail({
  ornament,
  myOrnament,
  onClose,
}) {
  const isMine = Boolean(
    ornament._isMine ||
    (
      myOrnament &&
      String(myOrnament.id) ===
        String(ornament.id)
    )
  );

  const data = isMine && myOrnament
    ? {
        ...ornament,
        ...myOrnament,
      }
    : ornament;

  const info = getOrnamentInfo(
    data.ornament_type
  );

  const Icon = info.Icon;

  const username =
    data.username ||
    (isMine ? "siz" : "developer");

  const displayName =
    data.display_name ||
    username;

  const profilePath = getProfilePath(
    data.username
  );

  return (
    <CommunityTreeDialog
      title="Yangi yil tilagi"
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* USER PROFILE */}

        <div
          className="
            flex items-center gap-3
            rounded-2xl
            border border-slate-200
            bg-slate-50 p-3
            dark:border-white/10
            dark:bg-white/5
          "
        >
          <OrnamentUserAvatar
            ornament={data}
            size="lg"
          />

          <div className="min-w-0 flex-1">
            <p
              className="
                truncate font-extrabold
                text-slate-900
                dark:text-white
              "
            >
              {displayName}
            </p>

            <p
              className="
                truncate text-sm
                text-emerald-700
                dark:text-emerald-300
              "
            >
              @{username}
            </p>

            <p
              className="
                mt-1 text-xs
                text-slate-500
                dark:text-slate-400
              "
            >
              FSociety hamjamiyati a’zosi
            </p>
          </div>
        </div>

        {/* ORNAMENT */}

        <div
          className="
            relative overflow-hidden
            rounded-2xl
            border border-emerald-400/20
            bg-gradient-to-br
            from-[#081a2d]
            via-[#103a38]
            to-[#071b25]
            px-5 py-7
            text-center text-white
          "
        >
          <div
            className="
              pointer-events-none absolute
              left-1/2 top-0
              h-28 w-28
              -translate-x-1/2
              rounded-full
              bg-emerald-400/20
              blur-3xl
            "
          />

          <div
            className="
              relative mx-auto mb-4
              flex h-20 w-20
              items-center justify-center
              rounded-full
              border border-white/30
              bg-white/10
              shadow-[0_0_35px_rgba(52,211,153,.2)]
            "
          >
            <Icon
              size={40}
              color={info.color}
              aria-hidden="true"
            />
          </div>

          <p
            className="
              text-xs font-bold
              tracking-[0.2em]
              text-emerald-200
            "
          >
            FSOCIETY • NEW YEAR 2027
          </p>

          <h3 className="mt-2 text-lg font-extrabold">
            {info.label}
          </h3>

          <p
            className="
              mt-5 whitespace-pre-wrap
              break-words
              text-base leading-8
              text-slate-100
            "
          >
            “{data.wish}”
          </p>

          <p
            className="
              mt-5 text-xs
              text-slate-300/80
            "
          >
            {formatDate(data.created_at)}
          </p>
        </div>

        {/* OWNER-ONLY STATUS */}

        {isMine && (
          <div className="space-y-2">
            {data.moderation_status !==
              "approved" && (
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
                <ShieldCheck size={16} />

                {moderationLabel(
                  data.moderation_status
                )}
              </p>
            )}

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
                <LockKeyhole size={16} />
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
              rounded-xl bg-emerald-600
              px-5 py-3.5
              text-sm font-bold
              text-white
              transition-colors
              hover:bg-emerald-500
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-emerald-400
            "
          >
            <Users size={18} />
            Profilni ko‘rish
            <ArrowUpRight size={17} />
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
            transition-colors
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
// PUBLIC ORNAMENT CARD
// =========================================================

function PublicOrnamentCard({
  ornament,
  onSelect,
}) {
  const info = getOrnamentInfo(
    ornament.ornament_type
  );

  const Icon = info.Icon;

  const profilePath = getProfilePath(
    ornament.username
  );

  return (
    <article
      className="
        group flex flex-col
        rounded-2xl
        border border-slate-200
        bg-white/80 p-5
        shadow-sm
        transition-all duration-200
        hover:-translate-y-1
        hover:border-emerald-400/50
        hover:shadow-lg
        dark:border-white/10
        dark:bg-white/5
        dark:hover:border-emerald-400/40
        motion-reduce:transition-none
      "
    >
      {/* USER */}

      <div className="flex items-center gap-3">
        <OrnamentUserAvatar
          ornament={ornament}
          size="md"
        />

        <div className="min-w-0 flex-1">
          <p
            className="
              truncate text-sm
              font-extrabold
            "
          >
            {ornament.display_name ||
              ornament.username ||
              "FSociety a’zosi"}
          </p>

          <p
            className="
              truncate text-xs
              text-emerald-700
              dark:text-emerald-300
            "
          >
            @{ornament.username || "developer"}
          </p>
        </div>

        <div
          className="
            flex h-9 w-9
            shrink-0 items-center
            justify-center rounded-xl
            bg-emerald-500/10
          "
        >
          <Icon
            size={21}
            color={info.color}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* WISH */}

      <button
        type="button"
        onClick={() => onSelect(ornament)}
        className="
          mt-4 flex-1 rounded-xl
          text-left
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-cyan-500
        "
        aria-label={`${ornament.username || "Foydalanuvchi"} tilagini ochish`}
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
      </button>

      {/* FOOTER */}

      <div
        className="
          mt-5 flex flex-wrap
          items-center
          justify-between gap-2
          border-t border-slate-200/80
          pt-4
          dark:border-white/10
        "
      >
        <span
          className="
            text-xs text-slate-500
            dark:text-slate-400
          "
        >
          {formatDate(ornament.created_at)}
        </span>

        {profilePath ? (
          <Link
            to={profilePath}
            className="
              inline-flex items-center
              gap-1 text-xs font-bold
              text-emerald-700
              transition-colors
              hover:text-emerald-500
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-cyan-500
              dark:text-emerald-300
            "
          >
            Profil
            <ArrowUpRight size={15} />
          </Link>
        ) : (
          <span
            className="
              text-xs text-slate-400
            "
          >
            FSociety
          </span>
        )}
      </div>
    </article>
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
        mx-auto my-12 max-w-lg
        rounded-3xl
        border border-red-500/20
        bg-red-500/5
        p-8 text-center
      "
    >
      <AlertCircle
        size={38}
        className="
          mx-auto mb-4 text-red-500
        "
      />

      <h2 className="mb-2 text-lg font-bold">
        Archani yuklab bo‘lmadi
      </h2>

      <p
        className="
          mb-5 text-sm leading-6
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
          inline-flex items-center gap-2
          rounded-xl bg-slate-900
          px-5 py-3
          text-sm font-bold
          text-white
          dark:bg-cyan-600
        "
      >
        <RefreshCw size={16} />
        Qayta urinish
      </button>
    </div>
  );
}

// =========================================================
// COMMUNITY TREE PAGE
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

  // =====================================================
  // API
  // =====================================================

  const api = useMemo(
    () =>
      createCommunityTreeApi({
        client: apiClient,
        apiPrefix,
      }),
    [
      apiClient,
      apiPrefix,
    ]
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

  const [
    selectedOrnament,
    setSelectedOrnament,
  ] = useState(null);

  const [saving, setSaving] =
    useState(false);

  const savingLockRef =
    useRef(false);

  const [formError, setFormError] =
    useState("");

  const [notice, setNotice] =
    useState("");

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
  // FETCH TREE + PUBLIC ORNAMENTS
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
        if (controller.signal.aborted) {
          return;
        }

        setError(
          err?.message ||
            "Ma’lumotlarni yuklashda xatolik yuz berdi."
        );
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
  // RESET ON EVENT CHANGE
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
  const permissions = treeData?.permissions;

  const publicOrnaments = Array.isArray(
    ornamentPage?.results
  )
    ? ornamentPage.results
    : EMPTY_ORNAMENTS;

  const totalPages = Math.max(
    1,
    Math.ceil(
      (ornamentPage?.count || 0) /
        PAGE_SIZE
    )
  );

  const canCreate = Boolean(
    permissions?.can_create
  );

  const canEdit = Boolean(
    permissions?.can_edit
  );

  // =====================================================
  // FORM ACTIONS
  // =====================================================

  const openForm = useCallback(() => {
    setFormError("");
    setNotice("");
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    if (!savingLockRef.current) {
      setFormOpen(false);
      setFormError("");
    }
  }, []);

  // =====================================================
  // SUBMIT ORNAMENT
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
          ? "Bezak yangilandi! Tabrik qayta tekshiruvga yuborildi."
          : "Bezak archaga osildi! Admin tasdiqlagach boshqalarga ham ko‘rinadi."
      );

      // Approved wishes must leave the public
      // view when changed and re-moderated.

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

          if (!removed) {
            return previous;
          }

          return {
            ...previous,
            results,
            count: Math.max(
              0,
              (previous.count || 0) - removed
            ),
          };
        });
      }

      setPage(1);

      if (!reduceMotion) {
        setPlacedAnimation({
          key: `${Date.now()}-${Math.random()}`,
          ornamentType:
            payload.ornament_type,
        });
      }

      refresh();
    } catch (err) {
      setFormError(
        err?.message ||
          "Bezakni saqlab bo‘lmadi."
      );
    } finally {
      savingLockRef.current = false;
      setSaving(false);
    }
  };

  const handleSelectOrnament =
    useCallback((ornament) => {
      setSelectedOrnament(ornament);
    }, []);

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main
      className="
        relative min-h-screen
        overflow-hidden
        bg-gradient-to-b
        from-slate-50
        via-sky-50/60
        to-white
        pb-20 pt-7
        text-slate-900
        dark:from-[#06101d]
        dark:via-[#081525]
        dark:to-[#070f1c]
        dark:text-slate-50
        sm:pt-10
      "
    >
      {/* BACKGROUND GLOW */}

      <div
        className="
          pointer-events-none absolute
          left-1/2 top-0
          h-[500px] w-[900px]
          max-w-full -translate-x-1/2
          rounded-full
          bg-cyan-400/10
          blur-[100px]
        "
      />

      <div
        className="
          relative mx-auto
          max-w-7xl
          px-4 sm:px-6 lg:px-8
        "
      >
        {/* BACK LINK */}

        <Link
          to="/events"
          className="
            mb-6 inline-flex
            items-center gap-2
            text-sm font-semibold
            text-slate-500
            transition-colors
            hover:text-cyan-600
            dark:text-slate-400
            dark:hover:text-cyan-300
          "
        >
          <ArrowLeft size={16} />
          Tadbirlar sahifasiga
        </Link>

        {/* ===========================================
            HERO
        =========================================== */}

        <section
          className="
            relative overflow-hidden
            rounded-[28px]
            border border-cyan-200/70
            bg-white/80 p-6
            shadow-xl shadow-slate-900/5
            backdrop-blur-xl
            dark:border-cyan-400/15
            dark:bg-white/[.035]
            dark:shadow-black/20
            sm:p-9 lg:p-11
          "
        >
          <div
            className="
              pointer-events-none absolute
              -right-20 -top-20
              h-80 w-80
              rounded-full
              bg-emerald-400/10
              blur-3xl
            "
          />

          <div
            className="
              relative grid items-center
              gap-8
              lg:grid-cols-[.95fr_1.05fr]
              lg:gap-12
            "
          >
            {/* HERO TEXT */}

            <div className="max-w-xl">
              <span
                className="
                  mb-5 inline-flex
                  items-center gap-2
                  rounded-full
                  border border-emerald-500/20
                  bg-emerald-500/10
                  px-4 py-2
                  text-xs font-bold
                  tracking-wider
                  text-emerald-700
                  dark:text-emerald-300
                "
              >
                <TreePine size={16} />

                FSOCIETY • NEW YEAR 2027
              </span>

              <motion.h1
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 12,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.35,
                }}
                className="
                  text-4xl font-black
                  leading-tight tracking-tight
                  sm:text-5xl lg:text-6xl
                "
              >
                Bir archa.{" "}

                <span
                  className="
                    bg-gradient-to-r
                    from-emerald-600
                    via-cyan-600
                    to-violet-600
                    bg-clip-text
                    text-transparent
                    dark:from-emerald-300
                    dark:via-cyan-300
                    dark:to-violet-300
                  "
                >
                  Minglab orzular.
                </span>
              </motion.h1>

              <p
                className="
                  mt-5 max-w-lg
                  text-base leading-8
                  text-slate-600
                  dark:text-slate-300
                "
              >
                FSociety hamjamiyati bilan
                Yangi yil archasini
                birgalikda bezating.

                Har bir bezak ortida
                bir dasturchining
                samimiy tilagi bor. 🎄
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
                    gap-1.5 text-xs
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  <ShieldCheck size={15} />

                  Tilaklar moderatsiyadan
                  o‘tadi
                </span>
              </div>

              {/* STATISTICS */}

              <div
                className="
                  mt-8 grid max-w-lg
                  grid-cols-2 gap-3
                  sm:grid-cols-3
                "
              >
                <StatCard
                  icon={Users}
                  value={
                    stats?.total_ornaments ??
                    "—"
                  }
                  label="Ishtirokchi"
                  color="text-cyan-500"
                />

                <StatCard
                  icon={Star}
                  value={
                    stats?.public_ornaments ??
                    "—"
                  }
                  label="Ommaviy bezak"
                  color="text-amber-500"
                />

                <StatCard
                  icon={Sparkles}
                  value="2027"
                  label="Yangi yil"
                  color="text-violet-500"
                  className="
                    col-span-2
                    sm:col-span-1
                  "
                />
              </div>

              {/* ACTIONS */}

              <div
                className="
                  mt-7 flex flex-wrap
                  gap-3
                "
              >
                {(canCreate || canEdit) && (
                  <button
                    type="button"
                    onClick={openForm}
                    className="
                      inline-flex items-center
                      gap-2 rounded-2xl
                      bg-emerald-600
                      px-6 py-3.5
                      text-sm font-extrabold
                      text-white
                      shadow-lg
                      shadow-emerald-600/15
                      transition-colors
                      hover:bg-emerald-500
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-emerald-400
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
                  </button>
                )}

                {!mine &&
                  tree?.status === "active" &&
                  !canCreate && (
                    <Link
                      to="/login"
                      className="
                        inline-flex items-center
                        gap-2 rounded-2xl
                        bg-emerald-600
                        px-6 py-3.5
                        text-sm font-bold
                        text-white
                        transition-colors
                        hover:bg-emerald-500
                      "
                    >
                      <LockKeyhole size={17} />
                      Bezak osish uchun kirish
                    </Link>
                  )}

                <a
                  href="#tree-wishes"
                  className="
                    inline-flex items-center
                    gap-2 rounded-2xl
                    border border-slate-300
                    px-5 py-3.5
                    text-sm font-bold
                    transition-colors
                    hover:bg-slate-100
                    dark:border-white/20
                    dark:hover:bg-white/10
                  "
                >
                  <Star size={17} />

                  Tilaklarni ko‘rish
                </a>
              </div>

              {/* MY ORNAMENT STATUS */}

              {mine && (
                <div
                  className="
                    mt-4 flex flex-wrap
                    items-center gap-2
                    text-xs text-slate-500
                    dark:text-slate-400
                  "
                >
                  <ShieldCheck size={14} />

                  <span>
                    Mening bezagim:{" "}

                    <strong>
                      {moderationLabel(
                        mine.moderation_status
                      )}
                    </strong>
                  </span>

                  {!mine.is_public && (
                    <span>
                      · Shaxsiy tilak
                    </span>
                  )}
                </div>
              )}

              {/* DATES */}

              {tree && (
                <p
                  className="
                    mt-4 flex items-start
                    gap-2 text-xs leading-5
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  <Clock3
                    size={14}
                    className="mt-0.5 shrink-0"
                  />

                  <span>
                    Bezatish muddati:{" "}
                    {formatDate(
                      tree.starts_at
                    )}
                    {" — "}
                    {formatDate(
                      tree.ends_at
                    )}
                  </span>
                </p>
              )}
            </div>

            {/* =======================================
                INTERACTIVE TREE
            ======================================= */}

            <div
              className="
                relative rounded-3xl
                border border-emerald-400/10
                bg-gradient-to-b
                from-[#0e2539]
                via-[#092c30]
                to-[#041c22]
                p-3
                shadow-[inset_0_0_70px_rgba(16,185,129,.08)]
                sm:p-6
              "
            >
              <TreeArtwork
                ornaments={publicOrnaments}
                mine={mine}
                onSelect={
                  setSelectedOrnament
                }
              />

              {/* PLACEMENT ANIMATION */}

              <AnimatePresence>
                {placedAnimation &&
                  !reduceMotion &&
                  (() => {
                    const info =
                      getOrnamentInfo(
                        placedAnimation.ornamentType
                      );

                    const Icon = info.Icon;

                    return (
                      <motion.div
                        key={
                          placedAnimation.key
                        }
                        initial={{
                          opacity: 0,
                        }}
                        animate={{
                          opacity: 1,
                        }}
                        exit={{
                          opacity: 0,
                        }}
                        className="
                          pointer-events-none
                          absolute inset-0 z-30
                          overflow-hidden
                          rounded-3xl
                        "
                      >
                        <motion.div
                          initial={{
                            opacity: 0,
                            x: "-50%",
                            y: 160,
                            rotate: -25,
                            scale: 0.45,
                          }}
                          animate={{
                            opacity: 1,
                            x: "-50%",
                            y: 0,
                            rotate: 0,
                            scale: 1,
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 110,
                            damping: 15,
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
                            absolute left-1/2
                            top-[34%]
                            flex h-14 w-14
                            items-center
                            justify-center
                            rounded-full border-2
                            border-amber-200/70
                            bg-gradient-to-br
                            from-emerald-500
                            to-slate-900
                            shadow-[0_0_45px_rgba(250,204,21,.55)]
                          "
                        >
                          <Icon
                            size={30}
                            color={info.color}
                            aria-hidden="true"
                          />
                        </motion.div>

                        <div
                          className="
                            absolute inset-x-4
                            bottom-[12%]
                            text-center text-sm
                            font-bold text-white
                            drop-shadow-lg
                          "
                        >
                          ✨ Bezak archaga osildi!
                        </div>
                      </motion.div>
                    );
                  })()}
              </AnimatePresence>

              {(ornamentPage?.count || 0) >
                publicOrnaments.length && (
                <p
                  className="
                    mt-3 text-center
                    text-xs text-emerald-100/70
                  "
                >
                  Qolgan bezaklarni
                  pastdagi sahifalardan
                  ko‘rishingiz mumkin.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* SUCCESS NOTICE */}

        {notice && (
          <div
            role="status"
            className="
              mt-6 flex items-start
              gap-2 rounded-2xl
              border border-emerald-500/25
              bg-emerald-500/10
              px-5 py-4
              text-sm font-semibold
              text-emerald-700
              dark:text-emerald-300
            "
          >
            <Check
              size={18}
              className="shrink-0"
            />

            {notice}
          </div>
        )}

        {/* =======================================
            PUBLIC WISHES
        ======================================= */}

        <section
          id="tree-wishes"
          className="
            scroll-mt-24
            pt-12 sm:pt-16
          "
          aria-busy={loading}
        >
          <div
            className="
              mb-6 flex flex-wrap
              items-end justify-between
              gap-3
            "
          >
            <div>
              <p
                className="
                  mb-1 text-xs font-bold
                  uppercase tracking-widest
                  text-emerald-600
                  dark:text-emerald-400
                "
              >
                COMMUNITY WISHES
              </p>

              <h2
                className="
                  text-2xl font-black
                  sm:text-3xl
                "
              >
                Archamizdagi tilaklar 💌
              </h2>

              <p
                className="
                  mt-2 text-sm
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Faqat tasdiqlangan,
                ommaviy tabriklar
                ko‘rsatiladi.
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
                px-4 py-2
                text-sm font-semibold
                transition-colors
                hover:bg-slate-100
                disabled:opacity-50
                dark:border-white/10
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
                grid gap-4
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              {Array.from(
                { length: 6 },
                (_, index) => (
                  <div
                    key={index}
                    className="
                      h-48 animate-pulse
                      rounded-2xl
                      bg-slate-200
                      dark:bg-white/10
                      motion-reduce:animate-none
                    "
                  />
                )
              )}
            </div>
          ) : publicOrnaments.length ? (
            /* PUBLIC ORNAMENT CARDS */

            <div
              className="
                grid gap-4
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              {publicOrnaments.map(
                (ornament) => (
                  <PublicOrnamentCard
                    key={ornament.id}
                    ornament={ornament}
                    onSelect={
                      setSelectedOrnament
                    }
                  />
                )
              )}
            </div>
          ) : (
            /* EMPTY STATE */

            <div
              className="
                rounded-3xl
                border border-dashed
                border-slate-300
                bg-white/50
                px-5 py-16
                text-center
                dark:border-white/15
                dark:bg-white/5
              "
            >
              <Snowflake
                size={40}
                className="
                  mx-auto mb-4
                  text-cyan-500
                "
              />

              <h3 className="text-lg font-bold">
                Hozircha ommaviy
                bezak yo‘q
              </h3>

              <p
                className="
                  mt-2 text-sm
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Birinchi tasdiqlangan
                tilak shu yerda
                paydo bo‘ladi.
              </p>
            </div>
          )}

          {/* PAGINATION */}

          {!error && totalPages > 1 && (
            <nav
              aria-label="Bezaklar sahifalari"
              className="
                mt-8 flex items-center
                justify-center gap-4
              "
            >
              <button
                type="button"
                disabled={
                  page <= 1 || loading
                }
                onClick={() =>
                  setPage(
                    (value) =>
                      Math.max(
                        1,
                        value - 1
                      )
                  )
                }
                aria-label="Oldingi sahifa"
                className="
                  rounded-xl
                  border border-slate-300
                  p-2.5
                  disabled:opacity-35
                  dark:border-white/15
                "
              >
                <ChevronLeft size={20} />
              </button>

              <span
                className="
                  text-sm font-semibold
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
                  setPage(
                    (value) =>
                      value + 1
                  )
                }
                aria-label="Keyingi sahifa"
                className="
                  rounded-xl
                  border border-slate-300
                  p-2.5
                  disabled:opacity-35
                  dark:border-white/15
                "
              >
                <ChevronRight size={20} />
              </button>
            </nav>
          )}
        </section>
      </div>

      {/* =========================================
          CREATE / EDIT ORNAMENT
      ========================================= */}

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

      {/* =========================================
          ORNAMENT DETAIL + PROFILE
      ========================================= */}

      {selectedOrnament && (
        <OrnamentDetail
          ornament={selectedOrnament}
          myOrnament={mine}
          onClose={() =>
            setSelectedOrnament(null)
          }
        />
      )}
    </main>
  );
}

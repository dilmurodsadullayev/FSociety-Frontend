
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
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Code2,
  Gift,
  Heart,
  LockKeyhole,
  Pencil,
  RefreshCw,
  Send,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  TreePine,
  Users,
  X,
} from "lucide-react";

import axiosInstance from "../../../services/api";

import {
  createCommunityTreeApi,
} from "../api/communityTreeApi";

import TreeArtwork from "../components/TreeArtwork";

// =========================================================
// FSOCIETY — COMMUNITY TREE PAGE
// =========================================================
//
// - Complete responsive page
// - Dark / Light theme
// - Existing JWT cookie / CSRF API client
// - Interactive 2D Christmas tree
// - Public ornaments and wishes
// - Create/edit ornament
// - Owner's private ornament
// - Pagination, loading and error handling
// - Accessible dialogs
//
// =========================================================

const DEFAULT_EVENT_SLUG = "new-year-2027";

const PAGE_SIZE = 24;

const EMPTY_ORNAMENTS = [];

const ORNAMENTS = [
  {
    value: "gold_star",
    label: "Oltin yulduz",
    Icon: Star,
    color: "#eab308",
  },
  {
    value: "red_bauble",
    label: "Qizil shar",
    Icon: Sparkles,
    color: "#fb7185",
  },
  {
    value: "blue_bauble",
    label: "Ko‘k shar",
    Icon: Sparkles,
    color: "#38bdf8",
  },
  {
    value: "snowflake",
    label: "Muz kristali",
    Icon: Snowflake,
    color: "#38bdf8",
  },
  {
    value: "gift",
    label: "Sovg‘a",
    Icon: Gift,
    color: "#a78bfa",
  },
  {
    value: "heart",
    label: "Yurak",
    Icon: Heart,
    color: "#fb7185",
  },
  {
    value: "code",
    label: "Dasturchi",
    Icon: Code2,
    color: "#10b981",
  },
];

// =========================================================
// HELPERS
// =========================================================

const classes = (...items) =>
  items.filter(Boolean).join(" ");

const ornamentInfo = (type) =>
  ORNAMENTS.find(
    (item) => item.value === type
  ) || ORNAMENTS[0];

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

// =========================================================
// TREE STATUS
// =========================================================

function StatusPill({ status }) {
  const variants = {
    active: [
      "Bezatish davom etmoqda",
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    ],

    scheduled: [
      "Tez orada boshlanadi",
      "bg-amber-500/15 text-amber-700 dark:text-amber-200",
    ],

    finished: [
      "Bezatish yakunlangan",
      "bg-slate-500/15 text-slate-600 dark:text-slate-300",
    ],

    disabled: [
      "Hozircha yopiq",
      "bg-slate-500/15 text-slate-600 dark:text-slate-300",
    ],
  };

  const [label, color] =
    variants[status] || variants.disabled;

  return (
    <span
      className={classes(
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold",
        color
      )}
    >
      <span
        className="h-1.5 w-1.5 rounded-full bg-current"
        aria-hidden="true"
      />

      {label}
    </span>
  );
}

// =========================================================
// ACCESSIBLE DIALOG
// =========================================================

function Overlay({
  title,
  onClose,
  children,
}) {
  const closeRef = useRef(null);
  const handleCloseRef = useRef(onClose);

  handleCloseRef.current = onClose;

  useEffect(() => {
    const previousFocus =
      document.activeElement;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    closeRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") {
        handleCloseRef.current();
      }

      if (event.key === "Tab") {
        const dialog = closeRef.current?.closest(
          '[role="dialog"]'
        );

        if (!dialog) return;

        const focusables = Array.from(
          dialog.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter(
          (el) => el.getClientRects().length > 0
        );

        if (!focusables.length) return;

        const first = focusables[0];
        const last =
          focusables[focusables.length - 1];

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
      }
    }

    window.addEventListener(
      "keydown",
      onKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        onKeyDown
      );

      document.body.style.overflow =
        previousOverflow;

      if (
        previousFocus?.isConnected &&
        typeof previousFocus.focus === "function"
      ) {
        previousFocus.focus();
      }
    };
  }, []);

  return (
    <div
      className="
        fixed inset-0 z-[150]
        flex items-center justify-center
        bg-slate-950/75 p-3
        backdrop-blur-md sm:p-6
      "
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="
          max-h-[92dvh] w-full max-w-lg
          overflow-y-auto rounded-3xl
          border border-slate-200
          bg-white p-5 text-slate-900
          shadow-2xl
          dark:border-cyan-400/20
          dark:bg-[#101b30]
          dark:text-slate-100
          sm:p-7
        "
      >
        <div
          className="
            mb-5 flex items-center
            justify-between gap-3
          "
        >
          <h2 className="text-lg font-extrabold">
            {title}
          </h2>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="
              rounded-xl p-2 text-slate-500
              hover:bg-slate-100
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-cyan-500
              dark:hover:bg-white/10
            "
            aria-label="Oynani yopish"
          >
            <X size={20} />
          </button>
        </div>

        {children}
      </section>
    </div>
  );
}

// =========================================================
// ORNAMENT CREATE / EDIT FORM
// =========================================================

function OrnamentForm({
  ornament,
  onClose,
  onSubmit,
  saving,
  error,
}) {
  const [kind, setKind] = useState(
    ornament?.ornament_type || "gold_star"
  );

  const [wish, setWish] = useState(
    ornament?.wish || ""
  );

  const [isPublic, setIsPublic] = useState(
    ornament?.is_public ?? true
  );

  const isEdit = Boolean(ornament);

  function submit(event) {
    event.preventDefault();

    const cleaned = wish.trim();

    if (
      !cleaned ||
      cleaned.length > 500 ||
      saving
    ) {
      return;
    }

    onSubmit({
      ornament_type: kind,
      wish: cleaned,
      is_public: isPublic,
    });
  }

  return (
    <Overlay
      title={
        isEdit
          ? "Bezagimni tahrirlash"
          : "Archaga bezak osish"
      }
      onClose={onClose}
    >
      <form
        onSubmit={submit}
        className="space-y-5"
      >
        <p
          className="
            text-sm leading-6
            text-slate-600
            dark:text-slate-300
          "
        >
          Yoqtirgan bezagingizni tanlang va
          2027-yil uchun tilak yozing.
          Ommaviy tabrik admin tasdiqlagach
          archada paydo bo‘ladi.
        </p>

        <fieldset>
          <legend className="mb-3 text-sm font-bold">
            Bezakni tanlang
          </legend>

          <div
            className="
              grid grid-cols-4 gap-2
              sm:grid-cols-7
            "
          >
            {ORNAMENTS.map(
              ({
                value,
                label,
                Icon,
                color,
              }) => (
                <button
                  key={value}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-pressed={kind === value}
                  onClick={() => setKind(value)}
                  className={classes(
                    "flex aspect-square items-center justify-center rounded-xl border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500",
                    kind === value
                      ? "border-cyan-500 bg-cyan-500/15 ring-1 ring-cyan-500"
                      : "border-slate-200 bg-slate-50 hover:border-cyan-400 dark:border-white/10 dark:bg-white/5"
                  )}
                >
                  <Icon
                    size={23}
                    color={color}
                    aria-hidden="true"
                  />
                </button>
              )
            )}
          </div>

          <p
            className="
              mt-2 text-xs
              text-slate-500
              dark:text-slate-400
            "
          >
            Tanlangan: {ornamentInfo(kind).label}
          </p>
        </fieldset>

        <label className="block">
          <span
            className="
              mb-2 block text-sm font-bold
            "
          >
            Yangi yil tilagim
          </span>

          <textarea
            value={wish}
            onChange={(event) =>
              setWish(
                event.target.value.slice(
                  0,
                  500
                )
              )
            }
            rows={4}
            maxLength={500}
            required
            placeholder="2027-yilda sizga nimalarni tilaysiz?"
            className="
              w-full resize-y
              rounded-2xl
              border border-slate-200
              bg-slate-50
              px-4 py-3 text-sm
              outline-none
              focus:border-cyan-500
              focus:ring-2
              focus:ring-cyan-500/20
              dark:border-white/15
              dark:bg-slate-900/70
            "
          />

          <span
            className="
              mt-1 block text-right
              text-xs text-slate-500
            "
          >
            {wish.length}/500
          </span>
        </label>

        <label
          className="
            flex cursor-pointer
            items-start gap-3
            rounded-xl bg-slate-100 p-3
            dark:bg-white/5
          "
        >
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(event) =>
              setIsPublic(event.target.checked)
            }
            className="mt-1 accent-cyan-600"
          />

          <span className="text-sm">
            Mening bezagim va tilagim
            boshqalarga ko‘rinsin.

            <span
              className="
                mt-1 block text-xs
                text-slate-500
                dark:text-slate-400
              "
            >
              Belgini olib tashlasangiz,
              bezak faqat sizga ko‘rinadi.
            </span>
          </span>
        </label>

        {error && (
          <p
            role="alert"
            className="
              rounded-xl bg-red-500/10
              p-3 text-sm text-red-600
              dark:text-red-300
            "
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={
            saving ||
            !wish.trim()
          }
          className="
            flex w-full items-center
            justify-center gap-2
            rounded-2xl
            bg-emerald-600 px-5 py-3
            font-bold text-white
            transition
            hover:bg-emerald-500
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          {saving ? (
            <RefreshCw
              className="
                animate-spin
                motion-reduce:animate-none
              "
              size={18}
            />
          ) : isEdit ? (
            <Pencil size={18} />
          ) : (
            <Send size={18} />
          )}

          {saving
            ? "Saqlanmoqda..."
            : isEdit
              ? "Bezakni saqlash"
              : "Archaga osish"}
        </button>
      </form>
    </Overlay>
  );
}

// =========================================================
// ORNAMENT DETAIL MODAL
// =========================================================

function OrnamentDetail({
  ornament,
  onClose,
}) {
  const info = ornamentInfo(
    ornament.ornament_type
  );

  const Icon = info.Icon;

  const mine = Boolean(
    ornament._isMine
  );

  return (
    <Overlay
      title="Yangi yil tilagi"
      onClose={onClose}
    >
      <div className="space-y-5 text-center">
        <div
          className="
            mx-auto flex h-20 w-20
            items-center justify-center
            rounded-full bg-cyan-500/10
          "
        >
          <Icon
            size={42}
            color={info.color}
            aria-hidden="true"
          />
        </div>

        <p
          className="
            break-words text-sm font-bold
            text-cyan-700
            dark:text-cyan-300
          "
        >
          @
          {ornament.username ||
            (mine ? "siz" : "developer")}
        </p>

        {mine &&
          ornament.moderation_status !==
            "approved" && (
            <p
              className="
                rounded-xl bg-amber-500/10
                px-3 py-2 text-xs
                font-semibold text-amber-700
                dark:text-amber-300
              "
            >
              {ornament.moderation_status ===
              "hidden"
                ? "Bu bezak moderator tomonidan yashirilgan"
                : "Tabrik tekshiruvda"}
            </p>
          )}

        {mine &&
          ornament.is_public === false && (
            <p
              className="
                rounded-xl bg-slate-500/10
                px-3 py-2 text-xs
                font-semibold text-slate-500
                dark:text-slate-300
              "
            >
              Bu tilak faqat sizga ko‘rinadi
            </p>
          )}

        <p
          className="
            whitespace-pre-wrap
            break-words text-lg
            leading-8 text-slate-800
            dark:text-slate-100
          "
        >
          “{ornament.wish}”
        </p>

        <p
          className="
            text-xs text-slate-500
            dark:text-slate-400
          "
        >
          {formatDate(
            ornament.created_at
          )}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="
            w-full rounded-xl
            border border-slate-200
            px-4 py-3 text-sm
            font-semibold
            hover:bg-slate-50
            dark:border-white/15
            dark:hover:bg-white/5
          "
        >
          Yopish
        </button>
      </div>
    </Overlay>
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
      className="
        mx-auto my-12 max-w-lg
        rounded-3xl
        border border-red-500/20
        bg-red-500/5 p-8
        text-center
      "
    >
      <AlertCircle
        className="mx-auto mb-4 text-red-500"
        size={38}
      />

      <h2 className="mb-2 text-lg font-bold">
        Archani yuklab bo‘lmadi
      </h2>

      <p
        className="
          mb-5 text-sm text-slate-600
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
          px-5 py-3 text-sm
          font-bold text-white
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

  // Existing Axios baseURL already ends with /api.
  // Thus the relative path starts with /community-tree.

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

  const [formError, setFormError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  // =====================================================
  // REFRESH
  // =====================================================

  const refresh = useCallback(
    () => {
      setReloadCount(
        (value) => value + 1
      );
    },
    []
  );

  // =====================================================
  // FETCH TREE + ORNAMENTS
  // =====================================================

  useEffect(() => {
    const controller =
      new AbortController();

    setLoading(true);
    setError("");

    (async () => {
      const detail = await api.getTree(
        slug,
        {
          signal: controller.signal,
        }
      );

      const list =
        detail?.tree?.status === "disabled"
          ? {
              count: 0,
              results: [],
              next: null,
              previous: null,
            }
          : await api.listOrnaments(slug, {
              page,
              pageSize: PAGE_SIZE,
              signal: controller.signal,
            });

      if (controller.signal.aborted) {
        return;
      }

      setTreeData(detail);
      setOrnamentPage(list);
    })()
      .catch((err) => {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          err?.message ||
            "Noma’lum xato yuz berdi."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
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
  }, [slug]);

  // =====================================================
  // DERIVED DATA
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
      (ornamentPage?.count || 0) /
        PAGE_SIZE
    )
  );

  // =====================================================
  // OPEN FORM
  // =====================================================

  const openForm = () => {
    setFormError("");
    setNotice("");
    setFormOpen(true);
  };

  // =====================================================
  // CREATE / UPDATE ORNAMENT
  // =====================================================

  const submitOrnament = async (payload) => {
    if (saving) return;

    setSaving(true);
    setFormError("");

    try {
      if (mine) {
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

      setNotice(
        mine
          ? "Bezak yangilandi. Admin qayta tekshiradi."
          : "Bezak osildi! Admin tasdiqlagach archada paydo bo‘ladi."
      );

      setPage(1);

      refresh();
    } catch (err) {
      setFormError(
        err?.message ||
          "Bezakni saqlab bo‘lmadi."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // ORNAMENT CLICK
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
          max-w-full
          -translate-x-1/2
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
        {/* BACK TO EVENTS */}

        <Link
          to="/events"
          className="
            mb-6 inline-flex
            items-center gap-2
            text-sm font-semibold
            text-slate-500
            transition
            hover:text-cyan-600
            dark:text-slate-400
            dark:hover:text-cyan-300
          "
        >
          <ArrowLeft size={16} />
          Tadbirlar sahifasiga
        </Link>

        {/* =============================================
            HERO
        ============================================= */}

        <section
          className="
            relative overflow-hidden
            rounded-[28px]
            border border-cyan-200/70
            bg-white/80 p-6
            shadow-xl
            shadow-slate-900/5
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
            {/* HERO CONTENT */}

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
                <div
                  className="
                    rounded-2xl
                    border border-slate-200
                    bg-slate-50 p-4
                    dark:border-white/10
                    dark:bg-white/5
                  "
                >
                  <Users
                    className="
                      mb-2 text-cyan-500
                    "
                    size={21}
                  />

                  <p
                    className="
                      text-2xl font-extrabold
                      tabular-nums
                    "
                  >
                    {stats?.total_ornaments ??
                      "—"}
                  </p>

                  <p
                    className="
                      text-xs text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Ishtirokchi
                  </p>
                </div>

                <div
                  className="
                    rounded-2xl
                    border border-slate-200
                    bg-slate-50 p-4
                    dark:border-white/10
                    dark:bg-white/5
                  "
                >
                  <Star
                    className="
                      mb-2 text-amber-500
                    "
                    size={21}
                  />

                  <p
                    className="
                      text-2xl font-extrabold
                      tabular-nums
                    "
                  >
                    {stats?.public_ornaments ??
                      "—"}
                  </p>

                  <p
                    className="
                      text-xs text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Ommaviy bezak
                  </p>
                </div>

                <div
                  className="
                    col-span-2 rounded-2xl
                    border border-slate-200
                    bg-slate-50 p-4
                    dark:border-white/10
                    dark:bg-white/5
                    sm:col-span-1
                  "
                >
                  <Sparkles
                    className="
                      mb-2 text-violet-500
                    "
                    size={21}
                  />

                  <p
                    className="
                      text-2xl font-extrabold
                    "
                  >
                    2027
                  </p>

                  <p
                    className="
                      text-xs text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Yangi yil
                  </p>
                </div>
              </div>

              {/* ACTIONS */}

              <div
                className="
                  mt-7 flex flex-wrap gap-3
                "
              >
                {permissions?.can_create ||
                permissions?.can_edit ? (
                  <button
                    type="button"
                    onClick={openForm}
                    className="
                      inline-flex
                      items-center gap-2
                      rounded-2xl
                      bg-emerald-600
                      px-6 py-3.5
                      text-sm font-extrabold
                      text-white
                      shadow-lg
                      shadow-emerald-600/15
                      transition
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
                ) : !mine &&
                  tree?.status === "active" ? (
                  <Link
                    to="/login"
                    className="
                      inline-flex items-center
                      gap-2 rounded-2xl
                      bg-emerald-600
                      px-6 py-3.5
                      text-sm font-bold
                      text-white
                      hover:bg-emerald-500
                    "
                  >
                    <LockKeyhole size={17} />
                    Bezak osish uchun kirish
                  </Link>
                ) : null}

                <a
                  href="#tree-wishes"
                  className="
                    inline-flex items-center
                    gap-2 rounded-2xl
                    border border-slate-300
                    px-5 py-3.5
                    text-sm font-bold
                    transition
                    hover:bg-slate-100
                    dark:border-white/20
                    dark:hover:bg-white/10
                  "
                >
                  <Star size={17} />
                  Tilaklarni ko‘rish
                </a>
              </div>

              {/* MY ORNAMENT */}

              {mine && (
                <p
                  className="
                    mt-3 text-xs
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  Mening bezagim:{" "}

                  <span className="font-semibold">
                    {mine.moderation_status ===
                    "approved"
                      ? "tasdiqlangan"
                      : mine.moderation_status ===
                          "pending"
                        ? "tekshiruvda"
                        : "yashirilgan"}
                  </span>

                  {!mine.is_public
                    ? " · faqat menga ko‘rinadi"
                    : ""}
                </p>
              )}

              {/* EVENT WINDOW */}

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
                    className="
                      mt-0.5 shrink-0
                    "
                    size={14}
                  />

                  Bezatish muddati:{" "}
                  {formatDate(
                    tree.starts_at
                  )}
                  {" — "}
                  {formatDate(
                    tree.ends_at
                  )}
                </p>
              )}
            </div>

            {/* =========================================
                INTERACTIVE TREE
            ========================================= */}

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
                  handleSelectOrnament
                }
              />

              {(ornamentPage?.count || 0) >
                publicOrnaments.length && (
                <p
                  className="
                    mt-3 text-center
                    text-xs text-emerald-100/70
                  "
                >
                  Boshqa bezaklar
                  pastdagi sahifalar orqali
                  ko‘rsatiladi.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* =============================================
            SUCCESS NOTICE
        ============================================= */}

        {notice && (
          <div
            role="status"
            className="
              mt-6 flex items-center
              gap-2 rounded-2xl
              border border-emerald-500/25
              bg-emerald-500/10
              px-5 py-4
              text-sm font-semibold
              text-emerald-700
              dark:text-emerald-300
            "
          >
            <Check size={18} />
            {notice}
          </div>
        )}

        {/* =============================================
            COMMUNITY WISHES
        ============================================= */}

        <section
          id="tree-wishes"
          className="
            scroll-mt-24
            pt-12 sm:pt-16
          "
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
                Archamizdagi tilaklar{" "}
                <span aria-hidden="true">
                  💌
                </span>
              </h2>

              <p
                className="
                  mt-2 text-sm
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Faqat tasdiqlangan,
                ommaviy tabriklar ko‘rsatiladi.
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
              aria-label="Bezaklar yuklanmoqda"
            >
              {Array.from(
                {
                  length: 6,
                },
                (_, index) => (
                  <div
                    key={index}
                    className="
                      h-44 animate-pulse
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

            /* ORNAMENT CARDS */

            <div
              className="
                grid gap-4
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              {publicOrnaments.map(
                (ornament) => {
                  const info = ornamentInfo(
                    ornament.ornament_type
                  );

                  const Icon = info.Icon;

                  return (
                    <button
                      key={ornament.id}
                      type="button"
                      onClick={() =>
                        setSelectedOrnament(
                          ornament
                        )
                      }
                      className="
                        group rounded-2xl
                        border border-slate-200
                        bg-white/80 p-5
                        text-left shadow-sm
                        transition
                        hover:-translate-y-1
                        hover:border-emerald-400/50
                        hover:shadow-lg
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                        dark:border-white/10
                        dark:bg-white/5
                        dark:hover:border-emerald-400/40
                        motion-reduce:transition-none
                      "
                    >
                      <div
                        className="
                          mb-3 flex items-center
                          justify-between gap-3
                        "
                      >
                        <span
                          className="
                            flex h-10 w-10
                            items-center justify-center
                            rounded-xl
                            bg-emerald-500/10
                          "
                        >
                          <Icon
                            size={23}
                            color={info.color}
                            aria-hidden="true"
                          />
                        </span>

                        <span
                          className="
                            text-xs text-slate-400
                          "
                        >
                          {formatDate(
                            ornament.created_at
                          )}
                        </span>
                      </div>

                      <p
                        className="
                          mb-3 line-clamp-3
                          whitespace-pre-wrap
                          break-words
                          text-sm leading-6
                          text-slate-700
                          dark:text-slate-200
                        "
                      >
                        “{ornament.wish}”
                      </p>

                      <p
                        className="
                          truncate text-xs
                          font-bold
                          text-emerald-700
                          dark:text-emerald-300
                        "
                      >
                        @
                        {ornament.username ||
                          "developer"}
                      </p>
                    </button>
                  );
                }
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
                className="
                  mx-auto mb-4
                  text-cyan-500
                "
                size={40}
              />

              <h3 className="text-lg font-bold">
                Hozircha ommaviy bezak yo‘q
              </h3>

              <p
                className="
                  mt-2 text-sm
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Birinchi tasdiqlangan tilak
                shu yerda paydo bo‘ladi.
              </p>
            </div>
          )}

          {/* =========================================
              PAGINATION
          ========================================= */}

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
                  page <= 1 ||
                  loading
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
                className="
                  rounded-xl
                  border border-slate-300
                  p-2.5
                  disabled:opacity-35
                  dark:border-white/15
                "
                aria-label="Oldingi sahifa"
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
                    (value) => value + 1
                  )
                }
                className="
                  rounded-xl
                  border border-slate-300
                  p-2.5
                  disabled:opacity-35
                  dark:border-white/15
                "
                aria-label="Keyingi sahifa"
              >
                <ChevronRight size={20} />
              </button>
            </nav>
          )}
        </section>
      </div>

      {/* ==============================================
          CREATE / EDIT MODAL
      ============================================== */}

      {formOpen && (
        <OrnamentForm
          key={mine?.id || "new"}
          ornament={mine}
          saving={saving}
          error={formError}
          onClose={() => {
            if (!saving) {
              setFormOpen(false);
            }
          }}
          onSubmit={submitOrnament}
        />
      )}

      {/* ==============================================
          ORNAMENT DETAIL MODAL
      ============================================== */}

      {selectedOrnament && (
        <OrnamentDetail
          ornament={selectedOrnament}
          onClose={() =>
            setSelectedOrnament(null)
          }
        />
      )}
    </main>
  );
}

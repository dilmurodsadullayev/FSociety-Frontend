
import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import { useSelector } from "react-redux";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Heart,
  RefreshCw,
  Sparkles,
  Star,
  TreePine,
  X,
} from "lucide-react";

import axiosInstance from "../../../services/api";

import useCommunityTree from "../hooks/useCommunityTree";

import CommunityTreeHero from "../components/CommunityTreeHero";
import CommunityTreeCompactSections from "../components/CommunityTreeCompactSections";
import CommunityTreeWishCard from "../components/CommunityTreeWishCard";
import CommunityTreeOrnamentStatus from "../components/CommunityTreeOrnamentStatus";
import CommunityTreeOrnamentDetailModal from "../components/CommunityTreeWishDetail";
import OrnamentFormModal from "../components/OrnamentFormModal";

import {
  CommunityTreeLoadingState,
  CommunityTreeErrorState,
  CommunityTreeEmptyState,
  CommunityTreePagination,
} from "../components/CommunityTreePageStates";

// =========================================================
// FSOCIETY — COMMUNITY TREE PAGE
// =========================================================
//
// Winter Observatory 2027
//
// Features:
// - Public tree
// - Existing useCommunityTree hook
// - Create and edit ornament
// - One shared form modal
// - Framed avatars
// - Wish detail modal
// - Public/private wishes
// - Compact moderation status
// - Compact success notice
// - Compact statistics and guide
// - Responsive gallery grid
// - Gallery pagination
// - Dark/light design
//
// =========================================================

const DEFAULT_EVENT_SLUG = "new-year-2027";

const DEFAULT_API_PREFIX = "/community-tree";

// =========================================================
// SUCCESS MESSAGE HELPER
// =========================================================

function makeSubmissionNotice({
  editing,
  isPublic,
}) {
  const title = editing
    ? "Bezagingiz muvaffaqiyatli yangilandi!"
    : "Bezagingiz muvaffaqiyatli yaratildi!";

  const moderationText = editing
    ? (
        "Bezagingiz qayta moderatsiyaga yuborildi. " +
        "Admin tasdiqlagach u hammaga ko‘rinadi."
      )
    : (
        "Bezagingiz admin tekshiruviga yuborildi. " +
        "Admin tasdiqlagach u hammaga ko‘rinadi."
      );

  const privacyText = isPublic
    ? (
        "Tilagingiz ommaviy tanlangan, " +
        "shuning uchun uning matni ham " +
        "tasdiqlangach hammaga ko‘rinadi."
      )
    : (
        "Tilagingiz maxfiy tanlangan. " +
        "Faqat bezagingiz ko‘rinadi, " +
        "tilak matni esa yashirin qoladi."
      );

  return {
    title,
    description: `${moderationText} ${privacyText}`,
  };
}

// =========================================================
// COMPACT SUCCESS NOTICE
// =========================================================

function SubmissionNotice({
  notice,
  onDismiss,
}) {
  if (!notice) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="
        mt-4 flex min-w-0
        items-start gap-3
        rounded-2xl border
        border-emerald-400/25
        bg-emerald-400/[0.075]
        px-4 py-3
        text-emerald-900
        backdrop-blur-xl
        dark:text-emerald-100
        sm:px-5
      "
    >
      <span
        className="
          mt-0.5 grid h-8 w-8
          shrink-0 place-items-center
          rounded-xl
          bg-emerald-500/15
          text-emerald-600
          dark:text-emerald-300
        "
      >
        <CheckCircle2
          size={18}
          aria-hidden="true"
        />
      </span>

      <div className="min-w-0 flex-1">
        <p
          className="
            text-xs font-extrabold
            leading-5 sm:text-sm
          "
        >
          {notice.title}
        </p>

        <p
          className="
            mt-1 text-[11px]
            leading-5 text-slate-600
            dark:text-emerald-100/75
            sm:text-xs
          "
        >
          {notice.description}
        </p>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Xabarni yopish"
        className="
          grid h-7 w-7
          shrink-0 place-items-center
          rounded-lg text-slate-500
          transition-colors
          hover:bg-emerald-400/10
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-emerald-400
          dark:text-emerald-200
        "
      >
        <X
          size={15}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}

// =========================================================
// WISH COLLECTION HEADER
// =========================================================

function WishCollectionHeader({
  totalCount,
  loading,
  onRefresh,
}) {
  return (
    <div
      className="
        mb-6 flex flex-wrap
        items-end justify-between
        gap-4
      "
    >
      <div className="max-w-2xl">
        <span
          className="
            inline-flex items-center
            gap-2 text-[10px]
            font-black uppercase
            tracking-[.2em]
            text-emerald-700
            dark:text-emerald-300
          "
        >
          <Heart
            size={14}
            aria-hidden="true"
          />

          COMMUNITY WISH COLLECTION
        </span>

        <h2
          id="community-wishes-title"
          className="
            mt-2 text-[29px]
            font-black leading-tight
            tracking-[-.045em]
            text-[#152e34]
            dark:text-white
            sm:text-[40px]
          "
        >
          Tilaklar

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
            {" "}galereyasi
          </span>
        </h2>

        <p
          className="
            mt-3 max-w-xl
            text-xs leading-6
            text-slate-600
            dark:text-slate-400
            sm:text-sm
          "
        >
          FSociety a’zolarining 2027-yil
          uchun qoldirgan tilaklari.
          Tasdiqlangan bezaklar ko‘rinadi,
          maxfiy tilaklarning matni esa
          yashirin qoladi.
        </p>

        {totalCount > 0 && (
          <span
            className="
              mt-3 inline-flex
              items-center gap-2
              rounded-full
              border border-amber-400/20
              bg-amber-400/10
              px-3 py-1.5
              text-[11px] font-bold
              text-amber-700
              dark:text-amber-200
            "
          >
            <Star
              size={13}
              fill="currentColor"
              aria-hidden="true"
            />

            {totalCount} ta ommaviy bezak
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="
          inline-flex min-h-10
          items-center gap-2
          rounded-xl border
          border-slate-200
          bg-white/80
          px-3.5 py-2.5
          text-xs font-bold
          text-slate-700
          transition-colors
          hover:border-emerald-400/40
          hover:bg-emerald-400/10
          disabled:cursor-not-allowed
          disabled:opacity-50
          dark:border-white/10
          dark:bg-white/5
          dark:text-slate-200
        "
      >
        <RefreshCw
          size={15}
          aria-hidden="true"
          className={
            loading
              ? "animate-spin motion-reduce:animate-none"
              : ""
          }
        />

        Yangilash
      </button>
    </div>
  );
}

// =========================================================
// TREE HERO LOADING
// =========================================================

function TreeHeroLoading() {
  return (
    <div
      role="status"
      aria-label="Yangi yil archasi yuklanmoqda"
      className="
        relative grid min-h-[430px]
        overflow-hidden rounded-[28px]
        border border-white/10
        bg-gradient-to-br
        from-[#071827]
        via-[#0c2932]
        to-[#071522]
        lg:grid-cols-2
      "
    >
      <div
        className="
          flex flex-col
          justify-center gap-4
          px-7 py-10
          sm:px-12
        "
      >
        <div
          className="
            h-6 w-40 rounded-full
            bg-amber-300/15
          "
        />

        <div
          className="
            h-11 w-3/4 rounded-xl
            bg-white/10
          "
        />

        <div
          className="
            h-11 w-2/3 rounded-xl
            bg-amber-300/10
          "
        />

        <div
          className="
            mt-3 h-4 w-full
            rounded bg-white/10
          "
        />

        <div
          className="
            h-4 w-4/5 rounded
            bg-white/10
          "
        />
      </div>

      <div
        className="
          flex min-h-[280px]
          items-center justify-center
          border-t border-white/10
          lg:border-l lg:border-t-0
        "
      >
        <div
          className="
            flex h-28 w-28
            items-center justify-center
            rounded-full
            bg-emerald-400/10
            text-emerald-200
          "
        >
          <TreePine
            size={62}
            strokeWidth={1.2}
            aria-hidden="true"
          />
        </div>
      </div>

      <span className="sr-only">
        Community Tree yuklanmoqda.
      </span>
    </div>
  );
}

// =========================================================
// MAIN PAGE
// =========================================================

export default function CommunityTreePage({
  apiClient = axiosInstance,
  apiPrefix = DEFAULT_API_PREFIX,
  eventSlug,
}) {
  // =====================================================
  // ROUTE
  // =====================================================

  const params = useParams();

  const slug =
    eventSlug ||
    params.eventSlug ||
    params.slug ||
    DEFAULT_EVENT_SLUG;

  // =====================================================
  // AUTHENTICATION
  // =====================================================

  const isLoggedIn = useSelector(
    (state) =>
      Boolean(state.auth?.isLoggedIn)
  );

  const user = useSelector(
    (state) =>
      state.auth?.user ?? null
  );

  const authKey = isLoggedIn
    ? `user:${user?.id ?? user?.username ?? "unknown"}`
    : "guest";

  // =====================================================
  // COMMUNITY TREE DATA
  // =====================================================

  const {
    treeData,
    tree,
    stats,
    mine,
    permissions,

    ornaments,

    page,
    totalCount,
    totalPages,

    loading,
    saving,
    error,

    changePage,
    refresh,
    saveOrnament,
  } = useCommunityTree({
    client: apiClient,
    apiPrefix,
    slug,
    authKey,
  });

  // =====================================================
  // UI STATE
  // =====================================================

  const [
    formOpen,
    setFormOpen,
  ] = useState(false);

  const [
    formError,
    setFormError,
  ] = useState("");

  const [
    selectedOrnament,
    setSelectedOrnament,
  ] = useState(null);

  const [
    notice,
    setNotice,
  ] = useState(null);

  const [
    justSubmitted,
    setJustSubmitted,
  ] = useState(false);

  // =====================================================
  // PERMISSIONS
  // =====================================================

  const canCreate =
    Boolean(permissions?.can_create);

  const canEdit =
    Boolean(permissions?.can_edit);

  // =====================================================
  // RESET ON EVENT / USER CHANGE
  // =====================================================

  useEffect(() => {
    setFormOpen(false);
    setFormError("");
    setSelectedOrnament(null);
    setNotice(null);
    setJustSubmitted(false);
  }, [
    slug,
    authKey,
  ]);

  // =====================================================
  // SERVER STATUS SYNC
  // =====================================================

  useEffect(() => {
    if (
      justSubmitted &&
      mine?.moderation_status === "pending"
    ) {
      setJustSubmitted(false);
    }
  }, [
    justSubmitted,
    mine?.moderation_status,
  ]);

  // =====================================================
  // CURRENT OWNER STATUS
  // =====================================================

  const statusOrnament = !isLoggedIn
    ? null
    : justSubmitted
      ? {
          ...(mine || {}),
          moderation_status: "pending",
        }
      : mine;

  // =====================================================
  // OPEN CREATE / EDIT FORM
  // =====================================================

  const openForm = useCallback(() => {
    if (
      !canCreate &&
      !canEdit
    ) {
      return;
    }

    setSelectedOrnament(null);
    setFormError("");
    setNotice(null);
    setFormOpen(true);
  }, [
    canCreate,
    canEdit,
  ]);

  // =====================================================
  // CLOSE FORM
  // =====================================================

  const closeForm = useCallback(() => {
    if (saving) {
      return;
    }

    setFormOpen(false);
    setFormError("");
  }, [
    saving,
  ]);

  // =====================================================
  // SELECT ORNAMENT
  // =====================================================

  const handleSelectOrnament = useCallback(
    (ornament) => {
      if (!ornament) {
        return;
      }

      const isOwnOrnament =
        mine?.id != null &&
        ornament.id != null &&
        String(mine.id) ===
          String(ornament.id);

      setSelectedOrnament(
        isOwnOrnament
          ? {
              ...ornament,
              ...mine,
              _isMine: true,
            }
          : ornament
      );
    },
    [mine]
  );

  // =====================================================
  // CLOSE DETAIL
  // =====================================================

  const closeDetail = useCallback(() => {
    setSelectedOrnament(null);
  }, []);

  // =====================================================
  // SUBMIT ORNAMENT
  // =====================================================

  const submitOrnament = useCallback(
    async (payload) => {
      setFormError("");

      try {
        const result =
          await saveOrnament(payload);

        if (!result?.ok) {
          const message =
            result?.message ||
            "Bezakni saqlab bo‘lmadi.";

          setFormError(message);
          throw new Error(message);
        }

        // =================================================
        // IMMEDIATE STATUS FEEDBACK
        // =================================================

        setJustSubmitted(true);
        setSelectedOrnament(null);

        // =================================================
        // PUBLIC / PRIVATE SUCCESS NOTICE
        // =================================================

        setNotice(
          makeSubmissionNotice({
            editing: Boolean(result.editing),
            isPublic: payload?.is_public !== false,
          })
        );

        return result;
      } catch (err) {
        const message =
          err?.response?.data?.detail ||
          err?.message ||
          "Bezakni saqlab bo‘lmadi.";

        setFormError(String(message));

        throw err;
      }
    },
    [saveOrnament]
  );

  // =====================================================
  // REFRESH TREE
  // =====================================================

  const handleRefresh = useCallback(
    async () => {
      try {
        await refresh();

        setJustSubmitted(false);
      } catch (err) {
        console.error(
          "Community Tree yangilanmadi:",
          err
        );
      }
    },
    [refresh]
  );

  // =====================================================
  // PAGE STATUS
  // =====================================================

  const isInitialLoading =
    loading && !treeData;

  const hasTree =
    Boolean(tree);

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main
      className="
        relative isolate min-h-screen
        overflow-hidden

        bg-[#f3f8f7]
        pb-14 pt-5

        text-slate-900

        dark:bg-[#050c15]
        dark:text-white

        sm:pt-7
      "
    >
      {/* =========================================
          ATMOSPHERIC BACKGROUND
      ========================================= */}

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
            absolute -left-48 top-12
            h-[500px] w-[500px]
            rounded-full
            bg-emerald-400/[.09]
            blur-[110px]
          "
        />

        <div
          className="
            absolute -right-48 top-[650px]
            h-[500px] w-[500px]
            rounded-full
            bg-cyan-400/[.07]
            blur-[115px]
          "
        />

        <div
          className="
            absolute left-1/3 top-[1300px]
            h-[450px] w-[450px]
            rounded-full
            bg-amber-400/[.035]
            blur-[120px]
          "
        />

        <div
          className="
            absolute inset-0
            opacity-[.025]
            dark:opacity-[.035]
          "
          style={{
            backgroundImage:
              "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "38px 38px",
          }}
        />
      </div>

      {/* =========================================
          MAIN CONTAINER
      ========================================= */}

      <div
        className="
          relative mx-auto
          w-full max-w-[1600px]
          px-3 sm:px-6 xl:px-8
        "
      >
        {/* =====================================
            BREADCRUMB
        ===================================== */}

        <div
          className="
            mb-5 flex flex-wrap
            items-center justify-between
            gap-3
          "
        >
          <Link
            to="/events"
            className="
              inline-flex min-h-10
              items-center gap-2
              rounded-full

              border border-slate-200
              bg-white/75

              px-4 py-2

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
            <ArrowLeft
              size={15}
              aria-hidden="true"
            />

            Barcha tadbirlar
          </Link>

          <span
            className="
              inline-flex items-center
              gap-2

              text-[10px] font-black
              uppercase tracking-[.2em]

              text-emerald-700
              dark:text-emerald-300
            "
          >
            <Sparkles
              size={15}
              aria-hidden="true"
            />

            FSOCIETY WINTER EDITION
          </span>
        </div>

        {/* =====================================
            MAIN TREE HERO
        ===================================== */}

        {isInitialLoading ? (
          <TreeHeroLoading />
        ) : hasTree ? (
          <CommunityTreeHero
            tree={tree}
            mine={mine}
            ornaments={ornaments}
            canCreate={canCreate}
            canEdit={canEdit}
            isLoggedIn={isLoggedIn}
            onOpenForm={openForm}
            preferExternalForm={true}
            eventSlug={slug}
            apiClient={apiClient}
            apiPrefix={apiPrefix}
            onSelect={handleSelectOrnament}
          />
        ) : error ? (
          <CommunityTreeErrorState
            message={error}
            onRetry={handleRefresh}
            retrying={loading}
          />
        ) : (
          <TreeHeroLoading />
        )}

        {/* =====================================
            OWNER MODERATION STATUS
        ===================================== */}

        {hasTree && statusOrnament && (
          <div
            className="
              mt-3 flex w-full
              justify-start
              sm:justify-end
            "
          >
            <CommunityTreeOrnamentStatus
              ornament={statusOrnament}
              onRefresh={handleRefresh}
              refreshing={loading}
            />
          </div>
        )}

        {/* =====================================
            COMPACT SUCCESS NOTICE
        ===================================== */}

        <SubmissionNotice
          notice={notice}
          onDismiss={() =>
            setNotice(null)
          }
        />

        {/* =====================================
            COMPACT STATISTICS + GUIDE
        ===================================== */}

        <CommunityTreeCompactSections
          stats={stats}
          showStatistics={
            hasTree || isInitialLoading
          }
        />

        {/* =====================================
            WISHES COLLECTION
        ===================================== */}

        {(hasTree || isInitialLoading) && (
          <section
            id="community-wishes"
            aria-labelledby="community-wishes-title"
            aria-busy={loading}
            className="
              scroll-mt-24
              pt-9 sm:pt-12
            "
          >
            <WishCollectionHeader
              totalCount={totalCount}
              loading={loading}
              onRefresh={handleRefresh}
            />

            {/* =================================
                COLLECTION STATES
            ================================= */}

            {error ? (
              <CommunityTreeErrorState
                message={error}
                onRetry={handleRefresh}
                retrying={loading}
              />
            ) : loading && !ornaments.length ? (
              <CommunityTreeLoadingState
                count={6}
              />
            ) : ornaments.length > 0 ? (
              <div
                className={
                  ornaments.length === 1
                    ? "mx-auto w-full max-w-[440px]"
                    : ornaments.length === 2
                      ? (
                          "mx-auto grid w-full max-w-[940px] " +
                          "grid-cols-1 items-start gap-4 " +
                          "md:grid-cols-2"
                        )
                      : (
                          "grid grid-cols-1 items-start gap-4 " +
                          "md:grid-cols-2 xl:grid-cols-3 " +
                          "2xl:gap-5"
                        )
                }
              >
                {ornaments.map(
                  (ornament) => (
                    <CommunityTreeWishCard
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
              <CommunityTreeEmptyState
                canCreate={canCreate}
                mine={mine}
                isLoggedIn={isLoggedIn}
                treeStatus={
                  tree?.status || "disabled"
                }
                onOpenForm={openForm}
              />
            )}

            {/* =================================
                PAGINATION
            ================================= */}

            {!error && (
              <CommunityTreePagination
                page={page}
                totalPages={totalPages}
                onPageChange={changePage}
                loading={loading}
              />
            )}
          </section>
        )}

        {/* =====================================
            FOOTER SIGNATURE
        ===================================== */}

        <div
          className="
            mt-12 flex flex-col
            items-center gap-2
            text-center
          "
        >
          <div
            className="
              flex items-center gap-3
              text-amber-500/70
            "
          >
            <span
              className="
                h-px w-10 bg-current
              "
            />

            <Star
              size={16}
              fill="currentColor"
              aria-hidden="true"
            />

            <span
              className="
                h-px w-10 bg-current
              "
            />
          </div>

          <p
            className="
              text-[11px] font-bold
              uppercase tracking-[.2em]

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
            FSociety Community Tree 2027
          </p>

          <a
            href="#community-wishes"
            className="
              mt-2 inline-flex
              items-center gap-2

              text-xs font-bold
              text-emerald-700

              hover:underline

              dark:text-emerald-300
            "
          >
            Tilaklar galereyasi

            <ArrowRight
              size={14}
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      {/* =====================================
          SHARED CREATE / EDIT MODAL
      ===================================== */}

      <OrnamentFormModal
        key={`${slug}-${mine?.id ?? "new"}`}
        isOpen={formOpen}
        showTrigger={false}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            openForm();
          } else {
            closeForm();
          }
        }}
        onClose={closeForm}
        onSubmit={submitOrnament}
        mine={mine}
        isSaving={saving}
        error={formError}
        enableCandyCane={true}
        closeOnSuccess={true}
      />

      {/* =====================================
          ORNAMENT DETAIL MODAL
      ===================================== */}

      <CommunityTreeOrnamentDetailModal
        ornament={selectedOrnament}
        isOpen={Boolean(selectedOrnament)}
        currentUsername={
          user?.username || ""
        }
        isMine={Boolean(
          selectedOrnament?._isMine
        )}
        canEdit={canEdit}
        onClose={closeDetail}
        onEdit={openForm}
      />
    </main>
  );
}

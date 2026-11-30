
import React, {
  useCallback,
  useEffect,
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
  ArrowLeft,
  ArrowRight,
  Heart,
  RefreshCw,
  Sparkles,
  Star,
  TreePine,
} from "lucide-react";

import axiosInstance from "../../../services/api";

import useCommunityTree from "../hooks/useCommunityTree";

import CommunityTreeHero from "../components/CommunityTreeHero";
import CommunityTreeStatistics from "../components/CommunityTreeStatistics";
import CommunityTreeWishCard from "../components/CommunityTreeWishCard";
import CommunityTreeOrnamentDetailModal from "../components/CommunityTreeWishDetail"
import CommunityTreeHowItWorks from "../components/CommunityTreeHowItWorks";
import OrnamentFormModal from "../components/OrnamentFormModal";

import {
  CommunityTreeLoadingState,
  CommunityTreeErrorState,
  CommunityTreeEmptyState,
  CommunityTreePagination,
  CommunityTreeNotice,
} from "../components/CommunityTreePageStates";

// =========================================================
// FSOCIETY — COMMUNITY TREE PAGE
// =========================================================
//
// Theme: Winter Observatory 2027
//
// Architecture:
//
// CommunityTreePage
// ├── useCommunityTree
// │   ├── getTree
// │   ├── listOrnaments
// │   ├── createMine
// │   └── updateMine
// ├── CommunityTreeHero
// │   └── TreeArtwork
// ├── CommunityTreeStatistics
// ├── CommunityTreeHowItWorks
// ├── CommunityTreeWishCard
// ├── CommunityTreePageStates
// ├── OrnamentFormModal
// └── CommunityTreeOrnamentDetailModal
//
// Features:
// - Public tree
// - Authenticated ornament creation
// - Ornament editing
// - One shared create/edit modal
// - Owner private wish handling
// - Framed profile avatars
// - Gallery pagination
// - Compact single-card gallery
// - Dark/light modes
// - Responsive layout
//
// =========================================================

const DEFAULT_EVENT_SLUG =
  "new-year-2027";

const DEFAULT_API_PREFIX =
  "/community-tree";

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
        mb-8 flex flex-wrap
        items-end justify-between
        gap-5
      "
    >
      <div className="max-w-2xl">
        <span
          className="
            inline-flex items-center
            gap-2 text-[10px]
            font-black uppercase
            tracking-[.23em]
            text-emerald-700
            dark:text-emerald-300
          "
        >
          <Heart
            size={15}
            aria-hidden="true"
          />

          COMMUNITY WISH COLLECTION
        </span>

        <h2
          id="community-wishes-title"
          className="
            mt-3 text-[30px]
            font-black leading-tight
            tracking-[-.045em]
            text-[#152e34]
            dark:text-white
            sm:text-[43px]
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
            mt-4 max-w-xl
            text-sm leading-7
            text-slate-600
            dark:text-slate-400
          "
        >
          Bu yerda FSociety a’zolarining
          2027-yil uchun qoldirgan
          samimiy orzulari joylashgan.
          Tasdiqlangan bezaklar hammaga
          ko‘rinadi, maxfiy tilaklarning
          matni esa faqat egasiga
          ko‘rsatiladi.
        </p>

        {totalCount > 0 && (
          <span
            className="
              mt-4 inline-flex
              items-center gap-2
              rounded-full
              border border-amber-400/20
              bg-amber-400/10
              px-3 py-2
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
          inline-flex min-h-11
          items-center gap-2
          rounded-2xl
          border border-slate-200
          bg-white/80
          px-4 py-3
          text-sm font-bold
          text-slate-700
          transition-colors
          hover:border-emerald-400/40
          hover:bg-emerald-400/10
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-emerald-500
          disabled:cursor-not-allowed
          disabled:opacity-50
          dark:border-white/10
          dark:bg-white/5
          dark:text-slate-200
          dark:hover:bg-white/10
        "
      >
        <RefreshCw
          size={16}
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
// HERO LOADING PLACEHOLDER
// =========================================================

function TreeHeroLoading() {
  return (
    <div
      role="status"
      aria-label="Yangi yil archasi yuklanmoqda"
      className="
        relative grid min-h-[480px]
        overflow-hidden
        rounded-[30px]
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
          justify-center gap-5
          px-7 py-12
          sm:px-12
        "
      >
        <div
          className="
            h-7 w-44 rounded-full
            bg-amber-300/15
          "
        />

        <div
          className="
            h-12 w-3/4
            rounded-xl bg-white/10
          "
        />

        <div
          className="
            h-12 w-2/3
            rounded-xl bg-amber-300/10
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
            h-4 w-4/5
            rounded bg-white/10
          "
        />
      </div>

      <div
        className="
          flex min-h-[330px]
          items-center justify-center
          border-t border-white/10
          lg:border-l lg:border-t-0
        "
      >
        <div
          className="
            flex h-32 w-32
            items-center justify-center
            rounded-full
            bg-emerald-400/10
            text-emerald-200
          "
        >
          <TreePine
            size={70}
            strokeWidth={1.2}
            aria-hidden="true"
          />
        </div>
      </div>

      <span className="sr-only">
        Community Tree ma’lumotlari yuklanmoqda.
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
  // ROUTE PARAMS
  // =====================================================

  const params = useParams();

  const slug =
    eventSlug ||
    params.eventSlug ||
    params.slug ||
    DEFAULT_EVENT_SLUG;

  // =====================================================
  // AUTH STATE
  // =====================================================

  const isLoggedIn = useSelector(
    (state) =>
      Boolean(state.auth?.isLoggedIn)
  );

  const user = useSelector(
    (state) =>
      state.auth?.user ?? null
  );

  // Reset user-specific state when identity changes.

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
  // LOCAL UI STATE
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
  ] = useState("");

  // =====================================================
  // PERMISSIONS
  // =====================================================

  const canCreate =
    Boolean(permissions?.can_create);

  const canEdit =
    Boolean(permissions?.can_edit);

  // =====================================================
  // RESET UI
  // =====================================================

  useEffect(() => {
    setFormOpen(false);
    setFormError("");
    setSelectedOrnament(null);
    setNotice("");
  }, [
    slug,
    authKey,
  ]);

  // =====================================================
  // OPEN FORM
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
    setNotice("");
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

      // If the selected public ornament belongs to
      // the authenticated user, prefer the owner's
      // own payload, which can include private wishes.

      const sameOwnerOrnament =
        mine?.id != null &&
        String(mine.id) ===
          String(ornament.id);

      setSelectedOrnament(
        sameOwnerOrnament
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
  // SAVE ORNAMENT
  // =====================================================

  const submitOrnament = useCallback(
    async (payload) => {
      setFormError("");

      try {
        const result =
          await saveOrnament(payload);

        if (!result?.ok) {
          const message = result?.ignored
            ? (
                "So‘rov hali qayta ishlanmoqda. " +
                "Birozdan so‘ng qayta urinib ko‘ring."
              )
            : (
                result?.message ||
                "Bezakni saqlab bo‘lmadi."
              );

          setFormError(message);

          throw new Error(message);
        }

        setSelectedOrnament(null);

        setNotice(
          result.editing
            ? (
                "Bezak yangilandi! Tilagingiz " +
                "qayta moderatsiyaga yuborildi."
              )
            : (
                "Bezak archaga osildi! " +
                "Tasdiqlangach hamjamiyatga ko‘rinadi."
              )
        );

        // Return success to OrnamentFormModal.
        // The modal closes only after success.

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
  // REFRESH
  // =====================================================

  const handleRefresh = useCallback(() => {
    refresh();
  }, [refresh]);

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
        relative isolate
        min-h-screen
        overflow-hidden
        bg-[#f3f8f7]
        pb-20 pt-6
        text-slate-900
        dark:bg-[#050c15]
        dark:text-white
        sm:pt-9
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
            mb-6 flex flex-wrap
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
            SUCCESS NOTICE
        ===================================== */}

        <CommunityTreeNotice
          message={notice}
          onDismiss={() =>
            setNotice("")
          }
        />

        {/* =====================================
            STATISTICS
        ===================================== */}

        {(hasTree || isInitialLoading) && (
          <CommunityTreeStatistics
            stats={stats}
          />
        )}

        {/* =====================================
            HOW IT WORKS
        ===================================== */}

        <CommunityTreeHowItWorks />

        {/* =====================================
            PUBLIC WISHES COLLECTION
        ===================================== */}

        {(hasTree || isInitialLoading) && (
          <section
            id="community-wishes"
            aria-labelledby="community-wishes-title"
            aria-busy={loading}
            className="
              scroll-mt-24
              pt-14 sm:pt-20
            "
          >
            {/* SECTION HEADER */}

            <WishCollectionHeader
              totalCount={totalCount}
              loading={loading}
              onRefresh={handleRefresh}
            />

            {/* WISHES CONTENT */}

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
                    : (
                        "grid items-start gap-5 " +
                        "md:grid-cols-2 xl:grid-cols-3 " +
                        "2xl:gap-6"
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
                  tree?.status ||
                  "disabled"
                }
                onOpenForm={openForm}
              />
            )}

            {/* PAGINATION */}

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
            <span
              className="
                h-px w-12 bg-current
              "
            />

            <Star
              size={17}
              fill="currentColor"
              aria-hidden="true"
            />

            <span
              className="
                h-px w-12 bg-current
              "
            />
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
            FSociety Community Tree 2027
          </p>

          <a
            href="#community-wishes"
            className="
              mt-3 inline-flex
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
          CREATE / EDIT ORNAMENT MODAL
          SINGLE SOURCE OF TRUTH
      ===================================== */}

      <OrnamentFormModal
        key={`${slug}-${mine?.id ?? "new"}`}
        isOpen={formOpen}
        showTrigger={false}
        onOpenChange={(next) => {
          if (next) {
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


import React, {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  Megaphone,
  RefreshCw,
} from "lucide-react";

// =========================================================
// FSOCIETY — SERVICES
// =========================================================

import UserService from "../services/user";

// =========================================================
// REDUX — USERS
// =========================================================

import {
  getBirthdayUsersFailure,
  getBirthdayUsersStart,
  getBirthdayUsersSuccess,
} from "../features/users";

// =========================================================
// REDUX — PROMOTIONS
// =========================================================

import {
  selectPromotionState,
} from "../features/promotions";

// =========================================================
// SIDEBAR COMPONENTS
// =========================================================

import WelcomeCard from "./home/sidebar/WelcomeCard";

import BirthdayUsersCard from "./home/sidebar/BirthdayUsersCard";

import BirthdayUsersSkeleton from "./home/sidebar/BirthdayUsersSkeleton";

import CommunityTreeSidebarCard from "./home/sidebar/CommunityTreeSidebarCard";

import HomePromotionSpotlight from "./promotions/HomePromotionSpotlight";

import PromotionSpotlightSkeleton from "./promotions/spotlight/PromotionSpotlightSkeleton";

// =========================================================
// FSOCIETY — HOME SIDEBAR
// =========================================================
//
// Architecture:
//
// HomeSidebar
// ├── WelcomeCard (desktop when requested)
// ├── Promotion
// │   ├── HomePromotionSpotlight (original API + carousel)
// │   ├── PromotionSpotlightSkeleton (separate component)
// │   └── PromotionEmptyCard (empty / error / retry)
// ├── Birthday
// │   ├── BirthdayUsersSkeleton (separate component)
// │   └── BirthdayUsersCard
// └── CommunityTreeSidebarCard
//
// Preserves original Redux actions and API contracts.
//
// =========================================================

const BIRTHDAY_REQUEST_TIMEOUT_MS = 12000;

const PROMOTION_REQUEST_TIMEOUT_MS = 15000;

// =========================================================
// PROMOTION EMPTY / ERROR CARD
// =========================================================

const PromotionEmptyCard = memo(
  function PromotionEmptyCard({
    error = null,
    onRetry,
  }) {
    const hasError = Boolean(error);

    return (
      <section
        aria-label="Loyihalar reklamasi"
        className="
          min-h-[190px]
          overflow-hidden
          rounded-3xl

          border border-[#dce5f0]
          bg-[#f9fbff]

          shadow-[0_12px_35px_rgba(30,41,59,0.06)]

          dark:border-white/10
          dark:bg-[#0d1117]
          dark:shadow-black/20
        "
      >
        {/* =====================================
            HEADER
        ===================================== */}

        <div
          className="
            flex items-center
            justify-between gap-3

            border-b border-[#e1e8f2]

            px-4 py-3.5

            dark:border-white/10
          "
        >
          <div className="min-w-0">
            <p
              className="
                font-mono
                text-[10px]
                font-black uppercase
                tracking-[.2em]

                text-slate-500
              "
            >
              Community
            </p>

            <h3
              className="
                mt-1 text-base
                font-black

                text-slate-900
                dark:text-white
              "
            >
              Loyiha reklamasi
            </h3>
          </div>

          <span
            className="
              grid h-10 w-10
              shrink-0 place-items-center

              rounded-xl border
              border-cyan-400/25

              bg-cyan-400/10
              text-cyan-700

              dark:text-cyan-300
            "
          >
            <Megaphone
              size={19}
              aria-hidden="true"
            />
          </span>
        </div>

        {/* =====================================
            EMPTY / ERROR
        ===================================== */}

        <div className="px-4 pb-3 pt-3">
          <div
            className="
              rounded-2xl border
              border-dashed
              border-[#dce5f0]

              bg-[#f8faff]

              px-3 py-3
              text-center

              dark:border-white/10
              dark:bg-white/[0.025]
            "
          >
            <p
              className="
                text-sm font-black
                text-slate-900
                dark:text-white
              "
            >
              {hasError
                ? "Reklamani yuklab bo‘lmadi"
                : "Hozir faol reklama yo‘q"}
            </p>

            <p
              className="
                mx-auto mt-1
                max-w-[235px]

                text-xs leading-5

                text-slate-500
                dark:text-gray-500
              "
            >
              {hasError
                ? "Server bilan ulanishni tekshirib, qayta urinib ko‘ring."
                : "Faol targ‘ibot loyihalari bo‘lsa, shu yerda ko‘rinadi."}
            </p>

            {/* RETRY */}

            {hasError &&
              typeof onRetry === "function" && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="
                    mt-2 inline-flex
                    min-h-8 items-center
                    justify-center gap-1.5

                    rounded-lg border
                    border-cyan-400/20

                    bg-cyan-400/10

                    px-3 py-1.5

                    text-xs font-bold
                    text-cyan-700

                    transition-colors

                    hover:bg-cyan-400/20

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-cyan-400

                    dark:text-cyan-300
                  "
                >
                  <RefreshCw
                    size={13}
                    aria-hidden="true"
                  />

                  Qayta urinish
                </button>
              )}
          </div>
        </div>
      </section>
    );
  }
);

// =========================================================
// MAIN HOME SIDEBAR
// =========================================================

function HomeSidebar({
  isLoggedIn = false,
  user = null,
  welcomeDesktopOnly = false,
  className = "",
}) {
  // =====================================================
  // REDUX
  // =====================================================

  const dispatch = useDispatch();

  // =====================================================
  // BIRTHDAY REDUX STATE
  // =====================================================

  const birthdayUsersLoading = useSelector(
    (state) =>
      Boolean(state.user?.birthdayUsersLoading)
  );

  const birthdayUsersLoaded = useSelector(
    (state) =>
      Boolean(state.user?.birthdayUsersLoaded)
  );

  const birthdayUsers = useSelector(
    (state) =>
      state.user?.birthdayUsers ?? []
  );

  const birthdayUsersError = useSelector(
    (state) =>
      state.user?.birthdayUsersError ?? null
  );

  const birthdayUsersCount = useSelector(
    (state) =>
      state.user?.birthdayUsersCount ?? 0
  );

  // =====================================================
  // PROMOTION REDUX STATE
  // =====================================================

  const promotionState = useSelector(
    selectPromotionState
  );

  const sidebarProjects =
    promotionState?.sidebarProjects;

  const sidebarLoading =
    Boolean(promotionState?.sidebarLoading);

  const sidebarError =
    promotionState?.sidebarError || null;

  // =====================================================
  // LOCAL STATE — PROMOTION
  // =====================================================

  const [
    promotionRetryKey,
    setPromotionRetryKey,
  ] = useState(0);

  const [
    promotionSettled,
    setPromotionSettled,
  ] = useState(false);

  const [
    promotionTimedOut,
    setPromotionTimedOut,
  ] = useState(false);

  const [
    promotionRetryPending,
    setPromotionRetryPending,
  ] = useState(false);

  // =====================================================
  // REFS
  // =====================================================

  const mountedRef = useRef(false);

  const requestNumberRef = useRef(0);

  const birthdayControllerRef = useRef(null);

  const promotionLoadingObservedRef =
    useRef(false);

  // =====================================================
  // SAFE PROMOTION DATA
  // =====================================================

  const safeProjects =
    Array.isArray(sidebarProjects)
      ? sidebarProjects.filter(
          (project) =>
            project &&
            typeof project === "object" &&
            !Array.isArray(project)
        )
      : [];

  const hasPromotions =
    safeProjects.length > 0;

  // =====================================================
  // SAFE BIRTHDAY DATA
  // =====================================================

  const safeBirthdayUsers =
    Array.isArray(birthdayUsers)
      ? birthdayUsers.filter(
          (person) =>
            person &&
            typeof person === "object" &&
            !Array.isArray(person)
        )
      : [];

  const hasBirthdayUsers =
    safeBirthdayUsers.length > 0;

  // =====================================================
  // BIRTHDAY REQUEST
  // =====================================================
  //
  // - Preserves users during refresh
  // - Cancels earlier requests
  // - Prevents stale responses
  // - Supports request timeout
  //
  // =====================================================

  const fetchBirthdayUsers = useCallback(
    async () => {
      const requestNumber =
        ++requestNumberRef.current;

      // Cancel previous request.

      birthdayControllerRef.current?.abort();

      const controller = new AbortController();

      birthdayControllerRef.current =
        controller;

      let timedOut = false;

      const timeoutId = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, BIRTHDAY_REQUEST_TIMEOUT_MS);

      dispatch(
        getBirthdayUsersStart()
      );

      try {
        const response =
          await UserService.getMonthlyBirthdayUsers({
            limit: 5,
            excludeMe: true,
            upcomingOnly: false,
            signal: controller.signal,
          });

        // Ignore outdated responses.

        if (
          !mountedRef.current ||
          requestNumber !==
            requestNumberRef.current ||
          controller.signal.aborted
        ) {
          return;
        }

        const payload = Array.isArray(response)
          ? {
              results: response,
              count: response.length,
              limit: response.length,
            }
          : response;

        dispatch(
          getBirthdayUsersSuccess(payload)
        );
      } catch (error) {
        if (
          !mountedRef.current ||
          requestNumber !==
            requestNumberRef.current
        ) {
          return;
        }

        // Normal cancellation is not an error.

        if (
          controller.signal.aborted &&
          !timedOut
        ) {
          return;
        }

        const errorMessage = timedOut
          ? "Tug‘ilgan kunlar serveri javob bermadi. Qayta urinib ko‘ring."
          : error?.message ||
            "Tug‘ilgan kunlarni yuklashda xatolik yuz berdi.";

        dispatch(
          getBirthdayUsersFailure(
            errorMessage
          )
        );
      } finally {
        window.clearTimeout(timeoutId);

        if (
          birthdayControllerRef.current ===
          controller
        ) {
          birthdayControllerRef.current = null;
        }
      }
    },
    [dispatch]
  );

  // =====================================================
  // INITIAL BIRTHDAY LOAD + CLEANUP
  // =====================================================

  useEffect(() => {
    mountedRef.current = true;

    void fetchBirthdayUsers();

    return () => {
      mountedRef.current = false;

      requestNumberRef.current += 1;

      birthdayControllerRef.current?.abort();

      birthdayControllerRef.current = null;
    };
  }, [fetchBirthdayUsers]);

  // =====================================================
  // PROMOTION REQUEST LIFECYCLE
  // =====================================================
  //
  // HomePromotionSpotlight owns:
  // - Promotion API fetching
  // - Redux actions
  // - Carousel navigation
  // - Auto rotation
  //
  // Initial sidebarLoading=false must not be treated
  // as an already finished request.
  //
  // =====================================================

  useEffect(() => {
    // ===============================================
    // REQUEST STARTED
    // ===============================================

    if (sidebarLoading) {
      promotionLoadingObservedRef.current = true;

      setPromotionRetryPending(false);
      setPromotionTimedOut(false);
      setPromotionSettled(false);

      return;
    }

    // ===============================================
    // RETRY NOT STARTED YET
    // ===============================================

    if (
      promotionRetryPending &&
      !hasPromotions
    ) {
      return;
    }

    // ===============================================
    // REQUEST FINISHED
    // ===============================================

    const requestFinished =
      hasPromotions ||
      Boolean(sidebarError) ||
      promotionLoadingObservedRef.current ||
      promotionState?.sidebarLoaded === true ||
      promotionState?.sidebarFetched === true;

    if (requestFinished) {
      setPromotionSettled(true);
      setPromotionTimedOut(false);
      setPromotionRetryPending(false);
    }
  }, [
    sidebarLoading,
    hasPromotions,
    sidebarError,
    promotionRetryPending,
    promotionState?.sidebarLoaded,
    promotionState?.sidebarFetched,
  ]);

  // =====================================================
  // PROMOTION TIMEOUT
  // =====================================================
  //
  // Prevent infinite loading if request never starts
  // or never returns.
  //
  // The underlying API request still belongs to
  // HomePromotionSpotlight.
  //
  // =====================================================

  useEffect(() => {
    if (
      hasPromotions ||
      promotionSettled ||
      promotionTimedOut
    ) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      setPromotionTimedOut(true);
      setPromotionRetryPending(false);
    }, PROMOTION_REQUEST_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [
    hasPromotions,
    promotionSettled,
    promotionTimedOut,
    promotionRetryKey,
  ]);

  // =====================================================
  // RETRY PROMOTION
  // =====================================================

  const retryPromotions = useCallback(() => {
    promotionLoadingObservedRef.current = false;

    setPromotionSettled(false);
    setPromotionTimedOut(false);
    setPromotionRetryPending(true);

    // Remount Spotlight, triggering its API request.

    setPromotionRetryKey(
      (previous) => previous + 1
    );
  }, []);

  // =====================================================
  // DISPLAY STATES
  // =====================================================

  const promotionIsLoading =
    !hasPromotions &&
    !promotionTimedOut &&
    (
      sidebarLoading ||
      promotionRetryPending ||
      !promotionSettled
    );

  const promotionDisplayError =
    promotionTimedOut
      ? "Reklama serveri javob bermadi. Qayta urinib ko‘ring."
      : sidebarError;

  const showBirthdaySkeleton =
    !hasBirthdayUsers &&
    (
      !birthdayUsersLoaded ||
      birthdayUsersLoading
    );

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <aside
      aria-label="Bosh sahifa yon paneli"
      className={`
        w-full min-w-0

        lg:sticky
        lg:top-24
        lg:h-fit

        ${className}
      `}
    >
      {/* =====================================
          WELCOME CARD
      ===================================== */}

      <div
        className={
          welcomeDesktopOnly
            ? "hidden lg:block"
            : ""
        }
      >
        <WelcomeCard
          isLoggedIn={isLoggedIn}
          user={user}
        />
      </div>

      {/* =====================================
          SIDEBAR CONTENT
      ===================================== */}

      <div
        className={`
          space-y-3 sm:space-y-4

          ${
            welcomeDesktopOnly
              ? "lg:mt-4"
              : "mt-4"
          }
        `}
      >
        {/* =====================================
            PROMOTION
        ===================================== */}

        <div className="min-w-0">
          {/* Keep original Spotlight mounted.
              It owns promotion fetching and
              carousel state. */}

          <div
            className={
              hasPromotions ? "" : "hidden"
            }
          >
            <HomePromotionSpotlight
              key={promotionRetryKey}
            />
          </div>

          {/* ===================================
              LOADING / EMPTY / ERROR
          =================================== */}

          {!hasPromotions && (
            promotionIsLoading ? (
              <PromotionSpotlightSkeleton
                showNavigation
              />
            ) : (
              <PromotionEmptyCard
                error={promotionDisplayError}
                onRetry={retryPromotions}
              />
            )
          )}
        </div>

        {/* =====================================
            BIRTHDAY USERS
        ===================================== */}

        <div className="min-w-0">
          {showBirthdaySkeleton ? (
            <BirthdayUsersSkeleton rows={2} />
          ) : (
            <BirthdayUsersCard
              users={safeBirthdayUsers}
              count={birthdayUsersCount}
              loading={false}
              error={
                hasBirthdayUsers
                  ? null
                  : birthdayUsersError
              }
              onRetry={fetchBirthdayUsers}
            />
          )}
        </div>

        {/* =====================================
            COMMUNITY TREE 2027
        ===================================== */}

        <CommunityTreeSidebarCard />
      </div>
    </aside>
  );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(HomeSidebar);

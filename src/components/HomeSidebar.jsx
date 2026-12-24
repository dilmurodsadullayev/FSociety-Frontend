// src/components/HomeSidebar.jsx

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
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

import SnowCap from "../features/newYear/components/SnowCap";

import BirthdayUsersCard from "./home/sidebar/BirthdayUsersCard";

import BirthdayUsersSkeleton from "./home/sidebar/BirthdayUsersSkeleton";

import CommunityTreeSidebarCard from "./home/sidebar/CommunityTreeSidebarCard";

import HomePromotionSpotlight from "./promotions/HomePromotionSpotlight";

import PromotionSpotlightSkeleton from "./promotions/spotlight/PromotionSpotlightSkeleton";

// =========================================================
// FSOCIETY — HOME SIDEBAR
// =========================================================
//
// Features:
//
// - Independent sidebar components
// - Independent loading skeletons
// - Redux loading and loaded states
// - Promotion carousel preservation
// - Promotion empty and error states
// - Promotion retry support
// - Birthday request cancellation
// - Birthday request timeout
// - Promotion request timeout
// - Stale response protection
// - Include current user's birthday
// - Preserve backend birthday ordering
// - Refresh birthdays on authentication changes
// - Preserve existing data during refresh
// - Desktop-only welcome card
// - Custom className support
// - Community Tree 2027
// - Responsive layout
// - Dark / Light mode
// - Accessibility support
//
// =========================================================

// =========================================================
// CONFIGURATION
// =========================================================

const BIRTHDAY_REQUEST_TIMEOUT_MS = 12000;

const PROMOTION_REQUEST_TIMEOUT_MS = 15000;

const BIRTHDAY_USERS_LIMIT = 5;

const BIRTHDAY_SKELETON_ROWS = 2;

// =========================================================
// DEFAULT VALUES
// =========================================================

const EMPTY_ARRAY = [];

const BIRTHDAY_TIMEOUT_MESSAGE =
  "Tug‘ilgan kunlar serveri javob bermadi. Qayta urinib ko‘ring.";

const BIRTHDAY_ERROR_MESSAGE =
  "Tug‘ilgan kunlarni yuklashda xatolik yuz berdi.";

const PROMOTION_TIMEOUT_MESSAGE =
  "Reklama serveri javob bermadi. Qayta urinib ko‘ring.";

// =========================================================
// HELPERS — SAFE OBJECT ARRAY
// =========================================================

function getSafeObjectArray(value) {
  if (!Array.isArray(value)) {
    return EMPTY_ARRAY;
  }

  return value.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      !Array.isArray(item)
  );
}

// =========================================================
// HELPERS — NORMALIZE ERROR
// =========================================================

function normalizeError(
  error,
  fallback = "Xatolik yuz berdi."
) {
  if (
    typeof error === "string" &&
    error.trim()
  ) {
    return error.trim();
  }

  const detail =
    error?.response?.data?.detail;

  if (
    typeof detail === "string" &&
    detail.trim()
  ) {
    return detail.trim();
  }

  const responseMessage =
    error?.response?.data?.message;

  if (
    typeof responseMessage === "string" &&
    responseMessage.trim()
  ) {
    return responseMessage.trim();
  }

  const message = error?.message;

  if (
    typeof message === "string" &&
    message.trim()
  ) {
    return message.trim();
  }

  return fallback;
}

// =========================================================
// PROMOTION EMPTY / ERROR CARD
// =========================================================

const PromotionEmptyCard = memo(
  function PromotionEmptyCard({
    error = null,
    loading = false,
    onRetry,
  }) {
    const hasError = Boolean(error);

    return (
      <section
        aria-label="Loyihalar reklamasi"
        aria-busy={loading}
        className="
          w-full min-w-0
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
                dark:text-slate-500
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

          {/* ===================================
              PROMOTION ICON
          =================================== */}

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
            EMPTY / ERROR CONTENT
        ===================================== */}

        <div className="px-4 pb-3 pt-3">
          <div
            role={hasError ? "alert" : "status"}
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
            {/* TITLE */}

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

            {/* DESCRIPTION */}

            <p
              className="
                mx-auto mt-1
                max-w-[235px]

                break-words

                text-xs leading-5

                text-slate-500
                dark:text-gray-500
              "
            >
              {hasError
                ? normalizeError(
                    error,
                    "Server bilan ulanishni tekshirib, qayta urinib ko‘ring."
                  )
                : "Faol targ‘ibot loyihalari bo‘lsa, shu yerda ko‘rinadi."}
            </p>

            {/* RETRY BUTTON */}

            {hasError &&
              typeof onRetry === "function" && (
                <button
                  type="button"
                  onClick={onRetry}
                  disabled={loading}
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

                    disabled:cursor-not-allowed
                    disabled:opacity-50

                    dark:text-cyan-300
                  "
                >
                  <RefreshCw
                    size={13}
                    aria-hidden="true"
                    className={
                      loading
                        ? "motion-safe:animate-spin"
                        : ""
                    }
                  />

                  {loading
                    ? "Yuklanmoqda..."
                    : "Qayta urinish"}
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
  // REDUX DISPATCH
  // =====================================================

  const dispatch = useDispatch();

  // =====================================================
  // CURRENT USER IDENTITY
  // =====================================================
  //
  // Refresh birthday data when:
  //
  // - User logs in
  // - User logs out
  // - User switches accounts
  //
  // Do not depend on the entire user object.
  //
  // =====================================================

  const currentUserIdentity = isLoggedIn
    ? user?.id ??
      user?.username ??
      null
    : null;

  // =====================================================
  // BIRTHDAY REDUX STATE
  // =====================================================

  const birthdayUsersLoading = useSelector(
    (state) =>
      Boolean(
        state.user?.birthdayUsersLoading
      )
  );

  const birthdayUsersLoaded = useSelector(
    (state) =>
      Boolean(
        state.user?.birthdayUsersLoaded
      )
  );

  const birthdayUsers = useSelector(
    (state) =>
      state.user?.birthdayUsers ??
      EMPTY_ARRAY
  );

  const birthdayUsersError = useSelector(
    (state) =>
      state.user?.birthdayUsersError ??
      null
  );

  const birthdayUsersCount = useSelector(
    (state) =>
      state.user?.birthdayUsersCount ??
      0
  );

  // =====================================================
  // PROMOTION REDUX STATE
  // =====================================================

  const promotionState = useSelector(
    selectPromotionState
  );

  const sidebarProjects =
    promotionState?.sidebarProjects ??
    EMPTY_ARRAY;

  const sidebarLoading = Boolean(
    promotionState?.sidebarLoading
  );

  const sidebarLoaded =
    promotionState?.sidebarLoaded === true ||
    promotionState?.sidebarFetched === true;

  const sidebarError =
    promotionState?.sidebarError ??
    null;

  // =====================================================
  // LOCAL STATE — BIRTHDAY
  // =====================================================

  const [
    birthdayResponseReceived,
    setBirthdayResponseReceived,
  ] = useState(false);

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
  ] = useState(
    () =>
      sidebarLoaded ||
      Boolean(sidebarError)
  );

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

  const promotionRetryBaselineRef =
    useRef(null);

  // =====================================================
  // SAFE PROMOTION DATA
  // =====================================================

  const safeProjects = useMemo(
    () =>
      getSafeObjectArray(
        sidebarProjects
      ),
    [sidebarProjects]
  );

  const hasPromotions =
    safeProjects.length > 0;

  // =====================================================
  // SAFE BIRTHDAY DATA
  // =====================================================
  //
  // Preserve all backend fields:
  //
  // - is_me
  // - is_birthday_today
  // - is_upcoming
  // - is_past
  // - days_left
  // - birthday_label
  //
  // Do not exclude the current user.
  //
  // Do not change backend ordering.
  //
  // =====================================================

  const safeBirthdayUsers = useMemo(
    () =>
      getSafeObjectArray(
        birthdayUsers
      ),
    [birthdayUsers]
  );

  const hasBirthdayUsers =
    safeBirthdayUsers.length > 0;

  // =====================================================
  // SAFE BIRTHDAY COUNT
  // =====================================================

  const safeBirthdayUsersCount = useMemo(
    () => {
      const count = Number(
        birthdayUsersCount
      );

      return Number.isFinite(count)
        ? Math.max(
            0,
            count,
            safeBirthdayUsers.length
          )
        : safeBirthdayUsers.length;
    },
    [
      birthdayUsersCount,
      safeBirthdayUsers.length,
    ]
  );

  // =====================================================
  // FETCH BIRTHDAY USERS
  // =====================================================
  //
  // Features:
  //
  // - Includes authenticated user's birthday
  // - Current month only
  // - Preserves backend ordering
  // - Cancels previous requests
  // - Prevents stale responses
  // - Supports AbortController
  // - Supports request timeout
  //
  // =====================================================

  const fetchBirthdayUsers = useCallback(
    async () => {
      // ===============================================
      // MOUNT PROTECTION
      // ===============================================

      if (!mountedRef.current) {
        return;
      }

      // ===============================================
      // REQUEST IDENTIFIER
      // ===============================================

      const requestNumber =
        ++requestNumberRef.current;

      // ===============================================
      // CANCEL PREVIOUS REQUEST
      // ===============================================

      birthdayControllerRef.current?.abort();

      // ===============================================
      // CREATE ABORT CONTROLLER
      // ===============================================

      const controller =
        new AbortController();

      birthdayControllerRef.current =
        controller;

      let timedOut = false;

      let timeoutId;

      let abortHandler;

      // ===============================================
      // REQUEST VALIDATION
      // ===============================================

      const isCurrentRequest = () =>
        mountedRef.current &&
        requestNumber ===
          requestNumberRef.current;

      // ===============================================
      // START LOADING
      // ===============================================

      setBirthdayResponseReceived(false);

      dispatch(
        getBirthdayUsersStart()
      );

      // ===============================================
      // ABORT / TIMEOUT PROTECTION
      // ===============================================

      const cancellationPromise =
        new Promise((_, reject) => {
          abortHandler = () => {
            if (timedOut) {
              reject(
                new Error(
                  BIRTHDAY_TIMEOUT_MESSAGE
                )
              );

              return;
            }

            const abortError = new Error(
              "Birthday request cancelled."
            );

            abortError.name =
              "AbortError";

            reject(abortError);
          };

          controller.signal.addEventListener(
            "abort",

            abortHandler,

            {
              once: true,
            }
          );

          timeoutId = window.setTimeout(
            () => {
              timedOut = true;

              controller.abort();
            },

            BIRTHDAY_REQUEST_TIMEOUT_MS
          );
        });

      try {
        // =============================================
        // GET MONTHLY BIRTHDAY USERS
        // =============================================
        //
        // excludeMe: false
        //
        // Include the authenticated user.
        //
        // Backend automatically prioritizes their
        // birthday before applying limit.
        //
        // =============================================

        const response = await Promise.race([
          UserService.getMonthlyBirthdayUsers({
            limit: BIRTHDAY_USERS_LIMIT,

            excludeMe: false,

            upcomingOnly: false,

            signal: controller.signal,
          }),

          cancellationPromise,
        ]);

        // =============================================
        // IGNORE OUTDATED RESPONSES
        // =============================================

        if (
          !isCurrentRequest() ||
          controller.signal.aborted
        ) {
          return;
        }

        // =============================================
        // NORMALIZE RESPONSE
        // =============================================

        let payload;

        if (Array.isArray(response)) {
          payload = {
            results: response,

            count: response.length,

            limit: response.length,
          };
        } else if (
          response &&
          typeof response === "object" &&
          Array.isArray(response.results)
        ) {
          payload = response;
        } else {
          throw new Error(
            "Tug‘ilgan kunlar serveridan noto‘g‘ri javob olindi."
          );
        }

        // =============================================
        // REDUX SUCCESS
        // =============================================

        dispatch(
          getBirthdayUsersSuccess(
            payload
          )
        );

        setBirthdayResponseReceived(true);
      } catch (error) {
        // =============================================
        // IGNORE STALE ERRORS
        // =============================================

        if (!isCurrentRequest()) {
          return;
        }

        // =============================================
        // NORMAL CANCELLATION
        // =============================================

        if (
          controller.signal.aborted &&
          !timedOut
        ) {
          return;
        }

        // =============================================
        // NORMALIZE ERROR
        // =============================================

        const errorMessage = timedOut
          ? BIRTHDAY_TIMEOUT_MESSAGE
          : normalizeError(
              error,
              BIRTHDAY_ERROR_MESSAGE
            );

        // =============================================
        // REDUX FAILURE
        // =============================================

        dispatch(
          getBirthdayUsersFailure(
            errorMessage
          )
        );

        setBirthdayResponseReceived(true);
      } finally {
        // =============================================
        // CLEAR TIMEOUT
        // =============================================

        if (timeoutId !== undefined) {
          window.clearTimeout(
            timeoutId
          );
        }

        // =============================================
        // REMOVE ABORT LISTENER
        // =============================================

        if (abortHandler) {
          controller.signal.removeEventListener(
            "abort",
            abortHandler
          );
        }

        // =============================================
        // RELEASE ACTIVE CONTROLLER
        // =============================================

        if (
          birthdayControllerRef.current ===
          controller
        ) {
          birthdayControllerRef.current =
            null;
        }
      }
    },

    [dispatch]
  );

  // =====================================================
  // INITIAL BIRTHDAY LOAD + CLEANUP
  // =====================================================
  //
  // Reload birthdays after authentication changes.
  //
  // Previous requests are cancelled before loading
  // the new personalized birthday response.
  //
  // =====================================================

  useEffect(() => {
    mountedRef.current = true;

    void fetchBirthdayUsers();

    return () => {
      mountedRef.current = false;

      // ===============================================
      // INVALIDATE PREVIOUS RESPONSES
      // ===============================================

      requestNumberRef.current += 1;

      // ===============================================
      // CANCEL ACTIVE REQUEST
      // ===============================================

      birthdayControllerRef.current?.abort();

      birthdayControllerRef.current = null;
    };
  }, [
    fetchBirthdayUsers,
    isLoggedIn,
    currentUserIdentity,
  ]);

  // =====================================================
  // PROMOTION REQUEST LIFECYCLE
  // =====================================================
  //
  // HomePromotionSpotlight owns:
  //
  // - API fetching
  // - Redux actions
  // - Carousel state
  // - Carousel navigation
  // - Automatic rotation
  //
  // HomeSidebar owns:
  //
  // - Skeleton visibility
  // - Empty state
  // - Error state
  // - Loading timeout
  // - Retry remount
  //
  // =====================================================

  useEffect(() => {
    // ===============================================
    // REQUEST STARTED
    // ===============================================

    if (sidebarLoading) {
      promotionLoadingObservedRef.current =
        true;

      setPromotionRetryPending(false);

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
      const baseline =
        promotionRetryBaselineRef.current;

      const responseChanged =
        baseline &&
        (
          baseline.sidebarLoaded !==
            sidebarLoaded ||

          baseline.sidebarError !==
            sidebarError ||

          baseline.sidebarProjects !==
            sidebarProjects
        );

      if (
        !promotionLoadingObservedRef.current &&
        !responseChanged
      ) {
        return;
      }
    }

    // ===============================================
    // REQUEST FINISHED
    // ===============================================

    const requestFinished =
      hasPromotions ||

      Boolean(sidebarError) ||

      sidebarLoaded ||

      promotionLoadingObservedRef.current;

    if (requestFinished) {
      promotionLoadingObservedRef.current =
        false;

      promotionRetryBaselineRef.current =
        null;

      setPromotionSettled(true);

      setPromotionTimedOut(false);

      setPromotionRetryPending(false);
    }
  }, [
    sidebarLoading,
    sidebarLoaded,
    sidebarError,
    sidebarProjects,
    hasPromotions,
    promotionRetryPending,
  ]);

  // =====================================================
  // PROMOTION DISPLAY STATE
  // =====================================================

  const promotionHasFinished =
    !sidebarLoading &&
    !promotionRetryPending &&
    (
      promotionSettled ||
      sidebarLoaded ||
      Boolean(sidebarError)
    );

  // =====================================================
  // PROMOTION LOADING STATE
  // =====================================================

  const promotionIsLoading =
    !hasPromotions &&
    !promotionTimedOut &&
    (
      sidebarLoading ||

      promotionRetryPending ||

      !promotionHasFinished
    );

  // =====================================================
  // PROMOTION TIMEOUT
  // =====================================================

  useEffect(() => {
    if (
      hasPromotions ||
      promotionTimedOut ||
      !promotionIsLoading
    ) {
      return undefined;
    }

    const timerId = window.setTimeout(
      () => {
        setPromotionTimedOut(true);
      },

      PROMOTION_REQUEST_TIMEOUT_MS
    );

    return () => {
      window.clearTimeout(
        timerId
      );
    };
  }, [
    hasPromotions,
    promotionIsLoading,
    promotionTimedOut,
    promotionRetryKey,
  ]);

  // =====================================================
  // RETRY PROMOTIONS
  // =====================================================

  const retryPromotions = useCallback(() => {
    // ===============================================
    // IGNORE DUPLICATE RETRIES
    // ===============================================

    if (
      !promotionTimedOut &&
      (
        sidebarLoading ||
        promotionRetryPending
      )
    ) {
      return;
    }

    // ===============================================
    // STORE PREVIOUS REQUEST STATE
    // ===============================================

    promotionRetryBaselineRef.current = {
      sidebarLoaded,

      sidebarError,

      sidebarProjects,
    };

    // ===============================================
    // RESET REQUEST LIFECYCLE
    // ===============================================

    promotionLoadingObservedRef.current =
      false;

    setPromotionSettled(false);

    setPromotionTimedOut(false);

    setPromotionRetryPending(true);

    // ===============================================
    // REMOUNT SPOTLIGHT
    // ===============================================

    setPromotionRetryKey(
      (previous) => previous + 1
    );
  }, [
    sidebarLoaded,
    sidebarError,
    sidebarProjects,
    sidebarLoading,
    promotionRetryPending,
    promotionTimedOut,
  ]);

  // =====================================================
  // PROMOTION ERROR STATE
  // =====================================================

  const promotionDisplayError =
    promotionTimedOut
      ? PROMOTION_TIMEOUT_MESSAGE
      : sidebarError;

  // =====================================================
  // BIRTHDAY INITIAL LOADING STATE
  // =====================================================
  //
  // Existing birthday users remain visible
  // during background refresh.
  //
  // Display skeleton when no data is available
  // and the request has not finished.
  //
  // =====================================================

  const showBirthdaySkeleton =
    !hasBirthdayUsers &&
    (
      birthdayUsersLoading ||

      (
        !birthdayUsersLoaded &&
        !birthdayResponseReceived &&
        !birthdayUsersError
      )
    );

  // =====================================================
  // BIRTHDAY DISPLAY ERROR
  // =====================================================

  const birthdayDisplayError =
    hasBirthdayUsers ||
    showBirthdaySkeleton
      ? null
      : birthdayUsersError;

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
            ? "relative hidden lg:block"
            : "relative w-full min-w-0"
        }
      >
        <SnowCap />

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
          w-full min-w-0

          space-y-3
          sm:space-y-4

          ${
            welcomeDesktopOnly
              ? "lg:mt-4"
              : "mt-4"
          }
        `}
      >
        {/* =====================================
            PROMOTION SECTION
        ===================================== */}

        <div
          className="w-full min-w-0"
          aria-busy={promotionIsLoading}
        >
          {/* ===================================
              ACTIVE PROMOTION SPOTLIGHT
          =================================== */}
          {/*
            Keep HomePromotionSpotlight mounted.

            It owns API fetching, Redux actions
            and carousel state.
          */}

          <div
            className={
              hasPromotions
                ? "w-full min-w-0"
                : "hidden"
            }
          >
            <HomePromotionSpotlight
              key={promotionRetryKey}
            />
          </div>

          {/* ===================================
              PROMOTION LOADING / EMPTY / ERROR
          =================================== */}

          {!hasPromotions && (
            promotionIsLoading ? (
              <PromotionSpotlightSkeleton
                showNavigation
              />
            ) : (
              <PromotionEmptyCard
                error={
                  promotionDisplayError
                }

                loading={
                  promotionIsLoading
                }

                onRetry={
                  retryPromotions
                }
              />
            )
          )}
        </div>

        {/* =====================================
            BIRTHDAY USERS SECTION
        ===================================== */}
        {/*
          Existing BirthdayUsersCard design is
          preserved.

          The current authenticated user is now
          included in the birthday results.

          No additional countdown, animation
          or separate birthday card.
        */}

        <div
          className="w-full min-w-0"
          aria-busy={showBirthdaySkeleton}
        >
          {showBirthdaySkeleton ? (
            <BirthdayUsersSkeleton
              rows={
                BIRTHDAY_SKELETON_ROWS
              }
            />
          ) : (
            <BirthdayUsersCard
              users={
                safeBirthdayUsers
              }

              count={
                safeBirthdayUsersCount
              }

              loading={false}

              error={
                birthdayDisplayError
              }

              onRetry={
                fetchBirthdayUsers
              }
            />
          )}
        </div>

        {/* =====================================
            COMMUNITY TREE 2027
        ===================================== */}
        {/*
          Standalone component:

          src/components/home/sidebar/
          CommunityTreeSidebarCard.jsx

          Existing image:

          public/images/community-tree/
          fsociety-community-tree-2027-sidebar.webp
        */}

        <CommunityTreeSidebarCard />
      </div>
    </aside>
  );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(HomeSidebar);
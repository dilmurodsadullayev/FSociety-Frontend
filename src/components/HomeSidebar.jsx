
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

import CommunityTreeSidebarCard from "./home/sidebar/CommunityTreeSidebarCard";

import HomePromotionSpotlight from "./promotions/HomePromotionSpotlight";

// =========================================================
// FSOCIETY — HOME SIDEBAR
// =========================================================
//
// Architecture:
//
// HomeSidebar
// ├── WelcomeCard
// ├── HomePromotionSpotlight
// │   ├── Active promotions
// │   └── Existing carousel
// ├── PromotionEmptyCard
// ├── BirthdayUsersCard
// │   ├── Birthday user list
// │   ├── Empty state
// │   └── Error / retry
// └── CommunityTreeSidebarCard
//     └── Realistic Christmas Tree 2027
//
// Features:
//
// - Original welcome card
// - Promotion API integration
// - Existing promotion carousel
// - Empty advertising card
// - No infinite advertisement skeleton
// - Monthly birthday users
// - Birthday loading / error / empty states
// - Request timeout protection
// - Ignore stale birthday responses
// - Independent Community Tree card
// - Correct Christmas tree image integration
// - Dark / Light mode
// - Responsive design
//
// =========================================================

const BIRTHDAY_REQUEST_TIMEOUT_MS = 12000;

// =========================================================
// EMPTY PROMOTION CARD
// =========================================================

const PromotionEmptyCard = memo(
  function PromotionEmptyCard({
    loading = false,
    error = null,
    onRetry,
  }) {
    const hasError = Boolean(error);

    return (
      <section
        aria-label="Loyihalar reklamasi"
        aria-busy={loading}
        className="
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

            border-b
            border-[#e1e8f2]

            px-4 py-3.5

            dark:border-white/10
          "
        >
          <div className="min-w-0">
            <p
              className="
                font-mono text-[10px]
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
            CONTENT
        ===================================== */}

        <div className="px-4 pb-3 pt-3">
          <div
            className="
              rounded-2xl

              border border-dashed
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
              {loading
                ? "Reklamalar tekshirilmoqda..."
                : hasError
                  ? "Reklamani yuklab bo‘lmadi"
                  : "Hozir faol reklama yo‘q"}
            </p>

            {/* DESCRIPTION */}

            <p
              className="
                mx-auto mt-1
                max-w-[235px]

                text-xs leading-5

                text-slate-500
                dark:text-gray-500
              "
            >
              {loading
                ? "Faol loyihalar tekshirilmoqda."
                : hasError
                  ? "Server bilan ulanishni tekshirib, qayta urinib ko‘ring."
                  : "Faol targ‘ibot loyihalari bo‘lsa, shu yerda ko‘rinadi."}
            </p>

            {/* ERROR RETRY */}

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
}) {
  // =====================================================
  // REDUX
  // =====================================================

  const dispatch = useDispatch();

  // =====================================================
  // BIRTHDAY REDUX STATE
  // =====================================================

  const {
    birthdayUsersLoading = false,
    birthdayUsers = [],
    birthdayUsersError = null,
    birthdayUsersCount = 0,
  } = useSelector(
    (state) => state.user || {}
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
    Boolean(
      promotionState?.sidebarLoading
    );

  const sidebarError =
    promotionState?.sidebarError || null;

  // =====================================================
  // LOCAL STATE
  // =====================================================

  const [
    promotionRetryKey,
    setPromotionRetryKey,
  ] = useState(0);

  const [
    birthdayResponseReceived,
    setBirthdayResponseReceived,
  ] = useState(false);

  // =====================================================
  // REFS
  // =====================================================

  const mountedRef = useRef(false);

  const requestNumberRef = useRef(0);

  // =====================================================
  // SAFE PROMOTION DATA
  // =====================================================

  const safeProjects =
    Array.isArray(sidebarProjects)
      ? sidebarProjects.filter(
          (project) =>
            project &&
            typeof project === "object"
        )
      : [];

  const hasPromotions =
    safeProjects.length > 0;

  // =====================================================
  // SAFE BIRTHDAY DATA
  // =====================================================

  const safeBirthdayUsers =
    Array.isArray(birthdayUsers)
      ? birthdayUsers
      : [];

  const hasBirthdayUsers =
    safeBirthdayUsers.length > 0;

  // =====================================================
  // FETCH BIRTHDAY USERS
  // =====================================================

  const fetchBirthdayUsers = useCallback(
    async () => {
      // ===============================================
      // REQUEST IDENTIFIER
      // ===============================================

      const requestNumber =
        ++requestNumberRef.current;

      let timeoutId;

      setBirthdayResponseReceived(false);

      dispatch(
        getBirthdayUsersStart()
      );

      // ===============================================
      // GET MONTHLY BIRTHDAY USERS
      // ===============================================

      try {
        const response = await Promise.race([
          UserService.getMonthlyBirthdayUsers({
            limit: 5,
            excludeMe: true,
            upcomingOnly: false,
          }),

          new Promise((_, reject) => {
            timeoutId = window.setTimeout(
              () => {
                reject(
                  new Error(
                    "Tug‘ilgan kunlar serveri javob bermadi. Qayta urinib ko‘ring."
                  )
                );
              },
              BIRTHDAY_REQUEST_TIMEOUT_MS
            );
          }),
        ]);

        // =============================================
        // IGNORE STALE RESPONSES
        // =============================================

        if (
          !mountedRef.current ||
          requestNumber !==
            requestNumberRef.current
        ) {
          return;
        }

        // =============================================
        // NORMALIZE RESPONSE
        // =============================================

        const payload =
          Array.isArray(response)
            ? {
                results: response,
                count: response.length,
              }
            : response || {};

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

        if (
          !mountedRef.current ||
          requestNumber !==
            requestNumberRef.current
        ) {
          return;
        }

        // =============================================
        // NORMALIZE ERROR
        // =============================================

        const detail =
          error?.response?.data?.detail;

        const errorMessage =
          typeof detail === "string"
            ? detail
            : error?.message ||
              "Tug‘ilgan kunlarni yuklashda xatolik yuz berdi.";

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
        if (timeoutId !== undefined) {
          window.clearTimeout(
            timeoutId
          );
        }
      }
    },
    [dispatch]
  );

  // =====================================================
  // INITIAL BIRTHDAY LOAD
  // =====================================================

  useEffect(() => {
    mountedRef.current = true;

    fetchBirthdayUsers();

    return () => {
      mountedRef.current = false;

      // Prevent pending responses from modifying
      // Redux after the component is unmounted.

      requestNumberRef.current += 1;
    };
  }, [fetchBirthdayUsers]);

  // =====================================================
  // RETRY PROMOTIONS
  // =====================================================

  const retryPromotions = useCallback(() => {
    setPromotionRetryKey(
      (previous) => previous + 1
    );
  }, []);

  // =====================================================
  // BIRTHDAY CARD VISIBILITY
  // =====================================================
  //
  // Do not show unnecessary loading skeletons.
  //
  // Show the birthday card when:
  //
  // - Birthday users are available
  // - The API returned an empty result
  // - The API returned an error
  //
  // Keep existing birthday users visible
  // during a refresh.
  //
  // =====================================================

  const showBirthdayCard =
    hasBirthdayUsers ||
    (
      !birthdayUsersLoading &&
      (
        birthdayResponseReceived ||
        Boolean(birthdayUsersError)
      )
    );

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <aside
      aria-label="Bosh sahifa yon paneli"
      className="
        w-full min-w-0

        lg:sticky
        lg:top-24
        lg:h-fit
      "
    >
      <div className="space-y-4">
        {/* =====================================
            WELCOME CARD
        ===================================== */}

        <WelcomeCard
          isLoggedIn={isLoggedIn}
          user={user}
        />

        {/* =====================================
            PROMOTION
        ===================================== */}
        {/*
          Keep HomePromotionSpotlight mounted.

          It is responsible for loading active
          promotions into Redux.

          Hide its UI when no promotions exist,
          while showing a compact empty card.

          Active promotions retain the existing
          carousel and its navigation.
        */}

        <div className="min-w-0">
          {/* ACTIVE PROMOTION */}

          <div
            className={
              hasPromotions ? "" : "hidden"
            }
          >
            <HomePromotionSpotlight
              key={promotionRetryKey}
            />
          </div>

          {/* EMPTY / LOADING / ERROR */}

          {!hasPromotions && (
            <PromotionEmptyCard
              loading={sidebarLoading}
              error={sidebarError}
              onRetry={retryPromotions}
            />
          )}
        </div>

        {/* =====================================
            BIRTHDAY USERS
        ===================================== */}

        {showBirthdayCard && (
          <BirthdayUsersCard
            users={safeBirthdayUsers}
            count={birthdayUsersCount}
            loading={false}
            error={birthdayUsersError}
            onRetry={fetchBirthdayUsers}
          />
        )}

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

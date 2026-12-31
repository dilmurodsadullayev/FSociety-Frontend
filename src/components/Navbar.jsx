// src/components/Navbar.jsx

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
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Gift,
  TreePine,
} from "lucide-react";

// =========================================================
// NAVBAR COMPONENTS
// =========================================================

import NavbarBrand from "./navbar/NavbarBrand";

import NavbarLinks from "./navbar/NavbarLinks";

import CommunityTreeNavLink from "./navbar/CommunityTreeNavLink";

import NavbarActions from "./navbar/NavbarActions";

import MobileNavbarSidebar from "./MobileNavbarSidebar";

import {
  NAV_LINKS,
} from "./navbar/navConfig";

// =========================================================
// NEW YEAR GREETING
// =========================================================

import NewYearGreeting from "./events/newYear/NewYearGreeting";

// =========================================================
// WINTER EXPERIENCE
// =========================================================

import WinterSettingsSidebar from "../features/newYear/components/WinterSettingsSidebar";

import ChristmasLights from "../features/newYear/components/ChristmasLights";

// =========================================================
// AUTH
// =========================================================

import {
  logoutUser,
} from "../features/auth/Auth";

import AuthService from "../services/auth";

// =========================================================
// UTILS
// =========================================================

import {
  getUserAvatarUrl,
} from "../utils/imageUtils";

// =========================================================
// FSOCIETY — MAIN NAVBAR
// =========================================================
//
// Architecture:
//
// Navbar
// ├── ChristmasLights
// ├── NavbarBrand
// ├── NavbarLinks
// ├── CommunityTreeNavLink
// ├── NewYearGreeting
// │   ├── New Year Navbar Button
// │   └── Personalized Greeting Modal
// ├── NavbarActions
// │   ├── NavbarCoin
// │   ├── NavbarEventGiftButton
// │   ├── ThemeToggle
// │   ├── WinterExperienceButton
// │   ├── NotificationDropdown
// │   └── NavbarUserMenu
// │       └── NavbarFramedAvatar
// │           ├── User Avatar
// │           └── Equipped Profile Frame
// │
// ├── MobileNavbarSidebar
// │   └── Community Tree + Events
// │
// └── WinterSettingsSidebar
//
// Features:
//
// - Responsive navbar
// - Mobile navigation below 1024px
// - Compact desktop links from 1024px
// - Full desktop labels from 1600px
// - FCoin icon visible on logged-in phones
// - FCoin balance from 640px
// - User avatar visible on all logged-in devices
// - Equipped avatar frame support
// - Community Tree green icon
// - Personalized New Year greetings
// - Automatic greeting modal
// - Guest greeting support
// - User-specific greeting persistence
// - New Year greeting navbar button
// - No duplicate navigation items
// - Light / Dark mode
// - FSociety brand and glitch
// - Notifications
// - User dropdown
// - Universal seasonal event navigation
// - Winter Experience sidebar
// - Christmas lights
// - Protected logout
// - Route-aware active navigation
// - Outside click handling
// - Escape handling
// - Keyboard accessibility
//
// =========================================================


// =========================================================
// RESPONSIVE NAVIGATION CONSTANTS
// =========================================================

const COMMUNITY_TREE_PATH =
  "/community-tree";

const DESKTOP_NAV_MEDIA_QUERY =
  "(min-width: 1024px)";


// =========================================================
// PATH HELPERS
// =========================================================

const normalizePath = (path) => {

  if (
    typeof path !== "string" ||
    !path.trim()
  ) {

    return "/";

  }

  const normalized =
    path.replace(/\/+$/, "");

  return normalized || "/";

};


// =========================================================
// COMMUNITY TREE NAVIGATION
// =========================================================
//
// MobileNavbarSidebar expects navigation items:
//
// {
//   path: string,
//   text: string,
//   Icon: React component
// }
//
// Preserve all NAV_LINKS.
//
// Community Tree and Events are added only
// if they do not already exist in navConfig.
//
// =========================================================

const hasCommunityTreeLink =
  NAV_LINKS.some(
    (item) =>
      normalizePath(item.path) ===
      COMMUNITY_TREE_PATH
  );


const mobileNavLinks = [

  ...NAV_LINKS,

  ...[

    {
      path: COMMUNITY_TREE_PATH,
      text: "Community Tree",
      Icon: TreePine,
    },

    {
      path: "/events",
      text: "Bayramlar va sovg‘alar",
      Icon: Gift,
    },

  ].filter(
    (extra) =>
      !NAV_LINKS.some(
        (link) =>
          normalizePath(link.path) ===
          normalizePath(extra.path)
      )
  ),

];


// =========================================================
// MAIN COMPONENT
// =========================================================

function Navbar() {

  // =====================================================
  // HOOKS
  // =====================================================

  const dispatch = useDispatch();

  const navigate = useNavigate();

  const location = useLocation();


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

  const isAuthLoading = useSelector(
    (state) =>
      Boolean(state.auth?.isLoading)
  );


  // =====================================================
  // NEW YEAR GREETING OWNER
  // =====================================================
  //
  // Wait until authentication has finished loading.
  //
  // Authenticated users receive personalized greetings.
  //
  // Guests receive a general New Year greeting.
  //
  // Never display a stale username after logout.
  //
  // =====================================================

  const greetingUsername = useMemo(
    () => {

      if (
        !isLoggedIn ||
        typeof user?.username !== "string"
      ) {

        return "";

      }

      return user.username.trim();

    },
    [
      isLoggedIn,
      user?.username,
    ]
  );


  // =====================================================
  // GREETING AUTH READINESS
  // =====================================================

  const isGreetingReady =

    !isAuthLoading &&

    (
      !isLoggedIn ||
      Boolean(greetingUsername)
    );


  // =====================================================
  // LOCAL UI STATE
  // =====================================================

  // USER MENU

  const [
    openUserMenu,
    setOpenUserMenu,
  ] = useState(false);


  // NOTIFICATIONS

  const [
    openNotifications,
    setOpenNotifications,
  ] = useState(false);


  // MOBILE NAVIGATION SIDEBAR

  const [
    isMobileMenuOpen,
    setIsMobileMenuOpen,
  ] = useState(false);


  // WINTER EXPERIENCE SIDEBAR

  const [
    isWinterSettingsOpen,
    setIsWinterSettingsOpen,
  ] = useState(false);


  // =====================================================
  // REFS
  // =====================================================

  const userMenuRef =
    useRef(null);

  const notificationsRef =
    useRef(null);

  const logoutInFlightRef =
    useRef(false);


  // =====================================================
  // USER AVATAR
  // =====================================================
  //
  // Resolve the currently authenticated user's image.
  //
  // NavbarActions passes this URL to NavbarUserMenu.
  //
  // NavbarUserMenu uses NavbarFramedAvatar, which
  // renders the avatar plus the equipped frame.
  //
  // Never hide that avatar with a generic CSS selector.
  //
  // =====================================================

  const avatarUrl = useMemo(

    () => getUserAvatarUrl(user),

    [user]

  );


  // =====================================================
  // ACTIVE ROUTE
  // =====================================================

  const currentPath = normalizePath(
    location.pathname
  );


  const isActive = useCallback(
    (path) => {

      const targetPath =
        normalizePath(path);

      if (targetPath === "/") {

        return currentPath === "/";

      }

      // =================================================
      // DIRECT / NESTED ROUTE
      // =================================================

      if (
        currentPath === targetPath ||
        currentPath.startsWith(
          `${targetPath}/`
        )
      ) {

        return true;

      }

      // =================================================
      // PROJECT DETAIL ROUTES
      // =================================================

      if (targetPath === "/projects") {

        return (

          currentPath === "/project" ||

          currentPath.startsWith(
            "/project/"
          )

        );

      }

      // =================================================
      // PROBLEM ROUTES
      // =================================================

      if (targetPath === "/problems") {

        return (

          currentPath === "/problem" ||

          currentPath.startsWith(
            "/problem/"
          ) ||

          currentPath === "/problem-create" ||

          currentPath === "/my-problems"

        );

      }

      // =================================================
      // FCOIN HISTORY
      // =================================================

      if (targetPath === "/fcoin") {

        return (
          currentPath === "/fcoin-history"
        );

      }

      // Community Tree uses direct / nested matching.

      return false;

    },
    [currentPath]
  );


  // =====================================================
  // CLOSE WINTER SETTINGS
  // =====================================================

  const closeWinterSettings = useCallback(
    () => {

      setIsWinterSettingsOpen(false);

    },
    []
  );


  // =====================================================
  // CLOSE ALL MENUS
  // =====================================================

  const closeAllMenus = useCallback(
    () => {

      setOpenUserMenu(false);

      setOpenNotifications(false);

      setIsMobileMenuOpen(false);

      setIsWinterSettingsOpen(false);

    },
    []
  );


  // =====================================================
  // CLOSE MENUS ON ROUTE CHANGE
  // =====================================================

  useEffect(() => {

    closeAllMenus();

  }, [

    location.pathname,

    location.search,

    location.hash,

    closeAllMenus,

  ]);


  // =====================================================
  // CLICK OUTSIDE
  // =====================================================

  useEffect(() => {

    const handlePointerDown = (event) => {

      const target =
        event.target;

      // =================================================
      // USER MENU
      // =================================================

      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(target)
      ) {

        setOpenUserMenu(false);

      }

      // =================================================
      // NOTIFICATIONS
      // =================================================

      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(target)
      ) {

        setOpenNotifications(false);

      }

    };

    document.addEventListener(

      "pointerdown",

      handlePointerDown

    );

    return () => {

      document.removeEventListener(

        "pointerdown",

        handlePointerDown

      );

    };

  }, []);


  // =====================================================
  // ESCAPE KEY
  // =====================================================

  useEffect(() => {

    const handleEscape = (event) => {

      if (event.key !== "Escape") {

        return;

      }

      closeAllMenus();

    };

    window.addEventListener(

      "keydown",

      handleEscape

    );

    return () => {

      window.removeEventListener(

        "keydown",

        handleEscape

      );

    };

  }, [

    closeAllMenus,

  ]);


  // =====================================================
  // CLOSE MENUS ON AUTH CHANGE
  // =====================================================

  useEffect(() => {

    if (!isLoggedIn) {

      closeAllMenus();

    }

  }, [

    isLoggedIn,

    closeAllMenus,

  ]);


  // =====================================================
  // CLOSE MOBILE SIDEBAR ON DESKTOP RESIZE
  // =====================================================
  //
  // If a mobile user rotates the device or resizes
  // the browser to desktop width, close the mobile
  // sidebar so page scrolling is restored.
  //
  // =====================================================

  useEffect(() => {

    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {

      return undefined;

    }

    const mediaQuery = window.matchMedia(
      DESKTOP_NAV_MEDIA_QUERY
    );

    const handleDesktopResize = () => {

      if (mediaQuery.matches) {

        setIsMobileMenuOpen(false);

      }

    };

    handleDesktopResize();

    mediaQuery.addEventListener?.(

      "change",

      handleDesktopResize

    );

    return () => {

      mediaQuery.removeEventListener?.(

        "change",

        handleDesktopResize

      );

    };

  }, []);


  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = useCallback(
    async () => {

      if (logoutInFlightRef.current) {

        return;

      }

      logoutInFlightRef.current = true;

      closeAllMenus();

      try {

        await AuthService.userLogout();

      } catch {

        // Logout API may fail because of a network
        // issue. Do not keep a stale authenticated
        // session visible in the frontend.
        //
        // Do not log complete Axios errors,
        // because they may contain private data.

      } finally {

        dispatch(logoutUser());

        navigate("/login", {
          replace: true,
        });

        logoutInFlightRef.current = false;

      }

    },
    [

      dispatch,

      navigate,

      closeAllMenus,

    ]
  );


  // =====================================================
  // MOBILE MENU TOGGLE
  // =====================================================

  const toggleMobileMenu = useCallback(
    () => {

      setOpenUserMenu(false);

      setOpenNotifications(false);

      setIsWinterSettingsOpen(false);

      setIsMobileMenuOpen(
        (previous) => !previous
      );

    },
    []
  );


  // =====================================================
  // WINTER EXPERIENCE TOGGLE
  // =====================================================

  const toggleWinterSettings = useCallback(
    () => {

      setOpenUserMenu(false);

      setOpenNotifications(false);

      setIsMobileMenuOpen(false);

      setIsWinterSettingsOpen(
        (previous) => !previous
      );

    },
    []
  );


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <>

      {/* ==========================================
          NAVBAR HEADER
      ========================================== */}

      <header
        className="
          sticky
          inset-x-0 top-0
          z-50

          isolate

          w-full min-w-0

          border-b
          border-[#cdd7e8]

          bg-[#eaf0f9]/95
          text-slate-800

          shadow-[0_8px_28px_rgba(30,41,59,0.07)]

          backdrop-blur-xl

          transition-[background-color,border-color,color]
          duration-300

          dark:border-white/[0.06]
          dark:bg-[#080c12]/95
          dark:text-gray-100
          dark:shadow-none

          motion-reduce:transition-none
        "
      >

        {/* ======================================
            RESPONSIVE NAVBAR SAFETY RULES
        ====================================== */}

        <style>{`

          /*
            Save room for action buttons while
            preserving the FSociety logo.
          */

          @media (max-width: 1439px) {

            .fs-navbar-brand > div:last-child {

              display: none !important;

            }

          }


          /*
            Keep desktop navigation compact between
            1024 and 1599px, without hiding its
            active route indicator.
          */

          @media (min-width: 1024px) and (max-width: 1599px) {

            .fs-navbar-links a > span:not([aria-hidden]) {

              display: none !important;

            }

          }


          /*
            IMPORTANT AVATAR FIX

            NavbarFramedAvatar renders:

            <span role="img"> ... </span>

            Previous CSS hid every direct span inside
            the user-menu button, including the avatar.

            Hide only the separate username span.
            Never hide span[role="img"].
          */

          @media (max-width: 1279px) {

            .fs-navbar-actions button[aria-label="Foydalanuvchi menyusi"] > span:not([role="img"]) {

              display: none !important;

            }

          }


          /*
            Very small phones need FCoin, user avatar,
            notifications and hamburger to fit.

            Reduce spacing and hide only the chevron.

            The avatar and equipped frame stay visible.
          */

          @media (max-width: 639px) {

            .fs-navbar-actions button[aria-label="Foydalanuvchi menyusi"] {

              gap: 0.25rem;

              padding-right: 0.25rem;

            }

            .fs-navbar-actions button[aria-label="Foydalanuvchi menyusi"] > svg {

              display: none !important;

            }

          }


          /*
            NEW YEAR GREETING

            Keep the greeting button visible on phones.

            Only resize the direct navbar trigger.
            Do not resize buttons inside the greeting modal.
          */

          @media (max-width: 639px) {

            .fs-navbar-new-year > button {

              width: 34px;

              height: 34px;

              border-radius: 10px;

            }

            .fs-navbar-new-year > button > svg {

              width: 17px;

              height: 17px;

            }

          }


          /*
            Compact layout for narrow mobile screens.
          */

          @media (max-width: 389px) {

            .fs-navbar-new-year > button {

              width: 30px;

              height: 32px;

            }

            .fs-navbar-new-year > button > svg {

              width: 16px;

              height: 16px;

            }

          }


          /*
            Explicit protection for the framed avatar.

            Keep the outer avatar span visible, including
            its inner picture and decorative frame.
          */

          .fs-navbar-actions button[aria-label="Foydalanuvchi menyusi"] > span[role="img"] {

            display: inline-flex !important;

            visibility: visible !important;

          }

        `}</style>


        {/* ======================================
            CHRISTMAS LIGHTS
        ====================================== */}

        <ChristmasLights />


        {/* ======================================
            BOTTOM ACCENT LINE
        ====================================== */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none

            absolute inset-x-0 bottom-0
            z-[3]

            h-px

            bg-gradient-to-r
            from-transparent
            via-indigo-500/20
            to-transparent

            dark:via-cyan-400/10
          "
        />


        {/* ======================================
            NAVBAR CONTAINER
        ====================================== */}

        <div
          className="
            relative z-[2]
            mx-auto

            w-full max-w-[1600px]

            px-2
            min-[390px]:px-3

            sm:px-5
            lg:px-5
            xl:px-6
          "
        >

          {/* ====================================
              MAIN NAVBAR ROW
          ==================================== */}

          <div
            className="
              flex
              min-h-[66px]

              w-full min-w-0

              items-center
              justify-between

              gap-0.5
              pt-1.5

              min-[390px]:gap-1.5

              sm:min-h-[72px]
              sm:gap-2
              sm:pt-2

              lg:min-h-[74px]
              lg:gap-2

              xl:gap-3
              2xl:gap-4
            "
          >

            {/* ================================
                BRAND
            ================================ */}

            <NavbarBrand
              className="
                fs-navbar-brand

                mr-auto
                lg:mr-0
              "
            />


            {/* ================================
                DESKTOP NAVIGATION
            ================================ */}

            <NavbarLinks

              isActive={isActive}

              onNavigate={closeAllMenus}

              className="fs-navbar-links"

            />


            {/* ================================
                SEASONAL NAVIGATION
            ================================ */}

            <div
              className="
                flex shrink-0
                items-center gap-1

                sm:gap-1.5
                xl:gap-2
              "
            >

              {/* ==============================
                  COMMUNITY TREE
              ============================== */}

              {/*
                The tree is already available inside
                the mobile navigation below 1024px.

                Keep this green tree shortcut from
                520px upward.

                If NAV_LINKS already contains the
                tree, NavbarLinks handles it on
                desktop and this duplicate is hidden.
              */}

              <div
                className={`
                  hidden
                  min-[520px]:flex

                  shrink-0
                  items-center

                  ${hasCommunityTreeLink ? "lg:hidden" : ""}
                `}
              >

                <CommunityTreeNavLink

                  isActive={isActive}

                  onNavigate={closeAllMenus}

                />

              </div>


              {/* ==============================
                  NEW YEAR GREETING

                  Visible for both authenticated
                  users and guests.

                  The modal opens automatically
                  after authentication is ready.

                  Keep this component mounted
                  during route changes.

                  Independent of Winter mode
                  and the seasonal gift system.
              ============================== */}

              <div
                className="
                  fs-navbar-new-year

                  flex shrink-0
                  items-center
                  justify-center
                "
              >

                <NewYearGreeting

                  username={greetingUsername}

                  authReady={isGreetingReady}

                  autoOpen={true}

                />

              </div>

            </div>


            {/* ================================
                RIGHT ACTIONS
            ================================ */}

            <div
              className="
                fs-navbar-actions

                ml-auto
                min-w-0
                shrink-0

                lg:ml-0
              "
            >

              <NavbarActions

                // AUTH

                isLoggedIn={isLoggedIn}

                user={user}

                avatarUrl={avatarUrl}


                // USER MENU

                openUserMenu={openUserMenu}

                setOpenUserMenu={
                  setOpenUserMenu
                }

                userMenuRef={userMenuRef}


                // NOTIFICATIONS

                openNotifications={
                  openNotifications
                }

                setOpenNotifications={
                  setOpenNotifications
                }

                notificationsRef={
                  notificationsRef
                }


                // WINTER EXPERIENCE

                winterSettingsOpen={
                  isWinterSettingsOpen
                }

                toggleWinterSettings={
                  toggleWinterSettings
                }


                // MOBILE SIDEBAR

                isMobileMenuOpen={
                  isMobileMenuOpen
                }

                toggleMobileMenu={
                  toggleMobileMenu
                }


                // LOGOUT

                handleLogout={
                  handleLogout
                }

              />

            </div>

          </div>

        </div>

      </header>


      {/* ==========================================
          MOBILE NAVIGATION SIDEBAR
      ========================================== */}

      <MobileNavbarSidebar

        isOpen={isMobileMenuOpen}

        setIsOpen={
          setIsMobileMenuOpen
        }

        navLinks={mobileNavLinks}

        isActive={isActive}

        isLoggedIn={isLoggedIn}

        user={user}

        avatarUrl={avatarUrl}

        handleLogout={
          handleLogout
        }

      />


      {/* ==========================================
          WINTER SETTINGS SIDEBAR
      ========================================== */}

      <WinterSettingsSidebar

        isOpen={isWinterSettingsOpen}

        onClose={closeWinterSettings}

      />

    </>

  );

}


// =========================================================
// EXPORT
// =========================================================

export default memo(Navbar);
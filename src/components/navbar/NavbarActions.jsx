
import React, {
  memo,
  useCallback,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  LogIn,
  Menu,
  X,
} from "lucide-react";

// =========================================================
// EXISTING COMPONENTS
// =========================================================

import NotificationDropdown from "../NotificationDropdown";

import ThemeToggle from "../ui/ThemeToggle";

// =========================================================
// NAVBAR COMPONENTS
// =========================================================

import NavbarCoin from "./NavbarCoin";

import FCoinIcon from "../../assests/coin/fcoin.png";

import NavbarUserMenu from "./NavbarUserMenu";

import NavbarEventGiftButton from "./NavbarEventGiftButton";

// =========================================================
// WINTER EXPERIENCE
// =========================================================

import WinterExperienceButton from "../../features/newYear/components/WinterExperienceButton";

// =========================================================
// FSOCIETY — RESPONSIVE NAVBAR ACTIONS
// =========================================================
//
// Location:
// src/components/navbar/NavbarActions.jsx
//
// Features:
//
// - Original FCoin image on every logged-in screen
// - Phones: coin icon only
// - >= 640px: icon with compact balance
// - Existing Event Gift API and status
// - Existing Light / Dark theme toggle
// - Existing Winter Experience button
// - Existing notification dropdown
// - Framed avatar and user profile menu
// - Login navigation
// - One mobile hamburger button
// - Popover exclusivity
// - Accessible navigation
//
// Visibility:
//
// < 390px:
//   FCoin, Winter, Notification, Avatar, Menu
//
// 390px – 639px:
//   + Theme toggle
//
// >= 640px:
//   + Event Gift and FCoin balance
//
// =========================================================


// =========================================================
// MAIN COMPONENT
// =========================================================

function NavbarActions({
  // =====================================================
  // AUTH
  // =====================================================

  isLoggedIn = false,

  user = null,

  avatarUrl = "",

  // =====================================================
  // USER MENU
  // =====================================================

  openUserMenu = false,

  setOpenUserMenu,

  userMenuRef,

  // =====================================================
  // NOTIFICATIONS
  // =====================================================

  openNotifications = false,

  setOpenNotifications,

  notificationsRef,

  // =====================================================
  // WINTER EXPERIENCE
  // =====================================================

  winterSettingsOpen = false,

  toggleWinterSettings,

  // =====================================================
  // MOBILE SIDEBAR
  // =====================================================

  isMobileMenuOpen = false,

  toggleMobileMenu,

  // =====================================================
  // LOGOUT
  // =====================================================

  handleLogout,
}) {
  // =====================================================
  // CLOSE NAVBAR POPOVERS
  // =====================================================
  //
  // Shared by Event Gift and Winter Experience.
  //
  // Prevent overlapping dropdowns.
  //
  // =====================================================

  const closeNavbarPopovers = useCallback(
    () => {
      if (
        typeof setOpenUserMenu ===
        "function"
      ) {
        setOpenUserMenu(false);
      }

      if (
        typeof setOpenNotifications ===
        "function"
      ) {
        setOpenNotifications(false);
      }
    },
    [
      setOpenUserMenu,
      setOpenNotifications,
    ]
  );


  // =====================================================
  // NOTIFICATIONS EXCLUSIVE TOGGLE
  // =====================================================

  const setNotificationsExclusive =
    useCallback(
      (nextValue) => {
        if (
          typeof setOpenUserMenu ===
          "function"
        ) {
          setOpenUserMenu(false);
        }

        if (
          typeof setOpenNotifications ===
          "function"
        ) {
          setOpenNotifications(
            nextValue
          );
        }
      },
      [
        setOpenUserMenu,
        setOpenNotifications,
      ]
    );


  // =====================================================
  // WINTER EXPERIENCE TOGGLE
  // =====================================================

  const handleWinterToggle = useCallback(
    () => {
      closeNavbarPopovers();

      if (
        typeof toggleWinterSettings ===
        "function"
      ) {
        toggleWinterSettings();
      }
    },
    [
      closeNavbarPopovers,
      toggleWinterSettings,
    ]
  );


  // =====================================================
  // EVENT GIFT NAVIGATION
  // =====================================================
  //
  // Keep existing Event Gift behavior.
  //
  // Does not:
  // - Automatically claim rewards
  // - Change coins locally
  // - Open an obsolete gift modal
  //
  // =====================================================

  const handleEventGiftNavigate =
    useCallback(
      () => {
        closeNavbarPopovers();

        if (
          winterSettingsOpen &&
          typeof toggleWinterSettings ===
          "function"
        ) {
          toggleWinterSettings();
        }

        if (
          isMobileMenuOpen &&
          typeof toggleMobileMenu ===
          "function"
        ) {
          toggleMobileMenu();
        }
      },
      [
        closeNavbarPopovers,
        winterSettingsOpen,
        toggleWinterSettings,
        isMobileMenuOpen,
        toggleMobileMenu,
      ]
    );


  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className="
        relative
        flex min-w-0 shrink-0
        items-center justify-end

        gap-0.5
        min-[390px]:gap-1
        sm:gap-1.5
        xl:gap-2
      "
    >
      {/* =========================================
          FCOIN
      ========================================= */}

      {isLoggedIn && (
        <>
          {/* =====================================
              MOBILE FCOIN — ICON ONLY
              Below 640px
          ===================================== */}

          <Link
            to="/fcoin-history"

            aria-label="FCoin balansini va tarixini ko‘rish"

            title="FCoin tarixi"

            className="
              group/fcoin-mobile
              relative inline-flex

              h-9 w-9
              shrink-0
              items-center justify-center

              rounded-xl border
              border-amber-400/35

              bg-gradient-to-br
              from-amber-100
              to-orange-50

              shadow-[0_2px_10px_rgba(180,83,9,.09)]

              transition-[border-color,background-color,transform]
              duration-200

              hover:border-amber-400/70
              hover:bg-amber-100

              active:scale-95

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-amber-500

              dark:border-amber-400/25
              dark:from-amber-400/[.13]
              dark:to-orange-400/[.07]

              min-[390px]:h-10
              min-[390px]:w-10

              sm:hidden

              motion-reduce:transform-none
              motion-reduce:transition-none
            "
          >
            <img
              src={FCoinIcon}
              alt=""
              draggable={false}
              width={27}
              height={27}
              className="
                h-[25px] w-[25px]
                select-none object-contain
              "
            />
          </Link>


          {/* =====================================
              TABLET / DESKTOP
              Original FCoin + balance
              From 640px
          ===================================== */}

          <div
            className="
              hidden shrink-0 sm:flex
            "
          >
            <NavbarCoin
              coins={user?.coins ?? 0}
            />
          </div>
        </>
      )}


      {/* =========================================
          UNIVERSAL EVENT GIFT
      ========================================= */}
      {/*
        The full event gift component is preserved.

        On very narrow phones, Events is available
        from MobileNavbarSidebar instead.

        Its API hooks and countdown logic remain
        unchanged when mounted.
      */}

      <div
        className="
          relative hidden shrink-0

          items-center justify-center

          min-[640px]:flex
        "
      >
        <NavbarEventGiftButton
          isLoggedIn={isLoggedIn}
          onNavigate={
            handleEventGiftNavigate
          }
        />
      </div>


      {/* =========================================
          LIGHT / DARK MODE
      ========================================= */}

      <div
        className="
          relative hidden shrink-0

          items-center justify-center

          min-[390px]:flex
        "
      >
        <ThemeToggle />
      </div>


      {/* =========================================
          WINTER EXPERIENCE
      ========================================= */}

      <div
        className="
          relative flex shrink-0

          items-center justify-center
        "
      >
        <WinterExperienceButton
          isOpen={
            winterSettingsOpen
          }
          onClick={
            handleWinterToggle
          }
        />
      </div>


      {/* =========================================
          AUTHENTICATED USER ACTIONS
      ========================================= */}

      {isLoggedIn ? (
        <>
          {/* =====================================
              NOTIFICATIONS
          ===================================== */}

          <NotificationDropdown
            openNotifications={
              openNotifications
            }

            setOpenNotifications={
              setNotificationsExclusive
            }

            notificationsRef={
              notificationsRef
            }
          />


          {/* =====================================
              FRAMED USER AVATAR / DROPDOWN
          ===================================== */}

          <NavbarUserMenu
            user={user}

            avatarUrl={avatarUrl}

            openUserMenu={
              openUserMenu
            }

            setOpenUserMenu={
              setOpenUserMenu
            }

            setOpenNotifications={
              setOpenNotifications
            }

            userMenuRef={
              userMenuRef
            }

            handleLogout={
              handleLogout
            }
          />
        </>
      ) : (
        /* =====================================
            GUEST LOGIN BUTTON
        ===================================== */

        <Link
          to="/login"
          aria-label="Tizimga kirish"
          className="
            group/login
            relative inline-flex

            h-10 shrink-0
            items-center justify-center
            gap-2 rounded-xl

            border border-indigo-500/20
            bg-indigo-600

            px-2.5

            text-[13px]
            font-bold text-white

            shadow-[0_4px_14px_rgba(79,70,229,.15)]

            transition-[background-color,border-color,transform]
            duration-200

            hover:border-indigo-400/40
            hover:bg-indigo-500

            active:scale-95

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-indigo-500
            focus-visible:ring-offset-2

            dark:border-indigo-400/20
            dark:shadow-none
            dark:focus-visible:ring-offset-[#080c12]

            sm:px-4

            motion-reduce:transform-none
            motion-reduce:transition-none
          "
        >
          <LogIn
            size={17}
            strokeWidth={2}
            aria-hidden="true"
            className="
              shrink-0
              transition-transform
              duration-200

              group-hover/login:translate-x-0.5

              motion-reduce:transform-none
            "
          />

          <span
            className="
              hidden whitespace-nowrap
              font-semibold sm:inline
            "
          >
            Kirish
          </span>
        </Link>
      )}


      {/* =========================================
          MOBILE NAVIGATION
      ========================================= */}

      <button
        type="button"

        onClick={
          toggleMobileMenu
        }

        aria-label={
          isMobileMenuOpen
            ? "Mobil menyuni yopish"
            : "Mobil menyuni ochish"
        }

        aria-expanded={
          Boolean(isMobileMenuOpen)
        }

        aria-controls="fsociety-mobile-navigation"

        className="
          group/mobile
          relative inline-flex

          h-10 w-10
          shrink-0

          items-center justify-center
          overflow-hidden rounded-xl

          border border-cyan-600/20

          bg-cyan-500/[0.07]
          text-cyan-700

          transition-[background-color,border-color,transform]
          duration-200

          hover:border-cyan-600/35
          hover:bg-cyan-500/[0.12]

          active:scale-95

          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-cyan-500
          focus-visible:ring-offset-2

          lg:hidden

          dark:border-cyan-400/10
          dark:bg-cyan-400/[0.05]
          dark:text-cyan-300

          dark:hover:border-cyan-400/25
          dark:hover:bg-cyan-400/[0.09]

          dark:focus-visible:ring-offset-[#080c12]

          motion-reduce:transform-none
          motion-reduce:transition-none
        "
      >
        {/* HOVER EFFECT */}

        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0

            bg-cyan-500/[0.04]

            opacity-0

            transition-opacity
            duration-200

            group-hover/mobile:opacity-100

            dark:bg-cyan-400/[0.03]
          "
        />

        {/* ICON */}

        <span
          className="
            relative z-10
            flex items-center justify-center
          "
        >
          {isMobileMenuOpen ? (
            <X
              size={20}
              strokeWidth={2}
              aria-hidden="true"
            />
          ) : (
            <Menu
              size={20}
              strokeWidth={2}
              aria-hidden="true"
            />
          )}
        </span>
      </button>
    </div>
  );
}


// =========================================================
// EXPORT
// =========================================================

export default memo(NavbarActions);

// src/components/navbar/NavbarActions.jsx

import React, {
    memo,
    useCallback,
} from "react";

import {
    Link,
    NavLink,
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

import NavbarCoin, {
    FCOIN_WALLET_PATH,
} from "./NavbarCoin";

import FCoinIcon from "../../assests/coin/fcoin.png";

import NavbarUserMenu from "./NavbarUserMenu";

import NavbarEventGiftButton from "./NavbarEventGiftButton";


// =========================================================
// WINTER EXPERIENCE
// =========================================================

import WinterExperienceButton
    from "../../features/newYear/components/WinterExperienceButton";


// =========================================================
// FSOCIETY — RESPONSIVE NAVBAR ACTIONS
//
// Features:
//
// - Unified FCoin wallet navigation
// - Original FCoin image
// - Phones: coin icon only
// - >= 640px: coin icon and compact balance
// - Active FCoin wallet indicator
// - Existing Event Gift API and status
// - Existing Light / Dark theme toggle
// - Existing Winter Experience button
// - Existing notification dropdown
// - Framed avatar and user profile menu
// - Login navigation
// - Mobile hamburger button
// - Popover exclusivity
// - Accessible navigation
// - Reduced motion support
//
// Visibility:
//
// < 390px:
// FCoin, Winter, Notification, Avatar, Menu
//
// 390px – 639px:
// + Theme toggle
//
// >= 640px:
// + Event Gift and FCoin balance
//
// >= 1024px:
// Desktop navigation replaces mobile hamburger.
// =========================================================


// =========================================================
// MOBILE FCOIN BASE STYLES
// =========================================================

const MOBILE_COIN_CLASSES = `
    group/fcoin-mobile
    relative inline-flex

    h-9 w-9 shrink-0
    items-center justify-center

    rounded-xl border

    bg-gradient-to-br
    from-amber-100
    to-orange-50

    shadow-[0_2px_10px_rgba(180,83,9,.09)]

    transition-[border-color,background-color,transform]
    duration-200

    hover:bg-amber-100

    active:scale-95

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-amber-500

    dark:from-amber-400/[.13]
    dark:to-orange-400/[.07]

    min-[390px]:h-10
    min-[390px]:w-10

    sm:hidden

    motion-reduce:transform-none
    motion-reduce:transition-none
`;


// =========================================================
// MOBILE FCOIN ACTIVE STYLES
// =========================================================

const MOBILE_COIN_ACTIVE_CLASSES = `
    border-amber-500/70

    ring-1 ring-inset
    ring-amber-500/15

    dark:border-amber-400/60
    dark:ring-amber-400/15
`;


// =========================================================
// MOBILE FCOIN INACTIVE STYLES
// =========================================================

const MOBILE_COIN_INACTIVE_CLASSES = `
    border-amber-400/35

    hover:border-amber-400/70

    dark:border-amber-400/25
    dark:hover:border-amber-400/50
`;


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
    //
    // Prevent overlapping dropdowns.
    // =====================================================

    const closeNavbarPopovers = useCallback(
        () => {
            if (typeof setOpenUserMenu === "function") {
                setOpenUserMenu(false);
            }

            if (typeof setOpenNotifications === "function") {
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

    const setNotificationsExclusive = useCallback(
        (nextValue) => {
            if (typeof setOpenUserMenu === "function") {
                setOpenUserMenu(false);
            }

            if (typeof setOpenNotifications === "function") {
                setOpenNotifications(nextValue);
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

            if (typeof toggleWinterSettings === "function") {
                toggleWinterSettings();
            }
        },
        [
            closeNavbarPopovers,
            toggleWinterSettings,
        ]
    );


    // =====================================================
    // SHARED PAGE NAVIGATION
    //
    // Used by:
    // - FCoin wallet
    // - Universal Event Gift
    //
    // Close active popovers and sidebars before navigation.
    //
    // Does not change FCoin balance.
    // Does not claim rewards.
    // Does not create additional API requests.
    // =====================================================

    const handlePageNavigate = useCallback(
        () => {
            closeNavbarPopovers();

            if (
                winterSettingsOpen &&
                typeof toggleWinterSettings === "function"
            ) {
                toggleWinterSettings();
            }

            if (
                isMobileMenuOpen &&
                typeof toggleMobileMenu === "function"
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
    // FCOIN WALLET NAVIGATION
    // =====================================================

    const handleFCoinNavigate = useCallback(
        (event) => {
            // Preserve opening links in another tab
            // without closing the current page menus.

            if (
                event?.defaultPrevented ||
                event?.metaKey ||
                event?.ctrlKey ||
                event?.shiftKey ||
                event?.altKey ||
                (
                    typeof event?.button === "number" &&
                    event.button !== 0
                )
            ) {
                return;
            }

            handlePageNavigate();
        },
        [handlePageNavigate]
    );


    // =====================================================
    // EVENT GIFT NAVIGATION
    //
    // Preserve the existing Event Gift behavior.
    // =====================================================

    const handleEventGiftNavigate = useCallback(
        () => {
            handlePageNavigate();
        },
        [handlePageNavigate]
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

            {/* =============================================
                FCOIN WALLET
            ============================================= */}

            {isLoggedIn && (
                <>

                    {/* =====================================
                        MOBILE FCOIN — ICON ONLY

                        Below 640px.
                    ===================================== */}

                    <NavLink
                        to={FCOIN_WALLET_PATH}

                        end

                        onClick={handleFCoinNavigate}

                        aria-label="FCoin hamyonini ochish"

                        title="FCoin hamyoni"

                        className={({ isActive }) => `
                            ${MOBILE_COIN_CLASSES}

                            ${isActive
                                ? MOBILE_COIN_ACTIVE_CLASSES
                                : MOBILE_COIN_INACTIVE_CLASSES}
                        `}
                    >
                        {({ isActive }) => (
                            <>
                                <img
                                    src={FCoinIcon}

                                    alt=""

                                    draggable={false}
                                    decoding="async"

                                    width={27}
                                    height={27}

                                    className="
                                        relative z-10

                                        h-[25px] w-[25px]

                                        select-none
                                        object-contain

                                        transition-transform
                                        duration-200

                                        group-hover/fcoin-mobile:scale-105

                                        motion-reduce:transform-none
                                        motion-reduce:transition-none
                                    "
                                />

                                {/* Active wallet indicator */}

                                {isActive && (
                                    <span
                                        aria-hidden="true"

                                        className="
                                            pointer-events-none
                                            absolute bottom-[2px]
                                            left-1/2

                                            h-[2px] w-3
                                            -translate-x-1/2

                                            rounded-full

                                            bg-amber-500
                                            dark:bg-amber-300
                                        "
                                    />
                                )}
                            </>
                        )}
                    </NavLink>


                    {/* =====================================
                        TABLET / DESKTOP

                        Original FCoin image and balance.

                        From 640px.
                    ===================================== */}

                    <div
                        className="
                            hidden shrink-0
                            sm:flex
                        "
                    >
                        <NavbarCoin
                            coins={user?.coins ?? 0}

                            onNavigate={handleFCoinNavigate}
                        />
                    </div>

                </>
            )}


            {/* =============================================
                UNIVERSAL EVENT GIFT

                Preserve the existing event component,
                API integration and countdown logic.

                On narrow phones Events remains available
                through MobileNavbarSidebar.
            ============================================= */}

            <div
                className="
                    relative hidden shrink-0
                    items-center justify-center

                    min-[640px]:flex
                "
            >
                <NavbarEventGiftButton
                    isLoggedIn={isLoggedIn}

                    onNavigate={handleEventGiftNavigate}
                />
            </div>


            {/* =============================================
                LIGHT / DARK MODE
            ============================================= */}

            <div
                className="
                    relative hidden shrink-0
                    items-center justify-center

                    min-[390px]:flex
                "
            >
                <ThemeToggle />
            </div>


            {/* =============================================
                WINTER EXPERIENCE
            ============================================= */}

            <div
                className="
                    relative flex shrink-0
                    items-center justify-center
                "
            >
                <WinterExperienceButton
                    isOpen={winterSettingsOpen}

                    onClick={handleWinterToggle}
                />
            </div>


            {/* =============================================
                AUTHENTICATED USER ACTIONS
            ============================================= */}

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

                        openUserMenu={openUserMenu}

                        setOpenUserMenu={setOpenUserMenu}

                        setOpenNotifications={
                            setOpenNotifications
                        }

                        userMenuRef={userMenuRef}

                        handleLogout={handleLogout}
                    />

                </>
            ) : (

                /* =========================================
                    GUEST LOGIN BUTTON
                ========================================= */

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
                            motion-reduce:transition-none
                        "
                    />

                    <span
                        className="
                            hidden whitespace-nowrap

                            font-semibold

                            sm:inline
                        "
                    >
                        Kirish
                    </span>

                </Link>

            )}


            {/* =============================================
                MOBILE NAVIGATION
            ============================================= */}

            <button
                type="button"

                onClick={toggleMobileMenu}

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

                    h-10 w-10 shrink-0

                    items-center justify-center

                    overflow-hidden
                    rounded-xl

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

                {/* =========================================
                    HOVER EFFECT
                ========================================= */}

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

                        motion-reduce:transition-none
                    "
                />


                {/* =========================================
                    MENU / CLOSE ICON
                ========================================= */}

                <span
                    className="
                        relative z-10

                        flex items-center
                        justify-center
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
// src/components/MobileNavbarSidebar.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useRef,
} from "react";

import {
    Link,
    useLocation,
} from "react-router-dom";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    Bug,
    ChevronRight,
    Coins,
    Gem,
    LogIn,
    LogOut,
    ShieldCheck,
    UserCircle,
    X,
} from "lucide-react";

import NavbarFramedAvatar
    from "./navbar/NavbarFramedAvatar";

import {
    FCOIN_WALLET_PATH,
} from "./navbar/NavbarCoin";

import UserImage from "../assests/userImage.jpeg";
import FCoinImage from "../assests/coin/fcoin.png";

import {
    formatCompactNumber,
    formatFullNumber,
} from "../utils/formatCompactNumber";

// =========================================================
// ASSETS
// =========================================================

const FSocietyLogo = "/images/logo/f_society-navbar.webp";

// =========================================================
// ANIMATION VARIANTS
// =========================================================

const sidebarVariants = {
    hidden: {
        x: "-100%",
    },

    visible: {
        x: 0,
        transition: {
            duration: 0.24,
            ease: [0.22, 1, 0.36, 1],
        },
    },

    exit: {
        x: "-100%",
        transition: {
            duration: 0.18,
            ease: "easeInOut",
        },
    },
};

const backdropVariants = {
    hidden: {
        opacity: 0,
    },

    visible: {
        opacity: 1,
        transition: {
            duration: 0.18,
        },
    },

    exit: {
        opacity: 0,
        transition: {
            duration: 0.15,
        },
    },
};

const reducedSidebarVariants = {
    hidden: {
        opacity: 0,
    },

    visible: {
        opacity: 1,
        transition: {
            duration: 0,
        },
    },

    exit: {
        opacity: 0,
        transition: {
            duration: 0,
        },
    },
};

// =========================================================
// SHARED STYLES
// =========================================================

const NAV_ITEM_CLASS = `
    group flex min-h-11 w-full min-w-0
    items-center gap-2.5

    rounded-xl border px-2.5 py-1.5

    text-left text-[12px] font-bold

    transition-[background-color,border-color,color]
    duration-200

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-indigo-500

    motion-reduce:transition-none
`;

const INACTIVE_ITEM_CLASS = `
    border-transparent text-slate-600

    hover:border-slate-200
    hover:bg-white/80
    hover:text-indigo-700

    dark:text-slate-300
    dark:hover:border-white/[0.09]
    dark:hover:bg-white/[0.055]
    dark:hover:text-indigo-300
`;

const ACTIVE_ITEM_CLASS = `
    border-indigo-400/30
    bg-indigo-500/[0.10]
    text-indigo-700

    dark:border-indigo-400/25
    dark:bg-indigo-500/[0.14]
    dark:text-indigo-300
`;

const WALLET_ACTIVE_CLASS = `
    border-amber-400/35
    bg-amber-500/10
    text-amber-700

    dark:border-amber-400/25
    dark:bg-amber-400/[0.10]
    dark:text-amber-300
`;

const SECTION_LABEL_CLASS = `
    mb-1.5 px-2

    font-mono text-[10px] font-bold
    uppercase tracking-[0.18em]

    text-slate-500 dark:text-slate-400
`;

const ITEM_ICON_CLASS = `
    grid h-9 w-9 shrink-0 place-items-center
    rounded-lg border
`;

const DEFAULT_ICON_CLASS = `
    border-slate-200 bg-white/80

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
`;

const FRAME_ICON_CLASS = `
    border-violet-300/30
    bg-violet-500/10
    text-violet-600

    dark:border-violet-400/20
    dark:text-violet-300
`;

const WALLET_ICON_CLASS = `
    border-amber-300/40
    bg-amber-50 text-amber-700

    dark:border-amber-400/15
    dark:bg-amber-400/[0.06]
    dark:text-amber-300
`;

// =========================================================
// PATH HELPERS
// =========================================================

function normalizePath(path) {
    if (
        typeof path !== "string" ||
        !path.trim()
    ) {
        return "/";
    }

    return path.replace(/\/+$/, "") || "/";
}

function isWalletPath(path) {
    const normalized = normalizePath(path);

    return (
        normalized === FCOIN_WALLET_PATH ||
        normalized === "/fcoin-history"
    );
}

function resolveActivePath(pathname, path) {
    const current = normalizePath(pathname);
    const target = normalizePath(path);

    if (target === "/") {
        return current === "/";
    }

    return (
        current === target ||
        current.startsWith(`${target}/`)
    );
}

// =========================================================
// NAVIGATION DEDUPLICATION
//
// FCoin remains available in the Account section.
// Community Tree and Events are preserved.
// =========================================================

function getVisibleNavigation(navLinks) {
    if (!Array.isArray(navLinks)) {
        return [];
    }

    const seen = new Set();

    return navLinks.filter((link) => {
        if (
            !link ||
            typeof link.path !== "string" ||
            !link.path.trim()
        ) {
            return false;
        }

        const path = normalizePath(link.path);

        if (
            isWalletPath(path) ||
            seen.has(path)
        ) {
            return false;
        }

        seen.add(path);

        return true;
    });
}

// =========================================================
// REUSABLE NAVIGATION ITEM
// =========================================================

const SidebarNavigationItem = memo(
    function SidebarNavigationItem({
        path,
        label,
        Icon,
        active = false,
        uppercase = false,
        wallet = false,
        iconClassName = "",
        onNavigate,
    }) {
        const activeClass = wallet
            ? WALLET_ACTIVE_CLASS
            : ACTIVE_ITEM_CLASS;

        const iconStyle = iconClassName ||
            (
                active
                    ? "border-indigo-400/20 bg-indigo-500/10"
                    : DEFAULT_ICON_CLASS
            );

        return (
            <Link
                to={path}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`
                    ${NAV_ITEM_CLASS}
                    ${active
                        ? activeClass
                        : INACTIVE_ITEM_CLASS}
                `}
            >
                <span
                    aria-hidden="true"
                    className={`
                        ${ITEM_ICON_CLASS}
                        ${iconStyle}
                    `}
                >
                    {Icon && (
                        <Icon
                            size={18}
                            aria-hidden="true"
                        />
                    )}
                </span>

                <span
                    className={`
                        min-w-0 flex-1 break-words

                        ${uppercase
                            ? "uppercase tracking-[0.05em]"
                            : ""}
                    `}
                >
                    {label}
                </span>

                <ChevronRight
                    size={15}
                    aria-hidden="true"
                    className="
                        shrink-0 text-slate-400
                        dark:text-slate-500
                    "
                />
            </Link>
        );
    }
);

// =========================================================
// SIDEBAR BRAND
// =========================================================

const SidebarBrand = memo(function SidebarBrand({
    closeButtonRef,
    onClose,
}) {
    return (
        <div
            className="
                relative z-10 flex min-w-0
                items-center justify-between gap-2
            "
        >
            <Link
                to="/"
                onClick={onClose}
                aria-label="FSociety bosh sahifasi"
                className="
                    group/brand flex min-w-0 flex-1
                    items-center gap-2.5 rounded-xl

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-indigo-500
                "
            >
                <span
                    className="
                        grid h-11 w-11 shrink-0
                        place-items-center rounded-xl

                        border border-indigo-200/80
                        bg-white/90

                        dark:border-indigo-400/20
                        dark:bg-[#111b2c]
                    "
                >
                    <img
                        src={FSocietyLogo}
                        alt=""
                        width={38}
                        height={38}
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        className="h-9 w-9 object-contain"
                    />
                </span>

                <span className="flex min-w-0 flex-col">
                    <span
                        id="fsociety-mobile-menu-title"
                        className="
                            truncate text-[21px]
                            font-black tracking-[-0.055em]

                            text-slate-950 dark:text-white
                        "
                    >
                        F
                        <span
                            className="
                                text-indigo-600
                                dark:text-indigo-400
                            "
                        >
                            Society
                        </span>
                    </span>

                    <span
                        className="
                            font-mono text-[9px]
                            font-bold uppercase
                            tracking-[0.14em]

                            text-cyan-700
                            dark:text-cyan-400
                        "
                    >
                        Fix Society
                    </span>
                </span>
            </Link>

            <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Menyuni yopish"
                className="
                    grid h-10 w-10 shrink-0
                    place-items-center rounded-xl

                    border border-slate-200
                    bg-white/80 text-slate-600

                    transition-colors
                    hover:bg-slate-100

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-indigo-500

                    dark:border-white/[0.09]
                    dark:bg-white/[0.05]
                    dark:text-slate-300
                    dark:hover:bg-white/[0.09]

                    motion-reduce:transition-none
                "
            >
                <X
                    size={19}
                    strokeWidth={2}
                    aria-hidden="true"
                />
            </button>
        </div>
    );
});

// =========================================================
// SIDEBAR USER CARD
// =========================================================

const SidebarUserCard = memo(function SidebarUserCard({
    user,
    avatarUrl,
    username,
    userLevel,
    compactCoins,
    fullCoins,
    walletActive,
    onNavigate,
}) {
    return (
        <div
            className="
                relative z-10 mt-3 flex min-w-0
                items-center gap-3

                rounded-xl border border-slate-200/80
                bg-white/80 p-3

                dark:border-white/[0.08]
                dark:bg-white/[0.035]
            "
        >
            {/* Equipped profile frame */}

            <div
                className="
                    relative flex h-11 w-11 shrink-0
                    items-center justify-center
                    overflow-visible
                "
            >
                <NavbarFramedAvatar
                    username={user?.username}
                    avatarUrl={avatarUrl || UserImage}
                    size="menu"
                />
            </div>

            {/* User details */}

            <div className="min-w-0 flex-1">
                <p
                    className="
                        truncate text-[14px] font-bold
                        text-slate-900 dark:text-white
                    "
                >
                    @{username}
                </p>

                <div
                    className="
                        mt-1 flex min-w-0 flex-wrap
                        items-center gap-x-2 gap-y-1

                        text-[10px] font-semibold
                    "
                >
                    <span
                        className="
                            min-w-0 truncate uppercase
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {userLevel}
                    </span>

                    <span
                        aria-hidden="true"
                        className="
                            shrink-0 text-slate-300
                            dark:text-slate-600
                        "
                    >
                        /
                    </span>

                    {/* Clickable FCoin balance */}

                    <Link
                        to={FCOIN_WALLET_PATH}
                        onClick={onNavigate}
                        aria-current={
                            walletActive ? "page" : undefined
                        }
                        title={`${fullCoins} FCoin — Hamyonni ochish`}
                        aria-label={
                            `FCoin hamyoni. Balans: ${fullCoins} FCoin`
                        }
                        className={`
                            inline-flex min-w-0 shrink-0
                            items-center gap-1

                            rounded-md border px-1.5 py-1

                            text-amber-700
                            dark:text-amber-300

                            transition-colors
                            hover:border-amber-400/40
                            hover:bg-amber-500/10

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-amber-500

                            motion-reduce:transition-none

                            ${walletActive
                                ? `
                                    border-amber-500/30
                                    bg-amber-500/10
                                `
                                : `
                                    border-transparent
                                    bg-amber-500/[0.05]
                                `}
                        `}
                    >
                        <img
                            src={FCoinImage}
                            alt=""
                            aria-hidden="true"
                            decoding="async"
                            draggable={false}
                            className="
                                h-3.5 w-3.5 shrink-0
                                object-contain select-none
                            "
                        />

                        <span className="tabular-nums">
                            {compactCoins}
                        </span>
                    </Link>
                </div>
            </div>
        </div>
    );
});

// =========================================================
// PRIMARY NAVIGATION
// =========================================================

const SidebarMainNavigation = memo(
    function SidebarMainNavigation({
        navLinks,
        pathname,
        isActive,
        onNavigate,
    }) {
        const visibleLinks =
            getVisibleNavigation(navLinks);

        return (
            <nav aria-label="Mobil navigatsiya">
                <p className={SECTION_LABEL_CLASS}>
                    Navigation
                </p>

                <div className="space-y-0.5">
                    {visibleLinks.map((link) => {
                        const active =
                            typeof isActive === "function"
                                ? Boolean(isActive(link.path))
                                : resolveActivePath(
                                    pathname,
                                    link.path
                                );

                        return (
                            <SidebarNavigationItem
                                key={normalizePath(link.path)}
                                path={link.path}
                                label={link.text}
                                Icon={link.Icon}
                                active={active}
                                uppercase
                                onNavigate={onNavigate}
                            />
                        );
                    })}
                </div>
            </nav>
        );
    }
);

// =========================================================
// ACCOUNT NAVIGATION
// =========================================================

const SidebarAccountNavigation = memo(
    function SidebarAccountNavigation({
        pathname,
        profilePath,
        onNavigate,
    }) {
        return (
            <section
                aria-label="Hisob menyusi"
                className="mt-4"
            >
                <p className={SECTION_LABEL_CLASS}>
                    Account
                </p>

                <div className="space-y-0.5">
                    {/* Profile */}

                    <SidebarNavigationItem
                        path={profilePath}
                        label="Profilim"
                        Icon={UserCircle}
                        active={
                            resolveActivePath(
                                pathname,
                                profilePath
                            )
                        }
                        iconClassName={DEFAULT_ICON_CLASS}
                        onNavigate={onNavigate}
                    />

                    {/* My frames */}

                    <SidebarNavigationItem
                        path="/frames/my"
                        label="Ramkalarim"
                        Icon={Gem}
                        active={
                            resolveActivePath(
                                pathname,
                                "/frames/my"
                            )
                        }
                        iconClassName={FRAME_ICON_CLASS}
                        onNavigate={onNavigate}
                    />

                    {/* My problems */}

                    <SidebarNavigationItem
                        path="/my-problems"
                        label="Mening muammolarim"
                        Icon={Bug}
                        active={
                            resolveActivePath(
                                pathname,
                                "/my-problems"
                            )
                        }
                        iconClassName={DEFAULT_ICON_CLASS}
                        onNavigate={onNavigate}
                    />

                    {/* Unified FCoin wallet */}

                    <SidebarNavigationItem
                        path={FCOIN_WALLET_PATH}
                        label="FCoin hamyoni"
                        Icon={Coins}
                        wallet
                        active={isWalletPath(pathname)}
                        iconClassName={WALLET_ICON_CLASS}
                        onNavigate={onNavigate}
                    />
                </div>
            </section>
        );
    }
);

// =========================================================
// COMMUNITY STATUS
// =========================================================

const SidebarCommunityStatus = memo(
    function SidebarCommunityStatus() {
        return (
            <div
                className="
                    mt-4 flex items-center gap-2
                    rounded-xl border border-slate-200/80
                    bg-white/55 px-3 py-2.5

                    dark:border-white/[0.07]
                    dark:bg-white/[0.025]
                "
            >
                <ShieldCheck
                    size={14}
                    aria-hidden="true"
                    className="
                        shrink-0 text-emerald-600
                        dark:text-emerald-400
                    "
                />

                <span
                    className="
                        font-mono text-[10px]
                        font-semibold

                        text-slate-500 dark:text-slate-400
                    "
                >
                    FSOCIETY://COMMUNITY
                </span>
            </div>
        );
    }
);

// =========================================================
// SIDEBAR FOOTER
// =========================================================

const SidebarFooter = memo(function SidebarFooter({
    isLoggedIn,
    onLogout,
    onNavigate,
}) {
    return (
        <div
            className="
                shrink-0 border-t border-slate-200/80
                bg-white/60 px-4 py-3

                dark:border-white/[0.07]
                dark:bg-black/[0.12]
            "
        >
            {isLoggedIn ? (
                <button
                    type="button"
                    onClick={onLogout}
                    className="
                        flex min-h-11 w-full
                        items-center justify-center gap-2

                        rounded-xl border border-red-400/25
                        bg-red-500/[0.07] px-4 py-2.5

                        text-[12px] font-bold text-red-700

                        transition-colors
                        hover:border-red-400/40
                        hover:bg-red-500/[0.12]

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-red-500

                        dark:border-red-400/15
                        dark:text-red-300
                        dark:hover:bg-red-400/[0.10]

                        motion-reduce:transition-none
                    "
                >
                    <LogOut
                        size={17}
                        aria-hidden="true"
                    />

                    Tizimdan chiqish
                </button>
            ) : (
                <Link
                    to="/login"
                    onClick={onNavigate}
                    className="
                        flex min-h-11 w-full
                        items-center justify-center gap-2

                        rounded-xl bg-gradient-to-r
                        from-indigo-600 to-violet-600
                        px-4 py-2.5

                        text-[12px] font-bold text-white

                        transition-colors
                        hover:from-indigo-500
                        hover:to-violet-500

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-indigo-500

                        motion-reduce:transition-none
                    "
                >
                    <LogIn
                        size={17}
                        aria-hidden="true"
                    />

                    Tizimga kirish
                </Link>
            )}
        </div>
    );
});

// =========================================================
// MAIN MOBILE NAVBAR SIDEBAR
// =========================================================

function MobileNavbarSidebar({
    isOpen = false,
    setIsOpen,
    navLinks = [],
    isActive,
    isLoggedIn = false,
    user = null,
    avatarUrl = "",
    handleLogout,
}) {
    const location = useLocation();
    const reduceMotion = useReducedMotion();

    // =====================================================
    // REFS
    // =====================================================

    const sidebarRef = useRef(null);
    const closeButtonRef = useRef(null);

    // =====================================================
    // USER DATA
    // =====================================================

    const username = user?.username || "user";

    const userLevel =
        user?.skill_level ||
        user?.level ||
        "developer";

    const coins = user?.coins ?? 0;

    const compactCoins = formatCompactNumber(coins);
    const fullCoins = formatFullNumber(coins);

    const profilePath =
        `/${encodeURIComponent(username)}/profile`;

    const walletActive =
        isWalletPath(location.pathname);

    // =====================================================
    // CLOSE SIDEBAR
    // =====================================================

    const closeSidebar = useCallback(() => {
        if (typeof setIsOpen === "function") {
            setIsOpen(false);
        }
    }, [setIsOpen]);

    // =====================================================
    // LOGOUT
    // =====================================================

    const onLogout = useCallback(() => {
        closeSidebar();

        if (typeof handleLogout === "function") {
            handleLogout();
        }
    }, [
        closeSidebar,
        handleLogout,
    ]);

    // =====================================================
    // BODY SCROLL LOCK AND ACCESSIBILITY
    // =====================================================

    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        const previousOverflow =
            document.body.style.overflow;

        const previousFocus =
            document.activeElement;

        document.body.style.overflow = "hidden";

        const frame = window.requestAnimationFrame(() => {
            closeButtonRef.current?.focus({
                preventScroll: true,
            });
        });

        // ================================================
        // KEYBOARD CONTROLS
        // ================================================

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                closeSidebar();
                return;
            }

            if (event.key !== "Tab") {
                return;
            }

            const panel = sidebarRef.current;

            if (!panel) {
                return;
            }

            const focusable = Array.from(
                panel.querySelectorAll(
                    'a[href], button:not([disabled]), ' +
                    'input:not([disabled]), ' +
                    'select:not([disabled]), ' +
                    'textarea:not([disabled]), ' +
                    '[tabindex]:not([tabindex="-1"])'
                )
            ).filter((element) => (
                element.getClientRects().length > 0 &&
                element.getAttribute("aria-hidden") !== "true"
            ));

            if (focusable.length === 0) {
                event.preventDefault();
                panel.focus();
                return;
            }

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            const active = document.activeElement;

            if (event.shiftKey) {
                if (
                    active === first ||
                    !panel.contains(active)
                ) {
                    event.preventDefault();
                    last.focus();
                }
            } else if (
                active === last ||
                !panel.contains(active)
            ) {
                event.preventDefault();
                first.focus();
            }
        };

        // ================================================
        // CLOSE WHEN RESIZING TO DESKTOP
        // ================================================

        const handleResize = () => {
            if (window.innerWidth >= 1024) {
                closeSidebar();
            }
        };

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        window.addEventListener(
            "resize",
            handleResize
        );

        handleResize();

        // ================================================
        // CLEANUP AND FOCUS RESTORATION
        // ================================================

        return () => {
            window.cancelAnimationFrame(frame);

            document.body.style.overflow =
                previousOverflow;

            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

            window.removeEventListener(
                "resize",
                handleResize
            );

            if (
                previousFocus &&
                previousFocus.isConnected &&
                typeof previousFocus.focus === "function"
            ) {
                previousFocus.focus({
                    preventScroll: true,
                });
            }
        };
    }, [
        isOpen,
        closeSidebar,
    ]);

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* BACKDROP */}

                    <motion.button
                        type="button"
                        aria-label="Mobil menyuni yopish"
                        tabIndex={-1}
                        onClick={closeSidebar}

                        initial="hidden"
                        animate="visible"
                        exit="exit"

                        variants={
                            reduceMotion
                                ? reducedSidebarVariants
                                : backdropVariants
                        }

                        className="
                            fixed inset-0 z-[80]
                            cursor-default

                            bg-slate-950/55
                            dark:bg-black/75

                            lg:hidden
                        "
                    />

                    {/* SIDEBAR PANEL */}

                    <motion.aside
                        ref={sidebarRef}
                        id="fsociety-mobile-navigation"

                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="fsociety-mobile-menu-title"
                        tabIndex={-1}

                        initial="hidden"
                        animate="visible"
                        exit="exit"

                        variants={
                            reduceMotion
                                ? reducedSidebarVariants
                                : sidebarVariants
                        }

                        className="
                            fixed left-0 top-0 z-[90]

                            flex h-screen h-[100dvh]
                            w-[88vw] max-w-[360px]
                            flex-col overflow-hidden

                            border-r border-[#d5deeb]
                            bg-[#f5f8ff]

                            shadow-[20px_0_65px_rgba(30,41,59,0.15)]

                            outline-none

                            dark:border-cyan-400/10
                            dark:bg-[#080d18]

                            dark:shadow-[25px_0_80px_rgba(0,0,0,0.65)]

                            lg:hidden
                        "
                    >
                        {/* SIDEBAR HEADER */}

                        <div
                            className="
                                relative shrink-0 overflow-hidden

                                border-b border-slate-200/80
                                bg-white/65 px-4 pb-3 pt-4

                                dark:border-white/[0.07]
                                dark:bg-white/[0.025]
                            "
                        >
                            {/* Background glow */}

                            <span
                                aria-hidden="true"
                                className="
                                    pointer-events-none absolute

                                    -right-12 -top-12
                                    h-36 w-36 rounded-full

                                    bg-cyan-400/[0.10]
                                    blur-2xl

                                    dark:bg-cyan-400/[0.12]
                                "
                            />

                            <SidebarBrand
                                closeButtonRef={closeButtonRef}
                                onClose={closeSidebar}
                            />

                            {isLoggedIn && (
                                <SidebarUserCard
                                    user={user}
                                    avatarUrl={avatarUrl}
                                    username={username}
                                    userLevel={userLevel}
                                    compactCoins={compactCoins}
                                    fullCoins={fullCoins}
                                    walletActive={walletActive}
                                    onNavigate={closeSidebar}
                                />
                            )}
                        </div>

                        {/* SCROLLABLE CONTENT */}

                        <div
                            className="
                                min-h-0 flex-1

                                overflow-x-hidden
                                overflow-y-auto
                                overscroll-contain

                                px-3 py-3
                            "
                        >
                            <SidebarMainNavigation
                                navLinks={navLinks}
                                pathname={location.pathname}
                                isActive={isActive}
                                onNavigate={closeSidebar}
                            />

                            {isLoggedIn && (
                                <SidebarAccountNavigation
                                    pathname={location.pathname}
                                    profilePath={profilePath}
                                    onNavigate={closeSidebar}
                                />
                            )}

                            <SidebarCommunityStatus />
                        </div>

                        {/* SIDEBAR FOOTER */}

                        <SidebarFooter
                            isLoggedIn={isLoggedIn}
                            onLogout={onLogout}
                            onNavigate={closeSidebar}
                        />
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}

export default memo(MobileNavbarSidebar);
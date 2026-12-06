// src/components/navbar/NavbarLinks.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    Link,
    useLocation,
} from "react-router-dom";

import {
    ChevronDown,
    ChevronRight,
    Ellipsis,
    Sparkles,
    TreePine,
} from "lucide-react";

import {
    MAIN_NAV_LINKS,
    MORE_NAV_LINKS,
} from "./navConfig";


// =========================================================
// FSOCIETY — RESPONSIVE DESKTOP NAVIGATION
// =========================================================
//
// Features:
//
// - Primary navigation links
// - More dropdown
// - Active route indication
// - Nested route support
// - Responsive icon navigation
// - Dark and light mode
// - Outside click detection
// - Escape key support
// - Focus management
// - Route change detection
// - Reduced motion support
// - Existing Community Tree compatibility
//
// Breakpoints:
//
// Below 1024px:
// MobileNavbarSidebar handles navigation.
//
// 1024px — 1799px:
// Compact primary navigation icons.
//
// 1800px and above:
// Primary navigation icons and labels.
//
// =========================================================


// =========================================================
// CONSTANTS
// =========================================================

const COMMUNITY_TREE_PATH = "/community-tree";


// =========================================================
// NORMALIZE PATH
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


// =========================================================
// SHARED ACTIVE LINK CLASSES
// =========================================================

const ACTIVE_LINK_CLASSES = `
    border-transparent

    bg-indigo-500/[0.11]
    text-indigo-700

    shadow-[inset_0_0_0_1px_rgba(79,70,229,.16)]

    dark:bg-indigo-500/15
    dark:text-indigo-300
`;


// =========================================================
// SHARED INACTIVE LINK CLASSES
// =========================================================

const INACTIVE_LINK_CLASSES = `
    border-transparent

    text-slate-600

    hover:bg-white
    hover:text-indigo-700

    dark:text-slate-400

    dark:hover:bg-white/[0.07]
    dark:hover:text-indigo-300
`;


// =========================================================
// PRIMARY NAVBAR LINK
// =========================================================

const NavbarPrimaryLink = memo(
    function NavbarPrimaryLink({
        link,
        active = false,
        onNavigate,
    }) {

        const {
            path,
            text,
            Icon,
        } = link;


        // =================================================
        // COMMUNITY TREE COMPATIBILITY
        // =================================================

        const isCommunityTree =
            normalizePath(path) ===
            COMMUNITY_TREE_PATH;

        const LinkIcon =
            isCommunityTree
                ? TreePine
                : Icon;

        const label =
            isCommunityTree
                ? "Community Tree — Yangi yil archasi"
                : text;


        // =================================================
        // ACTIVE STYLING
        // =================================================

        const activeClasses = isCommunityTree
            ? `
                border-emerald-400/50

                bg-emerald-500/[0.14]
                text-emerald-700

                shadow-[inset_0_0_0_1px_rgba(16,185,129,.12)]

                dark:text-emerald-300
            `
            : ACTIVE_LINK_CLASSES;


        // =================================================
        // INACTIVE STYLING
        // =================================================

        const inactiveClasses = isCommunityTree
            ? `
                border-emerald-500/20

                bg-emerald-500/[0.065]
                text-emerald-700

                hover:border-emerald-400/50
                hover:bg-emerald-500/[0.13]

                dark:text-emerald-300
            `
            : INACTIVE_LINK_CLASSES;


        // =================================================
        // RENDER
        // =================================================

        return (
            <Link
                to={path}

                onClick={onNavigate}

                title={label}

                aria-label={label}

                aria-current={
                    active
                        ? "page"
                        : undefined
                }

                className={`
                    group/nav relative

                    inline-flex
                    h-9 shrink-0

                    items-center justify-center

                    gap-0
                    min-[1800px]:gap-2

                    whitespace-nowrap

                    rounded-xl border

                    px-2.5

                    min-[1800px]:h-10
                    min-[1800px]:px-3

                    text-[11px]
                    font-bold uppercase
                    tracking-[0.07em]

                    outline-none

                    transition-[background-color,color,border-color,box-shadow]
                    duration-200

                    focus-visible:ring-2
                    focus-visible:ring-indigo-500

                    dark:focus-visible:ring-indigo-400

                    motion-reduce:transition-none

                    ${
                        active
                            ? activeClasses
                            : inactiveClasses
                    }
                `}
            >

                {/* =========================================
                    LINK ICON
                ========================================= */}

                {LinkIcon && (
                    <LinkIcon
                        size={
                            isCommunityTree
                                ? 21
                                : 17
                        }

                        strokeWidth={
                            isCommunityTree
                                ? 2.3
                                : 2
                        }

                        aria-hidden="true"

                        className={`
                            shrink-0

                            transition-transform
                            duration-200

                            group-hover/nav:scale-110

                            motion-reduce:transform-none

                            ${
                                isCommunityTree
                                    ? "drop-shadow-[0_0_5px_rgba(16,185,129,.3)]"
                                    : ""
                            }
                        `}
                    />
                )}


                {/* =========================================
                    COMMUNITY TREE SPARKLE
                ========================================= */}

                {isCommunityTree && (
                    <Sparkles
                        size={9}

                        strokeWidth={2}

                        aria-hidden="true"

                        className="
                            absolute
                            -right-0.5 -top-0.5

                            text-amber-500
                            dark:text-amber-300
                        "
                    />
                )}


                {/* =========================================
                    LINK LABEL
                ========================================= */}

                {!isCommunityTree && (
                    <span
                        className="
                            hidden
                            min-[1800px]:inline

                            font-semibold
                            leading-none
                        "
                    >
                        {text}
                    </span>
                )}


                {/* =========================================
                    ACTIVE INDICATOR
                ========================================= */}

                {active && (
                    <span
                        aria-hidden="true"

                        className={`
                            absolute bottom-[2px]
                            left-1/2

                            h-[2px] w-4

                            -translate-x-1/2

                            rounded-full

                            ${
                                isCommunityTree
                                    ? "bg-emerald-500 dark:bg-emerald-300"
                                    : "bg-indigo-500 dark:bg-indigo-400"
                            }
                        `}
                    />
                )}

            </Link>
        );
    }
);


// =========================================================
// MORE DROPDOWN ITEM
// =========================================================

const NavbarMoreItem = memo(
    function NavbarMoreItem({
        link,
        active = false,
        onNavigate,
    }) {

        const {
            path,
            text,
            description,
            Icon,
            iconClassName,
        } = link;

        return (
            <Link
                to={path}

                onClick={onNavigate}

                aria-current={
                    active
                        ? "page"
                        : undefined
                }

                className={`
                    group/more-item

                    flex w-full min-w-0
                    items-center gap-3

                    rounded-xl border

                    px-2.5 py-2.5

                    outline-none

                    transition-colors
                    duration-200

                    focus-visible:ring-2
                    focus-visible:ring-indigo-500

                    motion-reduce:transition-none

                    ${
                        active
                            ? `
                                border-indigo-200/80

                                bg-indigo-50

                                dark:border-indigo-500/20
                                dark:bg-indigo-500/10
                            `
                            : `
                                border-transparent

                                hover:border-slate-200/70
                                hover:bg-slate-100/80

                                dark:hover:border-white/[0.06]
                                dark:hover:bg-white/[0.045]
                            `
                    }
                `}
            >

                {/* =========================================
                    ITEM ICON
                ========================================= */}

                <span
                    className={`
                        flex h-10 w-10 shrink-0

                        items-center justify-center

                        rounded-xl border

                        ${
                            iconClassName ||
                            `
                                border-slate-200
                                bg-slate-100
                                text-slate-600

                                dark:border-slate-700
                                dark:bg-slate-800
                                dark:text-slate-300
                            `
                        }
                    `}
                >

                    {Icon && (
                        <Icon
                            size={19}

                            strokeWidth={2}

                            aria-hidden="true"

                            className="
                                transition-transform
                                duration-200

                                group-hover/more-item:scale-110

                                motion-reduce:transform-none
                            "
                        />
                    )}

                </span>


                {/* =========================================
                    ITEM CONTENT
                ========================================= */}

                <span className="min-w-0 flex-1">

                    <span
                        className={`
                            block truncate

                            text-sm font-semibold

                            ${
                                active
                                    ? "text-indigo-700 dark:text-indigo-300"
                                    : "text-slate-800 dark:text-slate-100"
                            }
                        `}
                    >
                        {text}
                    </span>

                    {description && (
                        <span
                            className="
                                mt-0.5 block

                                break-words

                                text-[11px]
                                leading-relaxed

                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            {description}
                        </span>
                    )}

                </span>


                {/* =========================================
                    ACTIVE / NAVIGATION INDICATOR
                ========================================= */}

                {active ? (

                    <span
                        aria-hidden="true"

                        className="
                            h-2 w-2 shrink-0

                            rounded-full

                            bg-indigo-500

                            shadow-[0_0_8px_rgba(99,102,241,.35)]

                            dark:bg-indigo-400
                        "
                    />

                ) : (

                    <ChevronRight
                        size={15}

                        aria-hidden="true"

                        className="
                            shrink-0

                            text-slate-400

                            transition-transform
                            duration-200

                            group-hover/more-item:translate-x-0.5

                            dark:text-slate-500

                            motion-reduce:transform-none
                        "
                    />

                )}

            </Link>
        );
    }
);


// =========================================================
// MORE DROPDOWN
// =========================================================

const NavbarMoreDropdown = memo(
    function NavbarMoreDropdown({
        links,
        isActive,
        onNavigate,
    }) {

        const location = useLocation();

        const dropdownId = useId();


        // =================================================
        // LOCAL STATE
        // =================================================

        const [isOpen, setIsOpen] =
            useState(false);


        // =================================================
        // ELEMENT REFERENCES
        // =================================================

        const wrapperRef = useRef(null);

        const triggerRef = useRef(null);


        // =================================================
        // ACTIVE ROUTE CHECK
        // =================================================

        const hasActiveLink = links.some(
            (link) =>
                typeof isActive === "function" &&
                Boolean(
                    isActive(link.path)
                )
        );


        // =================================================
        // CLOSE DROPDOWN
        // =================================================

        const closeDropdown = useCallback(() => {

            setIsOpen(false);

        }, []);


        // =================================================
        // TOGGLE DROPDOWN
        // =================================================

        const toggleDropdown = useCallback(() => {

            setIsOpen(
                (previous) => !previous
            );

        }, []);


        // =================================================
        // NAVIGATION HANDLER
        // =================================================

        const handleNavigate = useCallback(
            (event) => {

                closeDropdown();

                if (
                    typeof onNavigate === "function"
                ) {
                    onNavigate(event);
                }

            },
            [
                closeDropdown,
                onNavigate,
            ]
        );


        // =================================================
        // CLOSE ON ROUTE CHANGE
        // =================================================

        useEffect(() => {

            closeDropdown();

        }, [
            location.key,
            closeDropdown,
        ]);


        // =================================================
        // OUTSIDE CLICK & KEYBOARD HANDLING
        // =================================================

        useEffect(() => {

            if (!isOpen) {
                return undefined;
            }


            // =============================================
            // POINTER OUTSIDE
            // =============================================

            const handlePointerDown = (event) => {

                const wrapper =
                    wrapperRef.current;

                if (
                    wrapper &&
                    event.target instanceof Node &&
                    !wrapper.contains(event.target)
                ) {
                    closeDropdown();
                }

            };


            // =============================================
            // ESCAPE KEY
            // =============================================

            const handleKeyDown = (event) => {

                if (event.key !== "Escape") {
                    return;
                }

                event.preventDefault();

                closeDropdown();

                triggerRef.current?.focus();

            };


            // =============================================
            // REGISTER EVENTS
            // =============================================

            document.addEventListener(
                "pointerdown",
                handlePointerDown
            );

            document.addEventListener(
                "keydown",
                handleKeyDown
            );


            // =============================================
            // CLEANUP
            // =============================================

            return () => {

                document.removeEventListener(
                    "pointerdown",
                    handlePointerDown
                );

                document.removeEventListener(
                    "keydown",
                    handleKeyDown
                );

            };

        }, [
            isOpen,
            closeDropdown,
        ]);


        // =================================================
        // FOCUS LEAVE HANDLER
        // =================================================

        const handleBlur = (event) => {

            const nextFocusedElement =
                event.relatedTarget;

            if (
                !nextFocusedElement ||
                !event.currentTarget.contains(
                    nextFocusedElement
                )
            ) {
                closeDropdown();
            }

        };


        // =================================================
        // RESPONSIVE DROPDOWN CLEANUP
        // =================================================
        //
        // Close desktop dropdown when navigation
        // switches to the mobile sidebar.
        //
        // =================================================

        useEffect(() => {

            if (
                typeof window.matchMedia !== "function"
            ) {
                return undefined;
            }

            const mediaQuery =
                window.matchMedia(
                    "(min-width: 1024px)"
                );

            const handleBreakpointChange = (event) => {

                if (!event.matches) {
                    closeDropdown();
                }

            };

            if (
                typeof mediaQuery.addEventListener ===
                "function"
            ) {
                mediaQuery.addEventListener(
                    "change",
                    handleBreakpointChange
                );

                return () => {

                    mediaQuery.removeEventListener(
                        "change",
                        handleBreakpointChange
                    );

                };
            }

            // Compatibility with older Safari.

            if (
                typeof mediaQuery.addListener ===
                "function"
            ) {
                mediaQuery.addListener(
                    handleBreakpointChange
                );

                return () => {

                    mediaQuery.removeListener(
                        handleBreakpointChange
                    );

                };
            }

            return undefined;

        }, [closeDropdown]);


        // =================================================
        // EMPTY DROPDOWN GUARD
        // =================================================

        if (links.length === 0) {
            return null;
        }


        // =================================================
        // RENDER
        // =================================================

        return (
            <div
                ref={wrapperRef}

                onBlur={handleBlur}

                className="
                    relative

                    flex shrink-0

                    items-center
                "
            >

                {/* =========================================
                    NAVIGATION DIVIDER
                ========================================= */}

                <span
                    aria-hidden="true"

                    className="
                        mx-1 h-5 w-px

                        shrink-0

                        bg-slate-200

                        dark:bg-white/[0.08]
                    "
                />


                {/* =========================================
                    MORE TRIGGER
                ========================================= */}

                <button
                    ref={triggerRef}

                    type="button"

                    onClick={toggleDropdown}

                    aria-label="Qo‘shimcha navigatsiya"

                    title="More — qo‘shimcha bo‘limlar"

                    aria-expanded={isOpen}

                    aria-controls={dropdownId}

                    className={`
                        group/more relative

                        inline-flex h-9 shrink-0

                        items-center justify-center

                        gap-1

                        whitespace-nowrap

                        rounded-xl border

                        px-2

                        min-[1800px]:h-10
                        min-[1800px]:gap-1.5
                        min-[1800px]:px-2.5

                        text-[11px] font-semibold

                        uppercase tracking-[0.07em]

                        outline-none

                        transition-colors duration-200

                        focus-visible:ring-2
                        focus-visible:ring-indigo-500

                        dark:focus-visible:ring-indigo-400

                        motion-reduce:transition-none

                        ${
                            isOpen || hasActiveLink
                                ? ACTIVE_LINK_CLASSES
                                : INACTIVE_LINK_CLASSES
                        }
                    `}
                >

                    <Ellipsis
                        size={19}

                        strokeWidth={2.2}

                        aria-hidden="true"

                        className="shrink-0"
                    />

                    <span
                        className="
                            hidden

                            xl:inline

                            leading-none
                        "
                    >
                        More
                    </span>

                    <ChevronDown
                        size={12}

                        strokeWidth={2}

                        aria-hidden="true"

                        className={`
                            shrink-0

                            transition-transform
                            duration-200

                            motion-reduce:transition-none

                            ${
                                isOpen
                                    ? "rotate-180"
                                    : "rotate-0"
                            }
                        `}
                    />


                    {/* =====================================
                        ACTIVE MORE INDICATOR
                    ===================================== */}

                    {hasActiveLink && (
                        <span
                            aria-hidden="true"

                            className="
                                absolute bottom-[2px]
                                left-1/2

                                h-[2px] w-4

                                -translate-x-1/2

                                rounded-full

                                bg-indigo-500

                                dark:bg-indigo-400
                            "
                        />
                    )}

                </button>


                {/* =========================================
                    MORE DROPDOWN PANEL
                ========================================= */}

                <div
                    id={dropdownId}

                    hidden={!isOpen}

                    className="
                        absolute

                        right-0
                        top-[calc(100%+12px)]

                        z-[70]

                        w-[280px]
                        max-w-[calc(100vw-24px)]

                        rounded-2xl

                        border border-slate-200/90

                        bg-white/95

                        p-2

                        shadow-[0_12px_40px_rgba(15,23,42,.14)]

                        backdrop-blur-xl

                        dark:border-white/[0.09]

                        dark:bg-[#111720]/95

                        dark:shadow-[0_16px_40px_rgba(0,0,0,.45)]
                    "
                >

                    {/* =====================================
                        DROPDOWN HEADER
                    ===================================== */}

                    <div
                        className="
                            flex items-center
                            justify-between gap-3

                            px-2.5 pb-2 pt-1
                        "
                    >

                        <span
                            className="
                                text-[10px] font-bold

                                uppercase
                                tracking-[0.18em]

                                text-slate-400

                                dark:text-slate-500
                            "
                        >
                            More / Community
                        </span>

                        <span
                            aria-hidden="true"

                            className="
                                h-1.5 w-1.5

                                rounded-full

                                bg-indigo-500

                                dark:bg-indigo-400
                            "
                        />

                    </div>


                    {/* =====================================
                        DROPDOWN LINKS
                    ===================================== */}

                    <div className="space-y-1">

                        {links.map((link) => (

                            <NavbarMoreItem
                                key={link.path}

                                link={link}

                                active={
                                    typeof isActive ===
                                        "function"
                                        ? Boolean(
                                            isActive(
                                                link.path
                                            )
                                        )
                                        : false
                                }

                                onNavigate={
                                    handleNavigate
                                }
                            />

                        ))}

                    </div>


                    {/* =====================================
                        DROPDOWN FOOTER
                    ===================================== */}

                    <div
                        className="
                            mt-2

                            border-t
                            border-slate-200/70

                            px-2.5
                            pb-1 pt-2

                            dark:border-white/[0.06]
                        "
                    >

                        <div
                            className="
                                flex items-center gap-1.5

                                text-[9px] font-medium

                                uppercase
                                tracking-[0.12em]

                                text-slate-400

                                dark:text-slate-500
                            "
                        >

                            <Sparkles
                                size={11}

                                aria-hidden="true"
                            />

                            FSOCIETY / BUILD TOGETHER

                        </div>

                    </div>

                </div>

            </div>
        );
    }
);


// =========================================================
// MAIN NAVBAR LINKS COMPONENT
// =========================================================

function NavbarLinks({
    isActive,

    className = "",

    onNavigate,
}) {

    return (
        <nav
            aria-label="Asosiy navigatsiya"

            className={`
                hidden lg:flex

                max-w-full min-w-0

                shrink-0

                items-center justify-center

                gap-0.5

                overflow-visible

                rounded-2xl border

                border-[#ccd7e9]/90

                bg-[#f6f8ff]/80

                p-1

                shadow-[0_4px_16px_rgba(30,41,59,0.04)]

                dark:border-white/[0.08]

                dark:bg-white/[0.025]

                dark:shadow-none

                ${className}
            `}
        >

            {/* =============================================
                PRIMARY NAVIGATION
            ============================================= */}

            {MAIN_NAV_LINKS.map((link) => (

                <NavbarPrimaryLink
                    key={link.path}

                    link={link}

                    active={
                        typeof isActive === "function"
                            ? Boolean(
                                isActive(link.path)
                            )
                            : false
                    }

                    onNavigate={onNavigate}
                />

            ))}


            {/* =============================================
                MORE NAVIGATION
            ============================================= */}

            <NavbarMoreDropdown
                links={MORE_NAV_LINKS}

                isActive={isActive}

                onNavigate={onNavigate}
            />

        </nav>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(NavbarLinks);
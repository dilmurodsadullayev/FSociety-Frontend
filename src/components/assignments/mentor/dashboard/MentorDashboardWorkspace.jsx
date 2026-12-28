// src/components/assignments/mentor/dashboard/MentorDashboardWorkspace.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    Menu,
    X,
    PanelRight,
} from "lucide-react";

// ============================================================
// SIDEBAR
// ============================================================

import MentorDashboardSidebar
    from "./MentorDashboardSidebar";

// ============================================================
// FSOCIETY — MENTOR DASHBOARD WORKSPACE
// ============================================================
//
// Responsibilities:
//
// - Main mentor dashboard layout
// - Desktop sidebar positioning
// - Collapsible sidebar
// - Mobile navigation drawer
// - Conditional student inspector
// - Responsive inspector drawer
// - Independent main content width
// - Sticky desktop panels
// - Accessible native dialogs
// - Dark / Light mode
// - Reduced-motion support
//
// No dashboard data or API requests are managed here.
//
// ============================================================


// ============================================================
// WORKSPACE CONFIGURATION
// ============================================================

const DEFAULT_STICKY_TOP = 84;

const DESKTOP_MEDIA_QUERY =
    "(min-width: 1024px)";

const INSPECTOR_MEDIA_QUERY =
    "(min-width: 1280px)";


// ============================================================
// SHARED STYLES
// ============================================================

const WORKSPACE_CLASS = `
    relative z-10 mx-auto
    w-full min-w-0
    max-w-[1840px]
    px-2.5 pb-8 pt-3
    sm:px-4
    lg:px-5
`;

const MOBILE_BUTTON_CLASS = `
    inline-flex h-10 w-10
    shrink-0 items-center
    justify-center rounded-xl
    border border-slate-200
    bg-white/95
    text-slate-700
    shadow-sm
    outline-none transition-colors
    hover:border-violet-300
    hover:text-violet-600
    focus-visible:ring-2
    focus-visible:ring-violet-500/50
    disabled:cursor-not-allowed
    disabled:opacity-50
    motion-reduce:transition-none
    dark:border-white/[0.08]
    dark:bg-[#101827]
    dark:text-slate-300
    dark:hover:border-violet-500/30
    dark:hover:text-violet-400
    dark:shadow-none
`;

const DRAWER_CLASS = `
    fixed inset-y-0
    m-0 h-screen
    max-h-none
    min-h-0
    max-w-[calc(100vw_-_16px)]
    overflow-hidden
    border-0 bg-white p-0
    text-slate-900
    shadow-2xl
    outline-none
    backdrop:bg-slate-950/65
    backdrop:backdrop-blur-sm
    supports-[height:100dvh]:h-[100dvh]
    dark:bg-[#101827]
    dark:text-slate-100
`;


// ============================================================
// CLASS NAME HELPER
// ============================================================

const cn = (...classes) =>
    classes.filter(Boolean).join(" ");


// ============================================================
// STICKY TOP NORMALIZATION
// ============================================================

const normalizeStickyTop = (value) => {
    const top = Number(value);

    if (!Number.isFinite(top)) {
        return DEFAULT_STICKY_TOP;
    }

    return Math.max(
        0,

        top
    );
};


// ============================================================
// MEDIA QUERY HELPER
// ============================================================
//
// Match CSS breakpoints without mounting duplicate
// inspector components on desktop and mobile.
//
// ============================================================

const getMediaQueryMatch = (query) => {
    if (
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function"
    ) {
        return false;
    }

    return window.matchMedia(
        query
    ).matches;
};


// ============================================================
// RESPONSIVE MEDIA QUERY HOOK
// ============================================================

const useWorkspaceMediaQuery = (query) => {
    const [
        matches,
        setMatches,
    ] = useState(
        () => getMediaQueryMatch(query)
    );

    useEffect(() => {
        if (
            typeof window === "undefined" ||
            typeof window.matchMedia !== "function"
        ) {
            return undefined;
        }

        const media = window.matchMedia(
            query
        );

        const handleChange = (event) => {
            setMatches(
                event.matches
            );
        };

        setMatches(
            media.matches
        );


        // Modern browsers

        if (
            typeof media.addEventListener ===
            "function"
        ) {
            media.addEventListener(
                "change",

                handleChange
            );

            return () => {
                media.removeEventListener(
                    "change",

                    handleChange
                );
            };
        }


        // Older browser compatibility

        if (
            typeof media.addListener === "function"
        ) {
            media.addListener(
                handleChange
            );

            return () => {
                media.removeListener(
                    handleChange
                );
            };
        }

        return undefined;

    }, [query]);

    return matches;
};


// ============================================================
// WORKSPACE DRAWER
// ============================================================
//
// Native dialog provides:
//
// - Focus trapping
// - Escape key support
// - Modal semantics
// - Backdrop
// - Background interaction prevention
//
// Body scrolling and previous focus are restored
// when the drawer closes.
//
// onClose is required when a drawer is opened.
//
// ============================================================

const WorkspaceDrawer = memo(
    function WorkspaceDrawer({
        open = false,

        title,

        side = "left",

        icon: Icon,

        onClose,

        children,
    }) {
        const dialogRef = useRef(null);

        const closeButtonRef = useRef(null);

        const titleId = useId();

        const isRight =
            side === "right";


        // ====================================================
        // NATIVE DIALOG LIFECYCLE
        // ====================================================

        useEffect(() => {
            const dialog = dialogRef.current;

            if (!dialog || !open) {
                return undefined;
            }

            const previousFocus =
                document.activeElement;

            const previousOverflow =
                document.body.style.overflow;

            if (!dialog.open) {
                dialog.showModal();
            }

            document.body.style.overflow =
                "hidden";

            closeButtonRef.current?.focus({
                preventScroll: true,
            });

            return () => {
                if (dialog.open) {
                    dialog.close();
                }

                document.body.style.overflow =
                    previousOverflow;

                if (
                    previousFocus instanceof HTMLElement &&
                    previousFocus.isConnected
                ) {
                    previousFocus.focus({
                        preventScroll: true,
                    });
                }
            };

        }, [open]);


        // ====================================================
        // ESCAPE KEY
        // ====================================================

        const handleCancel = (event) => {
            event.preventDefault();

            onClose?.();
        };


        // ====================================================
        // BACKDROP CLICK
        // ====================================================

        const handleBackdropClick = (event) => {
            if (
                event.target ===
                event.currentTarget
            ) {
                onClose?.();
            }
        };


        // ====================================================
        // CLOSED DRAWER
        // ====================================================

        if (!open) {
            return null;
        }


        // ====================================================
        // RENDER
        // ====================================================

        return (
            <dialog
                ref={dialogRef}
                aria-labelledby={titleId}
                aria-modal="true"
                onCancel={handleCancel}
                onClick={handleBackdropClick}
                className={cn(
                    DRAWER_CLASS,

                    isRight

                        ? `
                            left-auto right-0
                            w-[340px]
                            rounded-l-2xl
                        `

                        : `
                            left-0 right-auto
                            w-[280px]
                            rounded-r-2xl
                        `
                )}
            >
                <div className="
                    flex h-full min-h-0
                    min-w-0 flex-col
                ">
                    {/* DRAWER HEADER */}

                    <header className="
                        flex min-w-0 shrink-0
                        items-center
                        justify-between gap-3
                        border-b border-slate-200/80
                        px-4 py-3.5
                        dark:border-white/[0.08]
                    ">
                        <div className="
                            flex min-w-0
                            items-center gap-2
                        ">
                            {Icon && (
                                <Icon
                                    size={19}
                                    className="
                                        shrink-0
                                        text-violet-500
                                        dark:text-violet-400
                                    "
                                    aria-hidden="true"
                                />
                            )}

                            <h2
                                id={titleId}
                                className="
                                    truncate
                                    text-sm font-bold
                                    text-slate-900
                                    dark:text-slate-100
                                "
                            >
                                {title}
                            </h2>
                        </div>

                        <button
                            ref={closeButtonRef}
                            type="button"
                            title="Yopish"
                            aria-label="Panelni yopish"
                            onClick={onClose}
                            className="
                                inline-flex h-8 w-8
                                shrink-0 items-center
                                justify-center
                                rounded-lg
                                text-slate-500
                                outline-none
                                transition-colors
                                hover:bg-slate-100
                                hover:text-slate-800
                                focus-visible:ring-2
                                focus-visible:ring-violet-500/40
                                dark:text-slate-400
                                dark:hover:bg-white/[0.05]
                                dark:hover:text-white
                                motion-reduce:transition-none
                            "
                        >
                            <X
                                size={18}
                                aria-hidden="true"
                            />
                        </button>
                    </header>


                    {/* DRAWER CONTENT */}

                    <div className="
                        min-h-0 min-w-0 flex-1
                        overflow-y-auto
                        overscroll-y-contain
                        p-3
                    ">
                        {children}
                    </div>
                </div>
            </dialog>
        );
    }
);


// ============================================================
// MOBILE MENU TRIGGER
// ============================================================

const MobileMenuTrigger = memo(
    function MobileMenuTrigger({
        disabled,

        expanded,

        onClick,
    }) {
        return (
            <button
                type="button"
                disabled={disabled}
                aria-label="Mentor menyusini ochish"
                aria-expanded={expanded}
                aria-haspopup="dialog"
                title="Mentor menyusi"
                onClick={onClick}
                className={MOBILE_BUTTON_CLASS}
            >
                <Menu
                    size={20}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </button>
        );
    }
);


// ============================================================
// DESKTOP SIDEBAR WRAPPER
// ============================================================

const DesktopSidebar = memo(
    function DesktopSidebar({
        stickyTop,

        collapsed,

        user,

        activeSection,

        pendingReviewCount,

        disabled,

        onSectionChange,

        onToggleCollapsed,
    }) {
        return (
            <div
                style={{
                    top: stickyTop,

                    maxHeight:
                        `calc(100vh - ${stickyTop}px - 16px)`,
                }}
                className="
                    hidden min-w-0
                    self-start
                    overflow-y-auto
                    overscroll-y-contain
                    lg:sticky lg:block
                "
            >
                <MentorDashboardSidebar
                    user={user}
                    collapsed={collapsed}
                    activeSection={activeSection}
                    pendingReviewCount={
                        pendingReviewCount
                    }
                    disabled={disabled}
                    onSectionChange={
                        onSectionChange
                    }
                    onToggleCollapsed={
                        onToggleCollapsed
                    }
                />
            </div>
        );
    }
);


// ============================================================
// MOBILE SIDEBAR DRAWER
// ============================================================

const MobileSidebar = memo(
    function MobileSidebar({
        open,

        user,

        activeSection,

        pendingReviewCount,

        disabled,

        onSectionChange,

        onClose,
    }) {
        return (
            <WorkspaceDrawer
                open={open}
                side="left"
                title="Mentor bo‘limlari"
                icon={Menu}
                onClose={onClose}
            >
                <MentorDashboardSidebar
                    user={user}
                    activeSection={activeSection}
                    pendingReviewCount={
                        pendingReviewCount
                    }
                    disabled={disabled}
                    collapsed={false}
                    showHeader={false}
                    onSectionChange={
                        onSectionChange
                    }
                    onNavigate={onClose}
                    className="
                        rounded-none border-0
                        bg-transparent p-0
                        shadow-none
                        dark:bg-transparent
                    "
                />
            </WorkspaceDrawer>
        );
    }
);


// ============================================================
// DESKTOP STUDENT INSPECTOR
// ============================================================
//
// This component is rendered only when an actual
// student inspector element has been provided.
//
// ============================================================

const DesktopStudentInspector = memo(
    function DesktopStudentInspector({
        stickyTop,

        children,
    }) {
        return (
            <aside
                aria-label="Tanlangan o‘quvchi tafsilotlari"
                style={{
                    top: stickyTop,

                    maxHeight:
                        `calc(100vh - ${stickyTop}px - 16px)`,
                }}
                className="
                    sticky min-w-0
                    self-start
                    overflow-y-auto
                    overscroll-y-contain
                "
            >
                {children}
            </aside>
        );
    }
);


// ============================================================
// MOBILE STUDENT INSPECTOR
// ============================================================

const MobileStudentInspector = memo(
    function MobileStudentInspector({
        open,

        children,

        onClose,
    }) {
        return (
            <WorkspaceDrawer
                open={open}
                side="right"
                title="O‘quvchi tafsilotlari"
                icon={PanelRight}
                onClose={onClose}
            >
                {children}
            </WorkspaceDrawer>
        );
    }
);


// ============================================================
// MAIN WORKSPACE COMPONENT
// ============================================================
//
// Props:
//
// activeSection:
//     Current dashboard section.
//
// onSectionChange:
//     Dashboard navigation callback.
//
// pendingReviewCount:
//     Actual backend pending review count.
//
// user:
//     Authenticated mentor.
//
// disabled:
//     Disable navigation during mutations.
//
// header:
//     Compact dashboard header element.
//
// inspector:
//     Student details component.
//
//     null = hidden.
//     React element = visible.
//
// onCloseInspector:
//     Required when an inspector is provided.
//
// defaultCollapsed:
//     Initial desktop sidebar state.
//
// stickyTop:
//     Space reserved for the existing global Navbar.
//
// children:
//     Current dashboard section.
//
// ============================================================

function MentorDashboardWorkspace({
    activeSection,

    onSectionChange,

    pendingReviewCount = null,

    user = null,

    disabled = false,

    header = null,

    inspector = null,

    onCloseInspector,

    defaultCollapsed = false,

    stickyTop = DEFAULT_STICKY_TOP,

    children,

    className = "",
}) {
    // ========================================================
    // SIDEBAR STATE
    // ========================================================

    const [
        sidebarCollapsed,
        setSidebarCollapsed,
    ] = useState(
        Boolean(defaultCollapsed)
    );

    const [
        mobileMenuOpen,
        setMobileMenuOpen,
    ] = useState(false);


    // ========================================================
    // RESPONSIVE STATE
    // ========================================================

    const isDesktop =
        useWorkspaceMediaQuery(
            DESKTOP_MEDIA_QUERY
        );

    const isInspectorDesktop =
        useWorkspaceMediaQuery(
            INSPECTOR_MEDIA_QUERY
        );


    // ========================================================
    // INSPECTOR STATE
    // ========================================================

    const hasInspector =
        Boolean(inspector);

    const showDesktopInspector =
        hasInspector &&
        isInspectorDesktop;

    const showMobileInspector =
        hasInspector &&
        !isInspectorDesktop;


    // ========================================================
    // STICKY POSITION
    // ========================================================

    const normalizedStickyTop =
        normalizeStickyTop(stickyTop);


    // ========================================================
    // CLOSE MOBILE MENU ON DESKTOP
    // ========================================================

    useEffect(() => {
        if (isDesktop) {
            setMobileMenuOpen(false);
        }
    }, [isDesktop]);


    // ========================================================
    // SIDEBAR COLLAPSE HANDLER
    // ========================================================

    const toggleSidebar = useCallback(
        () => {
            setSidebarCollapsed(
                (previous) => !previous
            );
        },

        []
    );


    // ========================================================
    // OPEN MOBILE MENU
    // ========================================================

    const openMobileMenu = useCallback(
        () => {
            if (
                disabled ||
                isDesktop ||
                showMobileInspector
            ) {
                return;
            }

            setMobileMenuOpen(true);
        },
        [
            disabled,

            isDesktop,

            showMobileInspector,
        ]
    );


    // ========================================================
    // CLOSE MOBILE MENU
    // ========================================================

    const closeMobileMenu = useCallback(
        () => {
            setMobileMenuOpen(false);
        },

        []
    );


    // ========================================================
    // CLOSE MOBILE MENU IF INSPECTOR OPENS
    // ========================================================

    useEffect(() => {
        if (showMobileInspector) {
            setMobileMenuOpen(false);
        }
    }, [showMobileInspector]);


    // ========================================================
    // WORKSPACE GRID
    // ========================================================
    //
    // Expanded sidebar:
    //     220px + main content.
    //
    // Collapsed sidebar:
    //     70px + main content.
    //
    // Mobile:
    //     Full content width.
    //
    // ========================================================

    const workspaceGridClass =
        sidebarCollapsed

            ? `
                lg:grid-cols-[70px_minmax(0,1fr)]
            `

            : `
                lg:grid-cols-[220px_minmax(0,1fr)]
            `;


    // ========================================================
    // CONTENT GRID
    // ========================================================
    //
    // The inspector does not reserve any space
    // until a student is selected.
    //
    // ========================================================

    const contentGridClass =
        showDesktopInspector

            ? `
                xl:grid-cols-[minmax(0,1fr)_290px]
                2xl:grid-cols-[minmax(0,1fr)_320px]
            `

            : "grid-cols-1";


    // ========================================================
    // RENDER WORKSPACE
    // ========================================================

    return (
        <main
            className={cn(
                WORKSPACE_CLASS,

                className
            )}
            aria-label="FSociety Mentor Workspace"
        >
            {/* ============================================= */}
            {/* DESKTOP WORKSPACE GRID                        */}
            {/* ============================================= */}

            <div
                className={cn(
                    `
                        grid min-w-0
                        grid-cols-1
                        items-start
                        gap-3
                        lg:gap-4
                    `,

                    workspaceGridClass
                )}
            >
                {/* ========================================= */}
                {/* LEFT SIDEBAR                              */}
                {/* ========================================= */}

                <DesktopSidebar
                    stickyTop={normalizedStickyTop}
                    collapsed={sidebarCollapsed}
                    user={user}
                    activeSection={activeSection}
                    pendingReviewCount={
                        pendingReviewCount
                    }
                    disabled={disabled}
                    onSectionChange={
                        onSectionChange
                    }
                    onToggleCollapsed={
                        toggleSidebar
                    }
                />


                {/* ========================================= */}
                {/* CONTENT AND INSPECTOR GRID                */}
                {/* ========================================= */}

                <div
                    className={cn(
                        `
                            grid min-w-0
                            items-start gap-3
                            xl:gap-4
                        `,

                        contentGridClass
                    )}
                >
                    {/* ===================================== */}
                    {/* MAIN CONTENT                          */}
                    {/* ===================================== */}

                    <div className="
                        min-w-0 space-y-3
                    ">
                        {(header || !isDesktop) && (
                            <div className="
                                flex min-w-0
                                items-center
                                gap-2 sm:gap-3
                            ">
                                {!isDesktop && (
                                    <MobileMenuTrigger
                                        disabled={
                                            disabled ||
                                            showMobileInspector
                                        }
                                        expanded={
                                            mobileMenuOpen
                                        }
                                        onClick={
                                            openMobileMenu
                                        }
                                    />
                                )}

                                {header && (
                                    <div className="
                                        min-w-0 flex-1
                                    ">
                                        {header}
                                    </div>
                                )}
                            </div>
                        )}


                        {/* ACTIVE DASHBOARD SECTION */}

                        <div className="min-w-0">

                            {children}

                        </div>
                    </div>


                    {/* ===================================== */}
                    {/* RIGHT STUDENT INSPECTOR               */}
                    {/* ===================================== */}

                    {showDesktopInspector && (
                        <DesktopStudentInspector
                            stickyTop={
                                normalizedStickyTop
                            }
                        >
                            {inspector}
                        </DesktopStudentInspector>
                    )}

                </div>
            </div>


            {/* ============================================= */}
            {/* MOBILE NAVIGATION DRAWER                      */}
            {/* ============================================= */}

            <MobileSidebar
                open={
                    mobileMenuOpen &&
                    !isDesktop &&
                    !showMobileInspector
                }
                user={user}
                activeSection={activeSection}
                pendingReviewCount={
                    pendingReviewCount
                }
                disabled={disabled}
                onSectionChange={
                    onSectionChange
                }
                onClose={
                    closeMobileMenu
                }
            />


            {/* ============================================= */}
            {/* MOBILE STUDENT INSPECTOR DRAWER                */}
            {/* ============================================= */}

            {showMobileInspector && (
                <MobileStudentInspector
                    open
                    onClose={
                        onCloseInspector
                    }
                >
                    {inspector}
                </MobileStudentInspector>
            )}

        </main>
    );
}


// ============================================================
// EXPORT
// ============================================================

export default memo(MentorDashboardWorkspace);
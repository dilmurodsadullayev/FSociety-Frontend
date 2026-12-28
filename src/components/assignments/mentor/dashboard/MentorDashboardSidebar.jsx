// src/components/assignments/mentor/dashboard/MentorDashboardSidebar.jsx

import React, {
    memo,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    LayoutDashboard,
    ClipboardList,
    Inbox,
    Users,
    CalendarDays,
    Code2,
    GraduationCap,
    ChevronsLeft,
    ChevronsRight,
    ArrowUpRight,
    UserRound,
} from "lucide-react";

import {
    MENTOR_DASHBOARD_SECTION,
} from "./MentorDashboardTabs";

// ============================================================
// FSOCIETY — MENTOR DASHBOARD SIDEBAR
// ============================================================
//
// Responsibilities:
//
// - Mentor dashboard navigation
// - Active section highlighting
// - Collapsible desktop sidebar
// - Mobile drawer integration
// - Pending review badge
// - Mentor profile navigation
// - Dark / Light mode
// - Accessible navigation
//
// Dashboard requests are managed by the parent page.
//
// ============================================================


// ============================================================
// ROUTES
// ============================================================

const MENTOR_ROUTE =
    "/assignments/mentor";

const REVIEW_QUEUE_ROUTE =
    `${MENTOR_ROUTE}/submissions`;

const DAILY_TASKS_ROUTE =
    `${MENTOR_ROUTE}/daily-tasks`;

const CODE_LAB_ROUTE =
    "/assignments";

const getProfileRoute = (username) =>
    `/${encodeURIComponent(username)}/profile`;


// ============================================================
// DASHBOARD SECTIONS
// ============================================================

const {
    OVERVIEW,
    ASSIGNMENTS,
    STUDENTS,
} = MENTOR_DASHBOARD_SECTION;


// ============================================================
// NAVIGATION CONFIGURATION
// ============================================================

const NAVIGATION_ITEMS = Object.freeze([
    {
        id: OVERVIEW,

        label: "Umumiy holat",

        icon: LayoutDashboard,

        type: "section",
    },

    {
        id: ASSIGNMENTS,

        label: "Topshiriqlar",

        icon: ClipboardList,

        type: "section",
    },

    {
        id: "submissions",

        label: "Yechimlar",

        icon: Inbox,

        type: "link",

        to: REVIEW_QUEUE_ROUTE,

        showPendingCount: true,
    },

    {
        id: STUDENTS,

        label: "O‘quvchilar",

        icon: Users,

        type: "section",
    },

    {
        id: "daily-tasks",

        label: "Kunlik rejalar",

        icon: CalendarDays,

        type: "link",

        to: DAILY_TASKS_ROUTE,
    },
]);


// ============================================================
// SHARED STYLES
// ============================================================

const SIDEBAR_CLASS = `
    flex w-full min-w-0 flex-col
    rounded-2xl border
    border-slate-200/90
    bg-white/95
    p-2.5 shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#101827]/95
    dark:shadow-none
`;

const NAV_ITEM_CLASS = `
    relative flex min-h-[42px]
    w-full min-w-0
    items-center gap-3
    rounded-xl border
    text-left text-xs
    font-semibold
    outline-none
    transition-colors
    focus-visible:ring-2
    focus-visible:ring-violet-500/50
    disabled:cursor-not-allowed
    disabled:opacity-50
    motion-reduce:transition-none
`;

const ACTIVE_ITEM_CLASS = `
    border-violet-200
    bg-violet-50
    text-violet-700
    dark:border-violet-500/25
    dark:bg-violet-500/[0.14]
    dark:text-violet-300
`;

const INACTIVE_ITEM_CLASS = `
    border-transparent
    text-slate-600
    hover:bg-slate-100
    hover:text-slate-900
    dark:text-slate-400
    dark:hover:bg-white/[0.05]
    dark:hover:text-slate-100
`;

const ICON_BUTTON_CLASS = `
    inline-flex h-8 w-8
    shrink-0 items-center
    justify-center rounded-lg
    border border-slate-200
    bg-slate-50
    text-slate-500
    outline-none
    transition-colors
    hover:border-violet-200
    hover:text-violet-600
    focus-visible:ring-2
    focus-visible:ring-violet-500/40
    dark:border-white/[0.08]
    dark:bg-white/[0.03]
    dark:text-slate-400
    dark:hover:bg-violet-500/10
    dark:hover:text-violet-400
    motion-reduce:transition-none
`;


// ============================================================
// CLASS NAME HELPER
// ============================================================

const cn = (...classes) =>
    classes.filter(Boolean).join(" ");


// ============================================================
// TEXT HELPERS
// ============================================================

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";


// ============================================================
// NUMBER HELPERS
// ============================================================

const isValidCount = (value) =>
    Number.isSafeInteger(value) &&
    value >= 0;

const formatPendingCount = (value) => {
    if (!isValidCount(value)) {
        return null;
    }

    return value > 99
        ? "99+"
        : String(value);
};


// ============================================================
// MENTOR INFORMATION
// ============================================================

const getMentorName = (user) => {
    if (!user) {
        return "Mentor";
    }

    const firstName = normalizeText(
        user.first_name
    );

    const lastName = normalizeText(
        user.last_name
    );

    const fullName = [
        firstName,

        lastName,
    ].filter(Boolean).join(" ");

    return (
        fullName ||
        normalizeText(user.username) ||
        "Mentor"
    );
};


// ============================================================
// MENTOR INITIALS
// ============================================================

const getMentorInitials = (user) => {
    const firstName = normalizeText(
        user?.first_name
    );

    const lastName = normalizeText(
        user?.last_name
    );

    const username = normalizeText(
        user?.username
    );

    const names = [
        firstName,

        lastName,
    ].filter(Boolean);

    if (names.length) {
        return names
            .map(
                (name) =>
                    Array.from(name)[0] || ""
            )
            .join("")
            .toLocaleUpperCase();
    }

    return Array.from(username)
        .slice(0, 2)
        .join("")
        .toLocaleUpperCase();
};


// ============================================================
// SIDEBAR HEADER
// ============================================================

const SidebarHeader = memo(
    function SidebarHeader({
        collapsed,

        onToggleCollapsed,
    }) {
        const canCollapse =
            typeof onToggleCollapsed === "function";

        return (
            <div
                className={cn(
                    `
                        flex min-w-0
                        border-b border-slate-100
                        pb-3
                        dark:border-white/[0.06]
                    `,
                    collapsed

                        ? `
                            flex-col
                            items-center gap-3
                        `

                        : `
                            items-center
                            justify-between gap-2
                            px-1
                        `
                )}
            >
                <div className="
                    flex min-w-0 items-center gap-2
                ">
                    <div className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-xl border
                        border-violet-200/70
                        bg-violet-50
                        text-violet-600
                        dark:border-violet-500/20
                        dark:bg-violet-500/10
                        dark:text-violet-400
                    ">
                        <GraduationCap
                            size={20}
                            aria-hidden="true"
                        />
                    </div>

                    {!collapsed && (
                        <div className="min-w-0">

                            <h2 className="
                                truncate
                                text-sm font-bold
                                tracking-tight
                                text-slate-900
                                dark:text-slate-100
                            ">
                                Mentor
                            </h2>

                            <p className="
                                mt-0.5 truncate
                                text-[10px]
                                text-slate-500
                                dark:text-slate-400
                            ">
                                Progress Workspace
                            </p>

                        </div>
                    )}
                </div>

                {canCollapse && (
                    <button
                        type="button"
                        onClick={onToggleCollapsed}
                        title={
                            collapsed
                                ? "Sidebarni kengaytirish"
                                : "Sidebarni yig‘ish"
                        }
                        aria-label={
                            collapsed
                                ? "Sidebarni kengaytirish"
                                : "Sidebarni yig‘ish"
                        }
                        aria-expanded={!collapsed}
                        className={ICON_BUTTON_CLASS}
                    >
                        {collapsed ? (
                            <ChevronsRight
                                size={16}
                                aria-hidden="true"
                            />
                        ) : (
                            <ChevronsLeft
                                size={16}
                                aria-hidden="true"
                            />
                        )}
                    </button>
                )}
            </div>
        );
    }
);


// ============================================================
// PENDING REVIEW BADGE
// ============================================================

const PendingReviewBadge = memo(
    function PendingReviewBadge({
        count,

        collapsed,
    }) {
        if (
            !isValidCount(count) ||
            count === 0
        ) {
            return null;
        }

        return (
            <span
                aria-hidden="true"
                className={cn(
                    `
                        inline-flex shrink-0
                        items-center justify-center
                        rounded-md
                        bg-amber-100
                        font-bold tabular-nums
                        text-amber-700
                        dark:bg-amber-500/15
                        dark:text-amber-400
                    `,
                    collapsed

                        ? `
                            absolute -right-1 -top-1
                            min-h-[15px] min-w-[15px]
                            px-0.5 text-[8px]
                        `

                        : `
                            min-h-[21px] min-w-[21px]
                            px-1.5 text-[10px]
                        `
                )}
            >
                {formatPendingCount(count)}
            </span>
        );
    }
);


// ============================================================
// NAVIGATION ITEM CONTENT
// ============================================================

const NavigationItemContent = memo(
    function NavigationItemContent({
        item,

        active,

        collapsed,

        pendingCount,
    }) {
        const Icon = item.icon;

        return (
            <>
                {active && (
                    <span
                        aria-hidden="true"
                        className="
                            absolute left-0
                            top-2 bottom-2
                            w-[3px] rounded-full
                            bg-violet-500
                            dark:bg-violet-400
                        "
                    />
                )}

                <span className="
                    relative flex h-6 w-6
                    shrink-0 items-center
                    justify-center
                ">
                    <Icon
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />

                    {collapsed &&
                        item.showPendingCount && (
                            <PendingReviewBadge
                                count={pendingCount}
                                collapsed
                            />
                        )}
                </span>

                <span
                    className={
                        collapsed
                            ? "sr-only"
                            : "min-w-0 flex-1 truncate"
                    }
                >
                    {item.label}
                </span>

                {!collapsed &&
                    item.showPendingCount && (
                        <PendingReviewBadge
                            count={pendingCount}
                        />
                    )}
            </>
        );
    }
);


// ============================================================
// SIDEBAR NAVIGATION ITEM
// ============================================================

const SidebarNavigationItem = memo(
    function SidebarNavigationItem({
        item,

        active,

        collapsed,

        disabled,

        pendingCount,

        onSectionChange,

        onNavigate,
    }) {
        const isSection =
            item.type === "section";

        const isDisabled =
            disabled ||
            (
                isSection &&
                typeof onSectionChange !== "function"
            );

        const className = cn(
            NAV_ITEM_CLASS,

            active
                ? ACTIVE_ITEM_CLASS
                : INACTIVE_ITEM_CLASS,

            collapsed
                ? "justify-center px-1"
                : "px-2.5",

            isDisabled && "opacity-50"
        );

        const accessibleLabel =
            item.showPendingCount &&
            isValidCount(pendingCount) &&
            pendingCount > 0

                ? `${item.label}, ${pendingCount} ta tekshiruvda`

                : item.label;

        const content = (
            <NavigationItemContent
                item={item}
                active={active}
                collapsed={collapsed}
                pendingCount={pendingCount}
            />
        );


        // ====================================================
        // INTERNAL DASHBOARD SECTION
        // ====================================================

        if (isSection) {
            return (
                <button
                    type="button"
                    disabled={isDisabled}
                    title={
                        collapsed
                            ? accessibleLabel
                            : undefined
                    }
                    aria-label={accessibleLabel}
                    aria-current={
                        active
                            ? "page"
                            : undefined
                    }
                    onClick={() => {
                        onSectionChange?.(
                            item.id
                        );

                        onNavigate?.();
                    }}
                    className={className}
                >
                    {content}
                </button>
            );
        }


        // ====================================================
        // DISABLED EXTERNAL NAVIGATION
        // ====================================================

        if (isDisabled) {
            return (
                <div
                    aria-disabled="true"
                    aria-label={accessibleLabel}
                    title={accessibleLabel}
                    className={cn(
                        className,

                        "cursor-not-allowed"
                    )}
                >
                    {content}
                </div>
            );
        }


        // ====================================================
        // ROUTE NAVIGATION
        // ====================================================

        return (
            <Link
                to={item.to}
                aria-label={accessibleLabel}
                title={
                    collapsed
                        ? accessibleLabel
                        : undefined
                }
                onClick={onNavigate}
                className={className}
            >
                {content}
            </Link>
        );
    }
);


// ============================================================
// CODE LAB LINK
// ============================================================

const SidebarCodeLabLink = memo(
    function SidebarCodeLabLink({
        collapsed,

        disabled,

        onNavigate,
    }) {
        const className = cn(
            `
                flex min-h-[40px]
                w-full min-w-0
                items-center gap-3
                rounded-xl
                text-xs font-semibold
                text-slate-600
                outline-none transition-colors
                hover:bg-slate-100
                hover:text-violet-600
                focus-visible:ring-2
                focus-visible:ring-violet-500/40
                dark:text-slate-400
                dark:hover:bg-white/[0.05]
                dark:hover:text-violet-400
                motion-reduce:transition-none
            `,

            collapsed
                ? "justify-center px-1"
                : "px-2.5"
        );

        const content = (
            <>
                <Code2
                    size={18}
                    className="shrink-0"
                    aria-hidden="true"
                />

                <span className={
                    collapsed
                        ? "sr-only"
                        : "flex-1 truncate"
                }>
                    Code Lab
                </span>

                {!collapsed && (
                    <ArrowUpRight
                        size={13}
                        className="shrink-0"
                        aria-hidden="true"
                    />
                )}
            </>
        );

        if (disabled) {
            return (
                <div
                    aria-disabled="true"
                    className={cn(
                        className,

                        "cursor-not-allowed opacity-50"
                    )}
                >
                    {content}
                </div>
            );
        }

        return (
            <Link
                to={CODE_LAB_ROUTE}
                title="Code Lab"
                onClick={onNavigate}
                className={className}
            >
                {content}
            </Link>
        );
    }
);


// ============================================================
// MENTOR PROFILE
// ============================================================

const SidebarMentorProfile = memo(
    function SidebarMentorProfile({
        user,

        collapsed,

        disabled,

        onNavigate,
    }) {
        const username = normalizeText(
            user?.username
        );

        const name = getMentorName(user);

        const initials = getMentorInitials(user);

        const profileRoute = username
            ? getProfileRoute(username)
            : null;

        const className = cn(
            `
                flex w-full min-w-0
                items-center gap-2.5
                rounded-xl border
                border-slate-200/80
                bg-slate-50/80 p-2
                outline-none transition-colors
                hover:border-violet-200
                focus-visible:ring-2
                focus-visible:ring-violet-500/40
                dark:border-white/[0.06]
                dark:bg-white/[0.035]
                dark:hover:border-violet-500/30
                motion-reduce:transition-none
            `,

            collapsed &&
                "justify-center border-transparent p-1"
        );

        const content = (
            <>
                <div className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-xl
                    bg-violet-100
                    text-xs font-bold
                    text-violet-700
                    dark:bg-violet-500/15
                    dark:text-violet-300
                ">
                    {initials || (
                        <UserRound
                            size={18}
                            aria-hidden="true"
                        />
                    )}
                </div>

                {!collapsed && (
                    <div className="min-w-0 flex-1">

                        <p className="
                            truncate
                            text-xs font-bold
                            text-slate-800
                            dark:text-slate-100
                        ">
                            {name}
                        </p>

                        <p className="
                            mt-0.5 truncate
                            text-[10px]
                            text-slate-500
                            dark:text-slate-400
                        ">
                            {username
                                ? `@${username}`
                                : "Mentor"}
                        </p>

                    </div>
                )}

                {!collapsed && profileRoute && (
                    <ArrowUpRight
                        size={13}
                        className="
                            shrink-0 text-slate-400
                        "
                        aria-hidden="true"
                    />
                )}
            </>
        );

        if (
            !profileRoute ||
            disabled
        ) {
            return (
                <div
                    title={name}
                    className={cn(
                        className,

                        disabled && "opacity-50"
                    )}
                >
                    {content}
                </div>
            );
        }

        return (
            <Link
                to={profileRoute}
                title={`${name} — profil`}
                aria-label={`${name} profilini ko‘rish`}
                onClick={onNavigate}
                className={className}
            >
                {content}
            </Link>
        );
    }
);


// ============================================================
// MAIN SIDEBAR COMPONENT
// ============================================================

function MentorDashboardSidebar({
    activeSection = STUDENTS,

    onSectionChange,

    pendingReviewCount = null,

    user = null,

    collapsed = false,

    disabled = false,

    showHeader = true,

    onToggleCollapsed,

    onNavigate,

    className = "",
}) {
    return (
        <aside
            className={cn(
                SIDEBAR_CLASS,

                className
            )}
            aria-label="Mentor boshqaruv navigatsiyasi"
        >
            {/* SIDEBAR HEADER */}

            {showHeader && (
                <SidebarHeader
                    collapsed={collapsed}
                    onToggleCollapsed={
                        onToggleCollapsed
                    }
                />
            )}


            {/* MAIN DASHBOARD NAVIGATION */}

            <nav
                aria-label="Mentor bo‘limlari"
                className={cn(
                    "space-y-1",

                    showHeader && "mt-3"
                )}
            >
                {NAVIGATION_ITEMS.map(
                    (item) => (
                        <SidebarNavigationItem
                            key={item.id}
                            item={item}
                            active={
                                item.type === "section" &&
                                item.id === activeSection
                            }
                            collapsed={collapsed}
                            disabled={disabled}
                            pendingCount={
                                pendingReviewCount
                            }
                            onSectionChange={
                                onSectionChange
                            }
                            onNavigate={
                                onNavigate
                            }
                        />
                    )
                )}
            </nav>


            {/* SECONDARY NAVIGATION */}

            <div className="
                mt-3 border-t
                border-slate-100 pt-3
                dark:border-white/[0.06]
            ">
                <SidebarCodeLabLink
                    collapsed={collapsed}
                    disabled={disabled}
                    onNavigate={onNavigate}
                />
            </div>


            {/* MENTOR ACCOUNT */}

            <div className="
                mt-3 border-t
                border-slate-100 pt-3
                dark:border-white/[0.06]
            ">
                <SidebarMentorProfile
                    user={user}
                    collapsed={collapsed}
                    disabled={disabled}
                    onNavigate={onNavigate}
                />
            </div>
        </aside>
    );
}


// ============================================================
// EXPORT
// ============================================================

export default memo(MentorDashboardSidebar);
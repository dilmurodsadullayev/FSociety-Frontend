import AddToDailyPlan from "../../dailyTasks/mentor/AddToDailyPlan";
import React, {
    memo,
} from "react";

import { Link } from "react-router-dom";

import {
    ArrowLeft,
    ChevronRight,
    Clock3,
    Code2,
    Coins,
    Gauge,
    GraduationCap,
    Maximize2,
    Minimize2,
    ShieldCheck,
    Terminal,
} from "lucide-react";

import {
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_STATUS,
} from "../../../services/assignments/assignmentsApi";

import {
    getAssignmentText,
    getAssignmentCatalogName,
    getAssignmentDifficultyLabel,
    getAssignmentStatusLabel,
    getAssignmentMentorUsername,
    formatAssignmentMissionId,
    formatAssignmentDeadline,
    formatAssignmentReward,
} from "../../../utils/assignments/assignmentFormatters";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT DETAIL HEADER
// =========================================================
//
// Features:
//
// - Premium compact header
// - Dynamic assignment information
// - Difficulty indicator
// - FCoin reward
// - Assignment deadline
// - Mentor profile navigation
// - Assignment status
// - Focus Mode control
// - Responsive layout
// - Dark and light mode
//
// No API requests are performed by this component.
//
// =========================================================


// =========================================================
// SHARED STYLES
// =========================================================

const HEADER_CLASS = `
    relative isolate min-w-0 overflow-hidden

    rounded-xl border
    border-slate-200

    bg-white

    shadow-sm

    dark:border-[#263244]
    dark:bg-[#111925]
`;

const ICON_BUTTON_CLASS = `
    inline-flex h-8 w-8

    shrink-0 items-center justify-center

    rounded-md

    text-slate-500

    transition-colors duration-150

    hover:bg-slate-200/70
    hover:text-slate-900

    dark:text-slate-400

    dark:hover:bg-white/[0.07]
    dark:hover:text-cyan-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    motion-reduce:transition-none
`;


// =========================================================
// METADATA COLOR CONFIGURATION
// =========================================================

const CHIP_VARIANTS = {
    default: `
        border-slate-200
        bg-slate-50/80
        text-slate-600

        dark:border-white/[0.06]
        dark:bg-white/[0.035]
        dark:text-slate-300
    `,

    cyan: `
        border-cyan-200
        bg-cyan-50
        text-cyan-700

        dark:border-cyan-500/15
        dark:bg-cyan-500/[0.07]
        dark:text-cyan-400
    `,

    amber: `
        border-amber-200
        bg-amber-50
        text-amber-700

        dark:border-amber-500/15
        dark:bg-amber-500/[0.07]
        dark:text-amber-400
    `,

    emerald: `
        border-emerald-200
        bg-emerald-50
        text-emerald-700

        dark:border-emerald-500/15
        dark:bg-emerald-500/[0.07]
        dark:text-emerald-400
    `,

    red: `
        border-red-200
        bg-red-50
        text-red-700

        dark:border-red-500/15
        dark:bg-red-500/[0.07]
        dark:text-red-400
    `,

    indigo: `
        border-indigo-200
        bg-indigo-50
        text-indigo-700

        dark:border-indigo-500/15
        dark:bg-indigo-500/[0.07]
        dark:text-indigo-300
    `,
};


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_VARIANTS = {
    [ASSIGNMENT_DIFFICULTY.EASY]: "emerald",

    [ASSIGNMENT_DIFFICULTY.MEDIUM]: "amber",

    [ASSIGNMENT_DIFFICULTY.HARD]: "red",
};


// =========================================================
// ASSIGNMENT STATUS CONFIGURATION
// =========================================================

const STATUS_VARIANTS = {
    [ASSIGNMENT_STATUS.PUBLISHED]: "emerald",

    [ASSIGNMENT_STATUS.CLOSED]: "amber",

    [ASSIGNMENT_STATUS.DRAFT]: "default",

    [ASSIGNMENT_STATUS.ARCHIVED]: "default",
};


// =========================================================
// SAFE MENTOR PROFILE ROUTE
// =========================================================

const getMentorProfileRoute = (username) => {
    if (typeof username !== "string") {
        return null;
    }

    const normalized = username
        .trim()
        .replace(/^@/, "");

    if (
        !normalized ||
        normalized === "." ||
        normalized === ".." ||
        !/^[a-zA-Z0-9_.@+-]+$/.test(normalized)
    ) {
        return null;
    }

    return `/${encodeURIComponent(normalized)}/profile`;
};


// =========================================================
// METADATA CHIP
// =========================================================

const MetadataChip = memo(function MetadataChip({
    Icon,
    children,
    variant = "default",
    to = null,
    title,
}) {
    const variantClass =
        CHIP_VARIANTS[variant] ||
        CHIP_VARIANTS.default;

    const className = `
        inline-flex min-w-0 max-w-full

        items-center gap-1.5

        rounded-md border

        px-2.5 py-1.5

        text-[11px] font-medium

        ${variantClass}
    `;

    const content = (
        <>
            <Icon
                size={14}
                strokeWidth={1.8}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                {children}
            </span>
        </>
    );

    // Optional mentor profile navigation.

    if (to) {
        return (
            <Link
                to={to}
                title={title}
                className={`
                    ${className}

                    transition-colors duration-150

                    hover:border-indigo-300
                    hover:bg-indigo-100

                    dark:hover:border-indigo-500/30
                    dark:hover:bg-indigo-500/10

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-indigo-500

                    motion-reduce:transition-none
                `}
            >
                {content}
            </Link>
        );
    }

    return (
        <span
            title={title}
            className={className}
        >
            {content}
        </span>
    );
});


// =========================================================
// ASSIGNMENT STATUS
// =========================================================

const AssignmentStatus = memo(function AssignmentStatus({
    status,
    label,
}) {
    if (!label) {
        return null;
    }

    const variant =
        STATUS_VARIANTS[status] || "default";

    return (
        <span
            className={`
                inline-flex shrink-0

                items-center gap-1.5

                rounded-md border

                px-2.5 py-1.5

                text-[11px] font-semibold

                ${CHIP_VARIANTS[variant]}
            `}
        >
            <span
                aria-hidden="true"
                className="
                    h-1.5 w-1.5

                    shrink-0 rounded-full

                    bg-current
                "
            />

            {label}

        </span>
    );
});


// =========================================================
// FOCUS MODE BUTTON
// =========================================================

const FocusModeButton = memo(function FocusModeButton({
    active,
    onToggle,
}) {
    if (typeof onToggle !== "function") {
        return null;
    }

    const Icon =
        active
            ? Minimize2
            : Maximize2;

    const label =
        active
            ? "Focus Mode'dan chiqish"
            : "Focus Mode'ni yoqish";

    return (
        <button
            type="button"
            aria-label={label}
            aria-pressed={active}
            title={label}
            onClick={onToggle}
            className={ICON_BUTTON_CLASS}
        >
            <Icon
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
            />
        </button>
    );
});


// =========================================================
// HEADER NAVIGATION
// =========================================================

const HeaderNavigation = memo(function HeaderNavigation({
    missionId,
    focusMode,
    onToggleFocus,
}) {
    return (
        <div
            className="
                relative flex flex-wrap

                items-center justify-between gap-2

                border-b border-slate-200

                px-3 py-2

                dark:border-white/[0.055]
            "
        >

            {/* =========================================
                BREADCRUMB
            ========================================= */}

            <nav
                aria-label="Topshiriq navigatsiyasi"
                className="
                    flex min-w-0 flex-wrap

                    items-center gap-2

                    text-xs

                    text-slate-500
                    dark:text-slate-400
                "
            >
                <Link
                    to="/assignments"
                    className="
                        inline-flex items-center gap-1.5

                        rounded-md

                        transition-colors

                        hover:text-cyan-600
                        dark:hover:text-cyan-400

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    <ArrowLeft
                        size={14}
                        aria-hidden="true"
                    />

                    Assignments
                </Link>

                <ChevronRight
                    size={13}
                    aria-hidden="true"
                    className="shrink-0"
                />

                <span
                    aria-current="page"
                    className="
                        font-mono text-[10px]

                        text-slate-700
                        dark:text-slate-300
                    "
                >
                    {missionId
                        ? `MISSION_${missionId}`
                        : "MISSION_DETAIL"}
                </span>

            </nav>


            {/* =========================================
                CODE LAB BRAND AND CONTROLS
            ========================================= */}

            <div className="flex items-center gap-2">

                <span
                    className="
                        hidden items-center gap-1.5

                        font-mono text-[10px]

                        tracking-widest

                        text-cyan-700
                        dark:text-cyan-400

                        sm:inline-flex
                    "
                >
                    <Terminal
                        size={14}
                        aria-hidden="true"
                    />

                    CODE LAB PRO
                </span>

                <FocusModeButton
                    active={focusMode}
                    onToggle={onToggleFocus}
                />

            </div>

        </div>
    );
});


// =========================================================
// MAIN HEADER
// =========================================================

function AssignmentDetailHeader({
    assignment,
    focusMode = false,
    onToggleFocus,
    className = "",
}) {

    // =====================================================
    // ASSIGNMENT VALIDATION
    // =====================================================

    if (
        !assignment ||
        typeof assignment !== "object" ||
        Array.isArray(assignment)
    ) {
        return null;
    }


    // =====================================================
    // ASSIGNMENT INFORMATION
    // =====================================================

    const title =
        getAssignmentText(assignment.title) ||
        "Topshiriq";

    const missionId =
        formatAssignmentMissionId(
            assignment.id
        );

    const language =
        getAssignmentCatalogName(
            assignment.language
        );

    const topic =
        getAssignmentCatalogName(
            assignment.topic
        );


    // =====================================================
    // DIFFICULTY
    // =====================================================

    const difficulty =
        getAssignmentDifficultyLabel(
            assignment.difficulty,
            assignment.difficulty_display
        );

    const difficultyVariant =
        DIFFICULTY_VARIANTS[
            assignment.difficulty
        ] || "default";


    // =====================================================
    // ASSIGNMENT STATUS
    // =====================================================

    const status =
        getAssignmentStatusLabel(
            assignment.status,
            assignment.status_display
        );


    // =====================================================
    // REWARD
    // =====================================================

    const reward =
        formatAssignmentReward(
            assignment.reward_coins
        );

    const hasReward =
        reward !== null &&
        reward !== undefined &&
        reward !== "";


    // =====================================================
    // DEADLINE
    // =====================================================

    const deadline =
        formatAssignmentDeadline(
            assignment.deadline
        );

    const deadlineLabel =
        deadline?.full ||
        (
            assignment.deadline === null
                ? "Muddat belgilanmagan"
                : null
        );


    // =====================================================
    // MENTOR INFORMATION
    // =====================================================

    const mentorUsername =
        getAssignmentMentorUsername(
            assignment
        );

    const mentorFullName = [
        assignment.created_by?.first_name,
        assignment.created_by?.last_name,
    ]
        .filter(
            (value) =>
                typeof value === "string" &&
                value.trim()
        )
        .join(" ")
        .trim();

    const mentorLabel =
        mentorFullName ||
        (
            mentorUsername
                ? `@${mentorUsername.replace(/^@/, "")}`
                : null
        );

    const mentorProfileRoute =
        getMentorProfileRoute(
            mentorUsername
        );


    // =====================================================
    // MISSION SUBTITLE
    // =====================================================

    const subtitle = [
        topic || language,

        missionId
            ? `Mission ${missionId}`
            : null,
    ]
        .filter(Boolean)
        .join(" / ");


    // =====================================================
    // HEADER RENDER
    // =====================================================

    return (
        <header
            className={`
                ${HEADER_CLASS}

                ${className}
            `}
        >

            {/* =========================================
                TOP GRADIENT ACCENT
            ========================================= */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    inset-x-0 top-0

                    h-[2px]

                    bg-gradient-to-r

                    from-cyan-400
                    via-indigo-500
                    to-transparent
                "
            />


            {/* =========================================
                BACKGROUND GLOW
            ========================================= */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    -right-16 -top-24

                    h-64 w-64 rounded-full

                    bg-cyan-500/[0.06]

                    blur-3xl
                "
            />


            {/* =========================================
                HEADER NAVIGATION
            ========================================= */}

            <HeaderNavigation
                missionId={missionId}
                focusMode={focusMode}
                onToggleFocus={onToggleFocus}
            />


            {/* =========================================
                MAIN HEADER CONTENT
            ========================================= */}

            <div className="relative p-3.5 sm:p-4">

                <div
                    className="
                        flex flex-wrap

                        items-center justify-between gap-3
                    "
                >

                    {/* =================================
                        ASSIGNMENT TITLE
                    ================================= */}

                    <div
                        className="
                            flex min-w-0 flex-1

                            items-center gap-3
                        "
                    >

                        {/* Assignment icon */}

                        <div
                            aria-hidden="true"
                            className="
                                flex h-12 w-12

                                shrink-0 items-center
                                justify-center

                                rounded-xl border

                                border-cyan-200
                                bg-cyan-50

                                text-cyan-700

                                dark:border-cyan-500/15
                                dark:bg-cyan-500/10
                                dark:text-cyan-400
                            "
                        >
                            <Code2
                                size={26}
                                strokeWidth={1.7}
                            />
                        </div>


                        {/* Title and subtitle */}

                        <div className="min-w-0">

                            {subtitle && (
                                <p
                                    className="
                                        break-words

                                        font-mono text-[9px]

                                        uppercase
                                        tracking-[0.16em]

                                        text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    {subtitle}
                                </p>
                            )}

                            <h1
                                className="
                                    mt-0.5 break-words

                                    text-xl font-extrabold

                                    leading-tight
                                    tracking-tight

                                    text-slate-950

                                    dark:text-white

                                    sm:text-2xl
                                "
                            >
                                {title}
                            </h1>

                        </div>

                    </div>


                    {/* =================================
                        ASSIGNMENT STATUS
                    ================================= */}

                    <AssignmentStatus
                        status={assignment.status}
                        label={status}
                    />

                </div>


                {/* =====================================
                    ASSIGNMENT METADATA
                ===================================== */}

                <div
                    className="
                        mt-3 flex flex-wrap

                        items-center gap-1.5
                    "
                >

                    {/* Programming language */}

                    {language && (
                        <MetadataChip
                            Icon={Code2}
                            variant="cyan"
                        >
                            {language}
                        </MetadataChip>
                    )}


                    {/* Difficulty */}

                    {difficulty && (
                        <MetadataChip
                            Icon={Gauge}
                            variant={difficultyVariant}
                        >
                            {difficulty}
                        </MetadataChip>
                    )}


                    {/* FCoin reward */}

                    {hasReward && (
                        <MetadataChip
                            Icon={Coins}
                            variant="amber"
                            title="Yechim tasdiqlangandan keyin beriladigan mukofot"
                        >
                            {reward} FC
                        </MetadataChip>
                    )}


                    {/* Deadline */}

                    {deadlineLabel && (
                        <MetadataChip
                            Icon={Clock3}
                            title="Topshiriqni topshirish muddati"
                        >
                            {deadline
                                ? (
                                    <time
                                        dateTime={assignment.deadline}
                                    >
                                        {deadlineLabel}
                                    </time>
                                )
                                : deadlineLabel}
                        </MetadataChip>
                    )}


                    {/* Mentor */}

                    {mentorLabel && (
                        <MetadataChip
                            Icon={GraduationCap}
                            variant="indigo"
                            to={mentorProfileRoute}
                            title="Topshiriq muallifi"
                        >
                            {mentorLabel}
                        </MetadataChip>
                    )}


                    <AddToDailyPlan
                        key={assignment.id}
                        assignment={assignment}
                    />

                    {/* FSociety identity */}

                    <span
                        className="
                            ml-auto hidden

                            items-center gap-1.5

                            font-mono text-[9px]

                            tracking-wider

                            text-slate-500
                            dark:text-slate-400

                            xl:inline-flex
                        "
                    >
                        <ShieldCheck
                            size={14}
                            aria-hidden="true"
                            className="text-emerald-500"
                        />

                        LEARN / BUILD / IMPROVE

                    </span>

                </div>

            </div>

        </header>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentDetailHeader);
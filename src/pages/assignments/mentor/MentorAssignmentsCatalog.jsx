// src/pages/assignments/mentor/MentorAssignmentsCatalog.jsx

import React, {
    memo,
    useEffect,
    useRef,
    useState,
} from "react";

import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import {
    AlertCircle,
    CalendarDays,
    Archive,
    ArrowLeft,
    ArrowUpRight,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    FilePenLine,
    GraduationCap,
    LayoutGrid,
    Loader2,
    LockKeyhole,
    Plus,
    RefreshCw,
    Rocket,
    Search,
    ShieldCheck,
    X,
} from "lucide-react";

// =========================================================
// SERVICES
// =========================================================

import AssignmentService, {
    getAssignmentError,
} from "../../../services/assignments/assignmentsApi";

// =========================================================
// COMPONENTS
// =========================================================

import MentorAssignmentCard
    from "../../../components/assignments/mentor/assignments/MentorAssignmentCard";

import {
    MentorAssignmentsSkeleton,
    MENTOR_ASSIGNMENTS_GRID_CLASS,
} from "../../../components/assignments/mentor/assignments/MentorAssignmentCardSkeleton";

import {
    getMentorUserId,
    hasMentorPermission,
    MentorAssignmentPageState,
} from "./MentorAssignmentCreatePage";

// =========================================================
// FSOCIETY — MENTOR CONTROL CENTER
// =========================================================

const ASSIGNMENTS_ROUTE = "/assignments";
const MENTOR_ASSIGNMENTS_ROUTE = "/assignments/mentor";
const MENTOR_SUBMISSIONS_ROUTE = `${MENTOR_ASSIGNMENTS_ROUTE}/submissions`;
const CREATE_ASSIGNMENT_ROUTE = `${MENTOR_ASSIGNMENTS_ROUTE}/create`;

const PAGE_SIZE = 9;
const SEARCH_DELAY = 350;
const MENTOR_SCOPE = "mentor";

// =========================================================
// STATUS FILTERS
// =========================================================

const STATUS_FILTERS = Object.freeze([
    {
        value: "",
        label: "Barchasi",
        icon: LayoutGrid,
    },
    {
        value: "draft",
        label: "Qoralamalar",
        icon: FilePenLine,
    },
    {
        value: "published",
        label: "Faol",
        icon: Rocket,
    },
    {
        value: "closed",
        label: "Yopilgan",
        icon: LockKeyhole,
    },
    {
        value: "archived",
        label: "Arxiv",
        icon: Archive,
    },
]);

// =========================================================
// LIFECYCLE ACTIONS
// =========================================================

const LIFECYCLE_ACTIONS = Object.freeze({
    publish: {
        requiredStatus: "draft",
        resultingStatus: "published",
        serviceMethod: "publishAssignment",

        confirmTitle: "Topshiriqni e’lon qilish",

        description:
            "Topshiriq belgilangan auditoriyaga ochiladi. " +
            "E’lon qilingan topshiriqni oddiy forma orqali " +
            "tahrirlash mumkin bo‘lmaydi.",

        successMessage:
            "Topshiriq muvaffaqiyatli e’lon qilindi.",

        buttonLabel: "E’lon qilish",
        icon: Rocket,

        iconClass: `
            bg-emerald-500/10
            text-emerald-600 dark:text-emerald-400
        `,

        accentClass: "bg-emerald-500",

        buttonClass: `
            bg-emerald-600 text-white
            hover:bg-emerald-700
        `,
    },

    close: {
        requiredStatus: "published",
        resultingStatus: "closed",
        serviceMethod: "closeAssignment",

        confirmTitle: "Topshiriqni yopish",

        description:
            "Yangi yechimlar qabul qilinmaydi. " +
            "Avval yuborilgan yechimlar mentor " +
            "tekshiruvi uchun saqlanadi.",

        successMessage:
            "Topshiriq muvaffaqiyatli yopildi.",

        buttonLabel: "Topshiriqni yopish",
        icon: LockKeyhole,

        iconClass: `
            bg-amber-500/10
            text-amber-600 dark:text-amber-400
        `,

        accentClass: "bg-amber-500",

        buttonClass: `
            bg-amber-600 text-white
            hover:bg-amber-700
        `,
    },

    archive: {
        requiredStatus: "closed",
        resultingStatus: "archived",
        serviceMethod: "archiveAssignment",

        confirmTitle: "Topshiriqni arxivlash",

        description:
            "Topshiriq arxiv holatiga o‘tkaziladi. " +
            "Unga tegishli ma’lumotlar tarixda saqlanadi.",

        successMessage:
            "Topshiriq muvaffaqiyatli arxivlandi.",

        buttonLabel: "Arxivlash",
        icon: Archive,

        iconClass: `
            bg-violet-500/10
            text-violet-600 dark:text-violet-400
        `,

        accentClass: "bg-violet-500",

        buttonClass: `
            bg-violet-600 text-white
            hover:bg-violet-700
        `,
    },
});

// =========================================================
// SHARED STYLES
// =========================================================

const PAGE_CLASS = `
    relative z-10 mx-auto
    w-full min-w-0 max-w-[1480px]
    space-y-3
    px-3 pb-8 pt-3
    sm:px-4
    lg:px-5
    xl:space-y-4
`;

const PANEL_CLASS = `
    w-full min-w-0
    rounded-xl border shadow-sm
    border-slate-200/90
    bg-white/95
    dark:border-white/[0.08]
    dark:bg-[#141c28]/95
`;

const BUTTON_CLASS = `
    inline-flex min-h-[40px] min-w-0
    items-center justify-center gap-1.5
    rounded-lg px-3 py-2
    text-center text-xs font-semibold
    transition-colors
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500
    disabled:cursor-not-allowed
    disabled:opacity-50
    motion-reduce:transition-none
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border border-slate-200
    bg-slate-50 text-slate-700
    hover:border-cyan-300
    hover:text-cyan-700
    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:text-cyan-300
`;

const PRIMARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    bg-cyan-600 text-white
    hover:bg-cyan-700
`;

const REVIEW_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    bg-violet-600 text-white
    hover:bg-violet-700
`;

const MUTED_TEXT_CLASS = `
    text-slate-500 dark:text-slate-400
`;

const TITLE_TEXT_CLASS = `
    text-slate-900 dark:text-slate-100
`;

// =========================================================
// GENERAL HELPERS
// =========================================================

const isRecord = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

const getValidSlug = (value) => {
    if (
        typeof value !== "string" ||
        value.length > 180 ||
        !/^[a-zA-Z0-9_-]+$/.test(value)
    ) {
        return "";
    }

    return value;
};

const getActionConfig = (action) =>
    Object.prototype.hasOwnProperty.call(
        LIFECYCLE_ACTIONS,
        action
    )
        ? LIFECYCLE_ACTIONS[action]
        : null;

const getOwnerId = (assignment) => {
    const owner =
        assignment?.created_by ??
        assignment?.created_by_id;

    return getMentorUserId(
        isRecord(owner)
            ? owner
            : { id: owner }
    );
};

const getErrorText = (value) => {
    if (typeof value === "string") {
        return value;
    }

    if (Array.isArray(value)) {
        return value
            .map(getErrorText)
            .filter(Boolean)
            .join(" ");
    }

    if (isRecord(value)) {
        return Object.values(value)
            .map(getErrorText)
            .filter(Boolean)
            .join(" ");
    }

    return "";
};

// =========================================================
// NORMALIZE CATALOG RESPONSE
// =========================================================

const normalizeCatalogResponse = (
    response,
    userId
) => {
    const payload = response?.data ?? response;

    let results;
    let count;
    let next;
    let previous;

    if (Array.isArray(payload)) {
        results = payload;
        count = payload.length;
        next = null;
        previous = null;

    } else if (
        isRecord(payload) &&
        Array.isArray(payload.results)
    ) {
        results = payload.results;

        count =
            Number.isSafeInteger(payload.count) &&
            payload.count >= 0
                ? payload.count
                : results.length;

        next = payload.next ?? null;
        previous = payload.previous ?? null;

    } else {
        throw new Error(
            "Topshiriqlar ro‘yxati noto‘g‘ri formatda qaytdi."
        );
    }

    const seenSlugs = new Set();

    results.forEach((assignment) => {
        if (
            !isRecord(assignment) ||
            !getValidSlug(assignment.slug)
        ) {
            throw new Error(
                "Server noto‘g‘ri topshiriq ma’lumotini qaytardi."
            );
        }

        const ownerId = getOwnerId(assignment);

        // Some serializers may omit the owner.
        // Server-side mentor scope remains mandatory.

        if (
            ownerId &&
            ownerId !== String(userId)
        ) {
            throw new Error(
                "Mentor ro‘yxatida boshqa foydalanuvchining " +
                "topshirig‘i aniqlandi."
            );
        }

        if (seenSlugs.has(assignment.slug)) {
            throw new Error(
                "Server takroriy topshiriqlarni qaytardi."
            );
        }

        seenSlugs.add(assignment.slug);
    });

    return {
        assignments: results,
        count,
        hasNextPage: Boolean(next),
        hasPreviousPage: Boolean(previous),
    };
};

// =========================================================
// NORMALIZE MUTATION RESPONSE
// =========================================================

const unwrapAssignment = (response) =>
    response?.assignment ??
    response?.data?.assignment ??
    response?.data ??
    response;

// =========================================================
// NAVIGATION BUTTON
// =========================================================

const NavigationButton = memo(function NavigationButton({
    to,
    icon: Icon,
    label,
    disabled = false,
    className = SECONDARY_BUTTON_CLASS,
    showArrow = false,
}) {
    const content = (
        <>
            <Icon
                size={16}
                strokeWidth={1.8}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                {label}
            </span>

            {showArrow && (
                <ArrowUpRight
                    size={13}
                    className="shrink-0 opacity-70"
                    aria-hidden="true"
                />
            )}
        </>
    );

    if (disabled) {
        return (
            <span
                aria-disabled="true"
                className={`
                    ${className}
                    cursor-not-allowed opacity-50
                `}
            >
                {content}
            </span>
        );
    }

    return (
        <Link
            to={to}
            className={className}
        >
            {content}
        </Link>
    );
});

// =========================================================
// COMPACT MENTOR HEADER
// =========================================================

const MentorAssignmentsHeader = memo(
    function MentorAssignmentsHeader({
        disabled = false,
    }) {
        return (
            <header
                className="
                    relative isolate min-w-0
                    overflow-hidden rounded-xl border
                    border-cyan-200/80
                    bg-gradient-to-br
                    from-cyan-50 via-white to-slate-50
                    p-3.5 shadow-sm
                    sm:p-4
                    lg:p-5
                    dark:border-cyan-400/15
                    dark:from-[#102733]
                    dark:via-[#141f2d]
                    dark:to-[#101720]
                "
            >
                {/* ACCENT */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        inset-x-0 top-0 h-[2px]
                        bg-gradient-to-r
                        from-cyan-500/80
                        via-cyan-500/20
                        to-transparent
                    "
                />

                {/* BACKGROUND DECORATION */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        -right-16 -top-28 -z-10
                        h-64 w-64 rounded-full
                        bg-cyan-400/10 blur-3xl
                        dark:bg-cyan-400/[0.06]
                    "
                />

                <div
                    className="
                        flex min-w-0 flex-col gap-3
                        lg:flex-row
                        lg:items-center
                        lg:justify-between
                    "
                >
                    {/* TITLE */}

                    <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div
                            className="
                                flex h-11 w-11 shrink-0
                                items-center justify-center
                                rounded-xl border
                                border-cyan-200
                                bg-cyan-100/70
                                text-cyan-700
                                sm:h-12 sm:w-12
                                dark:border-cyan-400/15
                                dark:bg-cyan-400/10
                                dark:text-cyan-300
                            "
                        >
                            <GraduationCap
                                size={25}
                                strokeWidth={1.7}
                                aria-hidden="true"
                            />
                        </div>

                        <div className="min-w-0 flex-1">
                            <div
                                className="
                                    flex min-w-0 flex-wrap
                                    items-center gap-x-2 gap-y-1
                                "
                            >
                                <span
                                    className="
                                        font-mono text-[10px]
                                        font-bold tracking-wider
                                        text-cyan-700
                                        dark:text-cyan-400
                                    "
                                >
                                    FSOCIETY / MENTOR
                                </span>

                                <span
                                    className="
                                        inline-flex min-w-0
                                        items-center gap-1
                                        rounded-md border
                                        border-emerald-200
                                        bg-emerald-50
                                        px-1.5 py-0.5
                                        text-[9px] font-semibold
                                        text-emerald-700
                                        dark:border-emerald-400/15
                                        dark:bg-emerald-400/10
                                        dark:text-emerald-300
                                    "
                                >
                                    <ShieldCheck
                                        size={11}
                                        className="shrink-0"
                                        aria-hidden="true"
                                    />

                                    Mentor access
                                </span>
                            </div>

                            <h1
                                className="
                                    mt-1 min-w-0 break-words
                                    text-xl font-black
                                    leading-tight tracking-tight
                                    text-slate-900
                                    dark:text-white
                                    sm:text-2xl
                                "
                            >
                                Mentor Control Center
                            </h1>

                            <p
                                className="
                                    mt-1 max-w-xl
                                    break-words text-[11px]
                                    leading-relaxed
                                    text-slate-600
                                    dark:text-slate-400
                                    sm:text-xs
                                "
                            >
                                Topshiriqlar yarating, o‘quvchilarga
                                taqdim eting va barcha bosqichlarni
                                boshqaring.
                            </p>
                        </div>
                    </div>

                    {/* HEADER ACTIONS */}

                    <div
                        className="
                            grid min-w-0 grid-cols-1 gap-2
                            sm:flex sm:flex-wrap
                            lg:justify-end
                        "
                    >
                        <NavigationButton
                            to={ASSIGNMENTS_ROUTE}
                            icon={ArrowLeft}
                            label="Code Lab"
                            disabled={disabled}
                        />

                        <NavigationButton
                            to={`${MENTOR_ASSIGNMENTS_ROUTE}/daily-tasks`}
                            icon={CalendarDays}
                            label="Kunlik rejalar"
                            disabled={disabled}
                        />

                        <NavigationButton
                            to={CREATE_ASSIGNMENT_ROUTE}
                            icon={Plus}
                            label="Yangi topshiriq"
                            disabled={disabled}
                            className={PRIMARY_BUTTON_CLASS}
                        />
                    </div>
                </div>
            </header>
        );
    }
);

// =========================================================
// MENTOR SUBMISSION CENTER
// =========================================================

const MentorSubmissionCenter = memo(
    function MentorSubmissionCenter({
        disabled = false,
    }) {
        return (
            <section
                aria-label="Yechimlar markazi"
                className={`
                    ${PANEL_CLASS}
                    relative overflow-hidden
                    p-3 sm:p-3.5
                `}
            >
                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        inset-y-0 left-0 w-[2px]
                        bg-violet-500
                    "
                />

                <div
                    className="
                        flex min-w-0 flex-col gap-3
                        sm:flex-row sm:items-center
                        sm:justify-between
                    "
                >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div
                            className="
                                flex h-10 w-10 shrink-0
                                items-center justify-center
                                rounded-lg border
                                border-violet-500/10
                                bg-violet-500/10
                                text-violet-600
                                dark:text-violet-400
                            "
                        >
                            <ClipboardList
                                size={21}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </div>

                        <div className="min-w-0 flex-1">
                            <h2
                                className={`
                                    break-words text-sm
                                    font-bold
                                    ${TITLE_TEXT_CLASS}
                                `}
                            >
                                Yechimlar markazi
                            </h2>

                            <p
                                className={`
                                    mt-0.5 break-words
                                    text-[11px] leading-relaxed
                                    ${MUTED_TEXT_CLASS}
                                `}
                            >
                                O‘quvchilar yuborgan yechimlarni
                                ko‘ring va tekshiring.
                            </p>
                        </div>
                    </div>

                    <NavigationButton
                        to={MENTOR_SUBMISSIONS_ROUTE}
                        icon={ClipboardList}
                        label="Yechimlarni tekshirish"
                        disabled={disabled}
                        showArrow
                        className={`
                            ${REVIEW_BUTTON_CLASS}
                            w-full sm:w-auto sm:shrink-0
                        `}
                    />
                </div>
            </section>
        );
    }
);

// =========================================================
// STATUS FILTER BUTTON
// =========================================================

const StatusFilterButton = memo(
    function StatusFilterButton({
        filter,
        active,
        disabled,
        onChange,
    }) {
        const Icon = filter.icon;

        return (
            <button
                type="button"
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onChange(filter.value)}
                className={`
                    inline-flex min-h-[38px]
                    shrink-0 items-center
                    justify-center gap-1.5
                    whitespace-nowrap rounded-lg border
                    px-2.5 py-2
                    text-[11px] font-semibold

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-cyan-500
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                    transition-colors
                    motion-reduce:transition-none

                    ${active
                        ? `
                            border-cyan-200
                            bg-cyan-50
                            text-cyan-700
                            dark:border-cyan-400/20
                            dark:bg-cyan-400/10
                            dark:text-cyan-300
                        `
                        : `
                            border-transparent
                            text-slate-600
                            hover:border-slate-200
                            hover:bg-slate-50
                            dark:text-slate-400
                            dark:hover:border-white/[0.08]
                            dark:hover:bg-white/[0.035]
                            dark:hover:text-slate-200
                        `}
                `}
            >
                <Icon
                    size={14}
                    strokeWidth={1.8}
                    className="shrink-0"
                    aria-hidden="true"
                />

                {filter.label}
            </button>
        );
    }
);

// =========================================================
// COMPACT FILTER TOOLBAR
// =========================================================

const MentorAssignmentsToolbar = memo(
    function MentorAssignmentsToolbar({
        search,
        status,
        loading = false,
        disabled = false,
        onSearchChange,
        onStatusChange,
        onRefresh,
        onReset,
    }) {
        const hasFilters =
            Boolean(search) ||
            Boolean(status);

        return (
            <section
                aria-label="Topshiriqlarni qidirish va filtrlash"
                className={`${PANEL_CLASS} p-2.5 sm:p-3`}
            >
                <div
                    className="
                        flex min-w-0 flex-col gap-2.5
                        xl:flex-row xl:items-center
                        xl:justify-between
                    "
                >
                    {/* STATUS FILTERS */}

                    <div
                        className="
                            min-w-0 max-w-full
                            overflow-x-auto
                            overscroll-x-contain
                            pb-0.5 xl:pb-0
                        "
                    >
                        <div
                            role="group"
                            aria-label="Topshiriq holati"
                            className="
                                flex w-max min-w-full
                                items-center gap-1
                            "
                        >
                            {STATUS_FILTERS.map((filter) => (
                                <StatusFilterButton
                                    key={filter.value}
                                    filter={filter}
                                    active={status === filter.value}
                                    disabled={disabled}
                                    onChange={onStatusChange}
                                />
                            ))}
                        </div>
                    </div>

                    {/* SEARCH AND CONTROLS */}

                    <div
                        className="
                            flex min-w-0 flex-1
                            flex-col gap-2
                            border-t border-slate-200/80
                            pt-2.5
                            dark:border-white/[0.07]
                            sm:flex-row
                            xl:border-t-0 xl:pt-0
                        "
                    >
                        {/* SEARCH INPUT */}

                        <div className="relative min-w-0 flex-1">
                            <Search
                                size={16}
                                className="
                                    pointer-events-none
                                    absolute left-3 top-1/2
                                    -translate-y-1/2
                                    text-slate-400
                                "
                                aria-hidden="true"
                            />

                            <input
                                type="search"
                                aria-label="Topshiriqni qidirish"
                                value={search}
                                maxLength={120}
                                disabled={disabled}
                                onChange={(event) =>
                                    onSearchChange(event.target.value)
                                }
                                placeholder="Topshiriq nomi bo‘yicha qidiring..."
                                className="
                                    block min-h-[40px]
                                    w-full min-w-0
                                    appearance-none rounded-lg
                                    border border-slate-200
                                    bg-slate-50/70
                                    py-2 pl-9 pr-9
                                    text-xs text-slate-800
                                    outline-none
                                    placeholder:text-slate-400
                                    focus:border-cyan-400
                                    focus:ring-2
                                    focus:ring-cyan-500/10
                                    disabled:cursor-not-allowed
                                    disabled:opacity-60
                                    dark:border-white/[0.09]
                                    dark:bg-white/[0.035]
                                    dark:text-slate-200
                                    [&::-webkit-search-cancel-button]:hidden
                                "
                            />

                            {Boolean(search) && (
                                <button
                                    type="button"
                                    aria-label="Qidiruvni tozalash"
                                    title="Qidiruvni tozalash"
                                    disabled={disabled}
                                    onClick={() => onSearchChange("")}
                                    className="
                                        absolute right-1 top-1/2
                                        flex h-8 w-8
                                        -translate-y-1/2
                                        items-center justify-center
                                        rounded-md text-slate-400
                                        hover:bg-slate-100
                                        hover:text-slate-700
                                        dark:hover:bg-white/[0.06]
                                        dark:hover:text-slate-100
                                        focus-visible:outline-none
                                        focus-visible:ring-2
                                        focus-visible:ring-cyan-500
                                        disabled:opacity-50
                                    "
                                >
                                    <X size={15} aria-hidden="true" />
                                </button>
                            )}
                        </div>

                        {/* TOOLBAR ACTIONS */}

                        <div
                            className={`
                                grid min-w-0 gap-2
                                sm:flex sm:shrink-0
                                ${hasFilters
                                    ? "grid-cols-2"
                                    : "grid-cols-1"}
                            `}
                        >
                            <button
                                type="button"
                                disabled={disabled || loading}
                                onClick={onRefresh}
                                className={SECONDARY_BUTTON_CLASS}
                            >
                                <RefreshCw
                                    size={15}
                                    className={`
                                        shrink-0
                                        ${loading
                                            ? "motion-safe:animate-spin"
                                            : ""}
                                    `}
                                    aria-hidden="true"
                                />

                                Yangilash
                            </button>

                            {hasFilters && (
                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={onReset}
                                    className={SECONDARY_BUTTON_CLASS}
                                >
                                    <X
                                        size={15}
                                        className="shrink-0"
                                        aria-hidden="true"
                                    />

                                    Tozalash
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        );
    }
);

// =========================================================
// COMPACT EMPTY STATE
// =========================================================

const MentorAssignmentsEmpty = memo(
    function MentorAssignmentsEmpty({
        hasFilters = false,
        onReset,
    }) {
        const Icon = hasFilters
            ? Search
            : ClipboardList;

        return (
            <section
                className={`
                    ${PANEL_CLASS}
                    flex min-h-[220px] flex-col
                    items-center justify-center
                    px-4 py-6 text-center
                `}
            >
                <div
                    className="
                        flex h-12 w-12 shrink-0
                        items-center justify-center
                        rounded-xl border
                        border-cyan-500/10
                        bg-cyan-500/10
                        text-cyan-600
                        dark:text-cyan-400
                    "
                >
                    <Icon
                        size={25}
                        strokeWidth={1.7}
                        aria-hidden="true"
                    />
                </div>

                <h2
                    className={`
                        mt-3 break-words
                        text-sm font-bold sm:text-base
                        ${TITLE_TEXT_CLASS}
                    `}
                >
                    {hasFilters
                        ? "Topshiriq topilmadi"
                        : "Hozircha topshiriqlar mavjud emas"}
                </h2>

                <p
                    className={`
                        mt-1.5 max-w-sm
                        break-words text-xs
                        leading-relaxed
                        ${MUTED_TEXT_CLASS}
                    `}
                >
                    {hasFilters
                        ? "Qidiruv yoki status filtrini o‘zgartirib ko‘ring."
                        : "Birinchi topshirig‘ingizni yarating va o‘quvchilaringizga taqdim eting."}
                </p>

                {hasFilters ? (
                    <button
                        type="button"
                        onClick={onReset}
                        className={`${SECONDARY_BUTTON_CLASS} mt-4`}
                    >
                        <RefreshCw
                            size={15}
                            aria-hidden="true"
                        />

                        Filtrlarni tozalash
                    </button>
                ) : (
                    <Link
                        to={CREATE_ASSIGNMENT_ROUTE}
                        className={`${PRIMARY_BUTTON_CLASS} mt-4`}
                    >
                        <Plus
                            size={17}
                            aria-hidden="true"
                        />

                        Birinchi topshiriqni yaratish
                    </Link>
                )}
            </section>
        );
    }
);

// =========================================================
// COMPACT ERROR STATE
// =========================================================

const MentorAssignmentsError = memo(
    function MentorAssignmentsError({
        error,
        disabled = false,
        onRetry,
    }) {
        return (
            <section
                role="alert"
                className={`
                    ${PANEL_CLASS}
                    flex min-h-[200px] flex-col
                    items-center justify-center
                    px-4 py-6 text-center
                `}
            >
                <div
                    className="
                        flex h-12 w-12
                        items-center justify-center
                        rounded-xl
                        bg-rose-500/10
                        text-rose-600
                        dark:text-rose-400
                    "
                >
                    <AlertCircle
                        size={25}
                        strokeWidth={1.7}
                        aria-hidden="true"
                    />
                </div>

                <h3
                    className={`
                        mt-3 text-sm font-bold
                        ${TITLE_TEXT_CLASS}
                    `}
                >
                    Topshiriqlarni yuklab bo‘lmadi
                </h3>

                <p
                    className={`
                        mt-1.5 max-w-md
                        break-words [overflow-wrap:anywhere]
                        text-xs leading-relaxed
                        ${MUTED_TEXT_CLASS}
                    `}
                >
                    {error ||
                        "Ma’lumotlarni yuklashda xatolik yuz berdi."}
                </p>

                <button
                    type="button"
                    disabled={disabled}
                    onClick={onRetry}
                    className={`${SECONDARY_BUTTON_CLASS} mt-4`}
                >
                    <RefreshCw
                        size={15}
                        aria-hidden="true"
                    />

                    Qayta urinish
                </button>
            </section>
        );
    }
);

// =========================================================
// REQUEST MESSAGE
// =========================================================

const RequestMessage = memo(function RequestMessage({
    message,
    type = "error",
    onDismiss,
}) {
    if (!message) {
        return null;
    }

    const success = type === "success";
    const Icon = success ? CheckCircle2 : AlertCircle;

    return (
        <div
            role={success ? "status" : "alert"}
            className={`
                flex min-w-0 items-start gap-2.5
                rounded-xl border p-3
                text-xs leading-relaxed

                ${success
                    ? `
                        border-emerald-200
                        bg-emerald-50
                        text-emerald-700
                        dark:border-emerald-400/15
                        dark:bg-[#132820]
                        dark:text-emerald-300
                    `
                    : `
                        border-rose-200
                        bg-rose-50
                        text-rose-700
                        dark:border-rose-400/15
                        dark:bg-[#2a1c25]
                        dark:text-rose-300
                    `}
            `}
        >
            <Icon
                size={18}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
            />

            <p
                className="
                    min-w-0 flex-1
                    break-words [overflow-wrap:anywhere]
                "
            >
                {message}
            </p>

            {typeof onDismiss === "function" && (
                <button
                    type="button"
                    aria-label="Xabarni yopish"
                    onClick={onDismiss}
                    className="
                        flex h-7 w-7 shrink-0
                        items-center justify-center
                        rounded-md
                        hover:bg-black/5
                        dark:hover:bg-white/[0.05]
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    <X size={15} aria-hidden="true" />
                </button>
            )}
        </div>
    );
});

// =========================================================
// RESPONSIVE ACTION CONFIRMATION
// =========================================================

function MentorActionConfirmation({
    confirmation,
    pending = false,
    onConfirm,
    onCancel,
}) {
    const dialogRef = useRef(null);
    const cancelButtonRef = useRef(null);

    const config = getActionConfig(
        confirmation?.action
    );

    const isOpen = Boolean(
        confirmation && config
    );

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog || !isOpen) {
            return undefined;
        }

        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;

        if (!dialog.open) {
            dialog.showModal();
        }

        document.body.style.overflow = "hidden";

        cancelButtonRef.current?.focus({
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
    }, [isOpen]);

    if (!isOpen) {
        return null;
    }

    const Icon = config.icon;

    const handleCancel = () => {
        if (!pending) {
            onCancel?.();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="mentor-action-title"
            aria-describedby="mentor-action-description"
            aria-busy={pending}
            onCancel={(event) => {
                event.preventDefault();
                handleCancel();
            }}
            className="
                fixed inset-0 m-auto
                w-[calc(100%_-_20px)]
                min-w-0 max-w-[440px]
                max-h-[calc(100vh_-_20px)]
                supports-[height:100dvh]:max-h-[calc(100dvh_-_20px)]
                overflow-hidden rounded-xl
                border border-slate-200
                bg-white p-0
                text-slate-900 shadow-2xl
                backdrop:bg-[#020617]/70
                backdrop:backdrop-blur-sm
                dark:border-white/10
                dark:bg-[#141c28]
                dark:text-slate-100
                sm:rounded-2xl
            "
        >
            <div
                className="
                    flex min-h-0 min-w-0 flex-col
                    max-h-[calc(100vh_-_22px)]
                    supports-[height:100dvh]:max-h-[calc(100dvh_-_22px)]
                "
            >
                {/* STATUS ACCENT */}

                <div
                    aria-hidden="true"
                    className={`h-[3px] shrink-0 ${config.accentClass}`}
                />

                {/* MODAL HEADER */}

                <header
                    className="
                        flex min-w-0 shrink-0
                        items-start gap-3
                        border-b border-slate-200
                        p-3.5 sm:p-4
                        dark:border-white/[0.07]
                    "
                >
                    <div
                        className={`
                            flex h-11 w-11 shrink-0
                            items-center justify-center
                            rounded-xl
                            ${config.iconClass}
                        `}
                    >
                        <Icon
                            size={23}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p
                            className="
                                font-mono text-[9px]
                                font-semibold tracking-wider
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            FSOCIETY / ASSIGNMENT ACTION
                        </p>

                        <h2
                            id="mentor-action-title"
                            className="
                                mt-1 break-words
                                text-base font-bold
                                leading-snug
                            "
                        >
                            {config.confirmTitle}
                        </h2>
                    </div>

                    <button
                        type="button"
                        aria-label="Oynani yopish"
                        title="Yopish"
                        disabled={pending}
                        onClick={handleCancel}
                        className="
                            flex h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-lg text-slate-400
                            hover:bg-slate-100
                            dark:hover:bg-white/[0.05]
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500
                        "
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </header>

                {/* SCROLLABLE CONTENT */}

                <div
                    className="
                        min-h-0 min-w-0 flex-1
                        space-y-3 overflow-y-auto
                        overscroll-contain
                        p-3.5 sm:p-4
                    "
                >
                    <div
                        className="
                            flex min-w-0 items-start gap-2.5
                            rounded-lg border
                            border-slate-200
                            bg-slate-50 p-3
                            dark:border-white/[0.07]
                            dark:bg-[#0e1520]
                        "
                    >
                        <ClipboardList
                            size={17}
                            className="
                                mt-0.5 shrink-0
                                text-cyan-600
                                dark:text-cyan-400
                            "
                            aria-hidden="true"
                        />

                        <div className="min-w-0 flex-1">
                            <p
                                className="
                                    text-[10px] font-medium
                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                TOPSHIRIQ
                            </p>

                            <p
                                className="
                                    mt-1 break-words
                                    [overflow-wrap:anywhere]
                                    text-sm font-bold
                                    text-slate-800
                                    dark:text-slate-100
                                "
                            >
                                {confirmation.assignment.title ||
                                    confirmation.assignment.slug}
                            </p>
                        </div>
                    </div>

                    <div
                        className="
                            flex min-w-0 items-start gap-2
                            rounded-lg border
                            border-slate-200
                            bg-slate-50/50 p-3
                            dark:border-white/[0.06]
                            dark:bg-white/[0.025]
                        "
                    >
                        <AlertCircle
                            size={16}
                            className="
                                mt-0.5 shrink-0
                                text-slate-500
                                dark:text-slate-400
                            "
                            aria-hidden="true"
                        />

                        <p
                            id="mentor-action-description"
                            className={`
                                min-w-0 break-words
                                text-xs leading-relaxed
                                ${MUTED_TEXT_CLASS}
                            `}
                        >
                            {config.description}
                        </p>
                    </div>

                    {pending && (
                        <div
                            role="status"
                            className="
                                flex min-w-0 items-center gap-2
                                rounded-lg bg-cyan-500/10
                                p-2.5 text-[11px]
                                text-cyan-700
                                dark:text-cyan-400
                            "
                        >
                            <Loader2
                                size={16}
                                className="
                                    shrink-0
                                    motion-safe:animate-spin
                                "
                                aria-hidden="true"
                            />

                            Server javobi kutilmoqda...
                        </div>
                    )}
                </div>

                {/* MODAL FOOTER */}

                <footer
                    className="
                        shrink-0 border-t
                        border-slate-200
                        bg-slate-50 p-3
                        dark:border-white/[0.07]
                        dark:bg-[#101720]
                        sm:p-4
                    "
                >
                    <div
                        className="
                            grid min-w-0 grid-cols-1 gap-2
                            min-[380px]:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]
                        "
                    >
                        <button
                            ref={cancelButtonRef}
                            type="button"
                            disabled={pending}
                            onClick={handleCancel}
                            className={SECONDARY_BUTTON_CLASS}
                        >
                            Bekor qilish
                        </button>

                        <button
                            type="button"
                            disabled={pending}
                            onClick={onConfirm}
                            className={`
                                ${BUTTON_CLASS}
                                ${config.buttonClass}
                            `}
                        >
                            {pending ? (
                                <Loader2
                                    size={16}
                                    className="
                                        shrink-0
                                        motion-safe:animate-spin
                                    "
                                    aria-hidden="true"
                                />
                            ) : (
                                <Icon
                                    size={16}
                                    className="shrink-0"
                                    aria-hidden="true"
                                />
                            )}

                            <span className="min-w-0 break-words">
                                {pending
                                    ? "Bajarilmoqda..."
                                    : config.buttonLabel}
                            </span>
                        </button>
                    </div>
                </footer>
            </div>
        </dialog>
    );
}

// =========================================================
// CATALOG SECTION HEADER
// =========================================================

const MentorCatalogHeader = memo(
    function MentorCatalogHeader({
        loaded,
        loading,
        count,
        hasFilters,
    }) {
        return (
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                    px-0.5
                "
            >
                <div className="flex min-w-0 items-center gap-2">
                    <div
                        className="
                            flex h-8 w-8 shrink-0
                            items-center justify-center
                            rounded-lg
                            bg-cyan-500/10
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    >
                        <ClipboardList
                            size={17}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="min-w-0">
                        <h2
                            className={`
                                break-words text-sm
                                font-bold sm:text-base
                                ${TITLE_TEXT_CLASS}
                            `}
                        >
                            Mening topshiriqlarim
                        </h2>

                        <p
                            className={`
                                mt-0.5 text-[10px]
                                ${MUTED_TEXT_CLASS}
                            `}
                        >
                            {hasFilters
                                ? "Filtrlangan topshiriqlar"
                                : "Topshiriqlar boshqaruvi"}
                        </p>
                    </div>
                </div>

                {loaded && (
                    <span
                        aria-live="polite"
                        className="
                            inline-flex shrink-0
                            items-center gap-1.5
                            rounded-lg border
                            border-slate-200
                            bg-white/90
                            px-2.5 py-1.5
                            text-[11px] font-semibold
                            text-slate-600 tabular-nums
                            dark:border-white/[0.08]
                            dark:bg-[#141c28]/95
                            dark:text-slate-300
                        "
                    >
                        <LayoutGrid
                            size={13}
                            className="
                                text-cyan-600
                                dark:text-cyan-400
                            "
                            aria-hidden="true"
                        />

                        {count.toLocaleString("uz-UZ")} ta natija
                    </span>
                )}

                {loading && (
                    <span
                        role="status"
                        className="
                            inline-flex items-center gap-1.5
                            text-[11px] font-medium
                            text-cyan-600 dark:text-cyan-400
                        "
                    >
                        <Loader2
                            size={13}
                            className="motion-safe:animate-spin"
                            aria-hidden="true"
                        />

                        Yuklanmoqda
                    </span>
                )}
            </div>
        );
    }
);

// =========================================================
// RESPONSIVE PAGINATION
// =========================================================

const MentorAssignmentsPagination = memo(
    function MentorAssignmentsPagination({
        page,
        count,
        hasNextPage,
        hasPreviousPage,
        disabled = false,
        onPageChange,
    }) {
        const totalPages = Math.max(
            1,
            Math.ceil(count / PAGE_SIZE)
        );

        if (
            page <= 1 &&
            !hasNextPage &&
            !hasPreviousPage
        ) {
            return null;
        }

        const lastPage = Math.max(
            page,
            totalPages
        );

        const firstItem = count > 0
            ? (page - 1) * PAGE_SIZE + 1
            : 0;

        const lastItem = Math.min(
            page * PAGE_SIZE,
            count
        );

        return (
            <nav
                aria-label="Topshiriqlar sahifalari"
                className={`
                    ${PANEL_CLASS}
                    flex min-w-0 flex-col gap-2.5
                    p-2.5 sm:flex-row
                    sm:items-center
                    sm:justify-between
                    sm:p-3
                `}
            >
                <div
                    className={`
                        min-w-0 text-center
                        text-[11px] sm:text-left
                        ${MUTED_TEXT_CLASS}
                    `}
                >
                    <span
                        className="
                            font-semibold tabular-nums
                            text-slate-800
                            dark:text-slate-200
                        "
                    >
                        {firstItem}–{lastItem}
                    </span>

                    {" / "}

                    {count.toLocaleString("uz-UZ")} ta topshiriq
                </div>

                <div
                    className="
                        grid min-w-0 items-center
                        grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]
                        gap-2 sm:flex
                    "
                >
                    <button
                        type="button"
                        aria-label="Oldingi sahifa"
                        disabled={
                            disabled ||
                            page <= 1 ||
                            !hasPreviousPage
                        }
                        onClick={() => onPageChange(page - 1)}
                        className={SECONDARY_BUTTON_CLASS}
                    >
                        <ChevronLeft
                            size={16}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        Oldingi
                    </button>

                    <span
                        aria-live="polite"
                        aria-label={`${page}-sahifa, jami ${lastPage} sahifa`}
                        className="
                            flex min-h-[40px]
                            min-w-[64px]
                            items-center justify-center
                            rounded-lg border
                            border-cyan-200/80
                            bg-cyan-50
                            px-2.5 py-2
                            font-mono text-xs
                            font-bold tabular-nums
                            text-cyan-700
                            dark:border-cyan-400/15
                            dark:bg-cyan-400/10
                            dark:text-cyan-400
                        "
                    >
                        {page} / {lastPage}
                    </span>

                    <button
                        type="button"
                        aria-label="Keyingi sahifa"
                        disabled={
                            disabled ||
                            !hasNextPage
                        }
                        onClick={() => onPageChange(page + 1)}
                        className={SECONDARY_BUTTON_CLASS}
                    >
                        Keyingi

                        <ChevronRight
                            size={16}
                            className="shrink-0"
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </nav>
        );
    }
);

// =========================================================
// AUTHORIZED MENTOR PAGE CONTENT
// =========================================================

function MentorAssignmentsContent({
    userId,
    embedded = false,
    externalRefreshVersion = 0,
    onBusyChange,
    onMutationSettled,
}) {
    // =====================================================
    // SEARCH AND QUERY STATE
    // =====================================================

    const [searchInput, setSearchInput] = useState("");

    const [query, setQuery] = useState({
        search: "",
        status: "",
        page: 1,
    });

    const [refreshVersion, setRefreshVersion] =
        useState(0);

    // =====================================================
    // SERVER STATE
    // =====================================================

    const [result, setResult] = useState({
        requestKey: null,
        status: "idle",
        assignments: [],
        count: 0,
        hasNextPage: false,
        hasPreviousPage: false,
        error: null,
    });

    // =====================================================
    // MUTATION STATE
    // =====================================================

    const [confirmation, setConfirmation] =
        useState(null);

    const [pendingAction, setPendingAction] =
        useState(null);

    const [successMessage, setSuccessMessage] =
        useState("");

    const [actionError, setActionError] =
        useState("");

    // =====================================================
    // REFERENCES
    // =====================================================

    const mountedRef = useRef(false);
    const mutationLockRef = useRef(false);
    const mutationControllerRef = useRef(null);

    // =====================================================
    // COMPONENT LIFECYCLE
    // =====================================================

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
            mutationControllerRef.current?.abort();
        };
    }, []);

    // =====================================================
    // DEBOUNCED SERVER-SIDE SEARCH
    // =====================================================

    const normalizedSearch = searchInput.trim();

    const isSearchPending =
        normalizedSearch !== query.search;

    useEffect(() => {
        if (normalizedSearch === query.search) {
            return undefined;
        }

        const timer = setTimeout(() => {
            setQuery((previous) => ({
                ...previous,
                search: normalizedSearch,
                page: 1,
            }));
        }, SEARCH_DELAY);

        return () => {
            clearTimeout(timer);
        };
    }, [
        normalizedSearch,
        query.search,
    ]);

    // =====================================================
    // REQUEST IDENTITY
    // =====================================================

    const requestKey = JSON.stringify([
        userId,
        query.search,
        query.status,
        query.page,
        refreshVersion,
        externalRefreshVersion,
    ]);

    const isCurrentResult =
        result.requestKey === requestKey;

    const isLoading =
        isSearchPending ||
        !isCurrentResult ||
        result.status === "idle" ||
        result.status === "loading";

    const isLoaded =
        !isLoading &&
        result.status === "succeeded";

    const hasError =
        !isLoading &&
        result.status === "failed";

    const isMutating =
        Boolean(pendingAction);

    const hasFilters =
        Boolean(query.search) ||
        Boolean(query.status);

    const interactionDisabled =
        isMutating ||
        Boolean(confirmation);

    useEffect(() => {
        onBusyChange?.(interactionDisabled);
    }, [interactionDisabled, onBusyChange]);

    useEffect(() => {
        return () => {
            onBusyChange?.(false);
        };
    }, [onBusyChange]);

    // =====================================================
    // FETCH OWNED ASSIGNMENTS
    // =====================================================

    useEffect(() => {
        let active = true;

        const controller = new AbortController();

        setResult({
            requestKey,
            status: "loading",
            assignments: [],
            count: 0,
            hasNextPage: false,
            hasPreviousPage: false,
            error: null,
        });

        const loadAssignments = async () => {
            try {
                const params = {
                    scope: MENTOR_SCOPE,
                    page: query.page,
                    page_size: PAGE_SIZE,
                };

                if (query.search) {
                    params.search = query.search;
                }

                if (query.status) {
                    params.status = query.status;
                }

                const response =
                    await AssignmentService.getAssignments(
                        params,
                        {
                            signal: controller.signal,
                        }
                    );

                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                const normalized =
                    normalizeCatalogResponse(
                        response,
                        userId
                    );

                // Return to a valid page if it becomes empty.

                if (
                    query.page > 1 &&
                    normalized.assignments.length === 0
                ) {
                    setQuery((previous) => ({
                        ...previous,
                        page: Math.max(
                            1,
                            previous.page - 1
                        ),
                    }));

                    return;
                }

                setResult({
                    requestKey,
                    status: "succeeded",
                    ...normalized,
                    error: null,
                });

            } catch (error) {
                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                const normalized =
                    getAssignmentError(error);

                if (normalized.isAborted) {
                    return;
                }

                const message =
                    error?.response
                        ? normalized.message
                        : error?.isAxiosError
                            ? normalized.message
                            : error?.message ||
                                normalized.message;

                setResult({
                    requestKey,
                    status: "failed",
                    assignments: [],
                    count: 0,
                    hasNextPage: false,
                    hasPreviousPage: false,
                    error: message,
                });
            }
        };

        void loadAssignments();

        return () => {
            active = false;
            controller.abort();
        };
    }, [
        requestKey,
        query.search,
        query.status,
        query.page,
        userId,
    ]);

    // =====================================================
    // FILTER HANDLERS
    // =====================================================

    const handleSearchChange = (value) => {
        if (mutationLockRef.current) {
            return;
        }

        setSearchInput(value);
    };

    const handleStatusChange = (status) => {
        if (mutationLockRef.current) {
            return;
        }

        const isValid = STATUS_FILTERS.some(
            (filter) => filter.value === status
        );

        if (!isValid) {
            return;
        }

        setQuery((previous) => ({
            ...previous,
            status,
            page: 1,
        }));
    };

    const handleResetFilters = () => {
        if (mutationLockRef.current) {
            return;
        }

        setSearchInput("");

        setQuery({
            search: "",
            status: "",
            page: 1,
        });
    };

    const handleRefresh = () => {
        if (mutationLockRef.current) {
            return;
        }

        setRefreshVersion(
            (previous) => previous + 1
        );
    };

    // =====================================================
    // PAGINATION HANDLER
    // =====================================================

    const handlePageChange = (page) => {
        if (
            !isLoaded ||
            mutationLockRef.current ||
            !Number.isSafeInteger(page) ||
            page < 1 ||
            page === query.page
        ) {
            return;
        }

        if (
            page > query.page &&
            !result.hasNextPage
        ) {
            return;
        }

        if (
            page < query.page &&
            !result.hasPreviousPage
        ) {
            return;
        }

        setQuery((previous) => ({
            ...previous,
            page,
        }));
    };

    // =====================================================
    // OPEN ACTION CONFIRMATION
    // =====================================================

    const handleRequestAction = (
        assignment,
        action
    ) => {
        if (
            mutationLockRef.current ||
            Boolean(confirmation) ||
            !isLoaded
        ) {
            return;
        }

        const config = getActionConfig(action);
        const slug = getValidSlug(assignment?.slug);

        if (
            !config ||
            !slug ||
            assignment.status !== config.requiredStatus
        ) {
            return;
        }

        // Verify that the assignment belongs to the
        // currently loaded mentor catalog.

        const currentAssignment =
            result.assignments.find(
                (item) => item.slug === slug
            );

        if (
            !currentAssignment ||
            currentAssignment.status !== config.requiredStatus
        ) {
            return;
        }

        setActionError("");
        setSuccessMessage("");

        setConfirmation({
            assignment: currentAssignment,
            action,
        });
    };

    // =====================================================
    // CANCEL ACTION CONFIRMATION
    // =====================================================

    const handleCancelConfirmation = () => {
        if (mutationLockRef.current) {
            return;
        }

        setConfirmation(null);
    };

    // =====================================================
    // EXECUTE ASSIGNMENT LIFECYCLE ACTION
    // =====================================================

    const handleConfirmAction = async () => {
        if (
            !confirmation ||
            mutationLockRef.current ||
            !isLoaded
        ) {
            return;
        }

        const {
            assignment,
            action,
        } = confirmation;

        const config = getActionConfig(action);

        const slug = getValidSlug(
            assignment.slug
        );

        const currentAssignment =
            result.assignments.find(
                (item) => item.slug === slug
            );

        if (
            !config ||
            !slug ||
            !currentAssignment ||
            currentAssignment.status !== config.requiredStatus
        ) {
            setConfirmation(null);

            setActionError(
                "Topshiriq holati o‘zgargan. Ro‘yxatni yangilang."
            );

            return;
        }

        const method =
            AssignmentService[config.serviceMethod];

        if (typeof method !== "function") {
            setConfirmation(null);

            setActionError(
                "Ushbu API amali mavjud emas."
            );

            return;
        }

        // Synchronous mutation lock prevents duplicate actions.

        mutationLockRef.current = true;

        setPendingAction({
            slug,
            action,
        });

        setSuccessMessage("");
        setActionError("");

        const controller = new AbortController();

        mutationControllerRef.current =
            controller;

        try {
            const response = await method.call(
                AssignmentService,
                slug,
                {
                    signal: controller.signal,
                }
            );

            if (
                !mountedRef.current ||
                controller.signal.aborted
            ) {
                return;
            }

            const updatedAssignment =
                unwrapAssignment(response);

            // Success must be confirmed by the API.

            if (
                updatedAssignment?.slug !== slug ||
                updatedAssignment?.status !== config.resultingStatus
            ) {
                setActionError(
                    "Amal natijasi aniq tasdiqlanmadi. " +
                    "Serverdagi joriy holat qayta yuklanadi."
                );
            } else {
                setSuccessMessage(
                    config.successMessage
                );
            }

        } catch (error) {
            if (
                !mountedRef.current ||
                controller.signal.aborted
            ) {
                return;
            }

            const normalized =
                getAssignmentError(error);

            const details = getErrorText(
                normalized.details
            );

            if (
                normalized.isNetworkError ||
                normalized.status === null ||
                normalized.status >= 500
            ) {
                setActionError(
                    "So‘rov natijasi noma’lum. " +
                    "Amalni takrorlashdan oldin " +
                    "topshiriqning serverdagi holati tekshiriladi."
                );
            } else {
                setActionError(
                    details ||
                    normalized.message ||
                    "Amalni bajarishda xatolik yuz berdi."
                );
            }

        } finally {
            mutationLockRef.current = false;
            mutationControllerRef.current = null;

            if (mountedRef.current) {
                // Reload canonical server state after
                // both success and failure.
                //
                // Never perform optimistic lifecycle updates.

                setResult((previous) => ({
                    ...previous,
                    requestKey: null,
                    status: "loading",
                }));

                setQuery((previous) => ({
                    ...previous,
                    page: 1,
                }));

                setRefreshVersion(
                    (previous) => previous + 1
                );

                setPendingAction(null);
                setConfirmation(null);

                onMutationSettled?.();
            }
        }
    };

    // =====================================================
    // MAIN PAGE RENDER
    // =====================================================

    const Root = embedded
        ? "section"
        : "main";

    return (
        <Root
            className={
                embedded
                    ? "min-w-0 space-y-3 xl:space-y-4"
                    : PAGE_CLASS
            }
        >

            {!embedded && (
                <>
                    {/* MENTOR CONTROL CENTER HEADER */}

                    <MentorAssignmentsHeader
                        disabled={interactionDisabled}
                    />

                    {/* MENTOR SUBMISSION CENTER */}

                    <MentorSubmissionCenter
                        disabled={interactionDisabled}
                    />
                </>
            )}

            {/* SEARCH AND FILTER TOOLBAR */}

            <MentorAssignmentsToolbar
                search={searchInput}
                status={query.status}
                loading={isLoading}
                disabled={interactionDisabled}
                onSearchChange={handleSearchChange}
                onStatusChange={handleStatusChange}
                onRefresh={handleRefresh}
                onReset={handleResetFilters}
            />

            {/* ACTION SUCCESS MESSAGE */}

            <RequestMessage
                type="success"
                message={successMessage}
                onDismiss={() => setSuccessMessage("")}
            />

            {/* ACTION ERROR MESSAGE */}

            <RequestMessage
                type="error"
                message={actionError}
                onDismiss={() => setActionError("")}
            />

            {/* CATALOG HEADER */}

            <MentorCatalogHeader
                loaded={isLoaded}
                loading={isLoading}
                count={result.count}
                hasFilters={hasFilters}
            />

            {/* NEW RESPONSIVE CARD SKELETON */}

            {isLoading && (
                <MentorAssignmentsSkeleton
                    count={PAGE_SIZE}
                />
            )}

            {/* REQUEST ERROR STATE */}

            {hasError && (
                <MentorAssignmentsError
                    error={result.error}
                    disabled={interactionDisabled}
                    onRetry={handleRefresh}
                />
            )}

            {/* EMPTY CATALOG STATE */}

            {isLoaded &&
                result.assignments.length === 0 && (
                    <MentorAssignmentsEmpty
                        hasFilters={hasFilters}
                        onReset={handleResetFilters}
                    />
                )}

            {/* RESPONSIVE ASSIGNMENTS GRID */}

            {isLoaded &&
                result.assignments.length > 0 && (
                    <section
                        aria-label="Mentor topshiriqlari"
                        className={MENTOR_ASSIGNMENTS_GRID_CLASS}
                    >
                        {result.assignments.map((assignment) => (
                            <MentorAssignmentCard
                                key={assignment.slug}
                                assignment={assignment}
                                disabled={interactionDisabled}
                                pendingAction={
                                    pendingAction?.slug === assignment.slug
                                        ? pendingAction.action
                                        : null
                                }
                                onAction={handleRequestAction}
                                editBasePath={MENTOR_ASSIGNMENTS_ROUTE}
                                detailBasePath={ASSIGNMENTS_ROUTE}
                            />
                        ))}
                    </section>
                )}

            {/* CATALOG PAGINATION */}

            {isLoaded && (
                <MentorAssignmentsPagination
                    page={query.page}
                    count={result.count}
                    hasNextPage={result.hasNextPage}
                    hasPreviousPage={result.hasPreviousPage}
                    disabled={interactionDisabled}
                    onPageChange={handlePageChange}
                />
            )}

            {/* ASSIGNMENT ACTION CONFIRMATION */}

            <MentorActionConfirmation
                confirmation={confirmation}
                pending={isMutating}
                onConfirm={handleConfirmAction}
                onCancel={handleCancelConfirmation}
            />
        </Root>
    );
}

// =========================================================
// PROTECTED MENTOR ASSIGNMENTS PAGE
// =========================================================

function MentorAssignmentsCatalog({
    embedded = false,
    externalRefreshVersion = 0,
    onBusyChange,
    onMutationSettled,
}) {
    const {
        user,
        isLoggedIn,
        isLoading,
    } = useSelector(
        (state) => state.auth
    );

    const userId = getMentorUserId(user);

    // =====================================================
    // AUTHENTICATION LOADING
    // =====================================================

    if (isLoading) {
        return (
            <MentorAssignmentPageState
                type="loading"
                title="Mentor huquqlari tekshirilmoqda"
                description="Hisob ma’lumotlari yuklanmoqda."
            />
        );
    }

    // =====================================================
    // AUTHENTICATION REQUIRED
    // =====================================================

    if (!isLoggedIn || !userId) {
        return (
            <MentorAssignmentPageState
                type="forbidden"
                title="Tizimga kirish talab qilinadi"
                description={
                    "Mentor boshqaruv markazidan " +
                    "foydalanish uchun tizimga kiring."
                }
            />
        );
    }

    // =====================================================
    // MENTOR PERMISSION
    // =====================================================

    if (!hasMentorPermission(user)) {
        return (
            <MentorAssignmentPageState
                type="forbidden"
                title="Mentor huquqi talab qilinadi"
                description={
                    "Ushbu boshqaruv markazi faqat " +
                    "mentorlar uchun mavjud."
                }
            />
        );
    }

    // =====================================================
    // AUTHORIZED ACCOUNT CONTENT
    // =====================================================

    return (
        <MentorAssignmentsContent
            key={`mentor-assignments:${userId}`}
            userId={userId}
            embedded={embedded}
            externalRefreshVersion={externalRefreshVersion}
            onBusyChange={onBusyChange}
            onMutationSettled={onMutationSettled}
        />
    );
}

export default MentorAssignmentsCatalog;

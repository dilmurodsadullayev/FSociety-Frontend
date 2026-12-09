// src/components/assignments/mentor/submissions/MentorSubmissionsHeader.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    ArrowLeft,
    GitPullRequest,
    Layers3,
    Loader2,
} from "lucide-react";

import {
    MENTOR_SUBMISSION_QUEUE,
    DEFAULT_SUBMISSION_QUEUE,
    getSubmissionQueueConfig,
} from "./MentorSubmissionFilters";

// =========================================================
// FSOCIETY — MENTOR REVIEW CENTER HEADER
// =========================================================

const MENTOR_ROUTE = "/assignments/mentor";

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

const MUTED_CLASS = `
    text-slate-500 dark:text-slate-400
`;

const BACK_BUTTON_CLASS = `
    inline-flex min-h-[40px] min-w-0
    items-center justify-center gap-2
    rounded-lg border px-3 py-2
    text-xs font-semibold

    border-slate-200/90
    bg-white/80 text-slate-600

    hover:border-violet-300
    hover:text-violet-700
    hover:bg-violet-50

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:border-violet-400/25
    dark:hover:bg-violet-400/[0.06]
    dark:hover:text-violet-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500

    transition-colors
    motion-reduce:transition-none
`;

// =========================================================
// QUEUE DESCRIPTIONS
// =========================================================

const QUEUE_DESCRIPTIONS = Object.freeze({
    [MENTOR_SUBMISSION_QUEUE.ALL]:
        "O‘quvchilar yuborgan barcha yechimlar",

    [MENTOR_SUBMISSION_QUEUE.PENDING]:
        "Mentor tekshiruvini kutayotgan yechimlar",

    [MENTOR_SUBMISSION_QUEUE.ACCEPTED]:
        "Muvaffaqiyatli tasdiqlangan yechimlar",

    [MENTOR_SUBMISSION_QUEUE.CHANGES_REQUESTED]:
        "Qayta ishlash uchun yuborilgan yechimlar",
});

const isValidCount = (value) =>
    Number.isSafeInteger(value) && value >= 0;

// =========================================================
// BACK TO MENTOR CENTER
// =========================================================

const BackToMentorCenter = memo(
    function BackToMentorCenter({
        to,
        disabled = false,
    }) {
        const content = (
            <>
                <ArrowLeft
                    size={16}
                    strokeWidth={1.8}
                    className="shrink-0"
                    aria-hidden="true"
                />

                <span className="min-w-0 break-words">
                    Mentor markazi
                </span>
            </>
        );

        if (disabled) {
            return (
                <span
                    aria-disabled="true"
                    className={`
                        ${BACK_BUTTON_CLASS}
                        w-full cursor-not-allowed
                        opacity-50 sm:w-auto
                    `}
                >
                    {content}
                </span>
            );
        }

        return (
            <Link
                to={to}
                className={`
                    ${BACK_BUTTON_CLASS}
                    w-full sm:w-auto
                `}
            >
                {content}
            </Link>
        );
    }
);

// =========================================================
// HEADER IDENTITY
// =========================================================

const HeaderIdentity = memo(function HeaderIdentity() {
    return (
        <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
                className="
                    relative flex h-11 w-11 shrink-0
                    items-center justify-center
                    overflow-hidden rounded-xl border

                    border-violet-200
                    bg-violet-100/80
                    text-violet-700

                    dark:border-violet-400/15
                    dark:bg-violet-400/10
                    dark:text-violet-300

                    sm:h-12 sm:w-12
                "
            >
                <GitPullRequest
                    size={25}
                    strokeWidth={1.7}
                    aria-hidden="true"
                />
            </div>

            <div className="min-w-0 flex-1">
                <p
                    className="
                        break-words font-mono
                        text-[9px] font-bold
                        tracking-wider
                        text-violet-600

                        dark:text-violet-400
                        sm:text-[10px]
                    "
                >
                    FSOCIETY / REVIEW CENTER
                </p>

                <h1
                    className="
                        mt-0.5 min-w-0 break-words
                        text-xl font-black
                        leading-tight tracking-tight

                        text-slate-900
                        dark:text-slate-100

                        sm:text-2xl
                    "
                >
                    Yechimlar markazi
                </h1>

                <p
                    className={`
                        mt-1 max-w-xl break-words
                        text-[11px] leading-relaxed

                        sm:text-xs
                        ${MUTED_CLASS}
                    `}
                >
                    O‘quvchilar yechimlarini tekshiring,
                    baholang va fikr bildiring.
                </p>
            </div>
        </div>
    );
});

// =========================================================
// MAIN PAGE HEADER
// =========================================================

function MentorSubmissionsHeader({
    backPath = MENTOR_ROUTE,
    disabled = false,
    className = "",
}) {
    return (
        <header
            className={`
                relative isolate
                w-full min-w-0
                overflow-hidden rounded-xl border

                border-violet-200/80
                bg-gradient-to-br
                from-violet-50 via-white to-slate-50
                shadow-sm

                dark:border-violet-400/15
                dark:from-[#211a35]
                dark:via-[#171e2c]
                dark:to-[#101720]

                ${className}
            `}
        >
            {/* TOP ACCENT */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    inset-x-0 top-0 h-[2px]
                    bg-gradient-to-r

                    from-violet-500/90
                    via-violet-500/25
                    to-transparent
                "
            />

            {/* BACKGROUND GLOW */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    -right-12 -top-24 -z-10
                    h-48 w-48 rounded-full

                    bg-violet-400/10 blur-3xl
                    dark:bg-violet-400/[0.07]
                "
            />

            {/* COMPACT HEADER CONTENT */}

            <div
                className="
                    flex min-w-0 flex-col gap-3
                    p-3 sm:p-4

                    md:flex-row
                    md:items-center
                    md:justify-between
                "
            >
                <HeaderIdentity />

                <div className="min-w-0 md:shrink-0">
                    <BackToMentorCenter
                        to={backPath}
                        disabled={disabled}
                    />
                </div>
            </div>
        </header>
    );
}

// =========================================================
// RESULT COUNT
// =========================================================

const SubmissionResultCount = memo(
    function SubmissionResultCount({
        count,
        loading,
    }) {
        if (loading) {
            return (
                <span
                    role="status"
                    className="
                        inline-flex min-w-0
                        items-center gap-1.5
                        text-[11px] font-medium

                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    <Loader2
                        size={14}
                        className="
                            shrink-0
                            motion-safe:animate-spin
                        "
                        aria-hidden="true"
                    />

                    <span>Yuklanmoqda...</span>
                </span>
            );
        }

        if (!isValidCount(count)) {
            return null;
        }

        return (
            <span
                aria-live="polite"
                className="
                    inline-flex min-w-0
                    items-center gap-1.5
                    rounded-lg border
                    px-2.5 py-1.5

                    border-slate-200/90
                    bg-white/90

                    text-[11px] font-semibold
                    tabular-nums text-slate-600

                    dark:border-white/[0.08]
                    dark:bg-[#141c28]/95
                    dark:text-slate-300
                "
            >
                <Layers3
                    size={14}
                    strokeWidth={1.8}
                    className="
                        shrink-0 text-violet-600
                        dark:text-violet-400
                    "
                    aria-hidden="true"
                />

                <span className="break-words">
                    {NUMBER_FORMATTER.format(count)} ta yechim
                </span>
            </span>
        );
    }
);

// =========================================================
// CURRENT QUEUE SECTION HEADER
// =========================================================

export const MentorSubmissionsSectionHeader = memo(
    function MentorSubmissionsSectionHeader({
        queue = DEFAULT_SUBMISSION_QUEUE,
        count = null,
        loading = false,
        search = "",
        className = "",
    }) {
        const config =
            getSubmissionQueueConfig(queue);

        const Icon = config.Icon;

        const title =
            config.value === MENTOR_SUBMISSION_QUEUE.ALL
                ? "Barcha yechimlar"
                : config.label;

        const hasSearch =
            typeof search === "string" &&
            Boolean(search.trim());

        const description = hasSearch
            ? "Qidiruv bo‘yicha topilgan yechimlar"
            : QUEUE_DESCRIPTIONS[config.value] ||
                QUEUE_DESCRIPTIONS[
                    MENTOR_SUBMISSION_QUEUE.ALL
                ];

        return (
            <div
                className={`
                    flex w-full min-w-0 flex-wrap
                    items-center justify-between
                    gap-x-3 gap-y-2 px-0.5

                    ${className}
                `}
            >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <div
                        className={`
                            flex h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-lg border

                            ${config.activeClass}
                        `}
                    >
                        <Icon
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2
                            className="
                                min-w-0 break-words
                                text-sm font-bold
                                leading-snug

                                text-slate-900
                                dark:text-slate-100

                                sm:text-base
                            "
                        >
                            {title}
                        </h2>

                        <p
                            className={`
                                mt-0.5 break-words
                                text-[10px]
                                leading-relaxed

                                sm:text-[11px]
                                ${MUTED_CLASS}
                            `}
                        >
                            {description}
                        </p>
                    </div>
                </div>

                <SubmissionResultCount
                    count={count}
                    loading={loading}
                />
            </div>
        );
    }
);

export default memo(MentorSubmissionsHeader);

// src/components/assignments/mentor/review/MentorReviewAttemptHistory.jsx

import React, { memo } from "react";

import {
    AlertCircle,
    CalendarClock,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    FileCode2,
    History,
    Inbox,
    LockKeyhole,
    RefreshCw,
} from "lucide-react";

import {
    normalizeAssignmentResourceId,
} from "../../../../services/assignments/assignmentsApi";

// =========================================================
// FSOCIETY — MENTOR REVIEW ATTEMPT HISTORY
// =========================================================

const DEFAULT_PAGE_SIZE = 10;

const MONTHS = [
    "yanvar", "fevral", "mart", "aprel",
    "may", "iyun", "iyul", "avgust",
    "sentabr", "oktabr", "noyabr", "dekabr",
];

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

const PANEL_CLASS = `
    min-w-0 overflow-hidden rounded-2xl border
    border-slate-200/90 bg-white/95 shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#141b28]/95
`;

const BUTTON_CLASS = `
    inline-flex min-h-[34px]
    items-center justify-center gap-1.5
    rounded-lg border px-3 py-1.5
    border-slate-200 bg-white
    text-xs font-medium text-slate-600
    hover:border-violet-400
    hover:text-violet-700
    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:text-violet-300
    outline-none transition-colors
    focus-visible:ring-2 focus-visible:ring-violet-500
    disabled:cursor-not-allowed disabled:opacity-40
    motion-reduce:transition-none
`;

// =========================================================
// HELPERS
// =========================================================

const getValidId = (value) => {
    try {
        const id = normalizeAssignmentResourceId(value);

        if (
            id.length > 19 ||
            (
                id.length === 19 &&
                id > "9223372036854775807"
            )
        ) {
            return null;
        }

        return id;

    } catch {
        return null;
    }
};

const getNumberLabel = (value) =>
    Number.isSafeInteger(value) && value >= 0
        ? String(value)
        : "—";

const getAttemptNumber = (value) =>
    Number.isSafeInteger(value) && value > 0
        ? String(value).padStart(2, "0")
        : "—";

const getErrorMessage = (error) => {
    if (typeof error?.message === "string") {
        return error.message;
    }

    if (typeof error === "string") {
        return error;
    }

    return "Urinishlarni yuklab bo‘lmadi.";
};

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return "—";
    }

    const parts = Object.fromEntries(
        dateFormatter.formatToParts(date).map(
            ({ type, value }) => [type, value]
        )
    );

    const month = MONTHS[Number(parts.month) - 1];

    if (!month) return "—";

    return `${Number(parts.day)}-${month}, ` +
        `${parts.year}-yil, ${parts.hour}:${parts.minute}`;
};

// =========================================================
// ATTEMPT HISTORY CARD
// =========================================================

const ReviewAttemptCard = memo(function ReviewAttemptCard({
    attempt,
    active = false,
    latest = false,
    last = false,
    onSelect,
}) {
    const attemptId = getValidId(attempt?.id);

    if (!attemptId) {
        return null;
    }

    const date = formatDate(attempt.submitted_at);

    return (
        <div className="flex min-w-0 items-stretch gap-2">

            {/* TIMELINE */}

            <div
                aria-hidden="true"
                className="
                    flex w-4 shrink-0
                    flex-col items-center
                "
            >
                <span
                    className={`
                        mt-4 h-2.5 w-2.5
                        shrink-0 rounded-full border-2

                        ${active
                            ? `
                                border-violet-300
                                bg-violet-600
                                dark:border-violet-400
                            `
                            : `
                                border-slate-300
                                bg-slate-200
                                dark:border-slate-500
                                dark:bg-slate-700
                            `}
                    `}
                />

                {!last && (
                    <span
                        className="
                            mt-1 w-px flex-1
                            bg-slate-200
                            dark:bg-white/[0.08]
                        "
                    />
                )}
            </div>

            {/* ATTEMPT CARD */}

            <button
                type="button"
                aria-pressed={active}
                onClick={() => onSelect?.(attemptId)}
                className={`
                    group min-w-0 flex-1
                    rounded-xl border p-3 text-left
                    outline-none transition-all duration-200
                    focus-visible:ring-2
                    focus-visible:ring-violet-500
                    motion-reduce:transition-none

                    ${active
                        ? `
                            border-violet-400/50
                            bg-violet-500/[0.07]
                            dark:border-violet-500/40
                            dark:bg-violet-500/10
                        `
                        : `
                            border-slate-200/80
                            bg-slate-50/80
                            hover:border-violet-400/40
                            dark:border-white/[0.06]
                            dark:bg-white/[0.025]
                        `}
                `}
            >

                {/* ATTEMPT NUMBER */}

                <div
                    className="
                        flex min-w-0 items-center
                        justify-between gap-2
                    "
                >
                    <span
                        className={`
                            text-xs font-bold

                            ${active
                                ? "text-violet-700 dark:text-violet-300"
                                : "text-slate-800 dark:text-slate-200"}
                        `}
                    >
                        {getAttemptNumber(
                            attempt.attempt_number
                        )}-urinish
                    </span>

                    {active && (
                        <CheckCircle2
                            size={16}
                            className="
                                shrink-0 text-violet-600
                                dark:text-violet-400
                            "
                            aria-hidden="true"
                        />
                    )}
                </div>

                {/* SUBMISSION DATE */}

                <div
                    className="
                        mt-2 flex min-w-0
                        items-start gap-1.5
                        text-[11px] text-slate-500
                        dark:text-slate-400
                    "
                >
                    <CalendarClock
                        size={13}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />

                    <span className="min-w-0 break-words">
                        {date}
                    </span>
                </div>

                {/* SOURCE INFORMATION */}

                <div
                    className="
                        mt-2 flex flex-wrap
                        items-center gap-x-3 gap-y-1
                        text-[10px] text-slate-500
                        dark:text-slate-400
                    "
                >
                    <span
                        className="
                            inline-flex items-center gap-1
                        "
                    >
                        <FileCode2 size={12} />

                        {getNumberLabel(
                            attempt.line_count
                        )} qator
                    </span>

                    <span>
                        {getNumberLabel(
                            attempt.character_count
                        )} belgi
                    </span>
                </div>

                {/* LATEST ATTEMPT */}

                {latest && (
                    <span
                        className="
                            mt-2.5 inline-flex
                            items-center gap-1.5
                            rounded-full
                            bg-emerald-500/10
                            px-2 py-1 text-[10px]
                            font-semibold
                            text-emerald-700
                            dark:text-emerald-400
                        "
                    >
                        <span
                            aria-hidden="true"
                            className="
                                h-1.5 w-1.5 rounded-full
                                bg-emerald-500
                            "
                        />

                        Eng so‘nggi urinish
                    </span>
                )}
            </button>
        </div>
    );
});

// =========================================================
// SKELETON
// =========================================================

const SkeletonBlock = ({ className = "" }) => (
    <div
        aria-hidden="true"
        className={`
            rounded-md bg-slate-200/90
            dark:bg-white/[0.07]
            ${className}
        `}
    />
);

const AttemptHistorySkeleton = memo(
    function AttemptHistorySkeleton() {
        return (
            <div
                role="status"
                aria-label="Urinishlar yuklanmoqda"
                aria-busy="true"
                className="space-y-3 p-3 motion-safe:animate-pulse"
            >
                {Array.from({ length: 3 }, (_, index) => (
                    <div
                        key={`review-attempt-skeleton-${index}`}
                        className="flex items-stretch gap-2"
                    >
                        <div className="flex w-4 shrink-0 flex-col items-center">
                            <SkeletonBlock
                                className="mt-4 h-2.5 w-2.5 !rounded-full"
                            />

                            {index !== 2 && (
                                <SkeletonBlock
                                    className="mt-1 w-px flex-1"
                                />
                            )}
                        </div>

                        <div
                            className="
                                min-w-0 flex-1 space-y-3
                                rounded-xl border p-3
                                border-slate-200/80
                                dark:border-white/[0.06]
                            "
                        >
                            <div className="flex items-center justify-between">
                                <SkeletonBlock
                                    className="h-3 w-24"
                                />

                                <SkeletonBlock
                                    className="h-4 w-4 !rounded-full"
                                />
                            </div>

                            <SkeletonBlock
                                className="h-2.5 w-36 max-w-full"
                            />

                            <div className="flex gap-3">
                                <SkeletonBlock
                                    className="h-2.5 w-14"
                                />

                                <SkeletonBlock
                                    className="h-2.5 w-16"
                                />
                            </div>

                            {index === 0 && (
                                <SkeletonBlock
                                    className="h-5 w-28 !rounded-full"
                                />
                            )}
                        </div>
                    </div>
                ))}
            </div>
        );
    }
);

// =========================================================
// EMPTY STATE
// =========================================================

const AttemptHistoryEmpty = memo(
    function AttemptHistoryEmpty() {
        return (
            <div className="px-4 py-8 text-center">
                <div
                    className="
                        mx-auto flex h-12 w-12
                        items-center justify-center
                        rounded-2xl
                        bg-slate-100 text-slate-400
                        dark:bg-white/[0.05]
                    "
                >
                    <Inbox size={25} />
                </div>

                <p
                    className="
                        mt-3 text-xs font-semibold
                        text-slate-700 dark:text-slate-300
                    "
                >
                    Urinishlar mavjud emas
                </p>

                <p
                    className="
                        mt-1.5 text-[11px] leading-relaxed
                        text-slate-500 dark:text-slate-400
                    "
                >
                    O‘quvchi yuborgan kod nusxalari
                    shu yerda ko‘rinadi.
                </p>
            </div>
        );
    }
);

// =========================================================
// ERROR STATE
// =========================================================

const AttemptHistoryError = memo(
    function AttemptHistoryError({
        error,
        page,
        onRetry,
        onPageChange,
    }) {
        return (
            <div
                role="alert"
                className="space-y-3 px-4 py-6 text-center"
            >
                <AlertCircle
                    size={26}
                    className="mx-auto text-rose-500"
                />

                <p
                    className="
                        break-words text-xs leading-relaxed
                        text-slate-500 dark:text-slate-400
                    "
                >
                    {getErrorMessage(error)}
                </p>

                <div className="flex flex-wrap justify-center gap-2">
                    <button
                        type="button"
                        onClick={onRetry}
                        disabled={
                            typeof onRetry !== "function"
                        }
                        className={BUTTON_CLASS}
                    >
                        <RefreshCw size={13} />
                        Qayta urinish
                    </button>

                    {page > 1 && (
                        <button
                            type="button"
                            onClick={() => onPageChange?.(1)}
                            className={BUTTON_CLASS}
                        >
                            Birinchi sahifa
                        </button>
                    )}
                </div>
            </div>
        );
    }
);

// =========================================================
// HISTORY PAGINATION
// =========================================================

const AttemptHistoryPagination = memo(
    function AttemptHistoryPagination({
        page,
        count,
        pageSize,
        hasNext,
        hasPrevious,
        onPageChange,
    }) {
        const totalPages = Math.max(
            1,
            Math.ceil(count / pageSize)
        );

        if (!hasNext && !hasPrevious) {
            return null;
        }

        return (
            <nav
                aria-label="Urinishlar sahifalari"
                className="
                    flex items-center justify-between gap-2
                    border-t border-slate-200/80 p-3
                    dark:border-white/[0.06]
                "
            >
                <button
                    type="button"
                    aria-label="Oldingi sahifa"
                    disabled={!hasPrevious || page <= 1}
                    onClick={() => onPageChange?.(page - 1)}
                    className={BUTTON_CLASS}
                >
                    <ChevronLeft size={16} />
                </button>

                <span
                    className="
                        text-[11px] font-medium tabular-nums
                        text-slate-500 dark:text-slate-400
                    "
                >
                    {page} / {totalPages}
                </span>

                <button
                    type="button"
                    aria-label="Keyingi sahifa"
                    disabled={!hasNext}
                    onClick={() => onPageChange?.(page + 1)}
                    className={BUTTON_CLASS}
                >
                    <ChevronRight size={16} />
                </button>
            </nav>
        );
    }
);

// =========================================================
// MAIN ATTEMPT HISTORY
// =========================================================

function MentorReviewAttemptHistory({
    attempts = [],
    count = 0,
    selectedAttemptId = null,
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE,
    hasNext = false,
    hasPrevious = false,
    loading = false,
    error = null,
    onSelect,
    onPageChange,
    onRetry,
}) {
    const safeAttempts = Array.isArray(attempts)
        ? attempts.filter(
            (attempt) =>
                attempt &&
                typeof attempt === "object" &&
                getValidId(attempt.id) !== null
        )
        : [];

    const safeCount =
        Number.isSafeInteger(count) && count >= 0
            ? count
            : safeAttempts.length;

    const safePage =
        Number.isSafeInteger(page) && page > 0
            ? page
            : 1;

    const safePageSize =
        Number.isSafeInteger(pageSize) && pageSize > 0
            ? pageSize
            : DEFAULT_PAGE_SIZE;

    const activeAttemptId =
        getValidId(selectedAttemptId);

    return (
        <aside
            aria-label="Yuborilgan urinishlar tarixi"
            className={PANEL_CLASS}
        >

            {/* HEADER */}

            <div
                className="
                    flex items-center
                    justify-between gap-2
                    border-b border-slate-200/80 p-3.5
                    dark:border-white/[0.06]
                "
            >
                <div className="flex min-w-0 items-center gap-2">
                    <div
                        className="
                            flex h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-xl bg-violet-500/10
                            text-violet-600 dark:text-violet-400
                        "
                    >
                        <History size={19} />
                    </div>

                    <div className="min-w-0">
                        <h2
                            className="
                                text-xs font-bold
                                text-slate-800
                                dark:text-slate-100
                            "
                        >
                            Urinishlar tarixi
                        </h2>

                        <p
                            className="
                                mt-1 text-[10px]
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            Yuborilgan kod versiyalari
                        </p>
                    </div>
                </div>

                {!loading && !error && (
                    <span
                        className="
                            shrink-0 rounded-lg
                            bg-violet-500/10 px-2 py-1
                            text-[10px] font-semibold
                            text-violet-700
                            dark:text-violet-400
                        "
                    >
                        {safeCount} ta
                    </span>
                )}
            </div>

            {/* LOADING */}

            {loading && (
                <AttemptHistorySkeleton />
            )}

            {/* ERROR */}

            {!loading && error && (
                <AttemptHistoryError
                    error={error}
                    page={safePage}
                    onRetry={onRetry}
                    onPageChange={onPageChange}
                />
            )}

            {/* EMPTY */}

            {!loading &&
                !error &&
                safeAttempts.length === 0 && (
                    <AttemptHistoryEmpty />
                )}

            {/* TIMELINE */}

            {!loading &&
                !error &&
                safeAttempts.length > 0 && (
                    <div className="max-h-[520px] overflow-y-auto space-y-2.5 p-3">

                        {safeAttempts.map((attempt, index) => (
                            <ReviewAttemptCard
                                key={String(attempt.id)}
                                attempt={attempt}
                                active={
                                    getValidId(attempt.id) ===
                                    activeAttemptId
                                }
                                latest={
                                    safePage === 1 && index === 0
                                }
                                last={
                                    index === safeAttempts.length - 1
                                }
                                onSelect={onSelect}
                            />
                        ))}
                    </div>
                )}

            {/* PAGINATION */}

            {!loading && !error && (
                <AttemptHistoryPagination
                    page={safePage}
                    count={safeCount}
                    pageSize={safePageSize}
                    hasNext={hasNext}
                    hasPrevious={hasPrevious}
                    onPageChange={onPageChange}
                />
            )}

            {/* FOOTER */}

            <div
                className="
                    flex items-start gap-2
                    border-t border-slate-200/80
                    bg-slate-50/70 px-3 py-3
                    dark:border-white/[0.06]
                    dark:bg-white/[0.02]
                "
            >
                <LockKeyhole
                    size={14}
                    className="
                        mt-0.5 shrink-0
                        text-emerald-600
                        dark:text-emerald-400
                    "
                />

                <p
                    className="
                        text-[10px] leading-relaxed
                        text-slate-500 dark:text-slate-400
                    "
                >
                    Yuborilgan kod nusxalari
                    o‘zgartirilmaydi. Har bir urinish
                    alohida saqlanadi.
                </p>
            </div>
        </aside>
    );
}

export default memo(MentorReviewAttemptHistory);

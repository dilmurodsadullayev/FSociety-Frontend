// src/components/assignments/mentor/review/MentorReviewAttemptHistory.jsx

import React, { memo } from "react";

import {
    AlertCircle,
    CalendarClock,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Code2,
    FileCode2,
    History,
    LockKeyhole,
    RefreshCw,
} from "lucide-react";

import {
    formatAssignmentDeadline,
    formatAssignmentNumber,
} from "../../../../utils/assignments/assignmentFormatters";

// =========================================================
// FSOCIETY — MENTOR REVIEW ATTEMPT HISTORY
// =========================================================

const EMPTY_ATTEMPTS = Object.freeze([]);

const PANEL_CLASS = `
    w-full min-w-0 overflow-hidden
    rounded-xl border shadow-sm

    border-slate-200/90
    bg-white

    dark:border-white/[0.09]
    dark:bg-[#141b28]
`;

const CONTROL_CLASS = `
    inline-flex h-10 w-10 shrink-0
    items-center justify-center
    rounded-lg border

    border-slate-200
    bg-white
    text-slate-600

    hover:border-violet-400
    hover:bg-violet-500/5
    hover:text-violet-600

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-400
    dark:hover:text-violet-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500

    disabled:cursor-not-allowed
    disabled:opacity-40

    transition-colors
    motion-reduce:transition-none
`;

// =========================================================
// HELPERS
// =========================================================

const formatNumber = (value) =>
    formatAssignmentNumber(value) ?? "—";

const formatAttemptNumber = (value) => {
    if (!Number.isSafeInteger(value) || value < 1) {
        return "—";
    }

    return String(value).padStart(2, "0");
};

const formatDate = (value) =>
    formatAssignmentDeadline(value);

const sameId = (left, right) => {
    if (
        left === null ||
        left === undefined ||
        right === null ||
        right === undefined
    ) {
        return false;
    }

    return String(left) === String(right);
};

const getErrorMessage = (error) => {
    if (typeof error === "string" && error.trim()) {
        return error;
    }

    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    return "Urinishlar tarixini yuklab bo‘lmadi.";
};

// =========================================================
// HISTORY HEADER
// =========================================================

const HistoryHeader = memo(function HistoryHeader({
    count,
    loading,
}) {
    return (
        <div
            className="
                flex min-w-0 items-center gap-2.5
                border-b px-3 py-3

                border-slate-200/80
                dark:border-white/[0.07]
            "
        >
            <div
                className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-lg

                    bg-violet-500/10
                    text-violet-600
                    dark:text-violet-400
                "
            >
                <History
                    size={18}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </div>

            <div className="min-w-0 flex-1">
                <h2
                    className="
                        break-words text-xs font-bold
                        text-slate-900 dark:text-slate-100
                    "
                >
                    Urinishlar tarixi
                </h2>

                <p
                    className="
                        mt-0.5 text-[11px]
                        text-slate-500 dark:text-slate-400
                    "
                >
                    Kod versiyalari
                </p>
            </div>

            <span
                aria-label={`Jami ${formatNumber(count)} ta urinish`}
                className="
                    shrink-0 rounded-md
                    bg-violet-500/10 px-2 py-1

                    font-mono text-[11px] font-bold
                    tabular-nums

                    text-violet-700
                    dark:text-violet-300
                "
            >
                {loading ? "…" : formatNumber(count)}
            </span>
        </div>
    );
});

// =========================================================
// ATTEMPT METADATA
// =========================================================

const AttemptMetadata = memo(function AttemptMetadata({
    attempt,
}) {
    const submittedAt = formatDate(attempt.submitted_at);

    return (
        <div className="mt-1.5 min-w-0 space-y-1.5">
            <div
                title={submittedAt?.full}
                className="
                    flex min-w-0 items-center gap-1.5
                    text-[11px] leading-snug

                    text-slate-500 dark:text-slate-400
                "
            >
                <CalendarClock
                    size={12}
                    className="shrink-0"
                    aria-hidden="true"
                />

                {submittedAt ? (
                    <time dateTime={attempt.submitted_at}>
                        {submittedAt.short}
                    </time>
                ) : (
                    <span>Sana mavjud emas</span>
                )}
            </div>

            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center gap-x-3 gap-y-1

                    text-[11px]
                    text-slate-500 dark:text-slate-400
                "
            >
                <span className="inline-flex items-center gap-1">
                    <Code2
                        size={12}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    {formatNumber(attempt.line_count)} qator
                </span>

                <span className="inline-flex items-center gap-1">
                    <FileCode2
                        size={12}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    {formatNumber(attempt.character_count)} belgi
                </span>
            </div>
        </div>
    );
});

// =========================================================
// ATTEMPT TIMELINE ITEM
// =========================================================

const AttemptItem = memo(function AttemptItem({
    attempt,
    selected = false,
    latest = false,
    last = false,
    disabled = false,
    onSelect,
}) {
    return (
        <li className="relative flex min-w-0 gap-2.5">
            {/* Timeline */}

            <div
                aria-hidden="true"
                className="
                    relative flex w-3 shrink-0
                    justify-center
                "
            >
                {!last && (
                    <span
                        className="
                            absolute bottom-[-6px] top-4
                            w-px

                            bg-slate-200
                            dark:bg-white/10
                        "
                    />
                )}

                <span
                    className={`
                        relative z-10 mt-[17px]
                        h-2.5 w-2.5 shrink-0
                        rounded-full border-2

                        ${selected
                            ? `
                                border-violet-500
                                bg-violet-500
                                ring-4 ring-violet-500/15
                            `
                            : `
                                border-slate-300
                                bg-white

                                dark:border-slate-600
                                dark:bg-[#141b28]
                            `
                        }
                    `}
                />
            </div>

            {/* Attempt button */}

            <button
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                aria-label={
                    `${formatAttemptNumber(
                        attempt.attempt_number
                    )}-urinish${latest ? ", eng so‘nggi" : ""}`
                }
                onClick={() => onSelect?.(attempt.id)}
                className={`
                    group relative w-full min-w-0
                    rounded-lg border px-3 py-2.5
                    text-left

                    transition-colors duration-150
                    motion-reduce:transition-none

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-violet-500

                    disabled:cursor-not-allowed
                    disabled:opacity-60

                    ${selected
                        ? `
                            border-violet-400/40
                            bg-violet-500/[0.07]

                            dark:border-violet-400/30
                            dark:bg-violet-500/[0.11]
                        `
                        : `
                            border-transparent
                            bg-transparent

                            hover:border-slate-200
                            hover:bg-slate-50

                            dark:hover:border-white/[0.07]
                            dark:hover:bg-white/[0.035]
                        `
                    }
                `}
            >
                <div
                    className="
                        flex min-w-0 items-center
                        justify-between gap-2
                    "
                >
                    <span
                        className={`
                            min-w-0 break-words
                            text-xs font-bold

                            ${selected
                                ? `
                                    text-violet-700
                                    dark:text-violet-300
                                `
                                : `
                                    text-slate-700
                                    dark:text-slate-200
                                `
                            }
                        `}
                    >
                        {formatAttemptNumber(
                            attempt.attempt_number
                        )}-urinish
                    </span>

                    {selected && (
                        <CheckCircle2
                            size={14}
                            className="
                                shrink-0 text-violet-500
                                dark:text-violet-400
                            "
                            aria-hidden="true"
                        />
                    )}
                </div>

                <AttemptMetadata attempt={attempt} />

                {latest && (
                    <div
                        className="
                            mt-2 inline-flex max-w-full
                            items-center gap-1.5

                            text-[10px] font-semibold

                            text-emerald-700
                            dark:text-emerald-400
                        "
                    >
                        <span
                            aria-hidden="true"
                            className="
                                h-1.5 w-1.5 shrink-0
                                rounded-full bg-emerald-500
                            "
                        />

                        Eng so‘nggi urinish
                    </div>
                )}
            </button>
        </li>
    );
});

// =========================================================
// LOADING SKELETON
// =========================================================

const AttemptHistorySkeleton = memo(
    function AttemptHistorySkeleton() {
        return (
            <div
                role="status"
                aria-label="Urinishlar yuklanmoqda"
                className="
                    space-y-2 p-3
                    motion-safe:animate-pulse
                "
            >
                {[0, 1, 2].map((item) => (
                    <div
                        key={item}
                        aria-hidden="true"
                        className="flex gap-2.5"
                    >
                        <div
                            className="
                                mt-4 h-2.5 w-2.5 shrink-0
                                rounded-full

                                bg-slate-200
                                dark:bg-white/10
                            "
                        />

                        <div
                            className="
                                min-w-0 flex-1 space-y-2
                                rounded-lg border p-3

                                border-slate-200/70
                                dark:border-white/[0.06]
                            "
                        >
                            <div
                                className="
                                    h-3 w-24 max-w-full rounded
                                    bg-slate-200 dark:bg-white/10
                                "
                            />

                            <div
                                className="
                                    h-2.5 w-32 max-w-full rounded
                                    bg-slate-100 dark:bg-white/[0.06]
                                "
                            />

                            <div className="flex gap-3">
                                <div
                                    className="
                                        h-2 w-12 rounded
                                        bg-slate-100 dark:bg-white/[0.06]
                                    "
                                />

                                <div
                                    className="
                                        h-2 w-14 rounded
                                        bg-slate-100 dark:bg-white/[0.06]
                                    "
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }
);

// =========================================================
// HISTORY ERROR
// =========================================================

const AttemptHistoryError = memo(
    function AttemptHistoryError({
        error,
        disabled,
        onRetry,
    }) {
        return (
            <div
                role="alert"
                className="px-3 py-5 text-center"
            >
                <div
                    className="
                        mx-auto flex h-10 w-10
                        items-center justify-center
                        rounded-xl

                        bg-rose-500/10
                        text-rose-600 dark:text-rose-400
                    "
                >
                    <AlertCircle size={20} />
                </div>

                <p
                    className="
                        mt-3 break-words text-xs font-bold
                        text-slate-800 dark:text-slate-200
                    "
                >
                    Urinishlarni yuklab bo‘lmadi
                </p>

                <p
                    className="
                        mt-1.5 break-words text-[11px]
                        leading-relaxed

                        text-slate-500 dark:text-slate-400
                    "
                >
                    {getErrorMessage(error)}
                </p>

                {typeof onRetry === "function" && (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={onRetry}
                        className="
                            mt-3 inline-flex min-h-[40px]
                            items-center justify-center
                            gap-2 rounded-lg border px-3

                            border-violet-500/20
                            bg-violet-500/10

                            text-xs font-semibold
                            text-violet-700
                            dark:text-violet-300

                            hover:bg-violet-500/15

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-violet-500

                            disabled:cursor-not-allowed
                            disabled:opacity-50

                            transition-colors
                        "
                    >
                        <RefreshCw size={13} />
                        Qayta urinish
                    </button>
                )}
            </div>
        );
    }
);

// =========================================================
// EMPTY HISTORY
// =========================================================

const EmptyHistory = memo(function EmptyHistory() {
    return (
        <div className="px-3 py-6 text-center">
            <div
                className="
                    mx-auto flex h-10 w-10
                    items-center justify-center
                    rounded-xl

                    bg-slate-100
                    text-slate-500

                    dark:bg-white/[0.04]
                    dark:text-slate-400
                "
            >
                <FileCode2 size={20} />
            </div>

            <p
                className="
                    mt-3 text-xs font-bold
                    text-slate-700 dark:text-slate-200
                "
            >
                Urinishlar mavjud emas
            </p>

            <p
                className="
                    mt-1 text-[11px] leading-relaxed
                    text-slate-500 dark:text-slate-400
                "
            >
                O‘quvchi yuborgan kod versiyalari
                shu yerda ko‘rinadi.
            </p>
        </div>
    );
});

// =========================================================
// COMPACT PAGINATION
// =========================================================

const HistoryPagination = memo(function HistoryPagination({
    page,
    pageSize,
    count,
    hasNext,
    hasPrevious,
    disabled,
    onPageChange,
}) {
    const validCount =
        Number.isSafeInteger(count) && count >= 0
            ? count
            : 0;

    const totalPages = Math.max(
        1,
        Math.ceil(validCount / pageSize)
    );

    if (totalPages <= 1 && !hasNext && !hasPrevious) {
        return null;
    }

    return (
        <nav
            aria-label="Urinishlar sahifalari"
            className="
                flex min-w-0 items-center justify-between
                gap-2 border-t px-3 py-2

                border-slate-200/80
                dark:border-white/[0.07]
            "
        >
            <button
                type="button"
                disabled={
                    disabled ||
                    !hasPrevious ||
                    page <= 1 ||
                    typeof onPageChange !== "function"
                }
                onClick={() => onPageChange?.(page - 1)}
                className={CONTROL_CLASS}
                aria-label="Oldingi sahifa"
                title="Oldingi sahifa"
            >
                <ChevronLeft size={17} />
            </button>

            <div
                aria-live="polite"
                className="
                    min-w-0 text-center
                    text-xs font-medium tabular-nums

                    text-slate-500 dark:text-slate-400
                "
            >
                <span
                    className="
                        font-bold text-slate-800
                        dark:text-slate-200
                    "
                >
                    {page}
                </span>

                {" / "}

                {totalPages}

                <p className="mt-0.5 text-[10px]">
                    Sahifa
                </p>
            </div>

            <button
                type="button"
                disabled={
                    disabled ||
                    !hasNext ||
                    typeof onPageChange !== "function"
                }
                onClick={() => onPageChange?.(page + 1)}
                className={CONTROL_CLASS}
                aria-label="Keyingi sahifa"
                title="Keyingi sahifa"
            >
                <ChevronRight size={17} />
            </button>
        </nav>
    );
});

// =========================================================
// IMMUTABLE CODE NOTICE
// =========================================================

const HistoryFooter = memo(function HistoryFooter() {
    return (
        <div
            className="
                flex min-w-0 items-start gap-2
                border-t px-3 py-2.5

                border-slate-200/80
                bg-slate-50/80

                dark:border-white/[0.07]
                dark:bg-[#111824]
            "
        >
            <LockKeyhole
                size={13}
                className="
                    mt-0.5 shrink-0
                    text-emerald-600 dark:text-emerald-400
                "
                aria-hidden="true"
            />

            <p
                className="
                    min-w-0 break-words text-[11px]
                    leading-relaxed

                    text-slate-500 dark:text-slate-400
                "
            >
                Har bir kod versiyasi o‘zgarmas
                holda alohida saqlanadi.
            </p>
        </div>
    );
});

// =========================================================
// MAIN ATTEMPT HISTORY
// =========================================================

function MentorReviewAttemptHistory({
    attempts = EMPTY_ATTEMPTS,
    count = 0,
    selectedAttemptId = null,

    page = 1,
    pageSize = 10,

    hasNext = false,
    hasPrevious = false,

    loading = false,
    error = null,
    disabled = false,

    onSelect,
    onPageChange,
    onRetry,
}) {
    const validAttempts = Array.isArray(attempts)
        ? attempts.filter(
            (attempt) =>
                attempt &&
                typeof attempt === "object" &&
                attempt.id !== null &&
                attempt.id !== undefined
        )
        : EMPTY_ATTEMPTS;

    const currentPage =
        Number.isSafeInteger(page) && page > 0
            ? page
            : 1;

    const currentPageSize =
        Number.isSafeInteger(pageSize) && pageSize > 0
            ? pageSize
            : 10;

    const controlsDisabled = disabled || loading;

    // Backend returns newest attempts first.
    // Only the first item on page one is the latest.

    const latestAttemptId =
        currentPage === 1 && validAttempts.length > 0
            ? validAttempts[0].id
            : null;

    return (
        <section
            aria-label="Urinishlar tarixi"
            aria-busy={loading}
            className={PANEL_CLASS}
        >
            <HistoryHeader
                count={count}
                loading={loading}
            />

            {/* HISTORY CONTENT */}

            {loading ? (
                <AttemptHistorySkeleton />
            ) : error ? (
                <AttemptHistoryError
                    error={error}
                    disabled={controlsDisabled}
                    onRetry={onRetry}
                />
            ) : validAttempts.length === 0 ? (
                <EmptyHistory />
            ) : (
                <div
                    className="
                        max-h-[280px] min-w-0
                        overflow-y-auto overscroll-contain

                        sm:max-h-[340px]

                        lg:max-h-[clamp(240px,42vh,420px)]
                    "
                >
                    <ol className="space-y-1.5 p-2.5">
                        {validAttempts.map((attempt, index) => (
                            <AttemptItem
                                key={String(attempt.id)}
                                attempt={attempt}
                                selected={sameId(
                                    attempt.id,
                                    selectedAttemptId
                                )}
                                latest={sameId(
                                    attempt.id,
                                    latestAttemptId
                                )}
                                last={
                                    index === validAttempts.length - 1
                                }
                                disabled={
                                    controlsDisabled ||
                                    typeof onSelect !== "function"
                                }
                                onSelect={onSelect}
                            />
                        ))}
                    </ol>
                </div>
            )}

            {/* PAGINATION */}

            {!error && (
                <HistoryPagination
                    page={currentPage}
                    pageSize={currentPageSize}
                    count={count}
                    hasNext={hasNext}
                    hasPrevious={hasPrevious}
                    disabled={controlsDisabled}
                    onPageChange={onPageChange}
                />
            )}

            {/* FOOTER */}

            <HistoryFooter />
        </section>
    );
}

export default memo(MentorReviewAttemptHistory);
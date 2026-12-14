
// src/components/problems-page/ProblemsResultsHeader.jsx

import React, {
    memo,
    useId,
} from "react";

import {
    LayoutGrid,
    Loader2,
} from "lucide-react";


// =========================================================
// NUMBER HELPERS
// =========================================================

const safeNumber = (value) => {

    const number = Number(value);

    if (
        !Number.isFinite(number) ||
        number < 0
    ) {
        return 0;
    }

    return Math.floor(number);
};


const formatNumber = (value) => {

    return value.toLocaleString("uz-UZ");
};


// =========================================================
// RESULTS COUNT BADGE
// =========================================================

const ResultsCount = memo(({
    count,
    resolved = false,
    loading = false,
}) => (

    <span
        title={
            resolved

                ? `${formatNumber(count)} ta muammo`

                : "Muammolar soni hali aniqlanmagan"
        }

        className="
            inline-flex min-h-6 min-w-[28px]

            shrink-0 items-center
            justify-center

            rounded-md border

            border-cyan-200/80

            bg-cyan-50

            px-1.5 py-0.5

            font-mono text-[10px]

            font-bold tabular-nums

            text-cyan-700

            dark:border-cyan-400/15

            dark:bg-cyan-400/[0.08]

            dark:text-cyan-300
        "
    >

        {
            resolved

                ? formatNumber(count)

                : loading

                    ? "…"

                    : "—"
        }

    </span>
));

ResultsCount.displayName = "ResultsCount";


// =========================================================
// RESULTS LOADING
// =========================================================

const ResultsLoading = memo(({
    resolved = false,
}) => (

    <span
        className="
            inline-flex shrink-0

            items-center gap-1.5

            text-[11px] font-medium

            text-cyan-700

            dark:text-cyan-300
        "
    >
        <Loader2
            size={14}
            strokeWidth={2}

            aria-hidden="true"

            className="
                shrink-0 animate-spin

                motion-reduce:animate-none
            "
        />

        {
            resolved

                ? "Yangilanmoqda..."

                : "Yuklanmoqda..."
        }
    </span>
));

ResultsLoading.displayName = "ResultsLoading";


// =========================================================
// RESULT RANGE
// =========================================================

const ResultRange = memo(({
    count,
    start,
    end,
}) => (

    <span
        className="
            inline-flex flex-wrap

            items-center gap-1.5

            text-[11px]
            font-medium tabular-nums

            text-slate-500

            dark:text-slate-400
        "
    >

        <span className="hidden sm:inline">
            Ko‘rsatilmoqda:
        </span>

        <strong
            className="
                font-bold

                text-slate-900

                dark:text-slate-200
            "
        >
            {formatNumber(start)}
            {"–"}
            {formatNumber(end)}
        </strong>

        <span
            aria-hidden="true"

            className="
                text-slate-400

                dark:text-slate-600
            "
        >
            /
        </span>

        <span>
            {formatNumber(count)}
        </span>

    </span>
));

ResultRange.displayName = "ResultRange";


// =========================================================
// TOTAL RESULTS
// =========================================================

const TotalResults = memo(({ count }) => (

    <span
        className="
            inline-flex items-center gap-1

            text-[11px]

            font-medium tabular-nums

            text-slate-500

            dark:text-slate-400
        "
    >

        <span>Jami</span>

        <strong
            className="
                font-bold

                text-slate-800

                dark:text-slate-200
            "
        >
            {formatNumber(count)}
        </strong>

        <span>ta muammo</span>

    </span>
));

TotalResults.displayName = "TotalResults";


// =========================================================
// EMPTY RESULTS
// =========================================================

const EmptyResults = memo(() => (

    <span
        className="
            inline-flex items-center gap-1.5

            text-[11px] font-medium

            text-slate-500

            dark:text-slate-400
        "
    >
        <span
            aria-hidden="true"

            className="
                h-1.5 w-1.5

                shrink-0 rounded-full

                bg-slate-400

                dark:bg-slate-600
            "
        />

        0 ta muammo
    </span>
));

EmptyResults.displayName = "EmptyResults";


// =========================================================
// FSOCIETY — COMPACT PROBLEMS RESULTS HEADER
// =========================================================
//
// Preserved:
//
// - Existing props
// - Safe result ranges
// - Loading state
// - Resolved state
// - Empty results
// - Light / Dark Mode
// - Accessible announcements
//
// Improved:
//
// - Single compact results row
// - Minimal vertical spacing
// - Responsive result information
// - Real result count badge
// - Decorative separator
//
// No direct API requests.
//
// =========================================================

const ProblemsResultsHeader = ({

    count = 0,

    start = 0,

    end = 0,

    isLoading = false,

    isResolved = false,

}) => {

    // =====================================================
    // ACCESSIBILITY
    // =====================================================

    const titleId = useId();


    // =====================================================
    // SAFE VALUES
    // =====================================================

    const safeCount = safeNumber(count);

    const safeStart = safeNumber(start);

    const safeEnd = safeNumber(end);

    const loading = Boolean(isLoading);

    const resolved = Boolean(isResolved);


    // =====================================================
    // RESULT RANGE VALIDATION
    // =====================================================

    const hasValidRange =

        resolved &&

        safeCount > 0 &&

        safeStart >= 1 &&

        safeStart <= safeEnd &&

        safeEnd <= safeCount;


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-labelledby={titleId}

            className="
                relative mb-3

                flex w-full min-w-0

                flex-wrap items-center

                gap-x-3 gap-y-2

                sm:mb-3.5
            "
        >

            {/* ============================================ */}
            {/* LEFT — SECTION TITLE                         */}
            {/* ============================================ */}

            <div
                className="
                    flex min-w-0

                    items-center gap-2
                "
            >

                {/* GRID ICON */}

                <div
                    className="
                        flex h-8 w-8

                        shrink-0 items-center
                        justify-center

                        rounded-lg border

                        border-indigo-200/80

                        bg-indigo-50

                        text-indigo-600

                        dark:border-indigo-400/15

                        dark:bg-indigo-400/[0.09]

                        dark:text-indigo-300
                    "
                >
                    <LayoutGrid
                        size={16}
                        strokeWidth={1.9}

                        aria-hidden="true"
                    />
                </div>


                {/* TITLE */}

                <h2
                    id={titleId}

                    className="
                        truncate

                        font-display

                        text-sm font-black

                        tracking-tight

                        text-slate-900

                        sm:text-base

                        dark:text-white
                    "
                >
                    Muammolar
                </h2>


                {/* REAL COUNT BADGE */}

                <ResultsCount

                    count={safeCount}

                    resolved={resolved}

                    loading={loading}
                />

            </div>


            {/* ============================================ */}
            {/* DECORATIVE SEPARATOR                         */}
            {/* ============================================ */}

            <div
                aria-hidden="true"

                className="
                    hidden h-px min-w-0 flex-1

                    bg-gradient-to-r

                    from-slate-300/70

                    to-transparent

                    sm:block

                    dark:from-indigo-400/15
                "
            />


            {/* ============================================ */}
            {/* RIGHT — RESULT INFORMATION                   */}
            {/* ============================================ */}

            <div
                role="status"

                aria-live="polite"

                aria-atomic="true"

                aria-busy={loading}

                className="
                    ml-auto flex min-w-0

                    flex-wrap items-center

                    justify-end gap-2
                "
            >

                {/* LOADING */}

                {loading ? (

                    <ResultsLoading

                        resolved={resolved}
                    />

                ) : hasValidRange ? (

                    /* VALID RESULT RANGE */

                    <ResultRange

                        count={safeCount}

                        start={safeStart}

                        end={safeEnd}
                    />

                ) : resolved && safeCount > 0 ? (

                    /* TOTAL WITHOUT VALID RANGE */

                    <TotalResults

                        count={safeCount}
                    />

                ) : resolved && safeCount === 0 ? (

                    /* EMPTY RESULTS */

                    <EmptyResults />

                ) : null}

            </div>

        </section>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemsResultsHeader);

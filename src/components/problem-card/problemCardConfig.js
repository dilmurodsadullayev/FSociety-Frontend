
// src/components/problem-card/problemCardConfig.js

import {
    CheckCircle2,
    Clock3,
    XCircle,
} from "lucide-react";


// =========================================================
// PROBLEM CARD LIMITS
// =========================================================

export const PROBLEM_CARD_LIMITS = Object.freeze({
    languages: 2,
    technologies: 3,
    titleLength: 80,
});


// =========================================================
// DEFAULT COLORS
// =========================================================

export const DEFAULT_STACK_COLOR = "#64748B";


// =========================================================
// COMPACT CARD SURFACE STYLES
// =========================================================

export const PROBLEM_CARD_STYLES = Object.freeze({

    // =====================================================
    // CARD OUTER SURFACE
    // =====================================================

    outer: `
        group relative isolate

        block h-full w-full min-w-0

        overflow-hidden

        rounded-2xl
        border border-slate-200/90

        bg-white/95

        shadow-[0_4px_20px_rgba(15,23,42,0.04)]

        transition-all duration-200

        hover:-translate-y-0.5

        hover:border-indigo-300/80

        hover:shadow-[0_8px_28px_rgba(15,23,42,0.08)]

        focus-visible:outline-none

        focus-visible:ring-2
        focus-visible:ring-cyan-500
        focus-visible:ring-offset-2

        dark:border-white/[0.09]

        dark:bg-[#0e1625]/95

        dark:shadow-[0_6px_24px_rgba(0,0,0,0.14)]

        dark:hover:border-cyan-400/20

        dark:hover:shadow-[0_10px_32px_rgba(0,0,0,0.22)]

        dark:focus-visible:ring-cyan-400

        dark:focus-visible:ring-offset-[#080e1b]

        motion-reduce:transform-none

        motion-reduce:transition-none
    `,


    // =====================================================
    // CARD INNER CONTENT
    // =====================================================

    body: `
        relative

        flex h-full w-full min-w-0

        flex-col

        p-3

        sm:p-3.5
    `,


    // =====================================================
    // METADATA BADGE
    // =====================================================

    metaBadge: `
        inline-flex max-w-full min-w-0

        items-center gap-1

        rounded-md

        border border-slate-200

        bg-slate-50

        px-1.5 py-1

        text-[10px] font-semibold

        leading-tight

        text-slate-600

        dark:border-white/[0.09]

        dark:bg-white/[0.04]

        dark:text-slate-400
    `,


    // =====================================================
    // NEUTRAL BADGE
    // =====================================================

    neutralBadge: `
        inline-flex max-w-full min-w-0

        items-center justify-center gap-1

        rounded-md

        border border-slate-200

        bg-slate-50

        px-1.5 py-0.5

        text-[10px] font-bold

        leading-tight

        text-slate-600

        dark:border-white/[0.10]

        dark:bg-white/[0.04]

        dark:text-slate-400
    `,
});


// =========================================================
// STATUS CONFIGURATION
//
// Pending  -> Amber
// Solved   -> Emerald
// Rejected -> Rose
//
// Existing backend values are preserved.
//
// =========================================================

export const PROBLEM_CARD_STATUS = Object.freeze({

    // =====================================================
    // PENDING
    // =====================================================

    pending: Object.freeze({
        key: "pending",

        label: "JARAYONDA",

        Icon: Clock3,

        pill: `
            border-amber-300/70

            bg-amber-50

            text-amber-800

            dark:border-amber-400/25

            dark:bg-amber-400/[0.10]

            dark:text-amber-300
        `,

        dot: `
            bg-amber-500

            dark:bg-amber-400
        `,

        line: `
            from-amber-500

            via-orange-400/70

            to-transparent
        `,

        avatarBorder: `
            border-amber-400/40

            dark:border-amber-400/30
        `,

        action: `
            border-cyan-400/35

            bg-cyan-500/[0.08]

            text-cyan-800

            group-hover:bg-cyan-500

            group-hover:text-white

            dark:border-cyan-400/25

            dark:bg-cyan-400/[0.09]

            dark:text-cyan-300

            dark:group-hover:bg-cyan-400

            dark:group-hover:text-[#06101A]
        `,
    }),


    // =====================================================
    // SOLVED
    // =====================================================

    solved: Object.freeze({
        key: "solved",

        label: "YECHILGAN",

        Icon: CheckCircle2,

        pill: `
            border-emerald-300/70

            bg-emerald-50

            text-emerald-800

            dark:border-emerald-400/25

            dark:bg-emerald-400/[0.10]

            dark:text-emerald-300
        `,

        dot: `
            bg-emerald-500

            dark:bg-emerald-400
        `,

        line: `
            from-emerald-500

            via-cyan-400/75

            to-transparent
        `,

        avatarBorder: `
            border-emerald-400/45

            dark:border-emerald-400/35
        `,

        action: `
            border-emerald-400/35

            bg-emerald-500/[0.08]

            text-emerald-800

            group-hover:bg-emerald-500

            group-hover:text-white

            dark:border-emerald-400/25

            dark:bg-emerald-400/[0.09]

            dark:text-emerald-300

            dark:group-hover:bg-emerald-400

            dark:group-hover:text-[#061A14]
        `,
    }),


    // =====================================================
    // REJECTED
    // =====================================================

    rejected: Object.freeze({
        key: "rejected",

        label: "RAD ETILGAN",

        Icon: XCircle,

        pill: `
            border-rose-300/70

            bg-rose-50

            text-rose-800

            dark:border-rose-400/25

            dark:bg-rose-400/[0.09]

            dark:text-rose-300
        `,

        dot: `
            bg-rose-500

            dark:bg-rose-400
        `,

        line: `
            from-rose-500

            via-red-400/70

            to-transparent
        `,

        avatarBorder: `
            border-rose-400/40

            dark:border-rose-400/30
        `,

        action: `
            border-slate-300

            bg-slate-100

            text-slate-700

            group-hover:bg-slate-200

            dark:border-white/[0.13]

            dark:bg-white/[0.06]

            dark:text-gray-300

            dark:group-hover:bg-white/[0.12]
        `,
    }),
});


// =========================================================
// STATUS RESOLVER
//
// Rejected takes priority over isSolved.
//
// =========================================================

export const getProblemCardStatusConfig = (
    status = "pending",
    isSolved = false
) => {

    const normalizedStatus =
        typeof status === "string"

            ? status.trim().toLowerCase()

            : "pending";


    // REJECTED

    if (normalizedStatus === "rejected") {

        return PROBLEM_CARD_STATUS.rejected;
    }


    // SOLVED

    if (
        normalizedStatus === "solved" ||

        isSolved === true
    ) {

        return PROBLEM_CARD_STATUS.solved;
    }


    // DEFAULT: PENDING

    return PROBLEM_CARD_STATUS.pending;
};

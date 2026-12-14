
// src/components/problem-card/ProblemCardFooter.jsx

import React, { memo } from "react";

import {
    ArrowRight,
    Eye,
    MessageCircle,
    Star,
} from "lucide-react";

import {
    getProblemCardStatusConfig,
    PROBLEM_CARD_STYLES,
} from "./problemCardConfig";

import {
    cleanText,
    safeNumber,
} from "./problemCardHelpers";


// =========================================================
// STATISTICS CONFIGURATION
// =========================================================

const STAT_CONFIG = Object.freeze([
    {
        key: "views",
        label: "Ko‘rishlar",
        Icon: Eye,

        color: `
            text-cyan-600
            dark:text-cyan-400
        `,
    },

    {
        key: "responseCount",
        label: "Yechimlar",
        Icon: MessageCircle,

        color: `
            text-indigo-600
            dark:text-indigo-400
        `,
    },

    {
        key: "stars",
        label: "Star",
        Icon: Star,

        color: `
            text-amber-600
            dark:text-amber-400
        `,
    },
]);


// =========================================================
// STATISTIC BADGE
// =========================================================

const StatBadge = memo(({
    Icon,
    label,
    value,
    color,
}) => {

    const amount = Math.floor(
        safeNumber(value)
    );

    const formatted =
        amount.toLocaleString("uz-UZ");

    return (
        <span
            title={`${label}: ${formatted}`}

            className={`
                ${PROBLEM_CARD_STYLES.metaBadge}

                min-h-7

                max-w-full

                tabular-nums
            `}
        >
            {/* STATISTIC ICON */}

            <Icon
                size={13}

                strokeWidth={1.9}

                aria-hidden="true"

                className={`
                    shrink-0
                    ${color}
                `}
            />


            {/* ACCESSIBLE LABEL */}

            <span className="sr-only">
                {label}:{" "}
            </span>


            {/* STATISTIC VALUE */}

            <span
                className="
                    min-w-0

                    break-words
                    [overflow-wrap:anywhere]

                    font-bold

                    text-slate-700

                    dark:text-slate-200
                "
            >
                {formatted}
            </span>

        </span>
    );
});

StatBadge.displayName = "StatBadge";


// =========================================================
// PROBLEM STATISTICS
// =========================================================

const ProblemStatistics = memo(({
    values,
}) => (
    <div
        role="group"

        aria-label="Muammo statistikasi"

        className="
            flex min-w-0

            flex-wrap items-center

            gap-1
        "
    >
        {STAT_CONFIG.map((item) => (
            <StatBadge

                key={item.key}

                Icon={item.Icon}

                label={item.label}

                value={values[item.key]}

                color={item.color}
            />
        ))}
    </div>
));

ProblemStatistics.displayName =
    "ProblemStatistics";


// =========================================================
// DISABLED ACTION STYLE
// =========================================================

const DISABLED_ACTION_CLASS = `
    border-slate-200

    bg-slate-100

    text-slate-400

    dark:border-white/[0.08]

    dark:bg-white/[0.035]

    dark:text-slate-500
`;


// =========================================================
// CARD ACTION
//
// Visual action only.
//
// Parent ProblemCard Link handles navigation.
// =========================================================

const ProblemCardAction = memo(({
    enabled = false,

    text,

    config,
}) => (
    <span
        title={text}

        className={`
            inline-flex min-h-8 min-w-0

            flex-[1_1_120px]

            items-center justify-center gap-1.5

            rounded-lg border

            px-2 py-1.5

            font-display

            text-[10px] font-bold

            leading-4

            transition-colors duration-200

            motion-reduce:transition-none

            ${
                enabled

                    ? config.action

                    : DISABLED_ACTION_CLASS
            }
        `}
    >

        {/* ACTION TEXT */}

        <span
            className="
                min-w-0

                break-words

                text-center
            "
        >
            {text}
        </span>


        {/* ACTION ICON */}

        {enabled && (
            <ArrowRight

                size={14}

                strokeWidth={2}

                aria-hidden="true"

                className="
                    shrink-0

                    transition-transform duration-200

                    group-hover:translate-x-0.5

                    motion-reduce:transform-none

                    motion-reduce:transition-none
                "
            />
        )}

    </span>
));

ProblemCardAction.displayName =
    "ProblemCardAction";


// =========================================================
// FSOCIETY — COMPACT PROBLEM CARD FOOTER
//
// Preserved:
//
// - Views
// - Solutions
// - Stars
// - Status-aware CTA
// - Normalized and legacy props
// - Existing navigation contract
// - Light / Dark Mode
//
// No API requests.
// No Redux.
// =========================================================

const ProblemCardFooter = ({

    // NORMALIZED PROPS

    stats = null,

    ctaText = "",

    hasValidId = false,

    status = "pending",

    isSolved = false,

    statusConfig = null,


    // LEGACY PROPS

    views = 0,

    star = 0,

    responseCount = 0,

}) => {

    // =====================================================
    // NORMALIZE STATISTICS
    // =====================================================

    const values = {

        views:
            stats?.views ??
            views,

        responseCount:
            stats?.responseCount ??
            responseCount,

        stars:
            stats?.stars ??
            star,
    };


    // =====================================================
    // RESOLVE STATUS CONFIGURATION
    // =====================================================

    const config =
        statusConfig?.action

            ? statusConfig

            : getProblemCardStatusConfig(
                status,
                isSolved
            );


    // =====================================================
    // DEFAULT ACTION TEXT
    // =====================================================

    const defaultText =

        config.key === "rejected"

            ? "Tafsilotni ko‘rish"

            : config.key === "solved"

                ? "Yechimni ko‘rish"

                : "Muammoni ko‘rish";


    // =====================================================
    // ACTION STATE
    // =====================================================

    const enabled = Boolean(
        hasValidId
    );

    const actionText = enabled

        ? cleanText(
            ctaText,
            defaultText
        )

        : "ID mavjud emas";


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <footer
            className="
                mt-auto

                w-full min-w-0

                border-t border-slate-200

                pt-2.5

                dark:border-white/[0.08]
            "
        >

            <div
                className="
                    flex w-full min-w-0

                    flex-wrap items-center

                    justify-between gap-1.5
                "
            >

                {/* ======================================== */}
                {/* STATISTICS                               */}
                {/* ======================================== */}

                <ProblemStatistics
                    values={values}
                />


                {/* ======================================== */}
                {/* DETAIL ACTION                            */}
                {/* ======================================== */}

                <ProblemCardAction

                    enabled={enabled}

                    text={actionText}

                    config={config}
                />

            </div>

        </footer>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemCardFooter);

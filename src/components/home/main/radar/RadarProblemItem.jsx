// src/components/home/main/radar/RadarProblemItem.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    ArrowRight,
    Coins,
    Eye,
    MessageCircle,
    Star,
    UserRound,
    Zap,
} from "lucide-react";

// =========================================================
// SHARED NUMBER FORMATTER
// =========================================================

import formatCompactNumber, {
    formatFullNumber,
} from "../../../../utils/formatCompactNumber";

// =========================================================
// SHARED PROBLEM CARD HELPERS
// =========================================================

import {
    safeNumber,
    toBoolean,
} from "../../../problem-card/problemCardHelpers";

import {
    getProblemCardStatusConfig,
} from "../../../problem-card/problemCardConfig";

// =========================================================
// FSOCIETY — RADAR PROBLEM ITEM
// =========================================================
//
// Features:
//
// - Compact trending problem card
// - Backend problem ordering
// - Problem ranking
// - Truncated problem title
// - Full title tooltip
// - Author username
// - Problem status
// - Urgent problem indicator
// - Offered FCoin reward
// - Stars / Responses / Views
// - Safe detail navigation
// - Dark / Light mode
// - Responsive design
// - Reduced motion support
//
// No Redux.
// No API requests.
//
// =========================================================

// =========================================================
// HELPERS — CLEAN TEXT
// =========================================================

const cleanText = (
    value,
    fallback = ""
) => {
    if (typeof value !== "string") {
        return fallback;
    }

    return value.trim() || fallback;
};

// =========================================================
// HELPERS — PROBLEM TITLE
// =========================================================

const getProblemTitle = (problem) => {
    return (
        cleanText(problem?.problem) ||
        cleanText(problem?.title) ||
        cleanText(problem?.name) ||
        "Nomsiz muammo"
    );
};

// =========================================================
// HELPERS — PROBLEM AUTHOR
// =========================================================

const getProblemUsername = (problem) => {
    const username =
        cleanText(
            problem?.user?.username
        ) ||

        cleanText(
            problem?.author?.username
        ) ||

        cleanText(
            problem?.username
        ) ||

        cleanText(
            typeof problem?.user === "string"
                ? problem.user
                : ""
        );

    return username.replace(
        /^@+/,
        ""
    );
};

// =========================================================
// HELPERS — STATUS RESOLVER
// =========================================================

const getRadarStatus = (problem) => {
    const status = cleanText(
        problem?.status
    ).toLowerCase();

    const isSolved = toBoolean(
        problem?.is_solved ??
        problem?.isSolved
    );

    const isKnownStatus = [
        "pending",
        "solved",
        "rejected",
    ].includes(status);

    if (
        !isKnownStatus &&
        !isSolved
    ) {
        return null;
    }

    return getProblemCardStatusConfig(
        status,
        isSolved
    );
};

// =========================================================
// HELPERS — STATUS LABEL
// =========================================================

const getStatusLabel = (status) => {
    switch (status) {
        case "pending":
            return "Jarayonda";

        case "solved":
            return "Yechilgan";

        case "rejected":
            return "Rad etilgan";

        default:
            return "Noma’lum";
    }
};

// =========================================================
// HELPERS — DETAIL URL
// =========================================================

const getProblemDetailUrl = (id) => {
    if (
        typeof id !== "number" &&
        typeof id !== "string"
    ) {
        return null;
    }

    const normalizedId = String(
        id
    ).trim();

    if (!normalizedId) {
        return null;
    }

    return (
        `/problem/` +
        `${encodeURIComponent(normalizedId)}` +
        `/detail`
    );
};

// =========================================================
// SHARED BADGE STYLE
// =========================================================

const BADGE_BASE = `
    inline-flex
    max-w-full

    items-center
    gap-1

    rounded-md
    border

    px-1.5
    py-1

    text-[9px]
    font-bold
    leading-none

    whitespace-nowrap
`;

// =========================================================
// RADAR STATUS BADGE
// =========================================================

const RadarStatusBadge = memo(
    function RadarStatusBadge({
        status,
    }) {
        if (!status) {
            return null;
        }

        const StatusIcon =
            status.Icon;

        const label = getStatusLabel(
            status.key
        );

        return (
            <span
                title={`Muammo holati: ${label}`}

                className={`
                    ${BADGE_BASE}

                    ${status.pill}
                `}
            >
                {StatusIcon && (
                    <StatusIcon
                        size={11}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="shrink-0"
                    />
                )}

                {label}
            </span>
        );
    }
);

// =========================================================
// RADAR URGENT BADGE
// =========================================================

const RadarUrgentBadge = memo(
    function RadarUrgentBadge() {
        return (
            <span
                title="Tezkor muammo"

                className={`
                    ${BADGE_BASE}

                    border-orange-400/25
                    bg-orange-500/[0.08]
                    text-orange-700

                    dark:border-orange-400/20
                    dark:bg-orange-400/[0.08]
                    dark:text-orange-300
                `}
            >
                <Zap
                    size={11}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0"
                />

                Tezkor
            </span>
        );
    }
);

// =========================================================
// RADAR REWARD BADGE
// =========================================================

const RadarRewardBadge = memo(
    function RadarRewardBadge({
        coins = 0,
        isActive = false,
    }) {
        const reward =
            safeNumber(coins);

        if (reward <= 0) {
            return null;
        }

        const fullReward =
            formatFullNumber(reward);

        const compactReward =
            formatCompactNumber(reward);

        const rewardTitle = isActive
            ? `Belgilangan mukofot: ${fullReward} FCoin`
            : `Dastlabki mukofot: ${fullReward} FCoin`;

        return (
            <span
                title={rewardTitle}

                aria-label={rewardTitle}

                className={`
                    ${BADGE_BASE}

                    min-w-0
                    tabular-nums

                    border-amber-400/25
                    bg-amber-500/[0.08]
                    text-amber-700

                    dark:border-amber-400/20
                    dark:bg-amber-400/[0.08]
                    dark:text-amber-300
                `}
            >
                <Coins
                    size={11}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0"
                />

                <span className="truncate">
                    {compactReward} FCoin
                </span>
            </span>
        );
    }
);

// =========================================================
// RADAR STAT ITEM
// =========================================================

const RadarStatItem = memo(
    function RadarStatItem({
        icon: Icon,
        value = 0,
        label,
        iconClassName = "",
    }) {
        const safeValue =
            safeNumber(value);

        const fullValue =
            formatFullNumber(safeValue);

        const compactValue =
            formatCompactNumber(safeValue);

        return (
            <span
                title={`${label}: ${fullValue}`}

                aria-label={`${label}: ${fullValue}`}

                className="
                    inline-flex
                    shrink-0

                    items-center
                    gap-1

                    tabular-nums
                "
            >
                <Icon
                    size={12}
                    strokeWidth={2}
                    aria-hidden="true"

                    className={`
                        shrink-0

                        ${iconClassName}
                    `}
                />

                {compactValue}
            </span>
        );
    }
);

// =========================================================
// RADAR PROBLEM ITEM
// =========================================================

function RadarProblemItem({
    problem,
    index = 0,
}) {
    // =====================================================
    // SAFE PROBLEM
    // =====================================================

    if (
        !problem ||
        typeof problem !== "object" ||
        Array.isArray(problem)
    ) {
        return null;
    }

    // =====================================================
    // PROBLEM INFORMATION
    // =====================================================

    const title =
        getProblemTitle(problem);

    const username =
        getProblemUsername(problem);

    const detailUrl =
        getProblemDetailUrl(problem.id);

    // =====================================================
    // PROBLEM STATUS
    // =====================================================

    const status =
        getRadarStatus(problem);

    const isActive =
        status?.key === "pending";

    // =====================================================
    // URGENT PROBLEM
    // =====================================================

    const isUrgent = toBoolean(
        problem.is_urgent ??
        problem.isUrgent
    );

    // =====================================================
    // OFFERED FCOIN REWARD
    // =====================================================
    //
    // Only use the problem reward.
    // Never use the author's personal balance.
    //
    // =====================================================

    const offeredCoins = safeNumber(
        problem.offered_coins ??
        problem.offeredCoins
    );

    const hasReward =
        isUrgent &&
        offeredCoins > 0;

    const isActiveUrgent =
        isUrgent &&
        isActive;

    // =====================================================
    // STATISTICS
    // =====================================================

    const stars = safeNumber(
        problem.total_stars ??
        problem.star
    );

    const responses = safeNumber(
        problem.total_responses ??
        problem.response_count
    );

    const views = safeNumber(
        problem.total_views ??
        problem.views
    );

    // =====================================================
    // RANK
    // =====================================================

    const rank = String(
        index + 1
    ).padStart(
        2,
        "0"
    );

    // =====================================================
    // ACCESSIBILITY
    // =====================================================

    const accessibilityLabel = [
        title,

        username
            ? `Muallif: @${username}`
            : "Muallif noma’lum",

        status
            ? getStatusLabel(status.key)
            : null,

        isUrgent
            ? "Tezkor muammo"
            : null,

        hasReward
            ? `${formatFullNumber(
                offeredCoins
            )} FCoin belgilangan mukofot`
            : null,

        "Muammoni ko‘rish",
    ]
        .filter(Boolean)
        .join(", ");

    // =====================================================
    // CARD CONTENT
    // =====================================================

    const content = (
        <div
            className={`
                group/radar
                relative

                min-w-0
                overflow-hidden

                rounded-2xl
                border

                bg-[#f8faff]

                p-3
                sm:p-3.5

                transition-colors
                duration-150

                dark:bg-white/[0.025]

                motion-reduce:transition-none

                ${
                    isActiveUrgent
                        ? `
                            border-orange-300/60

                            hover:border-orange-400/60
                            hover:bg-orange-50/50

                            dark:border-orange-400/20

                            dark:hover:border-orange-400/35
                            dark:hover:bg-orange-400/[0.04]
                        `
                        : `
                            border-[#dfe6f1]

                            hover:border-cyan-400/40
                            hover:bg-cyan-50/70

                            dark:border-white/[0.08]

                            dark:hover:border-cyan-400/25
                            dark:hover:bg-cyan-400/[0.05]
                        `
                }
            `}
        >
            {/* =========================================
                LEFT ACCENT
            ========================================= */}

            <div
                aria-hidden="true"

                className={`
                    pointer-events-none

                    absolute
                    bottom-0
                    left-0
                    top-0

                    w-[2px]

                    bg-gradient-to-b
                    to-transparent

                    transition-opacity
                    duration-150

                    motion-reduce:transition-none

                    ${
                        isActiveUrgent
                            ? `
                                from-orange-500/80
                                via-amber-500/30

                                opacity-100
                            `
                            : `
                                from-cyan-500/70
                                via-indigo-500/30

                                opacity-0

                                group-hover/radar:opacity-100
                            `
                    }
                `}
            />

            {/* =========================================
                MAIN ROW
            ========================================= */}

            <div
                className="
                    flex
                    min-w-0

                    items-start
                    gap-2.5

                    sm:gap-3
                "
            >
                {/* =====================================
                    RANK
                ===================================== */}

                <span
                    aria-label={`${index + 1}-o‘rin`}

                    className="
                        mt-0.5

                        grid
                        h-8
                        w-8

                        shrink-0

                        place-items-center

                        rounded-xl

                        border
                        border-cyan-400/20

                        bg-cyan-500/[0.07]

                        font-mono
                        text-[10px]
                        font-black

                        text-cyan-700

                        dark:bg-cyan-400/[0.06]
                        dark:text-cyan-300
                    "
                >
                    {rank}
                </span>

                {/* =====================================
                    PROBLEM INFORMATION
                ===================================== */}

                <div className="min-w-0 flex-1">

                    {/* =================================
                        PROBLEM TITLE
                    ================================= */}

                    <h4
                        title={title}

                        className="
                            block
                            w-full
                            min-w-0

                            truncate

                            text-[13px]
                            font-bold
                            leading-5

                            text-slate-800

                            transition-colors
                            duration-150

                            group-hover/radar:text-indigo-700

                            dark:text-slate-100
                            dark:group-hover/radar:text-white
                        "
                    >
                        {title}
                    </h4>

                    {/* =================================
                        AUTHOR USERNAME
                    ================================= */}

                    <div
                        className="
                            mt-1

                            flex
                            min-w-0

                            items-center
                            gap-1.5

                            text-[11px]
                            leading-4

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        <UserRound
                            size={12}
                            strokeWidth={1.8}
                            aria-hidden="true"

                            className="
                                shrink-0

                                text-slate-400
                                dark:text-slate-500
                            "
                        />

                        <span
                            title={
                                username
                                    ? `@${username}`
                                    : "Muallif noma’lum"
                            }

                            className="
                                min-w-0
                                truncate

                                font-medium
                            "
                        >
                            {username
                                ? `@${username}`
                                : "Muallif noma’lum"}
                        </span>
                    </div>

                    {/* =================================
                        STATUS / URGENT / REWARD
                    ================================= */}

                    {(
                        status ||
                        isUrgent ||
                        hasReward
                    ) && (
                        <div
                            className="
                                mt-2

                                flex
                                min-w-0
                                flex-wrap

                                items-center

                                gap-1.5
                            "
                        >
                            <RadarStatusBadge
                                status={status}
                            />

                            {isUrgent && (
                                <RadarUrgentBadge />
                            )}

                            {hasReward && (
                                <RadarRewardBadge
                                    coins={offeredCoins}

                                    isActive={isActive}
                                />
                            )}
                        </div>
                    )}

                    {/* =================================
                        STATISTICS
                    ================================= */}

                    <div
                        className="
                            mt-2.5

                            flex
                            flex-wrap

                            items-center

                            gap-x-3
                            gap-y-1

                            text-[10px]
                            font-semibold

                            text-slate-600
                            dark:text-slate-400
                        "
                    >
                        {/* STARS */}

                        <RadarStatItem
                            icon={Star}

                            value={stars}

                            label="Yulduzlar"

                            iconClassName="
                                text-amber-600
                                dark:text-amber-400
                            "
                        />

                        {/* RESPONSES */}

                        <RadarStatItem
                            icon={MessageCircle}

                            value={responses}

                            label="Javoblar"

                            iconClassName="
                                text-indigo-600
                                dark:text-indigo-400
                            "
                        />

                        {/* VIEWS */}

                        <RadarStatItem
                            icon={Eye}

                            value={views}

                            label="Ko‘rishlar"

                            iconClassName="
                                text-cyan-700
                                dark:text-cyan-400
                            "
                        />
                    </div>

                </div>

                {/* =====================================
                    NAVIGATION ARROW
                ===================================== */}

                {detailUrl && (
                    <ArrowRight
                        size={15}
                        strokeWidth={2}
                        aria-hidden="true"

                        className="
                            mt-1

                            shrink-0

                            text-slate-400

                            transition-transform
                            duration-150

                            group-hover/radar:translate-x-0.5

                            dark:text-slate-500

                            motion-reduce:transform-none
                        "
                    />
                )}

            </div>
        </div>
    );

    // =====================================================
    // INVALID DETAIL URL
    // =====================================================

    if (!detailUrl) {
        return content;
    }

    // =====================================================
    // CLICKABLE PROBLEM CARD
    // =====================================================

    return (
        <Link
            to={detailUrl}

            aria-label={accessibilityLabel}

            className="
                block
                min-w-0

                rounded-2xl

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-indigo-500
            "
        >
            {content}
        </Link>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(
    RadarProblemItem
);
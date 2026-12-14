
// src/components/problem-card/ProblemCardPriority.jsx

import React, {
    memo,
    useEffect,
    useState,
} from "react";

import {
    Clock3,
    Coins,
    Zap,
} from "lucide-react";

import {
    getDeadlineData,
    safeNumber,
    toBoolean,
} from "./problemCardHelpers";


// =========================================================
// CONFIGURATION
// =========================================================

const DEADLINE_UPDATE_INTERVAL = 60 * 1000;


// =========================================================
// SHARED BADGE STYLES
// =========================================================

const BASE_BADGE_CLASS = `
    inline-flex min-h-6 max-w-full min-w-0

    items-center justify-center gap-1

    rounded-md border

    px-1.5 py-1

    font-display text-[10px]
    font-bold leading-tight

    tabular-nums
`;


// =========================================================
// PRIORITY COLORS
// =========================================================

const BADGE_STYLES = Object.freeze({
    urgent: `
        border-orange-200

        bg-orange-50

        text-orange-700

        dark:border-orange-400/20
        dark:bg-orange-400/[0.08]
        dark:text-orange-300
    `,

    bounty: `
        border-amber-200

        bg-amber-50

        text-amber-800

        dark:border-amber-400/20
        dark:bg-amber-400/[0.08]
        dark:text-amber-300
    `,

    deadline: `
        border-indigo-200

        bg-indigo-50

        text-indigo-700

        dark:border-indigo-400/20
        dark:bg-indigo-400/[0.08]
        dark:text-indigo-300
    `,

    expired: `
        border-rose-200

        bg-rose-50

        text-rose-700

        dark:border-rose-400/20
        dark:bg-rose-400/[0.08]
        dark:text-rose-300
    `,
});


// =========================================================
// URGENT BADGE
// =========================================================

const UrgentBadge = memo(() => (
    <span
        title="Tezkor muammo"

        className={`
            ${BASE_BADGE_CLASS}
            ${BADGE_STYLES.urgent}
        `}
    >
        <Zap
            size={12}
            strokeWidth={2}
            aria-hidden="true"

            className="
                shrink-0
                fill-orange-500/20
            "
        />

        <span>Tezkor</span>
    </span>
));

UrgentBadge.displayName = "UrgentBadge";


// =========================================================
// FCOIN BOUNTY BADGE
// =========================================================

const BountyBadge = memo(({
    coins = 0,
}) => {
    const amount = safeNumber(coins);

    if (amount <= 0) {
        return null;
    }

    const formattedAmount =
        amount.toLocaleString("uz-UZ");

    return (
        <span
            title={`Mukofot: ${formattedAmount} FCoin`}

            className={`
                ${BASE_BADGE_CLASS}
                ${BADGE_STYLES.bounty}
            `}
        >
            <Coins
                size={12}
                strokeWidth={1.9}
                aria-hidden="true"
                className="shrink-0"
            />

            <span
                className="
                    min-w-0 break-words
                    [overflow-wrap:anywhere]
                "
            >
                {formattedAmount} FCoin
            </span>
        </span>
    );
});

BountyBadge.displayName = "BountyBadge";


// =========================================================
// DEADLINE BADGE
// =========================================================

const DeadlineBadge = memo(({
    deadlineData,
}) => {
    if (!deadlineData) {
        return null;
    }

    const expired =
        Boolean(deadlineData.expired);

    const label =
        deadlineData.text ||
        "Muddat noma’lum";

    return (
        <span
            title={`Deadline: ${label}`}

            className={`
                ${BASE_BADGE_CLASS}

                ${
                    expired
                        ? BADGE_STYLES.expired
                        : BADGE_STYLES.deadline
                }
            `}
        >
            <Clock3
                size={12}
                strokeWidth={1.9}
                aria-hidden="true"
                className="shrink-0"
            />

            <span
                className="
                    min-w-0 break-words
                    [overflow-wrap:anywhere]
                "
            >
                {label}
            </span>
        </span>
    );
});

DeadlineBadge.displayName = "DeadlineBadge";


// =========================================================
// DEADLINE TIMESTAMP HELPER
// =========================================================

const getDeadlineTimestamp = (value) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    const timestamp =
        new Date(value).getTime();

    return Number.isFinite(timestamp)
        ? timestamp
        : null;
};


// =========================================================
// FSOCIETY — COMPACT PROBLEM CARD PRIORITY
// =========================================================
//
// Supports normalized priority and legacy props.
//
// Preserved:
// - Urgent status
// - FCoin bounty
// - Deadline countdown
// - Deadline auto-refresh
// - Timer cleanup
// - Light / Dark Mode
//
// =========================================================

const ProblemCardPriority = ({
    priority = null,

    isUrgent = false,
    deadline = null,
    offeredCoins = 0,
}) => {

    // =====================================================
    // NORMALIZED VALUES
    // =====================================================

    const urgent = toBoolean(
        priority?.urgent ?? isUrgent
    );

    const coins = safeNumber(
        priority?.offeredCoins ?? offeredCoins
    );

    const rawDeadline =
        priority?.deadline ?? deadline;

    const deadlineTimestamp =
        getDeadlineTimestamp(rawDeadline);


    // =====================================================
    // CURRENT TIME
    // =====================================================

    const [
        currentTime,
        setCurrentTime,
    ] = useState(() => Date.now());


    // =====================================================
    // DEADLINE CLOCK
    // =====================================================

    useEffect(() => {
        if (deadlineTimestamp === null) {
            return undefined;
        }

        const now = Date.now();

        setCurrentTime(now);

        // An expired deadline does not need a running timer.
        if (now >= deadlineTimestamp) {
            return undefined;
        }

        let timeoutId;

        const updateClock = () => {
            const nextTime = Date.now();

            setCurrentTime(nextTime);

            const remaining =
                deadlineTimestamp - nextTime;

            if (remaining > 0) {
                timeoutId = window.setTimeout(
                    updateClock,
                    Math.min(
                        remaining,
                        DEADLINE_UPDATE_INTERVAL
                    )
                );
            }
        };

        timeoutId = window.setTimeout(
            updateClock,
            Math.min(
                deadlineTimestamp - now,
                DEADLINE_UPDATE_INTERVAL
            )
        );

        return () => {
            window.clearTimeout(timeoutId);
        };

    }, [deadlineTimestamp]);


    // =====================================================
    // DEADLINE DATA
    // =====================================================

    const deadlineData =
        deadlineTimestamp !== null

            ? getDeadlineData(
                deadlineTimestamp,
                currentTime
            )

            : priority?.deadlineData ?? null;


    // =====================================================
    // VISIBILITY
    // =====================================================

    const hasContent =
        urgent ||
        coins > 0 ||
        Boolean(deadlineData);

    if (!hasContent) {
        return null;
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Muammo ustuvorligi va mukofoti"

            className="
                mb-2.5

                flex w-full min-w-0

                flex-wrap items-center

                gap-1.5
            "
        >
            {/* URGENT STATUS */}

            {urgent && (
                <UrgentBadge />
            )}


            {/* FCOIN BOUNTY */}

            {coins > 0 && (
                <BountyBadge
                    coins={coins}
                />
            )}


            {/* DEADLINE */}

            {deadlineData && (
                <DeadlineBadge
                    deadlineData={deadlineData}
                />
            )}

        </section>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemCardPriority);

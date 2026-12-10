// src/components/fcoin/guide/FCoinEarnList.jsx

import React, { memo, useId, useState } from "react";
import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ChevronDown,
    ChevronUp,
    Gift,
    Info,
    TrendingUp,
} from "lucide-react";

import FCoinImage from "../../../assests/coin/fcoin.png";

import {
    FCOIN_EARN_METHODS,
    FCOIN_DYNAMIC_REWARDS,
    FCOIN_TONES,
} from "../fcoinConfig";

// =========================================================
// CONFIGURATION
// =========================================================

const INITIAL_VISIBLE_COUNT = 6;

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ", {
    maximumFractionDigits: 0,
});

const DIVIDER_CLASS = `
    border-slate-200/80 dark:border-white/[0.07]
`;

const MUTED_CLASS = `
    text-slate-500 dark:text-slate-400
`;

const TITLE_CLASS = `
    text-slate-800 dark:text-slate-100
`;

const FOCUS_CLASS = `
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-inset
    focus-visible:ring-amber-500
`;

const ROW_CLASS = `
    flex min-w-0 items-start gap-2.5
    px-3 py-2.5
    hover:bg-slate-50/80
    dark:hover:bg-white/[0.025]
    transition-colors
    motion-reduce:transition-none
`;

const LIST_CLASS = `
    w-full min-w-0
    divide-y divide-slate-200/80
    dark:divide-white/[0.07]
`;

// =========================================================
// REWARD ICON
// =========================================================

const RewardIcon = memo(function RewardIcon({
    Icon,
    tone,
}) {
    return (
        <span
            aria-hidden="true"
            className={`
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-lg border
                ${FCOIN_TONES[tone] || FCOIN_TONES.neutral}
            `}
        >
            <Icon size={17} strokeWidth={1.8} />
        </span>
    );
});

// =========================================================
// REWARD AMOUNT
// =========================================================

const RewardAmount = memo(function RewardAmount({
    amount,
    amountLabel,
}) {
    const isFixed =
        Number.isSafeInteger(amount) && amount >= 0;

    if (!isFixed) {
        return (
            <span
                className="
                    max-w-[100px] min-w-0 shrink-0
                    break-words text-right
                    text-[10px] font-semibold leading-snug
                    text-amber-700 dark:text-amber-400
                "
            >
                {amountLabel || "O‘zgaruvchan"}
            </span>
        );
    }

    return (
        <span
            aria-label={`${amount} FCoin mukofot`}
            className="
                inline-flex shrink-0 items-center gap-1
                rounded-md border
                border-amber-500/15
                bg-amber-500/[0.07]
                px-1.5 py-1
                text-xs font-bold tabular-nums
                text-amber-700 dark:text-amber-300
            "
        >
            <img
                src={FCoinImage}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                className="h-4 w-4 shrink-0 object-contain"
            />

            +{NUMBER_FORMATTER.format(amount)}
        </span>
    );
});

// =========================================================
// REWARD TITLE
// =========================================================

const RewardTitle = memo(function RewardTitle({
    title,
    to,
}) {
    const hasLink =
        typeof to === "string" && Boolean(to.trim());

    if (!hasLink) {
        return (
            <h4
                className={`
                    break-words text-xs font-semibold
                    ${TITLE_CLASS}
                `}
            >
                {title}
            </h4>
        );
    }

    return (
        <Link
            to={to}
            className={`
                group inline-flex max-w-full min-w-0
                items-start gap-1 rounded
                text-xs font-semibold
                ${TITLE_CLASS}
                ${FOCUS_CLASS}

                hover:text-amber-700
                dark:hover:text-amber-300

                transition-colors
                motion-reduce:transition-none
            `}
        >
            <span className="min-w-0 break-words">
                {title}
            </span>

            <ArrowUpRight
                size={12}
                strokeWidth={1.8}
                aria-hidden="true"
                className="
                    mt-0.5 shrink-0 text-slate-400
                    group-hover:text-amber-600
                    dark:group-hover:text-amber-400
                "
            />
        </Link>
    );
});

// =========================================================
// INDIVIDUAL EARNING METHOD
// =========================================================

const EarnRewardRow = memo(function EarnRewardRow({
    item,
}) {
    return (
        <div role="listitem" className={ROW_CLASS}>
            <RewardIcon
                Icon={item.icon}
                tone={item.tone}
            />

            <div className="min-w-0 flex-1">
                <RewardTitle
                    title={item.title}
                    to={item.to}
                />

                <p
                    className={`
                        mt-0.5 break-words
                        [overflow-wrap:anywhere]
                        text-[11px] leading-relaxed
                        ${MUTED_CLASS}
                    `}
                >
                    {item.description}
                </p>
            </div>

            <RewardAmount
                amount={item.amount}
                amountLabel={item.amountLabel}
            />
        </div>
    );
});

// =========================================================
// SECTION HEADER
// =========================================================

const EarnSectionHeader = memo(function EarnSectionHeader({
    title,
    count,
}) {
    return (
        <div
            className="
                flex min-w-0 items-center justify-between
                gap-2 bg-slate-50/80 px-3 py-2
                dark:bg-white/[0.025]
            "
        >
            <h3
                className={`
                    flex min-w-0 items-center gap-1.5
                    text-[10px] font-bold
                    uppercase tracking-wide
                    ${MUTED_CLASS}
                `}
            >
                <TrendingUp
                    size={13}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="shrink-0 text-emerald-500"
                />

                <span className="break-words">{title}</span>
            </h3>

            <span className={`text-[10px] ${MUTED_CLASS}`}>
                {count} ta
            </span>
        </div>
    );
});

// =========================================================
// EXPAND STANDARD REWARDS
// =========================================================

const ShowMoreRewards = memo(function ShowMoreRewards({
    expanded,
    remainingCount,
    controlsId,
    onToggle,
}) {
    if (remainingCount <= 0) {
        return null;
    }

    const Icon = expanded ? ChevronUp : ChevronDown;

    return (
        <button
            type="button"
            aria-expanded={expanded}
            aria-controls={controlsId}
            onClick={onToggle}
            className={`
                flex w-full min-w-0
                items-center justify-center gap-1.5
                border-t px-3 py-2.5
                text-xs font-semibold

                text-amber-700 hover:bg-amber-50/70
                dark:text-amber-400
                dark:hover:bg-amber-400/[0.045]

                ${DIVIDER_CLASS}
                ${FOCUS_CLASS}

                transition-colors
                motion-reduce:transition-none
            `}
        >
            {expanded
                ? "Qisqartirish"
                : `Yana ${remainingCount} ta mukofotni ko‘rish`}

            <Icon
                size={14}
                strokeWidth={1.8}
                aria-hidden="true"
            />
        </button>
    );
});

// =========================================================
// STANDARD REWARD LIST
// =========================================================

const StandardRewards = memo(function StandardRewards({
    initialVisibleCount = INITIAL_VISIBLE_COUNT,
}) {
    const extraRewardsId = useId();
    const [expanded, setExpanded] = useState(false);

    const visibleCount =
        Number.isSafeInteger(initialVisibleCount) &&
        initialVisibleCount > 0
            ? Math.min(
                initialVisibleCount,
                FCOIN_EARN_METHODS.length
            )
            : INITIAL_VISIBLE_COUNT;

    const primaryRewards =
        FCOIN_EARN_METHODS.slice(0, visibleCount);

    const remainingRewards =
        FCOIN_EARN_METHODS.slice(visibleCount);

    return (
        <section aria-label="Standart FCoin mukofotlari">
            <EarnSectionHeader
                title="Standart mukofotlar"
                count={FCOIN_EARN_METHODS.length}
            />

            <div role="list" className={LIST_CLASS}>
                {primaryRewards.map((item) => (
                    <EarnRewardRow
                        key={item.id}
                        item={item}
                    />
                ))}
            </div>

            {remainingRewards.length > 0 && (
                <>
                    <div
                        id={extraRewardsId}
                        hidden={!expanded}
                        role="list"
                        className={`
                            ${LIST_CLASS}
                            border-t ${DIVIDER_CLASS}
                        `}
                    >
                        {expanded && remainingRewards.map((item) => (
                            <EarnRewardRow
                                key={item.id}
                                item={item}
                            />
                        ))}
                    </div>

                    <ShowMoreRewards
                        expanded={expanded}
                        remainingCount={remainingRewards.length}
                        controlsId={extraRewardsId}
                        onToggle={() =>
                            setExpanded((previous) => !previous)
                        }
                    />
                </>
            )}
        </section>
    );
});

// =========================================================
// DYNAMIC REWARD LIST
// =========================================================

const DynamicRewards = memo(function DynamicRewards({
    defaultExpanded = false,
}) {
    const contentId = useId();
    const [expanded, setExpanded] = useState(defaultExpanded);

    return (
        <section
            aria-label="Maxsus FCoin mukofotlari"
            className={`border-t ${DIVIDER_CLASS}`}
        >
            <button
                type="button"
                aria-expanded={expanded}
                aria-controls={contentId}
                onClick={() =>
                    setExpanded((previous) => !previous)
                }
                className={`
                    flex w-full min-w-0
                    items-center gap-2.5 px-3 py-3
                    hover:bg-slate-50/80
                    dark:hover:bg-white/[0.025]

                    ${FOCUS_CLASS}

                    transition-colors
                    motion-reduce:transition-none
                `}
            >
                <RewardIcon Icon={Gift} tone="purple" />

                <span className="min-w-0 flex-1 text-left">
                    <span
                        className={`
                            block break-words
                            text-xs font-bold
                            ${TITLE_CLASS}
                        `}
                    >
                        Maxsus mukofotlar
                    </span>

                    <span
                        className={`
                            mt-0.5 block break-words
                            text-[10px]
                            ${MUTED_CLASS}
                        `}
                    >
                        Topshiriqlar, muammolar va tadbirlar
                    </span>
                </span>

                <span className={`text-[10px] ${MUTED_CLASS}`}>
                    {FCOIN_DYNAMIC_REWARDS.length} ta
                </span>

                <ChevronDown
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className={`
                        shrink-0 text-slate-400
                        transition-transform
                        motion-reduce:transition-none
                        ${expanded ? "rotate-180" : ""}
                    `}
                />
            </button>

            <div
                id={contentId}
                hidden={!expanded}
                role="list"
                className={`
                    ${LIST_CLASS}
                    border-t ${DIVIDER_CLASS}
                `}
            >
                {expanded && FCOIN_DYNAMIC_REWARDS.map((item) => (
                    <EarnRewardRow
                        key={item.id}
                        item={item}
                    />
                ))}
            </div>
        </section>
    );
});

// =========================================================
// REWARD CONDITIONS NOTICE
// =========================================================

const RewardConditions = memo(function RewardConditions() {
    return (
        <div
            className={`
                flex min-w-0 items-start gap-2
                border-t bg-amber-500/[0.025]
                px-3 py-2.5
                ${DIVIDER_CLASS}
            `}
        >
            <Info
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
                className="
                    mt-0.5 shrink-0 text-amber-600
                    dark:text-amber-400
                "
            />

            <p
                className={`
                    min-w-0 break-words
                    text-[11px] leading-relaxed
                    ${MUTED_CLASS}
                `}
            >
                Mukofotlar tegishli faoliyat shartlari
                bajarilganda beriladi. Maxsus mukofotlarning
                miqdori topshiriq yoki tadbirga bog‘liq.
            </p>
        </div>
    );
});

// =========================================================
// MAIN FCOIN EARN LIST
// =========================================================

function FCoinEarnList({
    initialVisibleCount = INITIAL_VISIBLE_COUNT,
    defaultDynamicExpanded = false,
    showNotice = true,
    className = "",
}) {
    return (
        <div
            aria-label="FCoin topish usullari"
            className={`w-full min-w-0 ${className}`}
        >
            <StandardRewards
                initialVisibleCount={initialVisibleCount}
            />

            <DynamicRewards
                defaultExpanded={defaultDynamicExpanded}
            />

            {showNotice && <RewardConditions />}
        </div>
    );
}

export default memo(FCoinEarnList);
// src/components/fcoin/guide/FCoinSpendList.jsx

import React, { memo, useId, useState } from "react";
import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ChevronDown,
    Info,
    LockKeyhole,
    ShoppingBag,
} from "lucide-react";

import FCoinImage from "../../../assests/coin/fcoin.png";

import {
    FCOIN_SPEND_METHODS,
    FCOIN_SPEND_STATUS,
    FCOIN_TONES,
} from "../fcoinConfig";

// =========================================================
// SPENDING CONFIGURATION
// =========================================================

const AVAILABLE_ITEMS = FCOIN_SPEND_METHODS.filter(
    (item) => item.status === FCOIN_SPEND_STATUS.AVAILABLE
);

const PLANNED_ITEMS = FCOIN_SPEND_METHODS.filter(
    (item) => item.status === FCOIN_SPEND_STATUS.PLANNED
);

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

const LIST_CLASS = `
    w-full min-w-0
    divide-y divide-slate-200/80
    dark:divide-white/[0.07]
`;

// =========================================================
// SPENDING ICON
// =========================================================

const SpendIcon = memo(function SpendIcon({
    Icon,
    tone,
    planned = false,
}) {
    return (
        <span
            aria-hidden="true"
            className={`
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-lg border

                ${planned
                    ? FCOIN_TONES.neutral
                    : FCOIN_TONES[tone] || FCOIN_TONES.neutral}
            `}
        >
            <Icon size={18} strokeWidth={1.8} />
        </span>
    );
});

// =========================================================
// AVAILABILITY STATUS
// =========================================================

const SpendStatus = memo(function SpendStatus({
    available,
}) {
    return (
        <span
            className={`
                inline-flex shrink-0
                items-center gap-1
                rounded-md px-1.5 py-0.5
                text-[9px] font-semibold

                ${available
                    ? `
                        bg-emerald-500/10
                        text-emerald-700
                        dark:text-emerald-400
                    `
                    : `
                        bg-slate-100 text-slate-500
                        dark:bg-white/[0.05]
                        dark:text-slate-400
                    `}
            `}
        >
            {available ? (
                <span
                    aria-hidden="true"
                    className="
                        h-1.5 w-1.5 shrink-0
                        rounded-full bg-emerald-500
                    "
                />
            ) : (
                <LockKeyhole
                    size={10}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            )}

            {available ? "Mavjud" : "Rejada"}
        </span>
    );
});

// =========================================================
// SPENDING PRICE
// =========================================================

const SpendPrice = memo(function SpendPrice({
    priceLabel,
}) {
    if (
        typeof priceLabel !== "string" ||
        !priceLabel.trim()
    ) {
        return null;
    }

    return (
        <span
            className="
                inline-flex min-w-0 items-center gap-1
                text-[10px] font-medium
                text-amber-700 dark:text-amber-400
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

            <span className="min-w-0 break-words">
                {priceLabel}
            </span>
        </span>
    );
});

// =========================================================
// SPENDING ACTION LINK
// =========================================================

const SpendAction = memo(function SpendAction({
    to,
    label,
}) {
    if (typeof to !== "string" || !to.trim()) {
        return null;
    }

    return (
        <Link
            to={to}
            className={`
                group inline-flex min-w-0
                items-center gap-1
                rounded-md border
                border-amber-500/15
                bg-amber-500/[0.07]
                px-2 py-1.5

                text-[10px] font-semibold
                text-amber-700
                hover:bg-amber-500/15

                dark:text-amber-300
                dark:hover:bg-amber-400/15

                ${FOCUS_CLASS}

                transition-colors
                motion-reduce:transition-none
            `}
        >
            <span className="min-w-0 break-words">
                {label || "Batafsil"}
            </span>

            <ArrowUpRight
                size={13}
                strokeWidth={1.8}
                aria-hidden="true"
                className="shrink-0"
            />
        </Link>
    );
});

// =========================================================
// AVAILABLE SPENDING METHOD
// =========================================================

const AvailableSpendRow = memo(function AvailableSpendRow({
    item,
}) {
    return (
        <div
            role="listitem"
            className="
                flex min-w-0 items-start gap-2.5
                px-3 py-3
                hover:bg-slate-50/80
                dark:hover:bg-white/[0.025]
                transition-colors
                motion-reduce:transition-none
            "
        >
            <SpendIcon
                Icon={item.icon}
                tone={item.tone}
            />

            <div className="min-w-0 flex-1">
                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-start justify-between
                        gap-1.5
                    "
                >
                    <h4
                        className={`
                            min-w-0 flex-1 break-words
                            text-xs font-bold leading-snug
                            ${TITLE_CLASS}
                        `}
                    >
                        {item.title}
                    </h4>

                    <SpendStatus available />
                </div>

                <p
                    className={`
                        mt-1 break-words
                        [overflow-wrap:anywhere]
                        text-[11px] leading-relaxed
                        ${MUTED_CLASS}
                    `}
                >
                    {item.description}
                </p>

                <div
                    className="
                        mt-2 flex min-w-0 flex-wrap
                        items-center justify-between
                        gap-1.5
                    "
                >
                    <SpendPrice
                        priceLabel={item.priceLabel}
                    />

                    <SpendAction
                        to={item.to}
                        label={item.actionLabel}
                    />
                </div>
            </div>
        </div>
    );
});

// =========================================================
// AVAILABLE SPENDING LIST
// =========================================================

const AvailableSpending = memo(function AvailableSpending() {
    if (AVAILABLE_ITEMS.length === 0) {
        return (
            <p
                className={`
                    px-3 py-5 text-center
                    text-xs ${MUTED_CLASS}
                `}
            >
                Hozircha faol xarid imkoniyatlari mavjud emas.
            </p>
        );
    }

    return (
        <section aria-label="Mavjud FCoin xaridlari">
            <div
                className="
                    flex min-w-0 items-center
                    justify-between gap-2
                    bg-slate-50/80 px-3 py-2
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
                    <ShoppingBag
                        size={13}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="shrink-0 text-amber-500"
                    />

                    <span className="break-words">
                        Mavjud imkoniyatlar
                    </span>
                </h3>

                <span className={`text-[10px] ${MUTED_CLASS}`}>
                    {AVAILABLE_ITEMS.length} ta
                </span>
            </div>

            <div role="list" className={LIST_CLASS}>
                {AVAILABLE_ITEMS.map((item) => (
                    <AvailableSpendRow
                        key={item.id}
                        item={item}
                    />
                ))}
            </div>
        </section>
    );
});

// =========================================================
// PLANNED SPENDING METHOD
// =========================================================

const PlannedSpendRow = memo(function PlannedSpendRow({
    item,
}) {
    return (
        <div
            role="listitem"
            className="
                flex min-w-0 items-start gap-2.5
                px-3 py-2.5
            "
        >
            <SpendIcon
                Icon={item.icon}
                tone={item.tone}
                planned
            />

            <div className="min-w-0 flex-1">
                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-start justify-between gap-1
                    "
                >
                    <h4
                        className="
                            min-w-0 flex-1 break-words
                            text-xs font-semibold
                            text-slate-600
                            dark:text-slate-300
                        "
                    >
                        {item.title}
                    </h4>

                    <SpendStatus available={false} />
                </div>

                <p
                    className={`
                        mt-0.5 break-words
                        text-[11px] leading-relaxed
                        ${MUTED_CLASS}
                    `}
                >
                    {item.description}
                </p>
            </div>
        </div>
    );
});

// =========================================================
// PLANNED SPENDING LIST
// =========================================================

const PlannedSpending = memo(function PlannedSpending({
    defaultExpanded = false,
}) {
    const contentId = useId();
    const [expanded, setExpanded] = useState(defaultExpanded);

    if (PLANNED_ITEMS.length === 0) {
        return null;
    }

    return (
        <section
            aria-label="Rejalashtirilgan FCoin xaridlari"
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
                <SpendIcon
                    Icon={LockKeyhole}
                    tone="neutral"
                    planned
                />

                <span className="min-w-0 flex-1 text-left">
                    <span
                        className={`
                            block break-words
                            text-xs font-bold
                            ${TITLE_CLASS}
                        `}
                    >
                        Kelajakdagi imkoniyatlar
                    </span>

                    <span
                        className={`
                            mt-0.5 block break-words
                            text-[10px] ${MUTED_CLASS}
                        `}
                    >
                        Hali ishga tushirilmagan
                    </span>
                </span>

                <span className={`text-[10px] ${MUTED_CLASS}`}>
                    {PLANNED_ITEMS.length} ta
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
                {expanded && PLANNED_ITEMS.map((item) => (
                    <PlannedSpendRow
                        key={item.id}
                        item={item}
                    />
                ))}
            </div>
        </section>
    );
});

// =========================================================
// SPENDING INFORMATION
// =========================================================

const SpendingNotice = memo(function SpendingNotice() {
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
                Amaldagi narxlar tegishli xarid sahifasida
                ko‘rsatiladi. FCoin FSociety platformasi
                ichidagi imkoniyatlar uchun ishlatiladi.
            </p>
        </div>
    );
});

// =========================================================
// MAIN FCOIN SPEND LIST
// =========================================================

function FCoinSpendList({
    defaultPlannedExpanded = false,
    showNotice = true,
    className = "",
}) {
    return (
        <div
            aria-label="FCoin sarflash imkoniyatlari"
            className={`w-full min-w-0 ${className}`}
        >
            <AvailableSpending />

            <PlannedSpending
                defaultExpanded={defaultPlannedExpanded}
            />

            {showNotice && <SpendingNotice />}
        </div>
    );
}

export default memo(FCoinSpendList);
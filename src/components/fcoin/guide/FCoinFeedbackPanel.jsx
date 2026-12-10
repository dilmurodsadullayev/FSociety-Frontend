// src/components/fcoin/guide/FCoinFeedbackPanel.jsx

import React, { memo, useId, useState } from "react";
import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ChevronDown,
    MessageSquareText,
    ShieldCheck,
} from "lucide-react";

import FCoinImage from "../../../assests/coin/fcoin.png";

import {
    FCOIN_FEEDBACK_REWARDS,
    FCOIN_ROUTES,
    FCOIN_TONES,
} from "../fcoinConfig";

// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    relative w-full min-w-0 overflow-hidden
    rounded-xl border border-slate-200/90
    bg-white/95 shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#141c28]/95
`;

const DIVIDER_CLASS = `
    border-slate-200/80 dark:border-white/[0.07]
`;

const MUTED_CLASS = `
    text-slate-500 dark:text-slate-400
`;

const FOCUS_CLASS = `
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-inset
    focus-visible:ring-cyan-500
`;

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ", {
    maximumFractionDigits: 0,
});

// =========================================================
// FEEDBACK REWARD AMOUNT
// =========================================================

const FeedbackAmount = memo(function FeedbackAmount({
    amount,
}) {
    const validAmount =
        Number.isSafeInteger(amount) && amount >= 0;

    return (
        <span
            aria-label={
                validAmount
                    ? `${amount} FCoin mukofot`
                    : "Mukofot miqdori mavjud emas"
            }
            className="
                inline-flex shrink-0 items-center gap-1
                rounded-md border border-amber-500/15
                bg-amber-500/[0.07] px-1.5 py-1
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

            {validAmount
                ? `+${NUMBER_FORMATTER.format(amount)}`
                : "—"}
        </span>
    );
});

// =========================================================
// FEEDBACK REWARD ROW
// =========================================================

const FeedbackRewardRow = memo(function FeedbackRewardRow({
    item,
}) {
    const Icon = item.icon;

    return (
        <div
            role="listitem"
            className="
                flex min-w-0 items-start gap-2.5
                px-3 py-2.5
                hover:bg-slate-50/80
                dark:hover:bg-white/[0.025]
                transition-colors
                motion-reduce:transition-none
            "
        >
            <span
                aria-hidden="true"
                className={`
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-lg border
                    ${FCOIN_TONES[item.tone] ||
                        FCOIN_TONES.neutral}
                `}
            >
                <Icon size={17} strokeWidth={1.8} />
            </span>

            <div className="min-w-0 flex-1">
                <h3
                    className="
                        break-words text-xs font-semibold
                        leading-snug text-slate-800
                        dark:text-slate-100
                    "
                >
                    {item.title}
                </h3>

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

            <FeedbackAmount amount={item.amount} />
        </div>
    );
});

// =========================================================
// FEEDBACK HEADER
// =========================================================

const FeedbackHeaderContent = memo(
    function FeedbackHeaderContent({
        expanded,
        collapsible,
    }) {
        return (
            <>
                <span
                    aria-hidden="true"
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-lg border
                        border-cyan-500/15
                        bg-cyan-500/10
                        text-cyan-600 dark:text-cyan-400
                    "
                >
                    <MessageSquareText
                        size={18}
                        strokeWidth={1.8}
                    />
                </span>

                <span className="min-w-0 flex-1 text-left">
                    <span
                        className="
                            block break-words text-xs
                            font-bold text-slate-800
                            dark:text-slate-100
                            sm:text-sm
                        "
                    >
                        Feedback mukofotlari
                    </span>

                    <span
                        className={`
                            mt-0.5 block break-words
                            text-[11px] leading-snug
                            ${MUTED_CLASS}
                        `}
                    >
                        Platformani yaxshilang va FCoin oling
                    </span>
                </span>

                <span
                    className={`
                        shrink-0 text-[10px]
                        font-medium tabular-nums
                        ${MUTED_CLASS}
                    `}
                >
                    {FCOIN_FEEDBACK_REWARDS.length} ta
                </span>

                {collapsible && (
                    <ChevronDown
                        size={16}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className={`
                            shrink-0 text-slate-400
                            transition-transform duration-200
                            motion-reduce:transition-none
                            ${expanded ? "rotate-180" : ""}
                        `}
                    />
                )}
            </>
        );
    }
);

// =========================================================
// ADMIN APPROVAL NOTICE
// =========================================================

const FeedbackApprovalNotice = memo(
    function FeedbackApprovalNotice() {
        return (
            <div
                className="
                    flex min-w-0 items-start gap-2
                    border-b border-cyan-500/10
                    bg-cyan-500/[0.04] px-3 py-2.5
                "
            >
                <ShieldCheck
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        mt-0.5 shrink-0 text-cyan-600
                        dark:text-cyan-400
                    "
                />

                <p
                    className={`
                        min-w-0 break-words text-[11px]
                        leading-relaxed ${MUTED_CLASS}
                    `}
                >
                    <span
                        className="
                            font-semibold text-cyan-700
                            dark:text-cyan-300
                        "
                    >
                        Admin tasdiqlashi talab qilinadi.
                    </span>

                    {" "}

                    Mukofot faqat tekshirilgan va foydali
                    deb topilgan feedback uchun beriladi.
                </p>
            </div>
        );
    }
);

// =========================================================
// FEEDBACK ACTION
// =========================================================

const FeedbackAction = memo(function FeedbackAction() {
    return (
        <div className={`border-t p-2.5 ${DIVIDER_CLASS}`}>
            <Link
                to={FCOIN_ROUTES.FEEDBACK}
                className={`
                    group flex min-h-[38px] w-full min-w-0
                    items-center justify-center gap-2
                    rounded-lg border border-cyan-500/15
                    bg-cyan-500/[0.07] px-3 py-2
                    text-xs font-semibold text-cyan-700
                    hover:bg-cyan-500/15
                    dark:text-cyan-300
                    dark:hover:bg-cyan-400/15
                    ${FOCUS_CLASS}
                    transition-colors
                    motion-reduce:transition-none
                `}
            >
                <MessageSquareText
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="shrink-0"
                />

                <span className="min-w-0 break-words">
                    Feedback yuborish
                </span>

                <ArrowUpRight
                    size={13}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="shrink-0"
                />
            </Link>
        </div>
    );
});

// =========================================================
// FEEDBACK REWARDS CONTENT
// =========================================================

const FeedbackContent = memo(function FeedbackContent() {
    return (
        <>
            <FeedbackApprovalNotice />

            <div
                role="list"
                aria-label="Feedback mukofotlari ro‘yxati"
                className="
                    divide-y divide-slate-200/80
                    dark:divide-white/[0.07]
                "
            >
                {FCOIN_FEEDBACK_REWARDS.map((item) => (
                    <FeedbackRewardRow
                        key={item.id}
                        item={item}
                    />
                ))}
            </div>

            <FeedbackAction />
        </>
    );
});

// =========================================================
// MAIN FCOIN FEEDBACK PANEL
// =========================================================

function FCoinFeedbackPanel({
    embedded = false,
    collapsible = true,
    defaultExpanded = false,
    className = "",
}) {
    const titleId = useId();
    const contentId = useId();

    const [expanded, setExpanded] =
        useState(defaultExpanded);

    const visible = !collapsible || expanded;

    const headerClass = `
        flex w-full min-w-0 items-center
        gap-2.5 px-3 py-3
    `;

    return (
        <section
            aria-labelledby={titleId}
            className={`
                ${embedded
                    ? "w-full min-w-0"
                    : PANEL_CLASS}
                ${className}
            `}
        >
            <h2 id={titleId} className="sr-only">
                FCoin feedback mukofotlari
            </h2>

            {collapsible ? (
                <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={contentId}
                    onClick={() =>
                        setExpanded((previous) => !previous)
                    }
                    className={`
                        ${headerClass}
                        hover:bg-slate-50/80
                        dark:hover:bg-white/[0.025]
                        ${FOCUS_CLASS}
                        transition-colors
                        motion-reduce:transition-none
                    `}
                >
                    <FeedbackHeaderContent
                        expanded={expanded}
                        collapsible
                    />
                </button>
            ) : (
                <header className={headerClass}>
                    <FeedbackHeaderContent
                        expanded
                        collapsible={false}
                    />
                </header>
            )}

            <div
                id={contentId}
                hidden={!visible}
                className={`border-t ${DIVIDER_CLASS}`}
            >
                {visible && <FeedbackContent />}
            </div>
        </section>
    );
}

export default memo(FCoinFeedbackPanel);
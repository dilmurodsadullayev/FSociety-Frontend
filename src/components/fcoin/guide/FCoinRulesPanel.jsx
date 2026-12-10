// src/components/fcoin/guide/FCoinRulesPanel.jsx

import React, { memo, useId } from "react";

import {
    ChevronDown,
    Clock3,
    Rocket,
    ShieldCheck,
} from "lucide-react";

import {
    FCOIN_RULES,
    FCOIN_ROADMAP,
    FCOIN_TONES,
} from "../fcoinConfig";

// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    relative isolate w-full min-w-0
    overflow-hidden rounded-xl border
    border-slate-200/90 bg-white/95 shadow-sm

    dark:border-white/[0.08]
    dark:bg-[#141c28]/95
`;

const DIVIDER_CLASS = `
    border-slate-200/80
    dark:border-white/[0.07]
`;

const LIST_CLASS = `
    divide-y divide-slate-200/80
    dark:divide-white/[0.07]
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

// =========================================================
// SECTION ICON
// =========================================================

const SectionIcon = memo(function SectionIcon({
    Icon,
    tone = "neutral",
    small = false,
}) {
    return (
        <span
            aria-hidden="true"
            className={`
                flex shrink-0 items-center
                justify-center rounded-lg border

                ${small ? "h-8 w-8" : "h-10 w-10"}

                ${FCOIN_TONES[tone] ||
                    FCOIN_TONES.neutral}
            `}
        >
            <Icon
                size={small ? 16 : 21}
                strokeWidth={1.8}
            />
        </span>
    );
});

// =========================================================
// COLLAPSIBLE SECTION
// =========================================================

const RulesDisclosure = memo(function RulesDisclosure({
    Icon,
    title,
    description,
    tone = "neutral",
    count,
    children,
}) {
    return (
        <details className="group w-full min-w-0">
            <summary
                className={`
                    flex w-full min-w-0
                    cursor-pointer list-none select-none
                    items-center gap-2.5
                    px-3 py-3 sm:px-4

                    [&::-webkit-details-marker]:hidden

                    hover:bg-slate-50/80
                    dark:hover:bg-white/[0.025]

                    ${FOCUS_CLASS}

                    transition-colors
                    motion-reduce:transition-none
                `}
            >
                <SectionIcon
                    Icon={Icon}
                    tone={tone}
                />

                <span className="min-w-0 flex-1">
                    <span
                        className={`
                            block break-words
                            text-xs font-bold
                            leading-snug sm:text-sm
                            ${TITLE_CLASS}
                        `}
                    >
                        {title}
                    </span>

                    <span
                        className={`
                            mt-0.5 block break-words
                            text-[11px] leading-snug
                            ${MUTED_CLASS}
                        `}
                    >
                        {description}
                    </span>
                </span>

                {Number.isSafeInteger(count) &&
                    count >= 0 && (
                        <span
                            className={`
                                shrink-0 text-[10px]
                                font-medium tabular-nums
                                ${MUTED_CLASS}
                            `}
                        >
                            {count} ta
                        </span>
                    )}

                <ChevronDown
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        shrink-0 text-slate-400
                        transition-transform duration-200
                        group-open:rotate-180
                        motion-reduce:transition-none
                    "
                />
            </summary>

            <div className={`border-t ${DIVIDER_CLASS}`}>
                {children}
            </div>
        </details>
    );
});

// =========================================================
// INDIVIDUAL FCOIN RULE
// =========================================================

const RuleRow = memo(function RuleRow({
    rule,
}) {
    return (
        <li
            className="
                flex min-w-0 items-start
                gap-2.5 px-3 py-3
            "
        >
            <SectionIcon
                Icon={rule.icon}
                tone={rule.tone}
                small
            />

            <div className="min-w-0 flex-1">
                <h3
                    className={`
                        break-words text-xs
                        font-bold leading-snug
                        ${TITLE_CLASS}
                    `}
                >
                    {rule.title}
                </h3>

                <p
                    className={`
                        mt-1 break-words
                        [overflow-wrap:anywhere]
                        text-[11px] leading-relaxed
                        ${MUTED_CLASS}
                    `}
                >
                    {rule.description}
                </p>
            </div>
        </li>
    );
});

// =========================================================
// PLATFORM RULES
// =========================================================

const PlatformRules = memo(function PlatformRules() {
    return (
        <RulesDisclosure
            Icon={ShieldCheck}
            title="FCoin tizim qoidalari"
            description="Adolat, xavfsizlik va shaffoflik"
            tone="emerald"
            count={FCOIN_RULES.length}
        >
            <ul
                aria-label="FCoin qoidalari"
                className={`
                    m-0 grid min-w-0
                    list-none grid-cols-1 p-0

                    divide-y divide-slate-200/80
                    dark:divide-white/[0.07]

                    md:grid-cols-2
                    md:divide-y-0
                `}
            >
                {FCOIN_RULES.map((rule) => (
                    <RuleRow
                        key={rule.id}
                        rule={rule}
                    />
                ))}
            </ul>

            <div
                className={`
                    flex min-w-0 items-start gap-2
                    border-t bg-emerald-500/[0.035]
                    px-3 py-2.5
                    ${DIVIDER_CLASS}
                `}
            >
                <ShieldCheck
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        mt-0.5 shrink-0
                        text-emerald-600
                        dark:text-emerald-400
                    "
                />

                <p
                    className={`
                        min-w-0 break-words
                        text-[11px] leading-relaxed
                        ${MUTED_CLASS}
                    `}
                >
                    FCoin mukofotlari platformaning
                    amaldagi qoidalari va serverdagi
                    tekshiruvlar asosida beriladi.
                </p>
            </div>
        </RulesDisclosure>
    );
});

// =========================================================
// ROADMAP NUMBER
// =========================================================

const RoadmapNumber = memo(function RoadmapNumber({
    index,
}) {
    return (
        <span
            aria-hidden="true"
            className="
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-lg border
                border-purple-500/15
                bg-purple-500/10

                text-[11px] font-black
                tabular-nums text-purple-700

                dark:text-purple-300
            "
        >
            {String(index + 1).padStart(2, "0")}
        </span>
    );
});

// =========================================================
// ROADMAP STATUS
// =========================================================

const RoadmapStatus = memo(function RoadmapStatus() {
    return (
        <span
            className="
                inline-flex shrink-0
                items-center gap-1
                rounded-md border
                border-slate-200
                bg-slate-100
                px-1.5 py-1

                text-[9px] font-semibold
                text-slate-600

                dark:border-white/[0.07]
                dark:bg-white/[0.045]
                dark:text-slate-400
            "
        >
            <Clock3
                size={11}
                strokeWidth={1.8}
                aria-hidden="true"
            />

            Rejada
        </span>
    );
});

// =========================================================
// INDIVIDUAL ROADMAP ITEM
// =========================================================

const RoadmapRow = memo(function RoadmapRow({
    item,
    index,
}) {
    return (
        <li
            className="
                flex min-w-0 items-start
                gap-2.5 px-3 py-3
            "
        >
            <RoadmapNumber index={index} />

            <div className="min-w-0 flex-1">
                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-start justify-between
                        gap-1.5
                    "
                >
                    <h3
                        className={`
                            min-w-0 flex-1
                            break-words text-xs
                            font-bold leading-snug
                            ${TITLE_CLASS}
                        `}
                    >
                        {item.title}
                    </h3>

                    <RoadmapStatus />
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
            </div>
        </li>
    );
});

// =========================================================
// ECONOMY ROADMAP
// =========================================================

const EconomyRoadmap = memo(function EconomyRoadmap() {
    if (FCOIN_ROADMAP.length === 0) {
        return null;
    }

    return (
        <RulesDisclosure
            Icon={Rocket}
            title="FCoin Roadmap"
            description="Kelajakdagi imkoniyatlar"
            tone="purple"
            count={FCOIN_ROADMAP.length}
        >
            <ul
                aria-label="FCoin rivojlanish rejalari"
                className={`
                    m-0 list-none p-0
                    ${LIST_CLASS}
                `}
            >
                {FCOIN_ROADMAP.map((item, index) => (
                    <RoadmapRow
                        key={item.id}
                        item={item}
                        index={index}
                    />
                ))}
            </ul>

            <div
                className={`
                    flex min-w-0 items-start gap-2
                    border-t bg-purple-500/[0.025]
                    px-3 py-2.5
                    ${DIVIDER_CLASS}
                `}
            >
                <Rocket
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        mt-0.5 shrink-0
                        text-purple-600
                        dark:text-purple-400
                    "
                />

                <p
                    className={`
                        min-w-0 break-words
                        text-[11px] leading-relaxed
                        ${MUTED_CLASS}
                    `}
                >
                    Ushbu imkoniyatlar hali ishga
                    tushirilmagan. Ularning tarkibi
                    kelajakda o‘zgarishi mumkin.
                </p>
            </div>
        </RulesDisclosure>
    );
});

// =========================================================
// MAIN FCOIN RULES PANEL
// =========================================================

function FCoinRulesPanel({
    showRoadmap = true,
    embedded = false,
    className = "",
}) {
    const titleId = useId();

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
            <h2
                id={titleId}
                className="sr-only"
            >
                FCoin qoidalari va rivojlanish rejalari
            </h2>

            <PlatformRules />

            {showRoadmap &&
                FCOIN_ROADMAP.length > 0 && (
                    <div className={`border-t ${DIVIDER_CLASS}`}>
                        <EconomyRoadmap />
                    </div>
                )}
        </section>
    );
}

export default memo(FCoinRulesPanel);
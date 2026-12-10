// src/components/fcoin/guide/FCoinGuidePanel.jsx

import React, { memo, useId, useState } from "react";

import {
    ArrowDownLeft,
    ArrowUpRight,
    BookOpen,
    ChevronDown,
    Info,
    ShieldCheck,
} from "lucide-react";

import FCoinImage from "../../../assests/coin/fcoin.png";

import {
    FCOIN_INFO,
    FCOIN_STATS,
} from "../fcoinConfig";

import FCoinEarnList from "./FCoinEarnList";
import FCoinSpendList from "./FCoinSpendList";
import FCoinFeedbackPanel from "./FCoinFeedbackPanel";

// =========================================================
// GUIDE CONFIGURATION
// =========================================================

export const FCOIN_GUIDE_TAB = Object.freeze({
    EARN: "earn",
    SPEND: "spend",
});

const GUIDE_TABS = Object.freeze([
    {
        value: FCOIN_GUIDE_TAB.EARN,
        label: "Topish",
        Icon: ArrowDownLeft,
        count:
            FCOIN_STATS.standardRewards +
            FCOIN_STATS.dynamicRewards,
        activeClass: `
            border-emerald-500/20
            bg-emerald-500/10
            text-emerald-700
            dark:text-emerald-300
        `,
    },
    {
        value: FCOIN_GUIDE_TAB.SPEND,
        label: "Sarflash",
        Icon: ArrowUpRight,
        count: FCOIN_STATS.availableSpending,
        activeClass: `
            border-amber-500/20
            bg-amber-500/10
            text-amber-700
            dark:text-amber-300
        `,
    },
]);

// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    relative isolate w-full min-w-0
    overflow-hidden rounded-xl border
    border-slate-200/90 bg-white/95
    shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#141c28]/95
`;

const DIVIDER_CLASS = `
    border-slate-200/80
    dark:border-white/[0.07]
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
// GUIDE TAB VALIDATION
// =========================================================

const isValidGuideTab = (value) =>
    GUIDE_TABS.some((tab) => tab.value === value);

const normalizeGuideTab = (value) =>
    isValidGuideTab(value)
        ? value
        : FCOIN_GUIDE_TAB.EARN;

// =========================================================
// GUIDE HEADER
// =========================================================

const GuideHeader = memo(function GuideHeader({
    titleId,
}) {
    return (
        <header
            className={`
                flex min-w-0 items-center gap-2.5
                border-b px-3 py-3
                ${DIVIDER_CLASS}
            `}
        >
            <span
                aria-hidden="true"
                className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-xl border
                    border-amber-500/15
                    bg-amber-500/10
                    text-amber-600 dark:text-amber-400
                "
            >
                <BookOpen
                    size={20}
                    strokeWidth={1.8}
                />
            </span>

            <div className="min-w-0 flex-1">
                <h2
                    id={titleId}
                    className={`
                        break-words text-sm font-bold
                        sm:text-base
                        ${TITLE_CLASS}
                    `}
                >
                    FCoin qo‘llanmasi
                </h2>

                <p
                    className={`
                        mt-0.5 break-words
                        text-[11px] leading-snug
                        ${MUTED_CLASS}
                    `}
                >
                    Toping, sarflang va rivojlaning
                </p>
            </div>

            <img
                src={FCoinImage}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                className="
                    h-8 w-8 shrink-0
                    select-none object-contain
                "
            />
        </header>
    );
});

// =========================================================
// ABOUT FCOIN
// =========================================================

const GuideAbout = memo(function GuideAbout({
    defaultExpanded = false,
}) {
    const contentId = useId();

    const [expanded, setExpanded] =
        useState(defaultExpanded);

    return (
        <section
            aria-label="FCoin haqida ma’lumot"
            className={`border-b ${DIVIDER_CLASS}`}
        >
            <button
                type="button"
                aria-expanded={expanded}
                aria-controls={contentId}
                onClick={() =>
                    setExpanded((previous) => !previous)
                }
                className={`
                    flex w-full min-w-0 items-center
                    gap-2.5 px-3 py-2.5
                    hover:bg-amber-50/60
                    dark:hover:bg-amber-400/[0.035]
                    ${FOCUS_CLASS}
                    transition-colors
                    motion-reduce:transition-none
                `}
            >
                <span
                    aria-hidden="true"
                    className="
                        flex h-8 w-8 shrink-0
                        items-center justify-center
                        rounded-lg border
                        border-amber-500/15
                        bg-amber-500/[0.07]
                        text-amber-600 dark:text-amber-400
                    "
                >
                    <Info
                        size={17}
                        strokeWidth={1.8}
                    />
                </span>

                <span className="min-w-0 flex-1 text-left">
                    <span
                        className={`
                            block text-xs font-bold
                            ${TITLE_CLASS}
                        `}
                    >
                        FCoin nima?
                    </span>

                    <span
                        className={`
                            mt-0.5 block text-[10px]
                            ${MUTED_CLASS}
                        `}
                    >
                        FSociety ichki iqtisodiyoti
                    </span>
                </span>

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
            </button>

            <div
                id={contentId}
                hidden={!expanded}
            >
                {expanded && (
                    <div className="space-y-2 px-3 pb-3">
                        <div
                            className="
                                rounded-lg border
                                border-amber-500/10
                                bg-amber-500/[0.035]
                                p-2.5
                            "
                        >
                            <p
                                className="
                                    break-words text-xs
                                    leading-relaxed
                                    text-slate-700
                                    dark:text-slate-300
                                "
                            >
                                {FCOIN_INFO.description}
                            </p>
                        </div>

                        <div
                            className="
                                flex min-w-0 items-start
                                gap-1.5 px-0.5
                            "
                        >
                            <ShieldCheck
                                size={14}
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
                                    text-[10px] leading-relaxed
                                    ${MUTED_CLASS}
                                `}
                            >
                                {FCOIN_INFO.notice}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
});

// =========================================================
// TAB COUNT
// =========================================================

const GuideTabCount = memo(function GuideTabCount({
    count,
    active,
}) {
    if (!Number.isSafeInteger(count) || count < 0) {
        return null;
    }

    return (
        <span
            className={`
                inline-flex min-h-[17px] min-w-[19px]
                shrink-0 items-center justify-center
                rounded px-1 py-0.5 text-[9px]
                font-bold leading-none tabular-nums

                ${active
                    ? "bg-black/[0.05] dark:bg-white/[0.08]"
                    : `
                        bg-slate-100 text-slate-500
                        dark:bg-white/[0.05]
                        dark:text-slate-400
                    `}
            `}
        >
            {count}
        </span>
    );
});

// =========================================================
// EARN / SPEND TAB BUTTON
// =========================================================

const GuideTabButton = memo(function GuideTabButton({
    tab,
    active,
    controlsId,
    onChange,
}) {
    const Icon = tab.Icon;

    return (
        <button
            type="button"
            aria-pressed={active}
            aria-controls={controlsId}
            onClick={() => onChange(tab.value)}
            className={`
                flex min-h-[38px] min-w-0
                items-center justify-center gap-1.5
                rounded-md border px-2 py-1.5
                text-xs font-semibold leading-tight

                ${active
                    ? tab.activeClass
                    : `
                        border-transparent
                        text-slate-500
                        hover:bg-slate-200/60
                        hover:text-slate-800
                        dark:text-slate-400
                        dark:hover:bg-white/[0.05]
                        dark:hover:text-slate-200
                    `}

                ${FOCUS_CLASS}
                transition-colors duration-150
                motion-reduce:transition-none
            `}
        >
            <Icon
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
                className="shrink-0"
            />

            <span className="min-w-0 break-words">
                {tab.label}
            </span>

            <GuideTabCount
                count={tab.count}
                active={active}
            />
        </button>
    );
});

// =========================================================
// GUIDE NAVIGATION
// =========================================================

const GuideTabs = memo(function GuideTabs({
    activeTab,
    earnPanelId,
    spendPanelId,
    onChange,
}) {
    return (
        <div className={`border-b p-2 ${DIVIDER_CLASS}`}>
            <div
                role="group"
                aria-label="FCoin qo‘llanmasi bo‘limlari"
                className="
                    grid w-full min-w-0 grid-cols-2 gap-1
                    rounded-lg border
                    border-slate-200/80 bg-slate-50 p-1
                    dark:border-white/[0.07]
                    dark:bg-[#0e1520]
                "
            >
                {GUIDE_TABS.map((tab) => (
                    <GuideTabButton
                        key={tab.value}
                        tab={tab}
                        active={activeTab === tab.value}
                        controlsId={
                            tab.value === FCOIN_GUIDE_TAB.EARN
                                ? earnPanelId
                                : spendPanelId
                        }
                        onChange={onChange}
                    />
                ))}
            </div>
        </div>
    );
});

// =========================================================
// MAIN FCOIN GUIDE PANEL
// =========================================================

function FCoinGuidePanel({
    defaultTab = FCOIN_GUIDE_TAB.EARN,

    initialVisibleCount = 6,

    showAbout = true,
    defaultAboutExpanded = false,

    showFeedback = true,
    defaultFeedbackExpanded = false,

    className = "",
}) {
    const titleId = useId();
    const earnPanelId = useId();
    const spendPanelId = useId();

    const initialTab = normalizeGuideTab(defaultTab);

    const [activeTab, setActiveTab] =
        useState(initialTab);

    // Track visited panels so their internal state
    // remains available after switching tabs.

    const [visitedTabs, setVisitedTabs] = useState(
        () => ({
            [initialTab]: true,
        })
    );

    const handleTabChange = (value) => {
        if (!isValidGuideTab(value)) {
            return;
        }

        setVisitedTabs((previous) => {
            if (previous[value]) {
                return previous;
            }

            return {
                ...previous,
                [value]: true,
            };
        });

        setActiveTab(value);
    };

    const isEarnActive =
        activeTab === FCOIN_GUIDE_TAB.EARN;

    const isSpendActive =
        activeTab === FCOIN_GUIDE_TAB.SPEND;

    return (
        <section
            aria-labelledby={titleId}
            className={`${PANEL_CLASS} ${className}`}
        >
            {/* Guide header */}

            <GuideHeader titleId={titleId} />

            {/* Information about FCoin */}

            {showAbout && (
                <GuideAbout
                    defaultExpanded={defaultAboutExpanded}
                />
            )}

            {/* Earn and spend navigation */}

            <GuideTabs
                activeTab={activeTab}
                earnPanelId={earnPanelId}
                spendPanelId={spendPanelId}
                onChange={handleTabChange}
            />

            {/* Earning methods */}

            <div
                id={earnPanelId}
                hidden={!isEarnActive}
                aria-label="FCoin topish"
            >
                {visitedTabs[FCOIN_GUIDE_TAB.EARN] && (
                    <FCoinEarnList
                        initialVisibleCount={
                            initialVisibleCount
                        }
                        defaultDynamicExpanded={false}
                        showNotice
                    />
                )}
            </div>

            {/* Spending methods */}

            <div
                id={spendPanelId}
                hidden={!isSpendActive}
                aria-label="FCoin sarflash"
            >
                {visitedTabs[FCOIN_GUIDE_TAB.SPEND] && (
                    <FCoinSpendList
                        defaultPlannedExpanded={false}
                        showNotice
                    />
                )}
            </div>

            {/* Feedback stays available in both tabs */}

            {showFeedback && (
                <FCoinFeedbackPanel
                    embedded
                    collapsible
                    defaultExpanded={
                        defaultFeedbackExpanded
                    }
                    className={`border-t ${DIVIDER_CLASS}`}
                />
            )}
        </section>
    );
}

export default memo(FCoinGuidePanel);
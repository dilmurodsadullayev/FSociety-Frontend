// src/components/fcoin/wallet/FCoinWalletOverview.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    Bug,
    GraduationCap,
    Rocket,
    ShoppingBag,
    TrendingUp,
} from "lucide-react";

import FCoinImage from "../../../assests/coin/fcoin.png";

import FCoinBalanceCard from "./FCoinBalanceCard";

import {
    FCOIN_ROUTES,
    FCOIN_REWARDS,
    FCOIN_TONES,
} from "../fcoinConfig";

// =========================================================
// FSOCIETY — FCOIN WALLET OVERVIEW
//
// Mobile:
// One column.
//
// Tablet:
// Two columns.
// Quick actions span both columns.
//
// Desktop:
// Three columns.
// All wallet cards remain on the same row.
// =========================================================


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    relative isolate
    flex h-full w-full min-w-0 flex-col

    overflow-hidden rounded-xl border

    border-slate-200/90
    bg-white/95 shadow-sm

    dark:border-white/[0.08]
    dark:bg-[#141c28]/95
`;

const DIVIDER_CLASS = `
    border-slate-200/80
    dark:border-white/[0.07]
`;

const MUTED_CLASS = `
    text-slate-500
    dark:text-slate-400
`;

const FOCUS_CLASS = `
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-inset
    focus-visible:ring-amber-500
`;

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ", {
    maximumFractionDigits: 0,
});


// =========================================================
// REWARD METRICS
// =========================================================

const REWARD_METRICS = Object.freeze([
    {
        id: "project_upload",

        icon: Rocket,

        title: "Loyiha yuklash",

        description: "Standart mukofot",

        amount: FCOIN_REWARDS.PROJECT_UPLOAD,

        tone: "emerald",

        to: FCOIN_ROUTES.PROJECTS,
    },

    {
        id: "feedback_bug",

        icon: Bug,

        title: "Bug report",

        description: "Admin tasdiqlaganda",

        amount: FCOIN_REWARDS.FEEDBACK.BUG,

        tone: "rose",

        to: FCOIN_ROUTES.FEEDBACK,
    },
]);


// =========================================================
// QUICK ACCESS ACTIONS
// =========================================================

const QUICK_ACTIONS = Object.freeze([
    {
        id: "assignments",

        icon: GraduationCap,

        title: "Code Lab",

        description: "Topshiriqlar va mukofotlar",

        tone: "purple",

        to: FCOIN_ROUTES.ASSIGNMENTS,
    },

    {
        id: "frame_shop",

        icon: ShoppingBag,

        title: "Profil ramkalari",

        description: "FCoin evaziga xarid",

        tone: "amber",

        to: FCOIN_ROUTES.FRAME_SHOP,
    },
]);


// =========================================================
// COMPACT PANEL HEADER
// =========================================================

const OverviewPanelHeader = memo(
    function OverviewPanelHeader({
        Icon,
        title,
        tone = "amber",
    }) {
        return (
            <header
                className={`
                    flex min-w-0 shrink-0
                    items-center gap-2

                    border-b px-3 py-2.5

                    ${DIVIDER_CLASS}
                `}
            >
                <span
                    className={`
                        flex h-7 w-7 shrink-0
                        items-center justify-center

                        rounded-md border

                        ${FCOIN_TONES[tone] ||
                            FCOIN_TONES.neutral}
                    `}
                >
                    <Icon
                        size={15}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </span>

                <h2
                    className="
                        min-w-0 break-words

                        text-xs font-bold
                        text-slate-800

                        dark:text-slate-100

                        sm:text-sm
                    "
                >
                    {title}
                </h2>
            </header>
        );
    }
);


// =========================================================
// REWARD COIN AMOUNT
// =========================================================

const RewardCoinAmount = memo(
    function RewardCoinAmount({
        amount,
    }) {
        return (
            <span
                aria-label={`${amount} FCoin mukofot`}

                className="
                    inline-flex shrink-0
                    items-center gap-1

                    whitespace-nowrap

                    text-sm font-black
                    tabular-nums leading-tight

                    text-amber-700

                    dark:text-amber-300

                    sm:text-base
                "
            >
                <img
                    src={FCoinImage}

                    alt=""
                    aria-hidden="true"

                    decoding="async"
                    draggable={false}

                    className="
                        h-4 w-4 shrink-0

                        select-none object-contain
                    "
                />

                +{NUMBER_FORMATTER.format(amount)}
            </span>
        );
    }
);


// =========================================================
// COMPACT REWARD ROW
// =========================================================

const WalletRewardRow = memo(
    function WalletRewardRow({
        item,
    }) {
        const Icon = item.icon;

        return (
            <Link
                to={item.to}

                className={`
                    group flex w-full min-w-0

                    flex-1 items-center gap-2.5

                    px-3 py-2.5

                    hover:bg-slate-50

                    dark:hover:bg-white/[0.035]

                    ${FOCUS_CLASS}

                    transition-colors
                    motion-reduce:transition-none
                `}
            >
                {/* REWARD ICON */}

                <div
                    className={`
                        flex h-9 w-9 shrink-0
                        items-center justify-center

                        rounded-lg border

                        ${FCOIN_TONES[item.tone] ||
                            FCOIN_TONES.neutral}
                    `}
                >
                    <Icon
                        size={17}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>


                {/* REWARD INFORMATION */}

                <div className="min-w-0 flex-1">

                    <div className="flex min-w-0 items-center gap-1">

                        <span
                            className="
                                min-w-0 break-words

                                text-xs font-semibold

                                text-slate-800
                                dark:text-slate-100

                                group-hover:text-amber-700
                                dark:group-hover:text-amber-300

                                transition-colors
                                motion-reduce:transition-none
                            "
                        >
                            {item.title}
                        </span>

                        <ArrowUpRight
                            size={11}

                            aria-hidden="true"

                            className="
                                shrink-0 text-slate-400

                                group-hover:text-amber-600
                                dark:group-hover:text-amber-400
                            "
                        />

                    </div>

                    <p
                        className={`
                            mt-0.5 break-words

                            text-[10px]
                            leading-relaxed

                            ${MUTED_CLASS}
                        `}
                    >
                        {item.description}
                    </p>

                </div>


                {/* REWARD AMOUNT */}

                <RewardCoinAmount
                    amount={item.amount}
                />

            </Link>
        );
    }
);


// =========================================================
// WALLET REWARD PANEL
// =========================================================

const WalletRewardsPanel = memo(
    function WalletRewardsPanel() {
        return (
            <section
                aria-label="FCoin mukofotlari"

                className={PANEL_CLASS}
            >
                <OverviewPanelHeader
                    Icon={TrendingUp}

                    title="Mukofotlar"

                    tone="emerald"
                />

                <div
                    className="
                        flex min-w-0 flex-1 flex-col

                        divide-y divide-slate-200/80

                        dark:divide-white/[0.07]
                    "
                >
                    {REWARD_METRICS.map((item) => (
                        <WalletRewardRow
                            key={item.id}

                            item={item}
                        />
                    ))}
                </div>
            </section>
        );
    }
);


// =========================================================
// QUICK ACCESS ROW
// =========================================================

const WalletQuickAction = memo(
    function WalletQuickAction({
        item,
    }) {
        const Icon = item.icon;

        return (
            <Link
                to={item.to}

                className={`
                    group flex min-w-0
                    items-center gap-2.5

                    rounded-lg border

                    border-slate-200/80
                    bg-slate-50/70

                    p-2

                    hover:border-amber-300
                    hover:bg-amber-50/60

                    dark:border-white/[0.07]
                    dark:bg-[#0e1520]

                    dark:hover:border-amber-400/20
                    dark:hover:bg-amber-400/[0.05]

                    ${FOCUS_CLASS}

                    transition-colors
                    motion-reduce:transition-none
                `}
            >
                {/* ACTION ICON */}

                <div
                    className={`
                        flex h-8 w-8 shrink-0
                        items-center justify-center

                        rounded-lg border

                        ${FCOIN_TONES[item.tone] ||
                            FCOIN_TONES.neutral}
                    `}
                >
                    <Icon
                        size={16}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>


                {/* ACTION INFORMATION */}

                <div className="min-w-0 flex-1">

                    <p
                        className="
                            min-w-0 break-words

                            text-xs font-semibold
                            text-slate-800

                            dark:text-slate-100

                            group-hover:text-amber-700
                            dark:group-hover:text-amber-300

                            transition-colors
                            motion-reduce:transition-none
                        "
                    >
                        {item.title}
                    </p>

                    <p
                        className={`
                            mt-0.5 break-words

                            text-[10px]
                            leading-snug

                            ${MUTED_CLASS}
                        `}
                    >
                        {item.description}
                    </p>

                </div>


                {/* ACTION INDICATOR */}

                <ArrowUpRight
                    size={14}

                    strokeWidth={1.8}

                    aria-hidden="true"

                    className="
                        shrink-0 text-slate-400

                        group-hover:text-amber-600
                        dark:group-hover:text-amber-400

                        transition-colors
                        motion-reduce:transition-none
                    "
                />

            </Link>
        );
    }
);


// =========================================================
// QUICK ACTIONS PANEL
// =========================================================

const WalletQuickActionsPanel = memo(
    function WalletQuickActionsPanel() {
        return (
            <section
                aria-label="FCoin imkoniyatlari"

                className={PANEL_CLASS}
            >
                <OverviewPanelHeader
                    Icon={ShoppingBag}

                    title="Imkoniyatlar"

                    tone="amber"
                />

                {/* =========================================
                    RESPONSIVE QUICK ACTIONS

                    Mobile:
                        One column.

                    Tablet:
                        Two columns.

                    Desktop:
                        One column because the entire panel
                        occupies the third wallet column.
                ========================================= */}

                <div
                    className="
                        grid min-w-0 flex-1

                        grid-cols-1

                        gap-1.5 p-2

                        sm:grid-cols-2

                        lg:grid-cols-1
                    "
                >
                    {QUICK_ACTIONS.map((item) => (
                        <WalletQuickAction
                            key={item.id}

                            item={item}
                        />
                    ))}
                </div>
            </section>
        );
    }
);


// =========================================================
// MAIN RESPONSIVE WALLET OVERVIEW
//
// IMPORTANT:
//
// Tailwind arbitrary grid classes must remain on a
// single line.
//
// Splitting the class across multiple lines prevents
// Tailwind from generating the grid-template-columns rule.
// =========================================================

function FCoinWalletOverview({
    balance = null,

    username = "",

    loading = false,

    stale = false,

    className = "",
}) {
    return (
        <section
            aria-label="FCoin hamyon va mukofotlar"

            className={`
                grid w-full min-w-0

                grid-cols-1 items-stretch

                gap-3

                md:grid-cols-2

                lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]

                ${className}
            `}
        >
            {/* =============================================
                PERSONAL WALLET
            ============================================= */}

            <div
                className="
                    grid w-full min-w-0
                    items-stretch
                "
            >
                <FCoinBalanceCard
                    balance={balance}

                    username={username}

                    loading={loading}

                    stale={stale}
                />
            </div>


            {/* =============================================
                REWARD OVERVIEW
            ============================================= */}

            <WalletRewardsPanel />


            {/* =============================================
                AVAILABLE ACTIONS

                Tablet:
                    Full row width.

                Desktop:
                    Third column only.
            ============================================= */}

            <div
                className="
                    grid w-full min-w-0

                    md:col-span-2

                    lg:col-span-1
                "
            >
                <WalletQuickActionsPanel />
            </div>

        </section>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(FCoinWalletOverview);
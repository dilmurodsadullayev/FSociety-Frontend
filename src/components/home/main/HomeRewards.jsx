// src/components/home/main/HomeRewards.jsx

import React, { memo } from "react";

import {
    CheckCircle2,
    Clock3,
    Coins,
    Gift,
    Handshake,
    ShieldCheck,
} from "lucide-react";

// =========================================================
// FCOIN ASSET
// =========================================================

import FCoinIcon from "../../../assests/coin/fcoin.png";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./homeStyles";

// =========================================================
// FSOCIETY — HOME REWARDS
// =========================================================
//
// Features:
//
// - Compact section layout
// - Original section title
// - Original gradient text
// - Original reward descriptions
// - Original FCoin image
// - Shared Home background
// - Hero-aligned horizontal spacing
// - Responsive automatic grid
// - Compact reward cards
// - Compact trust indicators
// - Dark / Light mode
// - Reduced motion support
// - Accessibility support
//
// Removed:
//
// - Reward loop badge
// - Independent section background
// - Decorative ambient glow
// - Decorative card glow
// - Excessive padding
// - Excessive margins
// - Unnecessary hover movement
//
// =========================================================

// =========================================================
// GRID CONFIGURATION
// =========================================================
//
// Automatically adapt to available container width.
//
// Desktop:
// - Up to three columns
//
// Tablet:
// - Two or three columns
//
// Mobile:
// - Single column when necessary
//
// =========================================================

const REWARD_GRID_STYLE = {
    gridTemplateColumns:
        "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
};

const TRUST_GRID_STYLE = {
    gridTemplateColumns:
        "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
};

// =========================================================
// REWARD CONFIGURATION
// =========================================================

const REWARD_STEPS = [
    {
        number: "01",

        Icon: Handshake,

        title: "Yordam bering",

        description:
            "Savollarga javob yozing, yechim ulashing va " +
            "boshqa developerga muammoni yopishga yordam bering.",

        accentClass: `
            border-cyan-200

            bg-cyan-50

            text-cyan-700

            dark:border-cyan-400/20
            dark:bg-cyan-400/[0.08]
            dark:text-cyan-300
        `,
    },

    {
        number: "02",

        Icon: Coins,

        title: "FCoin yig‘ing",

        description:
            "Foydali javoblar, faoliyat va platformadagi " +
            "hissangiz orqali FCoin hamda reyting oling.",

        accentClass: `
            border-amber-200

            bg-amber-50

            text-amber-700

            dark:border-amber-400/20
            dark:bg-amber-400/[0.08]
            dark:text-amber-300
        `,

        showFCoinIcon: true,
    },

    {
        number: "03",

        Icon: Gift,

        title: "Profilni kuchaytiring",

        description:
            "Badge, reyting, portfolio va jamiyatdagi " +
            "faollik orqali developer profilingizni ajratib ko‘rsating.",

        accentClass: `
            border-fuchsia-200

            bg-fuchsia-50

            text-fuchsia-700

            dark:border-fuchsia-400/20
            dark:bg-fuchsia-400/[0.08]
            dark:text-fuchsia-300
        `,
    },
];

// =========================================================
// TRUST CONFIGURATION
// =========================================================

const TRUST_ITEMS = [
    {
        id: "contribution",

        Icon: CheckCircle2,

        label: "Real contribution",

        description: "Foydali ish qadrlanadi",

        iconClass: `
            text-emerald-600
            dark:text-emerald-300
        `,
    },

    {
        id: "reputation",

        Icon: ShieldCheck,

        label: "Reputation",

        description: "Profil kuchayib boradi",

        iconClass: `
            text-indigo-600
            dark:text-indigo-300
        `,
    },

    {
        id: "realtime",

        Icon: Clock3,

        label: "Real-time",

        description: "Yangilanishlar darhol",

        iconClass: `
            text-cyan-700
            dark:text-cyan-300
        `,
    },
];

// =========================================================
// SHARED REWARD CARD STYLES
// =========================================================
//
// Keep the same visual language as:
//
// - HomeProblemRadar
// - HomeHeroStat
// - SiteUpdates
//
// =========================================================

const REWARD_CARD_CLASS = `
    relative

    flex
    h-full
    min-w-0
    flex-col

    overflow-hidden

    rounded-2xl

    border

    ${homeStyles.surface}

    p-3.5
    sm:p-4

    transition-colors
    duration-200

    hover:border-indigo-300
    hover:bg-indigo-50/50

    dark:hover:border-indigo-400/25
    dark:hover:bg-white/[0.05]

    motion-reduce:transition-none
`;

// =========================================================
// REWARD STEP
// =========================================================
//
// Responsibilities:
//
// - Step number
// - Reward icon
// - FCoin image
// - Reward title
// - Reward description
//
// Compact presentation only.
//
// =========================================================

const RewardStep = memo(
    function RewardStep({
        number,

        Icon,

        title,

        description,

        accentClass = "",

        showFCoinIcon = false,
    }) {
        return (
            <article
                className={REWARD_CARD_CLASS}
            >
                {/* =====================================
                    ICON + STEP NUMBER
                ===================================== */}

                <div
                    className="
                        flex
                        min-w-0

                        items-center
                        justify-between

                        gap-3
                    "
                >
                    {/* =================================
                        REWARD ICON
                    ================================= */}

                    <div
                        className={`
                            grid

                            h-10
                            w-10

                            shrink-0

                            place-items-center

                            rounded-xl

                            border

                            ${accentClass}
                        `}
                    >
                        {showFCoinIcon ? (
                            <img
                                src={FCoinIcon}

                                alt="FCoin"

                                width={26}

                                height={26}

                                loading="lazy"

                                decoding="async"

                                className="
                                    h-[26px]
                                    w-[26px]

                                    object-contain

                                    drop-shadow-[0_0_8px_rgba(234,179,8,0.20)]
                                "
                            />

                        ) : Icon ? (
                            <Icon
                                size={19}

                                strokeWidth={1.9}

                                aria-hidden="true"
                            />

                        ) : null}
                    </div>

                    {/* =================================
                        STEP NUMBER
                    ================================= */}

                    <span
                        aria-hidden="true"

                        className="
                            shrink-0

                            font-mono

                            text-[10px]
                            font-black

                            tracking-[0.14em]

                            tabular-nums

                            text-slate-400

                            dark:text-slate-500
                        "
                    >
                        {number}
                    </span>
                </div>

                {/* =====================================
                    REWARD TITLE
                ===================================== */}

                <h3
                    className="
                        mt-3

                        min-w-0

                        break-words

                        text-sm
                        font-black

                        leading-5

                        tracking-tight

                        text-slate-900

                        sm:text-[15px]

                        dark:text-white
                    "
                >
                    {title}
                </h3>

                {/* =====================================
                    REWARD DESCRIPTION
                ===================================== */}

                <p
                    className={`
                        mt-1.5

                        min-w-0
                        flex-1

                        break-words

                        text-xs
                        leading-[1.65]

                        sm:text-[13px]

                        ${homeStyles.subtitle}
                    `}
                >
                    {description}
                </p>
            </article>
        );
    }
);

// =========================================================
// TRUST ITEM
// =========================================================
//
// Features:
//
// - Compact icon
// - Trust label
// - Trust description
// - Responsive text wrapping
//
// =========================================================

const TrustItem = memo(
    function TrustItem({
        Icon,

        label,

        description,

        iconClass = "",
    }) {
        return (
            <div
                className="
                    flex

                    min-w-0

                    items-center

                    gap-2.5

                    rounded-xl

                    px-2
                    py-2
                "
            >
                {/* =====================================
                    TRUST ICON
                ===================================== */}

                {Icon && (
                    <div
                        className="
                            grid

                            h-8
                            w-8

                            shrink-0

                            place-items-center

                            rounded-lg

                            border
                            border-slate-200

                            bg-white/80

                            dark:border-white/[0.08]
                            dark:bg-white/[0.04]
                        "
                    >
                        <Icon
                            size={15}

                            strokeWidth={2}

                            aria-hidden="true"

                            className={iconClass}
                        />
                    </div>
                )}

                {/* =====================================
                    TRUST INFORMATION
                ===================================== */}

                <div className="min-w-0 flex-1">

                    {/* =================================
                        TRUST LABEL
                    ================================= */}

                    <p
                        className={`
                            min-w-0

                            break-words

                            font-mono

                            text-[9px]
                            font-black

                            uppercase

                            leading-3.5
                            tracking-[0.08em]

                            ${homeStyles.eyebrow}
                        `}
                    >
                        {label}
                    </p>

                    {/* =================================
                        TRUST DESCRIPTION
                    ================================= */}

                    <p
                        className="
                            mt-0.5

                            min-w-0

                            break-words

                            text-[11px]
                            font-semibold

                            leading-4

                            text-slate-800

                            dark:text-slate-200
                        "
                    >
                        {description}
                    </p>
                </div>
            </div>
        );
    }
);

// =========================================================
// REWARDS SECTION HEADER
// =========================================================
//
// Preserve:
//
// - Original section title
// - Gradient title text
// - Original description
// - Centered alignment
//
// Remove:
//
// - FSOCIETY://REWARD_LOOP badge
// - Large top margins
// - Excessive heading spacing
//
// =========================================================

const RewardsHeader = memo(
    function RewardsHeader() {
        return (
            <header
                className="
                    mx-auto

                    w-full
                    min-w-0
                    max-w-3xl

                    text-center
                "
            >
                {/* =====================================
                    SECTION TITLE
                ===================================== */}

                <h2
                    id="home-rewards-title"

                    className={`
                        min-w-0

                        break-words

                        text-xl
                        font-black

                        leading-tight

                        tracking-[-0.035em]

                        sm:text-2xl
                        lg:text-[28px]

                        ${homeStyles.title}
                    `}
                >
                    Bilim ulashing.{" "}

                    <span
                        className="
                            bg-gradient-to-r

                            from-cyan-600
                            via-indigo-600
                            to-amber-600

                            bg-clip-text

                            text-transparent

                            dark:from-cyan-300
                            dark:via-indigo-300
                            dark:to-amber-300
                        "
                    >
                        Qiymat yarating.
                    </span>
                </h2>

                {/* =====================================
                    SECTION DESCRIPTION
                ===================================== */}

                <p
                    className={`
                        mx-auto
                        mt-1.5

                        min-w-0
                        max-w-3xl

                        text-xs
                        leading-5

                        sm:text-sm
                        sm:leading-6

                        ${homeStyles.subtitle}
                    `}
                >
                    F.Society’da foydali harakat shunchaki
                    “activity” emas — u reputation, FCoin
                    va profil kuchiga aylanadi.
                </p>
            </header>
        );
    }
);

// =========================================================
// HOME REWARDS SECTION
// =========================================================

function HomeRewards() {
    return (
        <section
            id="about"

            aria-labelledby="home-rewards-title"

            className={`
                relative

                w-full
                min-w-0

                overflow-hidden

                border-b

                bg-transparent
                dark:bg-transparent

                px-3.5
                py-4

                sm:px-6
                sm:py-5

                lg:px-7
                lg:py-6

                xl:px-8

                ${homeStyles.divider}
            `}
        >
            {/* =============================================
                SHARED HOME BACKGROUND

                No independent section background.

                No decorative glow.

                Inherit the shared Main.jsx card background.

                Horizontal padding matches:

                - HomeHero.jsx
                - SiteUpdates.jsx
            ============================================= */}

            <div
                className="
                    relative

                    w-full
                    min-w-0
                "
            >
                {/* =========================================
                    COMPACT SECTION HEADER
                ========================================= */}

                <RewardsHeader />

                {/* =========================================
                    REWARD STEPS

                    Compact cards.

                    Automatic responsive columns.

                    Original content preserved.
                ========================================= */}

                <div
                    className="
                        mt-3

                        grid

                        w-full
                        min-w-0

                        items-stretch

                        gap-2.5

                        sm:mt-4
                        sm:gap-3
                    "

                    style={REWARD_GRID_STYLE}
                >
                    {REWARD_STEPS.map(
                        (step) => (
                            <RewardStep
                                key={step.number}

                                {...step}
                            />
                        )
                    )}
                </div>

                {/* =========================================
                    TRUST INDICATORS

                    - Real contribution
                    - Reputation
                    - Real-time

                    Reduced padding and spacing.

                    Automatically adapts to the available
                    container width.
                ========================================= */}

                <div
                    className={`
                        mt-3

                        grid

                        w-full
                        min-w-0

                        items-center

                        gap-1

                        rounded-2xl

                        border

                        p-1.5

                        sm:p-2

                        ${homeStyles.surface}
                    `}

                    style={TRUST_GRID_STYLE}
                >
                    {TRUST_ITEMS.map(
                        (item) => (
                            <TrustItem
                                key={item.id}

                                Icon={item.Icon}

                                label={item.label}

                                description={
                                    item.description
                                }

                                iconClass={
                                    item.iconClass
                                }
                            />
                        )
                    )}
                </div>

                {/* =========================================
                    END OF SECTION

                    No decorative footer.
                    No additional empty space.
                ========================================= */}

            </div>
        </section>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(HomeRewards);
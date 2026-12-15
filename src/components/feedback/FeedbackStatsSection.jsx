
// src/components/feedback/FeedbackStatsSection.jsx

import React, { memo } from "react";

import {
    Bug,
    CheckCircle2,
    Clock3,
    Coins,
    Gift,
    MessageSquareText,
    Wrench,
    XCircle,
    BarChart3,
    HeartHandshake,
    Sparkles,
} from "lucide-react";


// =========================================================
// SHARED SIDEBAR SURFACE
// =========================================================

const SIDEBAR_SURFACE_CLASS = `
    relative isolate

    w-full min-w-0

    overflow-hidden

    rounded-2xl

    border border-slate-200/90

    bg-white/95

    p-3.5

    shadow-[0_4px_20px_rgba(15,23,42,0.04)]

    backdrop-blur-xl

    dark:border-white/[0.09]

    dark:bg-[#0e1625]/95

    dark:shadow-[0_6px_24px_rgba(0,0,0,0.14)]
`;


// =========================================================
// STAT DEFINITIONS
//
// Existing backend keys are preserved.
// =========================================================

const STAT_DEFINITIONS = Object.freeze([
    {
        key: "total",

        title: "Jami feedbacklar",

        Icon: MessageSquareText,

        description:
            "Yuborgan feedbacklaringiz",

        color: `
            text-cyan-600
            dark:text-cyan-400
        `,

        background: `
            bg-cyan-50
            dark:bg-cyan-400/[0.08]
        `,
    },

    {
        key: "pending",

        title: "Kutilmoqda",

        Icon: Clock3,

        description:
            "Admin ko‘rib chiqishini kutmoqda",

        color: `
            text-amber-600
            dark:text-amber-400
        `,

        background: `
            bg-amber-50
            dark:bg-amber-400/[0.08]
        `,
    },

    {
        key: "in_progress",

        title: "Ishlanmoqda",

        Icon: Wrench,

        description:
            "Admin ishlashga olgan feedbacklar",

        color: `
            text-indigo-600
            dark:text-indigo-400
        `,

        background: `
            bg-indigo-50
            dark:bg-indigo-400/[0.08]
        `,
    },

    {
        key: "approved",

        title: "Tasdiqlangan",

        Icon: CheckCircle2,

        description:
            "Tasdiqlangan feedbacklar",

        color: `
            text-emerald-600
            dark:text-emerald-400
        `,

        background: `
            bg-emerald-50
            dark:bg-emerald-400/[0.08]
        `,
    },

    {
        key: "rejected",

        title: "Rad etilgan",

        Icon: XCircle,

        description:
            "Rad etilgan feedbacklar",

        color: `
            text-rose-600
            dark:text-rose-400
        `,

        background: `
            bg-rose-50
            dark:bg-rose-400/[0.08]
        `,
    },

    {
        key: "approved_bugs",

        title: "Tasdiqlangan buglar",

        Icon: Bug,

        description:
            "Tasdiqlangan bug reportlar",

        color: `
            text-orange-600
            dark:text-orange-400
        `,

        background: `
            bg-orange-50
            dark:bg-orange-400/[0.08]
        `,
    },
]);


// =========================================================
// NUMBER HELPERS
// =========================================================

const normalizeStatValue = (value) => {

    if (
        value === null ||
        value === undefined ||
        (
            typeof value !== "number" &&
            typeof value !== "string"
        ) ||
        (
            typeof value === "string" &&
            !value.trim()
        )
    ) {
        return null;
    }

    const number = Number(value);

    if (
        !Number.isFinite(number) ||
        number < 0
    ) {
        return null;
    }

    return number;
};


const formatStatValue = (value) => {

    const number =
        normalizeStatValue(value);

    if (number === null) {
        return "—";
    }

    return number.toLocaleString("uz-UZ");
};


// =========================================================
// STAT VALUE SKELETON
// =========================================================

const StatValueSkeleton = memo(({
    large = false,
}) => (
    <span
        aria-hidden="true"

        className={`
            inline-block shrink-0

            animate-pulse

            rounded-md

            motion-reduce:animate-none

            ${
                large

                    ? `
                        h-8 w-24

                        bg-amber-200/80

                        dark:bg-amber-400/[0.12]
                    `

                    : `
                        h-4 w-7

                        bg-slate-200

                        dark:bg-white/[0.09]
                    `
            }
        `}
    />
));

StatValueSkeleton.displayName =
    "StatValueSkeleton";


// =========================================================
// COMPACT STAT ROW
// =========================================================

const FeedbackStatRow = memo(({
    definition,

    value,

    isLoading = false,
}) => {

    const {
        title,

        Icon,

        description,

        color,

        background,
    } = definition;


    return (
        <div
            title={description}

            className="
                flex w-full min-w-0

                items-center gap-2

                rounded-lg

                px-1 py-1

                transition-colors duration-150

                hover:bg-slate-50

                dark:hover:bg-white/[0.025]

                motion-reduce:transition-none
            "
        >

            {/* STAT ICON */}

            <span
                className={`
                    flex h-8 w-8 shrink-0

                    items-center justify-center

                    rounded-lg

                    ${background}

                    ${color}
                `}
            >
                <Icon
                    size={16}

                    strokeWidth={1.9}

                    aria-hidden="true"
                />
            </span>


            {/* STAT TITLE */}

            <span
                className="
                    min-w-0 flex-1

                    text-xs font-medium

                    leading-relaxed

                    text-slate-600

                    dark:text-slate-300
                "
            >
                {title}
            </span>


            {/* STAT VALUE */}

            {isLoading ? (

                <StatValueSkeleton />

            ) : (

                <strong
                    className="
                        max-w-[45%]

                        break-all

                        text-sm font-black

                        tabular-nums

                        text-slate-900

                        dark:text-white
                    "
                >
                    {formatStatValue(value)}
                </strong>

            )}

        </div>
    );
});

FeedbackStatRow.displayName =
    "FeedbackStatRow";


// =========================================================
// EARNED FCOIN PANEL
// =========================================================

const EarnedFCoinPanel = memo(({
    value,

    isLoading = false,
}) => (
    <div
        className="
            relative isolate

            mt-3

            w-full min-w-0

            overflow-hidden

            rounded-xl

            border border-amber-200

            bg-gradient-to-br

            from-amber-50
            to-orange-50/70

            p-3

            dark:border-amber-400/20

            dark:from-amber-400/[0.08]
            dark:to-orange-400/[0.035]
        "
    >

        {/* BACKGROUND GLOW */}

        <div
            aria-hidden="true"

            className="
                pointer-events-none

                absolute -right-10 -top-12

                h-32 w-32 rounded-full

                bg-amber-400/[0.12]

                blur-[40px]
            "
        />


        <div className="relative min-w-0">

            {/* LABEL */}

            <div
                className="
                    flex min-w-0

                    items-center justify-between

                    gap-2
                "
            >

                <span
                    className="
                        font-mono text-[10px]

                        font-bold uppercase

                        tracking-wider

                        text-amber-700

                        dark:text-amber-300
                    "
                >
                    Topilgan mukofot
                </span>


                <div
                    className="
                        flex h-8 w-8 shrink-0

                        items-center justify-center

                        rounded-lg

                        border border-amber-200

                        bg-amber-100/80

                        text-amber-600

                        dark:border-amber-400/15

                        dark:bg-amber-400/[0.09]

                        dark:text-amber-300
                    "
                >
                    <Coins
                        size={17}

                        strokeWidth={1.8}

                        aria-hidden="true"
                    />
                </div>

            </div>


            {/* REWARD AMOUNT */}

            <div
                className="
                    mt-1.5

                    flex min-w-0 flex-wrap

                    items-baseline gap-1.5
                "
            >

                {isLoading ? (

                    <StatValueSkeleton large />

                ) : (

                    <strong
                        className="
                            min-w-0

                            break-all

                            text-3xl font-black

                            leading-none

                            tracking-tight

                            tabular-nums

                            text-amber-700

                            dark:text-amber-300
                        "
                    >
                        {formatStatValue(value)}
                    </strong>

                )}


                <span
                    className="
                        text-xs font-bold

                        text-amber-700

                        dark:text-amber-400
                    "
                >
                    FCoin
                </span>

            </div>


            <p
                className="
                    mt-2

                    text-[11px]

                    font-medium

                    text-amber-700/80

                    dark:text-amber-200/60
                "
            >
                Feedback orqali topilgan
            </p>


            {/* DECORATIVE LINE */}

            <div
                aria-hidden="true"

                className="
                    mt-3 h-[2px]

                    rounded-full

                    bg-gradient-to-r

                    from-amber-500

                    via-orange-400/70

                    to-transparent
                "
            />

        </div>

    </div>
));

EarnedFCoinPanel.displayName =
    "EarnedFCoinPanel";


// =========================================================
// FEEDBACK REWARD REMINDER
// =========================================================

const FeedbackRewardReminder = memo(() => (
    <section
        aria-labelledby="feedback-reward-title"

        className={`
            ${SIDEBAR_SURFACE_CLASS}

            border-amber-200/80

            dark:border-amber-400/15
        `}
    >

        {/* DECORATIVE GLOW */}

        <div
            aria-hidden="true"

            className="
                pointer-events-none

                absolute -right-16 -top-16

                h-40 w-40 rounded-full

                bg-amber-400/[0.08]

                blur-[55px]

                dark:bg-amber-400/[0.10]
            "
        />


        <div className="relative min-w-0">

            {/* REWARD HEADER */}

            <div
                className="
                    flex min-w-0

                    items-center gap-2.5
                "
            >

                <div
                    className="
                        flex h-10 w-10 shrink-0

                        items-center justify-center

                        rounded-xl

                        border border-amber-200

                        bg-amber-50

                        text-amber-600

                        dark:border-amber-400/20

                        dark:bg-amber-400/[0.09]

                        dark:text-amber-300
                    "
                >
                    <Gift
                        size={20}

                        strokeWidth={1.8}

                        aria-hidden="true"
                    />
                </div>


                <div className="min-w-0">

                    <p
                        className="
                            font-mono text-[9px]

                            font-bold uppercase

                            tracking-wider

                            text-amber-600

                            dark:text-amber-400
                        "
                    >
                        Feedback rewards
                    </p>


                    <h3
                        id="feedback-reward-title"

                        className="
                            mt-0.5

                            text-sm font-black

                            leading-snug

                            text-slate-900

                            dark:text-white
                        "
                    >
                        Fikringiz mukofotga aylansin!
                    </h3>

                </div>

            </div>


            {/* REWARD DESCRIPTION */}

            <p
                className="
                    mt-3

                    text-xs font-medium

                    leading-relaxed

                    text-slate-600

                    dark:text-slate-400
                "
            >
                Foydali takliflaringiz va aniqlagan
                xatolaringiz uchun{" "}

                <strong
                    className="
                        font-bold

                        text-amber-700

                        dark:text-amber-300
                    "
                >
                    FCoin mukofoti
                </strong>

                {" "}olishingiz mumkin.
            </p>


            {/* REWARD CONDITIONS */}

            <div
                className="
                    mt-3 flex items-start gap-1.5

                    rounded-lg

                    border border-amber-200/60

                    bg-amber-50/70

                    p-2

                    dark:border-amber-400/10

                    dark:bg-amber-400/[0.045]
                "
            >

                <Sparkles
                    size={13}

                    aria-hidden="true"

                    className="
                        mt-0.5 shrink-0

                        text-amber-600

                        dark:text-amber-400
                    "
                />

                <p
                    className="
                        text-[10px]

                        font-medium

                        leading-relaxed

                        text-amber-800

                        dark:text-amber-200/80
                    "
                >
                    Mukofot feedback ko‘rib chiqilgandan
                    so‘ng, amaldagi mukofotlash qoidalariga
                    muvofiq berilishi mumkin.
                </p>

            </div>


            {/* REWARD SLOGAN */}

            <p
                className="
                    mt-3

                    border-t border-slate-200

                    pt-2.5

                    font-mono text-[9px]

                    font-bold uppercase

                    leading-relaxed

                    tracking-wider

                    text-amber-600

                    dark:border-white/[0.06]

                    dark:text-amber-400
                "
            >
                Share feedback. Earn rewards.
            </p>

        </div>

    </section>
));

FeedbackRewardReminder.displayName =
    "FeedbackRewardReminder";


// =========================================================
// THANK YOU PANEL
// =========================================================

const FeedbackThankYou = memo(() => (
    <section
        aria-labelledby="feedback-thanks-title"

        className={SIDEBAR_SURFACE_CLASS}
    >

        {/* AMBIENT GLOW */}

        <div
            aria-hidden="true"

            className="
                pointer-events-none

                absolute -bottom-16 -right-16

                h-40 w-40 rounded-full

                bg-indigo-500/[0.07]

                blur-[55px]

                dark:bg-indigo-400/[0.10]
            "
        />


        <div className="relative min-w-0">

            {/* THANK YOU HEADER */}

            <div
                className="
                    flex min-w-0

                    items-center gap-2.5
                "
            >

                <div
                    className="
                        flex h-10 w-10 shrink-0

                        items-center justify-center

                        rounded-xl

                        border border-indigo-200

                        bg-indigo-50

                        text-indigo-600

                        dark:border-indigo-400/20

                        dark:bg-indigo-400/[0.09]

                        dark:text-indigo-300
                    "
                >
                    <HeartHandshake
                        size={20}

                        strokeWidth={1.8}

                        aria-hidden="true"
                    />
                </div>


                <div className="min-w-0">

                    <p
                        className="
                            font-mono text-[9px]

                            font-bold uppercase

                            tracking-wider

                            text-indigo-600

                            dark:text-indigo-400
                        "
                    >
                        Community matters
                    </p>


                    <h3
                        id="feedback-thanks-title"

                        className="
                            mt-0.5

                            text-sm font-black

                            text-slate-900

                            dark:text-white
                        "
                    >
                        Oldindan rahmat!
                    </h3>

                </div>

            </div>


            {/* GRATITUDE TEXT */}

            <p
                className="
                    mt-3

                    text-xs font-medium

                    leading-relaxed

                    text-slate-600

                    dark:text-slate-400
                "
            >
                Sizning har bir fikringiz biz uchun muhim.
                FSociety rivojiga qo‘shayotgan hissangiz
                va bildirayotgan fikrlaringiz uchun
                oldindan tashakkur!
            </p>


            {/* SIGNATURE */}

            <div
                className="
                    mt-3

                    flex min-w-0

                    items-center gap-2
                "
            >

                <span
                    aria-hidden="true"

                    className="
                        h-px w-4 shrink-0

                        bg-indigo-400/60
                    "
                />


                <span
                    className="
                        font-mono text-[10px]

                        font-bold

                        text-indigo-600

                        dark:text-cyan-300
                    "
                >
                    FSociety Team
                </span>

            </div>


            {/* BRAND SLOGAN */}

            <p
                className="
                    mt-2

                    font-mono text-[8px]

                    font-bold uppercase

                    tracking-[0.10em]

                    text-slate-400

                    dark:text-slate-500
                "
            >
                Fix · Share · Build Together
            </p>

        </div>

    </section>
));

FeedbackThankYou.displayName =
    "FeedbackThankYou";


// =========================================================
// FSOCIETY — FEEDBACK SIDEBAR
//
// Includes:
// - Six compact statistical rows
// - Earned FCoin panel
// - Statistics skeleton loading
// - Reward reminder
// - Thank you panel
//
// Existing props:
// - stats
// - isLoading
//
// Existing backend keys preserved.
// No direct API requests.
// No Redux.
// =========================================================

const FeedbackStatsSection = ({
    stats = null,

    isLoading = false,
}) => {

    // =====================================================
    // SAFE VALUES
    // =====================================================

    const loading =
        Boolean(isLoading);

    const safeStats =
        stats &&
        typeof stats === "object" &&
        !Array.isArray(stats)

            ? stats

            : {};


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                flex w-full min-w-0

                flex-col gap-3
            "
        >

            {/* ============================================ */}
            {/* PERSONAL STATISTICS                          */}
            {/* ============================================ */}

            <section
                aria-labelledby="feedback-stats-title"

                aria-busy={loading}

                className={SIDEBAR_SURFACE_CLASS}
            >

                {/* STATISTICS HEADER */}

                <div
                    className="
                        mb-2.5

                        flex min-w-0

                        items-center gap-2.5

                        border-b border-slate-200

                        pb-3

                        dark:border-white/[0.07]
                    "
                >

                    <div
                        className="
                            flex h-9 w-9 shrink-0

                            items-center justify-center

                            rounded-xl

                            border border-indigo-200

                            bg-indigo-50

                            text-indigo-600

                            dark:border-indigo-400/15

                            dark:bg-indigo-400/[0.08]

                            dark:text-indigo-300
                        "
                    >
                        <BarChart3
                            size={18}

                            strokeWidth={1.9}

                            aria-hidden="true"
                        />
                    </div>


                    <div className="min-w-0">

                        <p
                            className="
                                font-mono text-[9px]

                                font-bold uppercase

                                tracking-wider

                                text-cyan-700

                                dark:text-cyan-400
                            "
                        >
                            Feedback Analytics
                        </p>


                        <h2
                            id="feedback-stats-title"

                            className="
                                mt-0.5

                                font-display text-sm

                                font-black

                                text-slate-900

                                dark:text-white
                            "
                        >
                            Mening statistikam
                        </h2>

                    </div>

                </div>


                {/* ACCESSIBLE LOADING STATUS */}

                {loading && (
                    <span
                        role="status"

                        className="sr-only"
                    >
                        Feedback statistikasi
                        yuklanmoqda...
                    </span>
                )}


                {/* STATISTIC ROWS */}

                <div
                    className="
                        flex w-full min-w-0

                        flex-col gap-0.5
                    "
                >

                    {STAT_DEFINITIONS.map(
                        (definition) => (

                            <FeedbackStatRow

                                key={definition.key}

                                definition={definition}

                                value={
                                    safeStats[definition.key]
                                }

                                isLoading={loading}
                            />

                        )
                    )}

                </div>


                {/* TOTAL EARNED FCOIN */}

                <EarnedFCoinPanel

                    value={
                        safeStats.earned_fcoin
                    }

                    isLoading={loading}
                />

            </section>


            {/* ============================================ */}
            {/* REWARD REMINDER                              */}
            {/* ============================================ */}

            <FeedbackRewardReminder />


            {/* ============================================ */}
            {/* THANK YOU MESSAGE                            */}
            {/* ============================================ */}

            <FeedbackThankYou />

        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackStatsSection);

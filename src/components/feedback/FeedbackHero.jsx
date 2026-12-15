
// src/components/feedback/FeedbackHero.jsx

import React, { memo } from "react";

import {
    Loader2,
    Plus,
    RefreshCcw,
    MessageSquareText,
    Sparkles,
} from "lucide-react";


// =========================================================
// SHARED ACTION STYLE
// =========================================================

const ACTION_CLASS = `
    inline-flex min-h-11 min-w-0

    items-center justify-center gap-2

    rounded-xl border

    px-3 py-2

    font-display text-xs font-bold

    transition-colors duration-200

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-indigo-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    motion-reduce:transition-none
`;


// =========================================================
// CYBER BACKGROUND
// =========================================================

const HeroBackground = memo(() => (
    <div
        aria-hidden="true"
        className="
            pointer-events-none
            absolute inset-0 overflow-hidden
        "
    >
        {/* GRID PATTERN */}

        <div
            className="
                absolute inset-y-0 right-0
                w-2/3

                opacity-40
                dark:opacity-60
            "

            style={{
                backgroundImage: `
                    linear-gradient(
                        to right,
                        rgba(129,140,248,0.12) 1px,
                        transparent 1px
                    ),
                    linear-gradient(
                        to bottom,
                        rgba(129,140,248,0.12) 1px,
                        transparent 1px
                    )
                `,

                backgroundSize: "22px 22px",

                maskImage:
                    "linear-gradient(to right, transparent, black)",

                WebkitMaskImage:
                    "linear-gradient(to right, transparent, black)",
            }}
        />


        {/* INDIGO GLOW */}

        <div
            className="
                absolute -right-16 -top-36

                h-72 w-72 rounded-full

                bg-indigo-500/[0.08]

                blur-[85px]

                dark:bg-indigo-500/[0.15]
            "
        />


        {/* CYAN GLOW */}

        <div
            className="
                absolute -bottom-32 left-1/3

                h-56 w-56 rounded-full

                bg-cyan-500/[0.07]

                blur-[75px]

                dark:bg-cyan-400/[0.10]
            "
        />


        {/* CIRCUIT DECORATIONS */}

        <svg
            viewBox="0 0 500 150"

            preserveAspectRatio="xMaxYMid slice"

            fill="none"

            className="
                absolute inset-y-0 right-0

                hidden h-full w-1/2

                text-indigo-500

                opacity-20

                lg:block

                dark:text-indigo-400
                dark:opacity-25
            "
        >
            <g
                stroke="currentColor"

                strokeWidth="1"

                strokeLinecap="round"

                strokeLinejoin="round"
            >
                <path d="M120 0 V20 H180 V45 H230" />

                <path d="M500 20 H450 V8 H390" />

                <path d="M500 125 H440 V140 H350" />

                <path d="M145 150 V122 H195 V95 H235" />

                <path d="M300 0 V17 H330 V30 H380" />

                <path d="M500 65 H480 V90 H440" />

                <circle cx="230" cy="45" r="3" />

                <circle cx="235" cy="95" r="3" />

                <circle cx="380" cy="30" r="3" />

                <circle cx="440" cy="90" r="3" />

                <circle cx="350" cy="140" r="3" />

                <circle cx="390" cy="8" r="3" />
            </g>
        </svg>


        {/* LEFT NEON ACCENT */}

        <div
            className="
                absolute inset-y-0 left-0

                w-[3px]

                bg-gradient-to-b

                from-violet-500
                via-indigo-500
                to-cyan-400
            "
        />

    </div>
));

HeroBackground.displayName = "HeroBackground";


// =========================================================
// FEEDBACK ICON
// =========================================================

const FeedbackIcon = memo(() => (
    <div
        aria-hidden="true"

        className="
            relative isolate

            flex h-12 w-12 shrink-0

            items-center justify-center

            rounded-xl

            border border-indigo-200

            bg-gradient-to-br

            from-indigo-50
            to-violet-100

            text-indigo-600

            sm:h-14 sm:w-14

            lg:h-16 lg:w-16

            dark:border-indigo-400/25

            dark:from-indigo-500/[0.15]
            dark:to-violet-500/[0.08]

            dark:text-indigo-300

            dark:shadow-[0_0_24px_rgba(99,102,241,0.12)]
        "
    >

        {/* INNER BORDER */}

        <div
            className="
                absolute inset-1.5

                rounded-lg

                border border-indigo-300/40

                dark:border-indigo-400/10
            "
        />


        {/* TOP DETAIL */}

        <span
            className="
                absolute left-1.5 top-1.5

                h-2 w-2

                rounded-tl-sm

                border-l border-t

                border-indigo-500/60

                dark:border-cyan-400/60
            "
        />


        {/* BOTTOM DETAIL */}

        <span
            className="
                absolute bottom-1.5 right-1.5

                h-2 w-2

                rounded-br-sm

                border-b border-r

                border-indigo-500/60

                dark:border-cyan-400/60
            "
        />

        <MessageSquareText
            size={28}

            strokeWidth={1.7}

            className="
                relative h-6 w-6

                sm:h-7 sm:w-7
            "
        />

    </div>
));

FeedbackIcon.displayName = "FeedbackIcon";


// =========================================================
// SYSTEM LABEL
// =========================================================

const FeedbackSystemLabel = memo(() => (
    <div
        className="
            mb-1 flex min-w-0

            items-center gap-1.5

            font-mono text-[9px]

            font-bold uppercase

            tracking-[0.12em]

            text-cyan-700

            sm:text-[10px]

            dark:text-cyan-300
        "
    >

        <span
            aria-hidden="true"

            className="
                relative flex h-1.5 w-1.5

                shrink-0
            "
        >
            <span
                className="
                    absolute inset-0

                    animate-ping

                    rounded-full

                    bg-emerald-500

                    opacity-30

                    motion-reduce:animate-none
                "
            />

            <span
                className="
                    relative h-1.5 w-1.5

                    rounded-full

                    bg-emerald-500

                    dark:bg-emerald-400
                "
            />
        </span>

        <span className="truncate">
            fsociety://feedback
        </span>

        <Sparkles
            size={12}

            strokeWidth={1.8}

            aria-hidden="true"

            className="
                hidden shrink-0 opacity-70

                sm:block
            "
        />

    </div>
));

FeedbackSystemLabel.displayName =
    "FeedbackSystemLabel";


// =========================================================
// REFRESH BUTTON
// =========================================================

const RefreshButton = memo(({
    refreshing = false,

    onRefresh,
}) => {

    const canRefresh =
        !refreshing &&
        typeof onRefresh === "function";

    return (
        <button
            type="button"

            onClick={() => {
                if (canRefresh) {
                    onRefresh();
                }
            }}

            disabled={!canRefresh}

            aria-busy={refreshing}

            aria-label={
                refreshing
                    ? "Feedbacklar yangilanmoqda"
                    : "Feedbacklarni yangilash"
            }

            title={
                refreshing
                    ? "Yangilanmoqda..."
                    : "Yangilash"
            }

            className={`
                ${ACTION_CLASS}

                group/refresh

                flex-1

                border-slate-200

                bg-white/90

                text-slate-600

                hover:border-indigo-300
                hover:bg-indigo-50
                hover:text-indigo-700

                sm:flex-none

                dark:border-white/[0.10]

                dark:bg-white/[0.05]

                dark:text-slate-300

                dark:hover:border-cyan-400/25
                dark:hover:bg-cyan-400/[0.08]
                dark:hover:text-cyan-300
            `}
        >

            {refreshing ? (

                <Loader2
                    size={16}

                    aria-hidden="true"

                    className="
                        shrink-0 animate-spin

                        motion-reduce:animate-none
                    "
                />

            ) : (

                <RefreshCcw
                    size={16}

                    strokeWidth={1.9}

                    aria-hidden="true"

                    className="
                        shrink-0

                        transition-transform duration-300

                        group-hover/refresh:rotate-45

                        motion-reduce:transform-none
                        motion-reduce:transition-none
                    "
                />

            )}

            <span>
                {
                    refreshing

                        ? "Yangilanmoqda..."

                        : "Yangilash"
                }
            </span>

        </button>
    );
});

RefreshButton.displayName = "RefreshButton";


// =========================================================
// CREATE FEEDBACK BUTTON
// =========================================================

const CreateFeedbackButton = memo(({
    onCreate,
}) => {

    const canCreate =
        typeof onCreate === "function";

    return (
        <button
            type="button"

            onClick={() => {
                if (canCreate) {
                    onCreate();
                }
            }}

            disabled={!canCreate}

            aria-haspopup="dialog"

            className={`
                ${ACTION_CLASS}

                group/create

                flex-1

                border-indigo-500/40

                bg-gradient-to-r

                from-indigo-600
                to-purple-600

                text-white

                shadow-sm shadow-indigo-500/20

                hover:from-indigo-500
                hover:to-purple-500

                sm:flex-none sm:px-4

                dark:border-indigo-400/30
            `}
        >

            <Plus
                size={17}

                strokeWidth={2}

                aria-hidden="true"

                className="
                    shrink-0

                    transition-transform duration-200

                    group-hover/create:rotate-90

                    motion-reduce:transform-none
                    motion-reduce:transition-none
                "
            />

            <span>
                Feedback yuborish
            </span>

        </button>
    );
});

CreateFeedbackButton.displayName =
    "CreateFeedbackButton";


// =========================================================
// FSOCIETY — FEEDBACK COMMAND CENTER
//
// Preserved:
// - Existing props
// - Feedback creation
// - Refresh
// - Refresh loading state
// - Light / Dark Mode
// - Global Winter Background
//
// No API requests.
// No Redux.
// =========================================================

const FeedbackHero = ({
    isRefreshing = false,

    onRefresh,

    onCreate,
}) => {

    const refreshing =
        Boolean(isRefreshing);


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-labelledby="feedback-page-title"

            className="
                relative isolate

                w-full min-w-0

                overflow-hidden

                rounded-2xl

                border border-slate-200/90

                bg-gradient-to-br

                from-white
                via-slate-50
                to-indigo-50/90

                px-3.5 py-3.5

                shadow-[0_8px_30px_rgba(15,23,42,0.045)]

                backdrop-blur-xl

                sm:px-5 sm:py-4

                lg:px-6

                dark:border-indigo-400/[0.16]

                dark:from-[#0e192d]
                dark:via-[#0d1626]
                dark:to-[#111326]

                dark:shadow-[0_10px_35px_rgba(0,0,0,0.18)]
            "
        >

            {/* BACKGROUND */}

            <HeroBackground />


            {/* MAIN CONTENT */}

            <div
                className="
                    relative z-10

                    flex min-w-0

                    flex-col gap-3

                    lg:flex-row
                    lg:items-center
                    lg:justify-between

                    lg:gap-5
                "
            >

                {/* ======================================== */}
                {/* LEFT — FEEDBACK IDENTITY                 */}
                {/* ======================================== */}

                <div
                    className="
                        flex min-w-0 flex-1

                        items-center gap-3

                        lg:gap-4
                    "
                >

                    <FeedbackIcon />


                    <div className="min-w-0 flex-1">

                        <FeedbackSystemLabel />


                        {/* TITLE */}

                        <h1
                            id="feedback-page-title"

                            className="
                                break-words

                                font-display

                                text-xl font-black

                                leading-tight tracking-tight

                                text-slate-950

                                sm:text-2xl

                                lg:text-3xl

                                dark:text-white
                            "
                        >
                            Birgalikda{" "}

                            <span
                                className="
                                    bg-gradient-to-r

                                    from-violet-700
                                    via-indigo-600
                                    to-cyan-700

                                    bg-clip-text
                                    text-transparent

                                    dark:from-violet-400
                                    dark:via-indigo-300
                                    dark:to-cyan-300
                                "
                            >
                                yaxshilaymiz.
                            </span>

                        </h1>


                        {/* DESCRIPTION */}

                        <p
                            className="
                                mt-1

                                text-xs font-medium

                                leading-relaxed

                                text-slate-600

                                lg:text-sm

                                dark:text-slate-400
                            "
                        >
                            Sizning fikringiz —
                            platformamizning kelajagi.
                        </p>

                    </div>

                </div>


                {/* ======================================== */}
                {/* RIGHT — ACTIONS                          */}
                {/* ======================================== */}

                <div
                    className="
                        flex w-full min-w-0

                        flex-wrap items-center

                        gap-2

                        sm:w-auto

                        lg:shrink-0
                        lg:justify-end
                    "
                >

                    <RefreshButton
                        refreshing={refreshing}

                        onRefresh={onRefresh}
                    />


                    <CreateFeedbackButton
                        onCreate={onCreate}
                    />

                </div>

            </div>

        </section>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackHero);

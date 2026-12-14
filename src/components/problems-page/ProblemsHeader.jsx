
// src/components/problems-page/ProblemsHeader.jsx

import React, { memo } from "react";

import {
    Bug,
    Layers,
    Terminal,
} from "lucide-react";


// =========================================================
// NORMALIZE PROBLEMS COUNT
// =========================================================

const normalizeCount = (value) => {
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

    return Number.isSafeInteger(number) &&
        number >= 0
        ? number
        : null;
};


// =========================================================
// CYBER CIRCUIT BACKGROUND
// =========================================================

const CircuitBackground = memo(() => (
    <div
        aria-hidden="true"
        className="
            pointer-events-none
            absolute inset-0
            overflow-hidden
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

        {/* PURPLE AMBIENT GLOW */}

        <div
            className="
                absolute -right-16 -top-40
                h-72 w-72 rounded-full

                bg-violet-500/[0.08]

                blur-[85px]

                dark:bg-violet-500/[0.15]
            "
        />

        {/* CYAN AMBIENT GLOW */}

        <div
            className="
                absolute -bottom-32 left-1/3
                h-56 w-56 rounded-full

                bg-cyan-500/[0.07]

                blur-[75px]

                dark:bg-cyan-500/[0.10]
            "
        />

        {/* ELECTRONIC CIRCUITS */}

        <svg
            viewBox="0 0 500 150"

            preserveAspectRatio="xMaxYMid slice"

            fill="none"

            className="
                absolute inset-y-0 right-0

                hidden h-full w-[55%]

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
                vectorEffect="non-scaling-stroke"
            >
                <path
                    d="
                        M160 0
                        V22 H220
                        V42 H260
                    "
                />

                <path
                    d="
                        M500 20
                        H455 V8 H390
                    "
                />

                <path
                    d="
                        M500 125
                        H440 V140 H350
                    "
                />

                <path
                    d="
                        M145 150
                        V122 H195
                        V95 H235
                    "
                />

                <path
                    d="
                        M300 0
                        V17 H330
                        V30 H380
                    "
                />

                <path
                    d="
                        M500 65
                        H480 V90 H440
                    "
                />

                <circle cx="260" cy="42" r="3" />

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

                dark:from-violet-400
                dark:via-indigo-400
                dark:to-cyan-400
            "
        />
    </div>
));

CircuitBackground.displayName = "CircuitBackground";


// =========================================================
// COMMAND CENTER ICON
// =========================================================

const CommandCenterIcon = memo(() => (
    <div
        aria-hidden="true"
        className="
            relative isolate

            flex h-12 w-12
            shrink-0 items-center justify-center

            rounded-xl

            border border-indigo-200

            bg-gradient-to-br
            from-indigo-50
            to-violet-100

            text-indigo-600

            shadow-sm

            sm:h-14 sm:w-14
            lg:h-16 lg:w-16

            dark:border-indigo-400/25

            dark:from-indigo-500/[0.15]
            dark:to-violet-500/[0.08]

            dark:text-indigo-300

            dark:shadow-[0_0_24px_rgba(99,102,241,0.12)]
        "
    >
        {/* INNER TECH BORDER */}

        <div
            className="
                absolute inset-1.5

                rounded-lg

                border border-indigo-300/40

                dark:border-indigo-400/10
            "
        />

        {/* TOP LEFT DETAIL */}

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

        {/* BOTTOM RIGHT DETAIL */}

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

        <Bug
            size={28}
            strokeWidth={1.7}

            className="
                relative

                h-6 w-6

                sm:h-7 sm:w-7

                dark:drop-shadow-[0_0_8px_rgba(129,140,248,0.3)]
            "
        />

    </div>
));

CommandCenterIcon.displayName = "CommandCenterIcon";


// =========================================================
// SYSTEM LABEL
// =========================================================

const SystemLabel = memo(() => (
    <div
        className="
            mb-1 flex min-w-0
            items-center gap-2

            font-mono text-[9px]
            font-bold uppercase

            tracking-[0.12em]

            text-cyan-700

            sm:text-[10px]
            sm:tracking-[0.16em]

            dark:text-cyan-300
        "
    >
        {/* DECORATIVE SYSTEM INDICATOR */}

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

                    rounded-full

                    bg-emerald-500

                    opacity-30

                    animate-ping

                    dark:bg-emerald-400

                    motion-reduce:animate-none
                "
            />

            <span
                className="
                    relative h-1.5 w-1.5

                    rounded-full

                    bg-emerald-500

                    dark:bg-emerald-400

                    dark:shadow-[0_0_8px_rgba(52,211,153,0.45)]
                "
            />
        </span>

        <span className="truncate">
            fsociety://problems
        </span>

        <Terminal
            size={12}
            strokeWidth={1.8}
            aria-hidden="true"
            className="hidden shrink-0 opacity-60 sm:block"
        />
    </div>
));

SystemLabel.displayName = "SystemLabel";


// =========================================================
// PROBLEMS REGISTRY STATISTICS
// =========================================================

const ProblemsRegistry = memo(({
    count,
    isLoading = false,
}) => (
    <div
        aria-busy={isLoading}

        className="
            relative isolate

            flex min-w-0
            shrink-0 flex-col

            overflow-hidden

            rounded-xl

            border border-slate-200

            bg-white/80

            px-3.5 py-2.5

            sm:min-w-[185px]

            dark:border-white/[0.10]

            dark:bg-[#101b2d]/95
        "
    >
        {/* REGISTRY LABEL */}

        <div
            className="
                flex min-w-0
                items-center justify-between
                gap-3

                font-mono text-[9px]
                font-bold uppercase

                tracking-[0.12em]

                text-slate-500

                dark:text-slate-400
            "
        >
            <span className="truncate">
                Problem Registry
            </span>

            <Layers
                size={13}
                strokeWidth={1.8}
                aria-hidden="true"

                className="
                    shrink-0

                    text-indigo-500

                    dark:text-indigo-400
                "
            />
        </div>

        {/* REAL PROBLEMS COUNT */}

        <div
            className="
                mt-1.5 flex min-w-0
                flex-wrap items-baseline gap-2
            "
        >
            {isLoading ? (

                <div
                    role="status"

                    aria-label="Muammolar soni yuklanmoqda"

                    className="
                        h-7 w-14

                        animate-pulse

                        rounded-md

                        bg-slate-200

                        dark:bg-white/10

                        motion-reduce:animate-none
                    "
                />

            ) : (

                <strong
                    className="
                        break-all

                        text-2xl font-black

                        leading-none
                        tracking-tight
                        tabular-nums

                        text-slate-900

                        lg:text-3xl

                        dark:text-white
                    "
                >
                    {count === null
                        ? "—"
                        : count.toLocaleString("uz-UZ")}
                </strong>

            )}

            <span
                className="
                    text-[11px]
                    font-semibold

                    text-cyan-700

                    dark:text-cyan-300
                "
            >
                muammo
            </span>
        </div>

        {/* DECORATIVE REGISTRY LINE */}

        <div
            aria-hidden="true"
            className="
                mt-2.5

                h-[2px] w-full

                rounded-full

                bg-gradient-to-r
                from-violet-500
                via-indigo-500
                to-cyan-400

                opacity-70
            "
        />
    </div>
));

ProblemsRegistry.displayName = "ProblemsRegistry";


// =========================================================
// FSOCIETY — DEVELOPER COMMAND CENTER
// =========================================================
//
// Features:
//
// - Cyber circuit background
// - Compact responsive layout
// - Terminal-style system label
// - Neon gradient accents
// - Real problems count
// - Loading state
// - Dark / Light Mode
// - Reduced motion support
// - Global Winter Background compatibility
//
// No additional dependencies.
// No direct API requests.
//
// =========================================================

const ProblemsHeader = ({
    totalProblemsCount = null,
    isLoading = false,
}) => {

    const safeCount = normalizeCount(
        totalProblemsCount
    );

    const showRegistry =
        safeCount !== null || isLoading;


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <header
            aria-labelledby="problems-page-title"

            className="
                relative isolate

                mb-3 w-full min-w-0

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

                sm:mb-4 sm:px-5 sm:py-4

                lg:px-6

                dark:border-indigo-400/[0.16]

                dark:from-[#0e192d]
                dark:via-[#0d1626]
                dark:to-[#111326]

                dark:shadow-[0_10px_35px_rgba(0,0,0,0.18)]
            "
        >

            {/* ============================================ */}
            {/* CYBER CIRCUIT BACKGROUND                     */}
            {/* ============================================ */}

            <CircuitBackground />


            {/* ============================================ */}
            {/* MAIN CONTENT                                 */}
            {/* ============================================ */}

            <div
                className="
                    relative z-10

                    flex min-w-0
                    flex-col gap-3

                    sm:flex-row
                    sm:items-center
                    sm:justify-between

                    lg:gap-5
                "
            >

                {/* ======================================== */}
                {/* LEFT — COMMAND CENTER IDENTITY           */}
                {/* ======================================== */}

                <div
                    className="
                        flex min-w-0 flex-1

                        items-center gap-3

                        lg:gap-4
                    "
                >

                    <CommandCenterIcon />


                    {/* PAGE INFORMATION */}

                    <div className="min-w-0 flex-1">

                        <SystemLabel />


                        {/* MAIN TITLE */}

                        <h1
                            id="problems-page-title"

                            className="
                                break-words

                                font-display

                                text-xl font-black

                                leading-tight
                                tracking-tight

                                text-slate-950

                                sm:text-2xl

                                lg:text-3xl

                                dark:text-white
                            "
                        >
                            Muammolar{" "}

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
                                markazi
                            </span>
                        </h1>


                        {/* DESCRIPTION */}

                        <p
                            className="
                                mt-1

                                text-[11px]
                                font-medium
                                leading-relaxed

                                text-slate-600

                                sm:text-xs
                                lg:text-sm

                                dark:text-slate-400
                            "
                        >
                            Har bir muammo — yangi bilim
                            uchun imkoniyat.
                        </p>

                    </div>
                </div>


                {/* ======================================== */}
                {/* RIGHT — PROBLEM REGISTRY                 */}
                {/* ======================================== */}

                {showRegistry && (

                    <ProblemsRegistry

                        count={safeCount}

                        isLoading={isLoading}
                    />

                )}

            </div>
        </header>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemsHeader);

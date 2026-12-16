// src/components/profile/roadmap/ProfileRoadmapEmpty.jsx

import React, { memo } from "react";

import {
    Map,
    Plus,
    Sparkles,
    Terminal,
} from "lucide-react";


// =========================================================
// FSOCIETY — PROFILE ROADMAP EMPTY
//
// Features:
//
// - Owner and visitor states
// - Dark / Light Mode
// - Responsive layout
// - Accessible controls
// - Create roadmap callback
// - Reduced motion support
// - Terminal-style design
//
// API and modal logic remain in ProfileRoadmap.jsx.
// =========================================================

const ProfileRoadmapEmpty = ({
    isOwner = false,
    onCreate,
}) => {

    // =====================================================
    // DISPLAY CONTENT
    // =====================================================

    const title = isOwner
        ? "Sayohatingizni boshlang."
        : "Hozircha roadmap mavjud emas.";

    const description = isOwner
        ? (
            "O‘rgangan texnologiyalaringiz, tajribangiz " +
            "va dasturlashdagi yutuqlaringizni " +
            "bir joyda jamlang."
        )
        : (
            "Ushbu foydalanuvchi hali o‘zining " +
            "o‘rganish yoki tajriba yo‘l xaritasini " +
            "joylashtirmagan."
        );

    const canCreate =
        isOwner &&
        typeof onCreate === "function";

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Roadmap mavjud emas"

            className="
                relative
                isolate

                min-w-0
                overflow-hidden

                rounded-2xl
                border
                border-dashed
                border-slate-200

                bg-white/95

                dark:border-white/[0.09]
                dark:bg-[#0d1117]
            "
        >

            {/* =============================================
                BACKGROUND GRID
            ============================================== */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none
                    absolute
                    inset-0

                    text-slate-900
                    opacity-[0.025]

                    [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)]
                    [background-size:28px_28px]

                    dark:text-white
                    dark:opacity-[0.025]
                "
            />


            {/* =============================================
                BACKGROUND GLOW
            ============================================== */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute
                    left-1/2
                    top-0

                    h-48
                    w-48

                    -translate-x-1/2

                    rounded-full

                    bg-indigo-500/[0.08]
                    blur-[70px]

                    dark:bg-indigo-500/[0.06]
                "
            />


            {/* =============================================
                TERMINAL HEADER
            ============================================== */}

            <div
                className="
                    relative
                    z-10

                    flex
                    min-w-0

                    items-center
                    justify-between
                    gap-2

                    border-b
                    border-slate-200/80

                    bg-slate-50/80

                    px-4
                    py-2.5

                    dark:border-white/[0.05]
                    dark:bg-[#0b0f15]
                "
            >

                <div
                    className="
                        flex
                        min-w-0

                        items-center
                        gap-2
                    "
                >

                    <Terminal
                        size={13}
                        strokeWidth={2}
                        aria-hidden="true"

                        className="
                            shrink-0

                            text-indigo-600
                            dark:text-indigo-400
                        "
                    />

                    <span
                        className="
                            truncate

                            font-mono
                            text-[9px]
                            font-bold
                            uppercase
                            tracking-[0.12em]

                            text-slate-500
                            dark:text-gray-500
                        "
                    >
                        fsociety://roadmap
                    </span>

                </div>


                <span
                    className="
                        shrink-0

                        font-mono
                        text-[9px]
                        font-bold
                        uppercase

                        text-slate-400
                        dark:text-gray-600
                    "
                >
                    0 entries
                </span>

            </div>


            {/* =============================================
                EMPTY STATE CONTENT
            ============================================== */}

            <div
                className="
                    relative
                    z-10

                    flex
                    min-w-0
                    flex-col

                    items-center
                    justify-center

                    px-5
                    py-8

                    text-center

                    sm:px-8
                    sm:py-10
                "
            >

                {/* =========================================
                    ROADMAP ICON
                ========================================== */}

                <div
                    className="
                        relative

                        mb-4

                        grid
                        h-16
                        w-16

                        shrink-0
                        place-items-center

                        rounded-2xl
                        border
                        border-indigo-200

                        bg-indigo-50

                        text-indigo-600

                        dark:border-indigo-400/20
                        dark:bg-indigo-500/[0.09]
                        dark:text-indigo-300
                    "
                >

                    <Map
                        size={30}
                        strokeWidth={1.7}
                        aria-hidden="true"
                    />


                    <span
                        aria-hidden="true"

                        className="
                            absolute
                            -right-1.5
                            -top-1.5

                            grid
                            h-6
                            w-6
                            place-items-center

                            rounded-lg
                            border
                            border-indigo-200

                            bg-white

                            text-indigo-500

                            dark:border-indigo-400/20
                            dark:bg-[#161d30]
                            dark:text-indigo-300
                        "
                    >

                        <Sparkles
                            size={12}
                            strokeWidth={2}
                        />

                    </span>

                </div>


                {/* =========================================
                    TITLE
                ========================================== */}

                <h3
                    className="
                        max-w-full

                        text-lg
                        font-black
                        tracking-tight

                        text-slate-900

                        sm:text-xl

                        dark:text-gray-100
                    "
                >
                    {title}
                </h3>


                {/* =========================================
                    DESCRIPTION
                ========================================== */}

                <p
                    className="
                        mt-2
                        max-w-sm

                        text-xs
                        font-medium
                        leading-6

                        text-slate-500

                        sm:text-sm

                        dark:text-gray-400
                    "
                >
                    {description}
                </p>


                {/* =========================================
                    OWNER CREATE ACTION
                ========================================== */}

                {canCreate && (

                    <button
                        type="button"
                        onClick={onCreate}

                        className="
                            mt-5

                            inline-flex
                            max-w-full

                            items-center
                            justify-center
                            gap-2

                            rounded-xl

                            bg-indigo-600

                            px-4
                            py-3

                            text-xs
                            font-bold
                            text-white

                            transition-colors
                            duration-200

                            hover:bg-indigo-700

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-indigo-500
                            focus-visible:ring-offset-2

                            dark:bg-indigo-500
                            dark:hover:bg-indigo-600

                            dark:focus-visible:ring-offset-[#0d1117]

                            motion-reduce:transition-none
                        "
                    >

                        <Plus
                            size={16}
                            strokeWidth={2.2}
                            aria-hidden="true"

                            className="shrink-0"
                        />

                        <span>
                            Birinchi roadmapni yaratish
                        </span>

                    </button>

                )}


                {/* =========================================
                    FOOTER MESSAGE
                ========================================== */}

                <span
                    className="
                        mt-5

                        font-mono
                        text-[9px]
                        font-bold
                        uppercase
                        tracking-[0.15em]

                        text-slate-400

                        dark:text-gray-600
                    "
                >
                    {isOwner
                        ? "Your journey starts here"
                        : "Waiting for new milestones"}
                </span>

            </div>

        </section>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProfileRoadmapEmpty);
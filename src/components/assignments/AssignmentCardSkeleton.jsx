// src/components/assignments/AssignmentCardSkeleton.jsx

import React, { memo } from "react";


// =========================================================
// FSOCIETY — CODE LAB / CARD SKELETON
// =========================================================
//
// - Compact layout
// - AssignmentCard structure compatibility
// - Dark and light mode
// - Responsive grid
// - Optional action skeleton
// - Reduced motion support
// - Accessible loading state
//
// =========================================================


// =========================================================
// SKELETON BLOCK
// =========================================================

const SkeletonBlock = memo(
    function SkeletonBlock({
        className = "",
    }) {
        return (
            <div
                aria-hidden="true"
                className={`
                    bg-slate-200/80

                    dark:bg-white/[0.07]

                    ${className}
                `}
            />
        );
    }
);


// =========================================================
// ASSIGNMENT CARD SKELETON
// =========================================================

function AssignmentCardSkeleton({
    showAction = false,
    className = "",
}) {

    return (
        <div
            aria-hidden="true"
            className={`
                relative isolate

                flex h-full min-w-0
                flex-col

                overflow-hidden

                rounded-xl border

                border-slate-200/90

                bg-white/95

                shadow-sm

                dark:border-white/[0.08]
                dark:bg-[#101720]/95

                ${className}
            `}
        >

            {/* =========================================
                TOP ACCENT SKELETON
            ========================================= */}

            <SkeletonBlock
                className="
                    absolute inset-x-0 top-0

                    h-[2px]
                "
            />


            {/* =========================================
                CARD BODY
            ========================================= */}

            <div
                className="
                    relative

                    flex min-w-0 flex-1
                    flex-col

                    gap-3

                    p-3.5

                    motion-safe:animate-pulse

                    sm:p-4
                "
            >

                {/* =====================================
                    LANGUAGE AND DIFFICULTY
                ===================================== */}

                <div
                    className="
                        flex items-center
                        justify-between gap-2
                    "
                >

                    <div
                        className="
                            flex min-w-0
                            flex-1 items-center

                            gap-2.5
                        "
                    >

                        {/* LANGUAGE ICON */}

                        <SkeletonBlock
                            className="
                                h-9 w-9 shrink-0

                                rounded-lg
                            "
                        />


                        {/* LANGUAGE AND TOPIC */}

                        <div
                            className="
                                min-w-0 flex-1
                                space-y-1.5
                            "
                        >

                            <SkeletonBlock
                                className="
                                    h-3 w-16 max-w-full

                                    rounded-sm
                                "
                            />

                            <SkeletonBlock
                                className="
                                    h-2.5 w-24 max-w-full

                                    rounded-sm
                                "
                            />

                        </div>

                    </div>


                    {/* DIFFICULTY BADGE */}

                    <SkeletonBlock
                        className="
                            h-5 w-14 shrink-0

                            rounded-md
                        "
                    />

                </div>


                {/* =====================================
                    MISSION AND TITLE
                ===================================== */}

                <div className="min-w-0">

                    {/* MISSION ID */}

                    <SkeletonBlock
                        className="
                            mb-1

                            h-3 w-24

                            rounded-sm
                        "
                    />


                    {/* TITLE */}

                    <SkeletonBlock
                        className="
                            h-5 w-4/5

                            rounded-md

                            sm:h-6
                        "
                    />


                    {/* SUMMARY */}

                    <div className="mt-1.5 space-y-1.5">

                        <SkeletonBlock
                            className="
                                h-3 w-full

                                rounded-sm
                            "
                        />

                        <SkeletonBlock
                            className="
                                h-3 w-[70%]

                                rounded-sm
                            "
                        />

                    </div>

                </div>


                {/* =====================================
                    STATUS AND MENTOR
                ===================================== */}

                <div
                    className="
                        flex flex-wrap
                        items-center
                        justify-between

                        gap-x-3 gap-y-1.5
                    "
                >

                    <div className="flex items-center gap-1.5">

                        <SkeletonBlock
                            className="
                                h-1.5 w-1.5

                                rounded-full
                            "
                        />

                        <SkeletonBlock
                            className="
                                h-3 w-24

                                rounded-sm
                            "
                        />

                    </div>

                    <div className="flex items-center gap-1">

                        <SkeletonBlock
                            className="
                                h-3 w-3

                                rounded-full
                            "
                        />

                        <SkeletonBlock
                            className="
                                h-3 w-14

                                rounded-sm
                            "
                        />

                    </div>

                </div>


                {/* =====================================
                    ATTEMPTS
                ===================================== */}

                <div className="flex items-center gap-1.5">

                    <SkeletonBlock
                        className="
                            h-3.5 w-3.5

                            rounded-sm
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-3 w-24

                            rounded-sm
                        "
                    />

                </div>

            </div>


            {/* =========================================
                COMPACT CARD FOOTER
            ========================================= */}

            <div
                className="
                    relative mt-auto

                    flex flex-col gap-2

                    border-t

                    border-slate-200/80
                    bg-slate-50/70

                    px-3.5 py-2.5

                    dark:border-white/[0.06]
                    dark:bg-black/[0.12]

                    sm:px-4
                "
            >

                <div className="motion-safe:animate-pulse">

                    {/* REWARD AND DEADLINE */}

                    <div
                        className="
                            flex flex-wrap
                            items-center
                            justify-between

                            gap-x-3 gap-y-2
                        "
                    >

                        {/* FCOIN */}

                        <div className="flex items-center gap-1.5">

                            <SkeletonBlock
                                className="
                                    h-[17px] w-[17px]

                                    rounded-full
                                "
                            />

                            <SkeletonBlock
                                className="
                                    h-4 w-12

                                    rounded-sm
                                "
                            />

                        </div>


                        {/* DEADLINE */}

                        <div className="flex items-center gap-1.5">

                            <SkeletonBlock
                                className="
                                    h-[13px] w-[13px]

                                    rounded-full
                                "
                            />

                            <SkeletonBlock
                                className="
                                    h-3 w-24

                                    rounded-sm
                                "
                            />

                        </div>

                    </div>


                    {/* =================================
                        OPTIONAL DETAIL ACTION
                    ================================= */}

                    {showAction && (
                        <div
                            className="
                                mt-2

                                flex min-h-[38px]
                                items-center
                                justify-between

                                gap-2

                                rounded-lg border

                                border-slate-200/80

                                px-3 py-2

                                dark:border-white/[0.06]
                            "
                        >

                            <SkeletonBlock
                                className="
                                    h-3.5 w-28

                                    rounded-sm
                                "
                            />

                            <SkeletonBlock
                                className="
                                    h-4 w-4

                                    rounded-sm
                                "
                            />

                        </div>
                    )}

                </div>

            </div>

        </div>
    );
}


// =========================================================
// ASSIGNMENT GRID SKELETON
// =========================================================

export const AssignmentGridSkeleton = memo(
    function AssignmentGridSkeleton({
        count = 6,
        showAction = false,
        className = "",
    }) {

        // =================================================
        // SAFE SKELETON COUNT
        // =================================================

        const safeCount =
            Number.isSafeInteger(count)
                ? Math.min(
                    24,
                    Math.max(1, count)
                )
                : 6;


        // =================================================
        // RENDER
        // =================================================

        return (
            <div
                role="status"
                aria-label="Topshiriqlar yuklanmoqda"
                className={`
                    grid grid-cols-1

                    gap-4

                    md:grid-cols-2

                    xl:grid-cols-3

                    sm:gap-5

                    ${className}
                `}
            >

                <span className="sr-only">
                    Topshiriqlar yuklanmoqda...
                </span>

                {Array.from(
                    { length: safeCount },
                    (_, index) => (
                        <AssignmentCardSkeleton
                            key={`assignment-skeleton-${index}`}
                            showAction={showAction}
                        />
                    )
                )}

            </div>
        );
    }
);


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentCardSkeleton);
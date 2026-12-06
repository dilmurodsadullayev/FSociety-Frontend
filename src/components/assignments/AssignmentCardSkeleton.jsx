// src/components/assignments/AssignmentCardSkeleton.jsx

import React, { memo } from "react";


// =========================================================
// FSOCIETY — ASSIGNMENT CARD SKELETON
// =========================================================
//
// Features:
//
// - AssignmentCard layout compatibility
// - Responsive grid
// - Dark / Light mode
// - Winter Background compatibility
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
                relative

                flex min-h-[280px]
                min-w-0 flex-col

                overflow-hidden
                rounded-2xl

                border border-slate-200/90

                bg-white/85
                p-5

                shadow-sm
                backdrop-blur-md

                dark:border-white/[0.08]
                dark:bg-[#101720]/90

                sm:p-6

                ${className}
            `}
        >

            <div
                className="
                    flex flex-1 flex-col

                    motion-safe:animate-pulse
                "
            >

                {/* =====================================
                    CARD HEADER
                ===================================== */}

                <div
                    className="
                        flex items-center
                        justify-between gap-3
                    "
                >

                    <div
                        className="
                            flex min-w-0
                            flex-1 items-center gap-3
                        "
                    >

                        {/* LANGUAGE ICON */}

                        <SkeletonBlock
                            className="
                                h-11 w-11 shrink-0
                                rounded-xl
                            "
                        />


                        {/* LANGUAGE AND TOPIC */}

                        <div className="min-w-0 flex-1 space-y-2">

                            <SkeletonBlock
                                className="
                                    h-4 w-20 max-w-full
                                    rounded-md
                                "
                            />

                            <SkeletonBlock
                                className="
                                    h-3 w-24 max-w-full
                                    rounded-md
                                "
                            />

                        </div>

                    </div>


                    {/* DIFFICULTY BADGE */}

                    <SkeletonBlock
                        className="
                            h-6 w-16 shrink-0
                            rounded-full
                        "
                    />

                </div>


                {/* =====================================
                    ASSIGNMENT TITLE
                ===================================== */}

                <SkeletonBlock
                    className="
                        mt-5 h-6 w-4/5
                        rounded-md
                    "
                />


                {/* =====================================
                    ASSIGNMENT SUMMARY
                ===================================== */}

                <div className="mt-3 space-y-2">

                    <SkeletonBlock
                        className="
                            h-3.5 w-full
                            rounded-md
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-3.5 w-[90%]
                            rounded-md
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-3.5 w-3/5
                            rounded-md
                        "
                    />

                </div>


                {/* =====================================
                    STATUS AND MENTOR
                ===================================== */}

                <div
                    className="
                        mb-5 mt-4

                        flex flex-wrap
                        items-center
                        justify-between

                        gap-2
                    "
                >

                    <SkeletonBlock
                        className="
                            h-6 w-28
                            rounded-md
                        "
                    />

                    <div className="flex items-center gap-1.5">

                        <SkeletonBlock
                            className="
                                h-4 w-4
                                rounded-full
                            "
                        />

                        <SkeletonBlock
                            className="
                                h-3.5 w-16
                                rounded-md
                            "
                        />

                    </div>

                </div>


                {/* =====================================
                    CARD FOOTER
                ===================================== */}

                <div
                    className="
                        mt-auto

                        space-y-4

                        border-t
                        border-slate-200/80

                        pt-4

                        dark:border-white/[0.07]
                    "
                >

                    <div className="grid grid-cols-2 gap-3">


                        {/* FCOIN REWARD */}

                        <div className="min-w-0 space-y-2">

                            <SkeletonBlock
                                className="
                                    h-2.5 w-14 max-w-full
                                    rounded-sm
                                "
                            />

                            <div className="flex items-center gap-1.5">

                                <SkeletonBlock
                                    className="
                                        h-[18px] w-[18px]
                                        shrink-0 rounded-full
                                    "
                                />

                                <SkeletonBlock
                                    className="
                                        h-4 w-16 max-w-full
                                        rounded-md
                                    "
                                />

                            </div>

                        </div>


                        {/* DEADLINE */}

                        <div className="min-w-0 space-y-2">

                            <SkeletonBlock
                                className="
                                    h-2.5 w-24 max-w-full
                                    rounded-sm
                                "
                            />

                            <div className="flex items-center gap-1.5">

                                <SkeletonBlock
                                    className="
                                        h-4 w-4 shrink-0
                                        rounded-full
                                    "
                                />

                                <SkeletonBlock
                                    className="
                                        h-4 w-24 max-w-full
                                        rounded-md
                                    "
                                />

                            </div>

                        </div>

                    </div>


                    {/* MAXIMUM ATTEMPTS */}

                    <div className="flex items-center gap-1.5">

                        <SkeletonBlock
                            className="
                                h-4 w-4
                                shrink-0 rounded-md
                            "
                        />

                        <SkeletonBlock
                            className="
                                h-3.5 w-24
                                rounded-md
                            "
                        />

                    </div>


                    {/* DETAIL BUTTON */}

                    {showAction && (
                        <SkeletonBlock
                            className="
                                h-11 w-full
                                rounded-xl
                            "
                        />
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
        // GRID RENDER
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
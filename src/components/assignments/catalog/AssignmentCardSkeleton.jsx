
// src/components/assignments/catalog/AssignmentCardSkeleton.jsx

import React, { memo } from "react";


// =========================================================
// FSOCIETY — CREATIVE BADGE SKELETON
// =========================================================
//
// Matches AssignmentCard.jsx:
//
// - Language ribbon
// - Difficulty badge
// - Topic
// - Title
// - Description
// - Puzzle decoration
// - Assignment status
// - Mentor username
// - FCoin reward
// - Attempts
// - Deadline label and date
// - Navigation arrow
//
// =========================================================


// =========================================================
// SKELETON BLOCK
// =========================================================

const SkeletonBlock = memo(function SkeletonBlock({
    className = "",
}) {
    return (
        <div
            aria-hidden="true"
            className={`
                bg-slate-200/90
                dark:bg-white/[0.07]

                ${className}
            `}
        />
    );
});


// =========================================================
// RIBBON SKELETON
// =========================================================

const RibbonSkeleton = memo(function RibbonSkeleton() {
    return (
        <div
            aria-hidden="true"
            style={{
                clipPath:
                    "polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)",
            }}
            className="
                relative flex

                h-[66px] w-[42px] shrink-0
                items-start justify-center

                bg-violet-200/80 pt-4

                dark:bg-violet-500/15

                sm:h-[72px] sm:w-[46px]
            "
        >
            <SkeletonBlock
                className="
                    h-7 w-7 rounded-lg

                    !bg-violet-300/70
                    dark:!bg-violet-400/15
                "
            />
        </div>
    );
});


// =========================================================
// PUZZLE DECORATION SKELETON
// =========================================================

const PuzzleSkeleton = memo(function PuzzleSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="
                pointer-events-none absolute
                right-3 top-[92px]

                hidden h-20 w-20

                min-[360px]:block
            "
        >
            <div
                className="
                    absolute left-0 top-5

                    h-12 w-12
                    -rotate-[25deg]

                    rounded-xl

                    bg-violet-200/50
                    dark:bg-violet-500/10
                "
            />

            <div
                className="
                    absolute right-1 top-2

                    h-12 w-12
                    rotate-[12deg]

                    rounded-xl border

                    border-violet-300/30
                    bg-violet-200/70

                    dark:border-violet-400/10
                    dark:bg-violet-500/15
                "
            />
        </div>
    );
});


// =========================================================
// FOOTER ITEM SKELETON
// =========================================================

const FooterItemSkeleton = memo(
    function FooterItemSkeleton({
        valueWidth = "w-10",
    }) {
        return (
            <div
                className="
                    flex min-w-0 max-w-full
                    items-center gap-1.5
                "
            >
                <SkeletonBlock
                    className="
                        h-3.5 w-3.5 shrink-0 rounded-sm
                    "
                />

                <SkeletonBlock
                    className={`
                        h-2.5 min-w-0 max-w-full
                        rounded-sm

                        ${valueWidth}
                    `}
                />
            </div>
        );
    }
);


// =========================================================
// SINGLE ASSIGNMENT CARD SKELETON
// =========================================================

function AssignmentCardSkeleton({
    className = "",
    showAction = true,
}) {
    return (
        <article
            aria-hidden="true"
            className={`
                h-full min-w-0

                ${className}
            `}
        >

            {/* GRADIENT BORDER */}

            <div
                className="
                    relative isolate

                    flex h-full min-w-0 flex-col
                    rounded-2xl p-px

                    bg-gradient-to-br

                    from-violet-200/80
                    via-slate-200
                    to-indigo-200/60

                    dark:from-violet-500/25
                    dark:via-white/[0.04]
                    dark:to-indigo-500/20

                    shadow-sm
                "
            >

                {/* CARD SURFACE */}

                <div
                    className="
                        relative isolate

                        flex h-full min-w-0 flex-col
                        overflow-hidden rounded-[15px]

                        bg-gradient-to-br

                        from-white
                        via-slate-50
                        to-violet-50

                        dark:from-[#131a2b]
                        dark:via-[#15172c]
                        dark:to-[#211737]

                        motion-safe:animate-pulse
                    "
                >

                    {/* DECORATIVE PUZZLE */}

                    <PuzzleSkeleton />


                    {/* =====================================
                        HEADER
                    ===================================== */}

                    <div
                        className="
                            flex min-w-0 items-start
                            gap-3 px-3.5

                            sm:px-4
                        "
                    >
                        <RibbonSkeleton />

                        <div className="min-w-0 flex-1 pt-3.5">

                            {/* LANGUAGE & DIFFICULTY */}

                            <div
                                className="
                                    flex min-w-0 items-center
                                    justify-between gap-2
                                "
                            >
                                <SkeletonBlock
                                    className="
                                        h-3 w-16
                                        max-w-full rounded-sm
                                    "
                                />

                                <SkeletonBlock
                                    className="
                                        h-5 w-12
                                        shrink-0 rounded-full
                                    "
                                />
                            </div>


                            {/* TOPIC */}

                            <div
                                className="
                                    mt-1.5 flex items-center
                                    gap-1.5
                                "
                            >
                                <SkeletonBlock
                                    className="
                                        h-3 w-3 shrink-0
                                        rounded-sm
                                    "
                                />

                                <SkeletonBlock
                                    className="
                                        h-2.5 w-20
                                        max-w-full rounded-sm
                                    "
                                />
                            </div>
                        </div>
                    </div>


                    {/* =====================================
                        CONTENT
                    ===================================== */}

                    <div
                        className="
                            relative flex flex-1 flex-col

                            px-3.5 pb-3 pt-1

                            sm:px-4
                        "
                    >
                        <div
                            className="
                                min-w-0
                                min-[360px]:pr-[76px]
                            "
                        >

                            {/* TITLE */}

                            <SkeletonBlock
                                className="
                                    h-[22px] w-[90%]
                                    rounded-md
                                "
                            />


                            {/* DESCRIPTION */}

                            <div
                                className="
                                    mt-2 min-h-[36px]
                                    space-y-2
                                "
                            >
                                <SkeletonBlock
                                    className="
                                        h-2.5 w-full
                                        rounded-sm
                                    "
                                />

                                <SkeletonBlock
                                    className="
                                        h-2.5 w-[78%]
                                        rounded-sm
                                    "
                                />
                            </div>
                        </div>

                        <div className="flex-1" />


                        {/* STATUS & MENTOR */}

                        <div
                            className="
                                mt-3 flex min-w-0
                                flex-wrap items-center

                                gap-x-2.5 gap-y-2
                            "
                        >
                            <SkeletonBlock
                                className="
                                    h-[23px] w-[94px]
                                    shrink-0 rounded-full
                                "
                            />

                            <div
                                className="
                                    h-3.5 w-px

                                    bg-slate-200
                                    dark:bg-white/[0.07]
                                "
                            />

                            <div
                                className="
                                    flex min-w-0
                                    items-center gap-1
                                "
                            >
                                <SkeletonBlock
                                    className="
                                        h-3 w-3 shrink-0
                                        rounded-full
                                    "
                                />

                                <SkeletonBlock
                                    className="
                                        h-2.5 w-14
                                        max-w-full rounded-sm
                                    "
                                />
                            </div>
                        </div>
                    </div>


                    {/* =====================================
                        FOOTER
                    ===================================== */}

                    <div
                        className="
                            mt-auto px-3.5 pb-3
                            sm:px-4
                        "
                    >
                        <div
                            className="
                                flex min-w-0 items-center gap-2

                                border-t border-violet-200/70
                                pt-3

                                dark:border-white/[0.08]
                            "
                        >
                            <div
                                className="
                                    flex min-w-0 flex-1

                                    flex-wrap items-center
                                    gap-x-2.5 gap-y-2
                                "
                            >

                                {/* REWARD */}

                                <FooterItemSkeleton
                                    valueWidth="w-8"
                                />

                                <div
                                    className="
                                        h-3.5 w-px

                                        bg-slate-200
                                        dark:bg-white/[0.07]
                                    "
                                />


                                {/* ATTEMPTS */}

                                <FooterItemSkeleton
                                    valueWidth="w-8"
                                />


                                {/* DEADLINE */}
                                {/* Muddati: + formatted date */}

                                <FooterItemSkeleton
                                    valueWidth="w-32"
                                />
                            </div>


                            {/* NAVIGATION ARROW */}

                            {showAction && (
                                <SkeletonBlock
                                    className="
                                        h-9 w-9 shrink-0

                                        rounded-xl

                                        !bg-violet-200/80
                                        dark:!bg-violet-500/20
                                    "
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}


// =========================================================
// ASSIGNMENT GRID SKELETON
// =========================================================

export const AssignmentGridSkeleton = memo(
    function AssignmentGridSkeleton({
        count = 6,
        showAction = true,
        className = "",
    }) {
        const safeCount = Number.isSafeInteger(count)
            ? Math.min(24, Math.max(1, count))
            : 6;

        return (
            <div
                role="status"
                aria-label="Topshiriqlar yuklanmoqda"
                aria-busy="true"
                className={`
                    grid grid-cols-1 gap-4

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

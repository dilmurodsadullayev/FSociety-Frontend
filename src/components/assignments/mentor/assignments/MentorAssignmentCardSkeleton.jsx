// src/components/assignments/mentor/assignments/MentorAssignmentCardSkeleton.jsx

import React, { memo } from "react";

// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT SKELETON
// =========================================================

export const MENTOR_ASSIGNMENTS_GRID_CLASS = `
    grid w-full min-w-0
    grid-cols-1 items-stretch gap-3
    sm:grid-cols-2
    xl:grid-cols-3
`;

const BLOCK_CLASS = `
    rounded bg-slate-200/90
    dark:bg-white/[0.07]
`;

const MUTED_BLOCK_CLASS = `
    rounded bg-slate-200/60
    dark:bg-white/[0.04]
`;

// =========================================================
// SKELETON BLOCK
// =========================================================

const SkeletonBlock = ({
    className = "",
    muted = false,
}) => (
    <div
        className={`
            ${muted ? MUTED_BLOCK_CLASS : BLOCK_CLASS}
            ${className}
        `}
    />
);

// =========================================================
// INDIVIDUAL CARD SKELETON
// =========================================================

function MentorAssignmentCardSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="
                relative isolate
                flex h-full min-w-0 flex-col
                overflow-hidden rounded-xl border
                border-slate-200/90 bg-white shadow-sm

                dark:border-white/[0.08]
                dark:bg-[#141c28]/95

                motion-safe:animate-pulse
            "
        >
            {/* STATUS ACCENT */}

            <div
                className="
                    absolute inset-x-0 top-0 h-[2px]
                    bg-slate-200
                    dark:bg-white/[0.06]
                "
            />

            {/* CARD CONTENT */}

            <div className="min-w-0 space-y-2.5 p-3 sm:p-3.5">

                {/* HEADER */}

                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-start justify-between gap-2
                    "
                >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        <SkeletonBlock
                            className="h-9 w-9 shrink-0 !rounded-lg"
                        />

                        <div className="min-w-0 flex-1 space-y-1.5">
                            <SkeletonBlock
                                className="h-2.5 w-14 max-w-full"
                            />

                            <SkeletonBlock
                                className="h-3 w-24 max-w-full"
                                muted
                            />
                        </div>
                    </div>

                    <SkeletonBlock
                        className="
                            h-6 w-24 max-w-full
                            shrink-0 !rounded-md
                        "
                        muted
                    />
                </div>

                {/* TITLE AND DESCRIPTION */}

                <div className="min-w-0 space-y-1">
                    <SkeletonBlock
                        className="h-5 w-3/5"
                    />

                    <SkeletonBlock
                        className="h-[18px] w-4/5"
                        muted
                    />
                </div>

                {/* LANGUAGE AND DIFFICULTY */}

                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-center gap-x-3 gap-y-1.5
                    "
                >
                    <SkeletonBlock
                        className="h-6 w-16 !rounded-md"
                        muted
                    />

                    <SkeletonBlock
                        className="h-3 w-12"
                    />
                </div>

                {/* REWARD AND DEADLINE */}

                <div
                    className="
                        min-w-0 divide-y
                        divide-slate-200/80
                        overflow-hidden rounded-lg border

                        border-slate-200/80
                        bg-slate-50/80

                        dark:divide-white/[0.06]
                        dark:border-white/[0.07]
                        dark:bg-[#0e1520]/80
                    "
                >
                    {/* REWARD */}

                    <div
                        className="
                            flex min-w-0 flex-wrap
                            items-center justify-between
                            gap-x-3 gap-y-1
                            px-2.5 py-2.5
                        "
                    >
                        <div className="flex min-w-0 items-center gap-2">
                            <SkeletonBlock
                                className="h-4 w-4 shrink-0"
                            />

                            <SkeletonBlock
                                className="h-3 w-28 max-w-full"
                                muted
                            />
                        </div>

                        <SkeletonBlock
                            className="h-4 w-16"
                        />
                    </div>

                    {/* DEADLINE */}

                    <div
                        className="
                            flex min-w-0 items-start
                            gap-2 px-2.5 py-2.5
                        "
                    >
                        <SkeletonBlock
                            className="mt-0.5 h-4 w-4 shrink-0"
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                            <SkeletonBlock
                                className="h-3 w-28 max-w-full"
                                muted
                            />

                            <SkeletonBlock
                                className="
                                    h-[19px] w-full
                                    max-w-[190px]
                                "
                            />
                        </div>
                    </div>
                </div>

                {/* ADDITIONAL INFORMATION */}

                <div className="space-y-1.5">

                    {/* AUDIENCE */}

                    <div className="flex items-center gap-2">
                        <SkeletonBlock
                            className="h-3.5 w-3.5 shrink-0"
                        />

                        <SkeletonBlock
                            className="h-3.5 w-36 max-w-full"
                            muted
                        />
                    </div>

                    {/* CREATED DATE */}

                    <div className="flex items-center gap-2">
                        <SkeletonBlock
                            className="h-3.5 w-3.5 shrink-0"
                        />

                        <SkeletonBlock
                            className="h-3.5 w-48 max-w-full"
                            muted
                        />
                    </div>
                </div>
            </div>

            {/* ACTION BAR */}

            <div
                className="
                    mt-auto min-w-0
                    border-t border-slate-200/80
                    bg-slate-50/60 p-3

                    dark:border-white/[0.07]
                    dark:bg-[#0e1520]/60
                "
            >
                <div
                    className="
                        grid min-w-0
                        grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]
                        gap-2
                    "
                >
                    <SkeletonBlock
                        className="h-10 w-full !rounded-lg"
                    />

                    <SkeletonBlock
                        className="h-10 w-full !rounded-lg"
                    />
                </div>
            </div>
        </div>
    );
}

// =========================================================
// RESPONSIVE SKELETON GRID
// =========================================================

export const MentorAssignmentsSkeleton = memo(
    function MentorAssignmentsSkeleton({
        count = 6,
    }) {
        const safeCount =
            Number.isSafeInteger(count)
                ? Math.min(24, Math.max(1, count))
                : 6;

        return (
            <div
                role="status"
                aria-busy="true"
                aria-label="Topshiriqlar yuklanmoqda"
                className={MENTOR_ASSIGNMENTS_GRID_CLASS}
            >
                {Array.from(
                    { length: safeCount },
                    (_, index) => (
                        <MentorAssignmentCardSkeleton
                            key={index}
                        />
                    )
                )}
            </div>
        );
    }
);

export default memo(MentorAssignmentCardSkeleton);
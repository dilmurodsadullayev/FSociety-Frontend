// src/components/assignments/mentor/submissions/MentorSubmissionCardSkeleton.jsx

import React, { memo } from "react";

// =========================================================
// FSOCIETY — MENTOR SUBMISSION SKELETON
// =========================================================

const BLOCK_CLASS = `
    rounded
    bg-slate-200/90
    dark:bg-white/[0.07]
`;

const MUTED_BLOCK_CLASS = `
    rounded
    bg-slate-200/60
    dark:bg-white/[0.04]
`;

// =========================================================
// SHARED RESPONSIVE GRID
// =========================================================

export const MENTOR_SUBMISSIONS_GRID_CLASS = `
    grid w-full min-w-0
    grid-cols-1 items-stretch gap-3
    md:grid-cols-2
    2xl:grid-cols-3
`;

// =========================================================
// SKELETON BLOCK
// =========================================================

const SkeletonBlock = memo(function SkeletonBlock({
    className = "",
    muted = false,
}) {
    return (
        <div
            className={`
                ${muted ? MUTED_BLOCK_CLASS : BLOCK_CLASS}
                ${className}
            `}
        />
    );
});

// =========================================================
// STUDENT HEADER SKELETON
// =========================================================

const StudentHeaderSkeleton = memo(
    function StudentHeaderSkeleton() {
        return (
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-start justify-between gap-2
                "
            >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <SkeletonBlock
                        className="
                            h-10 w-10 shrink-0
                            !rounded-xl
                        "
                    />

                    <div className="min-w-0 flex-1 space-y-1.5">
                        <SkeletonBlock
                            className="h-3.5 w-28 max-w-full"
                        />

                        <SkeletonBlock
                            className="h-2.5 w-20 max-w-full"
                            muted
                        />
                    </div>
                </div>

                <SkeletonBlock
                    className="
                        h-6 w-28 max-w-full
                        !rounded-md
                    "
                    muted
                />
            </div>
        );
    }
);

// =========================================================
// ASSIGNMENT INFORMATION SKELETON
// =========================================================

const AssignmentSkeleton = memo(
    function AssignmentSkeleton() {
        return (
            <div
                className="
                    flex min-w-0 items-start gap-2.5
                    rounded-lg border
                    border-slate-200/80
                    bg-slate-50 p-2.5
                    dark:border-white/[0.07]
                    dark:bg-[#0e1520]
                "
            >
                <SkeletonBlock
                    className="
                        h-9 w-9 shrink-0
                        !rounded-lg
                    "
                />

                <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex min-w-0 items-center justify-between gap-2">
                        <SkeletonBlock
                            className="h-2.5 w-16"
                            muted
                        />

                        <SkeletonBlock
                            className="h-2.5 w-8"
                            muted
                        />
                    </div>

                    <SkeletonBlock
                        className="h-[19px] w-11/12"
                    />
                </div>
            </div>
        );
    }
);

// =========================================================
// METADATA SKELETON
// =========================================================

const MetadataSkeleton = memo(
    function MetadataSkeleton() {
        return (
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center gap-x-3 gap-y-1.5
                "
            >
                <div className="flex items-center gap-1.5">
                    <SkeletonBlock className="h-3.5 w-3.5 shrink-0" />

                    <SkeletonBlock
                        className="h-3 w-[68px]"
                        muted
                    />
                </div>

                <div className="flex min-w-0 items-center gap-1.5">
                    <SkeletonBlock className="h-3.5 w-3.5 shrink-0" />

                    <SkeletonBlock
                        className="
                            h-3 w-[170px] max-w-full
                        "
                        muted
                    />
                </div>
            </div>
        );
    }
);

// =========================================================
// OPTIONAL RESULT STATISTICS
// =========================================================

const ResultSkeleton = memo(function ResultSkeleton() {
    return (
        <div className="grid min-w-0 grid-cols-2 gap-2">
            {[0, 1].map((index) => (
                <div
                    key={index}
                    className="
                        flex min-w-0 items-center gap-2
                        rounded-lg border
                        border-slate-200/80
                        bg-slate-50 p-2
                        dark:border-white/[0.06]
                        dark:bg-white/[0.025]
                    "
                >
                    <SkeletonBlock
                        className="h-5 w-5 shrink-0"
                    />

                    <div className="min-w-0 flex-1 space-y-1.5">
                        <SkeletonBlock
                            className="h-2.5 w-20 max-w-full"
                            muted
                        />

                        <SkeletonBlock
                            className="h-4 w-14 max-w-full"
                        />
                    </div>
                </div>
            ))}
        </div>
    );
});

// =========================================================
// CARD FOOTER SKELETON
// =========================================================

const FooterSkeleton = memo(function FooterSkeleton() {
    return (
        <div
            className="
                mt-auto min-w-0
                border-t border-slate-200/80
                bg-slate-50/70
                px-3 py-2.5
                dark:border-white/[0.07]
                dark:bg-[#101720]
            "
        >
            <div
                className="
                    flex min-w-0 flex-col gap-2
                    min-[380px]:flex-row
                    min-[380px]:items-center
                    min-[380px]:justify-between
                "
            >
                <div className="flex min-w-0 items-center gap-1.5">
                    <SkeletonBlock
                        className="h-3 w-3 shrink-0"
                    />

                    <SkeletonBlock
                        className="h-2.5 w-24 max-w-full"
                        muted
                    />
                </div>

                <SkeletonBlock
                    className="
                        h-10 w-full !rounded-lg
                        min-[380px]:w-[112px]
                    "
                />
            </div>
        </div>
    );
});

// =========================================================
// MAIN CARD SKELETON
// =========================================================

function MentorSubmissionCardSkeleton({
    showResult = false,
    className = "",
}) {
    return (
        <div
            aria-hidden="true"
            className={`
                relative isolate
                flex h-full w-full min-w-0 flex-col
                overflow-hidden rounded-xl border
                border-slate-200/90
                bg-white shadow-sm
                dark:border-white/[0.08]
                dark:bg-[#141c28]/95
                motion-safe:animate-pulse
                ${className}
            `}
        >
            {/* STATUS ACCENT */}

            <div
                className="
                    pointer-events-none absolute
                    inset-x-0 top-0 h-[2px]
                    bg-slate-200
                    dark:bg-white/[0.06]
                "
            />

            {/* CARD CONTENT */}

            <div className="min-w-0 space-y-2.5 p-3">
                <StudentHeaderSkeleton />

                <AssignmentSkeleton />

                <MetadataSkeleton />

                {showResult && (
                    <ResultSkeleton />
                )}
            </div>

            {/* FOOTER */}

            <FooterSkeleton />
        </div>
    );
}

// =========================================================
// RESPONSIVE SKELETON COLLECTION
// =========================================================

export const MentorSubmissionsSkeleton = memo(
    function MentorSubmissionsSkeleton({
        count = 6,
        showResult = false,
        className = "",
    }) {
        const safeCount =
            Number.isSafeInteger(count)
                ? Math.min(24, Math.max(1, count))
                : 6;

        return (
            <div
                role="status"
                aria-busy="true"
                aria-label="Yechimlar yuklanmoqda"
                className={`
                    ${MENTOR_SUBMISSIONS_GRID_CLASS}
                    ${className}
                `}
            >
                {Array.from(
                    { length: safeCount },
                    (_, index) => (
                        <MentorSubmissionCardSkeleton
                            key={index}
                            showResult={showResult}
                        />
                    )
                )}
            </div>
        );
    }
);

export default memo(MentorSubmissionCardSkeleton);
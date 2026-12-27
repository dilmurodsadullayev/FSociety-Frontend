// src/components/assignments/catalog/AssignmentCardSkeleton.jsx

import React, { memo } from "react";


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
// LANGUAGE ICON
// =========================================================

const LanguageIconSkeleton = memo(
    function LanguageIconSkeleton() {
        return (
            <div
                aria-hidden="true"
                className="
                    flex h-11 w-11 shrink-0
                    items-center justify-center

                    rounded-xl border
                    border-violet-200
                    bg-violet-100/70

                    dark:border-violet-400/15
                    dark:bg-violet-500/10

                    sm:h-12 sm:w-12
                "
            >
                <SkeletonBlock
                    className="
                        h-6 w-6 rounded-md

                        !bg-violet-200/80
                        dark:!bg-violet-400/15
                    "
                />
            </div>
        );
    }
);


// =========================================================
// PERSONAL PROGRESS INDICATOR
// =========================================================

const ProgressIndicatorSkeleton = memo(
    function ProgressIndicatorSkeleton({
        showPersonalProgress = true,
    }) {
        if (!showPersonalProgress) {
            return (
                <div
                    aria-hidden="true"
                    className="
                        hidden h-12 w-12 shrink-0
                        items-center justify-center

                        rounded-xl bg-violet-500/10

                        sm:flex
                    "
                >
                    <SkeletonBlock
                        className="
                            h-6 w-6 rounded-md
                        "
                    />
                </div>
            );
        }

        return (
            <div
                className="
                    flex shrink-0
                    items-center gap-1.5

                    sm:w-[106px]
                    sm:flex-col sm:gap-2
                "
            >
                <div
                    className="
                        flex h-7 w-7
                        items-center justify-center

                        sm:h-11 sm:w-11
                    "
                >
                    <SkeletonBlock
                        className="
                            h-6 w-6 rounded-full

                            sm:h-10 sm:w-10
                        "
                    />
                </div>

                <SkeletonBlock
                    className="
                        h-5 w-[92px]
                        shrink-0 rounded-full

                        sm:h-[23px]
                    "
                />
            </div>
        );
    }
);


// =========================================================
// MENTOR PROFILE SKELETON
// =========================================================

const MentorProfileSkeleton = memo(
    function MentorProfileSkeleton() {
        return (
            <div
                className="
                    inline-flex min-w-0
                    max-w-full items-center gap-1.5
                "
            >
                {/* AVATAR */}

                <SkeletonBlock
                    className="
                        h-7 w-7 shrink-0
                        rounded-full
                    "
                />


                {/* USERNAME */}

                <SkeletonBlock
                    className="
                        h-3 w-[68px]

                        min-w-0 max-w-full
                        rounded-sm
                    "
                />


                {/* PROFILE LINK ICON */}

                <SkeletonBlock
                    className="
                        h-3 w-3 shrink-0
                        rounded-sm
                    "
                />
            </div>
        );
    }
);


// =========================================================
// ACTION BUTTON SKELETON
// =========================================================

const ActionButtonSkeleton = memo(
    function ActionButtonSkeleton() {
        return (
            <div
                aria-hidden="true"
                className="
                    flex min-h-[39px] w-full
                    items-center justify-between gap-2

                    rounded-xl border
                    border-violet-300/30

                    bg-violet-100/70

                    px-3 py-2

                    dark:border-violet-400/10
                    dark:bg-violet-500/10
                "
            >
                <span
                    className="
                        w-4 shrink-0
                    "
                />


                {/* ACTION ICON & TEXT */}

                <div
                    className="
                        flex min-w-0

                        items-center justify-center
                        gap-1.5
                    "
                >
                    <SkeletonBlock
                        className="
                            h-3.5 w-3.5 shrink-0
                            rounded-sm

                            !bg-violet-200/90
                            dark:!bg-violet-400/20
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-3 w-24 min-w-0
                            rounded-sm

                            !bg-violet-200/90
                            dark:!bg-violet-400/20
                        "
                    />
                </div>


                {/* ARROW */}

                <SkeletonBlock
                    className="
                        h-4 w-4 shrink-0
                        rounded-sm

                        !bg-violet-200/90
                        dark:!bg-violet-400/20
                    "
                />
            </div>
        );
    }
);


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
                    inline-flex min-w-0
                    max-w-full items-center gap-1.5
                "
            >
                <SkeletonBlock
                    className="
                        h-3.5 w-3.5 shrink-0
                        rounded-sm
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
// FOOTER DIVIDER
// =========================================================

const FooterDivider = memo(
    function FooterDivider() {
        return (
            <span
                aria-hidden="true"
                className="
                    h-3.5 w-px

                    bg-slate-200
                    dark:bg-white/[0.07]
                "
            />
        );
    }
);


// =========================================================
// SINGLE ASSIGNMENT CARD SKELETON
// =========================================================

function AssignmentCardSkeleton({
    className = "",
    showAction = true,
    showPersonalProgress = true,
    showLifecycleStatus = !showPersonalProgress,
}) {
    return (
        <article
            aria-hidden="true"
            className={`
                relative isolate

                flex h-full min-w-0 flex-col

                overflow-hidden
                rounded-2xl border

                border-violet-300/80

                bg-gradient-to-br
                from-white
                via-slate-50
                to-violet-50

                shadow-sm

                dark:border-violet-500/25
                dark:from-[#131a2b]
                dark:via-[#17192d]
                dark:to-[#201832]

                ${className}
            `}
        >
            {/* =========================================
                BACKGROUND GLOW
            ========================================= */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    -right-12 -top-20 -z-10

                    h-48 w-48 rounded-full

                    bg-violet-500/10
                    blur-3xl
                "
            />


            {/* =========================================
                TOP ACCENT
            ========================================= */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    inset-x-6 top-0 h-px

                    bg-gradient-to-r
                    from-transparent
                    via-white/40
                    to-transparent
                "
            />


            {/* =========================================
                MAIN CONTENT
            ========================================= */}

            <div
                className="
                    flex flex-1 flex-col

                    gap-3 p-3.5

                    sm:p-4

                    motion-safe:animate-pulse
                "
            >

                {/* =====================================
                    HEADER
                ===================================== */}

                <div
                    className="
                        flex min-w-0 items-start
                        gap-3
                    "
                >
                    <LanguageIconSkeleton />

                    <div className="min-w-0 flex-1">

                        {/* LANGUAGE & DIFFICULTY */}

                        <div
                            className="
                                flex flex-wrap items-center

                                justify-between

                                gap-x-2 gap-y-1.5

                                min-h-[23px]
                            "
                        >
                            <SkeletonBlock
                                className="
                                    h-3.5 w-16

                                    min-w-0 max-w-full
                                    rounded-sm
                                "
                            />

                            <SkeletonBlock
                                className="
                                    h-[23px] w-[52px]

                                    shrink-0 rounded-full
                                "
                            />
                        </div>


                        {/* TOPIC */}

                        <div
                            className="
                                mt-1 flex min-w-0
                                items-center gap-1.5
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
                    TITLE, DESCRIPTION & PROGRESS
                ===================================== */}

                <div
                    className="
                        flex min-w-0 flex-col gap-2

                        sm:flex-row
                        sm:items-center
                        sm:justify-between
                        sm:gap-3
                    "
                >
                    <div className="min-w-0 flex-1">

                        {/* TITLE */}

                        <div
                            className="
                                flex min-h-5 items-center
                            "
                        >
                            <SkeletonBlock
                                className="
                                    h-4 w-[90%]

                                    max-w-full rounded-md
                                "
                            />
                        </div>


                        {/* DESCRIPTION */}

                        <div
                            className="
                                mt-1.5 min-h-[36px]

                                space-y-2 py-1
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


                    {/* PERSONAL PROGRESS */}

                    <ProgressIndicatorSkeleton
                        showPersonalProgress={
                            showPersonalProgress
                        }
                    />

                </div>


                {/* FLEXIBLE SPACE */}

                <div className="flex-1" />


                {/* =====================================
                    MENTOR & LIFECYCLE STATUS
                ===================================== */}

                <div
                    className="
                        flex min-w-0 flex-wrap

                        items-center justify-between

                        gap-x-2 gap-y-2
                    "
                >
                    <MentorProfileSkeleton />

                    {showLifecycleStatus && (
                        <SkeletonBlock
                            className="
                                h-[23px] w-[94px]

                                shrink-0 rounded-full
                            "
                        />
                    )}
                </div>


                {/* =====================================
                    ACTION BUTTON
                ===================================== */}

                {showAction && (
                    <ActionButtonSkeleton />
                )}


                {/* =====================================
                    FOOTER
                ===================================== */}

                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-center

                        gap-x-2.5 gap-y-2

                        border-t
                        border-slate-200/80

                        pt-3

                        dark:border-white/[0.08]
                    "
                >

                    {/* FCOIN REWARD */}

                    <FooterItemSkeleton
                        valueWidth="w-8"
                    />

                    <FooterDivider />


                    {/* ATTEMPTS */}

                    <FooterItemSkeleton
                        valueWidth="w-8"
                    />

                    <FooterDivider />


                    {/* DEADLINE */}

                    <FooterItemSkeleton
                        valueWidth="w-32"
                    />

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
        showPersonalProgress = true,
        showLifecycleStatus = !showPersonalProgress,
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

                            showPersonalProgress={
                                showPersonalProgress
                            }

                            showLifecycleStatus={
                                showLifecycleStatus
                            }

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
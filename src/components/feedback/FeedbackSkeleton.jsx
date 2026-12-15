
// src/components/feedback/FeedbackSkeleton.jsx

import React, { memo } from "react";

import FeedbackStatsSection from "./FeedbackStatsSection";


// =========================================================
// SHARED SKELETON SURFACE
// =========================================================

const SKELETON_SURFACE = `
    relative isolate

    w-full min-w-0

    overflow-hidden

    rounded-2xl

    border border-slate-200/90

    bg-white/95

    shadow-[0_4px_20px_rgba(15,23,42,0.04)]

    backdrop-blur-xl

    dark:border-white/[0.09]

    dark:bg-[#0e1625]/95

    dark:shadow-[0_6px_24px_rgba(0,0,0,0.14)]
`;


// =========================================================
// SHARED SKELETON BLOCK
// =========================================================

const SkeletonBlock = memo(({
    className = "",

    variant = "default",
}) => {
    const background =
        variant === "strong"

            ? `
                bg-slate-300/80

                dark:bg-white/[0.10]
            `

            : variant === "subtle"

                ? `
                    bg-slate-200/60

                    dark:bg-white/[0.045]
                `

                : `
                    bg-slate-200

                    dark:bg-white/[0.07]
                `;

    return (
        <div
            aria-hidden="true"

            className={`
                max-w-full shrink-0

                rounded-md

                animate-pulse

                motion-reduce:animate-none

                ${background}

                ${className}
            `}
        />
    );
});

SkeletonBlock.displayName = "SkeletonBlock";


// =========================================================
// CARD HEADER SKELETON
// =========================================================

const CardHeaderSkeleton = memo(({
    showStatus = true,
}) => (
    <div
        className="
            flex min-w-0

            flex-wrap items-start

            justify-between gap-2
        "
    >
        {/* TYPE AND STATUS */}

        <div
            className="
                flex min-w-0 flex-1

                flex-wrap items-center

                gap-1.5
            "
        >
            <SkeletonBlock
                className="h-6 w-24"
            />

            {showStatus && (
                <SkeletonBlock
                    className="h-6 w-[88px]"
                />
            )}
        </div>

        {/* RELATIVE DATE */}

        <div
            className="
                flex min-h-6

                items-center gap-1.5
            "
        >
            <SkeletonBlock
                className="h-3 w-3 rounded-full"

                variant="subtle"
            />

            <SkeletonBlock
                className="h-2.5 w-16"
            />
        </div>
    </div>
));

CardHeaderSkeleton.displayName =
    "CardHeaderSkeleton";


// =========================================================
// CARD MESSAGE SKELETON
// =========================================================

const CardMessageSkeleton = memo(() => (
    <div className="min-w-0">
        {/* TITLE */}

        <SkeletonBlock
            className="h-[17px] w-[65%]"

            variant="strong"
        />

        {/* MESSAGE */}

        <div
            className="
                mt-3

                flex min-w-0

                flex-col gap-2
            "
        >
            <SkeletonBlock
                className="h-2.5 w-full"
            />

            <SkeletonBlock
                className="h-2.5 w-[88%]"
            />

            <SkeletonBlock
                className="h-2.5 w-[56%]"

                variant="subtle"
            />
        </div>
    </div>
));

CardMessageSkeleton.displayName =
    "CardMessageSkeleton";


// =========================================================
// OPTIONAL SCREENSHOT SKELETON
// =========================================================

const ScreenshotSkeleton = memo(() => (
    <div
        className="
            overflow-hidden

            rounded-xl

            border border-slate-200

            dark:border-white/[0.07]
        "
    >
        <div
            className="
                flex min-h-[120px]

                items-center justify-center

                bg-slate-100/70

                p-2

                dark:bg-[#090f1b]
            "
        >
            <SkeletonBlock
                className="
                    h-28 w-full

                    max-w-sm

                    rounded-lg
                "
            />
        </div>

        <div
            className="
                flex min-w-0

                items-center justify-between gap-2

                border-t border-slate-200

                px-3 py-2

                dark:border-white/[0.07]
            "
        >
            <SkeletonBlock
                className="h-3 w-32"
            />

            <SkeletonBlock
                className="h-3 w-3"
            />
        </div>
    </div>
));

ScreenshotSkeleton.displayName =
    "ScreenshotSkeleton";


// =========================================================
// OPTIONAL ADMIN RESPONSE SKELETON
// =========================================================

const AdminResponseSkeleton = memo(() => (
    <div
        className="
            min-w-0

            rounded-xl

            border border-indigo-100

            bg-indigo-50/70

            p-3

            dark:border-indigo-400/10

            dark:bg-indigo-400/[0.035]
        "
    >
        <div
            className="
                flex min-w-0

                items-center gap-1.5
            "
        >
            <SkeletonBlock
                className="h-4 w-4"
            />

            <SkeletonBlock
                className="h-2.5 w-24"
            />
        </div>

        <div className="mt-3 space-y-2">
            <SkeletonBlock
                className="h-2.5 w-full"
            />

            <SkeletonBlock
                className="h-2.5 w-[60%]"

                variant="subtle"
            />
        </div>
    </div>
));

AdminResponseSkeleton.displayName =
    "AdminResponseSkeleton";


// =========================================================
// CARD FOOTER SKELETON
// =========================================================

const CardFooterSkeleton = memo(({
    showActions = true,
}) => (
    <div
        className="
            flex w-full min-w-0

            flex-wrap items-center

            justify-between gap-2.5

            border-t border-slate-200

            pt-3

            dark:border-white/[0.07]
        "
    >
        {/* AUTHOR */}

        <div
            className="
                flex min-w-0 flex-1

                items-center gap-2
            "
        >
            <SkeletonBlock
                className="
                    h-8 w-8

                    rounded-lg
                "
            />

            <div
                className="
                    flex min-w-0

                    flex-col gap-1.5
                "
            >
                <SkeletonBlock
                    className="h-2.5 w-20"

                    variant="strong"
                />

                <SkeletonBlock
                    className="h-2 w-28"

                    variant="subtle"
                />
            </div>
        </div>

        {/* ACTIONS */}

        {showActions && (
            <div
                className="
                    flex min-w-0

                    flex-wrap items-center

                    gap-1.5
                "
            >
                <SkeletonBlock
                    className="h-9 w-20 rounded-lg"
                />

                <SkeletonBlock
                    className="h-9 w-20 rounded-lg"
                />
            </div>
        )}
    </div>
));

CardFooterSkeleton.displayName =
    "CardFooterSkeleton";


// =========================================================
// FEEDBACK CARD SKELETON
//
// Default:
// - Compact card
// - No forced screenshot space
// - No forced minimum height
//
// Optional:
// - Screenshot placeholder
// - Admin response placeholder
// - Status and action visibility
// =========================================================

const FeedbackCardSkeleton = memo(({
    showStatus = true,

    showActions = true,

    showScreenshot = false,

    showAdminResponse = false,
}) => (
    <div
        aria-hidden="true"

        className={`
            ${SKELETON_SURFACE}

            flex h-full flex-col
        `}
    >
        {/* TOP ACCENT */}

        <div
            className="
                pointer-events-none

                absolute inset-x-0 top-0

                h-[2px]

                bg-gradient-to-r

                from-indigo-400/30

                via-cyan-400/15

                to-transparent
            "
        />

        {/* CARD BODY */}

        <div
            className="
                relative

                flex min-w-0 flex-1

                flex-col gap-3

                p-3.5

                sm:p-4
            "
        >
            <CardHeaderSkeleton
                showStatus={showStatus}
            />

            <CardMessageSkeleton />

            {showScreenshot && (
                <ScreenshotSkeleton />
            )}

            {showAdminResponse && (
                <AdminResponseSkeleton />
            )}

            <div className="mt-auto min-w-0">
                <CardFooterSkeleton
                    showActions={showActions}
                />
            </div>
        </div>
    </div>
));

FeedbackCardSkeleton.displayName =
    "FeedbackCardSkeleton";


// =========================================================
// SAFE SKELETON COUNT
// =========================================================

const normalizeSkeletonCount = (value) => {
    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < 0
    ) {
        return 4;
    }

    return Math.min(number, 50);
};


// =========================================================
// FEEDBACK LIST SKELETON
//
// Existing named export preserved.
//
// Existing prop:
// - count
//
// New optional props:
// - showStatus
// - showActions
// - showScreenshot
// - showAdminResponse
// =========================================================

export const FeedbackListSkeleton = memo(({
    count = 4,

    showStatus = true,

    showActions = true,

    showScreenshot = false,

    showAdminResponse = false,
}) => {
    const safeCount =
        normalizeSkeletonCount(count);

    return (
        <div
            aria-busy="true"

            aria-label="Feedbacklar yuklanmoqda"

            className="
                grid w-full min-w-0

                grid-cols-1

                items-stretch

                gap-3
            "
        >
            {Array.from(
                { length: safeCount },

                (_, index) => (
                    <FeedbackCardSkeleton
                        key={`feedback-skeleton-${index}`}

                        showStatus={showStatus}

                        showActions={showActions}

                        showScreenshot={showScreenshot}

                        showAdminResponse={showAdminResponse}
                    />
                )
            )}
        </div>
    );
});

FeedbackListSkeleton.displayName =
    "FeedbackListSkeleton";


// =========================================================
// FEEDBACK HERO SKELETON
// =========================================================

const FeedbackHeroSkeleton = memo(() => (
    <div
        aria-hidden="true"

        className={`
            ${SKELETON_SURFACE}

            px-3.5 py-3.5

            sm:px-5 sm:py-4

            lg:px-6
        `}
    >
        {/* LEFT ACCENT */}

        <span
            className="
                pointer-events-none

                absolute inset-y-0 left-0

                w-[3px]

                bg-gradient-to-b

                from-indigo-500/40

                to-cyan-400/30
            "
        />

        <div
            className="
                flex min-w-0

                flex-col gap-3

                lg:flex-row

                lg:items-center

                lg:justify-between
            "
        >
            {/* HERO IDENTITY */}

            <div
                className="
                    flex min-w-0 flex-1

                    items-center gap-3

                    lg:gap-4
                "
            >
                <SkeletonBlock
                    className="
                        h-12 w-12

                        rounded-xl

                        sm:h-14 sm:w-14

                        lg:h-16 lg:w-16
                    "

                    variant="strong"
                />

                <div
                    className="
                        flex min-w-0 flex-1

                        flex-col gap-2
                    "
                >
                    <SkeletonBlock
                        className="
                            h-2.5 w-36
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-6 w-[80%]

                            max-w-[380px]

                            rounded-lg

                            sm:h-7
                        "

                        variant="strong"
                    />

                    <SkeletonBlock
                        className="
                            h-3 w-[65%]

                            max-w-[300px]
                        "

                        variant="subtle"
                    />
                </div>
            </div>

            {/* HERO ACTIONS */}

            <div
                className="
                    flex w-full min-w-0

                    items-center gap-2

                    sm:w-auto
                "
            >
                <SkeletonBlock
                    className="
                        h-11 min-w-0 flex-1

                        rounded-xl

                        sm:w-28 sm:flex-none
                    "
                />

                <SkeletonBlock
                    className="
                        h-11 min-w-0 flex-[1.4]

                        rounded-xl

                        sm:w-40 sm:flex-none
                    "

                    variant="strong"
                />
            </div>
        </div>
    </div>
));

FeedbackHeroSkeleton.displayName =
    "FeedbackHeroSkeleton";


// =========================================================
// FEEDBACK TAB SKELETON
// =========================================================

const FeedbackTabsSkeleton = memo(() => (
    <div
        aria-hidden="true"

        className={`
            ${SKELETON_SURFACE}

            flex items-center gap-1.5

            p-1.5
        `}
    >
        {Array.from(
            { length: 2 },

            (_, index) => (
                <div
                    key={`feedback-tab-${index}`}

                    className="
                        flex min-h-10 min-w-0 flex-1

                        items-center justify-center gap-2

                        rounded-lg

                        bg-slate-50

                        px-2

                        dark:bg-white/[0.025]
                    "
                >
                    <SkeletonBlock
                        className="h-3.5 w-3.5"
                    />

                    <SkeletonBlock
                        className="h-2.5 w-28"
                    />
                </div>
            )
        )}
    </div>
));

FeedbackTabsSkeleton.displayName =
    "FeedbackTabsSkeleton";


// =========================================================
// SECTION HEADER SKELETON
// =========================================================

const SectionHeaderSkeleton = memo(({
    showFilters = false,
}) => (
    <div
        aria-hidden="true"

        className={`
            ${SKELETON_SURFACE}

            p-3 sm:p-3.5
        `}
    >
        {/* SECTION TITLE */}

        <div
            className="
                flex min-w-0

                items-center gap-2.5
            "
        >
            <SkeletonBlock
                className="
                    h-9 w-9

                    rounded-xl
                "
            />

            <div
                className="
                    flex min-w-0 flex-1

                    flex-col gap-1.5
                "
            >
                <SkeletonBlock
                    className="h-2 w-24"

                    variant="subtle"
                />

                <SkeletonBlock
                    className="h-4 w-48"

                    variant="strong"
                />
            </div>

            {!showFilters && (
                <SkeletonBlock
                    className="h-8 w-16 rounded-lg"
                />
            )}
        </div>

        {/* FILTERS / DESCRIPTION */}

        <div
            className="
                mt-3

                border-t border-slate-200

                pt-3

                dark:border-white/[0.07]
            "
        >
            {showFilters ? (
                <>
                    <SkeletonBlock
                        className="mb-2 h-2.5 w-32"
                    />

                    <div
                        className="
                            flex min-w-0

                            flex-wrap items-center

                            gap-1.5
                        "
                    >
                        {Array.from(
                            { length: 5 },

                            (_, index) => (
                                <SkeletonBlock
                                    key={`status-filter-${index}`}

                                    className="
                                        h-9 w-[82px]

                                        rounded-lg
                                    "
                                />
                            )
                        )}
                    </div>

                    <div
                        className="
                            mt-3

                            rounded-lg

                            border border-slate-200/70

                            p-2.5

                            dark:border-white/[0.05]
                        "
                    >
                        <div
                            className="
                                flex min-w-0

                                items-start gap-2
                            "
                        >
                            <SkeletonBlock
                                className="h-4 w-4"
                            />

                            <div
                                className="
                                    min-w-0 flex-1

                                    space-y-2
                                "
                            >
                                <SkeletonBlock
                                    className="h-2.5 w-full"
                                />

                                <SkeletonBlock
                                    className="h-2.5 w-[60%]"
                                />
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <SkeletonBlock
                    className="h-2.5 w-[85%]"
                />
            )}
        </div>
    </div>
));

SectionHeaderSkeleton.displayName =
    "SectionHeaderSkeleton";


// =========================================================
// FULL FEEDBACK PAGE SKELETON
//
// Existing default export preserved.
//
// Existing prop:
// - showPrivate
//
// Matches the planned Dashboard V2 layout:
// - Compact hero
// - 320px sidebar
// - Main content
// - Tabs
// - Single-column card list
//
// No local background.
// Global Winter Background is managed by App.jsx.
// =========================================================

const FeedbackSkeleton = ({
    showPrivate = false,
}) => {
    const privateVisible =
        Boolean(showPrivate);

    return (
        <main
            aria-busy="true"

            aria-label="Feedback sahifasi yuklanmoqda"

            className="
                relative isolate z-10

                min-h-screen

                w-full min-w-0

                overflow-x-clip

                bg-transparent

                px-3 pt-3 pb-8

                font-sans

                sm:px-4 sm:pt-4 sm:pb-10

                lg:px-6 lg:pt-5

                2xl:px-8

                dark:bg-transparent
            "
        >
            <div
                className="
                    relative

                    mx-auto

                    flex w-full min-w-0

                    max-w-7xl

                    flex-col gap-3

                    lg:gap-4
                "
            >
                {/* ======================================== */}
                {/* HERO LOADING                             */}
                {/* ======================================== */}

                <FeedbackHeroSkeleton />


                {/* ======================================== */}
                {/* DASHBOARD LAYOUT                         */}
                {/* ======================================== */}

                <div
                    className={`
                        grid w-full min-w-0

                        grid-cols-1

                        items-start gap-3

                        lg:gap-4

                        ${
                            privateVisible
                                ? "lg:grid-cols-[320px_minmax(0,1fr)]"
                                : ""
                        }
                    `}
                >
                    {/* ==================================== */}
                    {/* PERSONAL STATISTICS                  */}
                    {/* ==================================== */}

                    {privateVisible && (
                        <aside
                            aria-label="Feedback statistikasi"

                            className="
                                w-full min-w-0
                            "
                        >
                            <FeedbackStatsSection
                                stats={null}

                                isLoading
                            />
                        </aside>
                    )}


                    {/* ==================================== */}
                    {/* MAIN FEEDBACK CONTENT                */}
                    {/* ==================================== */}

                    <section
                        aria-label="Feedback ro‘yxati yuklanmoqda"

                        className="
                            flex w-full min-w-0

                            flex-col gap-3
                        "
                    >
                        {/* TABS */}

                        {privateVisible && (
                            <FeedbackTabsSkeleton />
                        )}

                        {/* SECTION HEADER */}

                        <SectionHeaderSkeleton
                            showFilters={privateVisible}
                        />

                        {/* FEEDBACK CARDS */}

                        <FeedbackListSkeleton
                            count={4}

                            showStatus={privateVisible}

                            showActions={privateVisible}
                        />
                    </section>
                </div>
            </div>
        </main>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackSkeleton);

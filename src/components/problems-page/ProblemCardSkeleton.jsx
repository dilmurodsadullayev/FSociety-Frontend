
// src/components/problems-page/ProblemCardSkeleton.jsx

import React, { memo } from "react";

import {
    PROBLEM_CARD_STYLES,
} from "../problem-card/problemCardConfig";


// =========================================================
// BASE SKELETON BLOCK
// =========================================================

const SkeletonBlock = memo(({
    className = "",
    variant = "default",
}) => {

    const background =

        variant === "strong"

            ? `
                bg-slate-300/75

                dark:bg-white/[0.10]
            `

            : variant === "subtle"

                ? `
                    bg-slate-200/60

                    dark:bg-white/[0.05]
                `

                : `
                    bg-slate-200/90

                    dark:bg-white/[0.07]
                `;

    return (
        <div
            aria-hidden="true"

            className={`
                max-w-full shrink-0

                ${background}

                ${className}
            `}
        />
    );
});

SkeletonBlock.displayName =
    "SkeletonBlock";


// =========================================================
// AUTHOR SKELETON
// =========================================================

const AuthorSkeleton = memo(() => (
    <div
        className="
            flex min-w-[135px] flex-1

            items-center gap-1.5

            sm:gap-2
        "
    >

        {/* AVATAR FRAME CONTAINER */}

        <div
            className="
                relative inline-flex

                h-14 w-14

                shrink-0 items-center justify-center

                sm:h-[60px]

                sm:w-[60px]
            "
        >

            {/* PROFILE FRAME */}

            <div
                className="
                    absolute inset-1.5

                    rounded-2xl

                    border border-slate-200

                    dark:border-white/[0.05]
                "
            />


            {/* AVATAR */}

            <SkeletonBlock

                className="
                    h-9 w-9

                    rounded-xl

                    sm:h-10 sm:w-10
                "

                variant="strong"
            />


            {/* STATUS DOT */}

            <SkeletonBlock

                className="
                    absolute bottom-0.5 right-0.5

                    h-3 w-3

                    rounded-full

                    border-2 border-white

                    dark:border-[#0e1625]
                "
            />

        </div>


        {/* AUTHOR INFORMATION */}

        <div
            className="
                flex min-w-0 flex-1

                flex-col gap-1.5
            "
        >

            <SkeletonBlock

                className="
                    h-3 w-24

                    rounded-md
                "

                variant="strong"
            />

            <SkeletonBlock

                className="
                    h-2.5 w-32

                    rounded-md
                "

                variant="subtle"
            />

        </div>

    </div>
));

AuthorSkeleton.displayName =
    "AuthorSkeleton";


// =========================================================
// HEADER SKELETON
// =========================================================

const HeaderSkeleton = memo(() => (
    <div
        className="
            mb-2.5

            flex w-full min-w-0

            flex-wrap items-center

            justify-between

            gap-x-2 gap-y-1.5
        "
    >

        <AuthorSkeleton />


        {/* STATUS BADGE */}

        <SkeletonBlock

            className="
                h-6 w-[82px]

                rounded-md
            "
        />

    </div>
));

HeaderSkeleton.displayName =
    "HeaderSkeleton";


// =========================================================
// TICKET SKELETON
// =========================================================

const TicketSkeleton = memo(() => (
    <div
        className="
            mb-2

            flex w-full min-w-0

            flex-wrap items-center

            justify-between gap-1.5
        "
    >

        {/* TICKET LABEL */}

        <SkeletonBlock

            className="
                h-6 w-28

                rounded-md
            "

            variant="subtle"
        />


        {/* PROBLEM ID */}

        <SkeletonBlock

            className="
                h-[22px] w-9

                rounded-md
            "
        />

    </div>
));

TicketSkeleton.displayName =
    "TicketSkeleton";


// =========================================================
// TITLE SKELETON
// =========================================================

const TitleSkeleton = memo(() => (
    <div
        className="
            mb-2.5

            flex min-w-0

            flex-col gap-1.5

            py-0.5
        "
    >

        <SkeletonBlock

            className="
                h-[14px] w-[85%]

                rounded-md
            "

            variant="strong"
        />

        <SkeletonBlock

            className="
                h-[14px] w-[55%]

                rounded-md
            "
        />

    </div>
));

TitleSkeleton.displayName =
    "TitleSkeleton";


// =========================================================
// PRIORITY SKELETON
// =========================================================

const PrioritySkeleton = memo(() => (
    <div
        className="
            mb-2.5

            flex w-full min-w-0

            flex-wrap items-center

            gap-1.5
        "
    >

        {/* URGENT */}

        <SkeletonBlock

            className="
                h-6 w-14

                rounded-md
            "
        />


        {/* FCOIN */}

        <SkeletonBlock

            className="
                h-6 w-[72px]

                rounded-md
            "
        />


        {/* DEADLINE */}

        <SkeletonBlock

            className="
                h-6 w-[86px]

                rounded-md
            "

            variant="subtle"
        />

    </div>
));

PrioritySkeleton.displayName =
    "PrioritySkeleton";


// =========================================================
// STACK ROW SKELETON
// =========================================================

const StackRowSkeleton = memo(({
    technology = false,
}) => (
    <div
        className="
            grid w-full min-w-0

            grid-cols-[48px_minmax(0,1fr)]

            items-start gap-1.5
        "
    >

        {/* CATEGORY LABEL */}

        <div
            className="
                flex min-h-6 min-w-0

                items-center gap-1
            "
        >

            <SkeletonBlock

                className="
                    h-3 w-3

                    rounded-sm
                "

                variant="subtle"
            />

            <SkeletonBlock

                className="
                    h-2 w-5

                    rounded-sm
                "
            />

        </div>


        {/* STACK BADGES */}

        <div
            className="
                flex min-h-6 min-w-0

                flex-wrap items-center

                gap-1
            "
        >

            <SkeletonBlock

                className="
                    h-6 w-14

                    rounded-md
                "
            />

            <SkeletonBlock

                className="
                    h-6 w-16

                    rounded-md
                "
            />

            {technology && (
                <SkeletonBlock

                    className="
                        h-6 w-10

                        rounded-md
                    "

                    variant="subtle"
                />
            )}

        </div>

    </div>
));

StackRowSkeleton.displayName =
    "StackRowSkeleton";


// =========================================================
// STACK SKELETON
// =========================================================

const StackSkeleton = memo(() => (
    <div
        className="
            mb-2

            flex w-full min-w-0

            flex-col gap-1.5

            border-t border-slate-100

            pt-2

            dark:border-white/[0.06]
        "
    >

        {/* PROGRAMMING LANGUAGES */}

        <StackRowSkeleton />


        {/* TECHNOLOGIES */}

        <StackRowSkeleton
            technology
        />

    </div>
));

StackSkeleton.displayName =
    "StackSkeleton";


// =========================================================
// FOOTER SKELETON
// =========================================================

const FooterSkeleton = memo(() => (
    <div
        className="
            mt-auto

            w-full min-w-0

            border-t border-slate-200

            pt-2.5

            dark:border-white/[0.08]
        "
    >

        <div
            className="
                flex w-full min-w-0

                flex-wrap items-center

                justify-between gap-1.5
            "
        >

            {/* STATISTICS */}

            <div
                className="
                    flex min-w-0

                    flex-wrap items-center

                    gap-1
                "
            >

                {Array.from(
                    { length: 3 },

                    (_, index) => (

                        <SkeletonBlock

                            key={`stat-${index}`}

                            className="
                                h-7 w-10

                                rounded-md
                            "
                        />
                    )
                )}

            </div>


            {/* ACTION */}

            <SkeletonBlock

                className="
                    h-8 min-w-0

                    flex-[1_1_120px]

                    rounded-lg
                "

                variant="strong"
            />

        </div>

    </div>
));

FooterSkeleton.displayName =
    "FooterSkeleton";


// =========================================================
// FSOCIETY — COMPACT PROBLEM CARD SKELETON
//
// Matches:
// - ProblemCard
// - ProblemCardHeader
// - ProblemCardPriority
// - ProblemCardStack
// - ProblemCardFooter
//
// Shared body padding.
// No fixed minimum card height.
// No timers.
// No API requests.
// Reduced motion support.
// =========================================================

const ProblemCardSkeleton = () => {

    return (
        <div
            aria-hidden="true"

            className="
                relative isolate

                h-full w-full min-w-0

                overflow-hidden

                rounded-2xl

                border border-slate-200/90

                bg-white/95

                shadow-[0_4px_20px_rgba(15,23,42,0.04)]

                animate-pulse

                motion-reduce:animate-none

                dark:border-white/[0.09]

                dark:bg-[#0e1625]/95

                dark:shadow-[0_6px_24px_rgba(0,0,0,0.14)]
            "
        >

            {/* ============================================ */}
            {/* TOP ACCENT                                   */}
            {/* ============================================ */}

            <div
                className="
                    pointer-events-none

                    absolute inset-x-0 top-0

                    h-[2px]

                    bg-gradient-to-r

                    from-indigo-400/40

                    via-cyan-400/20

                    to-transparent

                    dark:from-indigo-400/25
                "
            />


            {/* ============================================ */}
            {/* CARD BODY                                    */}
            {/* ============================================ */}

            <div
                className={`
                    ${PROBLEM_CARD_STYLES.body}
                `}
            >

                {/* AUTHOR + STATUS */}

                <HeaderSkeleton />


                {/* TICKET + ID */}

                <TicketSkeleton />


                {/* TITLE */}

                <TitleSkeleton />


                {/* URGENT + FCOIN + DEADLINE */}

                <PrioritySkeleton />


                {/* LANGUAGES + TECHNOLOGIES */}

                <StackSkeleton />


                {/* FLEXIBLE SPACING */}

                <div
                    className="
                        min-h-2 flex-1
                    "
                />


                {/* STATISTICS + CTA */}

                <FooterSkeleton />

            </div>

        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemCardSkeleton);

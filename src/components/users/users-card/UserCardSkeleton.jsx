// src/components/users/users-card/UserCardSkeleton.jsx

import React, { memo } from "react";


// =========================================================
// SKELETON BLOCK
// =========================================================

const Block = ({
    className = "",
}) => (

    <div

        aria-hidden="true"

        className={`
            bg-slate-200

            dark:bg-white/[0.08]

            ${className}
        `}
    />
);


// =========================================================
// POSITION AND PROFILE SKELETON
// =========================================================

const PositionSkeleton = () => (

    <div
        className="
            flex min-h-8 min-w-0
            items-center justify-between
            gap-2
        "
    >

        {/* POSITION BADGE */}

        <Block
            className="
                h-[23px] w-11

                shrink-0

                rounded-lg
            "
        />


        {/* PROFILE LINK */}

        <Block
            className="
                h-5 w-14

                shrink-0

                rounded-md
            "
        />

    </div>
);


// =========================================================
// USER IDENTITY SKELETON
// =========================================================

const IdentitySkeleton = () => (

    <div
        className="
            flex min-h-[72px] min-w-0
            items-center gap-2
        "
    >

        {/* AVATAR */}

        <div
            className="
                relative flex shrink-0
                items-center justify-center

                p-2
            "
        >
            <Block
                className="
                    h-12 w-12

                    rounded-full

                    sm:h-14 sm:w-14
                "
            />
        </div>


        {/* USER INFORMATION */}

        <div className="min-w-0 flex-1">

            {/* USERNAME */}

            <Block
                className="
                    h-3.5 w-4/5
                    max-w-[145px]

                    rounded
                "
            />


            {/* FULL NAME */}

            <Block
                className="
                    mt-1.5

                    h-2.5 w-3/5
                    max-w-[115px]

                    rounded
                "
            />


            {/* SKILL LEVEL AND MEMBER */}

            <div
                className="
                    mt-1.5 flex min-w-0
                    items-center gap-1
                "
            >
                <Block
                    className="
                        h-[17px] w-[76px]
                        min-w-0

                        rounded-md
                    "
                />

                <Block
                    className="
                        h-[17px] w-12
                        min-w-0

                        rounded-md
                    "
                />
            </div>
        </div>
    </div>
);


// =========================================================
// INDIVIDUAL STAT SKELETON
//
// Matches UserCardStats.jsx StatItem.
//
// - Compact icon
// - Numeric value
// - Statistic label
// - Dark / Light Mode
// - Five-column layout compatibility
// =========================================================

const StatSkeleton = () => (

    <div
        className="
            flex min-w-0 flex-col
            items-center justify-center

            overflow-hidden

            rounded-lg

            border border-slate-200/80

            bg-slate-50/70

            px-0.5 py-2
            sm:px-1

            dark:border-white/[0.06]
            dark:bg-white/[0.025]
        "
    >

        {/* STAT ICON */}

        <Block
            className="
                mb-1

                h-4 w-4

                shrink-0

                rounded
            "
        />


        {/* STAT VALUE */}

        <Block
            className="
                h-3.5 w-6
                max-w-full

                rounded

                sm:h-4
            "
        />


        {/* STAT LABEL */}

        <Block
            className="
                mt-1

                h-2.5 w-4/5
                max-w-[45px]

                rounded
            "
        />
    </div>
);


// =========================================================
// STATISTICS GRID SKELETON
//
// Five statistics:
//
// 1. Rating
// 2. FCoin
// 3. Problems
// 4. Projects
// 5. Completed Assignments
//
// Matches the actual UserCardStats component.
//
// =========================================================

const StatsSkeleton = () => (

    <div
        className="
            min-w-0

            border-t
            border-slate-200/80

            pt-2.5

            dark:border-white/[0.07]
        "
    >

        <div
            className="
                grid min-w-0
                grid-cols-5

                gap-1
                sm:gap-1.5
            "
        >
            {Array.from(
                { length: 5 },
                (_, index) => (

                    <StatSkeleton
                        key={index}
                    />
                )
            )}
        </div>

    </div>
);


// =========================================================
// SKILLS SKELETON
// =========================================================

const SkillsSkeleton = () => (

    <div
        className="
            mt-auto min-w-0

            border-t
            border-slate-200/80

            pt-2

            dark:border-white/[0.07]
        "
    >

        <div
            className="
                flex min-h-6 min-w-0
                items-center gap-1
            "
        >

            <Block
                className="
                    h-6 w-14 min-w-0

                    rounded-md
                "
            />

            <Block
                className="
                    h-6 w-12 min-w-0

                    rounded-md
                "
            />

            <Block
                className="
                    h-6 w-11 min-w-0

                    rounded-md
                "
            />

            <Block
                className="
                    h-6 w-7 shrink-0

                    rounded-md
                "
            />

        </div>
    </div>
);


// =========================================================
// FSOCIETY — COMPACT USER CARD SKELETON
// =========================================================
//
// Matches the actual UserCard structure:
//
// - Position and profile link
// - Framed avatar space
// - User identity
// - Five statistics
// - Completed assignments statistic
// - Compact skills
//
// Features:
//
// - Responsive compact layout
// - Dark / Light Mode
// - Accessible loading state
// - Reduced motion support
// - Consistent spacing
// - Five-column statistics grid
//
// All original skeleton sections are preserved.
//
// =========================================================

const UserCardSkeleton = () => (

    <article

        role="status"

        aria-busy="true"

        aria-label="Foydalanuvchi kartasi yuklanmoqda"

        className="
            relative isolate

            flex h-full min-w-0
            flex-col

            overflow-hidden

            rounded-2xl

            border border-slate-200

            bg-white/95

            p-3 sm:p-3.5

            shadow-[0_6px_24px_rgba(15,23,42,0.045)]

            dark:border-white/[0.09]
            dark:bg-[#0e1625]/95

            dark:shadow-[0_8px_28px_rgba(0,0,0,0.18)]
        "
    >

        {/* ACCESSIBLE LOADING TEXT */}

        <span className="sr-only">
            Foydalanuvchi yuklanmoqda.
        </span>


        {/* SKELETON CONTENT */}

        <div
            aria-hidden="true"

            className="
                flex h-full min-w-0
                flex-col gap-2.5

                animate-pulse

                motion-reduce:animate-none
            "
        >

            <PositionSkeleton />

            <IdentitySkeleton />

            <StatsSkeleton />

            <SkillsSkeleton />

        </div>

    </article>
);


// =========================================================
// EXPORT
// =========================================================

export default memo(UserCardSkeleton);
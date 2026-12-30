// src/components/users/users-card/UserCard.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    Crown,
    Hash,
    UserRound,
    Star,
    Coins,
    ClipboardCheck,
} from "lucide-react";

import {
    USER_ORDERING,
} from "../../../services/user";

import {
    getUserDisplayName,
    getUserProfileUrl,
} from "./userCardHelpers";

import UserCardSkeleton from "./UserCardSkeleton";
import UserCardHeader from "./UserCardHeader";
import UserCardStats from "./UserCardStats";
import UserCardSkills from "./UserCardSkills";


// =========================================================
// FSOCIETY — USER CARD
// =========================================================
//
// Features:
//
// - Global position numbering
// - Rating leaderboard
// - FCoin leaderboard
// - Completed assignments leaderboard
// - Gold, silver and bronze rank styles
// - Active leaderboard indicator
// - Public avatar frame support
// - User profile navigation
// - User statistics
// - User skills
// - Skeleton loading
// - Light and dark mode
// - Responsive card layout
//
// =========================================================


// =========================================================
// CARD BASE STYLE
// =========================================================

const CARD_CLASS = `
    group relative isolate

    flex h-full min-w-0 flex-col

    overflow-hidden rounded-2xl

    border bg-white/95

    p-3 sm:p-3.5

    shadow-[0_6px_24px_rgba(15,23,42,0.045)]

    transition-all duration-300

    hover:-translate-y-0.5

    hover:shadow-[0_12px_30px_rgba(79,70,229,0.10)]

    dark:bg-[#0e1625]/95

    dark:shadow-[0_8px_28px_rgba(0,0,0,0.18)]

    motion-reduce:transform-none

    motion-reduce:transition-none
`;


// =========================================================
// POSITION STYLES
// =========================================================

const POSITION_STYLES = {

    // =====================================================
    // FIRST POSITION — GOLD
    // =====================================================

    first: {

        card: `
            border-amber-300/80

            hover:border-amber-400

            dark:border-amber-400/40
            dark:hover:border-amber-400/70
        `,

        badge: `
            border-amber-200
            bg-amber-50
            text-amber-700

            dark:border-amber-400/20
            dark:bg-amber-400/[0.10]
            dark:text-amber-300
        `,

        glow: `
            bg-amber-400/[0.07]

            dark:bg-amber-400/[0.09]
        `,

        Icon: Crown,

    },

    // =====================================================
    // SECOND POSITION — SILVER
    // =====================================================

    second: {

        card: `
            border-slate-300

            hover:border-slate-400

            dark:border-slate-400/30
            dark:hover:border-slate-300/50
        `,

        badge: `
            border-slate-200
            bg-slate-100
            text-slate-600

            dark:border-slate-400/20
            dark:bg-slate-400/[0.09]
            dark:text-slate-300
        `,

        glow: `
            bg-slate-400/[0.06]

            dark:bg-slate-300/[0.05]
        `,

        Icon: Crown,

    },

    // =====================================================
    // THIRD POSITION — BRONZE
    // =====================================================

    third: {

        card: `
            border-orange-200

            hover:border-orange-400

            dark:border-orange-400/25
            dark:hover:border-orange-400/50
        `,

        badge: `
            border-orange-200
            bg-orange-50
            text-orange-700

            dark:border-orange-400/20
            dark:bg-orange-400/[0.08]
            dark:text-orange-300
        `,

        glow: `
            bg-orange-400/[0.06]

            dark:bg-orange-400/[0.06]
        `,

        Icon: Crown,

    },

    // =====================================================
    // STANDARD POSITION
    // =====================================================

    normal: {

        card: `
            border-slate-200

            hover:border-indigo-300

            dark:border-white/[0.09]
            dark:hover:border-indigo-400/35
        `,

        badge: `
            border-indigo-200
            bg-indigo-50
            text-indigo-600

            dark:border-indigo-400/15
            dark:bg-indigo-400/[0.08]
            dark:text-indigo-300
        `,

        glow: `
            bg-indigo-500/[0.05]

            dark:bg-indigo-400/[0.06]
        `,

        Icon: Hash,

    },

};


// =========================================================
// LEADERBOARD MODE CONFIGURATION
// =========================================================
//
// Only competitive descending ranking modes
// display a leaderboard indicator.
//
// Newest users and search results keep
// standard position badges.
//
// =========================================================

const RANKING_MODE_STYLES = {

    // =====================================================
    // RATING LEADERBOARD
    // =====================================================

    [USER_ORDERING.RATING_DESC]: {

        label: "Reyting",

        title: "Umumiy reyting bo‘yicha",

        Icon: Star,

        text: `
            text-indigo-600

            dark:text-indigo-300
        `,

    },

    // =====================================================
    // FCOIN LEADERBOARD
    // =====================================================

    [USER_ORDERING.COIN_DESC]: {

        label: "FCoin",

        title: "FCoin miqdori bo‘yicha",

        Icon: Coins,

        text: `
            text-amber-700

            dark:text-amber-300
        `,

    },

    // =====================================================
    // ASSIGNMENT LEADERBOARD
    // =====================================================

    [USER_ORDERING.ASSIGNMENTS_DESC]: {

        label: "Topshiriq",

        title: "Tasdiqlangan topshiriqlar bo‘yicha",

        Icon: ClipboardCheck,

        text: `
            text-emerald-700

            dark:text-emerald-300
        `,

    },

};


// =========================================================
// RESOLVE POSITION STYLE
// =========================================================

const getPositionStyle = (
    position,
    highlightRank
) => {

    if (!highlightRank) {

        return POSITION_STYLES.normal;

    }

    switch (position) {

        case 1:

            return POSITION_STYLES.first;

        case 2:

            return POSITION_STYLES.second;

        case 3:

            return POSITION_STYLES.third;

        default:

            return POSITION_STYLES.normal;

    }

};


// =========================================================
// RESOLVE RANKING MODE
// =========================================================

const getRankingModeStyle = (
    rankingMode,
    highlightRank
) => {

    if (!highlightRank || !rankingMode) {

        return null;

    }

    if (

        !Object.prototype.hasOwnProperty.call(

            RANKING_MODE_STYLES,

            rankingMode

        )

    ) {

        return null;

    }

    return RANKING_MODE_STYLES[rankingMode];

};


// =========================================================
// NORMALIZE POSITION
// =========================================================

const getUserPosition = (index) => {

    const parsedIndex = Number(index);

    if (

        !Number.isFinite(parsedIndex) ||

        !Number.isSafeInteger(
            Math.floor(parsedIndex)
        ) ||

        parsedIndex >= Number.MAX_SAFE_INTEGER

    ) {

        return 1;

    }

    return Math.max(

        0,

        Math.floor(parsedIndex)

    ) + 1;

};


// =========================================================
// USER POSITION BADGE
// =========================================================

const UserPositionBadge = memo(({
    position,
    positionStyle,
    rankingStyle,
}) => {

    // =====================================================
    // POSITION LABEL
    // =====================================================

    const positionLabel = String(position)

        .padStart(2, "0");


    // =====================================================
    // POSITION ICON
    // =====================================================

    const PositionIcon = positionStyle.Icon;


    // =====================================================
    // ACTIVE RANKING ICON
    // =====================================================

    const RankingIcon = rankingStyle?.Icon;


    // =====================================================
    // ACCESSIBLE TITLE
    // =====================================================

    const title = rankingStyle

        ? `${rankingStyle.title} ${position}-o‘rin`

        : `Ro‘yxatdagi o‘rni: ${position}`;


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <span

            aria-label={title}

            title={title}

            className={`
                inline-flex min-w-0
                items-center gap-1.5

                rounded-lg border

                px-2 py-1

                font-mono text-[10px]
                font-black leading-none
                tabular-nums

                ${positionStyle.badge}
            `}
        >

            {/* POSITION ICON */}

            <PositionIcon

                size={12}

                strokeWidth={2}

                aria-hidden="true"

                className="shrink-0"

            />


            {/* GLOBAL POSITION */}

            <span className="shrink-0">

                #{positionLabel}

            </span>


            {/* ACTIVE LEADERBOARD MODE */}

            {rankingStyle && RankingIcon && (

                <>

                    <span

                        aria-hidden="true"

                        className="
                            h-3 w-px shrink-0
                            bg-current opacity-20
                        "

                    />

                    <span

                        className={`
                            inline-flex min-w-0
                            items-center gap-1

                            font-sans text-[10px]
                            font-semibold

                            ${rankingStyle.text}
                        `}

                    >

                        <RankingIcon

                            size={11}

                            strokeWidth={2}

                            aria-hidden="true"

                            className="shrink-0"

                        />

                        <span className="truncate">

                            {rankingStyle.label}

                        </span>

                    </span>

                </>

            )}

        </span>

    );

});

UserPositionBadge.displayName = "UserPositionBadge";


// =========================================================
// USER PROFILE LINK
// =========================================================

const UserProfileAction = memo(({
    username,
    profileUrl,
}) => {

    // =====================================================
    // MISSING PROFILE URL
    // =====================================================

    if (!profileUrl) {

        return (

            <span

                className="
                    inline-flex shrink-0 items-center
                    gap-1.5

                    text-[10px]
                    font-medium

                    text-slate-400

                    dark:text-slate-500
                "

            >

                <UserRound

                    size={13}

                    aria-hidden="true"

                />

                Profil mavjud emas

            </span>

        );

    }


    // =====================================================
    // PROFILE NAVIGATION
    // =====================================================

    return (

        <Link

            to={profileUrl}

            aria-label={`${username} profilini ko‘rish`}

            title="Profilni ko‘rish"

            className="
                inline-flex min-h-8

                shrink-0 items-center
                justify-center gap-1.5

                rounded-lg

                border border-transparent
                px-2 py-1.5

                text-[11px] font-semibold
                text-slate-500

                transition-colors

                hover:border-indigo-200
                hover:bg-indigo-50
                hover:text-indigo-600

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-indigo-500

                dark:text-slate-400
                dark:hover:border-indigo-400/20
                dark:hover:bg-indigo-400/[0.08]
                dark:hover:text-indigo-300

                motion-reduce:transition-none
            "

        >

            Profil

            <ArrowUpRight

                size={14}

                strokeWidth={2}

                aria-hidden="true"

                className="
                    transition-transform

                    group-hover:-translate-y-0.5
                    group-hover:translate-x-0.5

                    motion-reduce:transform-none
                    motion-reduce:transition-none
                "

            />

        </Link>

    );

});

UserProfileAction.displayName = "UserProfileAction";


// =========================================================
// USER CARD
// =========================================================

const UserCard = ({
    user,
    isLoading = false,
    index = 0,
    highlightRank = false,
    rankingMode = null,
}) => {

    // =====================================================
    // LOADING STATE
    // =====================================================

    if (isLoading) {

        return <UserCardSkeleton />;

    }


    // =====================================================
    // VALIDATE USER
    // =====================================================

    if (

        !user ||

        typeof user !== "object" ||

        Array.isArray(user)

    ) {

        return null;

    }


    // =====================================================
    // USER INFORMATION
    // =====================================================

    const username = getUserDisplayName(user);

    const profileUrl = getUserProfileUrl(user);


    // =====================================================
    // GLOBAL POSITION
    // =====================================================

    const position = getUserPosition(index);


    // =====================================================
    // POSITION APPEARANCE
    // =====================================================

    const positionStyle = getPositionStyle(

        position,

        highlightRank

    );


    // =====================================================
    // ACTIVE LEADERBOARD
    // =====================================================

    const rankingStyle = getRankingModeStyle(

        rankingMode,

        highlightRank

    );


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <article

            className={`
                ${CARD_CLASS}
                ${positionStyle.card}
            `}

            data-ranking-mode={
                rankingStyle
                    ? rankingMode
                    : undefined
            }

        >

            {/* ============================================ */}
            {/* AMBIENT CARD GLOW                            */}
            {/* ============================================ */}

            <div

                aria-hidden="true"

                className={`
                    pointer-events-none absolute

                    -right-14 -top-20

                    h-44 w-44 rounded-full

                    blur-[65px]

                    ${positionStyle.glow}
                `}

            />


            {/* ============================================ */}
            {/* CARD CONTENT                                 */}
            {/* ============================================ */}

            <div

                className="
                    relative flex h-full min-w-0

                    flex-col gap-2.5
                "

            >

                {/* ======================================== */}
                {/* POSITION AND PROFILE ACTION              */}
                {/* ======================================== */}

                <div

                    className="
                        flex min-w-0 items-center

                        justify-between gap-2
                    "

                >

                    <UserPositionBadge

                        position={position}

                        positionStyle={positionStyle}

                        rankingStyle={rankingStyle}

                    />

                    <UserProfileAction

                        username={username}

                        profileUrl={profileUrl}

                    />

                </div>


                {/* ======================================== */}
                {/* USER IDENTITY                            */}
                {/* ======================================== */}

                <div className="min-w-0">

                    <UserCardHeader

                        user={user}

                    />

                </div>


                {/* ======================================== */}
                {/* STATISTICS                               */}
                {/* ======================================== */}

                <div

                    className="
                        min-w-0

                        border-t border-slate-200/80

                        pt-2.5

                        dark:border-white/[0.07]
                    "

                >

                    <UserCardStats

                        user={user}

                        rankingMode={
                            rankingStyle
                                ? rankingMode
                                : null
                        }

                    />

                </div>


                {/* ======================================== */}
                {/* SKILLS                                   */}
                {/* ======================================== */}

                <div className="mt-auto min-w-0">

                    <UserCardSkills

                        user={user}

                    />

                </div>

            </div>

        </article>

    );

};


// =========================================================
// EXPORT
// =========================================================

export default memo(UserCard);
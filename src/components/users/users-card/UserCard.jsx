
// src/components/users/users-card/UserCard.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    Crown,
    Hash,
    UserRound,
} from "lucide-react";

import {
    getUserDisplayName,
    getUserProfileUrl,
} from "./userCardHelpers";

import UserCardSkeleton from "./UserCardSkeleton";
import UserCardHeader from "./UserCardHeader";
import UserCardStats from "./UserCardStats";
import UserCardSkills from "./UserCardSkills";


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
// USER CARD
// =========================================================

const UserCard = ({
    user,
    isLoading = false,
    index = 0,
    highlightRank = false,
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

    if (!user || typeof user !== "object") {
        return null;
    }

    // =====================================================
    // USER INFORMATION
    // =====================================================

    const username = getUserDisplayName(user);

    const profileUrl = getUserProfileUrl(user);

    const parsedIndex = Number(index);

    const position = Number.isFinite(parsedIndex)

        ? Math.max(0, Math.floor(parsedIndex)) + 1

        : 1;

    const positionLabel = String(position).padStart(
        2,
        "0"
    );

    const positionStyle = getPositionStyle(
        position,
        highlightRank
    );

    const PositionIcon = positionStyle.Icon;

    return (
        <article
            className={`
                ${CARD_CLASS}
                ${positionStyle.card}
            `}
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
                    {/* POSITION BADGE */}

                    <span
                        aria-label={`Ro‘yxatdagi o‘rni: ${position}`}
                        title={`Ro‘yxatdagi o‘rni: ${position}`}
                        className={`
                            inline-flex shrink-0
                            items-center gap-1.5
                            rounded-lg border

                            px-2 py-1

                            font-mono text-[10px]
                            font-black leading-none
                            tabular-nums

                            ${positionStyle.badge}
                        `}
                    >
                        <PositionIcon
                            size={12}
                            strokeWidth={2}
                            aria-hidden="true"
                        />

                        #{positionLabel}
                    </span>

                    {/* COMPACT PROFILE LINK */}

                    {profileUrl ? (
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
                    ) : (
                        <span
                            className="
                                inline-flex items-center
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
                    )}
                </div>

                {/* ======================================== */}
                {/* USER IDENTITY                            */}
                {/* ======================================== */}

                <div className="min-w-0">
                    <UserCardHeader user={user} />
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
                    <UserCardStats user={user} />
                </div>

                {/* ======================================== */}
                {/* SKILLS                                   */}
                {/* ======================================== */}

                <div className="mt-auto min-w-0">
                    <UserCardSkills user={user} />
                </div>

            </div>
        </article>
    );
};

export default memo(UserCard);

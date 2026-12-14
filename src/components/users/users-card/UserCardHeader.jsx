
// src/components/users/users-card/UserCardHeader.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    UserRound,
} from "lucide-react";

import PublicFramedAvatar
    from "../../ui/PublicFramedAvatar";

import {
    getUserAvatarUrl,
    getUserDisplayName,
    getUserProfileUrl,
    getUserSkillLevel,
    isUserOnline,
} from "./userCardHelpers";


// =========================================================
// FSOCIETY — COMPACT USER CARD HEADER
// =========================================================
//
// Preserved:
//
// - Public equipped avatar frames
// - Shared public frame cache
// - FS Winter Royal 2027 alignment
// - Golden Root and other frames
// - Real profile image
// - Online indicator
// - Developer skill level
// - Member badge
// - Profile navigation
// - Dark / Light Mode
//
// =========================================================


// =========================================================
// SKILL LEVEL COLORS
// =========================================================

const SKILL_LEVEL_STYLES = {

    beginner: `
        border-emerald-200
        bg-emerald-50
        text-emerald-700

        dark:border-emerald-400/15
        dark:bg-emerald-400/[0.08]
        dark:text-emerald-300
    `,

    junior: `
        border-sky-200
        bg-sky-50
        text-sky-700

        dark:border-sky-400/15
        dark:bg-sky-400/[0.08]
        dark:text-sky-300
    `,

    intermediate: `
        border-indigo-200
        bg-indigo-50
        text-indigo-700

        dark:border-indigo-400/20
        dark:bg-indigo-400/[0.10]
        dark:text-indigo-300
    `,

    middle: `
        border-indigo-200
        bg-indigo-50
        text-indigo-700

        dark:border-indigo-400/20
        dark:bg-indigo-400/[0.10]
        dark:text-indigo-300
    `,

    senior: `
        border-violet-200
        bg-violet-50
        text-violet-700

        dark:border-violet-400/20
        dark:bg-violet-400/[0.10]
        dark:text-violet-300
    `,

    expert: `
        border-amber-200
        bg-amber-50
        text-amber-700

        dark:border-amber-400/20
        dark:bg-amber-400/[0.10]
        dark:text-amber-300
    `,

    default: `
        border-slate-200
        bg-slate-50
        text-slate-600

        dark:border-white/10
        dark:bg-white/[0.04]
        dark:text-slate-400
    `,
};


// =========================================================
// RESOLVE SKILL LEVEL STYLE
// =========================================================

const getSkillLevelStyle = (level) => {

    const key = String(level ?? "")
        .trim()
        .toLowerCase();

    return (
        SKILL_LEVEL_STYLES[key] ??
        SKILL_LEVEL_STYLES.default
    );
};


// =========================================================
// AVATAR SOURCE
// =========================================================
//
// PublicFramedAvatar owns:
//
// - Default image
// - Frame loading
// - Frame cache
// - Frame alignment
// - Equipment refresh
//
// =========================================================

const getPhotoSource = (user) => {

    const candidates = [

        user?.image?.url,
        user?.image,

        user?.avatar?.url,
        user?.avatar,

        user?.image_url,

        user?.profile_image?.url,
        user?.profile_image,

        user?.profile_photo?.url,
        user?.profile_photo,

        user?.photo?.url,
        user?.photo,
    ];

    const source = candidates.find(
        (value) =>
            typeof value === "string" &&
            value.trim().length > 0
    );

    return source

        ? getUserAvatarUrl(source.trim())

        : null;
};


// =========================================================
// FULL NAME
// =========================================================

const getFullName = (user) => {

    const direct =
        typeof user?.full_name === "string"

            ? user.full_name.trim()

            : "";

    if (direct) {
        return direct;
    }

    return [

        user?.first_name,

        user?.last_name,
    ]
        .filter(
            (part) =>
                typeof part === "string" &&
                part.trim()
        )

        .map(
            (part) => part.trim()
        )

        .join(" ");
};


// =========================================================
// USER CARD HEADER
// =========================================================

const UserCardHeader = ({ user }) => {

    // =====================================================
    // USER DATA
    // =====================================================

    const username = getUserDisplayName(user);

    const profileUrl = getUserProfileUrl(user);

    const skillLevel = getUserSkillLevel(user);

    const online = isUserOnline(user);

    const avatarUrl = getPhotoSource(user);

    const fullName = getFullName(user);

    const skillLevelStyle = getSkillLevelStyle(
        skillLevel
    );

    const realUsername =
        typeof user?.username === "string"

            ? user.username.trim()

            : "";

    const showFullName = Boolean(

        fullName &&

        fullName.toLowerCase() !==
            String(username).toLowerCase()
    );


    // =====================================================
    // FRAMED AVATAR
    // =====================================================
    //
    // Outer padding allows decorative frames to
    // extend outside the avatar image.
    //
    // Frame positioning remains inside
    // PublicFramedAvatar.
    //
    // =====================================================

    const avatar = (
        <span
            className="
                relative inline-flex
                shrink-0 items-center
                justify-center

                p-2
            "
        >
            {/* AMBIENT GLOW */}

            <span
                aria-hidden="true"
                className="
                    pointer-events-none
                    absolute inset-1

                    rounded-full

                    bg-indigo-400/10
                    blur-lg

                    dark:bg-cyan-400/[0.08]
                "
            />

            {/* REAL AVATAR AND EQUIPPED FRAME */}

            <PublicFramedAvatar

                username={realUsername}

                avatarUrl={avatarUrl}

                displayName={
                    fullName || username
                }

                className="
                    h-12 w-12
                    sm:h-14 sm:w-14
                "

                plainClassName="rounded-full"

                showFrame={
                    Boolean(realUsername)
                }

                loading="lazy"
            />

            {/* ONLINE INDICATOR */}

            {online && (
                <span
                    role="status"

                    aria-label="Foydalanuvchi online"

                    title="Online"

                    className="
                        absolute bottom-1
                        right-1 z-20

                        h-3 w-3

                        rounded-full

                        border-2 border-white
                        bg-emerald-500

                        shadow-[0_0_8px_rgba(16,185,129,0.4)]

                        dark:border-[#0e1625]
                    "
                />
            )}
        </span>
    );


    // =====================================================
    // USERNAME STYLES
    // =====================================================

    const usernameClass = `
        block min-w-0 truncate

        text-sm font-black
        leading-tight tracking-tight

        text-slate-900

        dark:text-white
    `;


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                flex min-h-[72px]
                min-w-0 items-center
                gap-2
            "
        >

            {/* ============================================ */}
            {/* AVATAR / PROFILE NAVIGATION                  */}
            {/* ============================================ */}

            {profileUrl ? (
                <Link
                    to={profileUrl}

                    title={`${username} profiliga o‘tish`}

                    aria-label={`${username} profiliga o‘tish`}

                    className="
                        relative shrink-0
                        rounded-full

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-indigo-500
                        focus-visible:ring-offset-2

                        dark:focus-visible:ring-offset-[#0e1625]
                    "
                >
                    {avatar}
                </Link>
            ) : (
                avatar
            )}


            {/* ============================================ */}
            {/* USER IDENTITY                                */}
            {/* ============================================ */}

            <div className="min-w-0 flex-1">

                {/* USERNAME */}

                {profileUrl ? (
                    <Link
                        to={profileUrl}

                        title={`@${username}`}

                        className={`
                            ${usernameClass}

                            transition-colors

                            hover:text-indigo-600
                            dark:hover:text-cyan-300

                            focus-visible:rounded-sm
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-indigo-500

                            motion-reduce:transition-none
                        `}
                    >
                        @{username}
                    </Link>
                ) : (
                    <h3
                        title={`@${username}`}
                        className={usernameClass}
                    >
                        @{username}
                    </h3>
                )}


                {/* FULL NAME */}

                {showFullName && (
                    <p
                        title={fullName}

                        className="
                            mt-1 truncate

                            text-[11px]
                            font-medium leading-tight

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        {fullName}
                    </p>
                )}


                {/* ======================================== */}
                {/* SKILL LEVEL AND MEMBER BADGE             */}
                {/* ======================================== */}

                <div
                    className="
                        mt-1.5 flex min-w-0
                        flex-wrap items-center gap-1
                    "
                >

                    {/* SKILL LEVEL */}

                    <span
                        title={skillLevel}

                        className={`
                            inline-flex max-w-full
                            items-center rounded-md
                            border

                            px-1.5 py-0.5

                            text-[9px]
                            font-extrabold
                            leading-tight

                            ${skillLevelStyle}
                        `}
                    >
                        <span
                            className="
                                max-w-[112px]
                                truncate uppercase
                            "
                        >
                            {skillLevel}
                        </span>
                    </span>


                    {/* MEMBER BADGE */}

                    <span
                        className="
                            inline-flex shrink-0
                            items-center gap-1

                            rounded-md
                            border border-slate-200
                            bg-slate-50

                            px-1.5 py-0.5

                            text-[9px]
                            font-semibold
                            leading-tight

                            text-slate-500

                            dark:border-white/[0.08]
                            dark:bg-white/[0.04]
                            dark:text-slate-400
                        "
                    >
                        <UserRound
                            size={10}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                        Member
                    </span>
                </div>
            </div>
        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(UserCardHeader);

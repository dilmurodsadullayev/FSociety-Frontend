// src/components/users/users-card/userCardHelpers.js

import DefaultUserImage
    from "../../../assests/userImage.jpeg";


// =========================================================
// FSOCIETY — USER CARD HELPERS
// =========================================================
//
// Responsibilities:
//
// - User avatar URL
// - Default avatar fallback
// - Username formatting
// - Profile URL
// - User skill level
// - Rating formatting
// - FCoin formatting
// - Online status
// - Assignment statistics
// - User skills normalization
// - Skill color configuration
//
// =========================================================


// =========================================================
// BACKEND URL
// =========================================================

const BACKEND_URL = (

    process.env.REACT_APP_BACKEND_URL ||

    "http://127.0.0.1:8000"

).replace(/\/+$/, "");


// =========================================================
// NORMALIZE NUMERIC VALUE
// =========================================================
//
// Missing or invalid values return null.
//
// A real zero remains zero.
//
// =========================================================

const normalizeNumericValue = (

    value

) => {

    if (

        value === null ||

        value === undefined ||

        (

            typeof value !== "number" &&

            typeof value !== "string"

        ) ||

        (

            typeof value === "string" &&

            !value.trim()

        )

    ) {

        return null;

    }

    const number = Number(value);

    return Number.isFinite(number)

        ? number

        : null;

};


// =========================================================
// NORMALIZE USER COUNT
// =========================================================
//
// Counts must be non-negative safe integers.
//
// Missing values must not be converted into
// fabricated zero values.
//
// =========================================================

export const normalizeUserCount = (

    value

) => {

    const number = normalizeNumericValue(

        value

    );

    if (

        number === null ||

        !Number.isSafeInteger(number) ||

        number < 0

    ) {

        return null;

    }

    return number;

};


// =========================================================
// USER AVATAR URL
// =========================================================

export const getUserAvatarUrl = (

    image

) => {

    // =====================================================
    // RESOLVE RAW IMAGE VALUE
    // =====================================================

    const raw =

        typeof image === "string"

            ? image

            : image?.url;


    // =====================================================
    // MISSING IMAGE
    // =====================================================

    if (

        typeof raw !== "string" ||

        !raw.trim()

    ) {

        return DefaultUserImage;

    }


    // =====================================================
    // NORMALIZE IMAGE URL
    // =====================================================

    const value = raw.trim();


    // =====================================================
    // ABSOLUTE URL
    // =====================================================

    if (/^https?:\/\//i.test(value)) {

        return value;

    }


    // =====================================================
    // UNSUPPORTED URL SCHEME
    // =====================================================
    //
    // Never pass unsupported URL schemes
    // to the image element.
    //
    // =====================================================

    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {

        return DefaultUserImage;

    }


    // =====================================================
    // RELATIVE BACKEND MEDIA URL
    // =====================================================

    try {

        const base = new URL(

            BACKEND_URL

        );

        return new URL(

            value.replace(/^\/+/, ""),

            `${base.origin}/`

        ).href;

    } catch {

        return DefaultUserImage;

    }

};


// =========================================================
// DEFAULT USER AVATAR
// =========================================================

export const getDefaultUserAvatar = () =>

    DefaultUserImage;


// =========================================================
// USER DISPLAY NAME
// =========================================================

export const getUserDisplayName = (

    user

) => {

    const username = user?.username;

    return (

        typeof username === "string" &&

        username.trim()

    )

        ? username.trim()

        : "anonymous";

};


// =========================================================
// USER PROFILE URL
// =========================================================

export const getUserProfileUrl = (

    user

) => {

    const username = user?.username;

    if (

        typeof username !== "string" ||

        !username.trim()

    ) {

        return null;

    }

    return (

        `/${encodeURIComponent(username.trim())}/profile/`

    );

};


// =========================================================
// USER SKILL LEVEL
// =========================================================

export const getUserSkillLevel = (

    user

) => {

    const level =

        user?.skill_level ??

        user?.level ??

        "developer";

    return (

        typeof level === "string" &&

        level.trim()

    )

        ? level.trim()

        : "developer";

};


// =========================================================
// RAW USER RATING
// =========================================================
//
// Used by statistics components that need to
// distinguish missing data from a real zero.
//
// =========================================================

export const getUserRatingValue = (

    user

) => {

    return normalizeNumericValue(

        user?.total_rating

    );

};


// =========================================================
// FORMATTED USER RATING
// =========================================================
//
// Preserve the existing string return contract.
//
// Examples:
//
// 7.1  -> "7.1"
// 0    -> "0.0"
//
// =========================================================

export const getUserRating = (

    user

) => {

    const value = getUserRatingValue(

        user

    );

    return value !== null

        ? value.toFixed(1)

        : "0.0";

};


// =========================================================
// RAW USER FCOIN BALANCE
// =========================================================

export const getUserCoinBalance = (

    user

) => {

    return normalizeUserCount(

        user?.coins

    );

};


// =========================================================
// FORMATTED USER COINS
// =========================================================
//
// Preserve the existing public helper contract.
//
// =========================================================

export const getUserCoins = (

    user

) => {

    const value = normalizeNumericValue(

        user?.coins

    );

    return value !== null

        ? Math.max(0, value).toLocaleString("uz-UZ")

        : "0";

};


// =========================================================
// USER ONLINE STATUS
// =========================================================

export const isUserOnline = (

    user

) =>

    user?.is_online === true ||

    user?.is_online === 1 ||

    user?.is_online === "true";


// =========================================================
// ASSIGNMENT STATISTICS
// =========================================================
//
// Current backend response:
//
// {
//     completed_assignments_count: 48,
//
//     assignment_statistics: {
//         total: 48,
//         easy: 25,
//         medium: 17,
//         hard: 6,
//     }
// }
//
// Legacy backend response:
//
// {
//     completed_assignments_count: 48
// }
//
// Missing difficulty statistics remain null.
//
// Never invent difficulty distribution from
// the total completed assignment count.
//
// =========================================================

export const getUserAssignmentStatistics = (

    user

) => {

    // =====================================================
    // BACKEND STATISTICS
    // =====================================================

    const statistics = user?.assignment_statistics;


    // =====================================================
    // VALID STATISTICS OBJECT
    // =====================================================

    const source =

        statistics &&

        typeof statistics === "object" &&

        !Array.isArray(statistics)

            ? statistics

            : null;


    // =====================================================
    // TOTAL ACCEPTED ASSIGNMENTS
    // =====================================================

    const total =

        normalizeUserCount(

            source?.total

        ) ??

        normalizeUserCount(

            user?.completed_assignments_count

        );


    // =====================================================
    // EASY ASSIGNMENTS
    // =====================================================

    const easy = normalizeUserCount(

        source?.easy

    );


    // =====================================================
    // MEDIUM ASSIGNMENTS
    // =====================================================

    const medium = normalizeUserCount(

        source?.medium

    );


    // =====================================================
    // HARD ASSIGNMENTS
    // =====================================================

    const hard = normalizeUserCount(

        source?.hard

    );


    // =====================================================
    // DIFFICULTY DATA AVAILABILITY
    // =====================================================

    const hasDifficultyStatistics = (

        easy !== null ||

        medium !== null ||

        hard !== null

    );


    // =====================================================
    // COMPLETE DIFFICULTY DISTRIBUTION
    // =====================================================

    const hasCompleteDifficultyStatistics = (

        easy !== null &&

        medium !== null &&

        hard !== null

    );


    // =====================================================
    // NORMALIZED ASSIGNMENT STATISTICS
    // =====================================================

    return {

        total,

        easy,

        medium,

        hard,

        hasDifficultyStatistics,

        hasCompleteDifficultyStatistics,

    };

};


// =========================================================
// COMPLETED ASSIGNMENTS COUNT
// =========================================================

export const getUserCompletedAssignmentsCount = (

    user

) => {

    return getUserAssignmentStatistics(

        user

    ).total;

};


// =========================================================
// USER SKILLS
// =========================================================

export const getUserSkills = (

    user

) => {

    // =====================================================
    // SAFE SKILL SOURCE
    // =====================================================

    const source = Array.isArray(user?.skills)

        ? user.skills

        : [];


    // =====================================================
    // DUPLICATE SKILL PROTECTION
    // =====================================================

    const seen = new Set();


    // =====================================================
    // NORMALIZE SKILLS
    // =====================================================

    return source

        .map((skill) => {

            // =============================================
            // STRING SKILL
            // =============================================

            if (typeof skill === "string") {

                return skill.trim();

            }


            // =============================================
            // OBJECT SKILL
            // =============================================

            if (

                skill &&

                typeof skill === "object"

            ) {

                const value =

                    skill.name ??

                    skill.title ??

                    skill.technology_name ??

                    "";

                return String(value).trim();

            }

            return "";

        })

        // ================================================
        // REMOVE EMPTY AND DUPLICATE SKILLS
        // ================================================

        .filter((skill) => {

            if (!skill) {

                return false;

            }

            const key = skill.toLowerCase();

            if (seen.has(key)) {

                return false;

            }

            seen.add(key);

            return true;

        });

};


// =========================================================
// SKILL COLORS
// =========================================================

const SKILL_COLORS = {

    python: `
        border-sky-200 bg-sky-50 text-sky-800
        dark:border-sky-400/20 dark:bg-sky-400/10
        dark:text-sky-300
    `,

    django: `
        border-emerald-200 bg-emerald-50 text-emerald-800
        dark:border-emerald-400/20 dark:bg-emerald-400/10
        dark:text-emerald-300
    `,

    docker: `
        border-blue-200 bg-blue-50 text-blue-800
        dark:border-blue-400/20 dark:bg-blue-400/10
        dark:text-blue-300
    `,

    fastapi: `
        border-teal-200 bg-teal-50 text-teal-800
        dark:border-teal-400/20 dark:bg-teal-400/10
        dark:text-teal-300
    `,

    javascript: `
        border-yellow-200 bg-yellow-50 text-yellow-800
        dark:border-yellow-400/20 dark:bg-yellow-400/10
        dark:text-yellow-300
    `,

    react: `
        border-cyan-200 bg-cyan-50 text-cyan-800
        dark:border-cyan-400/20 dark:bg-cyan-400/10
        dark:text-cyan-300
    `,

    tailwind: `
        border-teal-200 bg-teal-50 text-teal-800
        dark:border-teal-400/20 dark:bg-teal-400/10
        dark:text-teal-300
    `,

    figma: `
        border-pink-200 bg-pink-50 text-pink-800
        dark:border-pink-400/20 dark:bg-pink-400/10
        dark:text-pink-300
    `,

    node: `
        border-lime-200 bg-lime-50 text-lime-800
        dark:border-lime-400/20 dark:bg-lime-400/10
        dark:text-lime-300
    `,

    mongodb: `
        border-green-200 bg-green-50 text-green-800
        dark:border-green-400/20 dark:bg-green-400/10
        dark:text-green-300
    `,

};


// =========================================================
// SKILL ALIASES
// =========================================================

const SKILL_ALIASES = {

    js: "javascript",

    "node.js": "node",

    "react.js": "react",

    reactjs: "react",

    tailwindcss: "tailwind",

};


// =========================================================
// DEFAULT SKILL COLOR
// =========================================================

const DEFAULT_SKILL_COLOR = `

    border-slate-200

    bg-slate-50

    text-slate-700

    dark:border-white/10

    dark:bg-white/[0.05]

    dark:text-slate-300

`;


// =========================================================
// GET USER SKILL COLOR
// =========================================================

export const getUserSkillColor = (

    skill

) => {

    // =====================================================
    // NORMALIZE SKILL NAME
    // =====================================================

    const name = String(skill ?? "")

        .toLowerCase()

        .trim();


    // =====================================================
    // RESOLVE SKILL ALIAS
    // =====================================================

    const normalized =

        Object.prototype.hasOwnProperty.call(

            SKILL_ALIASES,

            name

        )

            ? SKILL_ALIASES[name]

            : name;


    // =====================================================
    // RESOLVE SKILL COLOR
    // =====================================================

    if (

        Object.prototype.hasOwnProperty.call(

            SKILL_COLORS,

            normalized

        )

    ) {

        return SKILL_COLORS[normalized];

    }


    // =====================================================
    // DEFAULT COLOR
    // =====================================================

    return DEFAULT_SKILL_COLOR;

};
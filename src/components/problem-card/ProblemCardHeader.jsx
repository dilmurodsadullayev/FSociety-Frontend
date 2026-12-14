
// src/components/problem-card/ProblemCardHeader.jsx

import React, { memo } from "react";

import { Clock3 } from "lucide-react";

import UserImage from "../../assests/userImage.jpeg";

import PublicFramedAvatar from "../ui/PublicFramedAvatar";

import {
    getProblemCardStatusConfig,
} from "./problemCardConfig";

import {
    cleanText,
} from "./problemCardHelpers";


// =========================================================
// AUTHOR AVATAR
// =========================================================

const AuthorAvatar = memo(({
    src,

    username,

    name,

    statusConfig,
}) => {

    // =====================================================
    // SAFE VALUES
    // =====================================================

    const imageSrc = src || UserImage;

    const avatarName = cleanText(
        name,
        "Foydalanuvchi"
    );

    const frameUsername =
        typeof username === "string"

            ? username.trim()

            : "";


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                relative inline-flex

                h-14 w-14

                shrink-0 items-center justify-center

                sm:h-[60px]
                sm:w-[60px]
            "
        >

            {/* ============================================ */}
            {/* AVATAR AMBIENT GLOW                          */}
            {/* ============================================ */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute inset-2

                    rounded-full

                    bg-indigo-500/[0.07]

                    blur-lg

                    dark:bg-indigo-400/[0.12]
                "
            />


            {/* ============================================ */}
            {/* PUBLIC FRAMED AVATAR                         */}
            {/* ============================================ */}

            <PublicFramedAvatar

                username={frameUsername}

                avatarUrl={imageSrc}

                displayName={avatarName}

                className="
                    h-9 w-9

                    sm:h-10 sm:w-10
                "

                plainClassName={`
                    rounded-xl border-2

                    ${statusConfig.avatarBorder}
                `}

                showFrame={
                    Boolean(frameUsername) &&
                    frameUsername !== "unknown"
                }

                loading="lazy"
            />


            {/* ============================================ */}
            {/* PROBLEM STATUS DOT                           */}
            {/* ============================================ */}

            <span
                aria-hidden="true"

                className={`
                    pointer-events-none

                    absolute bottom-0.5 right-0.5

                    z-20

                    h-3 w-3

                    rounded-full

                    border-2 border-white

                    dark:border-[#0e1625]

                    ${statusConfig.dot}
                `}
            />

        </div>
    );
});

AuthorAvatar.displayName = "AuthorAvatar";


// =========================================================
// AUTHOR INFORMATION
// =========================================================

const AuthorInformation = memo(({
    author,
}) => {

    // =====================================================
    // NORMALIZE AUTHOR DATA
    // =====================================================

    const username = cleanText(
        author?.username,
        "unknown"
    );

    const fullName = cleanText(
        author?.fullName,

        username === "unknown"

            ? "Anonymous"

            : username
    );

    const createdLabel = cleanText(
        author?.createdLabel,

        "Sana noma’lum"
    );


    // =====================================================
    // VALID DATE
    // =====================================================

    const createdAt = author?.createdAt;

    const parsedDate = createdAt

        ? new Date(createdAt)

        : null;

    const validDate =
        parsedDate !== null &&

        !Number.isNaN(
            parsedDate.getTime()
        );

    const dateTime = validDate

        ? parsedDate.toISOString()

        : undefined;


    // =====================================================
    // AVOID DUPLICATE USERNAME
    // =====================================================

    const showUsername =

        username !== "unknown" &&

        fullName.toLowerCase() !==
            username.toLowerCase();


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                flex min-w-0 flex-1

                flex-col justify-center

                gap-0.5
            "
        >

            {/* ============================================ */}
            {/* FULL NAME                                    */}
            {/* ============================================ */}

            <p
                title={fullName}

                className="
                    truncate

                    font-display

                    text-[13px]
                    font-black

                    leading-5

                    text-slate-900

                    sm:text-sm

                    dark:text-white
                "
            >
                {fullName}
            </p>


            {/* ============================================ */}
            {/* USERNAME AND CREATION DATE                   */}
            {/* ============================================ */}

            <div
                className="
                    flex min-w-0

                    flex-wrap items-center

                    gap-x-1.5 gap-y-0.5

                    text-[10px]

                    font-medium leading-4

                    text-slate-500

                    dark:text-slate-400
                "
            >

                {/* USERNAME */}

                {showUsername && (

                    <span
                        className="
                            inline-flex min-w-0

                            items-center gap-1.5
                        "
                    >

                        <span
                            title={`@${username}`}

                            className="
                                max-w-[110px]

                                truncate

                                font-mono

                                sm:max-w-[135px]

                                text-indigo-600

                                dark:text-indigo-300
                            "
                        >
                            @{username}
                        </span>

                        <span
                            aria-hidden="true"

                            className="
                                shrink-0

                                text-slate-300

                                dark:text-slate-600
                            "
                        >
                            ·
                        </span>

                    </span>

                )}


                {/* CREATION DATE */}

                <time

                    dateTime={dateTime}

                    title={
                        validDate

                            ? parsedDate.toLocaleString(
                                "uz-UZ"
                            )

                            : createdLabel
                    }

                    className="
                        inline-flex max-w-full min-w-0

                        items-center gap-1
                    "
                >

                    <Clock3
                        size={11}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="
                            shrink-0

                            text-slate-400

                            dark:text-slate-500
                        "
                    />

                    <span className="truncate">

                        {createdLabel}

                    </span>

                </time>

            </div>

        </div>
    );
});

AuthorInformation.displayName =
    "AuthorInformation";


// =========================================================
// PROBLEM STATUS BADGE
// =========================================================

const ProblemStatusBadge = memo(({
    config,
}) => {

    const Icon = config.Icon;

    return (
        <span
            title={config.label}

            className={`
                inline-flex min-h-6 max-w-full

                shrink-0 items-center justify-center

                gap-1

                rounded-md border

                px-1.5 py-1

                font-display

                text-[9px] font-black

                leading-tight uppercase

                tracking-[0.02em]

                sm:px-2

                ${config.pill}
            `}
        >

            <Icon
                size={12}

                strokeWidth={2}

                aria-hidden="true"

                className="shrink-0"
            />

            <span>
                {config.label}
            </span>

        </span>
    );
});

ProblemStatusBadge.displayName =
    "ProblemStatusBadge";


// =========================================================
// FSOCIETY — COMPACT PROBLEM CARD HEADER
//
// Preserved:
//
// - Author avatar
// - Purchased profile frames
// - Full name
// - Username
// - Creation date
// - Problem status
// - Image fallback
// - Existing props
// - Dark / Light Mode
//
// No Redux changes.
// No direct API requests.
//
// =========================================================

const ProblemCardHeader = ({
    author = null,

    status = "pending",

    isSolved = false,

    statusConfig = null,
}) => {

    // =====================================================
    // RESOLVE STATUS
    // =====================================================

    const config =

        statusConfig ||

        getProblemCardStatusConfig(
            status,
            isSolved
        );


    // =====================================================
    // NORMALIZE AUTHOR
    // =====================================================

    const authorData = author || {};

    const authorName = cleanText(
        authorData.fullName,

        "Anonymous"
    );

    const frameUsername =

        authorData.frameUsername ??

        (
            authorData.username === "unknown"

                ? ""

                : authorData.username
        );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <header
            className="
                mb-2.5

                flex w-full min-w-0

                flex-wrap items-center

                justify-between

                gap-x-2 gap-y-1.5
            "
        >

            {/* ============================================ */}
            {/* AUTHOR                                      */}
            {/* ============================================ */}

            <div
                className="
                    flex min-w-[135px] flex-1

                    items-center gap-1.5

                    sm:gap-2
                "
            >

                <AuthorAvatar

                    src={authorData.avatar}

                    username={frameUsername}

                    name={authorName}

                    statusConfig={config}
                />


                <AuthorInformation

                    author={authorData}
                />

            </div>


            {/* ============================================ */}
            {/* PROBLEM STATUS                               */}
            {/* ============================================ */}

            <ProblemStatusBadge

                config={config}
            />

        </header>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemCardHeader);

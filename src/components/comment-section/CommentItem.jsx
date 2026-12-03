// src/components/comment-section/CommentItem.jsx

import React, {
    memo,
    useEffect,
    useState,
} from "react";

import { Link } from "react-router-dom";

import {
    BadgeCheck,
    Eye,
    ShieldAlert,
    UserRound,
} from "lucide-react";

// =========================================================
// COMPONENTS
// =========================================================

import PublicFramedAvatar from "../ui/PublicFramedAvatar";

// =========================================================
// COMMENT UTILITIES
// =========================================================

import {
    getCommentImageUrl,
    getCommentTimeAgo,
    getCommentUsername,
    handleCommentImageError,
    isAdminLikedComment,
    isRestrictedComment,
} from "./commentUtils";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "../home/main/homeStyles";

// =========================================================
// FSOCIETY — COMPACT COMMENT ITEM
// =========================================================
//
// Features:
//
// - Compact comment card
// - Public equipped avatar frame
// - Username and profile navigation
// - Comment creation time
// - Visible / Hidden / Flagged status
// - Admin liked indicator
// - Restricted comment protection
// - Reveal restricted comment
// - Long text wrapping
// - Dark / Light mode
// - Responsive layout
// - Reduced motion support
//
// No additional API requests.
// No Redux changes.
//
// =========================================================

// =========================================================
// STATUS CONFIGURATION
// =========================================================

const STATUS_CONFIG = {
    visible: {
        label: "Visible",

        className: `
            border-emerald-400/25
            bg-emerald-500/[0.07]
            text-emerald-700

            dark:text-emerald-300
        `,
    },

    hidden: {
        label: "Hidden",

        className: `
            border-red-400/25
            bg-red-500/[0.07]
            text-red-700

            dark:text-red-300
        `,
    },

    flagged: {
        label: "Flagged",

        className: `
            border-amber-400/25
            bg-amber-500/[0.07]
            text-amber-800

            dark:text-amber-300
        `,
    },
};

// =========================================================
// SHARED BADGE STYLES
// =========================================================

const BADGE_CLASS = `
    inline-flex
    max-w-full

    items-center
    gap-1

    rounded-md
    border

    px-1.5
    py-1

    text-[9px]
    font-bold
    leading-none

    uppercase
    tracking-wide
`;

// =========================================================
// STATUS BADGE
// =========================================================

const StatusBadge = memo(function StatusBadge({
    status,
}) {
    if (!status) {
        return null;
    }

    const normalized = String(status)
        .trim()
        .toLowerCase();

    if (!normalized) {
        return null;
    }

    const config =
        STATUS_CONFIG[normalized] || {
            label: String(status),

            className: `
                border-slate-300
                bg-slate-100
                text-slate-600

                dark:border-white/10
                dark:bg-white/[0.04]
                dark:text-gray-400
            `,
        };

    return (
        <span
            title={config.label}
            className={`
                ${BADGE_CLASS}
                ${config.className}
            `}
        >
            <span className="min-w-0 truncate">
                {config.label}
            </span>
        </span>
    );
});

// =========================================================
// ADMIN LIKED BADGE
// =========================================================

const AdminLikedBadge = memo(
    function AdminLikedBadge() {
        return (
            <span
                title="Bu izoh admin tomonidan yoqtirilgan"

                className={`
                    ${BADGE_CLASS}

                    border-amber-400/30
                    bg-amber-500/[0.08]

                    text-amber-800

                    dark:text-amber-300
                `}
            >
                <BadgeCheck
                    size={12}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0"
                />

                <span className="truncate">
                    Admin yoqtirdi
                </span>
            </span>
        );
    }
);

// =========================================================
// COMMENT AVATAR
// =========================================================

const CommentAvatar = memo(
    function CommentAvatar({
        username,
        imageUrl,
        profileUrl,
        isAdminLiked = false,
    }) {
        return (
            <Link
                to={profileUrl}

                aria-label={
                    `${username} profilini ko‘rish`
                }

                className="
                    shrink-0

                    rounded-full

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-indigo-500
                "
            >
                <span className="relative block">

                    {/* PROFILE AVATAR + FRAME */}

                    {username !== "anonymous" ? (
                        <PublicFramedAvatar
                            username={username}
                            avatarUrl={imageUrl}
                            displayName={username}
                            className="h-10 w-10"
                            plainClassName="rounded-full"
                            loading="lazy"
                        />
                    ) : (
                        <img
                            src={imageUrl}

                            alt={`${username} avatar`}

                            onError={handleCommentImageError}

                            loading="lazy"

                            decoding="async"

                            className={`
                                h-10
                                w-10

                                rounded-full
                                border-2

                                bg-slate-100

                                object-cover

                                dark:bg-[#161b22]

                                ${
                                    isAdminLiked
                                        ? "border-amber-400/70"
                                        : `
                                            border-[#dce5f0]
                                            dark:border-white/10
                                        `
                                }
                            `}
                        />
                    )}

                    {/* ADMIN APPROVAL INDICATOR */}

                    {isAdminLiked && (
                        <span
                            aria-label="Admin yoqtirgan izoh"

                            title="Admin yoqtirgan izoh"

                            className="
                                absolute
                                -bottom-0.5
                                -right-0.5
                                z-20

                                grid
                                h-[18px]
                                w-[18px]

                                place-items-center

                                rounded-full
                                border-2
                                border-white

                                bg-amber-400
                                text-amber-950

                                dark:border-[#10151f]
                            "
                        >
                            <BadgeCheck
                                size={11}
                                aria-hidden="true"
                            />
                        </span>
                    )}

                </span>
            </Link>
        );
    }
);

// =========================================================
// COMMENT HEADER
// =========================================================

const CommentHeader = memo(
    function CommentHeader({
        username,
        profileUrl,
        createdAt,
        status,
        isAdminLiked,
    }) {
        return (
            <div
                className="
                    flex
                    min-w-0
                    flex-wrap

                    items-start
                    justify-between

                    gap-x-3
                    gap-y-1.5
                "
            >
                {/* USER INFORMATION */}

                <div className="min-w-0 flex-1">
                    <Link
                        to={profileUrl}

                        title={username}

                        className="
                            inline-flex
                            max-w-full

                            items-center
                            gap-1.5

                            rounded-md

                            text-[13px]
                            font-black

                            leading-5

                            text-slate-900

                            transition-colors
                            duration-150

                            hover:text-indigo-700

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-indigo-500

                            dark:text-white
                            dark:hover:text-indigo-300

                            motion-reduce:transition-none
                        "
                    >
                        <span className="min-w-0 truncate">
                            {username}
                        </span>

                        <UserRound
                            size={12}
                            strokeWidth={2}
                            aria-hidden="true"

                            className="
                                shrink-0

                                text-slate-400
                                dark:text-slate-500
                            "
                        />
                    </Link>

                    {/* COMMENT CREATION TIME */}

                    <p
                        className="
                            mt-0.5

                            text-[10px]
                            font-medium

                            leading-4

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {getCommentTimeAgo(createdAt)}
                    </p>
                </div>

                {/* COMMENT BADGES */}

                <div
                    className="
                        flex
                        min-w-0
                        max-w-full
                        flex-wrap

                        items-center

                        gap-1.5
                    "
                >
                    <StatusBadge status={status} />

                    {isAdminLiked && (
                        <AdminLikedBadge />
                    )}
                </div>
            </div>
        );
    }
);

// =========================================================
// RESTRICTED COMMENT
// =========================================================
//
// Preserve the original moderation behavior.
//
// Hidden or flagged comments are not displayed
// until the user explicitly reveals them.
//
// =========================================================

const RestrictedComment = memo(
    function RestrictedComment({
        onReveal,
    }) {
        return (
            <div
                className="
                    mt-2

                    min-w-0

                    rounded-xl

                    border
                    border-red-400/25

                    bg-red-500/[0.045]

                    p-2.5

                    sm:p-3

                    dark:bg-red-500/[0.055]
                "
            >
                <div
                    className="
                        flex
                        min-w-0

                        items-start

                        gap-2.5
                    "
                >
                    {/* WARNING ICON */}

                    <div
                        className="
                            grid
                            h-8
                            w-8

                            shrink-0

                            place-items-center

                            rounded-lg

                            bg-red-500/[0.09]

                            text-red-600

                            dark:text-red-300
                        "
                    >
                        <ShieldAlert
                            size={16}
                            aria-hidden="true"
                        />
                    </div>

                    {/* WARNING CONTENT */}

                    <div className="min-w-0 flex-1">
                        <p
                            className="
                                break-words

                                text-xs
                                font-bold

                                leading-5

                                text-red-800

                                dark:text-red-200
                            "
                        >
                            Bu sharh nomaqbul yoki
                            yashirilgan deb belgilangan.
                        </p>

                        <p
                            className="
                                mt-0.5

                                break-words

                                text-[11px]
                                leading-4

                                text-red-700/80

                                dark:text-red-300/75
                            "
                        >
                            Ko‘rishni xohlasangiz,
                            quyidagi tugmani bosing.
                        </p>

                        {/* REVEAL BUTTON */}

                        <button
                            type="button"

                            onClick={onReveal}

                            className="
                                mt-2

                                inline-flex
                                min-h-8

                                items-center
                                justify-center

                                gap-1.5

                                rounded-lg

                                border
                                border-red-400/25

                                bg-red-500/[0.08]

                                px-2.5
                                py-1.5

                                text-[11px]
                                font-bold

                                text-red-700

                                transition-colors
                                duration-150

                                hover:bg-red-500/[0.15]

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-red-500

                                dark:text-red-200

                                motion-reduce:transition-none
                            "
                        >
                            <Eye
                                size={13}
                                aria-hidden="true"
                            />

                            Sharhni ko‘rsatish
                        </button>
                    </div>
                </div>
            </div>
        );
    }
);

// =========================================================
// COMMENT MESSAGE
// =========================================================

const CommentMessage = memo(
    function CommentMessage({
        message,
    }) {
        const safeMessage =
            typeof message === "string" &&
            message.trim()
                ? message
                : "Izoh matni mavjud emas.";

        return (
            <p
                className="
                    mt-1.5

                    min-w-0

                    whitespace-pre-wrap
                    break-words
                    [overflow-wrap:anywhere]

                    text-[13px]
                    font-medium

                    leading-5

                    text-slate-700

                    sm:text-sm
                    sm:leading-6

                    dark:text-slate-300
                "
            >
                {safeMessage}
            </p>
        );
    }
);

// =========================================================
// ADMIN LIKED INFORMATION
// =========================================================

const AdminLikedInfo = memo(
    function AdminLikedInfo() {
        return (
            <div
                className="
                    mt-2

                    inline-flex
                    max-w-full

                    items-center
                    gap-1.5

                    text-[10px]
                    font-semibold

                    leading-4

                    text-amber-700

                    dark:text-amber-300
                "
            >
                <BadgeCheck
                    size={13}
                    aria-hidden="true"
                    className="shrink-0"
                />

                <span className="min-w-0 break-words">
                    Bu izoh admin tomonidan yoqtirilgan
                </span>
            </div>
        );
    }
);

// =========================================================
// COMMENT ITEM — MAIN COMPONENT
// =========================================================

function CommentItem({
    comment,
}) {
    // =====================================================
    // RESTRICTED COMMENT STATE
    // =====================================================

    const [revealed, setRevealed] =
        useState(false);

    // Reset the reveal state when the comment
    // or moderation status changes.

    useEffect(() => {
        setRevealed(false);
    }, [
        comment?.id,
        comment?.status,
        comment?.message,
    ]);

    // =====================================================
    // SAFE COMMENT DATA
    // =====================================================

    if (
        !comment ||
        typeof comment !== "object" ||
        Array.isArray(comment)
    ) {
        return null;
    }

    // =====================================================
    // USER INFORMATION
    // =====================================================

    const username =
        getCommentUsername(comment);

    const imageUrl =
        getCommentImageUrl(comment);

    const profileUrl =
        username !== "anonymous"
            ? `/${encodeURIComponent(username)}/profile`
            : "/users";

    // =====================================================
    // ADMIN LIKE STATUS
    // =====================================================

    const isAdminLiked =
        isAdminLikedComment(
            comment.is_admin_liked
        );

    // =====================================================
    // MODERATION STATUS
    // =====================================================

    const restricted =
        isRestrictedComment(
            comment.status
        );

    const showSpoiler =
        restricted &&
        !revealed;

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <article
            className={`
                group/comment

                relative

                w-full
                min-w-0

                overflow-hidden

                rounded-2xl
                border

                p-3

                sm:p-3.5

                transition-colors
                duration-150

                motion-reduce:transition-none

                ${
                    isAdminLiked
                        ? `
                            border-amber-400/35

                            bg-amber-50/70

                            hover:border-amber-400/55

                            dark:border-amber-400/25
                            dark:bg-amber-400/[0.035]

                            dark:hover:border-amber-400/40
                        `
                        : `
                            ${homeStyles.surface}

                            hover:border-indigo-400/30

                            dark:hover:border-indigo-400/20
                            dark:hover:bg-white/[0.05]
                        `
                }
            `}
        >
            {/* =============================================
                COMMENT LAYOUT

                No separate decorative glow.
                Compact spacing matches Home cards.
            ============================================= */}

            <div
                className="
                    flex
                    min-w-0

                    items-start

                    gap-2.5

                    sm:gap-3
                "
            >
                {/* =========================================
                    AVATAR
                ========================================= */}

                <CommentAvatar
                    username={username}

                    imageUrl={imageUrl}

                    profileUrl={profileUrl}

                    isAdminLiked={isAdminLiked}
                />

                {/* =========================================
                    COMMENT CONTENT
                ========================================= */}

                <div className="min-w-0 flex-1">

                    {/* COMMENT HEADER */}

                    <CommentHeader
                        username={username}

                        profileUrl={profileUrl}

                        createdAt={comment.created_at}

                        status={comment.status}

                        isAdminLiked={isAdminLiked}
                    />

                    {/* COMMENT VISIBILITY */}

                    {showSpoiler ? (
                        <RestrictedComment
                            onReveal={() => {
                                setRevealed(true);
                            }}
                        />
                    ) : (
                        <>
                            <CommentMessage
                                message={comment.message}
                            />

                            {isAdminLiked && (
                                <AdminLikedInfo />
                            )}
                        </>
                    )}
                </div>
            </div>
        </article>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(CommentItem);
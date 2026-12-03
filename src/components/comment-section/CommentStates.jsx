// src/components/comment-section/CommentStates.jsx

import React, { memo } from "react";

import {
    MessageCircle,
    RefreshCw,
    ShieldAlert,
} from "lucide-react";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "../home/main/homeStyles";

// =========================================================
// FSOCIETY — COMMENT STATES
// =========================================================
//
// Components:
//
// - CommentsSkeleton
// - CommentsErrorState
// - EmptyComments
//
// Features:
//
// - Compact loading skeleton
// - Matches CommentItem layout
// - Configurable skeleton rows
// - Compact error card
// - Retry support
// - Compact empty state
// - Shared Home background
// - Dark / Light mode
// - Responsive layout
// - Reduced motion support
// - Accessibility support
//
// No API requests.
// No Redux changes.
//
// =========================================================

// =========================================================
// CONFIGURATION
// =========================================================

const DEFAULT_SKELETON_ROWS = 3;

const MAX_SKELETON_ROWS = 6;

const DEFAULT_ERROR_MESSAGE =
    "Fikrlarni yuklashda xatolik yuz berdi.";

// =========================================================
// SHARED CARD STYLE
// =========================================================

const COMMENT_CARD_CLASS = `
    relative

    w-full
    min-w-0

    overflow-hidden

    rounded-2xl
    border

    p-3

    sm:p-3.5

    ${homeStyles.surface}
`;

// =========================================================
// SKELETON COLORS
// =========================================================

const SKELETON_PRIMARY = `
    bg-slate-200

    dark:bg-white/[0.08]
`;

const SKELETON_SECONDARY = `
    bg-slate-100

    dark:bg-white/[0.045]
`;

// =========================================================
// HELPERS — SAFE SKELETON COUNT
// =========================================================

const getSafeRows = (rows) => {
    if (
        rows === null ||
        rows === undefined ||
        typeof rows === "boolean" ||
        (
            typeof rows === "string" &&
            !rows.trim()
        )
    ) {
        return DEFAULT_SKELETON_ROWS;
    }

    const value = Number(rows);

    if (
        !Number.isSafeInteger(value) ||
        value < 1
    ) {
        return DEFAULT_SKELETON_ROWS;
    }

    return Math.min(
        value,
        MAX_SKELETON_ROWS
    );
};

// =========================================================
// HELPERS — SAFE ERROR MESSAGE
// =========================================================

const getSafeErrorMessage = (message) => {
    if (
        typeof message !== "string" ||
        !message.trim()
    ) {
        return DEFAULT_ERROR_MESSAGE;
    }

    const value = message.trim();

    // Do not display raw HTML server errors.

    if (/<html|<!doctype/i.test(value)) {
        return DEFAULT_ERROR_MESSAGE;
    }

    return value;
};

// =========================================================
// SKELETON BLOCK
// =========================================================

const SkeletonBlock = memo(
    function SkeletonBlock({
        className = "",
        secondary = false,
    }) {
        return (
            <div
                aria-hidden="true"

                className={`
                    ${
                        secondary
                            ? SKELETON_SECONDARY
                            : SKELETON_PRIMARY
                    }

                    ${className}
                `}
            />
        );
    }
);

// =========================================================
// COMMENT SKELETON ITEM
// =========================================================
//
// Matches:
//
// CommentItem
// ├── Avatar
// ├── Username
// ├── Created time
// ├── Status
// └── Message
//
// =========================================================

const CommentSkeletonItem = memo(
    function CommentSkeletonItem() {
        return (
            <div
                aria-hidden="true"

                className={COMMENT_CARD_CLASS}
            >
                <div
                    className="
                        flex
                        min-w-0

                        items-start

                        gap-2.5

                        sm:gap-3
                    "
                >
                    {/* =====================================
                        AVATAR SKELETON
                    ===================================== */}

                    <SkeletonBlock
                        className="
                            h-10
                            w-10

                            shrink-0

                            rounded-full
                        "
                    />

                    {/* =====================================
                        COMMENT CONTENT
                    ===================================== */}

                    <div className="min-w-0 flex-1">

                        {/* =================================
                            COMMENT HEADER
                        ================================= */}

                        <div
                            className="
                                flex
                                min-w-0

                                items-start
                                justify-between

                                gap-2
                            "
                        >
                            <div className="min-w-0 flex-1">

                                {/* USERNAME */}

                                <div
                                    className="
                                        flex
                                        h-5

                                        items-center
                                    "
                                >
                                    <SkeletonBlock
                                        className="
                                            h-3

                                            w-28
                                            max-w-full

                                            rounded-full
                                        "
                                    />
                                </div>

                                {/* CREATED TIME */}

                                <div
                                    className="
                                        mt-0.5

                                        flex
                                        h-4

                                        items-center
                                    "
                                >
                                    <SkeletonBlock
                                        secondary

                                        className="
                                            h-2.5
                                            w-20
                                            max-w-full

                                            rounded-full
                                        "
                                    />
                                </div>
                            </div>

                            {/* STATUS BADGE */}

                            <SkeletonBlock
                                secondary

                                className="
                                    h-[19px]

                                    w-12

                                    shrink-0

                                    rounded-md
                                "
                            />
                        </div>

                        {/* =================================
                            COMMENT MESSAGE
                        ================================= */}

                        <div
                            className="
                                mt-1.5

                                space-y-2
                            "
                        >
                            <SkeletonBlock
                                secondary

                                className="
                                    h-3
                                    w-[95%]

                                    rounded-full
                                "
                            />

                            <SkeletonBlock
                                secondary

                                className="
                                    h-3
                                    w-[65%]

                                    rounded-full
                                "
                            />
                        </div>
                    </div>
                </div>
            </div>
        );
    }
);

// =========================================================
// COMMENTS LOADING SKELETON
// =========================================================

export const CommentsSkeleton = memo(
    function CommentsSkeleton({
        rows = DEFAULT_SKELETON_ROWS,
    }) {
        const safeRows = getSafeRows(rows);

        return (
            <div
                role="status"

                aria-label="Fikrlar yuklanmoqda"

                className="
                    w-full
                    min-w-0

                    space-y-2.5

                    animate-pulse

                    sm:space-y-3

                    motion-reduce:animate-none
                "
            >
                <span className="sr-only">
                    Foydalanuvchilar fikrlari yuklanmoqda.
                </span>

                {Array.from(
                    {
                        length: safeRows,
                    },

                    (_, index) => (
                        <CommentSkeletonItem
                            key={`comment-skeleton-${index}`}
                        />
                    )
                )}
            </div>
        );
    }
);

// =========================================================
// COMMENTS ERROR STATE
// =========================================================

export const CommentsErrorState = memo(
    function CommentsErrorState({
        message,

        onRetry,

        isLoading = false,
    }) {
        const errorMessage =
            getSafeErrorMessage(message);

        const canRetry =
            typeof onRetry === "function";

        return (
            <div
                role="alert"

                className="
                    w-full
                    min-w-0

                    rounded-2xl

                    border
                    border-red-400/25

                    bg-red-500/[0.045]

                    p-3

                    sm:p-4

                    dark:border-red-400/20
                    dark:bg-red-500/[0.055]
                "
            >
                <div
                    className="
                        flex
                        min-w-0
                        flex-wrap

                        items-center

                        gap-3
                    "
                >
                    {/* =====================================
                        ERROR CONTENT
                    ===================================== */}

                    <div
                        className="
                            flex
                            min-w-0
                            flex-1

                            basis-[240px]

                            items-start

                            gap-2.5
                        "
                    >
                        {/* ERROR ICON */}

                        <div
                            className="
                                grid
                                h-10
                                w-10

                                shrink-0

                                place-items-center

                                rounded-xl

                                border
                                border-red-400/25

                                bg-red-500/[0.08]

                                text-red-600

                                dark:text-red-300
                            "
                        >
                            <ShieldAlert
                                size={20}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </div>

                        {/* ERROR INFORMATION */}

                        <div className="min-w-0 flex-1">
                            <h4
                                className="
                                    break-words

                                    text-sm
                                    font-black

                                    leading-5

                                    text-slate-900

                                    dark:text-white
                                "
                            >
                                Fikrlar yuklanmadi
                            </h4>

                            <p
                                className="
                                    mt-1

                                    break-words

                                    [overflow-wrap:anywhere]

                                    text-xs
                                    leading-5

                                    text-red-700

                                    dark:text-red-300
                                "
                            >
                                {errorMessage}
                            </p>
                        </div>
                    </div>

                    {/* =====================================
                        RETRY BUTTON
                    ===================================== */}

                    {canRetry && (
                        <button
                            type="button"

                            onClick={onRetry}

                            disabled={isLoading}

                            aria-busy={isLoading}

                            className="
                                ml-auto

                                inline-flex

                                min-h-9

                                shrink-0

                                items-center
                                justify-center

                                gap-1.5

                                rounded-lg

                                border
                                border-red-400/25

                                bg-red-500/[0.08]

                                px-3
                                py-2

                                text-xs
                                font-bold

                                text-red-700

                                transition-colors
                                duration-150

                                hover:bg-red-500/[0.15]

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-red-500

                                disabled:cursor-not-allowed
                                disabled:opacity-50

                                dark:text-red-300

                                motion-reduce:transition-none
                            "
                        >
                            <RefreshCw
                                size={14}

                                aria-hidden="true"

                                className={
                                    isLoading
                                        ? "motion-safe:animate-spin"
                                        : ""
                                }
                            />

                            {isLoading
                                ? "Yuklanmoqda..."
                                : "Qayta urinish"}
                        </button>
                    )}
                </div>
            </div>
        );
    }
);

// =========================================================
// EMPTY COMMENTS STATE
// =========================================================

export const EmptyComments = memo(
    function EmptyComments() {
        return (
            <div
                role="status"

                className="
                    w-full
                    min-w-0

                    rounded-2xl

                    border
                    border-dashed
                    border-[#dce5f0]

                    bg-[#f8faff]

                    p-3.5

                    sm:p-4

                    dark:border-white/[0.10]
                    dark:bg-white/[0.025]
                "
            >
                <div
                    className="
                        flex
                        min-w-0

                        items-center

                        gap-3
                    "
                >
                    {/* =====================================
                        EMPTY ICON
                    ===================================== */}

                    <div
                        className="
                            grid
                            h-10
                            w-10

                            shrink-0

                            place-items-center

                            rounded-xl

                            border
                            border-indigo-400/20

                            bg-indigo-500/[0.07]

                            text-indigo-600

                            dark:text-indigo-300
                        "
                    >
                        <MessageCircle
                            size={21}

                            strokeWidth={1.8}

                            aria-hidden="true"
                        />
                    </div>

                    {/* =====================================
                        EMPTY INFORMATION
                    ===================================== */}

                    <div className="min-w-0 flex-1">
                        <h4
                            className="
                                break-words

                                text-sm
                                font-black

                                leading-5

                                text-slate-900

                                dark:text-white
                            "
                        >
                            Hali fikrlar mavjud emas
                        </h4>

                        <p
                            className={`
                                mt-1

                                break-words

                                text-xs
                                leading-5

                                ${homeStyles.subtitle}
                            `}
                        >
                            Birinchi bo‘lib fikr qoldiring
                            va FSociety hamjamiyatini
                            jonlantiring.
                        </p>
                    </div>
                </div>
            </div>
        );
    }
);
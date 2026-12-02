// src/components/home/main/radar/RadarStates.jsx

import React, { memo } from "react";

import {
    AlertTriangle,
    Bug,
    RefreshCw,
} from "lucide-react";

// =========================================================
// FSOCIETY — RADAR STATES
// =========================================================
//
// Components:
//
// RadarSkeleton
// RadarError
// RadarEmpty
//
// Features:
//
// - Independent loading skeleton
// - Skeleton matches RadarProblemItem
// - Configurable skeleton rows
// - Error message normalization
// - Retry support
// - Compact empty state
// - Dark / Light mode
// - Accessibility support
// - Reduced motion support
//
// No API requests.
// No Redux.
// No external component dependencies.
//
// =========================================================

// =========================================================
// CONFIGURATION
// =========================================================

const DEFAULT_RADAR_ROWS = 3;

const MAX_RADAR_ROWS = 3;

const DEFAULT_ERROR_MESSAGE =
    "Muammolarni yuklashda xatolik yuz berdi.";

// =========================================================
// SHARED SKELETON STYLES
// =========================================================

const SKELETON_PRIMARY = `
    bg-slate-200

    dark:bg-white/[0.08]
`;

const SKELETON_SECONDARY = `
    bg-slate-100

    dark:bg-white/[0.05]
`;

// =========================================================
// HELPERS — SAFE ROWS
// =========================================================

const getSafeRows = (rows) => {
    if (
        rows === null ||
        rows === undefined ||
        typeof rows === "boolean"
    ) {
        return DEFAULT_RADAR_ROWS;
    }

    const value = Number(rows);

    if (
        !Number.isSafeInteger(value) ||
        value < 1
    ) {
        return DEFAULT_RADAR_ROWS;
    }

    return Math.min(
        value,
        MAX_RADAR_ROWS
    );
};

// =========================================================
// HELPERS — NORMALIZE ERROR
// =========================================================

const getErrorMessage = (error) => {
    const data =
        error?.serverData ??
        error?.response?.data;

    const candidates = [
        typeof error === "string"
            ? error
            : null,

        typeof data === "string"
            ? data
            : null,

        data?.detail,

        data?.message,

        data?.error,

        error?.detail,

        error?.message,
    ];

    for (const candidate of candidates) {
        if (
            typeof candidate !== "string" ||
            !candidate.trim()
        ) {
            continue;
        }

        const message =
            candidate.trim();

        // Do not expose raw HTML error pages.

        if (
            /<html|<!doctype/i.test(message)
        ) {
            return DEFAULT_ERROR_MESSAGE;
        }

        return message;
    }

    return DEFAULT_ERROR_MESSAGE;
};

// =========================================================
// RADAR SKELETON ITEM
// =========================================================

const RadarSkeletonItem = memo(
    function RadarSkeletonItem() {
        return (
            <div
                aria-hidden="true"

                className="
                    min-w-0

                    rounded-2xl

                    border
                    border-[#e1e7f0]

                    bg-[#f8faff]

                    p-3
                    sm:p-3.5

                    dark:border-white/[0.07]
                    dark:bg-white/[0.025]
                "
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
                    {/* =================================
                        RANK SKELETON
                    ================================= */}

                    <div
                        className={`
                            mt-0.5

                            h-8
                            w-8

                            shrink-0

                            rounded-xl

                            ${SKELETON_PRIMARY}
                        `}
                    />

                    {/* =================================
                        CARD BODY
                    ================================= */}

                    <div className="min-w-0 flex-1">

                        {/* =============================
                            TITLE SKELETON
                        ============================= */}

                        <div
                            className="
                                flex
                                h-5

                                items-center
                            "
                        >
                            <div
                                className={`
                                    h-3
                                    w-4/5

                                    rounded-full

                                    ${SKELETON_PRIMARY}
                                `}
                            />
                        </div>

                        {/* =============================
                            USERNAME SKELETON
                        ============================= */}

                        <div
                            className="
                                mt-1

                                flex
                                h-4

                                items-center
                                gap-1.5
                            "
                        >
                            <div
                                className={`
                                    h-3
                                    w-3

                                    shrink-0
                                    rounded-full

                                    ${SKELETON_SECONDARY}
                                `}
                            />

                            <div
                                className={`
                                    h-2.5
                                    w-2/5

                                    rounded-full

                                    ${SKELETON_SECONDARY}
                                `}
                            />
                        </div>

                        {/* =============================
                            STATUS BADGES SKELETON
                        ============================= */}

                        <div
                            className="
                                mt-2

                                flex
                                min-w-0
                                flex-wrap

                                items-center
                                gap-1.5
                            "
                        >
                            <div
                                className={`
                                    h-[21px]
                                    w-[72px]

                                    rounded-md

                                    ${SKELETON_PRIMARY}
                                `}
                            />

                            <div
                                className={`
                                    h-[21px]
                                    w-12

                                    rounded-md

                                    ${SKELETON_SECONDARY}
                                `}
                            />
                        </div>

                        {/* =============================
                            STATISTICS SKELETON
                        ============================= */}

                        <div
                            className="
                                mt-2.5

                                flex
                                flex-wrap

                                items-center

                                gap-x-3
                                gap-y-1
                            "
                        >
                            {[0, 1, 2].map(
                                (item) => (
                                    <div
                                        key={item}

                                        className="
                                            flex
                                            h-[15px]

                                            items-center
                                            gap-1
                                        "
                                    >
                                        <div
                                            className={`
                                                h-3
                                                w-3

                                                rounded

                                                ${SKELETON_PRIMARY}
                                            `}
                                        />

                                        <div
                                            className={`
                                                h-2
                                                w-3

                                                rounded-full

                                                ${SKELETON_SECONDARY}
                                            `}
                                        />
                                    </div>
                                )
                            )}
                        </div>

                    </div>

                    {/* =================================
                        ARROW SKELETON
                    ================================= */}

                    <div
                        className={`
                            mt-1

                            h-3.5
                            w-3.5

                            shrink-0

                            rounded

                            ${SKELETON_SECONDARY}
                        `}
                    />

                </div>
            </div>
        );
    }
);

// =========================================================
// RADAR SKELETON
// =========================================================

export const RadarSkeleton = memo(
    function RadarSkeleton({
        rows = DEFAULT_RADAR_ROWS,
    }) {
        const safeRows =
            getSafeRows(rows);

        return (
            <div
                role="status"

                aria-label="Trenddagi muammolar yuklanmoqda"

                aria-live="polite"

                className="
                    min-w-0
                    space-y-2.5

                    animate-pulse

                    motion-reduce:animate-none
                "
            >
                <span className="sr-only">
                    Trenddagi muammolar yuklanmoqda.
                </span>

                {Array.from(
                    {
                        length: safeRows,
                    },

                    (_, index) => (
                        <RadarSkeletonItem
                            key={`radar-skeleton-${index}`}
                        />
                    )
                )}
            </div>
        );
    }
);

// =========================================================
// RADAR ERROR STATE
// =========================================================

export const RadarError = memo(
    function RadarError({
        message,

        onRetry,

        hasData = false,

        isRetrying = false,
    }) {
        const errorMessage =
            getErrorMessage(message);

        const canRetry =
            typeof onRetry === "function";

        return (
            <div
                role="alert"

                className={`
                    min-w-0

                    rounded-2xl

                    border
                    border-rose-200

                    bg-rose-50/90

                    px-4
                    py-4

                    dark:border-rose-400/20
                    dark:bg-rose-400/[0.07]

                    ${hasData ? "mb-3" : ""}
                `}
            >
                {/* =====================================
                    ERROR INFORMATION
                ===================================== */}

                <div
                    className="
                        flex
                        min-w-0

                        items-start
                        gap-2.5
                    "
                >
                    <AlertTriangle
                        size={16}
                        aria-hidden="true"

                        className="
                            mt-0.5

                            shrink-0

                            text-rose-700
                            dark:text-rose-300
                        "
                    />

                    <div className="min-w-0 flex-1">

                        <p
                            className="
                                text-xs
                                font-bold

                                text-rose-800
                                dark:text-rose-200
                            "
                        >
                            Muammolar yuklanmadi
                        </p>

                        <p
                            className="
                                mt-1

                                break-words

                                text-xs
                                leading-5

                                text-rose-700

                                dark:text-rose-300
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

                        disabled={isRetrying}

                        aria-busy={isRetrying}

                        className="
                            mt-3

                            inline-flex
                            min-h-9

                            items-center
                            justify-center
                            gap-2

                            rounded-xl

                            border
                            border-rose-300

                            bg-white

                            px-3

                            text-xs
                            font-bold

                            text-rose-800

                            transition-colors

                            hover:bg-rose-100

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-rose-500

                            disabled:cursor-not-allowed
                            disabled:opacity-50

                            dark:border-rose-400/25
                            dark:bg-rose-400/[0.08]
                            dark:text-rose-300

                            dark:hover:bg-rose-400/[0.12]

                            motion-reduce:transition-none
                        "
                    >
                        <RefreshCw
                            size={14}

                            aria-hidden="true"

                            className={
                                isRetrying
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        {isRetrying
                            ? "Yuklanmoqda..."
                            : "Qayta urinish"}
                    </button>
                )}
            </div>
        );
    }
);

// =========================================================
// RADAR EMPTY STATE
// =========================================================

export const RadarEmpty = memo(
    function RadarEmpty() {
        return (
            <div
                role="status"

                className="
                    min-w-0

                    rounded-2xl

                    border
                    border-dashed
                    border-[#dce4ef]

                    bg-[#f8faff]

                    px-5
                    py-9

                    text-center

                    dark:border-white/[0.09]
                    dark:bg-white/[0.025]
                "
            >
                {/* =====================================
                    EMPTY ICON
                ===================================== */}

                <div
                    className="
                        mx-auto

                        grid
                        h-10
                        w-10

                        place-items-center

                        rounded-xl

                        border
                        border-slate-200

                        bg-white/70

                        dark:border-white/[0.08]
                        dark:bg-white/[0.035]
                    "
                >
                    <Bug
                        size={22}
                        strokeWidth={1.8}
                        aria-hidden="true"

                        className="
                            text-slate-400
                            dark:text-slate-500
                        "
                    />
                </div>

                {/* =====================================
                    EMPTY TITLE
                ===================================== */}

                <p
                    className="
                        mt-3

                        text-xs
                        font-bold

                        text-slate-700
                        dark:text-slate-300
                    "
                >
                    Hozircha trenddagi muammo yo‘q
                </p>

                {/* =====================================
                    EMPTY DESCRIPTION
                ===================================== */}

                <p
                    className="
                        mx-auto
                        mt-1.5

                        max-w-[240px]

                        text-[11px]
                        leading-5

                        text-slate-500
                        dark:text-slate-500
                    "
                >
                    Mashhur muammolar paydo bo‘lsa,
                    ular shu yerda ko‘rinadi.
                </p>

            </div>
        );
    }
);
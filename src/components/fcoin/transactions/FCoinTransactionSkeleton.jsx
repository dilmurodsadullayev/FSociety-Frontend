// src/components/fcoin/transactions/FCoinTransactionSkeleton.jsx

import React, { memo } from "react";

// =========================================================
// FSOCIETY — FCOIN TRANSACTION SKELETON
// =========================================================

const BLOCK_CLASS = `
    rounded bg-slate-200/90
    dark:bg-white/[0.07]
`;

const MUTED_BLOCK_CLASS = `
    rounded bg-slate-200/60
    dark:bg-white/[0.04]
`;

const ROW_CLASS = `
    relative flex w-full min-w-0
    items-start gap-2.5
    px-3 py-2.5 sm:px-4
`;

// =========================================================
// SKELETON BLOCK
// =========================================================

const SkeletonBlock = memo(function SkeletonBlock({
    className = "",
    muted = false,
}) {
    return (
        <div
            aria-hidden="true"
            className={`
                ${muted ? MUTED_BLOCK_CLASS : BLOCK_CLASS}
                ${className}
            `}
        />
    );
});

// =========================================================
// TRANSACTION ICON SKELETON
// =========================================================

const TransactionIconSkeleton = memo(
    function TransactionIconSkeleton() {
        return (
            <div className="relative shrink-0">
                <SkeletonBlock
                    className="
                        h-10 w-10 shrink-0
                        !rounded-xl
                    "
                />

                <div
                    className="
                        absolute -bottom-0.5 -right-0.5
                        h-2.5 w-2.5 rounded-full
                        border-2 border-white
                        bg-slate-300
                        dark:border-[#141c28]
                        dark:bg-slate-700
                    "
                />
            </div>
        );
    }
);

// =========================================================
// TRANSACTION CONTENT SKELETON
// =========================================================

const TransactionContentSkeleton = memo(
    function TransactionContentSkeleton({
        index,
    }) {
        const titleWidths = [
            "w-40",
            "w-32",
            "w-44",
            "w-36",
        ];

        const descriptionWidths = [
            "w-60",
            "w-48",
            "w-52",
            "w-40",
        ];

        const widthIndex =
            Number.isSafeInteger(index) && index >= 0
                ? index % titleWidths.length
                : 0;

        return (
            <div className="min-w-0 flex-1">
                <SkeletonBlock
                    className={`
                        h-3.5 max-w-full
                        sm:h-4
                        ${titleWidths[widthIndex]}
                    `}
                />

                <SkeletonBlock
                    muted
                    className={`
                        mt-1.5 h-2.5 max-w-full
                        ${descriptionWidths[widthIndex]}
                    `}
                />

                <div
                    className="
                        mt-2 flex min-w-0
                        items-center gap-2
                    "
                >
                    <SkeletonBlock
                        muted
                        className="
                            h-2.5 w-32 max-w-full
                        "
                    />
                </div>
            </div>
        );
    }
);

// =========================================================
// TRANSACTION AMOUNT SKELETON
// =========================================================

const TransactionAmountSkeleton = memo(
    function TransactionAmountSkeleton() {
        return (
            <div
                className="
                    flex min-w-0 max-w-[45%]
                    shrink-0 flex-col
                    items-end gap-1.5
                "
            >
                <div
                    className="
                        flex min-w-0 max-w-full
                        items-center justify-end gap-1
                    "
                >
                    <SkeletonBlock
                        className="
                            h-4 w-4 shrink-0
                            !rounded-full
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-4 w-12 max-w-full
                            sm:h-[18px] sm:w-16
                        "
                    />
                </div>

                <div
                    className="
                        flex min-w-0
                        items-center gap-1
                    "
                >
                    <SkeletonBlock
                        muted
                        className="h-2.5 w-2.5"
                    />

                    <SkeletonBlock
                        muted
                        className="h-2.5 w-8"
                    />
                </div>
            </div>
        );
    }
);

// =========================================================
// SINGLE TRANSACTION SKELETON
// =========================================================

function FCoinTransactionSkeleton({
    index = 0,
    className = "",
}) {
    return (
        <div
            aria-hidden="true"
            className={`${ROW_CLASS} ${className}`}
        >
            <TransactionIconSkeleton />

            <TransactionContentSkeleton
                index={index}
            />

            <TransactionAmountSkeleton />
        </div>
    );
}

// =========================================================
// TRANSACTION SKELETON COLLECTION
//
// Used inside FCoinTransactionPanel.
// The parent controls the panel border and background.
// =========================================================

export const FCoinTransactionsSkeleton = memo(
    function FCoinTransactionsSkeleton({
        count = 10,
        className = "",
    }) {
        const safeCount =
            Number.isSafeInteger(count)
                ? Math.max(1, Math.min(count, 30))
                : 10;

        return (
            <div
                role="status"
                aria-busy="true"
                aria-label="FCoin tranzaksiyalari yuklanmoqda"
                className={`
                    w-full min-w-0
                    divide-y divide-slate-200/80
                    dark:divide-white/[0.07]
                    motion-safe:animate-pulse
                    ${className}
                `}
            >
                <span className="sr-only">
                    Tranzaksiyalar yuklanmoqda...
                </span>

                {Array.from(
                    { length: safeCount },
                    (_, index) => (
                        <FCoinTransactionSkeleton
                            key={index}
                            index={index}
                        />
                    )
                )}
            </div>
        );
    }
);

export default memo(FCoinTransactionSkeleton);

// src/components/feedback/FeedbackEmptyState.jsx

import React, {
    memo,
    useId,
} from "react";

import {
    MessageSquareText,
} from "lucide-react";


// =========================================================
// EMPTY STATE ICON
// =========================================================

const EmptyStateIcon = memo(({
    Icon,
}) => (
    <div
        aria-hidden="true"

        className="
            relative isolate

            flex h-12 w-12 shrink-0

            items-center justify-center

            rounded-xl

            border border-indigo-200

            bg-gradient-to-br

            from-indigo-50
            to-violet-100

            text-indigo-600

            sm:h-14 sm:w-14

            dark:border-indigo-400/20

            dark:from-indigo-400/[0.12]
            dark:to-violet-400/[0.05]

            dark:text-indigo-300
        "
    >
        {/* INNER DECORATIVE BORDER */}

        <span
            className="
                pointer-events-none

                absolute inset-1.5

                rounded-lg

                border border-indigo-300/40

                dark:border-indigo-400/10
            "
        />

        <Icon
            size={25}
            strokeWidth={1.8}
            aria-hidden="true"

            className="relative"
        />
    </div>
));

EmptyStateIcon.displayName =
    "EmptyStateIcon";


// =========================================================
// OPTIONAL ACTION BUTTON
// =========================================================

const EmptyStateAction = memo(({
    label,

    onAction,
}) => (
    <button
        type="button"

        onClick={onAction}

        className="
            inline-flex min-h-10

            max-w-full min-w-0

            items-center justify-center

            rounded-xl

            border border-indigo-500/30

            bg-gradient-to-r

            from-indigo-600
            to-purple-600

            px-4 py-2

            text-center

            font-display text-xs font-bold

            text-white

            shadow-sm shadow-indigo-500/20

            transition-colors duration-200

            hover:from-indigo-500
            hover:to-purple-500

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-indigo-500
            focus-visible:ring-offset-2

            dark:focus-visible:ring-offset-[#0e1625]

            motion-reduce:transition-none
        "
    >
        <span
            className="
                min-w-0 break-words

                [overflow-wrap:anywhere]
            "
        >
            {label}
        </span>
    </button>
));

EmptyStateAction.displayName =
    "EmptyStateAction";


// =========================================================
// FSOCIETY — COMPACT FEEDBACK EMPTY STATE
//
// Preserved:
// - Existing props
// - Custom icon
// - Optional description
// - Optional action button
// - Accessible content
// - Light / Dark Mode
//
// Parent section handles the card surface.
// No direct API requests.
// =========================================================

const FeedbackEmptyState = ({
    title = "Feedback topilmadi",

    description =
        "Hozircha ma’lumot mavjud emas.",

    Icon = MessageSquareText,

    actionLabel = "",

    onAction,
}) => {

    // =====================================================
    // ACCESSIBILITY
    // =====================================================

    const titleId = useId();

    const descriptionId = useId();


    // =====================================================
    // SAFE VALUES
    // =====================================================

    const safeTitle =

        String(title ?? "").trim() ||

        "Feedback topilmadi";


    const safeDescription =

        String(description ?? "").trim();


    const safeActionLabel =

        String(actionLabel ?? "").trim();


    const DisplayIcon =
        Icon || MessageSquareText;


    // =====================================================
    // ACTION AVAILABILITY
    // =====================================================

    const showAction =

        Boolean(safeActionLabel) &&

        typeof onAction === "function";


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            role="group"

            aria-labelledby={titleId}

            aria-describedby={
                safeDescription
                    ? descriptionId
                    : undefined
            }

            className="
                relative isolate

                flex w-full min-w-0

                flex-col items-center

                justify-center gap-3

                overflow-hidden

                rounded-xl

                px-3 py-6

                text-center

                sm:px-5 sm:py-8
            "
        >

            {/* ============================================ */}
            {/* BACKGROUND ACCENT                            */}
            {/* ============================================ */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute left-1/2 top-0

                    h-32 w-40

                    -translate-x-1/2

                    rounded-full

                    bg-indigo-500/[0.045]

                    blur-[55px]

                    dark:bg-indigo-400/[0.065]
                "
            />


            {/* ============================================ */}
            {/* EMPTY STATE ICON                             */}
            {/* ============================================ */}

            <EmptyStateIcon
                Icon={DisplayIcon}
            />


            {/* ============================================ */}
            {/* TEXT CONTENT                                 */}
            {/* ============================================ */}

            <div
                className="
                    relative

                    w-full min-w-0

                    max-w-md
                "
            >

                <h3
                    id={titleId}

                    className="
                        break-words

                        [overflow-wrap:anywhere]

                        font-display

                        text-base font-black

                        leading-snug

                        tracking-tight

                        text-slate-900

                        dark:text-white
                    "
                >
                    {safeTitle}
                </h3>


                {safeDescription && (
                    <p
                        id={descriptionId}

                        className="
                            mx-auto mt-2

                            max-w-sm

                            break-words

                            [overflow-wrap:anywhere]

                            text-xs font-medium

                            leading-relaxed

                            text-slate-600

                            sm:text-[13px]

                            dark:text-slate-400
                        "
                    >
                        {safeDescription}
                    </p>
                )}

            </div>


            {/* ============================================ */}
            {/* OPTIONAL ACTION                              */}
            {/* ============================================ */}

            {showAction && (
                <div
                    className="
                        relative

                        mt-1 flex

                        max-w-full

                        justify-center
                    "
                >
                    <EmptyStateAction

                        label={safeActionLabel}

                        onAction={onAction}
                    />
                </div>
            )}

        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackEmptyState);

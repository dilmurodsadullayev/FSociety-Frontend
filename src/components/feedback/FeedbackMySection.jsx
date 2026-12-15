
// src/components/feedback/FeedbackMySection.jsx

import React, { memo } from "react";

import { AnimatePresence } from "framer-motion";

import {
    MessageSquareText,
    Loader2,
    LockKeyhole,
    Plus,
    SlidersHorizontal,
} from "lucide-react";


// =========================================================
// COMPONENTS
// =========================================================

import FeedbackCard from "./FeedbackCard";

import FeedbackEmptyState from "./FeedbackEmptyState";

import FeedbackPagination from "./FeedbackPagination";

import {
    FeedbackListSkeleton,
} from "./FeedbackSkeleton";


// =========================================================
// HELPERS
// =========================================================

import {
    FEEDBACK_STATUS_FILTERS,
    getFeedbackStatusFilterLabel,
} from "./feedbackHelpers";


// =========================================================
// SHARED PANEL STYLE
// =========================================================

const PANEL_CLASS = `
    relative isolate

    w-full min-w-0

    rounded-2xl

    border border-slate-200/90

    bg-white/95

    p-3

    shadow-[0_4px_20px_rgba(15,23,42,0.04)]

    backdrop-blur-xl

    sm:p-3.5

    dark:border-white/[0.09]

    dark:bg-[#0e1625]/95

    dark:shadow-[0_6px_24px_rgba(0,0,0,0.14)]
`;


// =========================================================
// ACTIVE STATUS FILTER STYLES
// =========================================================

const ACTIVE_FILTER_CLASSES = Object.freeze({
    all: `
        border-indigo-300

        bg-indigo-50

        text-indigo-700

        dark:border-indigo-400/30

        dark:bg-indigo-400/[0.12]

        dark:text-indigo-300
    `,

    pending: `
        border-amber-300

        bg-amber-50

        text-amber-800

        dark:border-amber-400/25

        dark:bg-amber-400/[0.10]

        dark:text-amber-300
    `,

    in_progress: `
        border-blue-300

        bg-blue-50

        text-blue-700

        dark:border-blue-400/25

        dark:bg-blue-400/[0.10]

        dark:text-blue-300
    `,

    approved: `
        border-emerald-300

        bg-emerald-50

        text-emerald-700

        dark:border-emerald-400/25

        dark:bg-emerald-400/[0.10]

        dark:text-emerald-300
    `,

    rejected: `
        border-rose-300

        bg-rose-50

        text-rose-700

        dark:border-rose-400/25

        dark:bg-rose-400/[0.10]

        dark:text-rose-300
    `,
});


// =========================================================
// INACTIVE FILTER STYLE
// =========================================================

const INACTIVE_FILTER_CLASS = `
    border-slate-200

    bg-slate-50/90

    text-slate-600

    hover:border-indigo-300

    hover:bg-indigo-50

    hover:text-indigo-700

    dark:border-white/[0.08]

    dark:bg-white/[0.035]

    dark:text-slate-400

    dark:hover:border-indigo-400/25

    dark:hover:bg-indigo-400/[0.08]

    dark:hover:text-indigo-300
`;


// =========================================================
// STATUS FILTER BUTTON
// =========================================================

const StatusFilterButton = memo(({
    item,

    active = false,

    disabled = false,

    onChange,
}) => {

    const activeClass =
        ACTIVE_FILTER_CLASSES[item.value] ??
        ACTIVE_FILTER_CLASSES.all;


    const handleClick = () => {
        if (
            disabled ||
            active ||
            typeof onChange !== "function"
        ) {
            return;
        }

        onChange(item.value);
    };


    return (
        <button
            type="button"

            onClick={handleClick}

            disabled={disabled}

            aria-pressed={active}

            className={`
                inline-flex min-h-9

                max-w-full min-w-0

                items-center justify-center

                rounded-lg border

                px-2.5 py-1.5

                text-[11px] font-bold

                leading-tight

                transition-colors duration-150

                focus-visible:outline-none

                focus-visible:ring-2

                focus-visible:ring-indigo-500

                disabled:cursor-not-allowed

                disabled:opacity-50

                motion-reduce:transition-none

                ${
                    active

                        ? activeClass

                        : INACTIVE_FILTER_CLASS
                }
            `}
        >
            {item.label}
        </button>
    );
});

StatusFilterButton.displayName =
    "StatusFilterButton";


// =========================================================
// REFRESH INDICATOR
// =========================================================

const RefreshIndicator = memo(() => (
    <span
        role="status"

        className="
            inline-flex max-w-full

            items-center gap-1.5

            text-[10px] font-semibold

            text-cyan-700

            dark:text-cyan-300
        "
    >
        <Loader2
            size={13}

            strokeWidth={2}

            aria-hidden="true"

            className="
                shrink-0 animate-spin

                motion-reduce:animate-none
            "
        />

        Yangilanmoqda...
    </span>
));

RefreshIndicator.displayName =
    "RefreshIndicator";


// =========================================================
// EDIT / DELETE POLICY REMINDER
// =========================================================

const FeedbackPolicyReminder = memo(() => (
    <div
        className="
            flex min-w-0 items-start gap-2

            rounded-lg

            border border-amber-200/70

            bg-amber-50/70

            px-2.5 py-2

            dark:border-amber-400/10

            dark:bg-amber-400/[0.045]
        "
    >
        <LockKeyhole
            size={14}

            strokeWidth={1.9}

            aria-hidden="true"

            className="
                mt-0.5 shrink-0

                text-amber-600

                dark:text-amber-400
            "
        />

        <p
            className="
                min-w-0

                text-[11px]

                font-medium leading-relaxed

                text-slate-600

                dark:text-slate-400
            "
        >
            Faqat{" "}

            <strong
                className="
                    font-bold

                    text-amber-700

                    dark:text-amber-300
                "
            >
                Kutilmoqda
            </strong>

            {" "}holatidagi feedbackni tahrirlash
            yoki o‘chirish mumkin.
            Admin ishlashni boshlagach,
            feedback bloklanadi.
        </p>
    </div>
));

FeedbackPolicyReminder.displayName =
    "FeedbackPolicyReminder";


// =========================================================
// MY FEEDBACK HEADER
// =========================================================

const MyFeedbackHeader = memo(({
    filters,

    activeStatus,

    activeStatusLabel,

    disabled = false,

    isRefreshing = false,

    onStatusChange,
}) => (
    <div className={PANEL_CLASS}>

        {/* SECTION HEADING */}

        <div
            className="
                flex min-w-0

                flex-wrap items-center

                justify-between gap-2
            "
        >

            <div
                className="
                    flex min-w-0 flex-1

                    items-center gap-2.5
                "
            >

                {/* ICON */}

                <div
                    className="
                        flex h-9 w-9 shrink-0

                        items-center justify-center

                        rounded-xl

                        border border-indigo-200

                        bg-indigo-50

                        text-indigo-600

                        dark:border-indigo-400/15

                        dark:bg-indigo-400/[0.08]

                        dark:text-indigo-300
                    "
                >
                    <MessageSquareText
                        size={18}

                        strokeWidth={1.9}

                        aria-hidden="true"
                    />
                </div>


                {/* TITLE */}

                <div className="min-w-0">

                    <p
                        className="
                            font-mono text-[9px]

                            font-bold uppercase

                            tracking-wider

                            text-cyan-700

                            dark:text-cyan-400
                        "
                    >
                        My feedback
                    </p>

                    <h2
                        id="my-feedbacks-title"

                        className="
                            mt-0.5

                            break-words

                            font-display

                            text-sm font-black

                            text-slate-900

                            sm:text-base

                            dark:text-white
                        "
                    >
                        Mening feedbacklarim
                    </h2>

                </div>

            </div>


            {/* BACKGROUND REFRESH */}

            {isRefreshing && (
                <RefreshIndicator />
            )}

        </div>


        {/* STATUS FILTERS */}

        <div
            className="
                mt-3

                border-t border-slate-200

                pt-3

                dark:border-white/[0.07]
            "
        >

            {/* FILTER LABEL */}

            <div
                className="
                    mb-2 flex min-w-0

                    flex-wrap items-center

                    justify-between gap-1.5
                "
            >

                <div
                    className="
                        flex items-center gap-1.5

                        text-[10px]

                        font-bold uppercase

                        tracking-wider

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    <SlidersHorizontal
                        size={13}

                        strokeWidth={1.9}

                        aria-hidden="true"

                        className="
                            text-indigo-600

                            dark:text-indigo-400
                        "
                    />

                    Holat bo‘yicha filtr
                </div>


                {activeStatus !== "all" && (

                    <span
                        className="
                            text-[10px] font-semibold

                            text-indigo-600

                            dark:text-indigo-300
                        "
                    >
                        {activeStatusLabel}
                    </span>

                )}

            </div>


            {/* FILTER BUTTONS */}

            <div
                role="group"

                aria-label="Feedback holati bo‘yicha filtr"

                className="
                    flex w-full min-w-0

                    flex-wrap items-center

                    gap-1.5
                "
            >
                {filters.map((item) => (

                    <StatusFilterButton

                        key={item.value}

                        item={item}

                        active={
                            activeStatus === item.value
                        }

                        disabled={disabled}

                        onChange={onStatusChange}
                    />

                ))}
            </div>

        </div>


        {/* MODERATION POLICY */}

        <div className="mt-3">

            <FeedbackPolicyReminder />

        </div>

    </div>
));

MyFeedbackHeader.displayName =
    "MyFeedbackHeader";


// =========================================================
// FIRST FEEDBACK BUTTON
// =========================================================

const FirstFeedbackButton = memo(({
    onCreate,
}) => {

    if (typeof onCreate !== "function") {
        return null;
    }

    return (
        <div
            className="
                flex justify-center

                px-3 pb-4
            "
        >

            <button
                type="button"

                onClick={() => onCreate()}

                aria-haspopup="dialog"

                className="
                    inline-flex min-h-10

                    items-center justify-center gap-2

                    rounded-xl border

                    border-indigo-500/30

                    bg-gradient-to-r

                    from-indigo-600

                    to-purple-600

                    px-4 py-2

                    text-xs font-bold

                    text-white

                    shadow-sm shadow-indigo-500/20

                    transition-colors duration-200

                    hover:from-indigo-500

                    hover:to-purple-500

                    focus-visible:outline-none

                    focus-visible:ring-2

                    focus-visible:ring-indigo-500

                    motion-reduce:transition-none
                "
            >
                <Plus
                    size={16}

                    strokeWidth={2}

                    aria-hidden="true"
                />

                Birinchi feedbackni yuborish
            </button>

        </div>
    );
});

FirstFeedbackButton.displayName =
    "FirstFeedbackButton";


// =========================================================
// PER-ITEM MUTATION HELPER
// =========================================================

const isMatchingFeedback = (
    feedbackId,
    mutationId
) => {

    return (
        feedbackId != null &&

        mutationId != null &&

        String(feedbackId) ===
            String(mutationId)
    );
};


// =========================================================
// FSOCIETY — MY FEEDBACK SECTION
//
// Preserved:
// - Status filters
// - Existing feedback card contract
// - Edit and delete actions
// - Per-item loading
// - Initial loading
// - Background refresh
// - Pagination
// - Light / Dark Mode
//
// New optional prop:
// - onCreate
//
// No Redux.
// No direct API requests.
// =========================================================

const FeedbackMySection = ({

    // DATA

    myFeedbacks = [],

    myPagination = null,


    // LOADING

    isMyLoading = false,

    isMyInitialLoading = false,


    // FILTERS

    activeStatus = "all",

    statusFilters = [],

    onStatusChange,


    // MUTATION STATE

    isUpdating = false,

    updatingId = null,

    isDeleting = false,

    deletingId = null,


    // ACTIONS

    onEdit,

    onDelete,

    onPageChange,

    onCreate,

}) => {

    // =====================================================
    // NORMALIZED DATA
    // =====================================================

    const feedbacks =
        Array.isArray(myFeedbacks)

            ? myFeedbacks

            : [];


    const filters =
        Array.isArray(statusFilters) &&
        statusFilters.length > 0

            ? statusFilters

            : FEEDBACK_STATUS_FILTERS;


    const pagination =
        myPagination &&
        typeof myPagination === "object"

            ? myPagination

            : {};


    // =====================================================
    // LOADING STATES
    // =====================================================

    const loading =
        Boolean(isMyLoading);

    const initialLoading =
        Boolean(isMyInitialLoading);

    const busy =
        Boolean(isUpdating || isDeleting);


    const showCards =
        feedbacks.length > 0;


    const showSkeleton =
        !showCards &&

        (initialLoading || loading);


    const showRefreshIndicator =
        loading && showCards;


    const showEmpty =
        !showSkeleton && !showCards;


    // =====================================================
    // ACTIVE FILTER
    // =====================================================

    const activeStatusLabel =
        getFeedbackStatusFilterLabel(
            activeStatus
        );


    const filtersDisabled =
        loading ||

        showSkeleton ||

        busy ||

        typeof onStatusChange !== "function";


    // =====================================================
    // FILTER HANDLER
    // =====================================================

    const handleStatusChange = (value) => {

        if (
            filtersDisabled ||

            value === activeStatus
        ) {
            return;
        }

        const validFilter = filters.some(
            (item) => item.value === value
        );

        if (!validFilter) {
            return;
        }

        onStatusChange(value);
    };


    // =====================================================
    // EMPTY DESCRIPTION
    // =====================================================

    const emptyDescription =

        activeStatus === "all"

            ? `
                Siz hali feedback yubormagansiz.
                Birinchi fikringiz bilan FSociety
                rivojiga hissa qo‘shing.
            `.trim().replace(/\s+/g, " ")

            : `${activeStatusLabel} holatidagi feedback hozircha yo‘q.`;


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            id="my-feedbacks"

            aria-labelledby="my-feedbacks-title"

            aria-busy={loading || showSkeleton}

            className="
                relative

                flex w-full min-w-0

                flex-col gap-3
            "
        >

            {/* ============================================ */}
            {/* COMPACT HEADER AND FILTERS                   */}
            {/* ============================================ */}

            <MyFeedbackHeader

                filters={filters}

                activeStatus={activeStatus}

                activeStatusLabel={activeStatusLabel}

                disabled={filtersDisabled}

                isRefreshing={
                    showRefreshIndicator
                }

                onStatusChange={
                    handleStatusChange
                }
            />


            {/* ============================================ */}
            {/* FEEDBACK CONTENT                             */}
            {/* ============================================ */}

            <div className="w-full min-w-0">

                {showSkeleton ? (

                    /* INITIAL LOADING */

                    <div
                        role="status"

                        className="w-full min-w-0"
                    >

                        <span className="sr-only">
                            Feedbacklaringiz
                            yuklanmoqda...
                        </span>

                        <FeedbackListSkeleton
                            count={4}
                        />

                    </div>

                ) : showCards ? (

                    /* FEEDBACK CARDS */

                    <div
                        className="
                            grid w-full min-w-0

                            grid-cols-1

                            items-stretch

                            gap-3
                        "
                    >

                        <AnimatePresence
                            initial={false}
                        >

                            {feedbacks.map((
                                feedback,
                                index
                            ) => {

                                const cardUpdating =

                                    Boolean(isUpdating) &&

                                    isMatchingFeedback(
                                        feedback?.id,
                                        updatingId
                                    );


                                const cardDeleting =

                                    Boolean(isDeleting) &&

                                    isMatchingFeedback(
                                        feedback?.id,
                                        deletingId
                                    );


                                return (
                                    <FeedbackCard

                                        key={
                                            feedback?.id ??
                                            `feedback-${index}`
                                        }

                                        feedback={feedback}

                                        showStatus

                                        onEdit={onEdit}

                                        onDelete={onDelete}

                                        isUpdating={
                                            cardUpdating
                                        }

                                        isDeleting={
                                            cardDeleting
                                        }

                                        actionsDisabled={
                                            busy || loading
                                        }
                                    />
                                );
                            })}

                        </AnimatePresence>

                    </div>

                ) : showEmpty ? (

                    /* EMPTY STATE */

                    <div className={PANEL_CLASS}>

                        <FeedbackEmptyState

                            title={
                                activeStatus === "all"

                                    ? "Har bir fikr muhim."

                                    : "Feedback topilmadi"
                            }

                            description={
                                emptyDescription
                            }
                        />


                        {/* FIRST FEEDBACK ACTION */}

                        {activeStatus === "all" && (

                            <FirstFeedbackButton

                                onCreate={onCreate}
                            />

                        )}

                    </div>

                ) : null}

            </div>


            {/* ============================================ */}
            {/* SINGLE BOTTOM PAGINATION                     */}
            {/* ============================================ */}

            {!showSkeleton && showCards && (

                <FeedbackPagination

                    page={
                        pagination.page ?? 1
                    }

                    totalPages={
                        pagination.totalPages ?? 1
                    }

                    count={
                        pagination.count ?? 0
                    }

                    hasPrevious={
                        pagination.hasPrevious
                    }

                    hasNext={
                        pagination.hasNext
                    }

                    isLoading={
                        loading || busy
                    }

                    onPageChange={onPageChange}

                    label="Mening feedbacklarim sahifalari"
                />

            )}

        </section>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackMySection);

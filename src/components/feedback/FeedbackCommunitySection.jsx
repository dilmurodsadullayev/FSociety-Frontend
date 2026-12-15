
// src/components/feedback/FeedbackCommunitySection.jsx

import React, { memo } from "react";

import {
    AlertCircle,
    RefreshCcw,
    ShieldCheck,
    Loader2,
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
// SHARED GRID STYLE
// =========================================================

const FEEDBACK_GRID_CLASS = `
    grid w-full min-w-0

    grid-cols-1

    items-stretch

    gap-3
`;


// =========================================================
// COUNT HELPER
// =========================================================

const normalizePublicCount = (
    value,
    fallback = 0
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
        return fallback;
    }

    const number = Number(value);

    if (
        !Number.isFinite(number) ||
        number < 0
    ) {
        return fallback;
    }

    return Math.min(
        Number.MAX_SAFE_INTEGER,
        Math.floor(number)
    );
};


// =========================================================
// ERROR MESSAGE HELPER
// =========================================================

const normalizeErrorMessage = (error) => {
    if (typeof error === "string") {
        return error.trim();
    }

    if (
        error &&
        typeof error.message === "string"
    ) {
        return error.message.trim();
    }

    return "";
};


// =========================================================
// PUBLIC COUNT SKELETON
// =========================================================

const PublicCountSkeleton = memo(() => (
    <span
        aria-hidden="true"

        className="
            inline-block

            h-3 w-10

            animate-pulse

            rounded-md

            bg-emerald-200/80

            dark:bg-emerald-400/[0.14]

            motion-reduce:animate-none
        "
    />
));

PublicCountSkeleton.displayName =
    "PublicCountSkeleton";


// =========================================================
// PUBLIC FEEDBACK COUNTER
// =========================================================

const PublicFeedbackCount = memo(({
    count = 0,

    isLoading = false,

    isUnavailable = false,
}) => (
    <div
        aria-live="polite"

        aria-atomic="true"

        aria-busy={isLoading}

        className="
            inline-flex min-h-8 max-w-full

            shrink-0

            items-center justify-center gap-1.5

            rounded-lg

            border border-emerald-200

            bg-emerald-50

            px-2.5 py-1.5

            text-[11px] font-bold

            tabular-nums

            text-emerald-700

            dark:border-emerald-400/20

            dark:bg-emerald-400/[0.08]

            dark:text-emerald-300
        "
    >
        <ShieldCheck
            size={14}
            strokeWidth={1.9}
            aria-hidden="true"
            className="shrink-0"
        />

        {isLoading ? (
            <>
                <PublicCountSkeleton />

                <span className="sr-only">
                    Feedbacklar soni yuklanmoqda
                </span>
            </>
        ) : isUnavailable ? (
            <span title="Feedbacklar soni noma’lum">
                —
            </span>
        ) : (
            <span className="break-all">
                {count.toLocaleString("uz-UZ")} ta
            </span>
        )}
    </div>
));

PublicFeedbackCount.displayName =
    "PublicFeedbackCount";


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
// COMMUNITY HEADER
// =========================================================

const CommunityHeader = memo(({
    count = 0,

    isInitialLoading = false,

    isRefreshing = false,

    isUnavailable = false,
}) => (
    <div className={PANEL_CLASS}>

        {/* SECTION HEADER */}

        <div
            className="
                flex min-w-0

                flex-wrap items-center

                justify-between gap-2
            "
        >

            {/* HEADER IDENTITY */}

            <div
                className="
                    flex min-w-0 flex-1

                    items-center gap-2.5
                "
            >

                {/* COMMUNITY ICON */}

                <div
                    className="
                        flex h-9 w-9 shrink-0

                        items-center justify-center

                        rounded-xl

                        border border-emerald-200

                        bg-emerald-50

                        text-emerald-600

                        dark:border-emerald-400/15

                        dark:bg-emerald-400/[0.08]

                        dark:text-emerald-300
                    "
                >
                    <ShieldCheck
                        size={19}
                        strokeWidth={1.9}
                        aria-hidden="true"
                    />
                </div>


                {/* HEADER TEXT */}

                <div className="min-w-0">

                    <p
                        className="
                            font-mono text-[9px]

                            font-bold uppercase

                            tracking-wider

                            text-emerald-700

                            dark:text-emerald-400
                        "
                    >
                        Community feedback
                    </p>

                    <h2
                        id="community-feedbacks-title"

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
                        Tasdiqlangan feedbacklar
                    </h2>

                </div>

            </div>


            {/* PUBLIC COUNTER */}

            <PublicFeedbackCount
                count={count}

                isLoading={isInitialLoading}

                isUnavailable={isUnavailable}
            />

        </div>


        {/* COMMUNITY DESCRIPTION */}

        <div
            className="
                mt-3 flex min-w-0

                flex-wrap items-center

                justify-between gap-2

                border-t border-slate-200

                pt-2.5

                dark:border-white/[0.07]
            "
        >

            <p
                className="
                    min-w-0 flex-1

                    text-[11px]

                    font-medium leading-relaxed

                    text-slate-600

                    dark:text-slate-400
                "
            >
                Admin tomonidan tasdiqlangan foydali
                fikrlar, takliflar va bug reportlar.
            </p>


            {/* BACKGROUND REFRESH */}

            {isRefreshing && (
                <RefreshIndicator />
            )}

        </div>

    </div>
));

CommunityHeader.displayName =
    "CommunityHeader";


// =========================================================
// COMMUNITY ERROR STATE
// =========================================================

const CommunityErrorState = memo(({
    error,

    onRetry,
}) => {
    const message =
        normalizeErrorMessage(error) ||
        "Tasdiqlangan feedbacklarni yuklab bo‘lmadi.";

    const canRetry =
        typeof onRetry === "function";

    return (
        <div
            role="alert"

            className="
                relative isolate

                w-full min-w-0

                overflow-hidden

                rounded-2xl

                border border-rose-200

                bg-rose-50/95

                p-4

                dark:border-rose-400/20

                dark:bg-[#261925]/95
            "
        >
            <div
                className="
                    flex min-w-0

                    items-start gap-3
                "
            >

                {/* ERROR ICON */}

                <div
                    className="
                        flex h-10 w-10 shrink-0

                        items-center justify-center

                        rounded-xl

                        border border-rose-200

                        bg-rose-100

                        text-rose-600

                        dark:border-rose-400/20

                        dark:bg-rose-400/[0.08]

                        dark:text-rose-300
                    "
                >
                    <AlertCircle
                        size={21}
                        strokeWidth={1.9}
                        aria-hidden="true"
                    />
                </div>


                {/* ERROR CONTENT */}

                <div className="min-w-0 flex-1">

                    <h3
                        className="
                            text-sm font-black

                            text-slate-900

                            dark:text-white
                        "
                    >
                        Feedbacklarni yuklashda xatolik
                    </h3>

                    <p
                        className="
                            mt-1.5

                            break-words

                            [overflow-wrap:anywhere]

                            text-xs

                            leading-relaxed

                            text-rose-700

                            dark:text-rose-300
                        "
                    >
                        {message}
                    </p>


                    {/* RETRY BUTTON */}

                    {canRetry && (
                        <button
                            type="button"

                            onClick={() => onRetry()}

                            className="
                                mt-3 inline-flex min-h-9

                                items-center justify-center

                                gap-1.5

                                rounded-lg

                                border border-rose-300

                                bg-white

                                px-3 py-1.5

                                text-xs font-bold

                                text-rose-700

                                transition-colors

                                hover:bg-rose-100

                                focus-visible:outline-none

                                focus-visible:ring-2

                                focus-visible:ring-rose-500

                                dark:border-rose-400/25

                                dark:bg-rose-400/[0.08]

                                dark:text-rose-300

                                dark:hover:bg-rose-400/[0.14]

                                motion-reduce:transition-none
                            "
                        >
                            <RefreshCcw
                                size={14}
                                strokeWidth={1.9}
                                aria-hidden="true"
                            />

                            Qayta urinish

                        </button>
                    )}

                </div>

            </div>
        </div>
    );
});

CommunityErrorState.displayName =
    "CommunityErrorState";


// =========================================================
// COMMUNITY LOADING STATE
//
// Public feedback skeleton must not display:
// - Status placeholder
// - Edit button placeholder
// - Delete button placeholder
// - Forced screenshot placeholder
// =========================================================

const CommunityLoadingState = memo(() => (
    <div
        role="status"

        className="w-full min-w-0"
    >
        <span className="sr-only">
            Hamjamiyat feedbacklari yuklanmoqda...
        </span>

        <FeedbackListSkeleton

            count={4}

            showStatus={false}

            showActions={false}

            showScreenshot={false}

            showAdminResponse={false}
        />
    </div>
));

CommunityLoadingState.displayName =
    "CommunityLoadingState";


// =========================================================
// COMMUNITY FEEDBACK LIST
// =========================================================

const CommunityFeedbackList = memo(({
    feedbacks = [],

    isLoading = false,
}) => (
    <div
        aria-busy={isLoading}

        className={FEEDBACK_GRID_CLASS}
    >
        {feedbacks.map((
            feedback,
            index
        ) => (
            <FeedbackCard

                key={
                    feedback?.id ??
                    `community-feedback-${index}`
                }

                feedback={feedback}

                showStatus={false}

                actionsDisabled
            />
        ))}
    </div>
));

CommunityFeedbackList.displayName =
    "CommunityFeedbackList";


// =========================================================
// COMMUNITY EMPTY STATE
// =========================================================

const CommunityEmptyState = memo(() => (
    <div className={PANEL_CLASS}>

        <FeedbackEmptyState

            Icon={ShieldCheck}

            title="Hozircha tasdiqlangan feedback yo‘q"

            description="Birinchi foydali feedbackni siz yuborishingiz mumkin. Har bir fikringiz FSociety rivojiga yordam beradi."
        />

    </div>
));

CommunityEmptyState.displayName =
    "CommunityEmptyState";


// =========================================================
// FSOCIETY — COMMUNITY FEEDBACK SECTION
//
// Feedback Dashboard V2
//
// Features:
// - Compact header
// - Approved public feedbacks
// - Real feedback count
// - Independent skeleton loading
// - Background refresh indicator
// - Read-only feedback cards
// - Error and retry
// - Empty state
// - Single bottom pagination
// - Responsive layout
// - Light / Dark Mode
// - Global Winter Background
//
// Existing props preserved.
//
// No Redux.
// No direct API requests.
// =========================================================

const FeedbackCommunitySection = ({

    // DATA

    publicFeedbacks = [],

    publicCount = 0,

    publicPagination = null,


    // LOADING

    isPublicLoading = false,

    isInitialLoading = false,


    // ERROR

    error = null,

    onRetry,


    // PAGINATION

    onPageChange,

}) => {

    // =====================================================
    // NORMALIZED FEEDBACKS
    // =====================================================

    const feedbacks =
        Array.isArray(publicFeedbacks)

            ? publicFeedbacks

            : [];


    // =====================================================
    // NORMALIZED PAGINATION
    // =====================================================

    const pagination =
        publicPagination &&
        typeof publicPagination === "object" &&
        !Array.isArray(publicPagination)

            ? publicPagination

            : {};


    // =====================================================
    // PUBLIC COUNT
    // =====================================================

    const count = normalizePublicCount(

        publicCount,

        normalizePublicCount(
            pagination.count,
            feedbacks.length
        )
    );


    // =====================================================
    // LOADING STATES
    // =====================================================

    const loading =
        Boolean(isPublicLoading);

    const initialLoading =
        Boolean(isInitialLoading);


    // =====================================================
    // CONTENT VISIBILITY
    // =====================================================

    const showCards =
        feedbacks.length > 0;


    const showError = Boolean(

        error &&

        !showCards &&

        !loading
    );


    const showSkeleton = Boolean(

        !showCards &&

        !showError &&

        (initialLoading || loading)
    );


    const showRefreshIndicator = Boolean(

        loading &&

        showCards
    );


    const showEmpty = Boolean(

        !showCards &&

        !showSkeleton &&

        !showError
    );


    // =====================================================
    // PAGINATION VISIBILITY
    //
    // FeedbackPagination hides itself when only
    // one page is available.
    // =====================================================

    const showPagination = Boolean(

        showCards &&

        !showSkeleton &&

        !showError
    );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            id="community-feedbacks"

            aria-labelledby="community-feedbacks-title"

            aria-busy={loading || showSkeleton}

            className="
                relative

                flex w-full min-w-0

                flex-col gap-3
            "
        >

            {/* ============================================ */}
            {/* COMMUNITY HEADER                             */}
            {/* ============================================ */}

            <CommunityHeader

                count={count}

                isInitialLoading={showSkeleton}

                isRefreshing={showRefreshIndicator}

                isUnavailable={showError}
            />


            {/* ============================================ */}
            {/* COMMUNITY CONTENT                            */}
            {/* ============================================ */}

            <div className="w-full min-w-0">

                {showSkeleton ? (

                    /* INITIAL LOADING */

                    <CommunityLoadingState />

                ) : showError ? (

                    /* ERROR STATE */

                    <CommunityErrorState

                        error={error}

                        onRetry={onRetry}
                    />

                ) : showCards ? (

                    /* PUBLIC FEEDBACK CARDS */

                    <CommunityFeedbackList

                        feedbacks={feedbacks}

                        isLoading={loading}
                    />

                ) : showEmpty ? (

                    /* EMPTY STATE */

                    <CommunityEmptyState />

                ) : null}

            </div>


            {/* ============================================ */}
            {/* SINGLE BOTTOM PAGINATION                     */}
            {/* ============================================ */}

            {showPagination && (
                <FeedbackPagination

                    page={
                        pagination.page ?? 1
                    }

                    totalPages={
                        pagination.totalPages ?? 1
                    }

                    count={
                        pagination.count ?? count
                    }

                    hasPrevious={
                        pagination.hasPrevious
                    }

                    hasNext={
                        pagination.hasNext
                    }

                    isLoading={loading}

                    onPageChange={onPageChange}

                    label="Tasdiqlangan feedbacklar sahifalari"
                />
            )}

        </section>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackCommunitySection);

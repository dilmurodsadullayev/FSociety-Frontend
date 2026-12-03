// src/components/CommentSection.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    MessageCircle,
} from "lucide-react";

// =========================================================
// REDUX ACTIONS
// =========================================================

import {
    getCommentStart,
    getCommentSuccess,
} from "../features/comments/Comment";

// =========================================================
// SERVICES
// =========================================================

import CommentService from "../services/comments";

// =========================================================
// COMPONENTS
// =========================================================

import CommentComposer from "./comment-section/CommentComposer";

import CommentItem from "./comment-section/CommentItem";

import {
    CommentsSkeleton,
    CommentsErrorState,
    EmptyComments,
} from "./comment-section/CommentStates";

// =========================================================
// UTILS
// =========================================================

import {
    getCommentErrorMessage,
} from "./comment-section/commentUtils";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./home/main/homeStyles";

// =========================================================
// FSOCIETY — COMMENT SECTION
// =========================================================
//
// Responsibilities:
//
// - Redux comments
// - Fetch comments
// - Handle API errors
// - Refresh comments after submit
// - Authenticated / guest composer
// - Render comment list
// - Loading skeleton
// - Empty state
// - Retry support
//
// Features:
//
// - Optional section header
// - Compact Home integration
// - Shared background
// - Responsive width
// - Comment count
// - Dark / Light mode
// - Accessibility support
//
// Removed:
//
// - Independent decorative background
// - Indigo ambient glow
// - Pink ambient glow
// - Community badge
// - Excessive section padding
// - Duplicate heading on Home
//
// Existing Redux and CommentService
// contracts remain unchanged.
//
// =========================================================

// =========================================================
// CONSTANTS
// =========================================================

const EMPTY_COMMENTS = [];

const EMPTY_STATE = {};

// =========================================================
// COMMENT SECTION HEADER
// =========================================================
//
// Used only when CommentSection is rendered
// with showHeader={true}.
//
// HomeCommunity provides its own header.
//
// =========================================================

const CommentsHeader = memo(
    function CommentsHeader({
        compact = false,
    }) {
        return (
            <header
                className={`
                    mx-auto

                    w-full
                    min-w-0

                    ${
                        compact
                            ? "mb-3"
                            : "mb-5 max-w-3xl text-center"
                    }
                `}
            >
                {/* =====================================
                    TITLE
                ===================================== */}

                <h2
                    id="fsociety-comments-title"

                    className={`
                        min-w-0

                        break-words

                        text-xl
                        font-black

                        leading-tight

                        tracking-[-0.035em]

                        sm:text-2xl
                        lg:text-[28px]

                        ${homeStyles.title}
                    `}
                >
                    Hamjamiyatimiz{" "}

                    <span
                        className="
                            bg-gradient-to-r

                            from-cyan-600
                            via-indigo-600
                            to-fuchsia-600

                            bg-clip-text
                            text-transparent

                            dark:from-cyan-300
                            dark:via-indigo-300
                            dark:to-fuchsia-300
                        "
                    >
                        biz haqimizda
                    </span>
                </h2>

                {/* =====================================
                    DESCRIPTION
                ===================================== */}

                <p
                    className={`
                        mt-1.5

                        min-w-0

                        text-xs
                        leading-5

                        sm:text-sm
                        sm:leading-6

                        ${homeStyles.subtitle}
                    `}
                >
                    Platformamiz foydalanuvchilarining
                    fikrlari biz uchun eng muhim rag‘bat.
                    O‘z tajribangiz bilan bo‘lishing va
                    FSociety rivojiga hissa qo‘shing.
                </p>
            </header>
        );
    }
);

// =========================================================
// COMMENT COUNT
// =========================================================

const CommentsCount = memo(
    function CommentsCount({
        count = 0,
    }) {
        const safeCount =
            Number.isSafeInteger(count) &&
            count >= 0
                ? count
                : 0;

        return (
            <span
                title={`${safeCount} ta fikr`}

                aria-label={
                    `${safeCount} ta foydalanuvchi fikri`
                }

                className="
                    inline-flex

                    shrink-0

                    items-center
                    gap-1.5

                    rounded-lg

                    border
                    border-indigo-400/20

                    bg-indigo-500/[0.07]

                    px-2.5
                    py-1

                    font-mono

                    text-[10px]
                    font-bold

                    tabular-nums

                    text-indigo-700

                    dark:border-indigo-400/20
                    dark:bg-indigo-500/[0.08]
                    dark:text-indigo-300
                "
            >
                <MessageCircle
                    size={12}

                    strokeWidth={2}

                    aria-hidden="true"

                    className="shrink-0"
                />

                {safeCount} ta
            </span>
        );
    }
);

// =========================================================
// COMMENTS LIST HEADER
// =========================================================

const CommentsListHeader = memo(
    function CommentsListHeader({
        count = 0,
    }) {
        return (
            <header
                className="
                    mb-3

                    flex
                    w-full
                    min-w-0

                    items-start
                    justify-between

                    gap-3

                    sm:items-center
                "
            >
                {/* =====================================
                    LIST INFORMATION
                ===================================== */}

                <div className="min-w-0 flex-1">

                    <h3
                        className="
                            min-w-0

                            break-words

                            text-sm
                            font-black

                            leading-5

                            text-slate-900

                            sm:text-base

                            dark:text-white
                        "
                    >
                        Foydalanuvchilar fikrlari
                    </h3>

                    <p
                        className="
                            mt-0.5

                            min-w-0

                            break-words

                            text-[11px]
                            font-medium

                            leading-4

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        So‘nggi izohlar va taassurotlar
                    </p>
                </div>

                {/* =====================================
                    COMMENTS COUNT
                ===================================== */}

                <CommentsCount
                    count={count}
                />
            </header>
        );
    }
);

// =========================================================
// COMMENT SECTION — MAIN COMPONENT
// =========================================================

function CommentSection({
    showHeader = true,

    compact = false,
}) {
    // =====================================================
    // REDUX DISPATCH
    // =====================================================

    const dispatch = useDispatch();

    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const isLoggedIn = useSelector(
        (state) =>
            Boolean(
                state.auth?.isLoggedIn
            )
    );

    // =====================================================
    // COMMENTS REDUX STATE
    // =====================================================

    const {
        comments,

        isLoading = false,
    } = useSelector(
        (state) =>
            state.comment ?? EMPTY_STATE
    );

    // =====================================================
    // LOCAL ERROR STATE
    // =====================================================

    const [
        error,
        setError,
    ] = useState(null);

    // =====================================================
    // SAFE COMMENTS
    // =====================================================

    const safeComments =
        Array.isArray(comments)
            ? comments
            : EMPTY_COMMENTS;

    // =====================================================
    // FETCH COMMENTS
    // =====================================================
    //
    // Existing API and Redux contract preserved.
    //
    // =====================================================

    const getComments = useCallback(
        async () => {
            setError(null);

            dispatch(
                getCommentStart()
            );

            try {
                const response =
                    await CommentService.getComments();

                dispatch(
                    getCommentSuccess(
                        response
                    )
                );
            } catch (requestError) {
                console.error(
                    "Commentlarni olishda xato:",

                    requestError
                );

                setError(
                    getCommentErrorMessage(
                        requestError
                    )
                );
            }
        },

        [dispatch]
    );

    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {
        void getComments();
    }, [getComments]);

    // =====================================================
    // DISPLAY STATES
    // =====================================================

    const hasComments =
        safeComments.length > 0;

    // =====================================================
    // ACCESSIBILITY
    // =====================================================
    //
    // When the internal header is disabled,
    // use an accessible section label instead.
    //
    // =====================================================

    const accessibilityProps = showHeader
        ? {
            "aria-labelledby":
                "fsociety-comments-title",
        }
        : {
            "aria-label":
                "FSociety foydalanuvchilari fikrlari",
        };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            id="feedback"

            {...accessibilityProps}

            className={`
                relative

                w-full
                min-w-0

                overflow-hidden

                bg-transparent
                dark:bg-transparent

                ${
                    compact
                        ? "p-0"
                        : "py-2 sm:py-4"
                }
            `}
        >
            {/* =============================================
                SHARED BACKGROUND

                No separate background.

                No decorative glows.

                The parent container controls
                the background appearance.
            ============================================= */}

            <div
                className={`
                    relative

                    mx-auto

                    w-full
                    min-w-0

                    ${
                        compact
                            ? "max-w-none"
                            : "max-w-5xl"
                    }
                `}
            >
                {/* =========================================
                    OPTIONAL SECTION HEADER

                    HomeCommunity passes:

                    showHeader={false}

                    This prevents the duplicate header
                    on the Home page.
                ========================================= */}

                {showHeader && (
                    <CommentsHeader
                        compact={compact}
                    />
                )}

                {/* =========================================
                    COMMENT COMPOSER

                    Existing component preserved.

                    Compact mode overrides the old
                    wrapper's max-width and bottom margin.

                    No CommentForm logic changed.
                ========================================= */}

                <div
                    className={`
                        w-full
                        min-w-0

                        ${
                            compact
                                ? `
                                    mb-3

                                    [&>div]:mb-0
                                    [&>div]:max-w-none
                                `
                                : ""
                        }
                    `}
                >
                    <CommentComposer
                        isLoggedIn={isLoggedIn}

                        onSuccess={getComments}
                    />
                </div>

                {/* =========================================
                    COMMENTS LIST
                ========================================= */}

                <div
                    className={`
                        mx-auto

                        w-full
                        min-w-0

                        ${
                            compact
                                ? "max-w-none"
                                : "max-w-3xl"
                        }
                    `}
                >
                    {/* =====================================
                        LIST HEADER
                    ===================================== */}

                    <CommentsListHeader
                        count={
                            safeComments.length
                        }
                    />

                    {/* =====================================
                        COMMENTS CONTENT

                        Error takes priority over loading
                        to prevent a stuck skeleton.

                        Original rendering order preserved.
                    ===================================== */}

                    <div
                        aria-busy={
                            Boolean(isLoading) &&
                            !error
                        }

                        className="
                            w-full
                            min-w-0
                        "
                    >
                        {/* =================================
                            ERROR STATE
                        ================================= */}

                        {error ? (
                            <CommentsErrorState
                                message={error}

                                onRetry={getComments}
                            />

                        ) : isLoading ? (

                            /* =============================
                                LOADING SKELETON
                            ============================= */

                            <CommentsSkeleton />

                        ) : !hasComments ? (

                            /* =============================
                                EMPTY STATE
                            ============================= */

                            <EmptyComments />

                        ) : (

                            /* =============================
                                COMMENTS LIST
                            ============================= */

                            <div
                                className="
                                    w-full
                                    min-w-0

                                    space-y-2.5

                                    sm:space-y-3
                                "
                            >
                                {safeComments.map(
                                    (
                                        comment,

                                        index
                                    ) => (
                                        <CommentItem
                                            key={
                                                comment?.id ??
                                                `comment-${index}`
                                            }

                                            comment={
                                                comment
                                            }
                                        />
                                    )
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* =========================================
                    END OF SECTION

                    No decorative footer.
                    No additional vertical spacing.
                ========================================= */}

            </div>
        </section>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(CommentSection);
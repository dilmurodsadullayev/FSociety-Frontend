
// src/pages/assignments/mentor/MentorSubmissionReviewPage.jsx

import React, {
    memo,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Inbox,
    Loader2,
    MessageSquare,
    RefreshCw,
    ShieldAlert,
    X,
} from "lucide-react";

// =========================================================
// REDUX
// =========================================================

import {
    MENTOR_REQUEST_STATUS,

    fetchMentorSubmissionDetail,
    fetchMentorSubmissionAttempts,
    fetchMentorSubmissionAttempt,

    selectAssignmentMentorState,
    selectMentorSubmissionDetailState,
    selectMentorSubmissionAttemptsState,
    selectMentorSubmissionAttemptState,
    selectMentorMutationState,

    clearMentorWorkspace,
    clearMentorSubmissionDetail,
    clearMentorSubmissionReviews,
} from "../../../features/assignments/assignmentMentorSlice";

// =========================================================
// API
// =========================================================

import {
    normalizeAssignmentResourceId,
} from "../../../services/assignments/assignmentsApi";

// =========================================================
// UTILITIES
// =========================================================

import {
    EMPTY_REVIEW_DRAFT,
} from "../../../utils/assignments/mentorReviewUtils";

// =========================================================
// MENTOR COMPONENTS
// =========================================================

import MentorReviewHeader
    from "../../../components/assignments/mentor/review/MentorReviewHeader";

import MentorReviewAttemptHistory
    from "../../../components/assignments/mentor/review/MentorReviewAttemptHistory";

import MentorReviewCodeEditor
    from "../../../components/assignments/mentor/review/MentorReviewCodeEditor";

import MentorReviewNotesPanel
    from "../../../components/assignments/mentor/review/MentorReviewNotesPanel";

import MentorReviewGradingPanel
    from "../../../components/assignments/mentor/review/MentorReviewGradingPanel";

import MentorReviewActions
    from "../../../components/assignments/mentor/review/MentorReviewActions";

// =========================================================
// MENTOR PERMISSIONS
// =========================================================

import {
    getMentorUserId,
    hasMentorPermission,
} from "./MentorAssignmentCreatePage";

// =========================================================
// FSOCIETY — MENTOR SUBMISSION REVIEW PAGE
// =========================================================

const QUEUE_ROUTE = "/assignments/mentor/submissions";

const ASSIGNMENTS_ROUTE = "/assignments";

const PAGE_SIZE = 10;

const EMPTY_NOTES = Object.freeze([]);

const EMPTY_ATTEMPTS = Object.freeze([]);

const {
    IDLE,
    LOADING,
    SUCCEEDED,
    FAILED,
} = MENTOR_REQUEST_STATUS;

// =========================================================
// SHARED STYLES
// =========================================================

const PAGE_CLASS = `
    relative z-10 mx-auto
    w-full min-w-0 max-w-[1600px]
    space-y-4
    px-3 pb-8 pt-3
    sm:px-5 sm:pt-5
    lg:px-6
`;

const PANEL_CLASS = `
    min-w-0 rounded-2xl border
    border-slate-200/90 bg-white/95 shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#141b28]/95
`;

const BUTTON_CLASS = `
    inline-flex min-h-[36px]
    items-center justify-center gap-2
    rounded-xl border px-3 py-2

    border-slate-200 bg-white
    text-xs font-semibold text-slate-600

    hover:border-violet-400
    hover:text-violet-600

    dark:border-white/10
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:text-violet-300

    outline-none transition-colors

    focus-visible:ring-2
    focus-visible:ring-violet-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    motion-reduce:transition-none
`;

// =========================================================
// RESOURCE VALIDATION
// =========================================================

const getValidId = (value) => {
    try {
        const id = normalizeAssignmentResourceId(value);

        if (
            id.length > 19 ||
            (
                id.length === 19 &&
                id > "9223372036854775807"
            )
        ) {
            return null;
        }

        return id;

    } catch {
        return null;
    }
};

const isValidObject = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

const getErrorMessage = (
    error,
    fallback = "Ma’lumotlarni yuklashda xatolik yuz berdi."
) => {
    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    if (
        typeof error === "string" &&
        error.trim()
    ) {
        return error;
    }

    return fallback;
};

// =========================================================
// SCOPED REQUEST STATE
// =========================================================
//
// Only display data belonging to the current submission
// and selected immutable attempt.
//
// =========================================================

const getScopedRequest = (request, matches) => {
    if (!request || !matches) {
        return {
            loading: true,
            loaded: false,
            error: null,
            data: null,
        };
    }

    return {
        loading:
            request.status === IDLE ||
            request.status === LOADING,

        loaded:
            request.status === SUCCEEDED,

        error:
            request.status === FAILED
                ? request.error ||
                    "So‘rovni bajarib bo‘lmadi."
                : null,

        data:
            request.status === SUCCEEDED
                ? request.data
                : null,
    };
};

// =========================================================
// PAGINATED ATTEMPT RESPONSE VALIDATION
// =========================================================

const isValidAttemptHistory = (
    data,
    submissionId
) => {
    if (
        !isValidObject(data) ||
        !Array.isArray(data.results) ||
        !Number.isSafeInteger(data.count) ||
        data.count < 0
    ) {
        return false;
    }

    return data.results.every(
        (attempt) =>
            isValidObject(attempt) &&
            getValidId(attempt.id) !== null &&
            getValidId(attempt.submission) === submissionId &&
            Number.isSafeInteger(attempt.attempt_number) &&
            attempt.attempt_number > 0
    );
};

// =========================================================
// SOURCE CODE RESPONSE VALIDATION
// =========================================================

const isValidAttemptDetail = (
    attempt,
    submissionId,
    attemptId
) => (
    isValidObject(attempt) &&
    getValidId(attempt.id) === attemptId &&
    getValidId(attempt.submission) === submissionId &&
    typeof attempt.source_code === "string"
);

// =========================================================
// PAGE STATE COMPONENT
// =========================================================

const ReviewPageState = memo(function ReviewPageState({
    icon: Icon,
    title,
    description,
    loading = false,
    children,
}) {
    return (
        <div
            role={loading ? "status" : undefined}
            aria-busy={loading || undefined}
            className={`
                flex min-h-[260px] flex-col
                items-center justify-center
                px-4 py-8 text-center

                ${PANEL_CLASS}
            `}
        >
            <div
                className="
                    mb-4 flex h-16 w-16
                    items-center justify-center
                    rounded-2xl

                    bg-violet-500/10
                    text-violet-600

                    dark:text-violet-400
                "
            >
                <Icon
                    size={29}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className={
                        loading
                            ? "motion-safe:animate-spin"
                            : ""
                    }
                />
            </div>

            <h2
                className="
                    text-sm font-bold
                    text-slate-900 dark:text-slate-100
                    sm:text-base
                "
            >
                {title}
            </h2>

            {description && (
                <p
                    className="
                        mt-2 max-w-md break-words
                        text-xs leading-relaxed

                        text-slate-500
                        dark:text-slate-400

                        sm:text-sm
                    "
                >
                    {description}
                </p>
            )}

            {children && (
                <div
                    className="
                        mt-5 flex flex-wrap
                        justify-center gap-2
                    "
                >
                    {children}
                </div>
            )}
        </div>
    );
});

// =========================================================
// BACK TO QUEUE
// =========================================================

const BackToQueue = memo(function BackToQueue() {
    return (
        <Link
            to={QUEUE_ROUTE}
            className={BUTTON_CLASS}
        >
            <ArrowLeft
                size={15}
                aria-hidden="true"
            />

            Yechimlar markaziga qaytish
        </Link>
    );
});

// =========================================================
// RETRY BUTTON
// =========================================================

const RetryButton = memo(function RetryButton({
    onClick,
    disabled = false,
    label = "Qayta urinish",
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={BUTTON_CLASS}
        >
            <RefreshCw
                size={15}
                aria-hidden="true"
            />

            {label}
        </button>
    );
});

// =========================================================
// STUDENT NOTE
// =========================================================

const StudentNote = memo(function StudentNote({
    attempt,
}) {
    if (!attempt) return null;

    const note =
        typeof attempt.student_note === "string"
            ? attempt.student_note.trim()
            : "";

    return (
        <section
            aria-label="O‘quvchi izohi"
            className={`${PANEL_CLASS} p-4`}
        >
            <div className="flex items-center gap-2.5">
                <div
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-xl

                        bg-violet-500/10
                        text-violet-600

                        dark:text-violet-400
                    "
                >
                    <MessageSquare size={18} />
                </div>

                <div className="min-w-0">
                    <h2
                        className="
                            text-xs font-bold
                            text-slate-800
                            dark:text-slate-100
                        "
                    >
                        O‘quvchi izohi
                    </h2>

                    <p
                        className="
                            mt-0.5 text-[10px]
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {attempt.attempt_number}-urinish
                    </p>
                </div>
            </div>

            <div
                className="
                    mt-3 rounded-xl border p-3

                    border-slate-200/80
                    bg-slate-50/70

                    dark:border-white/[0.06]
                    dark:bg-white/[0.025]
                "
            >
                <p
                    className="
                        max-h-60 overflow-y-auto
                        whitespace-pre-wrap break-words

                        text-xs leading-relaxed
                        text-slate-600
                        dark:text-slate-400

                        sm:text-sm
                    "
                >
                    {note ||
                        "O‘quvchi izoh qoldirmagan."}
                </p>
            </div>
        </section>
    );
});

// =========================================================
// REVIEW RESULT NOTICE
// =========================================================

const ReviewResultNotice = memo(
    function ReviewResultNotice({
        notice,
        onClose,
    }) {
        if (!notice) return null;

        const success = notice.kind === "success";

        const Icon = success
            ? CheckCircle2
            : AlertCircle;

        return (
            <section
                role={success ? "status" : "alert"}
                className={`
                    flex min-w-0 items-start gap-3
                    rounded-2xl border p-3.5 sm:p-4

                    ${success
                        ? `
                            border-emerald-500/20
                            bg-emerald-500/[0.06]
                            text-emerald-700
                            dark:text-emerald-400
                        `
                        : `
                            border-amber-500/20
                            bg-amber-500/[0.06]
                            text-amber-700
                            dark:text-amber-400
                        `}
                `}
            >
                <Icon
                    size={21}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                />

                <div className="min-w-0 flex-1">
                    <p
                        className="
                            break-words text-xs
                            font-semibold sm:text-sm
                        "
                    >
                        {notice.message}
                    </p>

                    {notice.attemptId && (
                        <p
                            className="
                                mt-1 text-[10px]
                                opacity-80
                            "
                        >
                            Urinish ID: #{notice.attemptId}
                        </p>
                    )}

                    {Array.isArray(notice.details) &&
                        notice.details.length > 0 && (
                            <ul
                                className="
                                    mt-2 list-disc
                                    space-y-1 pl-4 text-xs
                                "
                            >
                                {notice.details.map(
                                    (message, index) => (
                                        <li
                                            key={index}
                                            className="break-words"
                                        >
                                            {message}
                                        </li>
                                    )
                                )}
                            </ul>
                        )}
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Xabarni yopish"
                    title="Xabarni yopish"
                    className="
                        flex h-7 w-7 shrink-0
                        items-center justify-center
                        rounded-lg

                        hover:bg-black/5
                        dark:hover:bg-white/[0.05]

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-violet-500
                    "
                >
                    <X size={16} />
                </button>
            </section>
        );
    }
);

// =========================================================
// AUTHENTICATED MENTOR REVIEW WORKSPACE
// =========================================================

function MentorReviewWorkspace({
    submissionId,
}) {
    const dispatch = useDispatch();

    // =====================================================
    // REDUX STATES
    // =====================================================

    const detailState = useSelector(
        selectMentorSubmissionDetailState
    );

    const attemptsState = useSelector(
        selectMentorSubmissionAttemptsState
    );

    const attemptState = useSelector(
        selectMentorSubmissionAttemptState
    );

    const reviewMutationState = useSelector(
        selectMentorMutationState
    );

    const reviewMutationBusy =
        reviewMutationState.status === LOADING;

    // =====================================================
    // WORKSPACE STATE
    // =====================================================

    const workspaceMountedRef = useRef(false);

    const [attemptPage, setAttemptPage] = useState(1);

    const [
        preferredAttemptId,
        setPreferredAttemptId,
    ] = useState(null);

    // Review notes are isolated by attempt ID.

    const [reviewDrafts, setReviewDrafts] = useState({});

    // Score, decision and feedback are isolated by attempt ID.

    const [gradingDrafts, setGradingDrafts] = useState({});

    const [reviewCursor, setReviewCursor] = useState(null);

    const [reviewNotice, setReviewNotice] = useState(null);

    // Independent refresh versions.

    const [detailRefresh, setDetailRefresh] = useState(0);

    const [historyRefresh, setHistoryRefresh] = useState(0);

    const [sourceRefresh, setSourceRefresh] = useState(0);

    const [reviewRefresh, setReviewRefresh] = useState(0);

    // =====================================================
    // WORKSPACE LIFECYCLE
    // =====================================================
    //
    // Clear private workspace data when leaving.
    //
    // clearMentorWorkspace preserves active mutation locks.
    //
    // =====================================================

    useEffect(() => {
        workspaceMountedRef.current = true;

        dispatch(clearMentorWorkspace());

        return () => {
            workspaceMountedRef.current = false;

            dispatch(clearMentorWorkspace());
        };
    }, [
        dispatch,
        submissionId,
    ]);

    // =====================================================
    // FETCH SUBMISSION DETAIL
    // =====================================================
    //
    // Do not refresh mutable submission data while
    // a review mutation is active.
    //
    // When the mutation finishes, reload the server state.
    // This also handles navigation during active requests.
    //
    // =====================================================

    useEffect(() => {
        if (reviewMutationBusy) {
            return undefined;
        }

        const request = dispatch(
            fetchMentorSubmissionDetail(
                submissionId
            )
        );

        return () => {
            request.abort();
        };
    }, [
        dispatch,
        submissionId,
        detailRefresh,
        reviewMutationBusy,
    ]);

    // =====================================================
    // SCOPED SUBMISSION DETAIL
    // =====================================================

    const detailMatches =
        detailState.params?.submissionId ===
        submissionId;

    const detailRequest = getScopedRequest(
        detailState,
        detailMatches
    );

    const submissionValid =
        detailRequest.loaded &&
        isValidObject(detailRequest.data) &&
        getValidId(detailRequest.data.id) === submissionId &&
        isValidObject(detailRequest.data.assignment) &&
        isValidObject(detailRequest.data.student);

    const submission = submissionValid
        ? detailRequest.data
        : null;

    // =====================================================
    // FETCH ATTEMPT HISTORY
    // =====================================================

    useEffect(() => {
        if (!submissionValid) {
            return undefined;
        }

        const request = dispatch(
            fetchMentorSubmissionAttempts({
                submissionId,

                params: {
                    page: attemptPage,
                    page_size: PAGE_SIZE,
                },
            })
        );

        return () => {
            request.abort();
        };
    }, [
        dispatch,
        submissionId,
        submissionValid,
        attemptPage,
        historyRefresh,
    ]);

    // =====================================================
    // SCOPED ATTEMPT HISTORY
    // =====================================================

    const historyMatches =
        attemptsState.params?.submissionId === submissionId &&
        attemptsState.params?.page === attemptPage &&
        attemptsState.params?.page_size === PAGE_SIZE;

    const historyRequest = getScopedRequest(
        attemptsState,
        historyMatches
    );

    const historyData = historyRequest.data;

    const historyValid =
        historyRequest.loaded &&
        isValidAttemptHistory(
            historyData,
            submissionId
        );

    const attempts = historyValid
        ? historyData.results
        : EMPTY_ATTEMPTS;

    const historyError =
        historyRequest.error ||
        (
            historyRequest.loaded && !historyValid
                ? "Urinishlar ro‘yxati noto‘g‘ri formatda keldi."
                : null
        );

    // =====================================================
    // SELECT ACTIVE ATTEMPT
    // =====================================================
    //
    // The first attempt on page one is the latest attempt
    // according to the backend ordering.
    //
    // =====================================================

    const preferredAttempt = attempts.find(
        (attempt) =>
            getValidId(attempt.id) ===
            preferredAttemptId
    );

    const selectedAttempt =
        preferredAttempt ||
        attempts[0] ||
        null;

    const selectedAttemptId = selectedAttempt
        ? getValidId(selectedAttempt.id)
        : null;

    // =====================================================
    // FETCH IMMUTABLE SOURCE CODE
    // =====================================================

    useEffect(() => {
        if (
            !submissionValid ||
            !historyValid ||
            !selectedAttemptId
        ) {
            return undefined;
        }

        const request = dispatch(
            fetchMentorSubmissionAttempt({
                submissionId,
                attemptId: selectedAttemptId,
            })
        );

        return () => {
            request.abort();
        };
    }, [
        dispatch,
        submissionId,
        submissionValid,
        historyValid,
        selectedAttemptId,
        sourceRefresh,
    ]);

    // =====================================================
    // SCOPED SOURCE CODE RESPONSE
    // =====================================================

    const sourceMatches =
        selectedAttemptId !== null &&
        attemptState.params?.submissionId === submissionId &&
        attemptState.params?.attemptId === selectedAttemptId;

    const sourceRequest = getScopedRequest(
        attemptState,
        sourceMatches
    );

    const sourceData = sourceRequest.data;

    const sourceValid =
        sourceRequest.loaded &&
        isValidAttemptDetail(
            sourceData,
            submissionId,
            selectedAttemptId
        );

    const activeAttempt = sourceValid
        ? sourceData
        : null;

    const sourceError =
        sourceRequest.error ||
        (
            sourceRequest.loaded && !sourceValid
                ? "Tanlangan urinish kodi noto‘g‘ri formatda keldi."
                : null
        );

    // =====================================================
    // CURRENT ATTEMPT DRAFTS
    // =====================================================

    const currentDraftNotes =
        selectedAttemptId
            ? reviewDrafts[selectedAttemptId] ||
                EMPTY_NOTES
            : EMPTY_NOTES;

    const currentGradingDraft =
        selectedAttemptId
            ? gradingDrafts[selectedAttemptId] ||
                EMPTY_REVIEW_DRAFT
            : EMPTY_REVIEW_DRAFT;

    const currentCursor =
        reviewCursor?.attemptId === selectedAttemptId
            ? reviewCursor
            : null;

    // =====================================================
    // REFRESH WORKSPACE DATA
    // =====================================================

    const reloadWorkspace = () => {
        dispatch(clearMentorSubmissionDetail());

        dispatch(clearMentorSubmissionReviews());

        setPreferredAttemptId(null);
        setAttemptPage(1);
        setReviewCursor(null);

        setDetailRefresh(
            (previous) => previous + 1
        );

        setHistoryRefresh(
            (previous) => previous + 1
        );

        setSourceRefresh(
            (previous) => previous + 1
        );

        setReviewRefresh(
            (previous) => previous + 1
        );
    };

    // =====================================================
    // MANUAL REFRESH
    // =====================================================

    const handleRefresh = () => {
        if (reviewMutationBusy) {
            return;
        }

        // Preserve unsaved review and grading drafts.

        reloadWorkspace();
    };

    const handleHistoryRetry = () => {
        if (reviewMutationBusy) {
            return;
        }

        setHistoryRefresh(
            (previous) => previous + 1
        );
    };

    const handleSourceRetry = () => {
        if (reviewMutationBusy) {
            return;
        }

        setSourceRefresh(
            (previous) => previous + 1
        );
    };

    // =====================================================
    // SELECT ANOTHER ATTEMPT
    // =====================================================

    const handleSelectAttempt = (attemptId) => {
        if (reviewMutationBusy) {
            return;
        }

        const validId = getValidId(attemptId);

        if (!validId) {
            return;
        }

        const exists = attempts.some(
            (attempt) =>
                getValidId(attempt.id) === validId
        );

        if (!exists) {
            return;
        }

        if (selectedAttemptId === validId) {
            return;
        }

        setPreferredAttemptId(validId);

        setReviewCursor(null);
    };

    // =====================================================
    // ATTEMPT HISTORY PAGINATION
    // =====================================================

    const handlePageChange = (page) => {
        if (reviewMutationBusy) {
            return;
        }

        if (
            !Number.isSafeInteger(page) ||
            page < 1 ||
            page === attemptPage
        ) {
            return;
        }

        const totalPages = historyValid
            ? Math.max(
                1,
                Math.ceil(historyData.count / PAGE_SIZE)
            )
            : null;

        if (
            totalPages !== null &&
            page > totalPages
        ) {
            return;
        }

        setPreferredAttemptId(null);

        setReviewCursor(null);

        setAttemptPage(page);
    };

    // =====================================================
    // MONACO CURSOR CHANGE
    // =====================================================

    const handleCursorChange = (position) => {
        if (
            !selectedAttemptId ||
            !Number.isSafeInteger(position?.lineNumber) ||
            position.lineNumber < 1 ||
            !Number.isSafeInteger(position?.column) ||
            position.column < 1
        ) {
            return;
        }

        const nextCursor = {
            attemptId: selectedAttemptId,
            lineNumber: position.lineNumber,
            column: position.column,
        };

        setReviewCursor((previous) => {
            if (
                previous?.attemptId === nextCursor.attemptId &&
                previous?.lineNumber === nextCursor.lineNumber &&
                previous?.column === nextCursor.column
            ) {
                return previous;
            }

            return nextCursor;
        });
    };

    // =====================================================
    // REVIEW NOTE DRAFT HANDLER
    // =====================================================

    const handleChangeNotes = (update) => {
        if (
            reviewMutationBusy ||
            !selectedAttemptId ||
            typeof update !== "function"
        ) {
            return;
        }

        const attemptId = selectedAttemptId;

        setReviewDrafts((previous) => {
            const current =
                previous[attemptId] ||
                EMPTY_NOTES;

            const next = update(current);

            if (
                !Array.isArray(next) ||
                next === current
            ) {
                return previous;
            }

            return {
                ...previous,
                [attemptId]: next,
            };
        });
    };

    // =====================================================
    // GRADING DRAFT HANDLER
    // =====================================================

    const handleChangeDraft = (update) => {
        if (
            reviewMutationBusy ||
            !selectedAttemptId ||
            typeof update !== "function"
        ) {
            return;
        }

        const attemptId = selectedAttemptId;

        setGradingDrafts((previous) => {
            const current =
                previous[attemptId] ||
                EMPTY_REVIEW_DRAFT;

            const next = update(current);

            if (
                !isValidObject(next) ||
                next === current
            ) {
                return previous;
            }

            return {
                ...previous,

                [attemptId]: {
                    score: next.score,
                    decision: next.decision,
                    feedback: next.feedback,
                },
            };
        });
    };

    // =====================================================
    // REMOVE COMPLETED ATTEMPT DRAFTS
    // =====================================================

    const clearAttemptDrafts = (attemptId) => {
        const validId = getValidId(attemptId);

        if (!validId) {
            return;
        }

        setReviewDrafts((previous) => {
            if (
                !Object.prototype.hasOwnProperty.call(
                    previous,
                    validId
                )
            ) {
                return previous;
            }

            const next = { ...previous };

            delete next[validId];

            return next;
        });

        setGradingDrafts((previous) => {
            if (
                !Object.prototype.hasOwnProperty.call(
                    previous,
                    validId
                )
            ) {
                return previous;
            }

            const next = { ...previous };

            delete next[validId];

            return next;
        });
    };

    // =====================================================
    // HANDLE REVIEW MUTATION RESULT
    // =====================================================
    //
    // Successful finalization clears only its own draft.
    //
    // Failed or uncertain requests preserve draft data.
    //
    // Never automatically repeat a write request.
    //
    // =====================================================

    const handleReviewResult = (result) => {
        if (
            !workspaceMountedRef.current ||
            getValidId(result?.submissionId) !== submissionId ||
            !getValidId(result?.attemptId)
        ) {
            return;
        }

        setReviewNotice(result);

        if (result.finalized === true) {
            clearAttemptDrafts(
                result.attemptId
            );
        }

        if (result.refresh === true) {
            reloadWorkspace();
        }
    };

    // =====================================================
    // HEADER LOADING STATE
    // =====================================================

    const workspaceRefreshing =
        reviewMutationBusy ||
        historyRequest.loading ||
        (
            Boolean(selectedAttemptId) &&
            sourceRequest.loading
        );

    // =====================================================
    // SUBMISSION LOADING STATE
    // =====================================================

    if (detailRequest.loading) {
        return (
            <main className={PAGE_CLASS}>
                <BackToQueue />

                <ReviewResultNotice
                    notice={reviewNotice}
                    onClose={() => setReviewNotice(null)}
                />

                <ReviewPageState
                    icon={Loader2}
                    title={
                        reviewMutationBusy
                            ? "Tekshiruv saqlanmoqda"
                            : "Yechim yuklanmoqda"
                    }
                    description={
                        reviewMutationBusy
                            ? "Serverdagi yakuniy amal bajarilmoqda."
                            : "O‘quvchi yuborgan yechim ma’lumotlari olinmoqda."
                    }
                    loading
                />
            </main>
        );
    }

    // =====================================================
    // SUBMISSION ERROR STATE
    // =====================================================

    if (
        detailRequest.error ||
        !submissionValid
    ) {
        const errorStatus = Number(
            detailRequest.error?.status
        );

        const accessDenied =
            errorStatus === 401 ||
            errorStatus === 403 ||
            errorStatus === 404;

        return (
            <main className={PAGE_CLASS}>
                <ReviewResultNotice
                    notice={reviewNotice}
                    onClose={() => setReviewNotice(null)}
                />

                <ReviewPageState
                    icon={
                        accessDenied
                            ? ShieldAlert
                            : AlertCircle
                    }

                    title={
                        accessDenied
                            ? "Yechim mavjud emas yoki kirish cheklangan"
                            : "Yechimni yuklab bo‘lmadi"
                    }

                    description={
                        accessDenied
                            ? "Ushbu yechimni ko‘rish huquqingizni tekshiring."
                            : detailRequest.error
                                ? getErrorMessage(
                                    detailRequest.error
                                )
                                : "Server javobi kutilgan formatga mos emas."
                    }
                >
                    <BackToQueue />

                    {!accessDenied && (
                        <RetryButton
                            onClick={handleRefresh}
                            disabled={reviewMutationBusy}
                        />
                    )}
                </ReviewPageState>
            </main>
        );
    }

    // =====================================================
    // MAIN REVIEW WORKSPACE
    // =====================================================

    return (
        <main className={PAGE_CLASS}>

            {/* =============================================
                MENTOR REVIEW HEADER
            ============================================= */}

            <MentorReviewHeader
                submission={submission}
                refreshing={workspaceRefreshing}
                onRefresh={handleRefresh}
            />

            {/* =============================================
                REVIEW RESULT NOTIFICATION
            ============================================= */}

            <ReviewResultNotice
                notice={reviewNotice}
                onClose={() => setReviewNotice(null)}
            />

            {/* =============================================
                ACTIVE MUTATION NOTICE
            ============================================= */}

            {reviewMutationBusy && (
                <div
                    role="status"
                    className="
                        flex items-start gap-3
                        rounded-xl border p-3.5

                        border-violet-500/20
                        bg-violet-500/[0.05]

                        text-violet-700
                        dark:text-violet-300
                    "
                >
                    <Loader2
                        size={18}
                        className="
                            mt-0.5 shrink-0
                            motion-safe:animate-spin
                        "
                    />

                    <div className="min-w-0">
                        <p className="text-xs font-semibold">
                            Tekshiruv amali bajarilmoqda
                        </p>

                        <p
                            className="
                                mt-1 text-[11px]
                                leading-relaxed opacity-80
                            "
                        >
                            Server javobi kelguncha baholar,
                            izohlar va urinishlar boshqaruvi
                            vaqtincha bloklangan.
                        </p>
                    </div>
                </div>
            )}

            {/* =============================================
                WORKSPACE LAYOUT
            ============================================= */}

            <div
                className="
                    grid min-w-0 grid-cols-1
                    items-start gap-4

                    lg:grid-cols-[280px_minmax(0,1fr)]
                    xl:grid-cols-[320px_minmax(0,1fr)]
                "
            >

                {/* =========================================
                    LEFT SIDEBAR
                ========================================= */}

                <aside
                    className="
                        min-w-0 space-y-4
                        lg:sticky lg:top-24
                    "
                >

                    {/* ATTEMPT HISTORY */}

                    <div
                        aria-busy={reviewMutationBusy}
                        className={
                            reviewMutationBusy
                                ? "opacity-70"
                                : ""
                        }
                    >
                        <MentorReviewAttemptHistory
                            attempts={attempts}

                            count={
                                historyValid
                                    ? historyData.count
                                    : 0
                            }

                            selectedAttemptId={
                                selectedAttemptId
                            }

                            page={attemptPage}

                            pageSize={PAGE_SIZE}

                            hasNext={
                                historyValid &&
                                Boolean(historyData.next)
                            }

                            hasPrevious={
                                historyValid &&
                                Boolean(historyData.previous)
                            }

                            loading={historyRequest.loading}

                            error={historyError}

                            onSelect={handleSelectAttempt}

                            onPageChange={handlePageChange}

                            onRetry={handleHistoryRetry}
                        />
                    </div>

                    {/* STUDENT NOTE */}

                    {activeAttempt && (
                        <StudentNote
                            attempt={activeAttempt}
                        />
                    )}

                </aside>

                {/* =========================================
                    RIGHT REVIEW WORKSPACE
                ========================================= */}

                <div className="min-w-0 space-y-4">

                    {/* ATTEMPT HISTORY LOADING */}

                    {historyRequest.loading ? (
                        <ReviewPageState
                            icon={Loader2}
                            title="Urinishlar yuklanmoqda"
                            description="Yuborilgan kod nusxalari olinmoqda."
                            loading
                        />

                    ) : historyError ? (

                        /* ATTEMPT HISTORY ERROR */

                        <ReviewPageState
                            icon={AlertCircle}
                            title="Urinishlarni yuklab bo‘lmadi"
                            description={
                                getErrorMessage(historyError)
                            }
                        >
                            <RetryButton
                                onClick={handleHistoryRetry}
                                disabled={reviewMutationBusy}
                            />
                        </ReviewPageState>

                    ) : !selectedAttemptId ? (

                        /* EMPTY ATTEMPT HISTORY */

                        <ReviewPageState
                            icon={Inbox}
                            title="Ko‘rish uchun kod mavjud emas"
                            description="Ushbu yechimga tegishli yuborilgan urinish topilmadi."
                        />

                    ) : sourceRequest.loading ? (

                        /* SOURCE CODE LOADING */

                        <ReviewPageState
                            icon={Loader2}
                            title="Kod yuklanmoqda"
                            description="Tanlangan urinishning yuborilgan kodi olinmoqda."
                            loading
                        />

                    ) : sourceError || !sourceValid ? (

                        /* SOURCE CODE ERROR */

                        <ReviewPageState
                            icon={AlertCircle}
                            title="Kodni yuklab bo‘lmadi"
                            description={
                                getErrorMessage(sourceError)
                            }
                        >
                            <RetryButton
                                onClick={handleSourceRetry}
                                disabled={reviewMutationBusy}
                            />
                        </ReviewPageState>

                    ) : (

                        /* =================================
                            ACTIVE CODE REVIEW WORKSPACE
                        ================================= */

                        <>

                            {/* =============================
                                01. MONACO CODE EDITOR
                            ============================= */}

                            <MentorReviewCodeEditor
                                key={
                                    `editor-${selectedAttemptId}`
                                }

                                attempt={activeAttempt}

                                assignment={
                                    submission.assignment
                                }

                                onCursorChange={
                                    handleCursorChange
                                }
                            />

                            {/* =============================
                                02. CODE REVIEW NOTES
                            ============================= */}

                            <MentorReviewNotesPanel
                                key={
                                    `notes-${selectedAttemptId}`
                                }

                                submission={submission}

                                attempt={activeAttempt}

                                cursor={currentCursor}

                                draftNotes={
                                    currentDraftNotes
                                }

                                disabled={
                                    reviewMutationBusy
                                }

                                refreshVersion={
                                    reviewRefresh
                                }

                                onChangeNotes={
                                    handleChangeNotes
                                }
                            />

                            {/* =============================
                                03. REVIEW GRADING
                            ============================= */}

                            <MentorReviewGradingPanel
                                key={
                                    `grading-${selectedAttemptId}`
                                }

                                submission={submission}

                                attempt={activeAttempt}

                                draft={
                                    currentGradingDraft
                                }

                                notes={
                                    currentDraftNotes
                                }

                                disabled={
                                    reviewMutationBusy
                                }

                                onChangeDraft={
                                    handleChangeDraft
                                }
                            />

                            {/* =============================
                                04. FINAL REVIEW ACTIONS
                            ============================= */}

                            <MentorReviewActions
                                key={
                                    `actions-${selectedAttemptId}`
                                }

                                submission={submission}

                                attempt={activeAttempt}

                                draft={
                                    currentGradingDraft
                                }

                                notes={
                                    currentDraftNotes
                                }

                                disabled={
                                    reviewMutationBusy
                                }

                                onResult={
                                    handleReviewResult
                                }
                            />

                        </>
                    )}

                </div>
            </div>
        </main>
    );
}

// =========================================================
// PROTECTED MENTOR SUBMISSION REVIEW PAGE
// =========================================================

export default function MentorSubmissionReviewPage() {

    // =====================================================
    // ROUTE PARAMETER
    // =====================================================

    const {
        submissionId: routeSubmissionId,
    } = useParams();

    const submissionId = getValidId(
        routeSubmissionId
    );

    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const auth = useSelector(
        (state) => state.auth
    );

    const mentorState = useSelector(
        selectAssignmentMentorState
    );

    const user = auth?.user;

    const userId = getMentorUserId(user);

    // =====================================================
    // AUTHENTICATION LOADING
    // =====================================================

    if (auth?.isLoading !== false) {
        return (
            <main className={PAGE_CLASS}>
                <ReviewPageState
                    icon={Loader2}
                    title="Sessiya tekshirilmoqda"
                    description="Mentor huquqlari tekshirilmoqda."
                    loading
                />
            </main>
        );
    }

    // =====================================================
    // MENTOR PERMISSION
    // =====================================================

    const canAccess =
        auth?.isLoggedIn === true &&
        userId !== null &&
        hasMentorPermission(user);

    if (!canAccess) {
        return (
            <main className={PAGE_CLASS}>
                <ReviewPageState
                    icon={ShieldAlert}
                    title="Kirish huquqi mavjud emas"
                    description="Bu sahifa faqat faol mentorlar uchun mo‘ljallangan."
                >
                    <Link
                        to={ASSIGNMENTS_ROUTE}
                        className={BUTTON_CLASS}
                    >
                        <ArrowLeft
                            size={15}
                            aria-hidden="true"
                        />

                        Topshiriqlarga qaytish
                    </Link>
                </ReviewPageState>
            </main>
        );
    }

    // =====================================================
    // REDUX ACCOUNT ISOLATION
    // =====================================================
    //
    // Private review data must belong to
    // the authenticated account.
    //
    // =====================================================

    if (mentorState.ownerId !== userId) {
        return (
            <main className={PAGE_CLASS}>
                <ReviewPageState
                    icon={ShieldAlert}
                    title="Mentor sessiyasi sinxronlanmagan"
                    description="Sahifani yangilang va qayta urinib ko‘ring."
                >
                    <RetryButton
                        label="Sahifani yangilash"
                        onClick={() =>
                            window.location.reload()
                        }
                    />

                    <BackToQueue />
                </ReviewPageState>
            </main>
        );
    }

    // =====================================================
    // SUBMISSION ID VALIDATION
    // =====================================================

    if (!submissionId) {
        return (
            <main className={PAGE_CLASS}>
                <ReviewPageState
                    icon={AlertCircle}
                    title="Yechim manzili noto‘g‘ri"
                    description="Yechim identifikatori to‘g‘ri ko‘rsatilmagan."
                >
                    <BackToQueue />
                </ReviewPageState>
            </main>
        );
    }

    // =====================================================
    // AUTHENTICATED WORKSPACE
    // =====================================================
    //
    // Recreate workspace when the account or
    // submission changes.
    //
    // =====================================================

    return (
        <MentorReviewWorkspace
            key={`${userId}:${submissionId}`}
            submissionId={submissionId}
        />
    );
}

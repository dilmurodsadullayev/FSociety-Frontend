// src/pages/assignments/mentor/MentorSubmissionReviewPage.jsx

import React, {
    memo,
    useEffect,
    useRef,
    useState,
} from "react";

import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Code2,
    GraduationCap,
    History,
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
// API AND UTILITIES
// =========================================================

import {
    normalizeAssignmentResourceId,
} from "../../../services/assignments/assignmentsApi";

import {
    EMPTY_REVIEW_DRAFT,
} from "../../../utils/assignments/mentorReviewUtils";

// =========================================================
// REVIEW COMPONENTS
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
// FSOCIETY — BALANCED MENTOR REVIEW WORKSPACE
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
// WORKSPACE VIEWS
// =========================================================

const WORKSPACE_VIEW = Object.freeze({
    HISTORY: "history",
    CODE: "code",
    GRADING: "grading",
});

const WORKSPACE_TABS = Object.freeze([
    {
        value: WORKSPACE_VIEW.HISTORY,
        label: "Urinishlar",
        icon: History,
        panelId: "mentor-review-history-panel",
    },
    {
        value: WORKSPACE_VIEW.CODE,
        label: "Kod va izohlar",
        icon: Code2,
        panelId: "mentor-review-code-panel",
    },
    {
        value: WORKSPACE_VIEW.GRADING,
        label: "Baholash",
        icon: GraduationCap,
        panelId: "mentor-review-grading-panel",
    },
]);

// =========================================================
// SHARED STYLES
// =========================================================

const PAGE_CLASS = `
    relative z-10 mx-auto
    w-full min-w-0 max-w-[1480px]
    space-y-3
    px-3 pb-8 pt-3

    sm:px-4
    lg:px-5
    xl:space-y-4
    2xl:px-6
`;

const PANEL_CLASS = `
    w-full min-w-0
    rounded-xl border shadow-sm

    border-slate-200/90
    bg-white

    dark:border-white/[0.09]
    dark:bg-[#141b28]
`;

const BUTTON_CLASS = `
    inline-flex min-h-[40px] min-w-0
    items-center justify-center gap-1.5
    rounded-lg border px-3 py-2

    border-slate-200
    bg-white
    text-center text-xs font-semibold
    text-slate-600

    hover:border-violet-400
    hover:text-violet-600

    dark:border-white/10
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:text-violet-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    transition-colors
    motion-reduce:transition-none
`;

// =========================================================
// BALANCED WORKSPACE GRID
// =========================================================

const WORKSPACE_GRID_CLASS = `
    grid w-full min-w-0
    grid-cols-1 items-start gap-3

    md:grid-cols-[minmax(0,220px)_minmax(0,1fr)]

    xl:grid-cols-[minmax(0,240px)_minmax(0,1fr)_minmax(0,340px)]

    2xl:grid-cols-[minmax(0,250px)_minmax(0,1fr)_minmax(0,360px)]

    xl:gap-4
`;

const WORKSPACE_COLUMN_CLASS = `
    w-full min-w-0
    self-start space-y-3
    xl:space-y-4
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

    if (typeof error === "string" && error.trim()) {
        return error;
    }

    return fallback;
};

// =========================================================
// SCOPED REQUEST STATE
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
                ? request.error || "So‘rovni bajarib bo‘lmadi."
                : null,

        data:
            request.status === SUCCEEDED
                ? request.data
                : null,
    };
};

// =========================================================
// ATTEMPT VALIDATION
// =========================================================

const isValidAttemptHistory = (data, submissionId) => {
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
// RESPONSIVE PANEL VISIBILITY
// =========================================================

// Keep components mounted when switching mobile views.

const getPanelVisibility = (activeView, panelView) =>
    activeView === panelView
        ? "block"
        : "hidden md:block";

// =========================================================
// WORKSPACE COLUMN PLACEMENT
// =========================================================

const getHistoryColumnClass = (
    activeView,
    workspaceReady
) => `
    ${WORKSPACE_COLUMN_CLASS}

    md:col-start-1
    md:col-end-2
    md:row-start-1

    ${workspaceReady
        ? "md:row-end-3 xl:row-end-2"
        : "md:row-end-2"}

    lg:sticky lg:top-24

    ${getPanelVisibility(
        activeView,
        WORKSPACE_VIEW.HISTORY
    )}
`;

const getCodeColumnClass = (
    activeView,
    workspaceReady
) => `
    ${WORKSPACE_COLUMN_CLASS}

    md:col-start-2
    md:col-end-3
    md:row-start-1
    md:row-end-2

    ${workspaceReady
        ? "xl:col-end-3"
        : "xl:col-end-4"}

    ${getPanelVisibility(
        activeView,
        WORKSPACE_VIEW.CODE
    )}
`;

const getGradingColumnClass = (
    activeView,
    workspaceReady
) => `
    ${WORKSPACE_COLUMN_CLASS}

    md:col-start-2
    md:col-end-3
    md:row-start-2
    md:row-end-3

    xl:col-start-3
    xl:col-end-4
    xl:row-start-1
    xl:row-end-2

    ${workspaceReady
        ? getPanelVisibility(
            activeView,
            WORKSPACE_VIEW.GRADING
        )
        : "hidden"}
`;

// =========================================================
// PAGE STATE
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
                ${PANEL_CLASS}
                flex min-h-[160px] flex-col
                items-center justify-center
                px-4 py-5 text-center
            `}
        >
            <div
                className="
                    mb-3 flex h-11 w-11 shrink-0
                    items-center justify-center
                    rounded-xl bg-violet-500/10

                    text-violet-600
                    dark:text-violet-400
                "
            >
                <Icon
                    size={23}
                    strokeWidth={1.8}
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
                    break-words text-sm font-bold
                    text-slate-900
                    dark:text-slate-100
                "
            >
                {title}
            </h2>

            {description && (
                <p
                    className="
                        mt-1.5 max-w-md break-words
                        text-xs leading-relaxed
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {description}
                </p>
            )}

            {children && (
                <div
                    className="
                        mt-3 flex min-w-0 flex-wrap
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
// BACK NAVIGATION
// =========================================================

const BackToQueue = memo(function BackToQueue() {
    return (
        <Link
            to={QUEUE_ROUTE}
            className={BUTTON_CLASS}
        >
            <ArrowLeft
                size={15}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="break-words">
                Yechimlar markaziga qaytish
            </span>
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
                size={14}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="break-words">
                {label}
            </span>
        </button>
    );
});

// =========================================================
// MOBILE WORKSPACE NAVIGATION
// =========================================================

const MobileWorkspaceNavigation = memo(
    function MobileWorkspaceNavigation({
        activeView,
        hasActiveAttempt,
        noteCount,
        disabled,
        onChange,
    }) {
        return (
            <nav
                aria-label="Tekshiruv bo‘limlari"
                className={`
                    ${PANEL_CLASS}
                    p-1 md:hidden
                `}
            >
                <div className="grid min-w-0 grid-cols-3 gap-1">
                    {WORKSPACE_TABS.map((tab) => {
                        const Icon = tab.icon;

                        const active =
                            activeView === tab.value;

                        const unavailable =
                            tab.value === WORKSPACE_VIEW.GRADING &&
                            !hasActiveAttempt;

                        const showNoteCount =
                            tab.value === WORKSPACE_VIEW.CODE &&
                            noteCount > 0;

                        return (
                            <button
                                key={tab.value}
                                type="button"
                                aria-pressed={active}
                                aria-controls={tab.panelId}
                                disabled={disabled || unavailable}
                                onClick={() => onChange(tab.value)}
                                className={`
                                    flex min-h-[48px] min-w-0
                                    flex-col items-center
                                    justify-center gap-1

                                    rounded-lg px-1 py-2
                                    text-center text-[10px]
                                    font-semibold

                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-violet-500

                                    disabled:cursor-not-allowed
                                    disabled:opacity-50

                                    transition-colors
                                    motion-reduce:transition-none

                                    ${active
                                        ? `
                                            bg-violet-500/10
                                            text-violet-700
                                            dark:text-violet-300
                                        `
                                        : `
                                            text-slate-500
                                            hover:bg-slate-100
                                            dark:text-slate-400
                                            dark:hover:bg-white/[0.05]
                                        `}
                                `}
                            >
                                <span className="relative">
                                    <Icon
                                        size={17}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />

                                    {showNoteCount && (
                                        <span
                                            className="
                                                absolute
                                                -right-3 -top-1.5
                                                flex min-h-[14px]
                                                min-w-[14px]
                                                items-center justify-center

                                                rounded-full
                                                bg-violet-600 px-1
                                                text-[8px]
                                                font-bold text-white
                                            "
                                        >
                                            {noteCount}
                                        </span>
                                    )}
                                </span>

                                <span className="min-w-0 break-words">
                                    {tab.label}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </nav>
        );
    }
);

// =========================================================
// MOBILE QUICK NAVIGATION BUTTON
// =========================================================

const MobileNavigationButton = memo(
    function MobileNavigationButton({
        icon: Icon,
        label,
        disabled,
        primary = false,
        onClick,
    }) {
        return (
            <button
                type="button"
                disabled={disabled}
                onClick={onClick}
                className={`
                    ${BUTTON_CLASS}
                    min-h-[44px] w-full md:hidden

                    ${primary
                        ? `
                            !border-violet-500/20
                            !bg-violet-500/10
                            !text-violet-700
                            dark:!text-violet-300
                        `
                        : ""}
                `}
            >
                <Icon
                    size={16}
                    className="shrink-0"
                    aria-hidden="true"
                />

                <span className="min-w-0 break-words">
                    {label}
                </span>
            </button>
        );
    }
);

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
            className={`${PANEL_CLASS} overflow-hidden`}
        >
            <header
                className="
                    flex min-w-0 items-center gap-2.5
                    border-b border-slate-200/80
                    px-3 py-3
                    dark:border-white/[0.07]
                "
            >
                <div
                    className="
                        flex h-8 w-8 shrink-0
                        items-center justify-center
                        rounded-lg bg-violet-500/10
                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    <MessageSquare
                        size={16}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">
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
            </header>

            <div
                tabIndex={note ? 0 : undefined}
                className="
                    max-h-48 min-w-0
                    overflow-y-auto overscroll-contain
                    p-3

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-violet-500/40
                "
            >
                <p
                    className={`
                        whitespace-pre-wrap break-words
                        [overflow-wrap:anywhere]
                        text-xs leading-relaxed

                        ${note
                            ? "text-slate-700 dark:text-slate-300"
                            : "italic text-slate-500 dark:text-slate-400"}
                    `}
                >
                    {note || "O‘quvchi izoh qoldirmagan."}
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
                    flex min-w-0 items-start gap-2.5
                    rounded-xl border p-3

                    ${success
                        ? `
                            border-emerald-500/20
                            bg-emerald-50
                            text-emerald-700
                            dark:bg-[#122820]
                            dark:text-emerald-400
                        `
                        : `
                            border-amber-500/20
                            bg-amber-50
                            text-amber-700
                            dark:bg-[#292419]
                            dark:text-amber-400
                        `}
                `}
            >
                <Icon
                    size={19}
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
                        <p className="mt-1 text-[10px] opacity-80">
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
                                            className="
                                                break-words
                                                [overflow-wrap:anywhere]
                                            "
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
                        flex h-8 w-8 shrink-0
                        items-center justify-center
                        rounded-lg

                        hover:bg-black/5
                        dark:hover:bg-white/[0.05]

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-violet-500
                    "
                >
                    <X size={16} aria-hidden="true" />
                </button>
            </section>
        );
    }
);

// =========================================================
// ACTIVE MUTATION NOTICE
// =========================================================

const ReviewMutationNotice = memo(
    function ReviewMutationNotice() {
        return (
            <div
                role="status"
                className="
                    flex min-w-0 items-center gap-2.5
                    rounded-xl border px-3 py-2.5

                    border-violet-500/20
                    bg-violet-50 text-violet-700

                    dark:bg-[#211a35]
                    dark:text-violet-300
                "
            >
                <Loader2
                    size={18}
                    className="shrink-0 motion-safe:animate-spin"
                    aria-hidden="true"
                />

                <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">
                        Tekshiruv amali bajarilmoqda
                    </p>

                    <p
                        className="
                            mt-0.5 text-[11px]
                            leading-relaxed opacity-80
                        "
                    >
                        Server javobi kelguncha tahrirlash
                        vaqtincha bloklangan.
                    </p>
                </div>
            </div>
        );
    }
);

// =========================================================
// AUTHENTICATED MENTOR WORKSPACE
// =========================================================

function MentorReviewWorkspace({
    submissionId,
}) {
    const dispatch = useDispatch();

    // =====================================================
    // REDUX STATE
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
        reviewMutationState?.status === LOADING;

    // =====================================================
    // WORKSPACE STATE
    // =====================================================

    const workspaceMountedRef = useRef(false);

    const [mobileView, setMobileView] = useState(
        WORKSPACE_VIEW.CODE
    );

    const [attemptPage, setAttemptPage] =
        useState(1);

    const [preferredAttemptId, setPreferredAttemptId] =
        useState(null);

    // Drafts are isolated by attempt ID.

    const [reviewDrafts, setReviewDrafts] =
        useState({});

    const [gradingDrafts, setGradingDrafts] =
        useState({});

    const [reviewCursor, setReviewCursor] =
        useState(null);

    const [reviewNotice, setReviewNotice] =
        useState(null);

    // Independent request refresh versions.

    const [detailRefresh, setDetailRefresh] =
        useState(0);

    const [historyRefresh, setHistoryRefresh] =
        useState(0);

    const [sourceRefresh, setSourceRefresh] =
        useState(0);

    const [reviewRefresh, setReviewRefresh] =
        useState(0);

    // =====================================================
    // WORKSPACE LIFECYCLE
    // =====================================================

    useEffect(() => {
        workspaceMountedRef.current = true;

        dispatch(clearMentorWorkspace());

        return () => {
            workspaceMountedRef.current = false;
            dispatch(clearMentorWorkspace());
        };
    }, [dispatch, submissionId]);

    // =====================================================
    // FETCH SUBMISSION DETAIL
    // =====================================================

    useEffect(() => {
        if (reviewMutationBusy) {
            return undefined;
        }

        const request = dispatch(
            fetchMentorSubmissionDetail(submissionId)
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
        detailState?.params?.submissionId === submissionId;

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
        attemptsState?.params?.submissionId === submissionId &&
        attemptsState?.params?.page === attemptPage &&
        attemptsState?.params?.page_size === PAGE_SIZE;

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
    // ACTIVE ATTEMPT
    // =====================================================

    const preferredAttempt = attempts.find(
        (attempt) =>
            getValidId(attempt.id) === preferredAttemptId
    );

    const selectedAttempt =
        preferredAttempt ||
        attempts[0] ||
        null;

    const selectedAttemptId = selectedAttempt
        ? getValidId(selectedAttempt.id)
        : null;

    // =====================================================
    // FETCH SOURCE CODE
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
    // SCOPED SOURCE RESPONSE
    // =====================================================

    const sourceMatches =
        selectedAttemptId !== null &&
        attemptState?.params?.submissionId === submissionId &&
        attemptState?.params?.attemptId === selectedAttemptId;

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
    // WORKSPACE AVAILABILITY
    // =====================================================

    const workspaceReady =
        historyValid &&
        Boolean(selectedAttemptId) &&
        sourceValid &&
        Boolean(activeAttempt);

    // =====================================================
    // CURRENT ATTEMPT DRAFTS
    // =====================================================

    const currentDraftNotes = selectedAttemptId
        ? reviewDrafts[selectedAttemptId] || EMPTY_NOTES
        : EMPTY_NOTES;

    const currentGradingDraft = selectedAttemptId
        ? gradingDrafts[selectedAttemptId] || EMPTY_REVIEW_DRAFT
        : EMPTY_REVIEW_DRAFT;

    const currentCursor =
        reviewCursor?.attemptId === selectedAttemptId
            ? reviewCursor
            : null;

    // =====================================================
    // MOBILE VIEW
    // =====================================================

    const activeMobileView =
        mobileView === WORKSPACE_VIEW.GRADING &&
        !activeAttempt
            ? WORKSPACE_VIEW.CODE
            : mobileView;

    const handleMobileViewChange = (view) => {
        if (
            reviewMutationBusy ||
            !Object.values(WORKSPACE_VIEW).includes(view)
        ) {
            return;
        }

        if (
            view === WORKSPACE_VIEW.GRADING &&
            !activeAttempt
        ) {
            return;
        }

        setMobileView(view);
    };

    // =====================================================
    // REFRESH WORKSPACE
    // =====================================================

    const reloadWorkspace = () => {
        dispatch(clearMentorSubmissionDetail());
        dispatch(clearMentorSubmissionReviews());

        setPreferredAttemptId(null);
        setAttemptPage(1);
        setReviewCursor(null);

        setDetailRefresh((previous) => previous + 1);
        setHistoryRefresh((previous) => previous + 1);
        setSourceRefresh((previous) => previous + 1);
        setReviewRefresh((previous) => previous + 1);
    };

    const handleRefresh = () => {
        if (reviewMutationBusy) return;

        // Preserve unsaved review and grading drafts.

        reloadWorkspace();
    };

    const handleHistoryRetry = () => {
        if (reviewMutationBusy) return;

        setHistoryRefresh((previous) => previous + 1);
    };

    const handleSourceRetry = () => {
        if (reviewMutationBusy) return;

        setSourceRefresh((previous) => previous + 1);
    };

    // =====================================================
    // ATTEMPT SELECTION
    // =====================================================

    const handleSelectAttempt = (attemptId) => {
        if (reviewMutationBusy) return;

        const validId = getValidId(attemptId);

        if (!validId) return;

        const exists = attempts.some(
            (attempt) =>
                getValidId(attempt.id) === validId
        );

        if (!exists) return;

        setMobileView(WORKSPACE_VIEW.CODE);

        if (selectedAttemptId === validId) return;

        setPreferredAttemptId(validId);
        setReviewCursor(null);
    };

    // =====================================================
    // ATTEMPT HISTORY PAGINATION
    // =====================================================

    const handlePageChange = (page) => {
        if (reviewMutationBusy) return;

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
    // MONACO CURSOR TRACKING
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
    // REVIEW NOTE DRAFT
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
                previous[attemptId] || EMPTY_NOTES;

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
    // GRADING DRAFT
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
                previous[attemptId] || EMPTY_REVIEW_DRAFT;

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
    // CLEAR COMPLETED ATTEMPT DRAFTS
    // =====================================================

    const clearAttemptDrafts = (attemptId) => {
        const validId = getValidId(attemptId);

        if (!validId) return;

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
    // REVIEW MUTATION RESULT
    // =====================================================

    // Successful finalization clears only its own draft.
    // Failed or uncertain operations preserve draft data.
    // Write requests are never automatically repeated.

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
            clearAttemptDrafts(result.attemptId);
            setMobileView(WORKSPACE_VIEW.GRADING);
        }

        if (result.refresh === true) {
            reloadWorkspace();
        }
    };

    // =====================================================
    // REFRESH STATUS
    // =====================================================

    const workspaceRefreshing =
        reviewMutationBusy ||
        historyRequest.loading ||
        (
            Boolean(selectedAttemptId) &&
            sourceRequest.loading
        );

    // =====================================================
    // SUBMISSION LOADING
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
    // SUBMISSION ERROR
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
                                ? getErrorMessage(detailRequest.error)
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
    // MAIN BALANCED WORKSPACE
    // =====================================================

    return (
        <main className={PAGE_CLASS}>

            {/* REVIEW HEADER */}

            <MentorReviewHeader
                submission={submission}
                refreshing={workspaceRefreshing}
                onRefresh={handleRefresh}
            />

            {/* SERVER RESULT */}

            <ReviewResultNotice
                notice={reviewNotice}
                onClose={() => setReviewNotice(null)}
            />

            {/* ACTIVE MUTATION */}

            {reviewMutationBusy && (
                <ReviewMutationNotice />
            )}

            {/* MOBILE NAVIGATION */}

            <MobileWorkspaceNavigation
                activeView={activeMobileView}
                hasActiveAttempt={workspaceReady}
                noteCount={currentDraftNotes.length}
                disabled={reviewMutationBusy}
                onChange={handleMobileViewChange}
            />

            {/* =============================================
                BALANCED WORKSPACE GRID

                Desktop:
                History | Code & Notes | Grading

                Tablet:
                History | Code & Notes
                        | Grading

                Mobile:
                Selected panel only.
            ============================================= */}

            <div className={WORKSPACE_GRID_CLASS}>

                {/* =========================================
                    LEFT SIDEBAR
                ========================================= */}

                <aside
                    id="mentor-review-history-panel"
                    aria-label="Urinishlar va o‘quvchi izohi"
                    className={getHistoryColumnClass(
                        activeMobileView,
                        workspaceReady
                    )}
                >
                    <MentorReviewAttemptHistory
                        attempts={attempts}
                        count={
                            historyValid
                                ? historyData.count
                                : 0
                        }
                        selectedAttemptId={selectedAttemptId}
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
                        disabled={reviewMutationBusy}
                        onSelect={handleSelectAttempt}
                        onPageChange={handlePageChange}
                        onRetry={handleHistoryRetry}
                    />

                    {activeAttempt && (
                        <StudentNote
                            attempt={activeAttempt}
                        />
                    )}
                </aside>

                {/* =========================================
                    CENTER CODE WORKSPACE
                ========================================= */}

                <section
                    id="mentor-review-code-panel"
                    aria-label="Kod va tekshiruv izohlari"
                    className={getCodeColumnClass(
                        activeMobileView,
                        workspaceReady
                    )}
                >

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
                            description={getErrorMessage(
                                historyError
                            )}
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
                            description={getErrorMessage(
                                sourceError
                            )}
                        >
                            <RetryButton
                                onClick={handleSourceRetry}
                                disabled={reviewMutationBusy}
                            />
                        </ReviewPageState>

                    ) : (

                        /* ACTIVE CODE WORKSPACE */

                        <>
                            <MentorReviewCodeEditor
                                key={`editor-${selectedAttemptId}`}
                                attempt={activeAttempt}
                                assignment={submission.assignment}
                                onCursorChange={handleCursorChange}
                            />

                            <MentorReviewNotesPanel
                                key={`notes-${selectedAttemptId}`}
                                submission={submission}
                                attempt={activeAttempt}
                                cursor={currentCursor}
                                draftNotes={currentDraftNotes}
                                disabled={reviewMutationBusy}
                                refreshVersion={reviewRefresh}
                                onChangeNotes={handleChangeNotes}
                            />

                            <MobileNavigationButton
                                icon={GraduationCap}
                                label="Baholash bo‘limiga o‘tish"
                                disabled={reviewMutationBusy}
                                primary
                                onClick={() =>
                                    handleMobileViewChange(
                                        WORKSPACE_VIEW.GRADING
                                    )
                                }
                            />
                        </>
                    )}
                </section>

                {/* =========================================
                    RIGHT GRADING WORKSPACE

                    Components stay mounted when mobile
                    navigation changes.
                ========================================= */}

                <aside
                    id="mentor-review-grading-panel"
                    aria-label="Baholash va yakuniy qaror"
                    className={getGradingColumnClass(
                        activeMobileView,
                        workspaceReady
                    )}
                >
                    {workspaceReady && (
                        <>
                            {/* GRADING PANEL */}

                            <MentorReviewGradingPanel
                                key={`grading-${selectedAttemptId}`}
                                submission={submission}
                                attempt={activeAttempt}
                                draft={currentGradingDraft}
                                notes={currentDraftNotes}
                                disabled={reviewMutationBusy}
                                onChangeDraft={handleChangeDraft}
                            />

                            {/* FINAL REVIEW ACTIONS */}

                            <MentorReviewActions
                                key={`actions-${selectedAttemptId}`}
                                submission={submission}
                                attempt={activeAttempt}
                                draft={currentGradingDraft}
                                notes={currentDraftNotes}
                                disabled={reviewMutationBusy}
                                onResult={handleReviewResult}
                            />

                            {/* MOBILE NAVIGATION */}

                            <MobileNavigationButton
                                icon={Code2}
                                label="Kod va izohlarga qaytish"
                                disabled={reviewMutationBusy}
                                onClick={() =>
                                    handleMobileViewChange(
                                        WORKSPACE_VIEW.CODE
                                    )
                                }
                            />
                        </>
                    )}
                </aside>
            </div>
        </main>
    );
}

// =========================================================
// PROTECTED MENTOR SUBMISSION REVIEW PAGE
// =========================================================

export default function MentorSubmissionReviewPage() {

    // ROUTE PARAMETER

    const {
        submissionId: routeSubmissionId,
    } = useParams();

    const submissionId = getValidId(
        routeSubmissionId
    );

    // AUTHENTICATION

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
                            className="shrink-0"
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

    if (mentorState?.ownerId !== userId) {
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

    return (
        <MentorReviewWorkspace
            key={`${userId}:${submissionId}`}
            submissionId={submissionId}
        />
    );
}
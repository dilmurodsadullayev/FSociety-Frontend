// src/components/assignments/mentor/review/MentorReviewNotesPanel.jsx

import React, {
    memo,
    useEffect,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    CheckCircle2,
    ChevronUp,
    FileCode2,
    Info,
    ListFilter,
    LockKeyhole,
    MessageSquare,
    MessageSquareText,
    Plus,
    RefreshCw,
    Trash2,
} from "lucide-react";

// =========================================================
// API
// =========================================================

import {
    REVIEW_NOTE_TYPE,
    REVIEW_NOTE_SEVERITY,
    SUBMISSION_STATUS,
} from "../../../../services/assignments/assignmentsApi";

// =========================================================
// REDUX
// =========================================================

import {
    MENTOR_REQUEST_STATUS,
    fetchMentorAttemptReview,
    selectMentorAttemptReviewState,
} from "../../../../features/assignments/assignmentMentorSlice";

// =========================================================
// COMPONENTS
// =========================================================

import MentorReviewNoteComposer, {
    MAX_REVIEW_NOTES,
    REVIEW_SEVERITY_CONFIG,
    validateReviewNote,
} from "./MentorReviewNoteComposer";

// =========================================================
// FSOCIETY — COMPACT REVIEW NOTES PANEL
// =========================================================

const EMPTY_NOTES = Object.freeze([]);

const REVIEWABLE_STATUSES = new Set([
    SUBMISSION_STATUS.SUBMITTED,
    SUBMISSION_STATUS.UNDER_REVIEW,
]);

const PANEL_CLASS = `
    w-full min-w-0 overflow-hidden
    rounded-xl border shadow-sm
    border-slate-200/90 bg-white
    dark:border-white/[0.09]
    dark:bg-[#141b28]
`;

const BUTTON_CLASS = `
    inline-flex min-h-[38px] min-w-0
    items-center justify-center gap-1.5
    rounded-lg border px-3 py-2
    border-slate-200 bg-white
    text-xs font-semibold text-slate-600
    hover:border-violet-400
    hover:text-violet-700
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

const PRIMARY_BUTTON_CLASS = `
    inline-flex min-h-[38px] min-w-0
    items-center justify-center gap-1.5
    rounded-lg border px-3 py-2
    border-violet-500/20
    bg-violet-500/10
    text-xs font-semibold
    text-violet-700
    hover:bg-violet-500/[0.15]
    dark:text-violet-300
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500
    disabled:cursor-not-allowed
    disabled:opacity-50
    transition-colors
    motion-reduce:transition-none
`;

const DEFAULT_SEVERITY = {
    label: "Noma’lum",
    icon: Info,
    className: `
        bg-slate-500/10 text-slate-600
        dark:text-slate-400
    `,
};

// =========================================================
// HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const getSeverityConfig = (severity) =>
    Object.prototype.hasOwnProperty.call(
        REVIEW_SEVERITY_CONFIG,
        severity
    )
        ? REVIEW_SEVERITY_CONFIG[severity]
        : DEFAULT_SEVERITY;

const getNoteTitle = (note) => {
    if (note.note_type === REVIEW_NOTE_TYPE.GENERAL) {
        return "Umumiy izoh";
    }

    if (note.note_type !== REVIEW_NOTE_TYPE.LINE) {
        return "Mentor izohi";
    }

    if (
        !Number.isSafeInteger(note.start_line) ||
        !Number.isSafeInteger(note.end_line)
    ) {
        return "Kod qatoriga izoh";
    }

    if (note.start_line === note.end_line) {
        return `${note.start_line}-qator`;
    }

    return `${note.start_line}–${note.end_line}-qatorlar`;
};

const getErrorMessage = (error) => {
    if (typeof error?.message === "string") {
        return error.message;
    }

    if (typeof error === "string") {
        return error;
    }

    return "Tekshiruv izohlarini yuklab bo‘lmadi.";
};

const isValidResourceId = (value) => {
    if (
        typeof value === "number" &&
        !Number.isSafeInteger(value)
    ) {
        return false;
    }

    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {
        return false;
    }

    const id = String(value);

    return (
        /^[1-9]\d{0,18}$/.test(id) &&
        (
            id.length < 19 ||
            id <= "9223372036854775807"
        )
    );
};

const isReviewResponseValid = (
    review,
    submissionId,
    attemptId
) => (
    review !== null &&
    typeof review === "object" &&
    !Array.isArray(review) &&
    isValidResourceId(review.id) &&
    String(review.submission_id) === submissionId &&
    String(review.attempt) === attemptId &&
    Array.isArray(review.notes) &&
    review.notes.every(
        (note) =>
            note &&
            typeof note === "object" &&
            typeof note.message === "string"
    )
);

// =========================================================
// SEVERITY ACCENT
// =========================================================

const getSeverityAccent = (severity) => {
    const config = getSeverityConfig(severity);

    const label = config.label.toLowerCase();

    if (label.includes("xato")) {
        return "border-l-rose-500";
    }

    if (label.includes("ogohlantirish")) {
        return "border-l-amber-500";
    }

    if (label.includes("maqtov")) {
        return "border-l-emerald-500";
    }

    if (label.includes("taklif")) {
        return "border-l-violet-500";
    }

    return "border-l-blue-500";
};

// =========================================================
// SEVERITY BADGE
// =========================================================

const SeverityBadge = memo(function SeverityBadge({
    severity,
}) {
    const config = getSeverityConfig(severity);
    const Icon = config.icon;

    return (
        <span
            className={`
                inline-flex min-w-0 max-w-full
                items-center gap-1.5
                rounded-md px-2 py-1
                text-[10px] font-semibold
                ${config.className}
            `}
        >
            <Icon
                size={12}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="break-words">
                {config.label}
            </span>
        </span>
    );
});

// =========================================================
// NOTES PANEL HEADER
// =========================================================

const NotesPanelHeader = memo(function NotesPanelHeader({
    attemptNumber,
    noteCount,
    loading,
    hasError,
    finalized,
    canWriteNotes,
    composerOpen,
    composerId,
    disabled,
    onToggleComposer,
}) {
    return (
        <header
            className="
                flex min-w-0 flex-wrap
                items-center justify-between gap-2.5
                border-b border-slate-200/80
                px-3 py-3
                dark:border-white/[0.07]
            "
        >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <div
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-lg
                        bg-violet-500/10
                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    <MessageSquareText
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0">
                    <h2
                        className="
                            break-words text-xs font-bold
                            text-slate-900 dark:text-slate-100
                            sm:text-sm
                        "
                    >
                        Code Review izohlari
                    </h2>

                    <p
                        className="
                            mt-0.5 text-[11px]
                            text-slate-500 dark:text-slate-400
                        "
                    >
                        {attemptNumber}-urinish
                        {" · "}
                        {loading
                            ? "Yuklanmoqda..."
                            : hasError
                                ? "Yuklashda xatolik"
                                : `${noteCount} ta izoh`}
                    </p>
                </div>
            </div>

            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center gap-2
                "
            >
                {finalized ? (
                    <span
                        className="
                            inline-flex items-center gap-1.5
                            rounded-md bg-emerald-500/10
                            px-2 py-1.5 text-[10px]
                            font-semibold
                            text-emerald-700
                            dark:text-emerald-400
                        "
                    >
                        <CheckCircle2
                            size={12}
                            aria-hidden="true"
                        />

                        Yakunlangan
                    </span>
                ) : canWriteNotes ? (
                    <span
                        className="
                            rounded-md bg-amber-500/10
                            px-2 py-1.5 text-[10px]
                            font-semibold
                            text-amber-700
                            dark:text-amber-400
                        "
                    >
                        Qoralama
                    </span>
                ) : null}

                {canWriteNotes && (
                    <button
                        type="button"
                        aria-expanded={composerOpen}
                        aria-controls={composerId}
                        disabled={
                            disabled ||
                            (
                                !composerOpen &&
                                noteCount >= MAX_REVIEW_NOTES
                            )
                        }
                        onClick={onToggleComposer}
                        className={
                            composerOpen
                                ? BUTTON_CLASS
                                : PRIMARY_BUTTON_CLASS
                        }
                    >
                        {composerOpen ? (
                            <ChevronUp
                                size={15}
                                aria-hidden="true"
                            />
                        ) : (
                            <Plus
                                size={15}
                                aria-hidden="true"
                            />
                        )}

                        {composerOpen
                            ? "Yig‘ish"
                            : "Yangi izoh"}
                    </button>
                )}
            </div>
        </header>
    );
});

// =========================================================
// INDIVIDUAL REVIEW NOTE
// =========================================================

const ReviewNoteCard = memo(function ReviewNoteCard({
    note,
    index,
    draft = false,
    removable = false,
    disabled = false,
    onRemove,
}) {
    const isLineNote =
        note.note_type === REVIEW_NOTE_TYPE.LINE;

    const Icon = isLineNote
        ? FileCode2
        : MessageSquareText;

    return (
        <article
            className={`
                min-w-0 rounded-lg
                border border-l-[3px]
                border-slate-200/90
                bg-slate-50/80 p-3
                dark:border-t-white/[0.07]
                dark:border-r-white/[0.07]
                dark:border-b-white/[0.07]
                dark:bg-white/[0.025]
                ${getSeverityAccent(note.severity)}
            `}
        >
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                "
            >
                <div className="flex min-w-0 items-center gap-1.5">
                    <Icon
                        size={15}
                        strokeWidth={1.8}
                        className="
                            shrink-0 text-violet-600
                            dark:text-violet-400
                        "
                        aria-hidden="true"
                    />

                    <h4
                        className="
                            min-w-0 break-words
                            text-xs font-bold
                            text-slate-800
                            dark:text-slate-200
                        "
                    >
                        {getNoteTitle(note)}
                    </h4>
                </div>

                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-center gap-1.5
                    "
                >
                    <SeverityBadge severity={note.severity} />

                    {draft && removable && (
                        <button
                            type="button"
                            aria-label={`${index + 1}-izohni o‘chirish`}
                            title="Izohni o‘chirish"
                            disabled={disabled}
                            onClick={() => onRemove?.(index)}
                            className="
                                flex h-8 w-8 shrink-0
                                items-center justify-center
                                rounded-md
                                text-slate-400
                                hover:bg-rose-500/10
                                hover:text-rose-500
                                dark:text-slate-500
                                dark:hover:text-rose-400
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-rose-500
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                                transition-colors
                                motion-reduce:transition-none
                            "
                        >
                            <Trash2
                                size={14}
                                aria-hidden="true"
                            />
                        </button>
                    )}
                </div>
            </div>

            <p
                className="
                    mt-2 min-w-0 whitespace-pre-wrap
                    break-words text-xs leading-relaxed
                    text-slate-700 dark:text-slate-300
                    sm:text-sm
                "
            >
                {note.message}
            </p>
        </article>
    );
});

// =========================================================
// NOTES SKELETON
// =========================================================

const ReviewNotesSkeleton = memo(
    function ReviewNotesSkeleton() {
        return (
            <div
                role="status"
                aria-label="Mentor izohlari yuklanmoqda"
                className="
                    space-y-2
                    motion-safe:animate-pulse
                "
            >
                {Array.from({ length: 2 }, (_, index) => (
                    <div
                        key={`note-skeleton-${index}`}
                        aria-hidden="true"
                        className="
                            space-y-2 rounded-lg border p-3
                            border-slate-200/80
                            dark:border-white/[0.06]
                        "
                    >
                        <div className="flex items-center gap-2">
                            <div
                                className="
                                    h-4 w-4 shrink-0 rounded
                                    bg-slate-200
                                    dark:bg-white/10
                                "
                            />

                            <div
                                className="
                                    h-3 w-24 rounded
                                    bg-slate-200
                                    dark:bg-white/10
                                "
                            />

                            <div className="flex-1" />

                            <div
                                className="
                                    h-5 w-16 rounded-md
                                    bg-slate-200
                                    dark:bg-white/[0.07]
                                "
                            />
                        </div>

                        <div
                            className="
                                h-3 w-full rounded
                                bg-slate-100
                                dark:bg-white/[0.07]
                            "
                        />

                        <div
                            className="
                                h-3 w-2/3 rounded
                                bg-slate-100
                                dark:bg-white/[0.07]
                            "
                        />
                    </div>
                ))}
            </div>
        );
    }
);

// =========================================================
// COMPACT EMPTY STATE
// =========================================================

const EmptyNotes = memo(function EmptyNotes({
    filtered = false,
    canWriteNotes = false,
}) {
    return (
        <div
            className="
                flex min-w-0 items-center gap-3
                rounded-lg border border-dashed
                border-slate-200
                bg-slate-50/60 px-3 py-4
                dark:border-white/[0.08]
                dark:bg-white/[0.015]
            "
        >
            <div
                className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-lg bg-slate-100
                    text-slate-400
                    dark:bg-white/[0.05]
                "
            >
                <MessageSquare
                    size={17}
                    aria-hidden="true"
                />
            </div>

            <div className="min-w-0">
                <p
                    className="
                        text-xs font-semibold
                        text-slate-700 dark:text-slate-300
                    "
                >
                    {filtered
                        ? "Mos izohlar topilmadi"
                        : "Hozircha izohlar mavjud emas"}
                </p>

                <p
                    className="
                        mt-1 text-[11px] leading-relaxed
                        text-slate-500 dark:text-slate-400
                    "
                >
                    {filtered
                        ? "Boshqa izoh darajasini tanlang."
                        : canWriteNotes
                            ? "Yangi izoh tugmasi orqali fikringizni yozing."
                            : "Mentor izohlari shu yerda ko‘rinadi."}
                </p>
            </div>
        </div>
    );
});

// =========================================================
// READ-ONLY REVIEW NOTICE
// =========================================================

const ReadOnlyNotice = memo(function ReadOnlyNotice({
    finalized,
    latest,
}) {
    const Icon = finalized
        ? CheckCircle2
        : LockKeyhole;

    const message = finalized
        ? "Ushbu urinish tekshirilgan. Saqlangan izohlarni o‘zgartirib bo‘lmaydi."
        : !latest
            ? "Bu oldingi urinish. Faqat eng so‘nggi urinishni tekshirish mumkin."
            : "Yechimning joriy holatida yangi izoh qo‘shib bo‘lmaydi.";

    return (
        <div
            className="
                flex min-w-0 items-start gap-2
                rounded-lg border
                border-slate-200/80 bg-slate-50
                px-3 py-2.5
                dark:border-white/[0.06]
                dark:bg-white/[0.025]
            "
        >
            <Icon
                size={15}
                className={`
                    mt-0.5 shrink-0
                    ${finalized
                        ? "text-emerald-500"
                        : "text-slate-400"}
                `}
                aria-hidden="true"
            />

            <p
                className="
                    min-w-0 break-words
                    text-[11px] leading-relaxed
                    text-slate-600 dark:text-slate-400
                "
            >
                {message}
            </p>
        </div>
    );
});

// =========================================================
// FINALIZED REVIEW FEEDBACK
// =========================================================

const FinalizedFeedback = memo(
    function FinalizedFeedback({
        review,
    }) {
        const feedback = getText(review?.feedback);

        if (!feedback) {
            return null;
        }

        return (
            <div
                className="
                    min-w-0 rounded-lg border
                    border-emerald-500/15
                    bg-emerald-500/[0.04]
                    p-3
                "
            >
                <div
                    className="
                        flex items-center gap-2
                        text-xs font-bold
                        text-emerald-700
                        dark:text-emerald-400
                    "
                >
                    <CheckCircle2
                        size={15}
                        aria-hidden="true"
                    />

                    Mentorning yakuniy fikri
                </div>

                <p
                    className="
                        mt-2 whitespace-pre-wrap
                        break-words text-xs leading-relaxed
                        text-slate-700 dark:text-slate-300
                        sm:text-sm
                    "
                >
                    {feedback}
                </p>
            </div>
        );
    }
);

// =========================================================
// NOTES FILTER
// =========================================================

const NotesFilter = memo(function NotesFilter({
    count,
    finalized,
    value,
    onChange,
}) {
    return (
        <div
            className="
                flex min-w-0 flex-wrap
                items-center justify-between gap-2
            "
        >
            <h3
                className="
                    min-w-0 break-words
                    text-xs font-bold
                    text-slate-800
                    dark:text-slate-200
                "
            >
                {finalized
                    ? "Saqlangan izohlar"
                    : "Qo‘shilgan izohlar"}

                <span
                    className="
                        ml-1.5 font-mono
                        text-[11px] font-semibold
                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    ({count})
                </span>
            </h3>

            {count > 0 && (
                <div className="relative min-w-0 max-w-full">
                    <ListFilter
                        size={13}
                        aria-hidden="true"
                        className="
                            pointer-events-none absolute
                            left-2.5 top-1/2 -translate-y-1/2
                            text-slate-400
                        "
                    />

                    <select
                        value={value}
                        aria-label="Izohlarni filterlash"
                        onChange={(event) =>
                            onChange(event.target.value)
                        }
                        className="
                            h-9 max-w-full
                            rounded-lg border
                            border-slate-200
                            bg-white pl-8 pr-2
                            text-xs text-slate-600
                            dark:border-white/10
                            dark:bg-[#111925]
                            dark:text-slate-300
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-violet-500
                        "
                    >
                        <option value="all">
                            Barcha izohlar
                        </option>

                        {Object.values(
                            REVIEW_NOTE_SEVERITY
                        ).map((severity) => (
                            <option
                                key={severity}
                                value={severity}
                            >
                                {getSeverityConfig(severity).label}
                            </option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    );
});

// =========================================================
// DRAFT FOOTER
// =========================================================

const DraftNotice = memo(function DraftNotice({
    count,
}) {
    const limitReached = count >= MAX_REVIEW_NOTES;

    return (
        <div
            className="
                flex min-w-0 flex-wrap
                items-start justify-between
                gap-2 border-t border-slate-200/80
                pt-2.5
                dark:border-white/[0.06]
            "
        >
            <div
                className="
                    flex min-w-0 flex-1
                    items-start gap-1.5
                    text-[11px] leading-relaxed
                    text-slate-500 dark:text-slate-400
                "
            >
                <Info
                    size={13}
                    className="
                        mt-0.5 shrink-0
                        text-violet-500
                    "
                    aria-hidden="true"
                />

                <p>
                    Izohlar tekshiruv yakunlanganda saqlanadi.
                    Sahifa yangilansa yoki yopilsa,
                    saqlanmagan qoralamalar yo‘qoladi.
                </p>
            </div>

            <span
                className={`
                    shrink-0 rounded-md px-2 py-1
                    font-mono text-[10px]
                    font-semibold tabular-nums
                    ${limitReached
                        ? `
                            bg-amber-500/10
                            text-amber-700
                            dark:text-amber-400
                        `
                        : `
                            bg-slate-100
                            text-slate-500
                            dark:bg-white/[0.05]
                            dark:text-slate-400
                        `}
                `}
            >
                {count}/{MAX_REVIEW_NOTES}
            </span>
        </div>
    );
});

// =========================================================
// REQUEST ERROR
// =========================================================

const NotesRequestError = memo(function NotesRequestError({
    invalidResponse,
    error,
    disabled,
    onRetry,
}) {
    return (
        <div
            role="alert"
            className="
                space-y-2.5 rounded-lg border
                border-rose-500/15
                bg-rose-500/[0.04]
                p-3
            "
        >
            <div
                className="
                    flex min-w-0 items-start gap-2
                    text-xs text-rose-700
                    dark:text-rose-400
                "
            >
                <AlertCircle
                    size={16}
                    className="shrink-0"
                    aria-hidden="true"
                />

                <p className="min-w-0 break-words">
                    {invalidResponse
                        ? "Server javobi kutilgan formatga mos emas."
                        : getErrorMessage(error)}
                </p>
            </div>

            <button
                type="button"
                disabled={disabled}
                onClick={onRetry}
                className={BUTTON_CLASS}
            >
                <RefreshCw
                    size={14}
                    aria-hidden="true"
                />

                Qayta urinish
            </button>
        </div>
    );
});

// =========================================================
// MAIN REVIEW NOTES PANEL
// =========================================================

function MentorReviewNotesPanel({
    submission,
    attempt,
    cursor = null,
    draftNotes = EMPTY_NOTES,
    onChangeNotes,
    disabled = false,
    refreshVersion = 0,
}) {
    const dispatch = useDispatch();

    const reviewState = useSelector(
        selectMentorAttemptReviewState
    );

    const [severityFilter, setSeverityFilter] =
        useState("all");

    const [retryVersion, setRetryVersion] =
        useState(0);

    const [composerOpen, setComposerOpen] =
        useState(false);

    // =====================================================
    // RESOURCE VALIDATION
    // =====================================================

    const submissionId = isValidResourceId(submission?.id)
        ? String(submission.id)
        : null;

    const attemptId = isValidResourceId(attempt?.id)
        ? String(attempt.id)
        : null;

    const validTarget =
        submissionId !== null &&
        attemptId !== null &&
        String(attempt?.submission) === submissionId &&
        typeof attempt?.source_code === "string";

    const lineCount =
        Number.isSafeInteger(attempt?.line_count) &&
        attempt.line_count >= 0
            ? attempt.line_count
            : 0;

    const safeDraftNotes = Array.isArray(draftNotes)
        ? draftNotes
        : EMPTY_NOTES;

    const composerId =
        `mentor-note-composer-${submissionId}-${attemptId}`;

    // =====================================================
    // LOAD FINALIZED REVIEW
    // =====================================================

    useEffect(() => {
        if (!validTarget) {
            return undefined;
        }

        const request = dispatch(
            fetchMentorAttemptReview({
                submissionId,
                attemptId,
            })
        );

        return () => {
            request.abort();
        };
    }, [
        dispatch,
        validTarget,
        submissionId,
        attemptId,
        retryVersion,
        refreshVersion,
    ]);

    // =====================================================
    // RESET PRESENTATION STATE ON ATTEMPT CHANGE
    // =====================================================

    useEffect(() => {
        setSeverityFilter("all");
        setComposerOpen(false);
    }, [
        submissionId,
        attemptId,
    ]);

    // =====================================================
    // SCOPE REVIEW DATA TO CURRENT ATTEMPT
    // =====================================================

    const matchesRequest =
        reviewState?.params?.submissionId === submissionId &&
        reviewState?.params?.attemptId === attemptId;

    const loading =
        validTarget &&
        (
            !matchesRequest ||
            reviewState?.status === MENTOR_REQUEST_STATUS.IDLE ||
            reviewState?.status === MENTOR_REQUEST_STATUS.LOADING
        );

    const succeeded =
        matchesRequest &&
        reviewState?.status ===
            MENTOR_REQUEST_STATUS.SUCCEEDED;

    const failed =
        matchesRequest &&
        reviewState?.status ===
            MENTOR_REQUEST_STATUS.FAILED;

    const reviewError = failed
        ? reviewState.error
        : null;

    const reviewNotFound =
        failed &&
        (
            reviewError?.status === 404 ||
            reviewError?.isNotFound === true
        );

    const finalizedReview =
        succeeded &&
        isReviewResponseValid(
            reviewState.data,
            submissionId,
            attemptId
        )
            ? reviewState.data
            : null;

    const invalidResponse =
        succeeded && !finalizedReview;

    const hasError =
        (failed && !reviewNotFound) ||
        invalidResponse;

    // =====================================================
    // EDITING PERMISSION
    // =====================================================

    const isLatestAttempt =
        Number.isSafeInteger(attempt?.attempt_number) &&
        attempt.attempt_number > 0 &&
        Number.isSafeInteger(submission?.attempt_count) &&
        attempt.attempt_number === submission.attempt_count;

    const canWriteNotes =
        validTarget &&
        !loading &&
        !hasError &&
        reviewNotFound &&
        !finalizedReview &&
        isLatestAttempt &&
        REVIEWABLE_STATUSES.has(submission?.status) &&
        typeof onChangeNotes === "function";

    const notes = finalizedReview
        ? finalizedReview.notes
        : safeDraftNotes;

    // =====================================================
    // CLOSE COMPOSER WHEN EDITING IS NO LONGER AVAILABLE
    // =====================================================

    useEffect(() => {
        if (!canWriteNotes && !loading) {
            setComposerOpen(false);
        }
    }, [
        canWriteNotes,
        loading,
    ]);

    // =====================================================
    // FILTER NOTES
    // =====================================================

    const visibleNotes = notes
        .map((note, index) => ({
            note,
            index,
        }))
        .filter(({ note }) =>
            severityFilter === "all" ||
            note.severity === severityFilter
        );

    // =====================================================
    // COMPOSER CONTROL
    // =====================================================

    const handleToggleComposer = () => {
        if (!canWriteNotes || disabled) {
            return;
        }

        if (
            !composerOpen &&
            safeDraftNotes.length >= MAX_REVIEW_NOTES
        ) {
            return;
        }

        setComposerOpen((previous) => !previous);
    };

    // =====================================================
    // ADD DRAFT NOTE
    // =====================================================

    const handleAddNote = (payload) => {
        if (
            !canWriteNotes ||
            disabled ||
            safeDraftNotes.length >= MAX_REVIEW_NOTES
        ) {
            return false;
        }

        if (validateReviewNote(payload, lineCount)) {
            return false;
        }

        // Preserve backend-supported writable fields only.

        const note = {
            note_type: payload.note_type,
            severity: payload.severity,
            start_line: payload.start_line,
            end_line: payload.end_line,
            message: payload.message.trim(),
        };

        onChangeNotes((previous) => {
            if (previous.length >= MAX_REVIEW_NOTES) {
                return previous;
            }

            return [...previous, note];
        });

        setSeverityFilter("all");

        return true;
    };

    // =====================================================
    // REMOVE DRAFT NOTE
    // =====================================================

    const handleRemoveNote = (index) => {
        if (
            !canWriteNotes ||
            disabled ||
            !Number.isSafeInteger(index) ||
            index < 0
        ) {
            return;
        }

        onChangeNotes((previous) =>
            previous.filter(
                (_, currentIndex) =>
                    currentIndex !== index
            )
        );
    };

    // =====================================================
    // RETRY
    // =====================================================

    const handleRetry = () => {
        if (disabled) {
            return;
        }

        setRetryVersion(
            (previous) => previous + 1
        );
    };

    // =====================================================
    // INVALID RESOURCE
    // =====================================================

    if (!validTarget) {
        return null;
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Mentor tekshiruv izohlari"
            aria-busy={loading}
            className={PANEL_CLASS}
        >
            <NotesPanelHeader
                attemptNumber={attempt.attempt_number}
                noteCount={notes.length}
                loading={loading}
                hasError={hasError}
                finalized={Boolean(finalizedReview)}
                canWriteNotes={canWriteNotes}
                composerOpen={composerOpen}
                composerId={composerId}
                disabled={disabled}
                onToggleComposer={handleToggleComposer}
            />

            <div className="min-w-0 space-y-3 p-3">

                {/* LOADING */}

                {loading && (
                    <ReviewNotesSkeleton />
                )}

                {/* REQUEST ERROR */}

                {!loading && hasError && (
                    <NotesRequestError
                        invalidResponse={invalidResponse}
                        error={reviewError}
                        disabled={disabled}
                        onRetry={handleRetry}
                    />
                )}

                {!loading && !hasError && (
                    <>
                        {/* FINALIZED REVIEW */}

                        {finalizedReview && (
                            <FinalizedFeedback
                                review={finalizedReview}
                            />
                        )}

                        {/* NOTE COMPOSER */}

                        {canWriteNotes ? (
                            <div
                                id={composerId}
                                hidden={!composerOpen}
                            >
                                <MentorReviewNoteComposer
                                    key={attemptId}
                                    lineCount={lineCount}
                                    cursor={cursor}
                                    noteCount={safeDraftNotes.length}
                                    disabled={disabled}
                                    onAddNote={handleAddNote}
                                />
                            </div>
                        ) : (
                            <ReadOnlyNotice
                                finalized={Boolean(finalizedReview)}
                                latest={isLatestAttempt}
                            />
                        )}

                        {/* NOTES FILTER */}

                        {notes.length > 0 && (
                            <NotesFilter
                                count={notes.length}
                                finalized={Boolean(finalizedReview)}
                                value={severityFilter}
                                onChange={setSeverityFilter}
                            />
                        )}

                        {/* NOTES LIST */}

                        {visibleNotes.length > 0 ? (
                            <div
                                className="
                                    min-w-0 space-y-2
                                "
                            >
                                {visibleNotes.map(
                                    ({ note, index }) => (
                                        <ReviewNoteCard
                                            key={
                                                finalizedReview
                                                    ? `saved-${note.id ?? index}`
                                                    : `draft-${index}`
                                            }
                                            note={note}
                                            index={index}
                                            draft={!finalizedReview}
                                            removable={canWriteNotes}
                                            disabled={disabled}
                                            onRemove={handleRemoveNote}
                                        />
                                    )
                                )}
                            </div>
                        ) : (
                            <EmptyNotes
                                filtered={
                                    severityFilter !== "all" &&
                                    notes.length > 0
                                }
                                canWriteNotes={canWriteNotes}
                            />
                        )}

                        {/* DRAFT NOTICE */}

                        {canWriteNotes && (
                            <DraftNotice
                                count={safeDraftNotes.length}
                            />
                        )}
                    </>
                )}
            </div>
        </section>
    );
}

export default memo(MentorReviewNotesPanel);
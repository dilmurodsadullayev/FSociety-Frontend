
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
    FileCode2,
    Info,
    ListFilter,
    Loader2,
    LockKeyhole,
    MessageSquare,
    MessageSquareText,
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
// FSOCIETY — REVIEW NOTES PANEL
// =========================================================

const EMPTY_NOTES = Object.freeze([]);

const REVIEWABLE_STATUSES = new Set([
    SUBMISSION_STATUS.SUBMITTED,
    SUBMISSION_STATUS.UNDER_REVIEW,
]);

const PANEL_CLASS = `
    min-w-0 overflow-hidden rounded-2xl border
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
    hover:text-violet-700
    dark:border-white/10
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:text-violet-300
    outline-none transition-colors
    focus-visible:ring-2
    focus-visible:ring-violet-500
    disabled:cursor-not-allowed
    disabled:opacity-50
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
                inline-flex max-w-full
                items-center gap-1.5
                rounded-full px-2.5 py-1
                text-[10px] font-semibold

                ${config.className}
            `}
        >
            <Icon
                size={12}
                className="shrink-0"
                aria-hidden="true"
            />

            {config.label}
        </span>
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

    return (
        <article
            className="
                min-w-0 rounded-xl border p-3.5
                border-slate-200/90 bg-slate-50/80
                dark:border-white/[0.07]
                dark:bg-white/[0.025]
            "
        >
            {/* NOTE HEADER */}

            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                "
            >
                <div className="flex min-w-0 items-center gap-2">
                    <div
                        className="
                            flex h-8 w-8 shrink-0
                            items-center justify-center
                            rounded-lg bg-violet-500/10
                            text-violet-600
                            dark:text-violet-400
                        "
                    >
                        {isLineNote
                            ? <FileCode2 size={16} />
                            : <MessageSquareText size={16} />}
                    </div>

                    <div className="min-w-0">
                        <h4
                            className="
                                break-words text-xs font-bold
                                text-slate-800
                                dark:text-slate-200
                            "
                        >
                            {getNoteTitle(note)}
                        </h4>

                        <p
                            className="
                                mt-0.5 text-[10px]
                                text-slate-400 dark:text-slate-500
                            "
                        >
                            {draft
                                ? "Qoralama izoh"
                                : "Mentor izohi"}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <SeverityBadge severity={note.severity} />

                    {draft && removable && (
                        <button
                            type="button"
                            aria-label={`${index + 1}-izohni o‘chirish`}
                            title="Izohni o‘chirish"
                            disabled={disabled}
                            onClick={() => onRemove(index)}
                            className="
                                flex h-8 w-8 shrink-0
                                items-center justify-center
                                rounded-lg border
                                border-rose-500/10
                                bg-rose-500/[0.06]
                                text-rose-500
                                hover:bg-rose-500/15
                                outline-none transition-colors
                                focus-visible:ring-2
                                focus-visible:ring-rose-500
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            <Trash2 size={15} />
                        </button>
                    )}
                </div>
            </div>

            {/* NOTE MESSAGE */}

            <p
                className="
                    mt-3 whitespace-pre-wrap break-words
                    text-xs leading-relaxed text-slate-700
                    dark:text-slate-300 sm:text-sm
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
                className="space-y-3 motion-safe:animate-pulse"
            >
                {Array.from({ length: 2 }, (_, index) => (
                    <div
                        key={`note-skeleton-${index}`}
                        className="
                            space-y-3 rounded-xl border p-3
                            border-slate-200/80
                            dark:border-white/[0.06]
                        "
                    >
                        <div className="flex items-center gap-2">
                            <div
                                className="
                                    h-8 w-8 shrink-0 rounded-lg
                                    bg-slate-200
                                    dark:bg-white/[0.07]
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
                                    h-5 w-20 rounded-full
                                    bg-slate-200
                                    dark:bg-white/[0.07]
                                "
                            />
                        </div>

                        <div
                            className="
                                h-3 w-full rounded
                                bg-slate-200
                                dark:bg-white/[0.07]
                            "
                        />

                        <div
                            className="
                                h-3 w-3/4 rounded
                                bg-slate-200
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
// EMPTY NOTES
// =========================================================

const EmptyNotes = memo(function EmptyNotes({
    filtered = false,
}) {
    return (
        <div className="px-4 py-8 text-center">
            <div
                className="
                    mx-auto flex h-12 w-12
                    items-center justify-center
                    rounded-2xl bg-slate-100
                    text-slate-400
                    dark:bg-white/[0.05]
                "
            >
                <MessageSquare size={23} />
            </div>

            <p
                className="
                    mt-3 text-xs font-semibold
                    text-slate-700 dark:text-slate-300
                "
            >
                {filtered
                    ? "Mos izohlar topilmadi"
                    : "Hozircha izohlar mavjud emas"}
            </p>

            <p
                className="
                    mt-1.5 text-[11px] leading-relaxed
                    text-slate-500 dark:text-slate-400
                "
            >
                {filtered
                    ? "Boshqa izoh darajasini tanlang."
                    : "Mentor izohlari shu yerda ko‘rinadi."}
            </p>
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
                flex items-start gap-2.5
                rounded-xl border border-slate-200
                bg-slate-50 p-3
                dark:border-white/[0.06]
                dark:bg-white/[0.025]
            "
        >
            <Icon
                size={17}
                className={`
                    mt-0.5 shrink-0
                    ${finalized
                        ? "text-emerald-500"
                        : "text-slate-400"}
                `}
            />

            <p
                className="
                    text-xs leading-relaxed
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
                    rounded-xl border p-3.5
                    border-emerald-500/20
                    bg-emerald-500/[0.04]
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
                    <CheckCircle2 size={16} />

                    Mentorning yakuniy fikri
                </div>

                <p
                    className="
                        mt-3 whitespace-pre-wrap break-words
                        text-xs leading-relaxed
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
// MAIN NOTES PANEL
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

    // =====================================================
    // LOAD FINALIZED REVIEW
    // =====================================================
    //
    // The backend returns 404 when no finalized review
    // exists for an otherwise accessible attempt.
    //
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
    // DRAFT NOTE HANDLERS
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

        // Only backend-supported writable fields.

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
            className={PANEL_CLASS}
        >

            {/* PANEL HEADER */}

            <header
                className="
                    flex min-w-0 flex-wrap items-center
                    justify-between gap-3
                    border-b border-slate-200/80 p-4
                    dark:border-white/[0.06]
                "
            >
                <div className="flex min-w-0 items-center gap-3">
                    <div
                        className="
                            flex h-11 w-11 shrink-0
                            items-center justify-center
                            rounded-xl bg-violet-500/10
                            text-violet-600 dark:text-violet-400
                        "
                    >
                        <MessageSquareText size={22} />
                    </div>

                    <div className="min-w-0">
                        <h2
                            className="
                                text-sm font-bold
                                text-slate-900 dark:text-slate-100
                                sm:text-base
                            "
                        >
                            Code Review izohlari
                        </h2>

                        <p
                            className="
                                mt-1 text-[11px]
                                text-slate-500 dark:text-slate-400
                            "
                        >
                            {attempt.attempt_number}-urinish
                            {" · "}
                            {loading
                                ? "Yuklanmoqda..."
                                : hasError
                                    ? "Yuklashda xatolik"
                                    : `${notes.length} ta izoh`}
                        </p>
                    </div>
                </div>

                {finalizedReview ? (
                    <span
                        className="
                            inline-flex items-center gap-1.5
                            rounded-full bg-emerald-500/10
                            px-3 py-1.5 text-[10px]
                            font-semibold text-emerald-700
                            dark:text-emerald-400
                        "
                    >
                        <CheckCircle2 size={13} />
                        Yakunlangan
                    </span>
                ) : canWriteNotes ? (
                    <span
                        className="
                            rounded-full bg-amber-500/10
                            px-3 py-1.5 text-[10px]
                            font-semibold text-amber-700
                            dark:text-amber-400
                        "
                    >
                        Qoralama
                    </span>
                ) : null}
            </header>

            <div className="space-y-4 p-3 sm:p-4">

                {/* LOADING */}

                {loading && <ReviewNotesSkeleton />}

                {/* REQUEST ERROR */}

                {!loading && hasError && (
                    <div
                        role="alert"
                        className="
                            space-y-3 rounded-xl border p-4
                            border-rose-500/15
                            bg-rose-500/[0.04]
                        "
                    >
                        <div
                            className="
                                flex items-start gap-2
                                text-xs text-rose-700
                                dark:text-rose-400
                            "
                        >
                            <AlertCircle
                                size={17}
                                className="shrink-0"
                            />

                            {invalidResponse
                                ? "Server javobi kutilgan formatga mos emas."
                                : getErrorMessage(reviewError)}
                        </div>

                        <button
                            type="button"
                            className={BUTTON_CLASS}
                            onClick={() =>
                                setRetryVersion(
                                    (previous) => previous + 1
                                )
                            }
                        >
                            <RefreshCw size={14} />
                            Qayta urinish
                        </button>
                    </div>
                )}

                {!loading && !hasError && (
                    <>
                        {/* EXISTING FINALIZED FEEDBACK */}

                        {finalizedReview && (
                            <FinalizedFeedback
                                review={finalizedReview}
                            />
                        )}

                        {/* NOTE COMPOSER */}

                        {canWriteNotes ? (
                            <>
                                <MentorReviewNoteComposer
                                    key={attemptId}
                                    lineCount={lineCount}
                                    cursor={cursor}
                                    noteCount={safeDraftNotes.length}
                                    disabled={disabled}
                                    onAddNote={handleAddNote}
                                />

                                <div
                                    className="
                                        flex items-start gap-2
                                        text-[11px] leading-relaxed
                                        text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    <Info
                                        size={14}
                                        className="
                                            mt-0.5 shrink-0
                                            text-violet-500
                                        "
                                    />

                                    <p>
                                        Izohlar vaqtincha qoralamada
                                        saqlanadi. Sahifa yangilansa
                                        yoki yopilsa, saqlanmagan
                                        izohlar yo‘qoladi.
                                    </p>
                                </div>
                            </>
                        ) : (
                            <ReadOnlyNotice
                                finalized={Boolean(finalizedReview)}
                                latest={isLatestAttempt}
                            />
                        )}

                        {/* NOTES FILTER */}

                        <div
                            className="
                                flex flex-wrap items-center
                                justify-between gap-3
                                border-t border-slate-200/80 pt-4
                                dark:border-white/[0.06]
                            "
                        >
                            <h3
                                className="
                                    text-xs font-bold
                                    text-slate-800
                                    dark:text-slate-200
                                "
                            >
                                {finalizedReview
                                    ? "Saqlangan izohlar"
                                    : "Qo‘shilgan izohlar"}
                                {" "}
                                ({notes.length})
                            </h3>

                            <div className="relative">
                                <ListFilter
                                    size={14}
                                    aria-hidden="true"
                                    className="
                                        pointer-events-none
                                        absolute left-2.5 top-1/2
                                        -translate-y-1/2
                                        text-slate-400
                                    "
                                />

                                <select
                                    value={severityFilter}
                                    aria-label="Izohlarni filterlash"
                                    onChange={(event) =>
                                        setSeverityFilter(
                                            event.target.value
                                        )
                                    }
                                    className="
                                        h-9 rounded-xl border
                                        border-slate-200
                                        bg-white pl-8 pr-3
                                        text-xs text-slate-600
                                        dark:border-white/10
                                        dark:bg-[#111925]
                                        dark:text-slate-300
                                        outline-none
                                        focus:ring-2
                                        focus:ring-violet-500/30
                                    "
                                >
                                    <option value="all">
                                        Barcha izohlar
                                    </option>

                                    {Object.values(
                                        REVIEW_NOTE_SEVERITY
                                    ).map((value) => (
                                        <option
                                            key={value}
                                            value={value}
                                        >
                                            {getSeverityConfig(value).label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* NOTES LIST */}

                        {visibleNotes.length > 0 ? (
                            <div className="space-y-2.5">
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
                            />
                        )}
                    </>
                )}
            </div>
        </section>
    );
}

export default memo(MentorReviewNotesPanel);

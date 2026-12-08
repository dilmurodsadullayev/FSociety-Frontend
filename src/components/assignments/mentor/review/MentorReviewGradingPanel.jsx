
// src/components/assignments/mentor/review/MentorReviewGradingPanel.jsx

import React, {
    memo,
    useState,
} from "react";

import { useSelector } from "react-redux";

import {
    AlertCircle,
    CheckCircle2,
    Circle,
    ClipboardCheck,
    Coins,
    FileCheck2,
    GraduationCap,
    Info,
    Loader2,
    LockKeyhole,
    MessageSquareText,
    RotateCcw,
    Trophy,
} from "lucide-react";

// =========================================================
// API
// =========================================================

import {
    REVIEW_DECISION,
} from "../../../../services/assignments/assignmentsApi";

// =========================================================
// REDUX
// =========================================================

import {
    MENTOR_REQUEST_STATUS,
    selectMentorAttemptReviewState,
} from "../../../../features/assignments/assignmentMentorSlice";

// =========================================================
// UTILITIES
// =========================================================

import {
    EMPTY_REVIEW_DRAFT,
    MENTOR_REVIEW_LIMITS,
    getReviewTextLength,
    normalizeReviewScore,
    getReviewScoreInfo,
    isValidReviewTarget,
    isLatestReviewAttempt,
    isReviewableSubmission,
    isMatchingFinalizedReview,
    getReviewRewardPreview,
    validateMentorReviewDraft,
} from "../../../../utils/assignments/mentorReviewUtils";

// =========================================================
// FSOCIETY — MENTOR REVIEW GRADING PANEL
// =========================================================

const EMPTY_NOTES = Object.freeze([]);

const PANEL_CLASS = `
    min-w-0 overflow-hidden rounded-2xl border
    border-slate-200/90 bg-white/95 shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#141b28]/95
`;

const INPUT_CLASS = `
    w-full min-w-0 rounded-xl border
    border-slate-200 bg-white px-3 py-2.5
    text-sm text-slate-800
    placeholder:text-slate-400
    dark:border-white/10
    dark:bg-[#111925]
    dark:text-slate-200
    outline-none transition-colors
    focus:border-violet-500/50
    focus:ring-2 focus:ring-violet-500/10
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const DECISION_CONFIG = [
    {
        value: REVIEW_DECISION.ACCEPTED,
        label: "Yechimni tasdiqlash",
        description: "Topshiriq muvaffaqiyatli bajarildi.",
        icon: CheckCircle2,
        iconClass: "text-emerald-600 dark:text-emerald-400",
        activeClass: `
            border-emerald-500/40
            bg-emerald-500/[0.07]
            dark:bg-emerald-500/10
        `,
    },
    {
        value: REVIEW_DECISION.CHANGES_REQUESTED,
        label: "Qayta ishlashga yuborish",
        description: "O‘quvchi kamchiliklarni tuzatishi kerak.",
        icon: RotateCcw,
        iconClass: "text-amber-600 dark:text-amber-400",
        activeClass: `
            border-amber-500/40
            bg-amber-500/[0.07]
            dark:bg-amber-500/10
        `,
    },
];

const numberFormatter = new Intl.NumberFormat("uz-UZ");

// =========================================================
// FIELD ERROR
// =========================================================

const FieldError = memo(function FieldError({
    message,
}) {
    if (!message) return null;

    return (
        <p
            role="alert"
            className="
                mt-2 flex items-start gap-1.5
                text-[11px] leading-relaxed
                text-rose-600 dark:text-rose-400
            "
        >
            <AlertCircle
                size={13}
                className="mt-0.5 shrink-0"
            />

            {message}
        </p>
    );
});

// =========================================================
// SCORE RING
// =========================================================

const ScoreRing = memo(function ScoreRing({
    score,
}) {
    const info = getReviewScoreInfo(score);

    const circumference = 2 * Math.PI * 48;

    const progress =
        ((info.score ?? 0) / 100) * circumference;

    return (
        <div
            className="
                relative h-[116px] w-[116px]
                shrink-0 sm:h-[132px] sm:w-[132px]
            "
        >
            <svg
                viewBox="0 0 120 120"
                className="h-full w-full"
                aria-hidden="true"
            >
                <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    strokeWidth="8"
                    className="
                        stroke-slate-200
                        dark:stroke-white/[0.07]
                    "
                />

                {info.score !== null && (
                    <circle
                        cx="60"
                        cy="60"
                        r="48"
                        fill="none"
                        stroke={info.color}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={
                            `${progress} ${circumference}`
                        }
                        transform="rotate(-90 60 60)"
                        className="
                            transition-all duration-300
                            motion-reduce:transition-none
                        "
                    />
                )}
            </svg>

            <div
                className="
                    absolute inset-0 flex flex-col
                    items-center justify-center
                "
            >
                <span
                    className={`
                        text-3xl font-black tabular-nums
                        ${info.className}
                    `}
                >
                    {info.score ?? "—"}
                </span>

                <span
                    className="
                        mt-1 text-[10px] font-medium
                        tracking-wider text-slate-400
                    "
                >
                    BALL
                </span>
            </div>
        </div>
    );
});

// =========================================================
// SCORE CONTROL
// =========================================================

const ReviewScoreControl = memo(
    function ReviewScoreControl({
        value,
        disabled,
        error,
        onChange,
        onBlur,
    }) {
        const info = getReviewScoreInfo(value);

        const handleInput = (event) => {
            const next = event.target.value;

            if (!/^\d{0,3}$/.test(next)) {
                return;
            }

            onChange(next);
        };

        return (
            <section
                className="
                    min-w-0 rounded-2xl border p-4
                    border-slate-200/80 bg-slate-50/70
                    dark:border-white/[0.06]
                    dark:bg-white/[0.025]
                "
            >
                <div
                    className="
                        flex flex-wrap items-center
                        justify-between gap-3
                    "
                >
                    <div className="min-w-0 flex-1">
                        <div
                            className="
                                flex items-center gap-2
                                text-xs font-semibold
                                text-slate-500 dark:text-slate-400
                            "
                        >
                            <Trophy
                                size={15}
                                className="text-violet-500"
                            />

                            Yakuniy baho
                        </div>

                        <div className="mt-3 flex items-center gap-2">
                            <input
                                type="text"
                                inputMode="numeric"
                                aria-label="Yakuniy baho"
                                aria-invalid={Boolean(error)}
                                maxLength={3}
                                value={String(value ?? "")}
                                placeholder="—"
                                disabled={disabled}
                                onChange={handleInput}
                                onBlur={onBlur}
                                className={`
                                    w-[88px] rounded-xl border
                                    bg-white px-2 py-2
                                    text-center text-2xl font-bold
                                    tabular-nums
                                    dark:bg-[#111925]
                                    outline-none
                                    focus:ring-2
                                    focus:ring-violet-500/30
                                    disabled:opacity-50

                                    ${error
                                        ? "border-rose-500/50"
                                        : "border-slate-200 dark:border-white/10"}

                                    ${info.className}
                                `}
                            />

                            <span
                                className="
                                    text-lg font-semibold
                                    text-slate-400
                                "
                            >
                                / 100
                            </span>
                        </div>

                        <p
                            className={`
                                mt-2 text-xs font-semibold
                                ${info.className}
                            `}
                        >
                            {info.label}
                        </p>
                    </div>

                    <ScoreRing score={value} />
                </div>

                {/* SCORE SLIDER */}

                <div className="mt-4">
                    <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={info.score ?? 0}
                        disabled={disabled}
                        aria-label="Bahoni tanlash"
                        onChange={(event) =>
                            onChange(event.target.value)
                        }
                        className="
                            h-2 w-full cursor-pointer
                            accent-violet-600
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    />

                    <div
                        className="
                            mt-2 flex items-center
                            justify-between
                            text-[10px] tabular-nums
                            text-slate-400 dark:text-slate-500
                        "
                    >
                        {[0, 25, 50, 75, 100].map((item) => (
                            <span key={item}>{item}</span>
                        ))}
                    </div>
                </div>

                {/* QUICK SCORE BUTTONS */}

                <div className="mt-4 flex flex-wrap gap-2">
                    {[0, 60, 70, 80, 90, 100].map((item) => (
                        <button
                            key={item}
                            type="button"
                            aria-pressed={info.score === item}
                            disabled={disabled}
                            onClick={() => onChange(String(item))}
                            className={`
                                min-w-[40px] rounded-lg border
                                px-2.5 py-1.5
                                text-[11px] font-semibold
                                outline-none transition-colors
                                focus-visible:ring-2
                                focus-visible:ring-violet-500
                                disabled:cursor-not-allowed
                                disabled:opacity-50

                                ${info.score === item
                                    ? `
                                        border-violet-500/40
                                        bg-violet-500/10
                                        text-violet-700
                                        dark:text-violet-300
                                    `
                                    : `
                                        border-slate-200
                                        bg-white text-slate-500
                                        hover:border-violet-400
                                        dark:border-white/[0.08]
                                        dark:bg-white/[0.035]
                                        dark:text-slate-400
                                    `}
                            `}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                <FieldError message={error} />
            </section>
        );
    }
);

// =========================================================
// DECISION CARD
// =========================================================

const ReviewDecisionCard = memo(
    function ReviewDecisionCard({
        config,
        active,
        disabled,
        onSelect,
    }) {
        const Icon = config.icon;

        return (
            <button
                type="button"
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onSelect(config.value)}
                className={`
                    flex w-full min-w-0
                    items-center gap-3
                    rounded-xl border p-3.5 text-left
                    outline-none transition-colors
                    focus-visible:ring-2
                    focus-visible:ring-violet-500
                    disabled:cursor-not-allowed
                    disabled:opacity-50

                    ${active
                        ? config.activeClass
                        : `
                            border-slate-200/80
                            bg-slate-50/70
                            hover:border-violet-400/40
                            dark:border-white/[0.06]
                            dark:bg-white/[0.025]
                        `}
                `}
            >
                <div
                    className={`
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-xl bg-current/[0.06]
                        ${config.iconClass}
                    `}
                >
                    <Icon size={22} />
                </div>

                <div className="min-w-0 flex-1">
                    <p
                        className="
                            text-xs font-bold
                            text-slate-800 dark:text-slate-200
                            sm:text-sm
                        "
                    >
                        {config.label}
                    </p>

                    <p
                        className="
                            mt-1 text-[11px] leading-relaxed
                            text-slate-500 dark:text-slate-400
                        "
                    >
                        {config.description}
                    </p>
                </div>

                {active ? (
                    <CheckCircle2
                        size={19}
                        className={`shrink-0 ${config.iconClass}`}
                    />
                ) : (
                    <Circle
                        size={19}
                        className="shrink-0 text-slate-300 dark:text-slate-600"
                    />
                )}
            </button>
        );
    }
);

// =========================================================
// REVIEW METRIC
// =========================================================

const ReviewMetric = memo(function ReviewMetric({
    icon: Icon,
    label,
    value,
    description,
    tone = "violet",
}) {
    const colorClass = tone === "amber"
        ? "text-amber-600 dark:text-amber-400"
        : "text-violet-600 dark:text-violet-400";

    return (
        <div
            className="
                min-w-0 rounded-xl border p-3.5
                border-slate-200/80 bg-slate-50/70
                dark:border-white/[0.06]
                dark:bg-white/[0.025]
            "
        >
            <Icon
                size={21}
                className={colorClass}
                aria-hidden="true"
            />

            <p
                className="
                    mt-2 text-[11px]
                    font-medium text-slate-500
                    dark:text-slate-400
                "
            >
                {label}
            </p>

            <p
                className={`
                    mt-1 break-words
                    text-xl font-bold tabular-nums
                    ${colorClass}
                `}
            >
                {value}
            </p>

            <p
                className="
                    mt-1 text-[10px] leading-relaxed
                    text-slate-400 dark:text-slate-500
                "
            >
                {description}
            </p>
        </div>
    );
});

// =========================================================
// FINALIZED REVIEW RESULT
// =========================================================

const FinalizedReviewResult = memo(
    function FinalizedReviewResult({
        review,
    }) {
        const accepted =
            review.decision === REVIEW_DECISION.ACCEPTED;

        const info = getReviewScoreInfo(review.score);

        return (
            <div className="space-y-4 p-4 sm:p-5">
                <div
                    className={`
                        flex flex-wrap items-center
                        justify-between gap-3
                        rounded-xl border p-3.5

                        ${accepted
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
                    <div className="flex items-center gap-2">
                        {accepted
                            ? <CheckCircle2 size={19} />
                            : <RotateCcw size={19} />}

                        <span className="text-xs font-bold">
                            {accepted
                                ? "Yechim tasdiqlangan"
                                : "Qayta ishlashga yuborilgan"}
                        </span>
                    </div>

                    <LockKeyhole size={16} />
                </div>

                <div
                    className="
                        flex flex-wrap items-center
                        justify-between gap-3
                        rounded-xl border p-4
                        border-slate-200/80
                        dark:border-white/[0.06]
                    "
                >
                    <div>
                        <p className="text-xs text-slate-500">
                            Saqlangan baho
                        </p>

                        <p
                            className={`
                                mt-2 text-3xl font-black
                                tabular-nums ${info.className}
                            `}
                        >
                            {review.score}/100
                        </p>

                        <p
                            className={`
                                mt-2 text-xs font-medium
                                ${info.className}
                            `}
                        >
                            {info.label}
                        </p>
                    </div>

                    <ScoreRing score={review.score} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <ReviewMetric
                        icon={Coins}
                        label="Review mukofoti"
                        value={
                            `${numberFormatter.format(review.reward_coins)} FC`
                        }
                        description="Serverda saqlangan miqdor"
                        tone="amber"
                    />

                    <ReviewMetric
                        icon={MessageSquareText}
                        label="Saqlangan izohlar"
                        value={`${review.notes.length} ta`}
                        description="Yakunlangan tekshiruv izohlari"
                    />
                </div>

                <div
                    className="
                        flex items-start gap-2
                        text-[11px] leading-relaxed
                        text-slate-500 dark:text-slate-400
                    "
                >
                    <LockKeyhole
                        size={14}
                        className="mt-0.5 shrink-0"
                    />

                    Ushbu tekshiruv yakunlangan.
                    Baho va qarorni o‘zgartirib bo‘lmaydi.
                </div>
            </div>
        );
    }
);

// =========================================================
// PANEL STATUS MESSAGE
// =========================================================

const GradingState = memo(function GradingState({
    icon: Icon,
    message,
    loading = false,
}) {
    return (
        <div
            role={loading ? "status" : undefined}
            className="
                flex min-h-[140px] flex-col
                items-center justify-center
                gap-3 p-5 text-center
            "
        >
            <Icon
                size={28}
                className={`
                    text-violet-500
                    ${loading
                        ? "motion-safe:animate-spin"
                        : ""}
                `}
            />

            <p
                className="
                    max-w-sm text-xs leading-relaxed
                    text-slate-500 dark:text-slate-400
                "
            >
                {message}
            </p>
        </div>
    );
});

// =========================================================
// GRADING PANEL HEADER
// =========================================================

const GradingHeader = memo(function GradingHeader({
    finalized,
    editable,
}) {
    return (
        <header
            className="
                flex flex-wrap items-center
                justify-between gap-3
                border-b border-slate-200/80
                p-4 sm:p-5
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
                    <GraduationCap size={24} />
                </div>

                <div className="min-w-0">
                    <p
                        className="
                            font-mono text-[9px]
                            font-semibold tracking-wider
                            text-violet-600 dark:text-violet-400
                        "
                    >
                        FSOCIETY / FINAL REVIEW
                    </p>

                    <h2
                        className="
                            mt-1 text-sm font-bold
                            text-slate-900 dark:text-slate-100
                            sm:text-base
                        "
                    >
                        Yechimni baholash
                    </h2>

                    <p
                        className="
                            mt-1 text-[11px]
                            text-slate-500 dark:text-slate-400
                        "
                    >
                        Baho, yakuniy fikr va mentor qarori
                    </p>
                </div>
            </div>

            {finalized ? (
                <span
                    className="
                        inline-flex items-center gap-1.5
                        rounded-full bg-emerald-500/10
                        px-2.5 py-1.5 text-[10px]
                        font-semibold text-emerald-700
                        dark:text-emerald-400
                    "
                >
                    <CheckCircle2 size={12} />
                    Yakunlangan
                </span>
            ) : editable ? (
                <span
                    className="
                        rounded-full bg-amber-500/10
                        px-2.5 py-1.5 text-[10px]
                        font-semibold text-amber-700
                        dark:text-amber-400
                    "
                >
                    Qoralama
                </span>
            ) : null}
        </header>
    );
});

// =========================================================
// MAIN GRADING PANEL
// =========================================================

function MentorReviewGradingPanel({
    submission,
    attempt,
    draft = EMPTY_REVIEW_DRAFT,
    notes = EMPTY_NOTES,
    onChangeDraft,
    disabled = false,
}) {
    const reviewState = useSelector(
        selectMentorAttemptReviewState
    );

    const [touched, setTouched] = useState({});

    // =====================================================
    // REVIEW TARGET
    // =====================================================

    const validTarget = isValidReviewTarget(
        submission,
        attempt
    );

    const submissionId = validTarget
        ? String(submission.id)
        : null;

    const attemptId = validTarget
        ? String(attempt.id)
        : null;

    const lineCount =
        Number.isSafeInteger(attempt?.line_count) &&
        attempt.line_count >= 0
            ? attempt.line_count
            : 0;

    // =====================================================
    // EXISTING REVIEW STATE
    // =====================================================
    //
    // MentorReviewNotesPanel already requests the review.
    // This component shares its Redux state.
    //
    // No duplicate API request is needed.
    //
    // =====================================================

    const matchesRequest =
        validTarget &&
        String(reviewState?.params?.submissionId) === submissionId &&
        String(reviewState?.params?.attemptId) === attemptId;

    const loading =
        validTarget &&
        (
            !matchesRequest ||
            reviewState?.status === MENTOR_REQUEST_STATUS.IDLE ||
            reviewState?.status === MENTOR_REQUEST_STATUS.LOADING
        );

    const succeeded =
        matchesRequest &&
        reviewState?.status === MENTOR_REQUEST_STATUS.SUCCEEDED;

    const failed =
        matchesRequest &&
        reviewState?.status === MENTOR_REQUEST_STATUS.FAILED;

    const reviewNotFound =
        failed &&
        (
            reviewState.error?.status === 404 ||
            reviewState.error?.isNotFound === true
        );

    const finalizedReview =
        succeeded &&
        isMatchingFinalizedReview(
            reviewState.data,
            submission,
            attempt
        )
            ? reviewState.data
            : null;

    const hasError =
        (failed && !reviewNotFound) ||
        (succeeded && !finalizedReview);

    // =====================================================
    // EDIT PERMISSION
    // =====================================================

    const latest = isLatestReviewAttempt(
        submission,
        attempt
    );

    const editable =
        validTarget &&
        !loading &&
        !hasError &&
        reviewNotFound &&
        !finalizedReview &&
        latest &&
        isReviewableSubmission(submission) &&
        typeof onChangeDraft === "function";

    // =====================================================
    // FORM VALIDATION
    // =====================================================

    const validation = validateMentorReviewDraft({
        draft,
        notes,
        lineCount,
    });

    const rewardPreview = getReviewRewardPreview(
        submission,
        draft.decision
    );

    const score = normalizeReviewScore(draft.score);

    const feedbackLength = getReviewTextLength(
        draft.feedback
    );

    const noteCount = Array.isArray(notes)
        ? notes.length
        : 0;

    const requiresFeedback =
        draft.decision === REVIEW_DECISION.CHANGES_REQUESTED;

    const isReady =
        editable && validation.valid;

    const isDisabled =
        disabled || !editable;

    // =====================================================
    // FIELD HANDLERS
    // =====================================================

    const markTouched = (field) => {
        setTouched((previous) => ({
            ...previous,
            [field]: true,
        }));
    };

    const handleFieldChange = (field, value) => {
        if (isDisabled) return;

        if (
            !["score", "decision", "feedback"].includes(field)
        ) {
            return;
        }

        onChangeDraft((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    // =====================================================
    // INVALID TARGET
    // =====================================================

    if (!validTarget) {
        return null;
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Mentor baholash paneli"
            className={PANEL_CLASS}
        >
            <GradingHeader
                finalized={Boolean(finalizedReview)}
                editable={editable}
            />

            {/* LOADING */}

            {loading ? (
                <GradingState
                    icon={Loader2}
                    message="Tekshiruv holati yuklanmoqda..."
                    loading
                />
            ) : hasError ? (
                <GradingState
                    icon={AlertCircle}
                    message={
                        "Review holatini tekshirib bo‘lmadi. " +
                        "Izohlar panelidan qayta urinib ko‘ring."
                    }
                />
            ) : finalizedReview ? (
                <FinalizedReviewResult
                    review={finalizedReview}
                />
            ) : !editable ? (
                <GradingState
                    icon={LockKeyhole}
                    message={
                        !latest
                            ? "Oldingi urinishni baholab bo‘lmaydi. Eng so‘nggi urinishni tanlang."
                            : "Yechimning joriy holatida baholash mumkin emas."
                    }
                />
            ) : (
                <div className="space-y-5 p-3 sm:p-5">

                    {/* SCORE */}

                    <ReviewScoreControl
                        value={draft.score}
                        disabled={isDisabled}
                        error={
                            touched.score
                                ? validation.errors.score
                                : ""
                        }
                        onChange={(value) =>
                            handleFieldChange("score", value)
                        }
                        onBlur={() => markTouched("score")}
                    />

                    {/* REVIEW DECISION */}

                    <section>
                        <h3
                            className="
                                mb-3 text-xs font-bold
                                text-slate-800 dark:text-slate-200
                            "
                        >
                            Mentorning qarori
                        </h3>

                        <div
                            role="group"
                            aria-label="Yakuniy qaror"
                            className="space-y-2.5"
                        >
                            {DECISION_CONFIG.map((config) => (
                                <ReviewDecisionCard
                                    key={config.value}
                                    config={config}
                                    active={
                                        draft.decision === config.value
                                    }
                                    disabled={isDisabled}
                                    onSelect={(value) => {
                                        handleFieldChange(
                                            "decision",
                                            value
                                        );
                                    }}
                                />
                            ))}
                        </div>

                        {requiresFeedback &&
                            submission.remaining_attempts === 0 && (
                                <div
                                    className="
                                        mt-3 flex items-start gap-2
                                        rounded-xl border p-3
                                        border-amber-500/20
                                        bg-amber-500/[0.06]
                                        text-xs leading-relaxed
                                        text-amber-700
                                        dark:text-amber-400
                                    "
                                >
                                    <AlertCircle
                                        size={16}
                                        className="shrink-0"
                                    />

                                    O‘quvchining urinishlari qolmagan.
                                    Qayta topshirish imkoniyatini
                                    hisobga olib qaror qabul qiling.
                                </div>
                            )}
                    </section>

                    {/* GENERAL FEEDBACK */}

                    <section>
                        <label className="block">
                            <span
                                className="
                                    mb-2 flex items-center gap-1
                                    text-xs font-bold
                                    text-slate-800
                                    dark:text-slate-200
                                "
                            >
                                Mentorning yakuniy fikri

                                {requiresFeedback && (
                                    <span className="text-rose-500">
                                        *
                                    </span>
                                )}
                            </span>

                            <textarea
                                rows={5}
                                value={draft.feedback}
                                maxLength={
                                    MENTOR_REVIEW_LIMITS.MAX_FEEDBACK_LENGTH
                                }
                                disabled={isDisabled}
                                required={requiresFeedback}
                                aria-invalid={
                                    Boolean(
                                        touched.feedback &&
                                        validation.errors.feedback
                                    )
                                }
                                onChange={(event) =>
                                    handleFieldChange(
                                        "feedback",
                                        event.target.value
                                    )
                                }
                                onBlur={() =>
                                    markTouched("feedback")
                                }
                                placeholder={
                                    requiresFeedback
                                        ? "O‘quvchi qaysi kamchiliklarni tuzatishi kerak?"
                                        : "Yechim haqida umumiy fikringizni yozing..."
                                }
                                className={`
                                    ${INPUT_CLASS}
                                    min-h-[130px]
                                    resize-y leading-relaxed
                                `}
                            />
                        </label>

                        <div
                            className="
                                mt-2 flex flex-wrap
                                items-start justify-between gap-2
                            "
                        >
                            <p
                                className="
                                    flex-1 text-[11px]
                                    leading-relaxed
                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                {requiresFeedback
                                    ? "Qayta ishlash sababini yozish majburiy."
                                    : "Umumiy fikr yozish ixtiyoriy."}
                            </p>

                            <span
                                className="
                                    shrink-0 font-mono
                                    text-[10px] tabular-nums
                                    text-slate-400
                                "
                            >
                                {feedbackLength} / {
                                    MENTOR_REVIEW_LIMITS.MAX_FEEDBACK_LENGTH
                                }
                            </span>
                        </div>

                        <FieldError
                            message={
                                touched.feedback
                                    ? validation.errors.feedback
                                    : ""
                            }
                        />
                    </section>

                    {/* REWARD AND NOTES */}

                    <div className="grid grid-cols-2 gap-3">
                        <ReviewMetric
                            icon={Coins}
                            label="FCoin mukofoti"
                            value={
                                rewardPreview === null
                                    ? "—"
                                    : `${numberFormatter.format(rewardPreview)} FC`
                            }
                            description={
                                draft.decision === REVIEW_DECISION.ACCEPTED
                                    ? "Tasdiqlashdagi kutilgan mukofot"
                                    : draft.decision === REVIEW_DECISION.CHANGES_REQUESTED
                                        ? "Mukofot berilmaydi"
                                        : "Avval qarorni tanlang"
                            }
                            tone="amber"
                        />

                        <ReviewMetric
                            icon={MessageSquareText}
                            label="Kodga yozilgan izohlar"
                            value={`${noteCount} ta`}
                            description="Review bilan birga yuboriladi"
                        />
                    </div>

                    <FieldError
                        message={validation.errors.notes}
                    />

                    {/* BACKEND REWARD NOTICE */}

                    <div
                        className="
                            flex items-start gap-2
                            rounded-xl border p-3
                            border-violet-500/15
                            bg-violet-500/[0.04]
                        "
                    >
                        <Info
                            size={16}
                            className="
                                mt-0.5 shrink-0
                                text-violet-500
                            "
                        />

                        <p
                            className="
                                text-[11px] leading-relaxed
                                text-slate-600
                                dark:text-slate-400
                            "
                        >
                            FCoin miqdori topshiriqda belgilangan
                            mukofot asosida backend tomonidan
                            hisoblanadi. Ushbu qiymat faqat
                            oldindan ko‘rish uchun.
                        </p>
                    </div>

                    {/* REVIEW READINESS */}

                    <div
                        className={`
                            flex items-start gap-3
                            rounded-xl border p-3.5

                            ${isReady
                                ? `
                                    border-emerald-500/20
                                    bg-emerald-500/[0.06]
                                `
                                : `
                                    border-slate-200/80
                                    bg-slate-50/70
                                    dark:border-white/[0.06]
                                    dark:bg-white/[0.025]
                                `}
                        `}
                    >
                        {isReady ? (
                            <ClipboardCheck
                                size={21}
                                className="
                                    shrink-0
                                    text-emerald-600
                                    dark:text-emerald-400
                                "
                            />
                        ) : (
                            <FileCheck2
                                size={21}
                                className="
                                    shrink-0
                                    text-violet-500
                                "
                            />
                        )}

                        <div className="min-w-0">
                            <h4
                                className={`
                                    text-xs font-bold

                                    ${isReady
                                        ? "text-emerald-700 dark:text-emerald-400"
                                        : "text-slate-700 dark:text-slate-300"}
                                `}
                            >
                                {isReady
                                    ? "Review yuborishga tayyor"
                                    : "Baholash qoralamasi"}
                            </h4>

                            <p
                                className="
                                    mt-1 text-[11px]
                                    leading-relaxed
                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                {isReady
                                    ? `${score} ball, ${noteCount} ta izoh va yakuniy qaror tayyor.`
                                    : validation.errors.score ||
                                      validation.errors.decision ||
                                      validation.errors.feedback ||
                                      validation.errors.notes ||
                                      "Kerakli ma’lumotlarni kiriting."}
                            </p>
                        </div>
                    </div>

                    {/* FINALIZATION NOTICE */}

                    <div
                        className="
                            flex items-start gap-2
                            border-t border-slate-200/80 pt-4
                            dark:border-white/[0.06]
                        "
                    >
                        <LockKeyhole
                            size={15}
                            className="
                                mt-0.5 shrink-0
                                text-slate-400
                            "
                        />

                        <p
                            className="
                                text-[11px] leading-relaxed
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            Hozircha baho va qaror qoralamada
                            saqlanadi. Sahifa yopilsa, qoralama
                            yo‘qoladi. Yakuniy tasdiqlash
                            imkoniyati hali ulanmagan.
                        </p>
                    </div>
                </div>
            )}
        </section>
    );
}

export default memo(MentorReviewGradingPanel);

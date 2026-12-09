// src/components/assignments/mentor/review/MentorReviewGradingPanel.jsx

import React, { memo, useState } from "react";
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
// FSOCIETY — COMPACT MENTOR GRADING PANEL
// =========================================================

const EMPTY_NOTES = Object.freeze([]);

const QUICK_SCORES = Object.freeze([
    0, 60, 70, 80, 90, 100,
]);

const SCORE_MARKS = Object.freeze([
    0, 25, 50, 75, 100,
]);

const numberFormatter = new Intl.NumberFormat("uz-UZ");

// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    w-full min-w-0 overflow-hidden
    rounded-xl border shadow-sm
    border-slate-200/90 bg-white
    dark:border-white/[0.09]
    dark:bg-[#141b28]
`;

const INPUT_CLASS = `
    w-full min-w-0 rounded-lg border
    border-slate-200 bg-white
    px-2.5 py-2 text-sm
    text-slate-800 placeholder:text-slate-400
    dark:border-white/10
    dark:bg-[#0e1521]
    dark:text-slate-200
    outline-none transition-colors
    focus:border-violet-500/50
    focus:ring-2 focus:ring-violet-500/10
    disabled:cursor-not-allowed
    disabled:opacity-50
    motion-reduce:transition-none
`;

const LABEL_CLASS = `
    mb-2 block text-xs font-bold
    text-slate-800 dark:text-slate-200
`;

const SECTION_CLASS = `
    min-w-0 space-y-2.5
    border-t border-slate-200/80 pt-3
    dark:border-white/[0.07]
`;

// =========================================================
// DECISION CONFIGURATION
// =========================================================

const DECISION_CONFIG = Object.freeze([
    {
        value: REVIEW_DECISION.ACCEPTED,
        label: "Yechimni tasdiqlash",
        description: "Topshiriq muvaffaqiyatli bajarildi.",
        icon: CheckCircle2,
        iconClass: `
            text-emerald-600 dark:text-emerald-400
        `,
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
        iconClass: `
            text-amber-600 dark:text-amber-400
        `,
        activeClass: `
            border-amber-500/40
            bg-amber-500/[0.07]
            dark:bg-amber-500/10
        `,
    },
]);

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
                flex min-w-0 items-start gap-1.5
                text-[11px] leading-relaxed
                text-rose-600 dark:text-rose-400
            "
        >
            <AlertCircle
                size={13}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                {message}
            </span>
        </p>
    );
});

// =========================================================
// COMPACT SCORE RING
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
            aria-hidden="true"
            className="
                relative h-[72px] w-[72px]
                shrink-0
            "
        >
            <svg
                viewBox="0 0 120 120"
                className="h-full w-full"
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

                {info.score !== null && info.score > 0 && (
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
                        text-sm font-bold
                        tabular-nums
                        ${info.className}
                    `}
                >
                    {info.score !== null
                        ? `${info.score}%`
                        : "—"}
                </span>
            </div>
        </div>
    );
});

// =========================================================
// QUICK SCORE BUTTON
// =========================================================

const QuickScoreButton = memo(function QuickScoreButton({
    value,
    active,
    disabled,
    onSelect,
}) {
    return (
        <button
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onSelect(String(value))}
            className={`
                min-h-[34px] min-w-0
                rounded-md border
                px-1.5 py-1.5
                text-center text-[11px]
                font-semibold tabular-nums
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-violet-500
                disabled:cursor-not-allowed
                disabled:opacity-50
                transition-colors
                motion-reduce:transition-none
                ${active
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
                        hover:text-violet-600
                        dark:border-white/[0.08]
                        dark:bg-white/[0.035]
                        dark:text-slate-400
                        dark:hover:text-violet-300
                    `}
            `}
        >
            {value}
        </button>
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

            if (
                disabled ||
                !/^\d{0,3}$/.test(next)
            ) {
                return;
            }

            onChange(next);
        };

        return (
            <section
                aria-label="Yakuniy bahoni kiritish"
                className="min-w-0 space-y-3"
            >
                <div
                    className="
                        flex min-w-0 items-center
                        justify-between gap-2
                    "
                >
                    <div className="min-w-0 flex-1">
                        <div
                            className="
                                flex items-center gap-1.5
                                text-xs font-semibold
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            <Trophy
                                size={14}
                                className="
                                    shrink-0 text-violet-500
                                "
                                aria-hidden="true"
                            />

                            Yakuniy baho
                        </div>

                        <div
                            className="
                                mt-1.5 flex min-w-0
                                items-baseline gap-1.5
                            "
                        >
                            <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                aria-label="Yakuniy baho"
                                aria-invalid={Boolean(error)}
                                maxLength={3}
                                value={String(value ?? "")}
                                placeholder="—"
                                disabled={disabled}
                                onChange={handleInput}
                                onBlur={onBlur}
                                className={`
                                    w-[76px] min-w-0
                                    max-w-full rounded-lg border
                                    bg-slate-50 px-2 py-1.5
                                    text-center text-2xl
                                    font-black tabular-nums
                                    dark:bg-[#0e1521]
                                    outline-none
                                    focus:ring-2
                                    focus:ring-violet-500/30
                                    disabled:opacity-50
                                    ${error
                                        ? "border-rose-500/50"
                                        : `
                                            border-slate-200
                                            dark:border-white/10
                                        `}
                                    ${info.className}
                                `}
                            />

                            <span
                                className="
                                    shrink-0 text-sm
                                    font-semibold
                                    text-slate-400
                                "
                            >
                                / 100
                            </span>
                        </div>

                        <p
                            className={`
                                mt-1.5 break-words
                                text-xs font-semibold
                                ${info.className}
                            `}
                        >
                            {info.label}
                        </p>
                    </div>

                    <ScoreRing score={value} />
                </div>

                {/* SCORE SLIDER */}

                <div className="min-w-0">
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
                            h-6 w-full cursor-pointer
                            accent-violet-600
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-violet-500
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    />

                    <div
                        aria-hidden="true"
                        className="
                            flex items-center
                            justify-between
                            text-[10px] tabular-nums
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {SCORE_MARKS.map((item) => (
                            <span key={item}>
                                {item}
                            </span>
                        ))}
                    </div>
                </div>

                {/* QUICK SCORE BUTTONS */}

                <div
                    role="group"
                    aria-label="Tezkor baholash"
                    className="
                        grid min-w-0 grid-cols-6
                        gap-1
                    "
                >
                    {QUICK_SCORES.map((item) => (
                        <QuickScoreButton
                            key={item}
                            value={item}
                            active={info.score === item}
                            disabled={disabled}
                            onSelect={onChange}
                        />
                    ))}
                </div>

                <FieldError message={error} />
            </section>
        );
    }
);

// =========================================================
// REVIEW DECISION CARD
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
                    items-center gap-2
                    rounded-lg border
                    px-2.5 py-2.5 text-left
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-violet-500
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                    transition-colors
                    motion-reduce:transition-none
                    ${active
                        ? config.activeClass
                        : `
                            border-slate-200/80
                            bg-slate-50/70
                            hover:border-violet-400/40
                            dark:border-white/[0.07]
                            dark:bg-white/[0.025]
                        `}
                `}
            >
                <Icon
                    size={18}
                    strokeWidth={1.8}
                    className={`
                        shrink-0
                        ${config.iconClass}
                    `}
                    aria-hidden="true"
                />

                <div className="min-w-0 flex-1">
                    <p
                        className="
                            break-words text-xs font-bold
                            text-slate-800
                            dark:text-slate-200
                        "
                    >
                        {config.label}
                    </p>

                    <p
                        className="
                            mt-0.5 break-words
                            text-[11px] leading-snug
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {config.description}
                    </p>
                </div>

                {active ? (
                    <CheckCircle2
                        size={16}
                        className={`
                            shrink-0
                            ${config.iconClass}
                        `}
                        aria-hidden="true"
                    />
                ) : (
                    <Circle
                        size={16}
                        className="
                            shrink-0 text-slate-300
                            dark:text-slate-600
                        "
                        aria-hidden="true"
                    />
                )}
            </button>
        );
    }
);

// =========================================================
// DECISION SELECTOR
// =========================================================

const ReviewDecisionSelector = memo(
    function ReviewDecisionSelector({
        value,
        remainingAttempts,
        disabled,
        onChange,
    }) {
        const requiresChanges =
            value === REVIEW_DECISION.CHANGES_REQUESTED;

        return (
            <section className={SECTION_CLASS}>
                <h3
                    className="
                        text-xs font-bold
                        text-slate-800
                        dark:text-slate-200
                    "
                >
                    Mentorning qarori
                </h3>

                <div
                    role="group"
                    aria-label="Yakuniy qaror"
                    className="min-w-0 space-y-2"
                >
                    {DECISION_CONFIG.map((config) => (
                        <ReviewDecisionCard
                            key={config.value}
                            config={config}
                            active={value === config.value}
                            disabled={disabled}
                            onSelect={onChange}
                        />
                    ))}
                </div>

                {requiresChanges && remainingAttempts === 0 && (
                    <div
                        role="alert"
                        className="
                            flex min-w-0 items-start gap-2
                            rounded-lg border
                            border-amber-500/20
                            bg-amber-500/[0.06]
                            px-2.5 py-2
                            text-[11px] leading-relaxed
                            text-amber-700
                            dark:text-amber-400
                        "
                    >
                        <AlertCircle
                            size={15}
                            className="mt-0.5 shrink-0"
                            aria-hidden="true"
                        />

                        <p className="min-w-0 break-words">
                            O‘quvchining urinishlari qolmagan.
                            Qayta topshirish imkoniyatini
                            hisobga olib qaror qabul qiling.
                        </p>
                    </div>
                )}
            </section>
        );
    }
);

// =========================================================
// FINAL FEEDBACK INPUT
// =========================================================

const ReviewFeedback = memo(function ReviewFeedback({
    value,
    required,
    disabled,
    error,
    onChange,
    onBlur,
}) {
    const feedbackLength = getReviewTextLength(value);

    const maxLength =
        MENTOR_REVIEW_LIMITS.MAX_FEEDBACK_LENGTH;

    return (
        <section className={SECTION_CLASS}>
            <label className="block min-w-0">
                <span className={LABEL_CLASS}>
                    Mentorning yakuniy fikri

                    {required && (
                        <span className="ml-1 text-rose-500">
                            *
                        </span>
                    )}
                </span>

                <textarea
                    rows={3}
                    value={value}
                    maxLength={maxLength}
                    disabled={disabled}
                    required={required}
                    aria-invalid={Boolean(error)}
                    onChange={(event) =>
                        onChange(event.target.value)
                    }
                    onBlur={onBlur}
                    placeholder={
                        required
                            ? "Qaysi kamchiliklarni tuzatish kerak?"
                            : "Yechim haqida umumiy fikringiz..."
                    }
                    className={`
                        ${INPUT_CLASS}
                        min-h-[96px] resize-y
                        leading-relaxed
                    `}
                />
            </label>

            <div
                className="
                    flex min-w-0 flex-wrap
                    items-start justify-between gap-1.5
                "
            >
                <p
                    className="
                        min-w-0 flex-1 break-words
                        text-[11px] leading-relaxed
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {required
                        ? "Qayta ishlash sababi majburiy."
                        : "Umumiy fikr ixtiyoriy."}
                </p>

                <span
                    className={`
                        shrink-0 font-mono
                        text-[10px] tabular-nums
                        ${feedbackLength >= maxLength
                            ? "text-rose-500"
                            : "text-slate-500 dark:text-slate-400"}
                    `}
                >
                    {feedbackLength}/{maxLength}
                </span>
            </div>

            <FieldError message={error} />
        </section>
    );
});

// =========================================================
// COMPACT REVIEW METRIC
// =========================================================

const ReviewMetric = memo(function ReviewMetric({
    icon: Icon,
    label,
    value,
    description,
    tone = "violet",
}) {
    const colorClass =
        tone === "amber"
            ? "text-amber-600 dark:text-amber-400"
            : "text-violet-600 dark:text-violet-400";

    return (
        <div
            className="
                min-w-0 rounded-lg border
                border-slate-200/80
                bg-slate-50/70 p-2.5
                dark:border-white/[0.07]
                dark:bg-white/[0.025]
            "
        >
            <dt
                className="
                    flex min-w-0 items-center gap-1.5
                    text-[11px] font-medium
                    text-slate-500
                    dark:text-slate-400
                "
            >
                <Icon
                    size={14}
                    className={`shrink-0 ${colorClass}`}
                    aria-hidden="true"
                />

                <span className="min-w-0 break-words">
                    {label}
                </span>
            </dt>

            <dd
                className={`
                    mt-1 break-words text-lg
                    font-bold tabular-nums
                    ${colorClass}
                `}
            >
                {value}
            </dd>

            {description && (
                <dd
                    className="
                        mt-1 break-words
                        text-[10px] leading-snug
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {description}
                </dd>
            )}
        </div>
    );
});

// =========================================================
// REWARD AND NOTES SUMMARY
// =========================================================

const ReviewSummary = memo(function ReviewSummary({
    reward,
    decision,
    noteCount,
    finalized = false,
}) {
    const rewardDescription = finalized
        ? "Serverda saqlangan miqdor"
        : decision === REVIEW_DECISION.ACCEPTED
            ? "Kutilgan mukofot"
            : decision === REVIEW_DECISION.CHANGES_REQUESTED
                ? "Mukofot berilmaydi"
                : "Qarorni tanlang";

    return (
        <dl className="grid min-w-0 grid-cols-2 gap-2">
            <ReviewMetric
                icon={Coins}
                label="FCoin mukofoti"
                value={
                    reward === null
                        ? "—"
                        : `${numberFormatter.format(reward)} FC`
                }
                description={rewardDescription}
                tone="amber"
            />

            <ReviewMetric
                icon={MessageSquareText}
                label="Izohlar"
                value={`${noteCount} ta`}
                description={
                    finalized
                        ? "Saqlangan izohlar"
                        : "Review bilan yuboriladi"
                }
            />
        </dl>
    );
});

// =========================================================
// REVIEW INFORMATION NOTICE
// =========================================================

const ReviewInformation = memo(function ReviewInformation({
    icon: Icon = Info,
    children,
}) {
    return (
        <div
            className="
                flex min-w-0 items-start gap-1.5
                text-[11px] leading-relaxed
                text-slate-500
                dark:text-slate-400
            "
        >
            <Icon
                size={13}
                className="
                    mt-0.5 shrink-0
                    text-violet-500
                "
                aria-hidden="true"
            />

            <p className="min-w-0 break-words">
                {children}
            </p>
        </div>
    );
});

// =========================================================
// REVIEW READINESS
// =========================================================

const ReviewReadiness = memo(function ReviewReadiness({
    ready,
    score,
    noteCount,
    errors,
}) {
    const Icon = ready
        ? ClipboardCheck
        : FileCheck2;

    const message = ready
        ? `${score} ball, ${noteCount} ta izoh va yakuniy qaror tayyor.`
        : (
            errors.score ||
            errors.decision ||
            errors.feedback ||
            errors.notes ||
            "Kerakli ma’lumotlarni kiriting."
        );

    return (
        <div
            role="status"
            className={`
                flex min-w-0 items-start gap-2
                rounded-lg border px-2.5 py-2.5
                ${ready
                    ? `
                        border-emerald-500/20
                        bg-emerald-500/[0.06]
                    `
                    : `
                        border-slate-200/80
                        bg-slate-50/70
                        dark:border-white/[0.07]
                        dark:bg-white/[0.025]
                    `}
            `}
        >
            <Icon
                size={17}
                className={`
                    mt-0.5 shrink-0
                    ${ready
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-violet-500"}
                `}
                aria-hidden="true"
            />

            <div className="min-w-0 flex-1">
                <h4
                    className={`
                        text-xs font-bold
                        ${ready
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-slate-700 dark:text-slate-300"}
                    `}
                >
                    {ready
                        ? "Review yuborishga tayyor"
                        : "Baholash qoralamasi"}
                </h4>

                <p
                    className="
                        mt-0.5 break-words
                        text-[11px] leading-relaxed
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {message}
                </p>
            </div>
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

        const Icon = accepted
            ? CheckCircle2
            : RotateCcw;

        return (
            <div className="min-w-0 space-y-3 p-3">
                {/* FINAL DECISION */}

                <div
                    className={`
                        flex min-w-0 items-center gap-2
                        rounded-lg border px-2.5 py-2.5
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
                    <Icon
                        size={17}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    <span
                        className="
                            min-w-0 flex-1 break-words
                            text-xs font-bold
                        "
                    >
                        {accepted
                            ? "Yechim tasdiqlangan"
                            : "Qayta ishlashga yuborilgan"}
                    </span>

                    <LockKeyhole
                        size={14}
                        className="shrink-0"
                        aria-hidden="true"
                    />
                </div>

                {/* SAVED SCORE */}

                <div
                    className="
                        flex min-w-0 items-center
                        justify-between gap-2
                        rounded-lg border
                        border-slate-200/80 p-3
                        dark:border-white/[0.07]
                    "
                >
                    <div className="min-w-0 flex-1">
                        <p
                            className="
                                text-xs text-slate-500
                                dark:text-slate-400
                            "
                        >
                            Saqlangan baho
                        </p>

                        <p
                            className={`
                                mt-1 text-2xl font-black
                                tabular-nums
                                ${info.className}
                            `}
                        >
                            {review.score}

                            <span
                                className="
                                    ml-1 text-sm font-semibold
                                    text-slate-400
                                "
                            >
                                / 100
                            </span>
                        </p>

                        <p
                            className={`
                                mt-1 text-xs font-medium
                                ${info.className}
                            `}
                        >
                            {info.label}
                        </p>
                    </div>

                    <ScoreRing score={review.score} />
                </div>

                {/* SAVED REWARD AND NOTES */}

                <ReviewSummary
                    reward={review.reward_coins}
                    decision={review.decision}
                    noteCount={review.notes.length}
                    finalized
                />

                <ReviewInformation icon={LockKeyhole}>
                    Tekshiruv yakunlangan.
                    Baho va qarorni o‘zgartirib bo‘lmaydi.
                </ReviewInformation>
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
    error = false,
}) {
    return (
        <div
            role={
                loading
                    ? "status"
                    : error
                        ? "alert"
                        : undefined
            }
            className="
                flex min-w-0 items-start
                gap-2.5 p-3
            "
        >
            <div
                className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-lg bg-violet-500/10
                    text-violet-600
                    dark:text-violet-400
                "
            >
                <Icon
                    size={18}
                    aria-hidden="true"
                    className={
                        loading
                            ? "motion-safe:animate-spin"
                            : ""
                    }
                />
            </div>

            <p
                className="
                    min-w-0 break-words
                    text-xs leading-relaxed
                    text-slate-500
                    dark:text-slate-400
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
                flex min-w-0 flex-wrap
                items-center justify-between gap-2
                border-b border-slate-200/80
                px-3 py-3
                dark:border-white/[0.07]
            "
        >
            <div
                className="
                    flex min-w-0 flex-1
                    items-center gap-2
                "
            >
                <div
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-lg bg-violet-500/10
                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    <GraduationCap
                        size={20}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0">
                    <h2
                        className="
                            break-words text-sm font-bold
                            text-slate-900
                            dark:text-slate-100
                        "
                    >
                        Yechimni baholash
                    </h2>

                    <p
                        className="
                            mt-0.5 text-[10px]
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        Baho va yakuniy qaror
                    </p>
                </div>
            </div>

            {finalized ? (
                <span
                    className="
                        inline-flex items-center gap-1
                        rounded-md bg-emerald-500/10
                        px-2 py-1.5
                        text-[10px] font-semibold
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
            ) : editable ? (
                <span
                    className="
                        rounded-md bg-amber-500/10
                        px-2 py-1.5
                        text-[10px] font-semibold
                        text-amber-700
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
// MAIN MENTOR GRADING PANEL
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
    // MentorReviewNotesPanel loads the review.
    // The grading panel shares the same Redux state.
    // No duplicate API request is required.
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
            aria-busy={loading || disabled}
            className={PANEL_CLASS}
        >
            <GradingHeader
                finalized={Boolean(finalizedReview)}
                editable={editable}
            />

            {/* LOADING STATE */}

            {loading ? (
                <GradingState
                    icon={Loader2}
                    message="Tekshiruv holati yuklanmoqda..."
                    loading
                />

            ) : hasError ? (

                /* REQUEST ERROR */

                <GradingState
                    icon={AlertCircle}
                    message={
                        "Review holatini tekshirib bo‘lmadi. " +
                        "Izohlar panelidan qayta urinib ko‘ring."
                    }
                    error
                />

            ) : finalizedReview ? (

                /* FINALIZED REVIEW */

                <FinalizedReviewResult
                    review={finalizedReview}
                />

            ) : !editable ? (

                /* READ-ONLY STATE */

                <GradingState
                    icon={LockKeyhole}
                    message={
                        !latest
                            ? "Oldingi urinishni baholab bo‘lmaydi. Eng so‘nggi urinishni tanlang."
                            : "Yechimning joriy holatida baholash mumkin emas."
                    }
                />

            ) : (

                /* EDITABLE GRADING WORKSPACE */

                <div className="min-w-0 space-y-3 p-3">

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
                            handleFieldChange(
                                "score",
                                value
                            )
                        }
                        onBlur={() =>
                            markTouched("score")
                        }
                    />

                    {/* REVIEW DECISION */}

                    <ReviewDecisionSelector
                        value={draft.decision}
                        remainingAttempts={
                            submission.remaining_attempts
                        }
                        disabled={isDisabled}
                        onChange={(value) =>
                            handleFieldChange(
                                "decision",
                                value
                            )
                        }
                    />

                    {/* GENERAL FEEDBACK */}

                    <ReviewFeedback
                        value={draft.feedback}
                        required={requiresFeedback}
                        disabled={isDisabled}
                        error={
                            touched.feedback
                                ? validation.errors.feedback
                                : ""
                        }
                        onChange={(value) =>
                            handleFieldChange(
                                "feedback",
                                value
                            )
                        }
                        onBlur={() =>
                            markTouched("feedback")
                        }
                    />

                    {/* REWARD AND NOTES */}

                    <section className={SECTION_CLASS}>
                        <ReviewSummary
                            reward={rewardPreview}
                            decision={draft.decision}
                            noteCount={noteCount}
                        />

                        <FieldError
                            message={validation.errors.notes}
                        />

                        <ReviewInformation>
                            Mukofot taxminiy ko‘rsatilmoqda.
                            Yakuniy FCoin miqdorini backend
                            hisoblaydi.
                        </ReviewInformation>
                    </section>

                    {/* REVIEW READINESS */}

                    <ReviewReadiness
                        ready={isReady}
                        score={score}
                        noteCount={noteCount}
                        errors={validation.errors}
                    />

                    {/* DRAFT NOTICE */}

                    <div
                        className="
                            border-t border-slate-200/80
                            pt-2.5
                            dark:border-white/[0.07]
                        "
                    >
                        <ReviewInformation icon={LockKeyhole}>
                            Baho va qaror qoralamada saqlanadi.
                            Tekshiruvni yakunlash paneli orqali
                            serverga yuboring. Sahifa yopilsa,
                            saqlanmagan qoralama yo‘qoladi.
                        </ReviewInformation>
                    </div>
                </div>
            )}
        </section>
    );
}

export default memo(MentorReviewGradingPanel);
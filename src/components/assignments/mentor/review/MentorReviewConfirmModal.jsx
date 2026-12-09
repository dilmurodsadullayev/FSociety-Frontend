// src/components/assignments/mentor/review/MentorReviewConfirmModal.jsx

import React, {
    memo,
    useEffect,
    useRef,
} from "react";

import {
    AlertTriangle,
    CheckCircle2,
    Coins,
    GraduationCap,
    Loader2,
    LockKeyhole,
    MessageSquareText,
    RotateCcw,
    UserRound,
    X,
} from "lucide-react";

import {
    REVIEW_DECISION,
} from "../../../../services/assignments/assignmentsApi";

import {
    getReviewRewardPreview,
    getReviewScoreInfo,
} from "../../../../utils/assignments/mentorReviewUtils";

// =========================================================
// FSOCIETY — FINAL REVIEW CONFIRMATION
// =========================================================

const numberFormatter = new Intl.NumberFormat("uz-UZ");

// =========================================================
// DECISION CONFIGURATION
// =========================================================

const DECISION_CONFIG = Object.freeze({
    [REVIEW_DECISION.ACCEPTED]: {
        title: "Yechimni tasdiqlaysizmi?",
        buttonLabel: "Yakuniy tasdiqlash",
        icon: CheckCircle2,
        accentClass: "bg-emerald-500",
        iconClass: `
            bg-emerald-500/10
            text-emerald-600
            dark:text-emerald-400
        `,
        buttonClass: `
            bg-emerald-700
            hover:bg-emerald-800
            focus-visible:ring-emerald-500
        `,
    },

    [REVIEW_DECISION.CHANGES_REQUESTED]: {
        title: "Qayta ishlashga yuborasizmi?",
        buttonLabel: "Qayta ishlashga yuborish",
        icon: RotateCcw,
        accentClass: "bg-amber-500",
        iconClass: `
            bg-amber-500/10
            text-amber-600
            dark:text-amber-400
        `,
        buttonClass: `
            bg-amber-700
            hover:bg-amber-800
            focus-visible:ring-amber-500
        `,
    },
});

// =========================================================
// SHARED STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex min-h-[44px] min-w-0
    items-center justify-center gap-2
    rounded-lg px-3 py-2.5
    text-center text-xs font-semibold
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-offset-2
    dark:focus-visible:ring-offset-[#141b28]
    disabled:cursor-not-allowed
    disabled:opacity-50
    transition-colors
    motion-reduce:transition-none
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border border-slate-200
    bg-white text-slate-600
    hover:bg-slate-100
    dark:border-white/10
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:bg-white/[0.07]
    focus-visible:ring-violet-500
`;

// =========================================================
// HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const getStudentName = (student) =>
    [
        getText(student?.first_name),
        getText(student?.last_name),
    ].filter(Boolean).join(" ") ||
    getText(student?.username) ||
    "O‘quvchi";

const getInitials = (name) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => Array.from(word)[0])
        .join("")
        .toUpperCase() || "U";

const formatReward = (value) => {
    if (!Number.isSafeInteger(value) || value < 0) {
        return "Backend belgilaydi";
    }

    return `${numberFormatter.format(value)} FC`;
};

const isValidPayload = (payload) => (
    Boolean(payload) &&
    Object.values(REVIEW_DECISION).includes(
        payload.decision
    ) &&
    Number.isInteger(payload.score) &&
    payload.score >= 0 &&
    payload.score <= 100 &&
    typeof payload.feedback === "string" &&
    Array.isArray(payload.notes)
);

// =========================================================
// MODAL HEADER
// =========================================================

const ConfirmationHeader = memo(
    function ConfirmationHeader({
        config,
        assignmentTitle,
        attemptNumber,
        busy,
        onClose,
    }) {
        const Icon = config.icon;

        return (
            <header
                className="
                    relative shrink-0
                    border-b border-slate-200/80
                    dark:border-white/[0.07]
                "
            >
                <div
                    aria-hidden="true"
                    className={`
                        h-[3px] w-full
                        ${config.accentClass}
                    `}
                />

                <div
                    className="
                        flex min-w-0 items-start
                        gap-3 p-3.5 sm:p-4
                    "
                >
                    <div
                        className={`
                            flex h-11 w-11 shrink-0
                            items-center justify-center
                            rounded-xl
                            ${config.iconClass}
                        `}
                    >
                        <Icon
                            size={23}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p
                            className="
                                font-mono text-[10px]
                                font-semibold tracking-wider
                                text-violet-600
                                dark:text-violet-400
                            "
                        >
                            FSOCIETY / FINAL REVIEW
                        </p>

                        <h2
                            id="mentor-review-confirm-title"
                            className="
                                mt-1 break-words
                                text-sm font-bold leading-snug
                                text-slate-900
                                dark:text-slate-100
                                sm:text-base
                            "
                        >
                            {config.title}
                        </h2>

                        <p
                            id="mentor-review-confirm-description"
                            className="
                                mt-1 break-words
                                text-xs leading-relaxed
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            {assignmentTitle}
                            {" · "}
                            {attemptNumber ?? "—"}-urinish
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        aria-label="Modalni yopish"
                        title="Modalni yopish"
                        className="
                            flex h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-lg
                            text-slate-400
                            hover:bg-slate-100
                            hover:text-slate-700
                            dark:hover:bg-white/[0.07]
                            dark:hover:text-slate-200
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-violet-500
                            disabled:cursor-not-allowed
                            disabled:opacity-40
                            transition-colors
                            motion-reduce:transition-none
                        "
                    >
                        <X
                            size={18}
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </header>
        );
    }
);

// =========================================================
// STUDENT IDENTITY
// =========================================================

const StudentIdentity = memo(function StudentIdentity({
    student,
}) {
    const name = getStudentName(student);

    const username = getText(student?.username)
        .replace(/^@+/, "");

    return (
        <div
            className="
                flex min-w-0 items-center gap-2.5
                rounded-lg border
                border-slate-200/80 bg-slate-50/70
                px-3 py-2.5
                dark:border-white/[0.07]
                dark:bg-white/[0.025]
            "
        >
            <div
                aria-hidden="true"
                className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-full
                    bg-violet-500/10
                    text-xs font-bold
                    text-violet-700
                    dark:text-violet-300
                "
            >
                {getInitials(name)}
            </div>

            <div className="min-w-0 flex-1">
                <p
                    className="
                        text-[10px] font-medium
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    O‘quvchi
                </p>

                <div
                    className="
                        mt-0.5 flex min-w-0 flex-wrap
                        items-baseline gap-x-2 gap-y-0.5
                    "
                >
                    <span
                        className="
                            min-w-0 break-words
                            text-xs font-bold
                            text-slate-800
                            dark:text-slate-100
                            sm:text-sm
                        "
                    >
                        {name}
                    </span>

                    {username && (
                        <span
                            className="
                                min-w-0 break-all
                                text-[11px]
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            @{username}
                        </span>
                    )}
                </div>
            </div>

            <UserRound
                size={17}
                className="
                    shrink-0 text-slate-400
                    dark:text-slate-500
                "
                aria-hidden="true"
            />
        </div>
    );
});

// =========================================================
// COMPACT SUMMARY METRIC
// =========================================================

const SummaryMetric = memo(function SummaryMetric({
    icon: Icon,
    label,
    value,
    iconClassName = "",
    valueClassName = "",
}) {
    return (
        <div
            className="
                min-w-0 bg-slate-50
                px-2.5 py-3
                dark:bg-[#111824]
            "
        >
            <dt
                className="
                    flex min-w-0 flex-wrap
                    items-center gap-x-1.5 gap-y-1
                    text-[11px] font-medium
                    text-slate-500
                    dark:text-slate-400
                "
            >
                <Icon
                    size={15}
                    strokeWidth={1.8}
                    className={`
                        shrink-0
                        ${iconClassName}
                    `}
                    aria-hidden="true"
                />

                <span className="min-w-0 break-words">
                    {label}
                </span>
            </dt>

            <dd
                className={`
                    mt-1.5 break-words
                    text-sm font-bold
                    leading-snug tabular-nums
                    sm:text-base
                    ${valueClassName ||
                        "text-slate-800 dark:text-slate-200"}
                `}
            >
                {value}
            </dd>
        </div>
    );
});

// =========================================================
// REVIEW SUMMARY
// =========================================================

const ReviewSummary = memo(function ReviewSummary({
    score,
    noteCount,
    reward,
}) {
    const scoreInfo = getReviewScoreInfo(score);

    return (
        <dl
            className="
                grid min-w-0 grid-cols-1 gap-px
                overflow-hidden rounded-lg border
                border-slate-200/80
                bg-slate-200/80
                dark:border-white/[0.07]
                dark:bg-white/[0.07]
                min-[380px]:grid-cols-3
            "
        >
            <SummaryMetric
                icon={GraduationCap}
                label="Yakuniy baho"
                value={`${score}/100`}
                iconClassName="
                    text-violet-600
                    dark:text-violet-400
                "
                valueClassName={scoreInfo.className}
            />

            <SummaryMetric
                icon={MessageSquareText}
                label="Izohlar"
                value={`${noteCount} ta`}
                iconClassName="
                    text-violet-600
                    dark:text-violet-400
                "
            />

            <SummaryMetric
                icon={Coins}
                label="Kutilgan mukofot"
                value={formatReward(reward)}
                iconClassName="
                    text-amber-600
                    dark:text-amber-400
                "
                valueClassName="
                    text-amber-600
                    dark:text-amber-400
                "
            />
        </dl>
    );
});

// =========================================================
// FINAL FEEDBACK PREVIEW
// =========================================================

const FeedbackPreview = memo(function FeedbackPreview({
    feedback,
}) {
    const hasFeedback = Boolean(getText(feedback));

    return (
        <section
            aria-label="Mentorning yakuniy fikri"
            className="
                min-w-0 overflow-hidden
                rounded-lg border
                border-slate-200/80
                dark:border-white/[0.07]
            "
        >
            <div
                className="
                    flex min-w-0 items-center gap-2
                    border-b border-slate-200/80
                    bg-slate-50 px-3 py-2
                    dark:border-white/[0.06]
                    dark:bg-white/[0.025]
                "
            >
                <MessageSquareText
                    size={15}
                    className="
                        shrink-0 text-violet-600
                        dark:text-violet-400
                    "
                    aria-hidden="true"
                />

                <h3
                    className="
                        min-w-0 break-words
                        text-xs font-bold
                        text-slate-700
                        dark:text-slate-200
                    "
                >
                    Yakuniy fikr
                </h3>
            </div>

            <p
                className={`
                    min-w-0 whitespace-pre-wrap
                    break-words px-3 py-2.5
                    text-xs leading-relaxed
                    sm:text-sm
                    ${hasFeedback
                        ? "text-slate-700 dark:text-slate-300"
                        : "italic text-slate-500 dark:text-slate-400"}
                `}
            >
                {hasFeedback
                    ? feedback
                    : "Umumiy fikr yozilmagan."}
            </p>
        </section>
    );
});

// =========================================================
// IRREVERSIBLE ACTION WARNING
// =========================================================

const ConfirmationWarning = memo(
    function ConfirmationWarning({
        noAttemptsRemaining,
    }) {
        return (
            <div className="min-w-0 space-y-2">
                <div
                    className="
                        flex min-w-0 items-start gap-2
                        rounded-lg border
                        border-amber-500/20
                        bg-amber-500/[0.06]
                        px-3 py-2.5
                    "
                >
                    <AlertTriangle
                        size={17}
                        className="
                            mt-0.5 shrink-0
                            text-amber-600
                            dark:text-amber-400
                        "
                        aria-hidden="true"
                    />

                    <div className="min-w-0 flex-1">
                        <h3
                            className="
                                text-xs font-bold
                                text-amber-700
                                dark:text-amber-400
                            "
                        >
                            Qarorni ortga qaytarib bo‘lmaydi
                        </h3>

                        <p
                            className="
                                mt-1 break-words
                                text-[11px] leading-relaxed
                                text-slate-600
                                dark:text-slate-400
                            "
                        >
                            Baho, izohlar va qaror serverga
                            yuboriladi. Tekshiruv yakunlangach,
                            uni o‘zgartirib bo‘lmaydi.
                        </p>
                    </div>
                </div>

                {noAttemptsRemaining && (
                    <div
                        role="alert"
                        className="
                            flex min-w-0 items-start gap-2
                            rounded-lg border
                            border-rose-500/20
                            bg-rose-500/[0.06]
                            px-3 py-2.5
                            text-xs leading-relaxed
                            text-rose-700
                            dark:text-rose-400
                        "
                    >
                        <AlertTriangle
                            size={16}
                            className="mt-0.5 shrink-0"
                            aria-hidden="true"
                        />

                        <p className="min-w-0 break-words">
                            O‘quvchining urinishlari qolmagan.
                            Qayta topshirish imkoniyati mavjud
                            bo‘lmasligi mumkin.
                        </p>
                    </div>
                )}
            </div>
        );
    }
);

// =========================================================
// FIXED MODAL FOOTER
// =========================================================

const ConfirmationFooter = memo(
    function ConfirmationFooter({
        config,
        busy,
        canConfirm,
        cancelButtonRef,
        onClose,
        onConfirm,
    }) {
        const Icon = config.icon;

        return (
            <footer
                className="
                    shrink-0 space-y-2
                    border-t border-slate-200/80
                    bg-slate-50 px-3.5 py-3
                    dark:border-white/[0.07]
                    dark:bg-[#111824]
                    sm:px-4
                "
            >
                <div
                    className="
                        grid min-w-0 grid-cols-1 gap-2
                        min-[420px]:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]
                    "
                >
                    <button
                        ref={cancelButtonRef}
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className={SECONDARY_BUTTON_CLASS}
                    >
                        Bekor qilish
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy || !canConfirm}
                        className={`
                            ${BUTTON_CLASS}
                            text-white shadow-sm
                            ${config.buttonClass}
                        `}
                    >
                        {busy ? (
                            <Loader2
                                size={16}
                                className="
                                    shrink-0
                                    motion-safe:animate-spin
                                "
                                aria-hidden="true"
                            />
                        ) : (
                            <Icon
                                size={16}
                                className="shrink-0"
                                aria-hidden="true"
                            />
                        )}

                        <span className="min-w-0 break-words">
                            {busy
                                ? "Yuborilmoqda..."
                                : config.buttonLabel}
                        </span>
                    </button>
                </div>

                <div
                    className="
                        flex min-w-0 items-center
                        justify-center gap-1.5
                        text-center text-[10px]
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    <LockKeyhole
                        size={12}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    <span>
                        Yakuniy review server orqali saqlanadi
                    </span>
                </div>

                <span role="status" className="sr-only">
                    {busy
                        ? "Yakuniy tekshiruv serverga yuborilmoqda."
                        : ""}
                </span>
            </footer>
        );
    }
);

// =========================================================
// MAIN CONFIRMATION MODAL
// =========================================================

function MentorReviewConfirmModal({
    submission,
    attempt,
    payload,
    busy = false,
    onClose,
    onConfirm,
}) {
    const dialogRef = useRef(null);
    const cancelButtonRef = useRef(null);

    // =====================================================
    // PAYLOAD VALIDATION
    // =====================================================

    const config = payload
        ? DECISION_CONFIG[payload.decision]
        : null;

    const validPayload =
        isValidPayload(payload) && Boolean(config);

    const accepted =
        payload?.decision === REVIEW_DECISION.ACCEPTED;

    // =====================================================
    // NATIVE DIALOG LIFECYCLE
    // =====================================================
    //
    // Native dialog keeps the background inert and
    // manages keyboard focus inside the modal.
    //
    // =====================================================

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!validPayload || !dialog) {
            return undefined;
        }

        const previousFocus = document.activeElement;

        if (!dialog.open) {
            dialog.showModal();
        }

        // Focus the safe action instead of confirmation.

        if (
            cancelButtonRef.current &&
            !cancelButtonRef.current.disabled
        ) {
            cancelButtonRef.current.focus({
                preventScroll: true,
            });
        }

        return () => {
            if (dialog.open) {
                dialog.close();
            }

            if (
                previousFocus instanceof HTMLElement &&
                previousFocus.isConnected
            ) {
                previousFocus.focus({
                    preventScroll: true,
                });
            }
        };
    }, [validPayload]);

    // =====================================================
    // CLOSE HANDLERS
    // =====================================================

    const handleClose = () => {
        if (
            busy ||
            typeof onClose !== "function"
        ) {
            return;
        }

        onClose();
    };

    const handleCancel = (event) => {
        // Prevent ESC from closing the dialog while
        // the final review request is running.

        event.preventDefault();
        handleClose();
    };

    // =====================================================
    // CONFIRM FINAL REVIEW
    // =====================================================

    const handleConfirm = () => {
        if (
            busy ||
            !validPayload ||
            typeof onConfirm !== "function"
        ) {
            return;
        }

        // Submit the original validated payload.
        // Do not modify score, notes or feedback.

        onConfirm(payload);
    };

    // =====================================================
    // INVALID PAYLOAD
    // =====================================================

    if (!validPayload) {
        return null;
    }

    // =====================================================
    // REVIEW PREVIEW
    // =====================================================

    const reward = getReviewRewardPreview(
        submission,
        payload.decision
    );

    const assignmentTitle =
        getText(submission?.assignment?.title) ||
        "Topshiriq";

    const noAttemptsRemaining =
        !accepted &&
        submission?.remaining_attempts === 0;

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <dialog
            ref={dialogRef}
            onCancel={handleCancel}
            aria-labelledby="mentor-review-confirm-title"
            aria-describedby="mentor-review-confirm-description"
            aria-busy={busy}
            className="
                m-auto min-w-0
                w-[calc(100%_-_24px)]
                max-w-[500px]
                max-h-[calc(100vh_-_24px)]
                supports-[height:100dvh]:max-h-[calc(100dvh_-_24px)]
                overflow-hidden
                rounded-xl border p-0 shadow-2xl
                border-slate-200
                bg-white text-slate-900
                dark:border-white/10
                dark:bg-[#141b28]
                dark:text-slate-100
                backdrop:bg-black/70
                backdrop:backdrop-blur-sm
                sm:rounded-2xl
            "
        >
            <div
                className="
                    flex min-h-0 min-w-0 flex-col
                    max-h-[calc(100vh_-_26px)]
                    supports-[height:100dvh]:max-h-[calc(100dvh_-_26px)]
                "
            >
                {/* =========================================
                    HEADER
                ========================================= */}

                <ConfirmationHeader
                    config={config}
                    assignmentTitle={assignmentTitle}
                    attemptNumber={attempt?.attempt_number}
                    busy={busy}
                    onClose={handleClose}
                />

                {/* =========================================
                    SCROLLABLE CONTENT
                ========================================= */}

                <div
                    role="region"
                    aria-label="Tasdiqlanadigan tekshiruv ma’lumotlari"
                    tabIndex={0}
                    className="
                        min-h-0 min-w-0 flex-1
                        overflow-y-auto overscroll-contain
                        space-y-3 p-3.5 sm:p-4
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-inset
                        focus-visible:ring-violet-500/40
                    "
                >
                    <StudentIdentity
                        student={submission?.student}
                    />

                    <ReviewSummary
                        score={payload.score}
                        noteCount={payload.notes.length}
                        reward={reward}
                    />

                    <FeedbackPreview
                        feedback={payload.feedback}
                    />

                    <ConfirmationWarning
                        noAttemptsRemaining={
                            noAttemptsRemaining
                        }
                    />
                </div>

                {/* =========================================
                    FIXED FOOTER
                ========================================= */}

                <ConfirmationFooter
                    config={config}
                    busy={busy}
                    canConfirm={
                        typeof onConfirm === "function"
                    }
                    cancelButtonRef={cancelButtonRef}
                    onClose={handleClose}
                    onConfirm={handleConfirm}
                />
            </div>
        </dialog>
    );
}

export default memo(MentorReviewConfirmModal);
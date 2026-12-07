import React, {
    memo,
} from "react";

import {
    AlertCircle,
    AlertTriangle,
    ArrowUpRight,
    CheckCircle2,
    Clock3,
    CloudOff,
    Infinity as InfinityIcon,
    Loader2,
    Lock,
    RefreshCw,
    Save,
    Send,
    ShieldCheck,
} from "lucide-react";

import {
    ASSIGNMENT_EDITOR_STATUS,

    isValidAssignmentEditorStatus,

    isAssignmentEditorBusy,

    requiresAssignmentEditorSync,
} from "./AssignmentEditorStatusBar";

import {
    SUBMISSION_STATUS,
} from "../../../services/assignments/assignmentsApi";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT EDITOR ACTIONS
// =========================================================
//
// Features:
//
// - Private workspace indicator
// - Submission status
// - Used and remaining attempts
// - Unlimited attempt support
// - Attempt progress indicators
// - Save draft action
// - Submit solution action
// - Busy state protection
// - Read-only protection
// - Revision conflict protection
// - Uncertain write protection
// - Server reconciliation action
// - Validation and request feedback
// - Responsive design
// - Dark and light mode
//
// This is a presentation-only component.
//
// Actual API requests are handled by the
// workspace controller.
//
// Clicking Submit opens a confirmation modal.
//
// =========================================================


// =========================================================
// EDITOR STATUS CONSTANTS
// =========================================================

const {
    IDLE,
    SAVED,
    UNSAVED,
    SAVING,
    SUBMITTING,
    REFRESHING,
    CONFLICT,
    UNCERTAIN,
    ERROR,
    READ_ONLY,
} = ASSIGNMENT_EDITOR_STATUS;


// =========================================================
// SHARED PANEL STYLES
// =========================================================

const ACTIONS_CLASS = `
    min-w-0 shrink-0

    space-y-2.5

    bg-white

    p-3

    dark:bg-[#111925]
`;


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const BUTTON_BASE_CLASS = `
    inline-flex min-h-[40px]

    items-center justify-center gap-2

    rounded-lg border

    px-3 py-2

    text-xs font-semibold

    transition-colors duration-150

    disabled:cursor-not-allowed

    disabled:opacity-40

    focus-visible:outline-none

    focus-visible:ring-2

    focus-visible:ring-offset-1

    dark:focus-visible:ring-offset-[#111925]

    motion-reduce:transition-none
`;


// =========================================================
// SAVE BUTTON STYLES
// =========================================================

const SAVE_BUTTON_CLASS = `
    ${BUTTON_BASE_CLASS}

    border-slate-200

    bg-slate-50

    text-slate-700

    enabled:hover:border-cyan-300

    enabled:hover:bg-cyan-50

    enabled:hover:text-cyan-700

    dark:border-[#344256]

    dark:bg-[#182333]

    dark:text-slate-300

    dark:enabled:hover:border-cyan-500/30

    dark:enabled:hover:bg-cyan-500/[0.07]

    dark:enabled:hover:text-cyan-300

    focus-visible:ring-cyan-500
`;


// =========================================================
// SUBMIT BUTTON STYLES
// =========================================================

const SUBMIT_BUTTON_CLASS = `
    ${BUTTON_BASE_CLASS}

    border-emerald-600

    bg-gradient-to-r

    from-emerald-600

    to-teal-600

    text-white

    shadow-sm shadow-emerald-500/10

    enabled:hover:brightness-110

    enabled:active:brightness-95

    focus-visible:ring-emerald-500
`;


// =========================================================
// SUBMISSION STATUS CONFIGURATION
// =========================================================

const SUBMISSION_STATUS_CONFIG = Object.freeze({
    [SUBMISSION_STATUS.DRAFT]: {
        label: "Qoralama",

        Icon: Save,

        className: `
            text-slate-500

            dark:text-slate-400
        `,
    },

    [SUBMISSION_STATUS.SUBMITTED]: {
        label: "Mentorga yuborilgan",

        Icon: Send,

        className: `
            text-cyan-700

            dark:text-cyan-400
        `,
    },

    [SUBMISSION_STATUS.UNDER_REVIEW]: {
        label: "Tekshirilmoqda",

        Icon: Clock3,

        className: `
            text-amber-700

            dark:text-amber-400
        `,
    },

    [SUBMISSION_STATUS.CHANGES_REQUESTED]: {
        label: "Tuzatish so‘ralgan",

        Icon: AlertCircle,

        className: `
            text-orange-700

            dark:text-orange-400
        `,
    },

    [SUBMISSION_STATUS.ACCEPTED]: {
        label: "Tasdiqlangan",

        Icon: CheckCircle2,

        className: `
            text-emerald-700

            dark:text-emerald-400
        `,
    },
});


// =========================================================
// NORMALIZE NON-NEGATIVE INTEGER
// =========================================================

const normalizeCount = (
    value
) =>
    Number.isSafeInteger(value) && value >= 0
        ? value
        : null;


// =========================================================
// VALIDATE SUBMISSION
// =========================================================

const isValidSubmission = (
    submission
) => {
    if (
        !submission ||

        typeof submission !== "object" ||

        Array.isArray(submission)
    ) {
        return false;
    }

    const id =
        submission.id;

    if (typeof id === "number") {
        return (
            Number.isSafeInteger(id) &&

            id > 0
        );
    }

    return (
        typeof id === "string" &&

        /^[1-9]\d*$/.test(id)
    );
};


// =========================================================
// GET SUBMISSION ATTEMPT INFORMATION
// =========================================================
//
// Backend is the authoritative source.
//
// Do not assume:
// - Every assignment has three attempts.
// - Missing remaining_attempts means unlimited.
// - Missing attempt_count means zero.
//
// Unlimited attempts must be explicitly represented
// by the backend.
//
// =========================================================

export function getEditorAttemptInformation(
    submission
) {
    if (!isValidSubmission(submission)) {
        return {
            used: null,

            remaining: null,

            total: null,

            unlimited: false,

            exhausted: false,

            known: false,

            inconsistent: false,
        };
    }

    const used =
        normalizeCount(
            submission.attempt_count
        );

    const remaining =
        normalizeCount(
            submission.remaining_attempts
        );

    const hasRemaining =
        submission.has_remaining_attempts;

    const unlimited =
        submission.remaining_attempts === null &&

        hasRemaining === true;


    // =====================================================
    // DETECT CONTRADICTORY BACKEND INFORMATION
    // =====================================================

    const inconsistent =
        (
            remaining === 0 &&

            hasRemaining === true
        ) ||
        (
            remaining !== null &&

            remaining > 0 &&

            hasRemaining === false
        );

    const exhausted =
        hasRemaining === false ||

        remaining === 0;

    const totalCandidate =
        used !== null && remaining !== null
            ? used + remaining
            : null;

    const total =
        Number.isSafeInteger(totalCandidate) &&

        totalCandidate > 0 &&

        !inconsistent
            ? totalCandidate
            : null;

    return {
        used,

        remaining,

        total,

        unlimited,

        exhausted,

        known:
            !inconsistent &&

            (
                unlimited ||

                exhausted ||

                remaining !== null
            ),

        inconsistent,
    };
}


// =========================================================
// PRIVATE WORKSPACE INDICATOR
// =========================================================

const PrivateWorkspaceIndicator = memo(
    function PrivateWorkspaceIndicator() {
        return (
            <span
                title="Boshqa o‘quvchilar sizning shaxsiy kodingizni ko‘ra olmaydi"

                className="
                    inline-flex min-w-0

                    items-center gap-1.5

                    text-[11px]

                    font-medium

                    text-slate-500

                    dark:text-slate-400
                "
            >
                <ShieldCheck
                    size={15}

                    strokeWidth={1.8}

                    aria-hidden="true"

                    className="
                        shrink-0

                        text-emerald-600

                        dark:text-emerald-400
                    "
                />

                Private Workspace

            </span>
        );
    }
);


// =========================================================
// ATTEMPT PROGRESS INDICATORS
// =========================================================
//
// Small attempt limits use individual segments.
//
// Large limits use a compact progress bar.
//
// No artificial attempts are generated if the
// backend has not returned a known total.
//
// =========================================================

const AttemptProgress = memo(
    function AttemptProgress({
        used,

        remaining,

        total,
    }) {

        if (
            !Number.isSafeInteger(total) ||

            total <= 0 ||

            !Number.isSafeInteger(used) ||

            !Number.isSafeInteger(remaining) ||

            used < 0 ||

            remaining < 0 ||

            used + remaining !== total
        ) {
            return null;
        }


        // =================================================
        // INDIVIDUAL ATTEMPT SEGMENTS
        // =================================================

        if (total <= 8) {
            return (
                <div
                    role="img"

                    aria-label={
                        `${total} ta urinishdan ${used} tasi ishlatilgan`
                    }

                    title={
                        `${used}/${total} ta urinish ishlatilgan`
                    }

                    className="
                        flex shrink-0

                        items-center gap-1
                    "
                >
                    {Array.from(
                        {
                            length: total,
                        },

                        (_, index) => (
                            <span
                                key={index}

                                aria-hidden="true"

                                className={`
                                    h-1.5 w-3

                                    rounded-full

                                    sm:w-4

                                    ${
                                        index < used
                                            ? `
                                                bg-amber-500/80
                                            `
                                            : `
                                                bg-emerald-500/70
                                            `
                                    }
                                `}
                            />
                        )
                    )}
                </div>
            );
        }


        // =================================================
        // COMPACT PROGRESS BAR
        // =================================================

        const percentage =
            Math.min(
                100,

                Math.max(
                    0,

                    (used / total) * 100
                )
            );

        return (
            <div
                role="progressbar"

                aria-label="Ishlatilgan urinishlar"

                aria-valuemin={0}

                aria-valuemax={total}

                aria-valuenow={used}

                title={`${used}/${total} ta urinish`}

                className="
                    h-1.5 w-16

                    shrink-0 overflow-hidden

                    rounded-full

                    bg-emerald-500/30

                    dark:bg-emerald-500/25
                "
            >
                <div
                    className="
                        h-full rounded-full

                        bg-amber-500
                    "

                    style={{
                        width: `${percentage}%`,
                    }}
                />
            </div>
        );
    }
);


// =========================================================
// REMAINING ATTEMPTS INDICATOR
// =========================================================

const RemainingAttempts = memo(
    function RemainingAttempts({
        information,
    }) {

        // =================================================
        // UNKNOWN ATTEMPT INFORMATION
        // =================================================

        if (!information.known) {
            return (
                <span
                    className="
                        text-[11px]

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    Urinishlar aniqlanmagan
                </span>
            );
        }


        // =================================================
        // UNLIMITED ATTEMPTS
        // =================================================

        if (information.unlimited) {
            return (
                <span
                    title="Urinishlar soni cheklanmagan"

                    className="
                        inline-flex items-center gap-1.5

                        rounded-md

                        bg-cyan-50

                        px-2 py-1

                        text-[10px]

                        font-medium

                        text-cyan-700

                        dark:bg-cyan-500/[0.07]

                        dark:text-cyan-400
                    "
                >
                    <InfinityIcon
                        size={15}

                        strokeWidth={1.8}

                        aria-hidden="true"
                    />

                    Cheklanmagan

                </span>
            );
        }


        // =================================================
        // FINITE ATTEMPTS
        // =================================================

        const exhausted =
            information.exhausted;

        const remainingLabel =
            exhausted
                ? "Urinish qolmagan"
                : `${information.remaining} ta urinish qoldi`;

        return (
            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center gap-x-2 gap-y-1
                "
            >

                {/* Progress indicator */}

                <AttemptProgress
                    used={information.used}

                    remaining={information.remaining}

                    total={information.total}
                />


                {/* Remaining attempts label */}

                <span
                    className={`
                        text-[11px]

                        font-medium

                        tabular-nums

                        ${
                            exhausted
                                ? `
                                    text-red-600

                                    dark:text-red-400
                                `
                                : `
                                    text-slate-600

                                    dark:text-slate-300
                                `
                        }
                    `}
                >
                    {remainingLabel}
                </span>

            </div>
        );
    }
);


// =========================================================
// SUBMISSION STATE INDICATOR
// =========================================================
//
// Submission status and editor status are different.
//
// Example:
//
// Editor status:
//     Saved.
//
// Submission status:
//     Under review.
//
// The draft may be saved even when the submitted
// attempt is being reviewed by the mentor.
//
// =========================================================

const SubmissionStateIndicator = memo(
    function SubmissionStateIndicator({
        submission,
    }) {
        if (!isValidSubmission(submission)) {
            return null;
        }

        const config =
            Object.prototype.hasOwnProperty.call(
                SUBMISSION_STATUS_CONFIG,

                submission.status
            )
                ? SUBMISSION_STATUS_CONFIG[
                    submission.status
                ]
                : null;

        const serverLabel =
            typeof submission.status_display === "string"
                ? submission.status_display.trim()
                : "";

        const label =
            serverLabel ||

            config?.label ||

            null;

        if (!label) {
            return null;
        }

        const Icon =
            config?.Icon || AlertCircle;

        const colorClass =
            config?.className ||
            "text-slate-500 dark:text-slate-400";

        const attemptCount =
            normalizeCount(
                submission.attempt_count
            );

        return (
            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center justify-between

                    gap-2

                    rounded-lg border

                    border-slate-200/80

                    bg-slate-50/80

                    px-3 py-2

                    dark:border-[#263244]

                    dark:bg-white/[0.025]
                "
            >

                <span
                    className={`
                        inline-flex min-w-0

                        items-center gap-1.5

                        text-[11px]

                        font-medium

                        ${colorClass}
                    `}
                >
                    <Icon
                        size={14}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="shrink-0"
                    />

                    <span className="break-words">

                        {label}

                    </span>

                </span>


                {/* Submitted attempt count */}

                {attemptCount !== null && (
                    <span
                        className="
                            font-mono text-[10px]

                            tabular-nums

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        {attemptCount} ta yuborilgan
                    </span>
                )}

            </div>
        );
    }
);


// =========================================================
// MESSAGE COLOR CONFIGURATION
// =========================================================

const MESSAGE_STYLES = Object.freeze({
    error: `
        border-red-200

        bg-red-50

        text-red-700

        dark:border-red-500/15

        dark:bg-red-500/[0.06]

        dark:text-red-300
    `,

    warning: `
        border-amber-200

        bg-amber-50

        text-amber-700

        dark:border-amber-500/15

        dark:bg-amber-500/[0.06]

        dark:text-amber-300
    `,

    neutral: `
        border-slate-200

        bg-slate-50

        text-slate-600

        dark:border-[#263244]

        dark:bg-white/[0.025]

        dark:text-slate-400
    `,
});


// =========================================================
// EDITOR INFORMATION MESSAGE
// =========================================================

const EditorInformationMessage = memo(
    function EditorInformationMessage({
        Icon = AlertCircle,

        title,

        message,

        variant = "neutral",

        children,
    }) {
        const colorClass =
            MESSAGE_STYLES[variant] ||

            MESSAGE_STYLES.neutral;

        return (
            <div
                role={
                    variant === "error"
                        ? "alert"
                        : undefined
                }

                className={`
                    min-w-0 space-y-2.5

                    rounded-lg border

                    p-3

                    ${colorClass}
                `}
            >

                <div
                    className="
                        flex min-w-0

                        items-start gap-2
                    "
                >
                    <Icon
                        size={17}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="mt-0.5 shrink-0"
                    />

                    <div className="min-w-0 flex-1">

                        {title && (
                            <h3
                                className="
                                    break-words

                                    text-xs font-bold
                                "
                            >
                                {title}
                            </h3>
                        )}

                        {message && (
                            <p
                                className={`
                                    whitespace-pre-wrap

                                    break-words

                                    text-[11px]

                                    leading-relaxed

                                    ${
                                        title
                                            ? "mt-1"
                                            : ""
                                    }
                                `}
                            >
                                {message}
                            </p>
                        )}

                    </div>

                </div>

                {children}

            </div>
        );
    }
);


// =========================================================
// SERVER RECONCILIATION MESSAGE
// =========================================================
//
// A conflict or uncertain response must not trigger
// an automatic overwrite of the local source.
//
// The workspace controller must retrieve the server
// state and resolve differences safely.
//
// =========================================================

const ReconciliationMessage = memo(
    function ReconciliationMessage({
        status,

        errorMessage,

        disabled,

        onReconcile,
    }) {
        const conflict =
            status === CONFLICT;

        const Icon =
            conflict
                ? AlertTriangle
                : CloudOff;

        const title =
            conflict
                ? "Qoralama revision'i mos kelmayapti"
                : "Server holatini tekshirish kerak";

        const message =
            conflict
                ? "Serverdagi qoralama o‘zgargan. Mahalliy kodingizni yo‘qotmasdan server holatini tekshiring."
                : "Oxirgi amal serverda bajarilgan bo‘lishi mumkin. Qayta saqlash yoki yuborishdan oldin server holatini aniqlang.";

        return (
            <EditorInformationMessage
                Icon={Icon}

                title={title}

                message={message}

                variant={
                    conflict
                        ? "error"
                        : "warning"
                }
            >

                {errorMessage && (
                    <p
                        className="
                            whitespace-pre-wrap

                            break-words

                            text-[10px]

                            leading-relaxed

                            opacity-80
                        "
                    >
                        {errorMessage}
                    </p>
                )}

                {typeof onReconcile === "function" && (
                    <button
                        type="button"

                        disabled={disabled}

                        onClick={() => onReconcile()}

                        className="
                            inline-flex min-h-[32px]

                            items-center gap-1.5

                            rounded-md border

                            border-current

                            bg-transparent

                            px-2.5 py-1.5

                            text-[11px]

                            font-semibold

                            enabled:hover:bg-black/[0.04]

                            disabled:cursor-not-allowed

                            disabled:opacity-40

                            dark:enabled:hover:bg-white/[0.06]

                            focus-visible:outline-none

                            focus-visible:ring-2

                            focus-visible:ring-current
                        "
                    >
                        <RefreshCw
                            size={14}

                            strokeWidth={1.8}

                            aria-hidden="true"
                        />

                        Server holatini tekshirish

                    </button>
                )}

            </EditorInformationMessage>
        );
    }
);


// =========================================================
// SAVE DRAFT BUTTON
// =========================================================

const SaveDraftButton = memo(
    function SaveDraftButton({
        disabled,

        saving,

        onSave,
    }) {
        return (
            <button
                type="button"

                disabled={disabled}

                aria-busy={saving}

                title="Qoralamani saqlash — Ctrl + S"

                onClick={() => {
                    if (
                        !disabled &&

                        typeof onSave === "function"
                    ) {
                        onSave();
                    }
                }}

                className={`
                    ${SAVE_BUTTON_CLASS}

                    min-w-[115px]

                    flex-1
                `}
            >

                {saving ? (
                    <Loader2
                        size={16}

                        aria-hidden="true"

                        className="
                            shrink-0

                            motion-safe:animate-spin
                        "
                    />
                ) : (
                    <Save
                        size={16}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="shrink-0"
                    />
                )}

                <span>
                    {saving
                        ? "Saqlanmoqda..."
                        : "Saqlash"}
                </span>

                {!saving && (
                    <kbd
                        aria-hidden="true"

                        className="
                            ml-auto hidden

                            rounded border

                            border-slate-200

                            px-1 py-0.5

                            font-mono text-[9px]

                            font-normal

                            text-slate-400

                            dark:border-[#344256]

                            dark:text-slate-500

                            2xl:inline-block
                        "
                    >
                        Ctrl+S
                    </kbd>
                )}

            </button>
        );
    }
);


// =========================================================
// SUBMIT SOLUTION BUTTON
// =========================================================
//
// This button requests the confirmation modal.
//
// It does not send the solution directly.
//
// =========================================================

const SubmitSolutionButton = memo(
    function SubmitSolutionButton({
        disabled,

        submitting,

        onRequestSubmit,
    }) {
        return (
            <button
                type="button"

                disabled={disabled}

                aria-busy={submitting}

                onClick={() => {
                    if (
                        !disabled &&

                        typeof onRequestSubmit === "function"
                    ) {
                        onRequestSubmit();
                    }
                }}

                className={`
                    ${SUBMIT_BUTTON_CLASS}

                    min-w-[160px]

                    flex-[1.4]
                `}
            >

                {submitting ? (
                    <Loader2
                        size={16}

                        aria-hidden="true"

                        className="
                            shrink-0

                            motion-safe:animate-spin
                        "
                    />
                ) : (
                    <Send
                        size={16}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="shrink-0"
                    />
                )}

                <span>
                    {submitting
                        ? "Yuborilmoqda..."
                        : "Yechimni yuborish"}
                </span>

                {!submitting && (
                    <ArrowUpRight
                        size={14}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="
                            ml-auto hidden

                            shrink-0

                            sm:block
                        "
                    />
                )}

            </button>
        );
    }
);


// =========================================================
// MAIN EDITOR ACTIONS COMPONENT
// =========================================================
//
// Props:
//
// submission:
//     Current student's submission response.
//
// status:
//     ASSIGNMENT_EDITOR_STATUS value.
//
// code:
//     Current local source code.
//
// dirty:
//     Local source differs from confirmed server draft.
//
// readOnly:
//     Editing is disabled.
//
// canSave:
//     Workspace controller permits saving.
//
// canSubmit:
//     Workspace controller permits submission.
//
// disabled:
//     External operation lock.
//
// error:
//     Normalized request error or message.
//
// onSave:
//     Save draft callback.
//
// onRequestSubmit:
//     Open submission confirmation modal.
//
// onReconcile:
//     Check and safely reconcile server state.
//
// className:
//     Additional panel styles.
//
// =========================================================

function AssignmentEditorActions({
    submission = null,

    status = IDLE,

    code = "",

    dirty = false,

    readOnly = false,

    canSave = false,

    canSubmit = false,

    disabled = false,

    error = null,

    onSave,

    onRequestSubmit,

    onReconcile,

    className = "",
}) {

    // =====================================================
    // VALIDATE INPUT STATE
    // =====================================================

    const normalizedStatus =
        isValidAssignmentEditorStatus(status)
            ? status
            : IDLE;

    const hasSubmission =
        isValidSubmission(
            submission
        );

    const hasCode =
        typeof code === "string" &&

        code.trim().length > 0;


    // =====================================================
    // ATTEMPT INFORMATION
    // =====================================================

    const attemptInformation =
        getEditorAttemptInformation(
            submission
        );


    // =====================================================
    // REQUEST STATE
    // =====================================================

    const busy =
        disabled ||

        isAssignmentEditorBusy(
            normalizedStatus
        );

    const saving =
        normalizedStatus === SAVING;

    const submitting =
        normalizedStatus === SUBMITTING;

    const refreshing =
        normalizedStatus === REFRESHING;

    const requiresSync =
        requiresAssignmentEditorSync(
            normalizedStatus
        );


    // =====================================================
    // NORMALIZE ERROR MESSAGE
    // =====================================================

    const errorMessage =
        typeof error === "string"
            ? error.trim()
            : typeof error?.message === "string"
                ? error.message.trim()
                : "";


    // =====================================================
    // SAVE PERMISSION
    // =====================================================
    //
    // The controller must explicitly permit saving.
    //
    // Backend permissions are checked independently.
    //
    // This UI does not replace backend validation.
    //
    // A known validation failure may be retried.
    //
    // Uncertain failures must use UNCERTAIN status.
    //
    // =====================================================

    const saveAllowed =
        hasSubmission &&

        canSave === true &&

        submission.can_edit_draft === true &&

        dirty === true &&

        typeof code === "string" &&

        !readOnly &&

        !busy &&

        !requiresSync &&

        (
            normalizedStatus === UNSAVED ||

            normalizedStatus === ERROR
        ) &&

        typeof onSave === "function";


    // =====================================================
    // SUBMISSION PERMISSION
    // =====================================================
    //
    // A solution can only be submitted from a
    // confirmed server draft.
    //
    // Do not submit unsaved or uncertain source.
    //
    // The backend remains authoritative for:
    //
    // - Assignment deadline
    // - Assignment status
    // - Student eligibility
    // - Remaining attempts
    // - Submission revision
    //
    // =====================================================

    const submitAllowed =
        hasSubmission &&

        canSubmit === true &&

        submission.can_submit === true &&

        hasCode &&

        dirty === false &&

        !busy &&

        !requiresSync &&

        attemptInformation.known &&

        !attemptInformation.exhausted &&

        !attemptInformation.inconsistent &&

        (
            normalizedStatus === SAVED ||

            normalizedStatus === READ_ONLY
        ) &&

        typeof onRequestSubmit === "function";


    // =====================================================
    // ACCEPTED SUBMISSION
    // =====================================================

    const accepted =
        hasSubmission &&

        (
            submission.is_accepted === true ||

            submission.status ===
                SUBMISSION_STATUS.ACCEPTED
        );


    // =====================================================
    // ACTION HELP MESSAGE
    // =====================================================

    let actionHint = null;

    if (!busy && !requiresSync) {

        if (
            accepted &&

            !submitAllowed
        ) {
            actionHint = {
                Icon: CheckCircle2,

                message:
                    "Yechimingiz mentor tomonidan tasdiqlangan.",

                className:
                    "text-emerald-700 dark:text-emerald-400",
            };

        } else if (
            attemptInformation.exhausted
        ) {
            actionHint = {
                Icon: Lock,

                message:
                    "Barcha mavjud urinishlardan foydalanilgan.",

                className:
                    "text-red-600 dark:text-red-400",
            };

        } else if (dirty) {
            actionHint = {
                Icon: AlertCircle,

                message:
                    readOnly || submission?.can_edit_draft !== true
                        ? "Saqlanmagan kod mavjud, lekin hozir saqlashga ruxsat yo‘q. Kodingizni nusxalab oling."
                        : "Yuborishdan oldin qoralamani saqlang.",

                className:
                    "text-amber-700 dark:text-amber-400",
            };

        } else if (
            hasSubmission &&

            !hasCode &&

            submission.can_submit === true
        ) {
            actionHint = {
                Icon: AlertCircle,

                message:
                    "Yechimni yuborish uchun kod yozing.",

                className:
                    "text-slate-500 dark:text-slate-400",
            };

        } else if (
            hasSubmission &&

            !submitAllowed &&

            submission.can_submit === false
        ) {
            actionHint = {
                Icon: Lock,

                message:
                    "Hozircha yangi yechim yuborish mumkin emas.",

                className:
                    "text-slate-500 dark:text-slate-400",
            };
        }
    }


    // =====================================================
    // HINT ICON
    // =====================================================

    const HintIcon =
        actionHint?.Icon;


    // =====================================================
    // COMPONENT RENDER
    // =====================================================

    return (
        <section
            aria-label="Yechimni saqlash va yuborish"

            className={`
                ${ACTIONS_CLASS}

                ${className}
            `}
        >

            {/* =========================================
                PRIVATE WORKSPACE AND ATTEMPTS
            ========================================= */}

            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center justify-between

                    gap-x-3 gap-y-2
                "
            >

                <PrivateWorkspaceIndicator />

                <RemainingAttempts
                    information={
                        attemptInformation
                    }
                />

            </div>


            {/* =========================================
                CURRENT SUBMISSION STATE
            ========================================= */}

            <SubmissionStateIndicator
                submission={submission}
            />


            {/* =========================================
                REVISION CONFLICT OR UNCERTAIN WRITE
            ========================================= */}

            {requiresSync && (
                <ReconciliationMessage
                    status={normalizedStatus}

                    errorMessage={errorMessage}

                    disabled={busy}

                    onReconcile={onReconcile}
                />
            )}


            {/* =========================================
                NORMAL REQUEST ERROR
            ========================================= */}

            {!requiresSync &&
                !refreshing &&
                (
                    errorMessage ||

                    normalizedStatus === ERROR
                ) && (
                    <EditorInformationMessage
                        Icon={AlertCircle}

                        variant="error"

                        title="Amalni bajarib bo‘lmadi"

                        message={
                            errorMessage ||
                            "Xatolik yuz berdi. Qoralama holatini tekshiring."
                        }
                    />
                )}


            {/* =========================================
                REFRESH IN PROGRESS
            ========================================= */}

            {refreshing && (
                <div
                    role="status"

                    className="
                        flex items-center gap-2

                        rounded-lg border

                        border-cyan-200

                        bg-cyan-50

                        px-3 py-2

                        text-[11px]

                        text-cyan-700

                        dark:border-cyan-500/15

                        dark:bg-cyan-500/[0.06]

                        dark:text-cyan-400
                    "
                >
                    <Loader2
                        size={15}

                        aria-hidden="true"

                        className="
                            shrink-0

                            motion-safe:animate-spin
                        "
                    />

                    Serverdagi qoralama holati tekshirilmoqda...

                </div>
            )}


            {/* =========================================
                ACTION BUTTONS
            ========================================= */}

            <div
                className="
                    flex min-w-0 flex-wrap

                    items-stretch gap-2
                "
            >

                {/* Save draft */}

                <SaveDraftButton
                    disabled={!saveAllowed}

                    saving={saving}

                    onSave={onSave}
                />


                {/* Request submit confirmation */}

                <SubmitSolutionButton
                    disabled={
                        !submitAllowed ||

                        accepted
                    }

                    submitting={submitting}

                    onRequestSubmit={onRequestSubmit}
                />

            </div>


            {/* =========================================
                ACTION INFORMATION
            ========================================= */}

            {actionHint && HintIcon && (
                <p
                    className={`
                        flex min-w-0

                        items-start gap-1.5

                        text-[11px]

                        leading-relaxed

                        ${actionHint.className}
                    `}
                >

                    <HintIcon
                        size={13}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="mt-0.5 shrink-0"
                    />

                    <span className="break-words">

                        {actionHint.message}

                    </span>

                </p>
            )}

        </section>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentEditorActions);
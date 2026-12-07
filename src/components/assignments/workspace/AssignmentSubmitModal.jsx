import React, {
    memo,
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    AlertTriangle,
    Coins,
    FileCode2,
    GitCommit,
    Loader2,
    Send,
    ShieldCheck,
    X,
} from "lucide-react";

import {
    getEditorAttemptInformation,
} from "./AssignmentEditorActions";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT SUBMIT MODAL
// =========================================================
//
// Features:
//
// - Native accessible dialog
// - Dark / light mode
// - Submission snapshot protection
// - Draft revision validation
// - Source code statistics
// - Remaining attempts
// - Optional student note
// - Submission confirmation
// - Double submission protection
// - Busy state protection
// - Escape keyboard support
// - Automatic focus restoration
//
// This component does not call the API directly.
//
// =========================================================


// =========================================================
// CONFIGURATION
// =========================================================

export const ASSIGNMENT_STUDENT_NOTE_LIMIT = 500;

const BUTTON_CLASS = `
    inline-flex min-h-[40px]

    items-center justify-center gap-2

    rounded-lg border

    px-4 py-2.5

    text-xs font-semibold

    transition-colors duration-150

    disabled:cursor-not-allowed
    disabled:opacity-40

    focus-visible:outline-none
    focus-visible:ring-2

    motion-reduce:transition-none
`;


// =========================================================
// VALIDATION
// =========================================================

const isValidRevision = (value) =>
    Number.isSafeInteger(value) &&
    value >= 0;

const isValidCount = (value) =>
    Number.isSafeInteger(value) &&
    value >= 0;

const formatNumber = (value) =>
    new Intl.NumberFormat("uz-UZ").format(value);


// =========================================================
// SOURCE CODE STATISTICS
// =========================================================

function getSourceStatistics(code) {
    if (
        typeof code !== "string" ||
        !code.length
    ) {
        return {
            lines: 0,
            characters: 0,
        };
    }

    return {
        lines:
            code.split(/\r\n|\n|\r/).length,

        characters:
            Array.from(code).length,
    };
}


// =========================================================
// MODAL STAT CARD
// =========================================================

const ModalStat = memo(function ModalStat({
    Icon,
    label,
    value,
    colorClass,
}) {
    return (
        <div
            className="
                min-w-0 rounded-lg border

                border-slate-200

                bg-slate-50

                p-3

                dark:border-[#263244]
                dark:bg-[#0b111b]
            "
        >
            <Icon
                size={18}
                strokeWidth={1.7}
                aria-hidden="true"
                className={colorClass}
            />

            <p
                className="
                    mt-2 text-[10px]

                    text-slate-500
                    dark:text-slate-400
                "
            >
                {label}
            </p>

            <p
                className={`
                    mt-1 break-words

                    text-lg font-bold
                    tabular-nums

                    ${colorClass}
                `}
            >
                {value}
            </p>
        </div>
    );
});


// =========================================================
// MODAL MESSAGE
// =========================================================

const ModalMessage = memo(function ModalMessage({
    children,
    danger = false,
}) {
    const Icon =
        danger
            ? AlertTriangle
            : ShieldCheck;

    return (
        <div
            role={danger ? "alert" : undefined}
            className={`
                flex items-start gap-2.5

                rounded-lg border

                p-3

                text-xs leading-relaxed

                ${
                    danger
                        ? `
                            border-amber-200
                            bg-amber-50
                            text-amber-800

                            dark:border-amber-500/15
                            dark:bg-amber-500/[0.06]
                            dark:text-amber-300
                        `
                        : `
                            border-emerald-200
                            bg-emerald-50
                            text-emerald-800

                            dark:border-emerald-500/15
                            dark:bg-emerald-500/[0.05]
                            dark:text-emerald-300
                        `
                }
            `}
        >
            <Icon
                size={18}
                strokeWidth={1.8}
                aria-hidden="true"
                className="mt-0.5 shrink-0"
            />

            <div className="min-w-0 break-words">
                {children}
            </div>
        </div>
    );
});


// =========================================================
// ACTIVE SUBMIT DIALOG
// =========================================================
//
// Mounted only when the modal is open.
//
// All sensitive snapshot information is discarded
// when the modal is unmounted.
//
// =========================================================

function SubmitDialog({
    assignment,
    submission,

    code,
    revision,

    dirty,
    canSubmit,
    submitting,

    error,

    onConfirm,
    onClose,
}) {
    const dialogRef = useRef(null);

    const cancelButtonRef = useRef(null);

    const mountedRef = useRef(false);

    const lockRef = useRef(false);

    const titleId = useId();

    const descriptionId = useId();

    const noteId = useId();


    // =====================================================
    // INITIAL SUBMISSION SNAPSHOT
    // =====================================================

    const [snapshot] = useState(() => ({
        assignmentSlug: assignment?.slug,

        submissionId: submission?.id,

        code,

        revision,
    }));


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [studentNote, setStudentNote] =
        useState("");

    const [confirmed, setConfirmed] =
        useState(false);

    const [pending, setPending] =
        useState(false);

    const [localError, setLocalError] =
        useState("");


    // =====================================================
    // MODAL LIFECYCLE
    // =====================================================

    useEffect(() => {
        mountedRef.current = true;

        const dialog = dialogRef.current;

        const previousFocus =
            document.activeElement;

        const previousOverflow =
            document.body.style.overflow;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        document.body.style.overflow = "hidden";

        cancelButtonRef.current?.focus();

        return () => {
            mountedRef.current = false;

            if (dialog?.open) {
                dialog.close();
            }

            document.body.style.overflow =
                previousOverflow;

            if (
                previousFocus instanceof HTMLElement &&
                previousFocus.isConnected
            ) {
                previousFocus.focus({
                    preventScroll: true,
                });
            }
        };

    }, []);


    // =====================================================
    // DERIVED STATE
    // =====================================================

    const busy =
        pending || submitting;

    const snapshotChanged =
        snapshot.assignmentSlug !== assignment?.slug ||

        String(snapshot.submissionId) !==
            String(submission?.id) ||

        snapshot.revision !== revision ||

        snapshot.code !== code;

    const validDraft =
        typeof code === "string" &&
        code.trim().length > 0 &&
        isValidRevision(revision) &&
        submission?.id != null &&
        submission?.draft_revision === revision &&
        submission?.draft_code === code &&
        submission?.can_submit === true;

    const attemptInfo =
        getEditorAttemptInformation(submission);

    const statistics =
        getSourceStatistics(snapshot.code);

    const reward =
        isValidCount(assignment?.reward_coins)
            ? `${formatNumber(assignment.reward_coins)} FC`
            : "—";

    const attemptLabel =
        attemptInfo.unlimited
            ? "Cheklanmagan"
            : attemptInfo.known
                ? attemptInfo.exhausted
                    ? "Urinish qolmagan"
                    : `${attemptInfo.remaining} ta qoldi`
                : "Aniqlanmagan";

    const confirmAllowed =
        canSubmit === true &&

        validDraft &&

        !dirty &&

        !snapshotChanged &&

        !busy &&

        confirmed &&

        attemptInfo.known &&

        !attemptInfo.exhausted &&

        !attemptInfo.inconsistent &&

        studentNote.length <=
            ASSIGNMENT_STUDENT_NOTE_LIMIT &&

        typeof onConfirm === "function";


    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const handleClose = () => {
        if (
            busy ||
            lockRef.current
        ) {
            return;
        }

        onClose?.();
    };


    // =====================================================
    // ESCAPE HANDLING
    // =====================================================

    const handleCancel = (event) => {
        // Keep dialog lifecycle controlled by React.

        event.preventDefault();

        event.stopPropagation();

        handleClose();
    };


    // =====================================================
    // CONFIRM SUBMISSION
    // =====================================================
    //
    // The parent must return true only after the server
    // confirms a successful submission.
    //
    // =====================================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !confirmAllowed ||
            lockRef.current
        ) {
            return;
        }

        lockRef.current = true;

        setPending(true);

        setLocalError("");

        let success = false;

        try {
            success =
                (
                    await onConfirm(
                        studentNote.trim(),
                        snapshot
                    )
                ) === true;

            if (
                !success &&
                mountedRef.current
            ) {
                setLocalError(
                    "Yechim yuborilmadi yoki server javobi tasdiqlanmadi. Ish maydoni holatini tekshiring."
                );
            }

        } catch {
            if (mountedRef.current) {
                setLocalError(
                    "Yechimni yuborishda xatolik yuz berdi. Server holatini tekshiring."
                );
            }

        } finally {
            lockRef.current = false;

            if (mountedRef.current) {
                setPending(false);
            }
        }

        if (
            success &&
            mountedRef.current
        ) {
            onClose?.();
        }
    };


    // =====================================================
    // ERROR MESSAGE
    // =====================================================

    const errorMessage =
        typeof error === "string"
            ? error
            : typeof error?.message === "string"
                ? error.message
                : localError;


    // =====================================================
    // MODAL RENDER
    // =====================================================

    return (
        <dialog
            ref={dialogRef}

            aria-labelledby={titleId}

            aria-describedby={descriptionId}

            onCancel={handleCancel}

            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    event.stopPropagation();
                }
            }}

            className="
                m-auto w-[calc(100%-24px)]

                max-w-[520px]

                max-h-[calc(100dvh-32px)]

                overflow-y-auto

                rounded-2xl border

                border-slate-200

                bg-white

                p-0

                text-slate-900

                shadow-2xl

                backdrop:bg-slate-950/75
                backdrop:backdrop-blur-sm

                dark:border-[#344256]
                dark:bg-[#111925]
                dark:text-slate-100
            "
        >

            {/* =============================================
                TOP ACCENT
            ============================================= */}

            <div
                aria-hidden="true"
                className="
                    h-[2px]

                    bg-gradient-to-r

                    from-emerald-400
                    via-cyan-500
                    to-transparent
                "
            />


            {/* =============================================
                MODAL HEADER
            ============================================= */}

            <header
                className="
                    flex items-start gap-3

                    border-b border-slate-200

                    p-4

                    dark:border-[#263244]
                "
            >
                <div
                    className="
                        flex h-12 w-12

                        shrink-0 items-center
                        justify-center

                        rounded-xl border

                        border-emerald-200
                        bg-emerald-50
                        text-emerald-700

                        dark:border-emerald-500/15
                        dark:bg-emerald-500/10
                        dark:text-emerald-400
                    "
                >
                    <Send
                        size={24}
                        strokeWidth={1.7}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">

                    <span
                        className="
                            font-mono text-[9px]

                            tracking-[0.15em]

                            text-emerald-700
                            dark:text-emerald-400
                        "
                    >
                        FINAL SUBMISSION
                    </span>

                    <h2
                        id={titleId}
                        className="
                            mt-0.5 text-xl font-bold

                            tracking-tight
                        "
                    >
                        Yechimni yuborish
                    </h2>

                    <p
                        id={descriptionId}
                        className="
                            mt-1 break-words

                            text-xs

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {assignment?.title || "Topshiriq"}
                    </p>

                </div>

                <button
                    type="button"

                    aria-label="Modalni yopish"

                    disabled={busy}

                    onClick={handleClose}

                    className="
                        flex h-8 w-8

                        shrink-0 items-center
                        justify-center

                        rounded-md

                        text-slate-400

                        hover:bg-slate-100

                        disabled:opacity-40

                        dark:hover:bg-white/[0.06]

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    <X size={19} />
                </button>

            </header>


            {/* =============================================
                SUBMISSION FORM
            ============================================= */}

            <form onSubmit={handleSubmit}>

                <div className="space-y-4 p-4">

                    {/* Code information */}

                    <div className="grid grid-cols-3 gap-2">

                        <ModalStat
                            Icon={FileCode2}
                            label="Kod qatorlari"
                            value={formatNumber(statistics.lines)}
                            colorClass="text-cyan-700 dark:text-cyan-400"
                        />

                        <ModalStat
                            Icon={GitCommit}
                            label="Revision"
                            value={
                                isValidRevision(snapshot.revision)
                                    ? snapshot.revision
                                    : "—"
                            }
                            colorClass="text-slate-700 dark:text-slate-200"
                        />

                        <ModalStat
                            Icon={Coins}
                            label="Maks. mukofot"
                            value={reward}
                            colorClass="text-amber-700 dark:text-amber-400"
                        />

                    </div>


                    {/* Remaining attempts */}

                    <div
                        className="
                            flex flex-wrap items-center

                            justify-between gap-2

                            rounded-lg border

                            border-slate-200

                            px-3 py-2

                            text-xs

                            dark:border-[#263244]
                        "
                    >
                        <span className="text-slate-500 dark:text-slate-400">
                            Qolgan urinishlar
                        </span>

                        <span
                            className={`
                                font-semibold

                                ${
                                    attemptInfo.exhausted
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-emerald-700 dark:text-emerald-400"
                                }
                            `}
                        >
                            {attemptLabel}
                        </span>

                    </div>


                    {/* Optional student note */}

                    <div>

                        <label
                            htmlFor={noteId}
                            className="text-sm font-semibold"
                        >
                            Mentorga izoh

                            <span
                                className="
                                    ml-1.5 text-[11px]

                                    font-normal

                                    text-slate-500
                                "
                            >
                                (ixtiyoriy)
                            </span>
                        </label>

                        <textarea
                            id={noteId}

                            value={studentNote}

                            disabled={busy}

                            maxLength={
                                ASSIGNMENT_STUDENT_NOTE_LIMIT
                            }

                            onChange={(event) =>
                                setStudentNote(
                                    event.target.value
                                )
                            }

                            rows={4}

                            placeholder="Yechimingiz haqida qisqacha izoh yozing..."

                            className="
                                mt-2 block w-full

                                resize-y

                                rounded-lg border

                                border-slate-200
                                bg-slate-50

                                p-3

                                text-sm

                                outline-none

                                placeholder:text-slate-400

                                focus:border-cyan-500
                                focus:ring-2
                                focus:ring-cyan-500/10

                                disabled:opacity-60

                                dark:border-[#263244]
                                dark:bg-[#0b111b]
                                dark:text-slate-200
                            "
                        />

                        <div
                            className="
                                mt-1 flex

                                justify-between gap-2

                                text-[10px]

                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            <span>Faqat mentorga ko‘rinadi</span>

                            <span className="tabular-nums">
                                {studentNote.length}
                                /
                                {ASSIGNMENT_STUDENT_NOTE_LIMIT}
                            </span>
                        </div>

                    </div>


                    {/* Immutable snapshot information */}

                    <ModalMessage>
                        Yuborilgan kodning alohida nusxasi
                        saqlanadi. Mentor aynan shu nusxani
                        tekshiradi.

                        FCoin mukofoti yechim
                        tasdiqlanganidan keyin beriladi.
                    </ModalMessage>


                    {/* Snapshot protection */}

                    {(snapshotChanged || dirty) && (
                        <ModalMessage danger>
                            Qoralama o‘zgargan yoki hali
                            saqlanmagan. Modalni yoping,
                            kodni saqlang va qaytadan
                            yuborishni boshlang.
                        </ModalMessage>
                    )}


                    {/* Unavailable submission */}

                    {!busy &&
                        !snapshotChanged &&
                        !dirty &&
                        (
                            !canSubmit ||
                            !validDraft ||
                            !attemptInfo.known ||
                            attemptInfo.exhausted
                        ) && (
                            <ModalMessage danger>
                                Hozir yechimni yuborish
                                mumkin emas. Ish maydoni
                                holatini tekshiring.
                            </ModalMessage>
                        )}


                    {/* Explicit confirmation */}

                    <label
                        className="
                            flex cursor-pointer

                            items-start gap-2.5

                            rounded-lg border

                            border-slate-200

                            p-3

                            text-xs leading-relaxed

                            dark:border-[#263244]

                            dark:bg-white/[0.025]
                        "
                    >
                        <input
                            type="checkbox"

                            checked={confirmed}

                            disabled={busy}

                            onChange={(event) =>
                                setConfirmed(
                                    event.target.checked
                                )
                            }

                            className="
                                mt-0.5 h-4 w-4

                                shrink-0

                                accent-emerald-600
                            "
                        />

                        <span>
                            Saqlangan kodimni tekshirdim
                            va uni mentor baholashi uchun
                            yuborishga roziman.
                        </span>

                    </label>


                    {/* Server error */}

                    {errorMessage && (
                        <div
                            role="alert"
                            className="
                                flex items-start gap-2

                                rounded-lg border

                                border-red-200
                                bg-red-50

                                p-3

                                text-xs

                                text-red-700

                                dark:border-red-500/15
                                dark:bg-red-500/[0.06]
                                dark:text-red-300
                            "
                        >
                            <AlertCircle
                                size={16}
                                aria-hidden="true"
                                className="shrink-0"
                            />

                            <p className="min-w-0 break-words">
                                {errorMessage}
                            </p>
                        </div>
                    )}

                </div>


                {/* =========================================
                    MODAL FOOTER
                ========================================= */}

                <footer
                    className="
                        flex flex-wrap gap-2

                        border-t border-slate-200

                        bg-slate-50

                        p-4

                        dark:border-[#263244]
                        dark:bg-[#151e2c]
                    "
                >

                    <button
                        ref={cancelButtonRef}

                        type="button"

                        disabled={busy}

                        onClick={handleClose}

                        className={`
                            ${BUTTON_CLASS}

                            flex-1

                            border-slate-200
                            bg-white

                            text-slate-700

                            hover:bg-slate-100

                            dark:border-[#344256]
                            dark:bg-[#182333]
                            dark:text-slate-300

                            focus-visible:ring-cyan-500
                        `}
                    >
                        Bekor qilish
                    </button>

                    <button
                        type="submit"

                        disabled={!confirmAllowed}

                        aria-busy={busy}

                        className={`
                            ${BUTTON_CLASS}

                            min-w-[150px]

                            flex-[1.5]

                            border-emerald-600

                            bg-gradient-to-r

                            from-emerald-600
                            to-teal-600

                            text-white

                            enabled:hover:brightness-110

                            focus-visible:ring-emerald-500
                        `}
                    >
                        {busy ? (
                            <Loader2
                                size={17}
                                aria-hidden="true"
                                className="motion-safe:animate-spin"
                            />
                        ) : (
                            <Send
                                size={16}
                                aria-hidden="true"
                            />
                        )}

                        {busy
                            ? "Yuborilmoqda..."
                            : "Yechimni yuborish"}

                    </button>

                </footer>

            </form>

        </dialog>
    );
}


// =========================================================
// ROOT SUBMIT MODAL
// =========================================================

function AssignmentSubmitModal({
    open = false,

    assignment,

    submission,

    code = "",

    revision = null,

    dirty = false,

    canSubmit = false,

    submitting = false,

    error = null,

    onConfirm,

    onClose,
}) {

    if (!open) {
        return null;
    }

    return (
        <SubmitDialog
            key={`${assignment?.slug}:${submission?.id}`}

            assignment={assignment}

            submission={submission}

            code={code}

            revision={revision}

            dirty={dirty}

            canSubmit={canSubmit}

            submitting={submitting}

            error={error}

            onConfirm={onConfirm}

            onClose={onClose}
        />
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentSubmitModal);
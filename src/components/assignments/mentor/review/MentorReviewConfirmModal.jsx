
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

const SECONDARY_BUTTON_CLASS = `
    inline-flex min-h-[42px] items-center justify-center
    gap-2 rounded-xl border px-4 py-2.5
    border-slate-200 bg-white
    text-xs font-semibold text-slate-600
    hover:bg-slate-100
    dark:border-white/10 dark:bg-white/[0.035]
    dark:text-slate-300 dark:hover:bg-white/[0.07]
    outline-none transition-colors
    focus-visible:ring-2 focus-visible:ring-violet-500
    disabled:cursor-not-allowed disabled:opacity-50
`;

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const getStudentName = (student) =>
    [
        getText(student?.first_name),
        getText(student?.last_name),
    ].filter(Boolean).join(" ") ||
    getText(student?.username) ||
    "O‘quvchi";

// =========================================================
// SUMMARY ROW
// =========================================================

const SummaryRow = memo(function SummaryRow({
    icon: Icon,
    label,
    value,
    valueClassName = "",
}) {
    return (
        <div
            className="
                flex min-w-0 items-start
                justify-between gap-3 py-2.5
            "
        >
            <span
                className="
                    inline-flex shrink-0 items-center gap-2
                    text-xs text-slate-500 dark:text-slate-400
                "
            >
                <Icon size={15} aria-hidden="true" />
                {label}
            </span>

            <span
                className={`
                    min-w-0 break-words text-right
                    text-xs font-semibold
                    ${valueClassName ||
                        "text-slate-800 dark:text-slate-200"}
                `}
            >
                {value}
            </span>
        </div>
    );
});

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

    const validPayload =
        payload &&
        Object.values(REVIEW_DECISION).includes(
            payload.decision
        ) &&
        Number.isInteger(payload.score) &&
        payload.score >= 0 &&
        payload.score <= 100 &&
        typeof payload.feedback === "string" &&
        Array.isArray(payload.notes);

    const accepted =
        payload?.decision === REVIEW_DECISION.ACCEPTED;

    const reward = getReviewRewardPreview(
        submission,
        payload?.decision
    );

    const scoreInfo = getReviewScoreInfo(payload?.score);

    const username = getText(
        submission?.student?.username
    ).replace(/^@+/, "");

    const studentName = getStudentName(
        submission?.student
    );

    const assignmentTitle =
        getText(submission?.assignment?.title) ||
        "Topshiriq";

    const HeaderIcon = accepted
        ? CheckCircle2
        : RotateCcw;

    // =====================================================
    // NATIVE DIALOG LIFECYCLE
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

        return () => {
            if (dialog.open) {
                dialog.close();
            }

            if (
                previousFocus instanceof HTMLElement &&
                previousFocus.isConnected
            ) {
                previousFocus.focus();
            }
        };
    }, [validPayload]);

    // =====================================================
    // CLOSE HANDLERS
    // =====================================================

    const handleClose = () => {
        if (!busy) {
            onClose?.();
        }
    };

    const handleCancel = (event) => {
        event.preventDefault();
        handleClose();
    };

    const handleConfirm = () => {
        if (
            busy ||
            !validPayload ||
            typeof onConfirm !== "function"
        ) {
            return;
        }

        onConfirm(payload);
    };

    if (!validPayload) {
        return null;
    }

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
                m-auto w-[calc(100%-24px)] max-w-[520px]
                max-h-[90dvh] overflow-y-auto
                rounded-2xl border p-0 shadow-2xl
                border-slate-200 bg-white text-slate-900
                dark:border-white/10 dark:bg-[#141b28]
                dark:text-slate-100
                backdrop:bg-black/65
                backdrop:backdrop-blur-sm
            "
        >
            {/* HEADER */}

            <header
                className="
                    flex items-start gap-3 border-b p-4
                    border-slate-200/80
                    dark:border-white/[0.07]
                    sm:p-5
                "
            >
                <div
                    className={`
                        flex h-12 w-12 shrink-0
                        items-center justify-center rounded-2xl
                        ${accepted
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-amber-500/10 text-amber-500"}
                    `}
                >
                    <HeaderIcon size={27} />
                </div>

                <div className="min-w-0 flex-1">
                    <p
                        className="
                            font-mono text-[10px]
                            font-semibold tracking-wider
                            text-violet-600 dark:text-violet-400
                        "
                    >
                        FSOCIETY / FINAL REVIEW
                    </p>

                    <h2
                        id="mentor-review-confirm-title"
                        className="
                            mt-1 text-base font-bold
                            leading-snug sm:text-lg
                        "
                    >
                        {accepted
                            ? "Yechimni tasdiqlaysizmi?"
                            : "Qayta ishlashga yuborasizmi?"}
                    </h2>

                    <p
                        id="mentor-review-confirm-description"
                        className="
                            mt-1.5 break-words text-xs
                            leading-relaxed text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {assignmentTitle}
                        {" · "}
                        {attempt?.attempt_number ?? "—"}-urinish
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleClose}
                    disabled={busy}
                    aria-label="Modalni yopish"
                    className="
                        flex h-8 w-8 shrink-0
                        items-center justify-center rounded-lg
                        text-slate-400 hover:bg-slate-100
                        dark:hover:bg-white/[0.07]
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-violet-500
                        disabled:opacity-50
                    "
                >
                    <X size={19} />
                </button>
            </header>

            {/* CONTENT */}

            <div className="space-y-4 p-4 sm:p-5">
                <div
                    className="
                        divide-y rounded-xl border px-3.5
                        divide-slate-200/80
                        border-slate-200/80 bg-slate-50/70
                        dark:divide-white/[0.06]
                        dark:border-white/[0.07]
                        dark:bg-white/[0.025]
                    "
                >
                    <SummaryRow
                        icon={UserRound}
                        label="O‘quvchi"
                        value={
                            username
                                ? `${studentName} (@${username})`
                                : studentName
                        }
                    />

                    <SummaryRow
                        icon={GraduationCap}
                        label="Yakuniy baho"
                        value={`${payload.score} / 100`}
                        valueClassName={scoreInfo.className}
                    />

                    <SummaryRow
                        icon={MessageSquareText}
                        label="Kodga izohlar"
                        value={`${payload.notes.length} ta`}
                    />

                    <SummaryRow
                        icon={Coins}
                        label="Kutilgan mukofot"
                        value={
                            reward === null
                                ? "Backend belgilaydi"
                                : `${numberFormatter.format(reward)} FC`
                        }
                        valueClassName="
                            text-amber-600 dark:text-amber-400
                        "
                    />
                </div>

                {/* FINAL FEEDBACK */}

                <div
                    className="
                        rounded-xl border p-3.5
                        border-slate-200/80
                        dark:border-white/[0.07]
                    "
                >
                    <h3
                        className="
                            text-xs font-bold
                            text-slate-700 dark:text-slate-200
                        "
                    >
                        Yakuniy fikr
                    </h3>

                    <p
                        className="
                            mt-2 max-h-36 overflow-y-auto
                            whitespace-pre-wrap break-words
                            text-xs leading-relaxed
                            text-slate-500 dark:text-slate-400
                        "
                    >
                        {payload.feedback ||
                            "Umumiy fikr yozilmagan."}
                    </p>
                </div>

                {/* IRREVERSIBLE ACTION WARNING */}

                <div
                    className="
                        flex items-start gap-2.5
                        rounded-xl border p-3.5
                        border-amber-500/20
                        bg-amber-500/[0.06]
                    "
                >
                    <AlertTriangle
                        size={19}
                        className="
                            mt-0.5 shrink-0 text-amber-500
                        "
                    />

                    <div className="min-w-0">
                        <h3
                            className="
                                text-xs font-bold
                                text-amber-700 dark:text-amber-400
                            "
                        >
                            Yakuniy qaror
                        </h3>

                        <p
                            className="
                                mt-1 text-xs leading-relaxed
                                text-slate-600 dark:text-slate-400
                            "
                        >
                            Baho, izohlar va qaror serverga
                            yuboriladi. Tekshiruv yakunlangandan
                            keyin uni o‘zgartirib bo‘lmaydi.
                        </p>
                    </div>
                </div>

                {!accepted &&
                    submission?.remaining_attempts === 0 && (
                        <p
                            className="
                                rounded-xl bg-rose-500/[0.06]
                                p-3 text-xs leading-relaxed
                                text-rose-600 dark:text-rose-400
                            "
                        >
                            Diqqat: o‘quvchining urinishlari
                            qolmagan. Qayta topshirish imkoniyati
                            mavjud bo‘lmasligi mumkin.
                        </p>
                    )}

                {/* ACTION BUTTONS */}

                <footer
                    className="
                        grid grid-cols-1 gap-2
                        border-t border-slate-200/80 pt-4
                        dark:border-white/[0.07]
                        sm:grid-cols-[1fr_1.5fr]
                    "
                >
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={busy}
                        autoFocus
                        className={SECONDARY_BUTTON_CLASS}
                    >
                        Bekor qilish
                    </button>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={
                            busy ||
                            typeof onConfirm !== "function"
                        }
                        className={`
                            inline-flex min-h-[42px]
                            items-center justify-center
                            gap-2 rounded-xl px-4 py-2.5
                            text-xs font-semibold text-white
                            outline-none transition-colors
                            focus-visible:ring-2
                            focus-visible:ring-violet-500
                            disabled:cursor-not-allowed
                            disabled:opacity-60

                            ${accepted
                                ? "bg-emerald-600 hover:bg-emerald-700"
                                : "bg-amber-600 hover:bg-amber-700"}
                        `}
                    >
                        {busy ? (
                            <Loader2
                                size={16}
                                className="motion-safe:animate-spin"
                            />
                        ) : (
                            <HeaderIcon size={16} />
                        )}

                        {busy
                            ? "Serverga yuborilmoqda..."
                            : accepted
                                ? "Yakuniy tasdiqlash"
                                : "Qayta ishlashga yuborish"}
                    </button>
                </footer>

                <div
                    className="
                        flex items-center justify-center gap-1.5
                        text-[10px] text-slate-400
                        dark:text-slate-500
                    "
                >
                    <LockKeyhole size={12} />
                    Yakuniy review server orqali saqlanadi
                </div>
            </div>
        </dialog>
    );
}

export default memo(MentorReviewConfirmModal);

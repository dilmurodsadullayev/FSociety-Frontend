
// src/components/assignments/mentor/review/MentorReviewNoteComposer.jsx

import React, {
    memo,
    useState,
} from "react";

import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Crosshair,
    Info,
    Lightbulb,
    MessageSquarePlus,
    Plus,
    XCircle,
} from "lucide-react";

import {
    REVIEW_NOTE_TYPE,
    REVIEW_NOTE_SEVERITY,
} from "../../../../services/assignments/assignmentsApi";

// =========================================================
// FSOCIETY — REVIEW NOTE COMPOSER
// =========================================================

export const MAX_REVIEW_NOTES = 100;
export const MAX_REVIEW_NOTE_LENGTH = 3000;

export const REVIEW_SEVERITY_CONFIG = Object.freeze({
    [REVIEW_NOTE_SEVERITY.INFO]: {
        label: "Ma’lumot",
        icon: Info,
        className: `
            bg-blue-500/10 text-blue-700
            dark:text-blue-400
        `,
        activeClass: "border-blue-500/50 bg-blue-500/10",
    },
    [REVIEW_NOTE_SEVERITY.SUGGESTION]: {
        label: "Taklif",
        icon: Lightbulb,
        className: `
            bg-violet-500/10 text-violet-700
            dark:text-violet-400
        `,
        activeClass: "border-violet-500/50 bg-violet-500/10",
    },
    [REVIEW_NOTE_SEVERITY.WARNING]: {
        label: "Ogohlantirish",
        icon: AlertTriangle,
        className: `
            bg-amber-500/10 text-amber-700
            dark:text-amber-400
        `,
        activeClass: "border-amber-500/50 bg-amber-500/10",
    },
    [REVIEW_NOTE_SEVERITY.ERROR]: {
        label: "Xatolik",
        icon: XCircle,
        className: `
            bg-rose-500/10 text-rose-700
            dark:text-rose-400
        `,
        activeClass: "border-rose-500/50 bg-rose-500/10",
    },
    [REVIEW_NOTE_SEVERITY.PRAISE]: {
        label: "Maqtov",
        icon: CheckCircle2,
        className: `
            bg-emerald-500/10 text-emerald-700
            dark:text-emerald-400
        `,
        activeClass: "border-emerald-500/50 bg-emerald-500/10",
    },
});

const INPUT_CLASS = `
    w-full min-w-0 rounded-xl border
    border-slate-200 bg-white
    px-3 py-2.5 text-sm
    text-slate-800 placeholder:text-slate-400
    dark:border-white/10
    dark:bg-[#111925]
    dark:text-slate-200
    outline-none transition-colors
    focus:border-violet-500/50
    focus:ring-2 focus:ring-violet-500/10
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const BUTTON_CLASS = `
    inline-flex min-h-[36px]
    items-center justify-center gap-1.5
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

const LABEL_CLASS = `
    mb-2 block text-xs font-semibold
    text-slate-700 dark:text-slate-300
`;

// =========================================================
// NOTE VALIDATION
// =========================================================

export const validateReviewNote = (
    note,
    lineCount
) => {
    if (!note || typeof note !== "object") {
        return "Izoh formati noto‘g‘ri.";
    }

    if (
        !Object.values(REVIEW_NOTE_TYPE)
            .includes(note.note_type)
    ) {
        return "Izoh turini to‘g‘ri tanlang.";
    }

    if (
        !Object.values(REVIEW_NOTE_SEVERITY)
            .includes(note.severity)
    ) {
        return "Izoh darajasini to‘g‘ri tanlang.";
    }

    if (
        typeof note.message !== "string" ||
        !note.message.trim()
    ) {
        return "Izoh matnini kiriting.";
    }

    if (note.message.length > MAX_REVIEW_NOTE_LENGTH) {
        return `Izoh ${MAX_REVIEW_NOTE_LENGTH} belgidan oshmasligi kerak.`;
    }

    if (note.note_type === REVIEW_NOTE_TYPE.GENERAL) {
        if (
            note.start_line !== null ||
            note.end_line !== null
        ) {
            return "Umumiy izohda qatorlar belgilanmaydi.";
        }

        return "";
    }

    if (
        !Number.isSafeInteger(lineCount) ||
        lineCount < 1
    ) {
        return "Kod qatorlari mavjud emas.";
    }

    if (
        !Number.isSafeInteger(note.start_line) ||
        !Number.isSafeInteger(note.end_line) ||
        note.start_line < 1 ||
        note.end_line < 1
    ) {
        return "Qator raqamlari musbat butun son bo‘lishi kerak.";
    }

    if (note.start_line > note.end_line) {
        return "Boshlang‘ich qator yakuniy qatordan katta bo‘lmasligi kerak.";
    }

    if (note.end_line > lineCount) {
        return `Kodda jami ${lineCount} ta qator mavjud.`;
    }

    return "";
};

const parseLineNumber = (value) => {
    if (!/^[1-9]\d*$/.test(String(value))) {
        return null;
    }

    const number = Number(value);

    return Number.isSafeInteger(number)
        ? number
        : null;
};

// =========================================================
// NOTE TYPE BUTTON
// =========================================================

const NoteTypeButton = memo(function NoteTypeButton({
    label,
    active,
    disabled,
    onClick,
}) {
    return (
        <button
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={onClick}
            className={`
                flex min-h-[40px] flex-1
                items-center justify-center
                rounded-lg px-3 py-2
                text-xs font-semibold
                outline-none transition-colors
                focus-visible:ring-2
                focus-visible:ring-violet-500
                disabled:cursor-not-allowed
                disabled:opacity-50

                ${active
                    ? `
                        bg-white text-violet-700 shadow-sm
                        dark:bg-violet-500/15
                        dark:text-violet-300
                    `
                    : `
                        text-slate-500
                        hover:text-slate-800
                        dark:text-slate-400
                        dark:hover:text-slate-200
                    `}
            `}
        >
            {label}
        </button>
    );
});

// =========================================================
// SEVERITY SELECTOR
// =========================================================

const SeveritySelector = memo(function SeveritySelector({
    value,
    disabled,
    onChange,
}) {
    return (
        <div
            role="group"
            aria-label="Izoh darajasi"
            className="flex flex-wrap gap-2"
        >
            {Object.entries(REVIEW_SEVERITY_CONFIG).map(
                ([key, config]) => {
                    const Icon = config.icon;
                    const active = value === key;

                    return (
                        <button
                            key={key}
                            type="button"
                            aria-pressed={active}
                            disabled={disabled}
                            onClick={() => onChange(key)}
                            className={`
                                inline-flex items-center gap-1.5
                                rounded-lg border px-2.5 py-2
                                text-[11px] font-semibold
                                outline-none transition-colors
                                focus-visible:ring-2
                                focus-visible:ring-violet-500
                                disabled:cursor-not-allowed
                                disabled:opacity-50

                                ${config.className}

                                ${active
                                    ? config.activeClass
                                    : "border-transparent opacity-70 hover:opacity-100"}
                            `}
                        >
                            <Icon size={14} aria-hidden="true" />

                            {config.label}
                        </button>
                    );
                }
            )}
        </div>
    );
});

// =========================================================
// MAIN NOTE COMPOSER
// =========================================================

function MentorReviewNoteComposer({
    lineCount = 0,
    cursor = null,
    noteCount = 0,
    disabled = false,
    onAddNote,
}) {
    const hasLines =
        Number.isSafeInteger(lineCount) &&
        lineCount > 0;

    const validCursorLine =
        Number.isSafeInteger(cursor?.lineNumber) &&
        cursor.lineNumber >= 1 &&
        cursor.lineNumber <= lineCount
            ? cursor.lineNumber
            : null;

    const [noteType, setNoteType] = useState(
        hasLines
            ? REVIEW_NOTE_TYPE.LINE
            : REVIEW_NOTE_TYPE.GENERAL
    );

    const [severity, setSeverity] = useState(
        REVIEW_NOTE_SEVERITY.SUGGESTION
    );

    const [startLine, setStartLine] = useState(
        String(validCursorLine || 1)
    );

    const [endLine, setEndLine] = useState(
        String(validCursorLine || 1)
    );

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const isLimitReached =
        noteCount >= MAX_REVIEW_NOTES;

    const isDisabled =
        disabled || isLimitReached;

    const isLineNote =
        noteType === REVIEW_NOTE_TYPE.LINE;

    // =====================================================
    // FORM HANDLERS
    // =====================================================

    const handleTypeChange = (value) => {
        setNoteType(value);
        setError("");
    };

    const handleUseCursor = () => {
        if (validCursorLine === null) {
            return;
        }

        const value = String(validCursorLine);

        setNoteType(REVIEW_NOTE_TYPE.LINE);
        setStartLine(value);
        setEndLine(value);
        setError("");
    };

    const handleStartLineChange = (event) => {
        const value = event.target.value;

        if (!/^\d*$/.test(value)) {
            return;
        }

        setStartLine(value);
        setError("");
    };

    const handleEndLineChange = (event) => {
        const value = event.target.value;

        if (!/^\d*$/.test(value)) {
            return;
        }

        setEndLine(value);
        setError("");
    };

    const handleMessageChange = (event) => {
        setMessage(event.target.value);
        setError("");
    };

    // =====================================================
    // ADD LOCAL REVIEW NOTE
    // =====================================================

    const handleSubmit = (event) => {
        event.preventDefault();

        if (
            isDisabled ||
            typeof onAddNote !== "function"
        ) {
            return;
        }

        const payload = {
            note_type: noteType,
            severity,

            start_line: isLineNote
                ? parseLineNumber(startLine)
                : null,

            end_line: isLineNote
                ? parseLineNumber(endLine)
                : null,

            message: message.trim(),
        };

        const validationError = validateReviewNote(
            payload,
            lineCount
        );

        if (validationError) {
            setError(validationError);
            return;
        }

        const added = onAddNote(payload);

        if (added === false) {
            setError("Izohni qo‘shib bo‘lmadi.");
            return;
        }

        setMessage("");
        setError("");
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="
                min-w-0 space-y-4 rounded-2xl border p-4
                border-violet-300/50 bg-violet-50/40
                dark:border-violet-500/20
                dark:bg-violet-500/[0.035]
            "
        >
            {/* HEADER */}

            <div className="flex items-start gap-3">
                <div
                    className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-xl bg-violet-500/10
                        text-violet-600 dark:text-violet-400
                    "
                >
                    <MessageSquarePlus size={21} />
                </div>

                <div className="min-w-0 flex-1">
                    <h3
                        className="
                            text-sm font-bold
                            text-slate-800 dark:text-slate-100
                        "
                    >
                        Yangi izoh
                    </h3>

                    <p
                        className="
                            mt-1 text-[11px] leading-relaxed
                            text-slate-500 dark:text-slate-400
                        "
                    >
                        O‘quvchiga xatolarini tushuntiring
                        yoki foydali tavsiya bering.
                    </p>
                </div>
            </div>

            {/* NOTE TYPE */}

            <div>
                <span className={LABEL_CLASS}>
                    Izoh turi
                </span>

                <div
                    role="group"
                    aria-label="Izoh turi"
                    className="
                        flex gap-1 rounded-xl p-1
                        bg-slate-200/60
                        dark:bg-black/20
                    "
                >
                    <NoteTypeButton
                        label="Kod qatoriga"
                        active={isLineNote}
                        disabled={isDisabled || !hasLines}
                        onClick={() =>
                            handleTypeChange(REVIEW_NOTE_TYPE.LINE)
                        }
                    />

                    <NoteTypeButton
                        label="Umumiy izoh"
                        active={!isLineNote}
                        disabled={isDisabled}
                        onClick={() =>
                            handleTypeChange(REVIEW_NOTE_TYPE.GENERAL)
                        }
                    />
                </div>
            </div>

            {/* SOURCE LINE RANGE */}

            {isLineNote && (
                <div className="space-y-3">
                    <div
                        className="
                            flex flex-wrap items-center
                            justify-between gap-2
                        "
                    >
                        <span
                            className="
                                text-xs font-semibold
                                text-slate-700 dark:text-slate-300
                            "
                        >
                            Kod qatorlari
                        </span>

                        <button
                            type="button"
                            disabled={
                                isDisabled ||
                                validCursorLine === null
                            }
                            onClick={handleUseCursor}
                            className={BUTTON_CLASS}
                        >
                            <Crosshair size={14} />

                            Kursor qatori

                            {validCursorLine !== null && (
                                <span>
                                    #{validCursorLine}
                                </span>
                            )}
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <label className="min-w-0">
                            <span className={LABEL_CLASS}>
                                Boshlang‘ich qator
                            </span>

                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={10}
                                value={startLine}
                                disabled={isDisabled}
                                onChange={handleStartLineChange}
                                className={INPUT_CLASS}
                            />
                        </label>

                        <label className="min-w-0">
                            <span className={LABEL_CLASS}>
                                Yakuniy qator
                            </span>

                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={10}
                                value={endLine}
                                disabled={isDisabled}
                                onChange={handleEndLineChange}
                                className={INPUT_CLASS}
                            />
                        </label>
                    </div>

                    <p
                        className="
                            text-[10px] leading-relaxed
                            text-slate-500 dark:text-slate-400
                        "
                    >
                        Kodda jami {lineCount} ta qator mavjud.
                        Bitta qatorga izoh yozish uchun ikkala
                        maydonga bir xil raqam kiriting.
                    </p>
                </div>
            )}

            {/* SEVERITY */}

            <div>
                <span className={LABEL_CLASS}>
                    Izoh darajasi
                </span>

                <SeveritySelector
                    value={severity}
                    disabled={isDisabled}
                    onChange={(value) => {
                        setSeverity(value);
                        setError("");
                    }}
                />
            </div>

            {/* MESSAGE */}

            <label className="block">
                <span className={LABEL_CLASS}>
                    Mentor izohi
                </span>

                <textarea
                    value={message}
                    rows={4}
                    maxLength={MAX_REVIEW_NOTE_LENGTH}
                    disabled={isDisabled}
                    onChange={handleMessageChange}
                    placeholder={
                        "Masalan: Bu yerda input qiymatini " +
                        "tekshirish uchun if/else ishlating..."
                    }
                    className={`
                        ${INPUT_CLASS}
                        min-h-[112px] resize-y
                        leading-relaxed
                    `}
                />
            </label>

            {/* CHARACTER COUNTER */}

            <div className="flex items-center justify-end">
                <span
                    className={`
                        font-mono text-[10px] tabular-nums
                        ${message.length >= MAX_REVIEW_NOTE_LENGTH
                            ? "text-rose-500"
                            : "text-slate-400 dark:text-slate-500"}
                    `}
                >
                    {message.length} / {MAX_REVIEW_NOTE_LENGTH}
                </span>
            </div>

            {/* VALIDATION ERROR */}

            {(error || isLimitReached) && (
                <div
                    role="alert"
                    className="
                        flex items-start gap-2
                        rounded-xl border border-rose-500/15
                        bg-rose-500/[0.06] p-3
                        text-xs text-rose-700
                        dark:text-rose-400
                    "
                >
                    <AlertCircle
                        size={15}
                        className="shrink-0"
                    />

                    {isLimitReached
                        ? `Maksimal ${MAX_REVIEW_NOTES} ta izoh qo‘shish mumkin.`
                        : error}
                </div>
            )}

            {/* FORM ACTIONS */}

            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-3
                    border-t border-violet-200/50 pt-3
                    dark:border-white/[0.06]
                "
            >
                <span
                    className="
                        text-[10px]
                        text-slate-500 dark:text-slate-400
                    "
                >
                    {noteCount} / {MAX_REVIEW_NOTES} ta izoh
                </span>

                <button
                    type="submit"
                    disabled={
                        isDisabled ||
                        !message.trim() ||
                        typeof onAddNote !== "function"
                    }
                    className="
                        inline-flex min-h-[40px]
                        items-center justify-center gap-2
                        rounded-xl bg-violet-600
                        px-4 py-2.5
                        text-xs font-semibold text-white
                        shadow-sm shadow-violet-500/15
                        hover:bg-violet-700
                        outline-none transition-colors
                        focus-visible:ring-2
                        focus-visible:ring-violet-500
                        focus-visible:ring-offset-2
                        dark:focus-visible:ring-offset-[#141b28]
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >
                    <Plus size={16} />

                    Izoh qo‘shish
                </button>
            </div>
        </form>
    );
}

export default memo(MentorReviewNoteComposer);

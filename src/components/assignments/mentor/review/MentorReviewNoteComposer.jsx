// src/components/assignments/mentor/review/MentorReviewNoteComposer.jsx

import React, { memo, useState } from "react";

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
// FSOCIETY — COMPACT REVIEW NOTE COMPOSER
// =========================================================

export const MAX_REVIEW_NOTES = 100;
export const MAX_REVIEW_NOTE_LENGTH = 3000;

// =========================================================
// SEVERITY CONFIGURATION
// =========================================================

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

// =========================================================
// SHARED STYLES
// =========================================================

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

const BUTTON_CLASS = `
    inline-flex min-h-[40px] min-w-0
    items-center justify-center gap-1.5
    rounded-lg border px-2.5 py-2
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

const LABEL_CLASS = `
    mb-1.5 block text-xs font-semibold
    text-slate-700 dark:text-slate-300
`;

// =========================================================
// NOTE VALIDATION
// =========================================================

export const validateReviewNote = (note, lineCount) => {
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

// =========================================================
// LINE NUMBER PARSER
// =========================================================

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
// COMPOSER HEADER
// =========================================================

const ComposerHeader = memo(function ComposerHeader({
    noteCount,
}) {
    return (
        <div className="flex min-w-0 items-center gap-2">
            <div
                className="
                    flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-lg bg-violet-500/10
                    text-violet-600 dark:text-violet-400
                "
            >
                <MessageSquarePlus
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </div>

            <div className="min-w-0 flex-1">
                <h3
                    className="
                        text-xs font-bold
                        text-slate-800 dark:text-slate-100
                    "
                >
                    Yangi izoh
                </h3>

                <p
                    className="
                        mt-0.5 text-[11px]
                        text-slate-500 dark:text-slate-400
                    "
                >
                    Kod bo‘yicha fikr va tavsiyalar
                </p>
            </div>

            <span
                title="Qo‘shilgan izohlar soni"
                className="
                    shrink-0 rounded-md px-2 py-1
                    bg-violet-500/10
                    font-mono text-[10px] font-semibold
                    tabular-nums text-violet-700
                    dark:text-violet-300
                "
            >
                {noteCount}/{MAX_REVIEW_NOTES}
            </span>
        </div>
    );
});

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
                flex min-h-[36px] min-w-0 flex-1
                items-center justify-center
                rounded-md px-2 py-1.5
                text-center text-xs font-semibold
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-violet-500
                disabled:cursor-not-allowed
                disabled:opacity-50
                transition-colors
                motion-reduce:transition-none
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
// NOTE TYPE SELECTOR
// =========================================================

const NoteTypeSelector = memo(function NoteTypeSelector({
    isLineNote,
    hasLines,
    disabled,
    onChange,
}) {
    return (
        <div>
            <span className={LABEL_CLASS}>
                Izoh turi
            </span>

            <div
                role="group"
                aria-label="Izoh turi"
                className="
                    flex min-w-0 gap-1 rounded-lg p-1
                    bg-slate-200/60
                    dark:bg-black/20
                "
            >
                <NoteTypeButton
                    label="Kod qatoriga"
                    active={isLineNote}
                    disabled={disabled || !hasLines}
                    onClick={() =>
                        onChange(REVIEW_NOTE_TYPE.LINE)
                    }
                />

                <NoteTypeButton
                    label="Umumiy izoh"
                    active={!isLineNote}
                    disabled={disabled}
                    onClick={() =>
                        onChange(REVIEW_NOTE_TYPE.GENERAL)
                    }
                />
            </div>
        </div>
    );
});

// =========================================================
// LINE NUMBER FIELD
// =========================================================

const LineNumberField = memo(function LineNumberField({
    label,
    value,
    disabled,
    onChange,
}) {
    return (
        <label className="min-w-0">
            <span className={LABEL_CLASS}>
                {label}
            </span>

            <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                autoComplete="off"
                value={value}
                disabled={disabled}
                onChange={onChange}
                className={`
                    ${INPUT_CLASS}
                    font-mono tabular-nums
                `}
            />
        </label>
    );
});

// =========================================================
// SOURCE LINE RANGE
// =========================================================

const LineRangeSelector = memo(function LineRangeSelector({
    lineCount,
    startLine,
    endLine,
    cursorLine,
    disabled,
    onStartChange,
    onEndChange,
    onUseCursor,
}) {
    return (
        <div
            className="
                min-w-0 rounded-lg border
                border-slate-200/80 bg-white/70
                p-2.5
                dark:border-white/[0.07]
                dark:bg-black/10
            "
        >
            <div
                className="
                    grid min-w-0 grid-cols-2
                    items-end gap-2
                "
            >
                <LineNumberField
                    label="Boshlang‘ich qator"
                    value={startLine}
                    disabled={disabled}
                    onChange={onStartChange}
                />

                <LineNumberField
                    label="Yakuniy qator"
                    value={endLine}
                    disabled={disabled}
                    onChange={onEndChange}
                />
            </div>

            <div
                className="
                    mt-2 flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                "
            >
                <p
                    className="
                        min-w-0 flex-1 break-words
                        text-[11px] leading-relaxed
                        text-slate-500 dark:text-slate-400
                    "
                >
                    Jami {lineCount} qator.
                    Bitta qator uchun bir xil raqam kiriting.
                </p>

                <button
                    type="button"
                    title="Muharrirda tanlangan qatorni ishlatish"
                    disabled={
                        disabled || cursorLine === null
                    }
                    onClick={onUseCursor}
                    className={BUTTON_CLASS}
                >
                    <Crosshair
                        size={14}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    <span>Kursor</span>

                    {cursorLine !== null && (
                        <span className="font-mono">
                            #{cursorLine}
                        </span>
                    )}
                </button>
            </div>
        </div>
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
        <div>
            <span className={LABEL_CLASS}>
                Izoh darajasi
            </span>

            <div
                role="group"
                aria-label="Izoh darajasi"
                className="flex min-w-0 flex-wrap gap-1.5"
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
                                    inline-flex min-h-[34px]
                                    min-w-0 max-w-full
                                    items-center gap-1.5
                                    rounded-md border
                                    px-2 py-1.5
                                    text-[11px] font-semibold
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-violet-500
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                    transition-colors
                                    motion-reduce:transition-none
                                    ${config.className}
                                    ${active
                                        ? config.activeClass
                                        : `
                                            border-transparent
                                            opacity-75
                                            hover:opacity-100
                                        `}
                                `}
                            >
                                <Icon
                                    size={13}
                                    className="shrink-0"
                                    aria-hidden="true"
                                />

                                <span className="break-words">
                                    {config.label}
                                </span>

                                {active && (
                                    <CheckCircle2
                                        size={11}
                                        className="shrink-0"
                                        aria-hidden="true"
                                    />
                                )}
                            </button>
                        );
                    }
                )}
            </div>
        </div>
    );
});

// =========================================================
// VALIDATION ERROR
// =========================================================

const ComposerError = memo(function ComposerError({
    message,
}) {
    if (!message) return null;

    return (
        <div
            role="alert"
            className="
                flex min-w-0 items-start gap-2
                rounded-lg border px-2.5 py-2
                border-rose-500/15
                bg-rose-500/[0.06]
                text-xs text-rose-700
                dark:text-rose-400
            "
        >
            <AlertCircle
                size={15}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
            />

            <p className="min-w-0 break-words">
                {message}
            </p>
        </div>
    );
});

// =========================================================
// MAIN REVIEW NOTE COMPOSER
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

    // =====================================================
    // FORM STATE
    // =====================================================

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
        if (
            isDisabled ||
            !Object.values(REVIEW_NOTE_TYPE).includes(value) ||
            (value === REVIEW_NOTE_TYPE.LINE && !hasLines)
        ) {
            return;
        }

        setNoteType(value);
        setError("");
    };

    const handleUseCursor = () => {
        if (isDisabled || validCursorLine === null) {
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

        if (isDisabled || !/^\d*$/.test(value)) {
            return;
        }

        setStartLine(value);
        setError("");
    };

    const handleEndLineChange = (event) => {
        const value = event.target.value;

        if (isDisabled || !/^\d*$/.test(value)) {
            return;
        }

        setEndLine(value);
        setError("");
    };

    const handleSeverityChange = (value) => {
        if (
            isDisabled ||
            !Object.values(REVIEW_NOTE_SEVERITY).includes(value)
        ) {
            return;
        }

        setSeverity(value);
        setError("");
    };

    const handleMessageChange = (event) => {
        if (isDisabled) return;

        setMessage(
            event.target.value.slice(
                0,
                MAX_REVIEW_NOTE_LENGTH
            )
        );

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
    // KEYBOARD SHORTCUT
    // =====================================================

    const handleMessageKeyDown = (event) => {
        if (
            event.key === "Enter" &&
            (event.ctrlKey || event.metaKey) &&
            !event.nativeEvent?.isComposing &&
            !isDisabled &&
            message.trim() &&
            typeof onAddNote === "function"
        ) {
            handleSubmit(event);
        }
    };

    const canSubmit =
        !isDisabled &&
        Boolean(message.trim()) &&
        typeof onAddNote === "function";

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="
                min-w-0 space-y-3 rounded-xl border
                border-violet-300/40
                bg-violet-50/40 p-3
                dark:border-violet-500/20
                dark:bg-[#111824]
            "
        >
            <ComposerHeader noteCount={noteCount} />

            {/* NOTE TYPE */}

            <NoteTypeSelector
                isLineNote={isLineNote}
                hasLines={hasLines}
                disabled={isDisabled}
                onChange={handleTypeChange}
            />

            {/* SOURCE LINE RANGE */}

            {isLineNote && (
                <LineRangeSelector
                    lineCount={lineCount}
                    startLine={startLine}
                    endLine={endLine}
                    cursorLine={validCursorLine}
                    disabled={isDisabled}
                    onStartChange={handleStartLineChange}
                    onEndChange={handleEndLineChange}
                    onUseCursor={handleUseCursor}
                />
            )}

            {/* SEVERITY */}

            <SeveritySelector
                value={severity}
                disabled={isDisabled}
                onChange={handleSeverityChange}
            />

            {/* MESSAGE */}

            <label className="block min-w-0">
                <span className={LABEL_CLASS}>
                    Mentor izohi
                </span>

                <textarea
                    value={message}
                    rows={3}
                    maxLength={MAX_REVIEW_NOTE_LENGTH}
                    disabled={isDisabled}
                    onChange={handleMessageChange}
                    onKeyDown={handleMessageKeyDown}
                    placeholder="Kod haqida fikr yoki tavsiyangizni yozing..."
                    className={`
                        ${INPUT_CLASS}
                        min-h-[88px] resize-y
                        leading-relaxed
                    `}
                />
            </label>

            {/* VALIDATION ERROR */}

            <ComposerError
                message={
                    isLimitReached
                        ? `Maksimal ${MAX_REVIEW_NOTES} ta izoh qo‘shish mumkin.`
                        : error
                }
            />

            {/* FORM ACTIONS */}

            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                    border-t border-slate-200/80 pt-2.5
                    dark:border-white/[0.07]
                "
            >
                <div className="min-w-0">
                    <p
                        aria-label="Izohdagi belgilar soni"
                        className={`
                            font-mono text-[11px]
                            tabular-nums
                            ${message.length >= MAX_REVIEW_NOTE_LENGTH
                                ? "text-rose-500"
                                : "text-slate-500 dark:text-slate-400"}
                        `}
                    >
                        {message.length}/{MAX_REVIEW_NOTE_LENGTH}
                    </p>

                    <p
                        className="
                            mt-1 hidden text-[10px]
                            text-slate-400 dark:text-slate-500
                            sm:block
                        "
                    >
                        Ctrl + Enter
                    </p>
                </div>

                <button
                    type="submit"
                    disabled={!canSubmit}
                    className="
                        inline-flex min-h-[40px]
                        min-w-0 items-center
                        justify-center gap-1.5
                        rounded-lg bg-violet-600
                        px-3.5 py-2
                        text-xs font-semibold text-white
                        shadow-sm
                        hover:bg-violet-700
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-violet-500
                        focus-visible:ring-offset-2
                        dark:focus-visible:ring-offset-[#141b28]
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                        transition-colors
                        motion-reduce:transition-none
                    "
                >
                    <Plus
                        size={15}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    Izoh qo‘shish
                </button>
            </div>
        </form>
    );
}

export default memo(MentorReviewNoteComposer);
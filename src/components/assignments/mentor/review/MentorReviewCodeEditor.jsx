
// src/components/assignments/mentor/review/MentorReviewCodeEditor.jsx

import React, {
    memo,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    Check,
    Copy,
    FileCode2,
    LockKeyhole,
    Map,
    Maximize,
    Minimize,
    Minus,
    Plus,
    WrapText,
} from "lucide-react";

import {
    ThemeContext,
} from "../../../../context/ThemeContext";

import AssignmentService
    from "../../../../services/assignments/assignmentsApi";

import AssignmentCodeEditor
    from "../../workspace/AssignmentCodeEditor";

import {
    getPreviewLanguageInfo,
} from "../../detail/AssignmentCodePreview";

// =========================================================
// FSOCIETY — MENTOR REVIEW CODE EDITOR
// =========================================================

const DEFAULT_SETTINGS = Object.freeze({
    fontSize: 14,
    tabSize: 4,
    minimap: false,
    wordWrap: false,
    lineNumbers: true,
});

const MIN_FONT_SIZE = 11;
const MAX_FONT_SIZE = 20;

const PANEL_CLASS = `
    relative flex min-w-0 flex-col
    overflow-hidden rounded-2xl border
    border-slate-200 bg-white shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#0b111b]
`;

const TOOLBAR_CLASS = `
    flex min-w-0 flex-wrap items-center
    justify-between gap-2
    border-b border-slate-200
    bg-slate-50 px-3 py-2
    dark:border-white/[0.07]
    dark:bg-[#151d2b]
`;

const BUTTON_CLASS = `
    inline-flex h-8 min-w-8 shrink-0
    items-center justify-center gap-1.5
    rounded-lg border px-2
    border-slate-200 bg-white
    text-xs font-medium text-slate-600
    hover:border-violet-400
    hover:text-violet-700
    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-400
    dark:hover:text-violet-300
    outline-none transition-colors
    focus-visible:ring-2
    focus-visible:ring-violet-500
    disabled:cursor-not-allowed
    disabled:opacity-40
    motion-reduce:transition-none
`;

const ACTIVE_BUTTON_CLASS = `
    !border-violet-400/40
    !bg-violet-500/10
    !text-violet-700
    dark:!text-violet-300
`;

// =========================================================
// HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const getValidCount = (value, fallback = 0) =>
    Number.isSafeInteger(value) && value >= 0
        ? value
        : fallback;

const getSourceLineCount = (source) =>
    source.length === 0
        ? 0
        : source.split(/\r\n|\r|\n/).length;

const getCharacterCount = (source) =>
    Array.from(source).length;

const getAssignmentLanguage = (language) => {
    if (typeof language === "string") {
        return getText(language);
    }

    return (
        getText(language?.monaco_language) ||
        getText(language?.slug) ||
        getText(language?.name)
    );
};

// =========================================================
// ASSIGNMENT LANGUAGE
// =========================================================
//
// SubmissionAssignmentSerializer does not currently
// expose the programming language.
//
// Use the existing assignment detail API when needed.
// Never guess the language from submitted source code.
//
// =========================================================

function useReviewLanguage(assignment) {
    const slug = getText(assignment?.slug);

    const assignmentId =
        assignment?.id !== undefined &&
        assignment?.id !== null
            ? String(assignment.id)
            : "";

    const directLanguage = getAssignmentLanguage(
        assignment?.language
    );

    const requestKey = `${assignmentId}:${slug}`;

    const [result, setResult] = useState(null);

    const shouldFetch =
        !directLanguage &&
        Boolean(assignmentId) &&
        Boolean(slug) &&
        slug.length <= 180 &&
        /^[a-zA-Z0-9_-]+$/.test(slug);

    useEffect(() => {
        if (!shouldFetch) {
            return undefined;
        }

        const controller = new AbortController();

        let active = true;

        const fetchLanguage = async () => {
            try {
                const data = await AssignmentService.getAssignment(
                    slug,
                    { signal: controller.signal }
                );

                if (!active || controller.signal.aborted) {
                    return;
                }

                if (
                    !data ||
                    String(data.id) !== assignmentId ||
                    data.slug !== slug
                ) {
                    throw new Error(
                        "Topshiriq ma’lumotlari mos emas."
                    );
                }

                const language = getAssignmentLanguage(
                    data.language
                );

                setResult({
                    key: requestKey,
                    language: language || "plaintext",
                    unavailable: !language,
                });

            } catch {
                if (!active || controller.signal.aborted) {
                    return;
                }

                setResult({
                    key: requestKey,
                    language: "plaintext",
                    unavailable: true,
                });
            }
        };

        void fetchLanguage();

        return () => {
            active = false;
            controller.abort();
        };

    }, [
        assignmentId,
        slug,
        requestKey,
        shouldFetch,
    ]);

    const matches = result?.key === requestKey;

    const language =
        directLanguage ||
        (matches ? result.language : "") ||
        "plaintext";

    return {
        info: getPreviewLanguageInfo(language),
        loading: shouldFetch && !matches,
        unavailable:
            !directLanguage &&
            (
                (matches && result.unavailable) ||
                !shouldFetch
            ),
    };
}

// =========================================================
// TOOLBAR BUTTON
// =========================================================

const ToolbarButton = memo(function ToolbarButton({
    icon: Icon,
    label,
    active,
    disabled = false,
    onClick,
    children,
}) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={
                typeof active === "boolean"
                    ? active
                    : undefined
            }
            disabled={disabled}
            onClick={onClick}
            className={`
                ${BUTTON_CLASS}
                ${active ? ACTIVE_BUTTON_CLASS : ""}
            `}
        >
            <Icon
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
            />

            {children}
        </button>
    );
});

// =========================================================
// EDITOR CONTENT
// =========================================================

function MentorReviewEditorContent({
    attempt,
    languageInfo,
    languageLoading,
    languageUnavailable,
    onCursorChange,
}) {
    const theme = useContext(ThemeContext);

    const isDarkMode = theme?.isDark ?? true;

    const containerRef = useRef(null);
    const copyTimerRef = useRef(null);
    const mountedRef = useRef(false);

    const [settings, setSettings] = useState(
        () => ({ ...DEFAULT_SETTINGS })
    );

    const [cursor, setCursor] = useState({
        lineNumber: 1,
        column: 1,
    });

    const [fullscreen, setFullscreen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [actionError, setActionError] = useState("");

    const sourceCode =
        typeof attempt?.source_code === "string"
            ? attempt.source_code
            : "";

    const lineCount = getValidCount(
        attempt?.line_count,
        getSourceLineCount(sourceCode)
    );

    const characterCount = getValidCount(
        attempt?.character_count,
        getCharacterCount(sourceCode)
    );

    const filename =
        languageInfo?.filename || "solution.txt";

    const fullscreenSupported =
        typeof document !== "undefined" &&
        document.fullscreenEnabled === true;

    // =====================================================
    // LIFECYCLE
    // =====================================================

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;

            if (copyTimerRef.current) {
                clearTimeout(copyTimerRef.current);
            }
        };
    }, []);

    // =====================================================
    // FULLSCREEN STATE
    // =====================================================

    useEffect(() => {
        const handleFullscreenChange = () => {
            setFullscreen(
                document.fullscreenElement ===
                    containerRef.current
            );
        };

        document.addEventListener(
            "fullscreenchange",
            handleFullscreenChange
        );

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange
            );
        };
    }, []);

    // =====================================================
    // EDITOR SETTINGS
    // =====================================================

    const changeFontSize = (amount) => {
        setSettings((previous) => ({
            ...previous,

            fontSize: Math.min(
                MAX_FONT_SIZE,
                Math.max(
                    MIN_FONT_SIZE,
                    previous.fontSize + amount
                )
            ),
        }));
    };

    const toggleSetting = (name) => {
        setSettings((previous) => ({
            ...previous,
            [name]: !previous[name],
        }));
    };

    // =====================================================
    // COPY SOURCE CODE
    // =====================================================

    const handleCopy = async () => {
        setActionError("");

        try {
            if (!navigator.clipboard?.writeText) {
                throw new Error("Clipboard unavailable");
            }

            await navigator.clipboard.writeText(
                sourceCode
            );

            if (!mountedRef.current) {
                return;
            }

            setCopied(true);

            if (copyTimerRef.current) {
                clearTimeout(copyTimerRef.current);
            }

            copyTimerRef.current = setTimeout(() => {
                setCopied(false);
            }, 1800);

        } catch {
            if (mountedRef.current) {
                setActionError(
                    "Kodni nusxalab bo‘lmadi. " +
                    "Muharrirdan matnni belgilab Ctrl+C bosing."
                );
            }
        }
    };

    // =====================================================
    // FULLSCREEN
    // =====================================================

    const handleFullscreen = async () => {
        setActionError("");

        try {
            if (
                document.fullscreenElement ===
                containerRef.current
            ) {
                await document.exitFullscreen();
                return;
            }

            if (!containerRef.current?.requestFullscreen) {
                throw new Error("Fullscreen unavailable");
            }

            await containerRef.current.requestFullscreen();

        } catch {
            if (mountedRef.current) {
                setActionError(
                    "To‘liq ekran rejimini ochib bo‘lmadi."
                );
            }
        }
    };

    // =====================================================
    // CURSOR TRACKING
    // =====================================================

    const handleCursorChange = (position) => {
        if (
            !Number.isSafeInteger(position?.lineNumber) ||
            position.lineNumber < 1 ||
            !Number.isSafeInteger(position?.column) ||
            position.column < 1
        ) {
            return;
        }

        const nextCursor = {
            lineNumber: position.lineNumber,
            column: position.column,
        };

        setCursor((previous) =>
            previous.lineNumber === nextCursor.lineNumber &&
            previous.column === nextCursor.column
                ? previous
                : nextCursor
        );

        if (typeof onCursorChange === "function") {
            onCursorChange(nextCursor);
        }
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            ref={containerRef}
            aria-label="Mentor kod tekshirish muharriri"
            className={`
                ${PANEL_CLASS}
                ${fullscreen
                    ? "h-screen w-screen !rounded-none !border-0"
                    : ""}
            `}
        >

            {/* EDITOR TOOLBAR */}

            <div className={TOOLBAR_CLASS}>
                <div className="flex min-w-0 items-center gap-2">

                    <div
                        className="
                            flex h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-xl bg-violet-500/10
                            text-violet-600
                            dark:text-violet-400
                        "
                    >
                        <FileCode2 size={19} />
                    </div>

                    <div className="min-w-0">
                        <p
                            title={filename}
                            className="
                                truncate font-mono text-xs
                                font-semibold text-slate-800
                                dark:text-slate-200
                            "
                        >
                            {filename}
                        </p>

                        <p
                            className="
                                mt-0.5 text-[10px]
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            {attempt.attempt_number ?? "—"}-urinish
                        </p>
                    </div>
                </div>

                {/* EDITOR ACTIONS */}

                <div
                    role="group"
                    aria-label="Muharrir sozlamalari"
                    className="flex flex-wrap items-center gap-1.5"
                >
                    {/* FONT SIZE */}

                    <ToolbarButton
                        icon={Minus}
                        label="Shriftni kichraytirish"
                        disabled={
                            settings.fontSize <= MIN_FONT_SIZE
                        }
                        onClick={() => changeFontSize(-1)}
                    />

                    <span
                        className="
                            min-w-[30px] text-center
                            font-mono text-[11px]
                            text-slate-600 dark:text-slate-300
                        "
                    >
                        {settings.fontSize}px
                    </span>

                    <ToolbarButton
                        icon={Plus}
                        label="Shriftni kattalashtirish"
                        disabled={
                            settings.fontSize >= MAX_FONT_SIZE
                        }
                        onClick={() => changeFontSize(1)}
                    />

                    <span
                        aria-hidden="true"
                        className="
                            mx-1 h-5 w-px
                            bg-slate-200 dark:bg-white/10
                        "
                    />

                    {/* WORD WRAP */}

                    <ToolbarButton
                        icon={WrapText}
                        label="Uzun qatorlarni o‘rash"
                        active={settings.wordWrap}
                        onClick={() => toggleSetting("wordWrap")}
                    />

                    {/* MINIMAP */}

                    <ToolbarButton
                        icon={Map}
                        label="Minimap"
                        active={settings.minimap}
                        onClick={() => toggleSetting("minimap")}
                    />

                    {/* COPY */}

                    <ToolbarButton
                        icon={copied ? Check : Copy}
                        label={
                            copied
                                ? "Kod nusxalandi"
                                : "Kodni nusxalash"
                        }
                        active={copied}
                        disabled={!sourceCode}
                        onClick={handleCopy}
                    />

                    {/* FULLSCREEN */}

                    {fullscreenSupported && (
                        <ToolbarButton
                            icon={
                                fullscreen
                                    ? Minimize
                                    : Maximize
                            }
                            label={
                                fullscreen
                                    ? "To‘liq ekrandan chiqish"
                                    : "To‘liq ekranda ochish"
                            }
                            onClick={handleFullscreen}
                        />
                    )}
                </div>
            </div>

            {/* READ-ONLY NOTICE */}

            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-2
                    border-b border-slate-200
                    bg-violet-500/[0.035]
                    px-3 py-2
                    dark:border-white/[0.06]
                "
            >
                <span
                    className="
                        inline-flex items-center gap-1.5
                        text-[11px] font-medium
                        text-violet-700 dark:text-violet-300
                    "
                >
                    <LockKeyhole
                        size={13}
                        aria-hidden="true"
                    />

                    O‘zgarmas kod nusxasi
                </span>

                <span
                    className="
                        text-[10px] text-slate-500
                        dark:text-slate-400
                    "
                >
                    Faqat o‘qish rejimi
                </span>
            </div>

            {/* ACTION FEEDBACK */}

            {actionError && (
                <div
                    role="alert"
                    className="
                        flex items-start gap-2
                        border-b border-rose-500/15
                        bg-rose-500/[0.06]
                        px-3 py-2 text-xs
                        text-rose-700 dark:text-rose-400
                    "
                >
                    <AlertCircle
                        size={15}
                        className="shrink-0"
                    />

                    {actionError}
                </div>
            )}

            <span
                role="status"
                className="sr-only"
            >
                {copied ? "Kod nusxalandi." : ""}
            </span>

            {/* LANGUAGE FALLBACK */}

            {languageUnavailable && (
                <p
                    className="
                        border-b border-amber-500/10
                        bg-amber-500/[0.05]
                        px-3 py-2 text-[11px]
                        text-amber-700 dark:text-amber-400
                    "
                >
                    Dasturlash tili aniqlanmadi.
                    Kod oddiy matn rejimida ko‘rsatilmoqda.
                </p>
            )}

            {/* MONACO CODE EDITOR */}

            <div
                className={`
                    flex min-w-0 flex-col
                    overflow-hidden
                    ${fullscreen
                        ? "min-h-0 flex-1"
                        : "h-[460px] lg:h-[560px]"}
                `}
            >
                <AssignmentCodeEditor
                    value={sourceCode}
                    language={languageInfo?.id || "plaintext"}
                    isDarkMode={isDarkMode}
                    settings={settings}
                    readOnly={true}
                    onCursorChange={handleCursorChange}
                    className="!h-full !min-h-0"
                />
            </div>

            {/* STATUS BAR */}

            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                    border-t border-slate-200
                    bg-slate-50 px-3 py-2.5
                    text-[10px] font-medium
                    text-slate-500
                    dark:border-white/[0.07]
                    dark:bg-[#151d2b]
                    dark:text-slate-400
                "
            >
                <div className="flex flex-wrap items-center gap-3">
                    <span
                        className="
                            font-semibold text-violet-600
                            dark:text-violet-400
                        "
                    >
                        {languageLoading
                            ? "Til aniqlanmoqda..."
                            : languageInfo?.label || "Plain text"}
                    </span>

                    <span>{lineCount} qator</span>

                    <span>{characterCount} belgi</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono tabular-nums">
                        Ln {cursor.lineNumber},
                        Col {cursor.column}
                    </span>

                    <span className="inline-flex items-center gap-1">
                        <LockKeyhole size={12} />
                        Read only
                    </span>
                </div>
            </div>
        </section>
    );
}

// =========================================================
// MAIN REVIEW EDITOR
// =========================================================

function MentorReviewCodeEditor({
    attempt,
    assignment,
    onCursorChange,
}) {
    const {
        info,
        loading,
        unavailable,
    } = useReviewLanguage(assignment);

    if (
        !attempt ||
        typeof attempt.source_code !== "string"
    ) {
        return (
            <div
                role="alert"
                className={`
                    ${PANEL_CLASS}
                    items-center justify-center
                    gap-3 p-8 text-center
                `}
            >
                <AlertCircle
                    size={28}
                    className="text-rose-500"
                />

                <h3
                    className="
                        text-sm font-bold
                        text-slate-800 dark:text-slate-200
                    "
                >
                    Kod ma’lumotlari mavjud emas
                </h3>

                <p
                    className="
                        text-xs text-slate-500
                        dark:text-slate-400
                    "
                >
                    Yuborilgan kod nusxasini yuklab bo‘lmadi.
                </p>
            </div>
        );
    }

    return (
        <MentorReviewEditorContent
            key={String(attempt.id)}
            attempt={attempt}
            languageInfo={info}
            languageLoading={loading}
            languageUnavailable={unavailable}
            onCursorChange={onCursorChange}
        />
    );
}

export default memo(MentorReviewCodeEditor);

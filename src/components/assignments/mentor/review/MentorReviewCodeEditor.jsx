// src/components/assignments/mentor/review/MentorReviewCodeEditor.jsx

import React, {
    memo,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    Check,
    ChevronDown,
    ChevronUp,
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

import { ThemeContext } from "../../../../context/ThemeContext";

import AssignmentService
    from "../../../../services/assignments/assignmentsApi";

import AssignmentCodeEditor
    from "../../workspace/AssignmentCodeEditor";

import {
    getPreviewLanguageInfo,
} from "../../detail/AssignmentCodePreview";

// =========================================================
// FSOCIETY — ADAPTIVE MENTOR CODE EDITOR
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

const MIN_EDITOR_HEIGHT = 112;
const MAX_EDITOR_HEIGHT = 520;
const EXPANDED_EDITOR_HEIGHT = 680;

// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    relative flex w-full min-w-0 flex-col
    overflow-hidden rounded-xl border shadow-sm
    border-slate-200 bg-white
    dark:border-white/[0.09]
    dark:bg-[#0b111b]
`;

const TOOLBAR_CLASS = `
    flex min-w-0 flex-wrap items-center
    justify-between gap-2
    border-b border-slate-200
    bg-slate-50 px-2.5 py-2
    dark:border-white/[0.07]
    dark:bg-[#151d2b]
    sm:px-3
`;

const BUTTON_CLASS = `
    inline-flex h-9 min-w-9 shrink-0
    items-center justify-center gap-1.5
    rounded-md border px-2
    border-transparent
    text-xs font-medium text-slate-600
    hover:border-slate-200
    hover:bg-white hover:text-violet-700
    dark:text-slate-400
    dark:hover:border-white/10
    dark:hover:bg-white/[0.05]
    dark:hover:text-violet-300
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500
    disabled:cursor-not-allowed
    disabled:opacity-40
    transition-colors
    motion-reduce:transition-none
`;

const ACTIVE_BUTTON_CLASS = `
    !border-violet-400/30
    !bg-violet-500/10
    !text-violet-700
    dark:!text-violet-300
`;

const SEPARATOR_CLASS = `
    mx-0.5 h-5 w-px shrink-0
    bg-slate-200 dark:bg-white/10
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
// ADAPTIVE EDITOR HEIGHT
// =========================================================

const getAdaptiveEditorHeight = ({
    source,
    fontSize,
    wordWrap,
    expanded,
    containerWidth,
}) => {
    const lineHeight = Math.ceil(fontSize * 1.65);

    const maxHeight = expanded
        ? EXPANDED_EDITOR_HEIGHT
        : MAX_EDITOR_HEIGHT;

    if (expanded) {
        return EXPANDED_EDITOR_HEIGHT;
    }

    const lines = source.split(/\r\n|\r|\n/);

    let visibleLines = lines.length;

    // Estimate wrapped visual lines using the available
    // editor width. Monaco remains responsible for scrolling.

    if (wordWrap && containerWidth > 0) {
        const availableWidth = Math.max(
            80,
            containerWidth - 90
        );

        const charactersPerLine = Math.max(
            10,
            Math.floor(availableWidth / (fontSize * 0.65))
        );

        visibleLines = 0;

        for (const line of lines) {
            const estimatedLength = line
                .replace(/\t/g, "    ")
                .length;

            visibleLines += Math.max(
                1,
                Math.ceil(
                    estimatedLength / charactersPerLine
                )
            );

            if (visibleLines * lineHeight >= maxHeight) {
                break;
            }
        }
    }

    const estimatedHeight =
        Math.max(1, visibleLines) * lineHeight + 40;

    return Math.min(
        maxHeight,
        Math.max(
            MIN_EDITOR_HEIGHT,
            estimatedHeight
        )
    );
};

// =========================================================
// RESPONSIVE CONTAINER WIDTH
// =========================================================

function useEditorContainerWidth(containerRef) {
    const [width, setWidth] = useState(0);

    useEffect(() => {
        const element = containerRef.current;

        if (!element) {
            return undefined;
        }

        const updateWidth = () => {
            const nextWidth = Math.floor(
                element.getBoundingClientRect().width
            );

            if (nextWidth > 0) {
                setWidth((previous) =>
                    previous === nextWidth
                        ? previous
                        : nextWidth
                );
            }
        };

        updateWidth();

        if (typeof ResizeObserver === "undefined") {
            window.addEventListener(
                "resize",
                updateWidth
            );

            return () => {
                window.removeEventListener(
                    "resize",
                    updateWidth
                );
            };
        }

        const observer = new ResizeObserver(
            updateWidth
        );

        observer.observe(element);

        return () => {
            observer.disconnect();
        };
    }, [containerRef]);

    return width;
}

// =========================================================
// ASSIGNMENT LANGUAGE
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
                const data =
                    await AssignmentService.getAssignment(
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

                const language =
                    getAssignmentLanguage(data.language);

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
// FILE IDENTITY
// =========================================================

const EditorFileIdentity = memo(function EditorFileIdentity({
    filename,
    attemptNumber,
}) {
    return (
        <div
            className="
                flex min-w-0 flex-1
                items-center gap-2
            "
        >
            <div
                className="
                    flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-lg
                    bg-violet-500/10
                    text-violet-600
                    dark:text-violet-400
                "
            >
                <FileCode2
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </div>

            <div className="min-w-0">
                <p
                    title={filename}
                    className="
                        truncate font-mono text-xs
                        font-semibold
                        text-slate-800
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
                    {attemptNumber ?? "—"}-urinish
                </p>
            </div>
        </div>
    );
});

// =========================================================
// EDITOR TOOLBAR
// =========================================================

const EditorToolbar = memo(function EditorToolbar({
    filename,
    attemptNumber,
    settings,
    copied,
    expanded,
    fullscreen,
    fullscreenSupported,
    hasSource,
    onChangeFontSize,
    onToggleSetting,
    onCopy,
    onToggleExpanded,
    onToggleFullscreen,
}) {
    return (
        <div className={TOOLBAR_CLASS}>
            <EditorFileIdentity
                filename={filename}
                attemptNumber={attemptNumber}
            />

            <div
                role="group"
                aria-label="Muharrir sozlamalari"
                className="
                    flex w-full min-w-0 flex-wrap
                    items-center gap-0.5
                    border-t border-slate-200/70 pt-1.5
                    dark:border-white/[0.06]
                    sm:w-auto sm:border-0 sm:pt-0
                "
            >
                {/* FONT SIZE */}

                <div
                    className="
                        flex items-center rounded-lg
                        border border-slate-200/90
                        bg-white
                        dark:border-white/[0.07]
                        dark:bg-black/10
                    "
                >
                    <ToolbarButton
                        icon={Minus}
                        label="Shriftni kichraytirish"
                        disabled={
                            settings.fontSize <= MIN_FONT_SIZE
                        }
                        onClick={() => onChangeFontSize(-1)}
                    />

                    <span
                        className="
                            min-w-[32px] text-center
                            font-mono text-[11px]
                            font-medium tabular-nums
                            text-slate-600
                            dark:text-slate-300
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
                        onClick={() => onChangeFontSize(1)}
                    />
                </div>

                <span
                    aria-hidden="true"
                    className={SEPARATOR_CLASS}
                />

                {/* EDITOR SETTINGS */}

                <ToolbarButton
                    icon={WrapText}
                    label="Uzun qatorlarni o‘rash"
                    active={settings.wordWrap}
                    onClick={() => onToggleSetting("wordWrap")}
                />

                <ToolbarButton
                    icon={Map}
                    label="Minimap"
                    active={settings.minimap}
                    onClick={() => onToggleSetting("minimap")}
                />

                <span
                    aria-hidden="true"
                    className={SEPARATOR_CLASS}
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
                    disabled={!hasSource}
                    onClick={onCopy}
                />

                {/* ADAPTIVE HEIGHT CONTROL */}

                {!fullscreen && (
                    <ToolbarButton
                        icon={
                            expanded
                                ? ChevronUp
                                : ChevronDown
                        }
                        label={
                            expanded
                                ? "Avtomatik balandlikka qaytish"
                                : "Muharrirni kengaytirish"
                        }
                        active={expanded}
                        onClick={onToggleExpanded}
                    />
                )}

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
                        active={fullscreen}
                        onClick={onToggleFullscreen}
                    />
                )}
            </div>
        </div>
    );
});

// =========================================================
// EDITOR STATUS BAR
// =========================================================

const EditorStatusBar = memo(function EditorStatusBar({
    languageInfo,
    languageLoading,
    lineCount,
    characterCount,
    cursor,
}) {
    return (
        <div
            className="
                flex min-w-0 shrink-0 flex-wrap
                items-center justify-between
                gap-x-3 gap-y-1.5
                border-t border-slate-200
                bg-slate-50 px-3 py-2
                text-[11px] font-medium
                text-slate-500
                dark:border-white/[0.07]
                dark:bg-[#151d2b]
                dark:text-slate-400
            "
        >
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center gap-x-2.5 gap-y-1
                "
            >
                <span
                    className="
                        font-semibold
                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    {languageLoading
                        ? "Til aniqlanmoqda..."
                        : languageInfo?.label || "Plain text"}
                </span>

                <span className="tabular-nums">
                    {lineCount} qator
                </span>

                <span className="tabular-nums">
                    {characterCount} belgi
                </span>
            </div>

            <div
                className="
                    flex flex-wrap items-center
                    gap-x-3 gap-y-1
                "
            >
                <span className="font-mono tabular-nums">
                    Ln {cursor.lineNumber}, Col {cursor.column}
                </span>

                <span
                    title="O‘zgarmas kod nusxasi. Faqat o‘qish rejimi."
                    className="
                        inline-flex items-center gap-1
                        text-emerald-700
                        dark:text-emerald-400
                    "
                >
                    <LockKeyhole
                        size={12}
                        aria-hidden="true"
                    />

                    Read only
                </span>
            </div>
        </div>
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

    const [expanded, setExpanded] = useState(false);
    const [fullscreen, setFullscreen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [actionError, setActionError] = useState("");

    // =====================================================
    // SOURCE CODE METADATA
    // =====================================================

    const sourceCode =
        typeof attempt?.source_code === "string"
            ? attempt.source_code
            : "";

    const lineCount = useMemo(
        () =>
            getValidCount(
                attempt?.line_count,
                getSourceLineCount(sourceCode)
            ),
        [attempt?.line_count, sourceCode]
    );

    const characterCount = useMemo(
        () =>
            getValidCount(
                attempt?.character_count,
                getCharacterCount(sourceCode)
            ),
        [attempt?.character_count, sourceCode]
    );

    const filename =
        languageInfo?.filename || "solution.txt";

    const fullscreenSupported =
        typeof document !== "undefined" &&
        document.fullscreenEnabled === true;

    // =====================================================
    // ADAPTIVE SIZE
    // =====================================================

    const containerWidth = useEditorContainerWidth(
        containerRef
    );

    const editorHeight = useMemo(
        () =>
            getAdaptiveEditorHeight({
                source: sourceCode,
                fontSize: settings.fontSize,
                wordWrap: settings.wordWrap,
                expanded,
                containerWidth,
            }),
        [
            sourceCode,
            settings.fontSize,
            settings.wordWrap,
            expanded,
            containerWidth,
        ]
    );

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
        if (!["wordWrap", "minimap"].includes(name)) {
            return;
        }

        setSettings((previous) => ({
            ...previous,
            [name]: !previous[name],
        }));
    };

    const toggleExpanded = () => {
        setExpanded((previous) => !previous);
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
            <EditorToolbar
                filename={filename}
                attemptNumber={attempt.attempt_number}
                settings={settings}
                copied={copied}
                expanded={expanded}
                fullscreen={fullscreen}
                fullscreenSupported={fullscreenSupported}
                hasSource={Boolean(sourceCode)}
                onChangeFontSize={changeFontSize}
                onToggleSetting={toggleSetting}
                onCopy={handleCopy}
                onToggleExpanded={toggleExpanded}
                onToggleFullscreen={handleFullscreen}
            />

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
                        aria-hidden="true"
                    />

                    <span className="min-w-0 break-words">
                        {actionError}
                    </span>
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
                <div
                    className="
                        flex items-start gap-2
                        border-b border-amber-500/10
                        bg-amber-500/[0.05]
                        px-3 py-2 text-[11px]
                        text-amber-700 dark:text-amber-400
                    "
                >
                    <AlertCircle
                        size={14}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />

                    <p>
                        Dasturlash tili aniqlanmadi.
                        Kod oddiy matn rejimida ko‘rsatilmoqda.
                    </p>
                </div>
            )}

            {/* MONACO EDITOR */}

            <div
                className={`
                    flex min-w-0 flex-col overflow-hidden
                    ${fullscreen
                        ? "min-h-0 flex-1"
                        : "min-h-0"}
                `}
                style={
                    fullscreen
                        ? undefined
                        : {
                            height: editorHeight,
                            maxHeight: expanded
                                ? "75vh"
                                : "62vh",
                        }
                }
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

            {/* COMPACT STATUS BAR */}

            <EditorStatusBar
                languageInfo={languageInfo}
                languageLoading={languageLoading}
                lineCount={lineCount}
                characterCount={characterCount}
                cursor={cursor}
            />
        </section>
    );
}

// =========================================================
// MAIN REVIEW CODE EDITOR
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
                    gap-2 px-4 py-6 text-center
                `}
            >
                <div
                    className="
                        flex h-10 w-10 items-center
                        justify-center rounded-xl
                        bg-rose-500/10 text-rose-500
                    "
                >
                    <AlertCircle size={21} />
                </div>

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
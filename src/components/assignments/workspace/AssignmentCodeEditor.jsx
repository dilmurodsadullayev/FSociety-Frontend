import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import Editor, {
    loader,
} from "@monaco-editor/react";

import {
    AlertCircle,
    Code2,
    Loader2,
} from "lucide-react";

import {
    normalizePreviewLanguage,
} from "../detail/AssignmentCodePreview";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT CODE EDITOR
// =========================================================
//
// Features:
//
// - Monaco Editor
// - Syntax highlighting
// - Local Monaco assets
// - Controlled source code
// - Custom dark and light themes
// - Line numbers
// - Code folding
// - Minimap
// - Word wrapping
// - Automatic indentation
// - Bracket matching
// - Configurable font size
// - Configurable tab size
// - Cursor position tracking
// - Ctrl + S / Cmd + S
// - Read-only mode
// - Fallback text editor
//
// No API requests.
// No Redux mutations.
// No source code execution.
//
// =========================================================


// =========================================================
// LOCAL MONACO CONFIGURATION
// =========================================================
//
// Monaco files are served from:
//
// public/vendor/monaco/vs/
//
// Never use an external CDN for this editor.
//
// =========================================================

loader.config({
    paths: {
        vs: "/vendor/monaco/vs",
    },
});


// =========================================================
// EDITOR THEME IDENTIFIERS
// =========================================================

const DARK_THEME = "fsociety-code-lab-dark";

const LIGHT_THEME = "fsociety-code-lab-light";

const LOAD_TIMEOUT = 20000;


// =========================================================
// DEFAULT EDITOR SETTINGS
// =========================================================

export const DEFAULT_ASSIGNMENT_EDITOR_SETTINGS =
    Object.freeze({
        fontSize: 14,

        tabSize: 4,

        minimap: true,

        wordWrap: false,

        lineNumbers: true,
    });


// =========================================================
// EDITOR SETTINGS LIMITS
// =========================================================

export const ASSIGNMENT_EDITOR_LIMITS =
    Object.freeze({
        MIN_FONT_SIZE: 11,

        MAX_FONT_SIZE: 20,

        TAB_SIZES: Object.freeze([
            2,
            4,
            8,
        ]),
    });


// =========================================================
// NORMALIZE EDITOR SETTINGS
// =========================================================

export function normalizeAssignmentEditorSettings(
    settings
) {
    const defaults =
        DEFAULT_ASSIGNMENT_EDITOR_SETTINGS;

    const limits =
        ASSIGNMENT_EDITOR_LIMITS;

    const fontSize =
        Number.isFinite(settings?.fontSize)
            ? Math.min(
                limits.MAX_FONT_SIZE,

                Math.max(
                    limits.MIN_FONT_SIZE,

                    Math.round(settings.fontSize)
                )
            )
            : defaults.fontSize;

    return {
        fontSize,

        tabSize:
            limits.TAB_SIZES.includes(
                settings?.tabSize
            )
                ? settings.tabSize
                : defaults.tabSize,

        minimap:
            typeof settings?.minimap === "boolean"
                ? settings.minimap
                : defaults.minimap,

        wordWrap:
            typeof settings?.wordWrap === "boolean"
                ? settings.wordWrap
                : defaults.wordWrap,

        lineNumbers:
            typeof settings?.lineNumbers === "boolean"
                ? settings.lineNumbers
                : defaults.lineNumbers,
    };
}


// =========================================================
// MONACO LANGUAGE
// =========================================================
//
// Reuse the language normalization from CodePreview.
//
// Terminal output is not an editable programming
// language, so use plaintext for that case.
//
// =========================================================

export const getAssignmentEditorLanguage = (
    language
) => {
    const normalized =
        normalizePreviewLanguage(language);

    return normalized === "output"
        ? "plaintext"
        : normalized;
};


// =========================================================
// MONACO CUSTOM THEMES
// =========================================================

const FSOCIETY_DARK_THEME = {
    base: "vs-dark",

    inherit: true,

    rules: [
        {
            token: "comment",
            foreground: "718096",
            fontStyle: "italic",
        },

        {
            token: "keyword",
            foreground: "C084FC",
        },

        {
            token: "string",
            foreground: "86EFAC",
        },

        {
            token: "number",
            foreground: "FBBF24",
        },

        {
            token: "type",
            foreground: "67E8F9",
        },

        {
            token: "identifier",
            foreground: "C9D9ED",
        },

        {
            token: "delimiter",
            foreground: "94A3B8",
        },

        {
            token: "operator",
            foreground: "67E8F9",
        },

        {
            token: "constant",
            foreground: "FBBF24",
        },
    ],

    colors: {
        "editor.background": "#0B111B",

        "editor.foreground": "#C9D9ED",

        "editorLineNumber.foreground": "#526176",

        "editorLineNumber.activeForeground": "#22D3EE",

        "editorCursor.foreground": "#22D3EE",

        "editor.lineHighlightBackground": "#141E2B",

        "editor.lineHighlightBorder": "#00000000",

        "editor.selectionBackground": "#164E6370",

        "editor.inactiveSelectionBackground": "#33415560",

        "editor.selectionHighlightBackground": "#0891B225",

        "editorIndentGuide.background1": "#243244",

        "editorIndentGuide.activeBackground1": "#0891B2",

        "editorBracketMatch.background": "#164E6340",

        "editorBracketMatch.border": "#22D3EE80",

        "editorGutter.background": "#0B111B",

        "editorWidget.background": "#151E2C",

        "editorWidget.border": "#344256",

        "editorSuggestWidget.background": "#111925",

        "editorSuggestWidget.border": "#344256",

        "editorSuggestWidget.foreground": "#CBD5E1",

        "editorSuggestWidget.selectedBackground": "#1E3A4B",

        "editorHoverWidget.background": "#151E2C",

        "editorHoverWidget.border": "#344256",

        "editorWhitespace.foreground": "#344256",

        "editorOverviewRuler.border": "#00000000",

        "minimap.background": "#0D1520",

        "scrollbar.shadow": "#00000000",

        "scrollbarSlider.background": "#64748B30",

        "scrollbarSlider.hoverBackground": "#64748B55",

        "scrollbarSlider.activeBackground": "#0891B270",
    },
};

const FSOCIETY_LIGHT_THEME = {
    base: "vs",

    inherit: true,

    rules: [
        {
            token: "comment",
            foreground: "64748B",
            fontStyle: "italic",
        },

        {
            token: "keyword",
            foreground: "7E22CE",
        },

        {
            token: "string",
            foreground: "15803D",
        },

        {
            token: "number",
            foreground: "B45309",
        },

        {
            token: "type",
            foreground: "0369A1",
        },

        {
            token: "identifier",
            foreground: "1E293B",
        },

        {
            token: "operator",
            foreground: "0E7490",
        },
    ],

    colors: {
        "editor.background": "#F8FAFC",

        "editor.foreground": "#1E293B",

        "editorLineNumber.foreground": "#94A3B8",

        "editorLineNumber.activeForeground": "#0891B2",

        "editorCursor.foreground": "#0891B2",

        "editor.lineHighlightBackground": "#EAF1F7",

        "editor.lineHighlightBorder": "#00000000",

        "editor.selectionBackground": "#BAE6FD",

        "editor.inactiveSelectionBackground": "#CBD5E166",

        "editorIndentGuide.background1": "#DCE4ED",

        "editorIndentGuide.activeBackground1": "#0891B2",

        "editorBracketMatch.background": "#CFFAFE",

        "editorBracketMatch.border": "#06B6D4",

        "editorGutter.background": "#F8FAFC",

        "editorWidget.background": "#FFFFFF",

        "editorWidget.border": "#CBD5E1",

        "editorSuggestWidget.background": "#FFFFFF",

        "editorSuggestWidget.border": "#CBD5E1",

        "editorSuggestWidget.selectedBackground": "#E0F2FE",

        "editorHoverWidget.background": "#FFFFFF",

        "editorHoverWidget.border": "#CBD5E1",

        "editorOverviewRuler.border": "#00000000",

        "minimap.background": "#F1F5F9",

        "scrollbar.shadow": "#00000000",

        "scrollbarSlider.background": "#94A3B840",

        "scrollbarSlider.hoverBackground": "#94A3B870",

        "scrollbarSlider.activeBackground": "#0891B250",
    },
};


// =========================================================
// DEFINE FSOCIETY THEMES
// =========================================================

function defineAssignmentEditorThemes(monaco) {
    monaco.editor.defineTheme(
        DARK_THEME,

        FSOCIETY_DARK_THEME
    );

    monaco.editor.defineTheme(
        LIGHT_THEME,

        FSOCIETY_LIGHT_THEME
    );
}


// =========================================================
// EDITOR LOADING
// =========================================================

const EditorLoading = memo(function EditorLoading() {
    return (
        <div
            role="status"

            aria-busy="true"

            className="
                relative flex h-full min-h-[280px]

                flex-col items-center justify-center

                overflow-hidden

                bg-[#f8fafc]

                p-5 text-center

                dark:bg-[#0b111b]
            "
        >

            {/* Background glow */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    h-48 w-48 rounded-full

                    bg-cyan-500/[0.06]

                    blur-3xl
                "
            />


            {/* Loader icon */}

            <div
                className="
                    relative mb-3

                    flex h-14 w-14

                    items-center justify-center

                    rounded-xl border

                    border-cyan-200

                    bg-cyan-50

                    text-cyan-600

                    dark:border-cyan-500/15

                    dark:bg-cyan-500/[0.07]

                    dark:text-cyan-400
                "
            >
                <Code2
                    size={27}

                    strokeWidth={1.7}

                    aria-hidden="true"
                />
            </div>


            {/* Loading message */}

            <span
                className="
                    relative inline-flex

                    items-center gap-2

                    font-mono text-xs

                    font-medium

                    text-cyan-700

                    dark:text-cyan-400
                "
            >
                <Loader2
                    size={15}

                    aria-hidden="true"

                    className="motion-safe:animate-spin"
                />

                INITIALIZING EDITOR

            </span>

            <p
                className="
                    relative mt-2

                    text-xs

                    text-slate-500

                    dark:text-slate-400
                "
            >
                Code Lab muharriri yuklanmoqda...
            </p>

        </div>
    );
});


// =========================================================
// LOCAL MONACO LOADING HOOK
// =========================================================
//
// This hook checks whether Monaco can be initialized.
//
// A failed or excessively slow initialization switches
// the UI to the fallback editor.
//
// The student's source remains controlled by the
// parent component and is never discarded.
//
// =========================================================

function useMonacoAvailability() {
    const [status, setStatus] =
        useState("loading");

    useEffect(() => {
        let active = true;

        let settled = false;

        let timeout;

        const finish = (nextStatus) => {
            if (!active || settled) {
                return;
            }

            settled = true;

            window.clearTimeout(timeout);

            setStatus(nextStatus);
        };

        timeout = window.setTimeout(
            () => finish("fallback"),

            LOAD_TIMEOUT
        );

        Promise.resolve()
            .then(() => loader.init())
            .then(
                () => finish("ready"),

                () => finish("fallback")
            );

        return () => {
            active = false;

            window.clearTimeout(timeout);
        };

    }, []);

    return status;
}


// =========================================================
// FALLBACK CURSOR POSITION
// =========================================================

function getFallbackCursorPosition(element) {
    const position =
        element.selectionStart || 0;

    const beforeCursor =
        element.value.slice(
            0,
            position
        );

    const lines =
        beforeCursor.split(/\r\n|\n|\r/);

    return {
        lineNumber: lines.length,

        column:
            lines[lines.length - 1].length + 1,
    };
}


// =========================================================
// FALLBACK TEXT EDITOR
// =========================================================
//
// Used only when Monaco cannot load.
//
// The fallback editor supports:
// - Controlled source
// - Read-only mode
// - Configurable font and tab size
// - Word wrapping
// - Cursor position
// - Save shortcut
//
// It does not provide syntax highlighting,
// minimap or code folding.
//
// =========================================================

function FallbackEditor({
    value,

    settings,

    readOnly,

    onChange,

    onCursorChange,

    onSave,
}) {
    const textareaRef = useRef(null);


    // =====================================================
    // CURSOR TRACKING
    // =====================================================

    const updateCursor = (element) => {
        if (
            typeof onCursorChange !== "function"
        ) {
            return;
        }

        onCursorChange(
            getFallbackCursorPosition(
                element
            )
        );
    };


    // =====================================================
    // FALLBACK KEYBOARD SHORTCUTS
    // =====================================================

    const handleKeyDown = (event) => {

        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "s"
        ) {
            event.preventDefault();

            if (
                !readOnly &&
                typeof onSave === "function"
            ) {
                onSave();
            }

            return;
        }

        if (
            readOnly ||
            typeof onChange !== "function" ||
            event.key !== "Tab" ||
            event.shiftKey ||
            event.ctrlKey ||
            event.metaKey
        ) {
            return;
        }

        event.preventDefault();

        const element =
            textareaRef.current;

        if (!element) {
            return;
        }

        const start =
            element.selectionStart;

        const end =
            element.selectionEnd;

        const indentation =
            " ".repeat(settings.tabSize);

        const nextValue =
            value.slice(0, start) +

            indentation +

            value.slice(end);

        onChange(nextValue);

        window.requestAnimationFrame(() => {
            const current =
                textareaRef.current;

            if (!current) {
                return;
            }

            const nextPosition =
                start + indentation.length;

            current.setSelectionRange(
                nextPosition,

                nextPosition
            );

            updateCursor(current);
        });
    };


    return (
        <div
            className="
                flex h-full min-h-[280px]

                flex-col overflow-hidden

                bg-[#f8fafc]

                dark:bg-[#0b111b]
            "
        >

            {/* Fallback information */}

            <div
                role="status"

                className="
                    flex shrink-0 items-start gap-2

                    border-b border-amber-200

                    bg-amber-50

                    px-3 py-2

                    text-[11px]

                    text-amber-700

                    dark:border-amber-500/15

                    dark:bg-amber-500/[0.06]

                    dark:text-amber-300
                "
            >
                <AlertCircle
                    size={15}

                    aria-hidden="true"

                    className="mt-0.5 shrink-0"
                />

                Monaco yuklanmadi. Hozircha oddiy
                muharrirda ishlashingiz mumkin.

            </div>


            {/* Fallback source area */}

            <textarea
                ref={textareaRef}

                value={value}

                readOnly={readOnly}

                aria-label="Topshiriq kodi"

                spellCheck={false}

                autoComplete="off"

                autoCorrect="off"

                autoCapitalize="off"

                wrap={
                    settings.wordWrap
                        ? "soft"
                        : "off"
                }

                onChange={(event) => {
                    if (
                        !readOnly &&
                        typeof onChange === "function"
                    ) {
                        onChange(
                            event.target.value
                        );
                    }

                    updateCursor(
                        event.target
                    );
                }}

                onSelect={(event) =>
                    updateCursor(
                        event.currentTarget
                    )
                }

                onKeyDown={handleKeyDown}

                className="
                    block min-h-0 w-full

                    flex-1 resize-none

                    overflow-auto

                    border-0 bg-transparent

                    px-4 py-4

                    font-mono

                    text-slate-800

                    caret-cyan-500

                    outline-none

                    dark:text-[#c9d9ed]

                    focus-visible:ring-2

                    focus-visible:ring-inset

                    focus-visible:ring-cyan-500/30
                "

                style={{
                    fontSize:
                        `${settings.fontSize}px`,

                    lineHeight: 1.7,

                    tabSize: settings.tabSize,
                }}
            />

        </div>
    );
}


// =========================================================
// MONACO EDITOR INSTANCE
// =========================================================

function MonacoCodeEditor({
    value,

    language,

    isDarkMode,

    settings,

    readOnly,

    onChange,

    onCursorChange,

    onSave,
}) {

    // =====================================================
    // EDITOR REFERENCES
    // =====================================================

    const editorRef = useRef(null);

    const subscriptionsRef = useRef([]);

    const callbacksRef = useRef({
        onCursorChange,
        onSave,
        readOnly,
    });


    // =====================================================
    // KEEP CALLBACK REFERENCES UPDATED
    // =====================================================
    //
    // Monaco event listeners must use current callbacks
    // without being recreated on each keystroke.
    //
    // =====================================================

    useEffect(() => {
        callbacksRef.current = {
            onCursorChange,

            onSave,

            readOnly,
        };

    }, [
        onCursorChange,

        onSave,

        readOnly,
    ]);


    // =====================================================
    // CLEAN UP EDITOR EVENT LISTENERS
    // =====================================================

    const disposeSubscriptions =
        useCallback(() => {
            subscriptionsRef.current.forEach(
                (subscription) => {
                    subscription.dispose();
                }
            );

            subscriptionsRef.current = [];

        }, []);

    useEffect(() => {
        return () => {
            disposeSubscriptions();

            editorRef.current = null;
        };

    }, [disposeSubscriptions]);


    // =====================================================
    // BEFORE EDITOR MOUNT
    // =====================================================

    const handleBeforeMount =
        useCallback((monaco) => {
            defineAssignmentEditorThemes(
                monaco
            );
        }, []);


    // =====================================================
    // EDITOR MOUNT
    // =====================================================

    const handleMount = useCallback(
        (editor, monaco) => {
            disposeSubscriptions();

            editorRef.current = editor;

            const emitCursor = (position) => {
                if (
                    !position ||
                    typeof callbacksRef.current
                        .onCursorChange !== "function"
                ) {
                    return;
                }

                callbacksRef.current.onCursorChange({
                    lineNumber:
                        position.lineNumber,

                    column:
                        position.column,
                });
            };


            // Initial cursor position.

            emitCursor(
                editor.getPosition()
            );


            // Cursor change listener.

            const cursorSubscription =
                editor.onDidChangeCursorPosition(
                    (event) => {
                        emitCursor(
                            event.position
                        );
                    }
                );


            // Ctrl + S / Cmd + S.

            const keyboardSubscription =
                editor.onKeyDown((event) => {
                    const saveShortcut =
                        event.keyCode ===
                            monaco.KeyCode.KeyS &&

                        (
                            event.ctrlKey ||
                            event.metaKey
                        ) &&

                        !event.altKey &&

                        !event.shiftKey;

                    if (!saveShortcut) {
                        return;
                    }

                    event.preventDefault();

                    event.stopPropagation();

                    const callbacks =
                        callbacksRef.current;

                    if (
                        !callbacks.readOnly &&
                        typeof callbacks.onSave
                            === "function"
                    ) {
                        callbacks.onSave();
                    }
                });


            // Store disposable listeners.

            subscriptionsRef.current = [
                cursorSubscription,

                keyboardSubscription,
            ];
        },

        [disposeSubscriptions]
    );


    // =====================================================
    // EDITOR CHANGE
    // =====================================================

    const handleChange = useCallback(
        (nextValue) => {
            if (
                readOnly ||

                typeof nextValue !== "string" ||

                typeof onChange !== "function"
            ) {
                return;
            }

            if (nextValue !== value) {
                onChange(nextValue);
            }
        },

        [
            onChange,

            readOnly,

            value,
        ]
    );


    // =====================================================
    // MONACO EDITOR OPTIONS
    // =====================================================

    const options = useMemo(
        () => ({
            automaticLayout: true,

            readOnly,

            domReadOnly: readOnly,

            ariaLabel:
                "Topshiriq uchun kod muharriri",

            accessibilitySupport: "auto",

            fontSize: settings.fontSize,

            lineHeight:
                Math.round(settings.fontSize * 1.7),

            fontFamily:
                "'JetBrains Mono', 'Fira Code', Consolas, monospace",

            fontLigatures: false,

            fontWeight: "400",

            tabSize: settings.tabSize,

            insertSpaces: true,

            detectIndentation: false,

            lineNumbers:
                settings.lineNumbers
                    ? "on"
                    : "off",

            lineNumbersMinChars: 3,

            wordWrap:
                settings.wordWrap
                    ? "on"
                    : "off",

            wrappingIndent: "same",

            minimap: {
                enabled: settings.minimap,

                renderCharacters: false,

                maxColumn: 80,

                showSlider: "mouseover",
            },

            padding: {
                top: 14,

                bottom: 14,
            },

            folding: true,

            foldingHighlight: true,

            showFoldingControls: "mouseover",

            glyphMargin: false,

            lineDecorationsWidth: 10,

            renderLineHighlight: "line",

            renderWhitespace: "selection",

            renderControlCharacters: true,

            cursorStyle: "line",

            cursorWidth: 2,

            cursorBlinking: "blink",

            cursorSmoothCaretAnimation: "off",

            smoothScrolling: false,

            scrollBeyondLastLine: false,

            scrollBeyondLastColumn: 4,

            overviewRulerBorder: false,

            matchBrackets: "always",

            bracketPairColorization: {
                enabled: true,
            },

            guides: {
                indentation: true,

                highlightActiveIndentation: true,

                bracketPairs: true,
            },

            autoIndent: "full",

            autoClosingBrackets: "languageDefined",

            autoClosingQuotes: "languageDefined",

            autoSurround: "languageDefined",

            quickSuggestions: {
                other: true,

                comments: false,

                strings: false,
            },

            suggestOnTriggerCharacters: true,

            wordBasedSuggestions: "currentDocument",

            acceptSuggestionOnEnter: "smart",

            formatOnPaste: false,

            formatOnType: false,

            contextmenu: true,

            links: false,

            dragAndDrop: false,

            mouseWheelZoom: false,

            stickyScroll: {
                enabled: false,
            },

            scrollbar: {
                verticalScrollbarSize: 9,

                horizontalScrollbarSize: 9,

                alwaysConsumeMouseWheel: false,
            },
        }),

        [
            readOnly,

            settings.fontSize,

            settings.tabSize,

            settings.lineNumbers,

            settings.wordWrap,

            settings.minimap,
        ]
    );


    // =====================================================
    // UPDATE MODEL INDENTATION OPTIONS
    // =====================================================

    useEffect(() => {
        const model =
            editorRef.current?.getModel();

        model?.updateOptions({
            tabSize: settings.tabSize,

            insertSpaces: true,
        });

    }, [settings.tabSize]);


    // =====================================================
    // MONACO RENDER
    // =====================================================

    return (
        <Editor
            width="100%"

            height="100%"

            value={value}

            language={language}

            theme={
                isDarkMode
                    ? DARK_THEME
                    : LIGHT_THEME
            }

            options={options}

            beforeMount={handleBeforeMount}

            onMount={handleMount}

            onChange={handleChange}

            loading={<EditorLoading />}

            keepCurrentModel={false}

            saveViewState={false}
        />
    );
}


// =========================================================
// MAIN ASSIGNMENT CODE EDITOR
// =========================================================
//
// Props:
//
// value:
//     Controlled source code.
//
// language:
//     Programming language name, slug or object.
//
// isDarkMode:
//     Current FSociety theme.
//
// settings:
//     Editor configuration object.
//
// readOnly:
//     Disable source editing.
//
// onChange:
//     Source code change callback.
//
// onCursorChange:
//     Receives { lineNumber, column }.
//
// onSave:
//     Ctrl + S / Cmd + S callback.
//
// =========================================================

function AssignmentCodeEditor({
    value = "",

    language = "",

    isDarkMode = false,

    settings,

    readOnly = false,

    onChange,

    onCursorChange,

    onSave,

    className = "",
}) {

    // =====================================================
    // NORMALIZE PROPS
    // =====================================================

    const source =
        typeof value === "string"
            ? value
            : "";

    const editorLanguage =
        getAssignmentEditorLanguage(
            language
        );

    const editorSettings =
        normalizeAssignmentEditorSettings(
            settings
        );

    const effectiveReadOnly =
        readOnly ||
        typeof onChange !== "function";


    // =====================================================
    // CHECK MONACO AVAILABILITY
    // =====================================================

    const editorStatus =
        useMonacoAvailability();


    // =====================================================
    // COMPONENT RENDER
    // =====================================================

    return (
        <div
            className={`
                relative min-w-0

                h-[420px]

                min-h-[280px]

                flex-1 overflow-hidden

                bg-[#f8fafc]

                dark:bg-[#0b111b]

                lg:h-auto

                lg:min-h-0

                ${className}
            `}
        >

            {/* Monaco loading */}

            {editorStatus === "loading" && (
                <EditorLoading />
            )}


            {/* Fallback editor */}

            {editorStatus === "fallback" && (
                <FallbackEditor
                    value={source}

                    settings={editorSettings}

                    readOnly={effectiveReadOnly}

                    onChange={onChange}

                    onCursorChange={onCursorChange}

                    onSave={onSave}
                />
            )}


            {/* Monaco editor */}

            {editorStatus === "ready" && (
                <MonacoCodeEditor
                    value={source}

                    language={editorLanguage}

                    isDarkMode={isDarkMode}

                    settings={editorSettings}

                    readOnly={effectiveReadOnly}

                    onChange={onChange}

                    onCursorChange={onCursorChange}

                    onSave={onSave}
                />
            )}

        </div>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentCodeEditor);
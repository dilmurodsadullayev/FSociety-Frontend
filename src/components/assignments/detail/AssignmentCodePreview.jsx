import React, {
    memo,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    AlertCircle,
    Check,
    Copy,
    FileCode2,
    Terminal,
} from "lucide-react";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT CODE PREVIEW
// =========================================================
//
// Reusable read-only code viewer.
//
// Features:
//
// - Programming language detection from metadata
// - Automatic file names
// - Line numbers
// - Clipboard support
// - Terminal output mode
// - Horizontal and vertical scrolling
// - Responsive design
// - Dark and light mode
//
// No source code execution.
// No HTML injection.
// No API requests.
//
// =========================================================


// =========================================================
// LANGUAGE CONFIGURATION
// =========================================================

const LANGUAGE_CONFIG = Object.freeze({
    python: {
        label: "Python",
        filename: "main.py",
    },

    javascript: {
        label: "JavaScript",
        filename: "main.js",
    },

    typescript: {
        label: "TypeScript",
        filename: "main.ts",
    },

    java: {
        label: "Java",
        filename: "Main.java",
    },

    cpp: {
        label: "C++",
        filename: "main.cpp",
    },

    c: {
        label: "C",
        filename: "main.c",
    },

    csharp: {
        label: "C#",
        filename: "Program.cs",
    },

    go: {
        label: "Go",
        filename: "main.go",
    },

    rust: {
        label: "Rust",
        filename: "main.rs",
    },

    php: {
        label: "PHP",
        filename: "index.php",
    },

    ruby: {
        label: "Ruby",
        filename: "main.rb",
    },

    sql: {
        label: "SQL",
        filename: "query.sql",
    },

    html: {
        label: "HTML",
        filename: "index.html",
    },

    css: {
        label: "CSS",
        filename: "style.css",
    },

    json: {
        label: "JSON",
        filename: "data.json",
    },

    yaml: {
        label: "YAML",
        filename: "config.yaml",
    },

    bash: {
        label: "Bash",
        filename: "script.sh",
    },

    plaintext: {
        label: "Plain text",
        filename: "example.txt",
    },

    output: {
        label: "Output",
        filename: "Terminal Output",
    },
});


// =========================================================
// LANGUAGE ALIASES
// =========================================================

const LANGUAGE_ALIASES = Object.freeze({
    py: "python",
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",

    "c++": "cpp",
    "c#": "csharp",
    cs: "csharp",

    golang: "go",
    rs: "rust",
    rb: "ruby",

    yml: "yaml",

    sh: "bash",
    shell: "bash",
    zsh: "bash",

    text: "plaintext",
    txt: "plaintext",
    plain: "plaintext",

    console: "output",
    terminal: "output",
    stdout: "output",
    result: "output",
});


// =========================================================
// NORMALIZE PROGRAMMING LANGUAGE
// =========================================================

export const normalizePreviewLanguage = (language) => {
    const rawLanguage =
        typeof language === "string"
            ? language
            : language?.slug || language?.name || "";

    if (typeof rawLanguage !== "string") {
        return "plaintext";
    }

    const normalized =
        rawLanguage.trim().toLowerCase();

    const alias =
        Object.prototype.hasOwnProperty.call(
            LANGUAGE_ALIASES,
            normalized
        )
            ? LANGUAGE_ALIASES[normalized]
            : normalized;

    return Object.prototype.hasOwnProperty.call(
        LANGUAGE_CONFIG,
        alias
    )
        ? alias
        : "plaintext";
};


// =========================================================
// GET LANGUAGE INFORMATION
// =========================================================

export const getPreviewLanguageInfo = (language) => {
    const normalized =
        normalizePreviewLanguage(language);

    return {
        id: normalized,

        ...LANGUAGE_CONFIG[normalized],
    };
};


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0 overflow-hidden

    rounded-xl border
    border-slate-200

    bg-white

    dark:border-[#263244]
    dark:bg-[#080e17]
`;

const TOOLBAR_CLASS = `
    flex min-w-0 flex-wrap

    items-center justify-between gap-2

    border-b border-slate-200

    bg-slate-50

    px-3 py-2

    dark:border-[#263244]
    dark:bg-[#151e2c]
`;

const COPY_BUTTON_CLASS = `
    inline-flex min-h-[30px]

    shrink-0 items-center justify-center gap-1.5

    rounded-md border

    border-slate-200
    bg-white

    px-2 py-1

    text-[11px] font-medium

    text-slate-600

    transition-colors duration-150

    hover:border-cyan-300
    hover:text-cyan-700

    dark:border-[#344256]
    dark:bg-[#182333]
    dark:text-slate-400

    dark:hover:border-cyan-500/30
    dark:hover:text-cyan-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    motion-reduce:transition-none
`;


// =========================================================
// WINDOW INDICATORS
// =========================================================

const WindowIndicators = memo(
    function WindowIndicators() {
        return (
            <div
                aria-hidden="true"
                className="
                    hidden shrink-0 items-center gap-1

                    sm:flex
                "
            >
                <span className="h-2 w-2 rounded-full bg-red-400" />

                <span className="h-2 w-2 rounded-full bg-amber-400" />

                <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>
        );
    }
);


// =========================================================
// COPY BUTTON
// =========================================================

const CopyButton = memo(function CopyButton({
    status,
    onCopy,
}) {
    const copied =
        status === "success";

    return (
        <button
            type="button"
            onClick={onCopy}
            aria-label="Kodni nusxalash"
            title="Kodni nusxalash"
            className={COPY_BUTTON_CLASS}
        >
            {copied ? (
                <>
                    <Check
                        size={13}
                        aria-hidden="true"
                        className="text-emerald-500"
                    />

                    Nusxalandi
                </>
            ) : (
                <>
                    <Copy
                        size={13}
                        aria-hidden="true"
                    />

                    Copy
                </>
            )}
        </button>
    );
});


// =========================================================
// CODE PREVIEW TOOLBAR
// =========================================================

const PreviewToolbar = memo(function PreviewToolbar({
    filename,
    terminalMode,
    copyStatus,
    onCopy,
}) {
    const Icon =
        terminalMode
            ? Terminal
            : FileCode2;

    return (
        <div className={TOOLBAR_CLASS}>

            {/* File information */}

            <div className="flex min-w-0 items-center gap-2.5">

                <WindowIndicators />

                <span
                    aria-hidden="true"
                    className="
                        hidden h-4 w-px

                        bg-slate-300

                        dark:bg-[#344256]

                        sm:block
                    "
                />

                <Icon
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className={`
                        shrink-0

                        ${
                            terminalMode
                                ? `
                                    text-emerald-600
                                    dark:text-emerald-400
                                `
                                : `
                                    text-cyan-600
                                    dark:text-cyan-400
                                `
                        }
                    `}
                />

                <span
                    title={filename}
                    className="
                        min-w-0 truncate

                        font-mono text-xs
                        font-medium

                        text-slate-700
                        dark:text-slate-200
                    "
                >
                    {filename}
                </span>

            </div>


            {/* Copy action */}

            <CopyButton
                status={copyStatus}
                onCopy={onCopy}
            />

        </div>
    );
});


// =========================================================
// LINE NUMBER GUTTER
// =========================================================

const LineNumberGutter = memo(
    function LineNumberGutter({
        lineCount,
    }) {
        const digits =
            String(lineCount).length;

        return (
            <div
                aria-hidden="true"
                className="
                    sticky left-0 z-10

                    shrink-0 select-none

                    border-r border-slate-200/80

                    bg-[#f1f5f9]

                    px-3 py-3

                    text-right

                    font-mono tabular-nums

                    text-slate-400

                    dark:border-white/[0.04]
                    dark:bg-[#0d1520]
                    dark:text-slate-500
                "
                style={{
                    minWidth:
                        `calc(${Math.max(2, digits)}ch + 24px)`,
                }}
            >
                {Array.from(
                    { length: lineCount },
                    (_, index) => (
                        <div
                            key={index}
                            className="h-6"
                        >
                            {index + 1}
                        </div>
                    )
                )}
            </div>
        );
    }
);


// =========================================================
// SOURCE CODE AREA
// =========================================================
//
// React renders source code as plain text.
//
// Do not use dangerouslySetInnerHTML.
//
// The original source is preserved for copying.
//
// =========================================================

const SourceCodeArea = memo(function SourceCodeArea({
    code,
    lines,
    terminalMode,
    showLineNumbers,
}) {
    return (
        <div
            tabIndex={0}
            aria-label={
                terminalMode
                    ? "Terminal natijasi"
                    : "Kod namunasi"
            }
            className="
                relative min-w-0

                max-h-[440px]

                overflow-auto

                overscroll-contain

                bg-[#f8fafc]

                dark:bg-[#080e17]

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-inset
                focus-visible:ring-cyan-500/50
            "
        >

            <div
                className="
                    flex w-max min-w-full

                    font-mono

                    text-xs leading-6

                    sm:text-[13px]
                "
            >

                {/* Line numbers */}

                {showLineNumbers && (
                    <LineNumberGutter
                        lineCount={lines.length}
                    />
                )}


                {/* Source code */}

                <pre
                    className={`
                        m-0 min-w-max flex-1

                        whitespace-pre

                        px-4 py-3

                        font-mono leading-6

                        ${
                            terminalMode
                                ? `
                                    text-emerald-700
                                    dark:text-emerald-400
                                `
                                : `
                                    text-slate-800
                                    dark:text-[#c9d9ed]
                                `
                        }
                    `}
                    style={{
                        fontSize: "inherit",
                        tabSize: 4,
                    }}
                >
                    <code>
                        {code}
                        {code.endsWith("\n") ? "\u200B" : ""}
                    </code>
                </pre>

            </div>

        </div>
    );
});


// =========================================================
// CODE STATUS BAR
// =========================================================

const PreviewStatusBar = memo(
    function PreviewStatusBar({
        lineCount,
        language,
        terminalMode,
    }) {
        return (
            <div
                className="
                    flex flex-wrap items-center

                    justify-between gap-2

                    border-t border-slate-200

                    bg-slate-50

                    px-3 py-1.5

                    font-mono text-[10px]

                    text-slate-500

                    dark:border-[#263244]
                    dark:bg-[#101925]
                    dark:text-slate-400
                "
            >

                <span
                    className="
                        inline-flex items-center gap-1.5
                    "
                >
                    <span
                        aria-hidden="true"
                        className={`
                            h-1.5 w-1.5 rounded-full

                            ${
                                terminalMode
                                    ? "bg-emerald-500"
                                    : "bg-cyan-500"
                            }
                        `}
                    />

                    {terminalMode
                        ? "EXAMPLE OUTPUT"
                        : "READ ONLY"}

                </span>

                <div
                    className="
                        flex flex-wrap items-center gap-3
                    "
                >
                    <span>
                        {lineCount} lines
                    </span>

                    <span>UTF-8</span>

                    <span
                        className="
                            text-cyan-700
                            dark:text-cyan-400
                        "
                    >
                        {language}
                    </span>
                </div>

            </div>
        );
    }
);


// =========================================================
// MAIN CODE PREVIEW
// =========================================================
//
// Props:
//
// code:
//     Source code string.
//
// language:
//     Language name, slug or catalog object.
//
// title:
//     Optional custom filename.
//
// variant:
//     "auto" | "code" | "terminal"
//
// showLineNumbers:
//     Override automatic line number visibility.
//
// showStatusBar:
//     Display footer information.
//
// =========================================================

function AssignmentCodePreview({
    code,
    language = "",
    title = "",

    variant = "auto",

    showLineNumbers,
    showStatusBar = true,

    className = "",
}) {

    const [copyStatus, setCopyStatus] =
        useState("idle");


    // =====================================================
    // SOURCE VALIDATION
    // =====================================================

    const hasSource =
        typeof code === "string";

    const source =
        hasSource ? code : "";

    const displaySource =
        source.replace(/\r\n?/g, "\n");

    const lines = useMemo(
        () => displaySource.split("\n"),
        [displaySource]
    );


    // =====================================================
    // LANGUAGE INFORMATION
    // =====================================================

    const languageInfo =
        getPreviewLanguageInfo(language);

    const terminalMode =
        variant === "terminal" ||
        (
            variant === "auto" &&
            languageInfo.id === "output"
        );

    const filename =
        typeof title === "string" && title.trim()
            ? title.trim()
            : terminalMode
                ? "Terminal Output"
                : languageInfo.filename;

    const displayLineNumbers =
        typeof showLineNumbers === "boolean"
            ? showLineNumbers
            : !terminalMode;


    // =====================================================
    // RESET COPY STATUS
    // =====================================================

    useEffect(() => {
        setCopyStatus("idle");
    }, [source]);

    useEffect(() => {
        if (copyStatus === "idle") {
            return undefined;
        }

        const timeout = window.setTimeout(
            () => setCopyStatus("idle"),
            2500
        );

        return () => {
            window.clearTimeout(timeout);
        };

    }, [copyStatus]);


    // =====================================================
    // COPY ORIGINAL SOURCE
    // =====================================================
    //
    // Preserve original whitespace and line endings.
    //
    // =====================================================

    const handleCopy = async () => {
        try {
            if (
                typeof navigator.clipboard?.writeText
                    !== "function"
            ) {
                throw new Error("Clipboard unavailable");
            }

            await navigator.clipboard.writeText(source);

            setCopyStatus("success");

        } catch {
            setCopyStatus("error");
        }
    };


    // =====================================================
    // MISSING SOURCE
    // =====================================================

    if (!hasSource) {
        return (
            <div
                className="
                    flex items-center gap-2

                    rounded-xl border border-dashed

                    border-slate-200

                    p-3 text-xs

                    text-slate-500

                    dark:border-[#263244]
                    dark:text-slate-400
                "
            >
                <FileCode2
                    size={17}
                    aria-hidden="true"
                    className="shrink-0"
                />

                Kod namunasi mavjud emas.

            </div>
        );
    }


    // =====================================================
    // COMPONENT RENDER
    // =====================================================

    return (
        <div
            className={`
                ${PANEL_CLASS}

                ${className}
            `}
        >

            {/* Toolbar */}

            <PreviewToolbar
                filename={filename}
                terminalMode={terminalMode}
                copyStatus={copyStatus}
                onCopy={handleCopy}
            />


            {/* Source code */}

            <SourceCodeArea
                code={displaySource}
                lines={lines}
                terminalMode={terminalMode}
                showLineNumbers={displayLineNumbers}
            />


            {/* Status bar */}

            {showStatusBar && (
                <PreviewStatusBar
                    lineCount={lines.length}
                    language={
                        terminalMode
                            ? "Output"
                            : languageInfo.label
                    }
                    terminalMode={terminalMode}
                />
            )}


            {/* Accessible clipboard feedback */}

            <span
                role="status"
                className="sr-only"
            >
                {copyStatus === "success"
                    ? "Kod nusxalandi."
                    : ""}
            </span>


            {/* Clipboard error */}

            {copyStatus === "error" && (
                <div
                    role="alert"
                    className="
                        flex items-start gap-2

                        border-t border-red-200

                        bg-red-50

                        px-3 py-2

                        text-xs

                        text-red-700

                        dark:border-red-500/15
                        dark:bg-red-500/[0.06]
                        dark:text-red-400
                    "
                >
                    <AlertCircle
                        size={15}
                        aria-hidden="true"
                        className="shrink-0"
                    />

                    Kodni nusxalab bo‘lmadi.
                    Uni qo‘lda belgilab nusxalang.

                </div>
            )}

        </div>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentCodePreview);
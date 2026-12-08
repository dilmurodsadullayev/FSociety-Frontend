
// src/components/assignments/mentor/assignments/form/MentorAssignmentStarterCodeEditor.jsx

import React, {
    memo,
    useEffect,
    useId,
    useMemo,
    useState,
} from "react";

import Editor from "@monaco-editor/react";

import {
    AlertCircle,
    Code2,
    FileCode2,
    Info,
    Loader2,
    ShieldCheck,
    Terminal,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT STARTER CODE EDITOR
// =========================================================
//
// Responsibilities:
//
// - Controlled starter code editor
// - Monaco Editor integration
// - Language detection
// - Syntax highlighting
// - Dark / light mode
// - Character and line counters
// - Backend error display
// - Read-only state while saving
//
// Source code is NEVER executed by this component.
//
// =========================================================


// =========================================================
// PANEL STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0

    rounded-2xl border

    border-slate-200/90
    bg-white/95

    p-3 shadow-sm

    sm:p-5

    dark:border-white/[0.08]
    dark:bg-[#101720]/95
`;


// =========================================================
// LANGUAGE CONFIGURATION
// =========================================================

const LANGUAGE_CONFIG = Object.freeze({

    python: {
        label: "Python",
        monaco: "python",
        filename: "main.py",
    },

    javascript: {
        label: "JavaScript",
        monaco: "javascript",
        filename: "index.js",
    },

    typescript: {
        label: "TypeScript",
        monaco: "typescript",
        filename: "index.ts",
    },

    java: {
        label: "Java",
        monaco: "java",
        filename: "Main.java",
    },

    cpp: {
        label: "C++",
        monaco: "cpp",
        filename: "main.cpp",
    },

    c: {
        label: "C",
        monaco: "c",
        filename: "main.c",
    },

    csharp: {
        label: "C#",
        monaco: "csharp",
        filename: "Program.cs",
    },

    php: {
        label: "PHP",
        monaco: "php",
        filename: "index.php",
    },

    go: {
        label: "Go",
        monaco: "go",
        filename: "main.go",
    },

    rust: {
        label: "Rust",
        monaco: "rust",
        filename: "main.rs",
    },

    ruby: {
        label: "Ruby",
        monaco: "ruby",
        filename: "main.rb",
    },

    sql: {
        label: "SQL",
        monaco: "sql",
        filename: "query.sql",
    },

    html: {
        label: "HTML",
        monaco: "html",
        filename: "index.html",
    },

    css: {
        label: "CSS",
        monaco: "css",
        filename: "style.css",
    },

    json: {
        label: "JSON",
        monaco: "json",
        filename: "data.json",
    },

    shell: {
        label: "Shell",
        monaco: "shell",
        filename: "script.sh",
    },

    kotlin: {
        label: "Kotlin",
        monaco: "kotlin",
        filename: "Main.kt",
    },

    swift: {
        label: "Swift",
        monaco: "swift",
        filename: "main.swift",
    },

    plaintext: {
        label: "Plain text",
        monaco: "plaintext",
        filename: "main.txt",
    },

});


// =========================================================
// LANGUAGE ALIASES
// =========================================================

const LANGUAGE_ALIASES = Object.freeze({

    py: "python",
    python3: "python",
    django: "python",

    js: "javascript",
    node: "javascript",
    "node.js": "javascript",
    nodejs: "javascript",
    react: "javascript",
    "react.js": "javascript",

    ts: "typescript",

    "c++": "cpp",
    "c#": "csharp",
    cs: "csharp",

    golang: "go",

    postgresql: "sql",
    postgres: "sql",
    mysql: "sql",
    sqlite: "sql",

    bash: "shell",
    sh: "shell",

    txt: "plaintext",
    text: "plaintext",

});


// =========================================================
// HELPERS
// =========================================================

const normalizeText = (value) =>
    typeof value === "string"
        ? value
        : "";


const getFieldError = (error) => {

    if (typeof error === "string") {
        return error;
    }

    if (Array.isArray(error)) {
        return error
            .map(getFieldError)
            .filter(Boolean)
            .join(" ");
    }

    if (typeof error?.message === "string") {
        return error.message;
    }

    return "";
};


const getCatalogId = (item) => {

    if (
        item &&
        typeof item === "object"
    ) {
        return item.id ?? item.pk ?? null;
    }

    return item ?? null;
};


// =========================================================
// RESOLVE LANGUAGE
// =========================================================

const resolveLanguage = (
    languageValue,
    languages
) => {

    const languageId =
        getCatalogId(languageValue);

    const catalogItem =
        Array.isArray(languages) &&
        languageId !== null

            ? languages.find(
                (item) =>
                    getCatalogId(item) !== null &&
                    String(getCatalogId(item)) ===
                    String(languageId)
            )

            : null;

    const selectedLanguage =
        catalogItem ??
        languageValue;

    const candidates =
        selectedLanguage &&
        typeof selectedLanguage === "object"

            ? [
                selectedLanguage.monaco_language,
                selectedLanguage.slug,
                selectedLanguage.name,
                selectedLanguage.label,
            ]

            : [selectedLanguage];

    for (const candidate of candidates) {

        if (typeof candidate !== "string") {
            continue;
        }

        const normalized =
            candidate
                .trim()
                .toLowerCase();

        const languageKey =
            Object.prototype.hasOwnProperty.call(
                LANGUAGE_ALIASES,
                normalized
            )

                ? LANGUAGE_ALIASES[normalized]
                : normalized;

        if (
            Object.prototype.hasOwnProperty.call(
                LANGUAGE_CONFIG,
                languageKey
            )
        ) {
            return LANGUAGE_CONFIG[languageKey];
        }
    }

    return LANGUAGE_CONFIG.plaintext;
};


// =========================================================
// DARK / LIGHT MODE
// =========================================================
//
// Supports:
//
// - Explicit theme prop
// - Tailwind dark class on document root or body
//
// =========================================================

const detectDarkMode = () => {

    if (typeof document === "undefined") {
        return false;
    }

    return (
        document.documentElement.classList
            .contains("dark") ||

        Boolean(
            document.body?.classList
                .contains("dark")
        )
    );
};


const useEditorTheme = (theme) => {

    const [isDarkMode, setIsDarkMode] =
        useState(detectDarkMode);

    const hasExplicitTheme =
        theme === "dark" ||
        theme === "light";

    useEffect(() => {

        if (
            hasExplicitTheme ||
            typeof document === "undefined"
        ) {
            return undefined;
        }

        const syncTheme = () => {

            setIsDarkMode(
                detectDarkMode()
            );
        };

        syncTheme();

        if (
            typeof MutationObserver === "undefined"
        ) {
            return undefined;
        }

        const observer =
            new MutationObserver(syncTheme);

        observer.observe(
            document.documentElement,
            {
                attributes: true,
                attributeFilter: ["class"],
            }
        );

        if (document.body) {

            observer.observe(
                document.body,
                {
                    attributes: true,
                    attributeFilter: ["class"],
                }
            );
        }

        return () => {

            observer.disconnect();
        };

    }, [hasExplicitTheme]);

    if (hasExplicitTheme) {

        return theme === "dark"
            ? "vs-dark"
            : "light";
    }

    return isDarkMode
        ? "vs-dark"
        : "light";
};


// =========================================================
// EDITOR LOADING
// =========================================================

const StarterEditorLoading = memo(
    function StarterEditorLoading() {

        return (
            <div
                role="status"

                className="
                    flex min-h-[320px]

                    flex-col items-center
                    justify-center gap-3

                    bg-slate-50

                    dark:bg-[#1e1e1e]
                "
            >

                <Loader2
                    size={25}

                    className="
                        animate-spin
                        text-cyan-500

                        motion-reduce:animate-none
                    "
                />

                <p
                    className="
                        text-xs font-medium
                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    Kod muharriri yuklanmoqda...
                </p>

            </div>
        );
    }
);


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentStarterCodeEditor = memo(
    function MentorAssignmentStarterCodeEditor({

        values = {},
        errors = {},

        languages = [],

        onFieldChange,

        disabled = false,

        theme,

        maxLength = null,

    }) {

        const fieldId = useId();


        // =================================================
        // SAFE VALUE
        // =================================================

        const starterCode = normalizeText(
            values?.starter_code
        );

        const fieldError = getFieldError(
            errors?.starter_code
        );

        const isDisabled =
            disabled ||
            typeof onFieldChange !== "function";


        // =================================================
        // LANGUAGE
        // =================================================

        const languageValue =
            values?.language;

        const languageConfig = useMemo(
            () =>
                resolveLanguage(
                    languageValue,
                    languages
                ),

            [languageValue, languages]
        );


        // =================================================
        // EDITOR THEME
        // =================================================

        const editorTheme =
            useEditorTheme(theme);


        // =================================================
        // CODE STATISTICS
        // =================================================

        const characterCount = useMemo(
            () => Array.from(starterCode).length,
            [starterCode]
        );

        const lineCount = useMemo(
            () =>
                starterCode
                    .split(/\r\n|\r|\n/)
                    .length,

            [starterCode]
        );

        const hasLimit =
            Number.isInteger(maxLength) &&
            maxLength > 0;

        const isOverLimit =
            hasLimit &&
            characterCount > maxLength;

        const hasError =
            Boolean(fieldError) ||
            isOverLimit;


        // =================================================
        // EDITOR OPTIONS
        // =================================================

        const editorOptions = useMemo(
            () => ({

                automaticLayout: true,

                readOnly: isDisabled,
                domReadOnly: isDisabled,

                minimap: {
                    enabled: false,
                },

                fontSize: 13,
                lineHeight: 22,

                fontFamily:
                    "'JetBrains Mono', " +
                    "'Fira Code', " +
                    "Consolas, monospace",

                fontLigatures: false,

                lineNumbers: "on",
                lineNumbersMinChars: 3,

                scrollBeyondLastLine: false,

                folding: true,

                glyphMargin: false,

                wordWrap: "on",

                tabSize: 4,

                insertSpaces: true,

                renderLineHighlight: "line",

                renderWhitespace: "selection",

                bracketPairColorization: {
                    enabled: true,
                },

                padding: {
                    top: 14,
                    bottom: 14,
                },

                scrollbar: {
                    verticalScrollbarSize: 8,
                    horizontalScrollbarSize: 8,
                },

                overviewRulerBorder: false,

                contextmenu: true,

                quickSuggestions: true,

                suggestOnTriggerCharacters: true,

                accessibilitySupport: "auto",

                ariaLabel:
                    "Topshiriq boshlang‘ich kod muharriri",

            }),

            [isDisabled]
        );


        // =================================================
        // CODE CHANGE
        // =================================================

        const handleCodeChange = (value) => {

            if (isDisabled) {
                return;
            }

            const nextValue =
                normalizeText(value);

            if (nextValue === starterCode) {
                return;
            }

            onFieldChange(
                "starter_code",
                nextValue
            );
        };


        // =================================================
        // RENDER
        // =================================================

        return (
            <section
                className={PANEL_CLASS}

                aria-labelledby={`${fieldId}-title`}
            >

                {/* HEADER */}

                <div
                    className="
                        flex flex-wrap
                        items-start justify-between

                        gap-3
                    "
                >

                    <div className="flex min-w-0 items-start gap-3">

                        <div
                            className="
                                flex h-11 w-11 shrink-0

                                items-center justify-center

                                rounded-xl

                                bg-emerald-50
                                text-emerald-700

                                dark:bg-emerald-400/10
                                dark:text-emerald-300
                            "
                        >
                            <Code2
                                size={21}
                                strokeWidth={1.8}
                            />
                        </div>

                        <div className="min-w-0">

                            <h2
                                id={`${fieldId}-title`}

                                className="
                                    text-sm font-bold
                                    text-slate-900

                                    sm:text-base

                                    dark:text-white
                                "
                            >
                                Boshlang‘ich kod
                            </h2>

                            <p
                                className="
                                    mt-1

                                    text-xs leading-relaxed
                                    text-slate-500

                                    dark:text-slate-400
                                "
                            >
                                O‘quvchining kod muharririda
                                dastlab ko‘rsatiladigan kod.
                            </p>

                        </div>

                    </div>

                    <span
                        className="
                            rounded-lg

                            bg-slate-100

                            px-2.5 py-1.5

                            text-[10px] font-semibold
                            text-slate-500

                            dark:bg-white/[0.06]
                            dark:text-slate-400
                        "
                    >
                        Ixtiyoriy
                    </span>

                </div>


                {/* CODE EDITOR */}

                <div
                    role="group"

                    aria-label="Boshlang‘ich kod"

                    aria-describedby={
                        hasError
                            ? `${fieldId}-help ${fieldId}-error`
                            : `${fieldId}-help`
                    }

                    className={`
                        mt-5 min-w-0 overflow-hidden

                        rounded-xl border

                        ${
                            hasError
                                ? "border-rose-400"
                                : `
                                    border-slate-200
                                    dark:border-white/10
                                `
                        }
                    `}
                >

                    {/* EDITOR TITLE BAR */}

                    <div
                        className="
                            flex flex-wrap
                            items-center justify-between

                            gap-2

                            border-b
                            border-slate-200

                            bg-slate-50

                            px-3 py-2.5

                            dark:border-white/[0.08]
                            dark:bg-[#181e28]
                        "
                    >

                        <div className="flex min-w-0 items-center gap-2">

                            <FileCode2
                                size={16}

                                className="
                                    shrink-0

                                    text-cyan-600

                                    dark:text-cyan-400
                                "
                            />

                            <span
                                className="
                                    truncate

                                    font-mono
                                    text-xs font-medium

                                    text-slate-700

                                    dark:text-slate-300
                                "
                            >
                                {languageConfig.filename}
                            </span>

                        </div>

                        <span
                            className="
                                inline-flex shrink-0

                                items-center gap-1.5

                                rounded-md

                                bg-emerald-50

                                px-2 py-1

                                text-[10px] font-semibold
                                text-emerald-700

                                dark:bg-emerald-400/10
                                dark:text-emerald-300
                            "
                        >

                            <span
                                className="
                                    h-1.5 w-1.5
                                    rounded-full

                                    bg-emerald-500
                                "
                            />

                            {languageConfig.label}

                        </span>

                    </div>


                    {/* MONACO EDITOR */}

                    <div
                        className="
                            h-[340px] w-full min-w-0

                            sm:h-[420px]
                            lg:h-[460px]
                        "
                    >

                        <Editor
                            height="100%"
                            width="100%"

                            language={
                                languageConfig.monaco
                            }

                            theme={editorTheme}

                            value={starterCode}

                            onChange={handleCodeChange}

                            options={editorOptions}

                            loading={
                                <StarterEditorLoading/>
                            }
                        />

                    </div>


                    {/* STATUS BAR */}

                    <div
                        className="
                            flex flex-wrap
                            items-center justify-between

                            gap-2

                            border-t
                            border-slate-200

                            bg-slate-50

                            px-3 py-2.5

                            dark:border-white/[0.08]
                            dark:bg-[#181e28]
                        "
                    >

                        <div
                            className="
                                flex items-center gap-1.5

                                text-[10px] font-semibold

                                text-emerald-700

                                dark:text-emerald-400
                            "
                        >

                            <Terminal size={13}/>

                            {languageConfig.label}

                        </div>

                        <div
                            className="
                                flex flex-wrap
                                items-center gap-x-3 gap-y-1

                                text-[10px]
                                tabular-nums

                                text-slate-500

                                dark:text-slate-400
                            "
                        >

                            <span>
                                {lineCount} qator
                            </span>

                            <span
                                className={
                                    isOverLimit
                                        ? "font-semibold text-rose-500"
                                        : ""
                                }
                            >
                                {
                                    characterCount
                                        .toLocaleString("uz-UZ")
                                }

                                {
                                    hasLimit
                                        ? ` / ${maxLength.toLocaleString("uz-UZ")}`
                                        : ""
                                }

                                {" belgi"}

                            </span>

                            <span className="hidden sm:inline">
                                UTF-8
                            </span>

                            <span className="hidden sm:inline">
                                Spaces: 4
                            </span>

                        </div>

                    </div>

                </div>


                {/* FIELD ERROR */}

                {
                    hasError && (
                        <div
                            id={`${fieldId}-error`}

                            role="alert"

                            className="
                                mt-2 flex items-start gap-2

                                text-xs

                                text-rose-600

                                dark:text-rose-400
                            "
                        >

                            <AlertCircle
                                size={15}

                                className="mt-0.5 shrink-0"
                            />

                            <div className="space-y-1">

                                {
                                    fieldError && (
                                        <p>{fieldError}</p>
                                    )
                                }

                                {
                                    isOverLimit && (
                                        <p>
                                            Boshlang‘ich kod
                                            ruxsat etilgan
                                            hajmdan oshib ketdi.
                                        </p>
                                    )
                                }

                            </div>

                        </div>
                    )
                }


                {/* EMPTY STARTER CODE INFO */}

                {
                    !starterCode.trim() && (
                        <div
                            className="
                                mt-3 flex items-start gap-2

                                rounded-xl

                                bg-slate-50

                                p-3

                                text-slate-500

                                dark:bg-white/[0.025]
                                dark:text-slate-400
                            "
                        >

                            <Info
                                size={15}

                                className="mt-0.5 shrink-0"
                            />

                            <p
                                className="
                                    text-[11px]
                                    leading-relaxed
                                "
                            >
                                Boshlang‘ich kodni kiritish
                                majburiy emas. Bo‘sh qoldirsangiz,
                                o‘quvchi topshiriqni bo‘sh
                                muharrirdan boshlashi mumkin.
                            </p>

                        </div>
                    )
                }


                {/* SECURITY NOTICE */}

                <div
                    id={`${fieldId}-help`}

                    className="
                        mt-4 flex items-start gap-2.5

                        rounded-xl border

                        border-emerald-100
                        bg-emerald-50/60

                        p-3

                        dark:border-emerald-400/10
                        dark:bg-emerald-400/[0.035]
                    "
                >

                    <ShieldCheck
                        size={18}

                        className="
                            mt-0.5 shrink-0

                            text-emerald-700

                            dark:text-emerald-400
                        "
                    />

                    <div>

                        <p
                            className="
                                text-xs font-semibold
                                text-emerald-800

                                dark:text-emerald-300
                            "
                        >
                            Xavfsiz kod muharriri
                        </p>

                        <p
                            className="
                                mt-1

                                text-[11px]
                                leading-relaxed

                                text-emerald-700/80

                                dark:text-emerald-200/60
                            "
                        >
                            Ushbu kod faqat matn sifatida
                            saqlanadi va o‘quvchining kod
                            muharririga uzatiladi.
                            Kod bu muharrir yoki backend
                            tomonidan ishga tushirilmaydi.
                        </p>

                    </div>

                </div>

            </section>
        );
    }
);


export default MentorAssignmentStarterCodeEditor;

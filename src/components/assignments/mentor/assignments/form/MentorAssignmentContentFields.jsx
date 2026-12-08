
// src/components/assignments/mentor/assignments/form/MentorAssignmentContentFields.jsx

import React, {
    memo,
    useId,
    useRef,
} from "react";

import {
    AlertCircle,
    BookOpen,
    Bold,
    Code2,
    FileCode2,
    FileText,
    Heading2,
    Info,
    Italic,
    Lightbulb,
    List,
    ListChecks,
    ListOrdered,
    Terminal,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT CONTENT FIELDS
// =========================================================
//
// Responsibilities:
//
// - Assignment description
// - Markdown formatting
// - Quick content templates
// - Character counter
// - Backend field errors
// - Controlled form state
// - Dark / light mode
// - Responsive design
//
// This component does not:
//
// - Send API requests
// - Modify Redux directly
// - Execute source code
// - Publish assignments
//
// =========================================================


// =========================================================
// SHARED STYLES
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

const TOOL_BUTTON_CLASS = `
    inline-flex h-9 w-9

    shrink-0 items-center
    justify-center

    rounded-lg

    text-slate-500

    transition-colors

    hover:bg-cyan-50
    hover:text-cyan-700

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:text-slate-400

    dark:hover:bg-cyan-400/10
    dark:hover:text-cyan-300

    motion-reduce:transition-none
`;

const TEMPLATE_BUTTON_CLASS = `
    inline-flex min-h-[36px]

    items-center justify-center gap-2

    rounded-xl border

    border-slate-200
    bg-slate-50

    px-3 py-2

    text-[11px] font-semibold
    text-slate-600

    transition-colors

    hover:border-cyan-300
    hover:bg-cyan-50
    hover:text-cyan-700

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    dark:border-white/[0.08]
    dark:bg-white/[0.03]
    dark:text-slate-400

    dark:hover:border-cyan-400/30
    dark:hover:bg-cyan-400/10
    dark:hover:text-cyan-300

    motion-reduce:transition-none
`;


// =========================================================
// CONTENT TEMPLATES
// =========================================================

const CONTENT_TEMPLATES = [
    {
        id: "requirements",
        label: "Talablar",
        icon: ListChecks,

        value: [
            "## Talablar",
            "",
            "- Birinchi talab",
            "- Ikkinchi talab",
            "- Uchinchi talab",
            "",
        ].join("\n"),
    },

    {
        id: "examples",
        label: "Input / Output",
        icon: Terminal,

        value: [
            "## Misollar",
            "",
            "### Input",
            "",
            "```text",
            "5",
            "```",
            "",
            "### Output",
            "",
            "```text",
            "Natija",
            "```",
            "",
        ].join("\n"),
    },

    {
        id: "hint",
        label: "Maslahat",
        icon: Lightbulb,

        value: [
            "## Maslahat",
            "",
            "Topshiriqni bajarishda quyidagiga e’tibor bering:",
            "",
            "- Maslahatni shu yerga yozing.",
            "",
        ].join("\n"),
    },

    {
        id: "full",
        label: "To‘liq shablon",
        icon: BookOpen,

        value: [
            "## Topshiriq sharti",
            "",
            "Topshiriq mazmunini shu yerga yozing.",
            "",
            "## Talablar",
            "",
            "- Birinchi talab",
            "- Ikkinchi talab",
            "",
            "## Misollar",
            "",
            "### Input",
            "",
            "```text",
            "Namuna",
            "```",
            "",
            "### Output",
            "",
            "```text",
            "Natija",
            "```",
            "",
            "## Maslahat",
            "",
            "O‘quvchi uchun qo‘shimcha maslahat.",
            "",
        ].join("\n"),
    },
];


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


const getCharacterCount = (value) =>
    Array.from(value).length;


// =========================================================
// MARKDOWN TOOL BUTTON
// =========================================================

const MarkdownToolButton = memo(
    function MarkdownToolButton({
        icon: Icon,
        label,
        disabled = false,
        onClick,
    }) {

        return (
            <button
                type="button"
                title={label}
                aria-label={label}

                disabled={disabled}

                onMouseDown={(event) => {
                    event.preventDefault();
                }}

                onClick={onClick}

                className={TOOL_BUTTON_CLASS}
            >
                <Icon
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </button>
        );
    }
);


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentContentFields = memo(
    function MentorAssignmentContentFields({

        values = {},
        errors = {},

        onFieldChange,

        disabled = false,

        maxLength = null,

    }) {

        const fieldId = useId();

        const textareaRef = useRef(null);


        // =================================================
        // SAFE FIELD VALUES
        // =================================================

        const description = normalizeText(
            values?.description
        );

        const fieldError = getFieldError(
            errors?.description
        );

        const characterCount =
            getCharacterCount(description);

        const hasLimit =
            Number.isInteger(maxLength) &&
            maxLength > 0;

        const isOverLimit =
            hasLimit &&
            characterCount > maxLength;

        const hasError =
            Boolean(fieldError) ||
            isOverLimit;

        const isDisabled =
            disabled ||
            typeof onFieldChange !== "function";


        // =================================================
        // DESCRIPTION CHANGE
        // =================================================

        const updateDescription = (value) => {

            if (isDisabled) {
                return;
            }

            onFieldChange(
                "description",
                value
            );
        };


        // =================================================
        // RESTORE TEXTAREA SELECTION
        // =================================================

        const restoreSelection = (
            start,
            end = start
        ) => {

            requestAnimationFrame(() => {

                const textarea =
                    textareaRef.current;

                if (
                    !textarea ||
                    textarea.disabled
                ) {
                    return;
                }

                textarea.focus();

                textarea.setSelectionRange(
                    start,
                    end
                );
            });
        };


        // =================================================
        // INSERT MARKDOWN
        // =================================================

        const insertMarkdown = ({
            prefix = "",
            suffix = "",
            placeholder = "Matn",
        }) => {

            if (isDisabled) {
                return;
            }

            const textarea =
                textareaRef.current;

            const start =
                textarea?.selectionStart ??
                description.length;

            const end =
                textarea?.selectionEnd ??
                start;

            const selectedText =
                description.slice(start, end);

            const content =
                selectedText || placeholder;

            const nextValue = [
                description.slice(0, start),
                prefix,
                content,
                suffix,
                description.slice(end),
            ].join("");

            updateDescription(nextValue);

            const selectionStart =
                start + prefix.length;

            restoreSelection(
                selectionStart,
                selectionStart + content.length
            );
        };


        // =================================================
        // INSERT CONTENT TEMPLATE
        // =================================================

        const insertTemplate = (template) => {

            if (isDisabled) {
                return;
            }

            const separator =
                !description
                    ? ""
                    : description.endsWith("\n\n")
                        ? ""
                        : description.endsWith("\n")
                            ? "\n"
                            : "\n\n";

            const nextValue =
                description +
                separator +
                template;

            updateDescription(nextValue);

            restoreSelection(
                nextValue.length
            );
        };


        // =================================================
        // MARKDOWN TOOLS
        // =================================================

        const markdownTools = [
            {
                id: "heading",
                icon: Heading2,
                label: "Sarlavha",

                action: () =>
                    insertMarkdown({
                        prefix: "\n## ",
                        placeholder: "Sarlavha",
                    }),
            },

            {
                id: "bold",
                icon: Bold,
                label: "Qalin matn",

                action: () =>
                    insertMarkdown({
                        prefix: "**",
                        suffix: "**",
                        placeholder: "Qalin matn",
                    }),
            },

            {
                id: "italic",
                icon: Italic,
                label: "Qiya matn",

                action: () =>
                    insertMarkdown({
                        prefix: "*",
                        suffix: "*",
                        placeholder: "Matn",
                    }),
            },

            {
                id: "list",
                icon: List,
                label: "Belgili ro‘yxat",

                action: () =>
                    insertMarkdown({
                        prefix: "\n- ",
                        placeholder: "Talab",
                    }),
            },

            {
                id: "ordered-list",
                icon: ListOrdered,
                label: "Raqamli ro‘yxat",

                action: () =>
                    insertMarkdown({
                        prefix: "\n1. ",
                        placeholder: "Birinchi talab",
                    }),
            },

            {
                id: "inline-code",
                icon: Code2,
                label: "Inline code",

                action: () =>
                    insertMarkdown({
                        prefix: "`",
                        suffix: "`",
                        placeholder: "variable",
                    }),
            },

            {
                id: "code-block",
                icon: FileCode2,
                label: "Kod bloki",

                action: () =>
                    insertMarkdown({
                        prefix: "\n```\n",
                        suffix: "\n```\n",
                        placeholder: "Kod namunasi",
                    }),
            },
        ];


        // =================================================
        // RENDER
        // =================================================

        return (
            <section
                className={PANEL_CLASS}
                aria-labelledby={`${fieldId}-title`}
            >

                {/* HEADER */}

                <div className="flex items-start gap-3">

                    <div
                        className="
                            flex h-11 w-11 shrink-0

                            items-center justify-center

                            rounded-xl

                            bg-cyan-50
                            text-cyan-700

                            dark:bg-cyan-400/10
                            dark:text-cyan-300
                        "
                    >
                        <FileText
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
                            Topshiriq mazmuni
                        </h2>

                        <p
                            className="
                                mt-1

                                text-xs leading-relaxed
                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            Topshiriq sharti, talablar
                            va misollarni batafsil yozing.
                        </p>

                    </div>

                </div>


                {/* DESCRIPTION FIELD */}

                <div className="mt-5">

                    <div
                        className="
                            mb-2

                            flex flex-wrap
                            items-center justify-between

                            gap-2
                        "
                    >

                        <label
                            htmlFor={fieldId}

                            className="
                                text-xs font-semibold
                                text-slate-700

                                dark:text-slate-200
                            "
                        >
                            Topshiriq sharti

                            <span className="ml-1 text-rose-500">
                                *
                            </span>

                        </label>

                        <span
                            className="
                                rounded-md

                                bg-slate-100

                                px-2 py-1

                                text-[10px] font-semibold
                                text-slate-500

                                dark:bg-white/[0.06]
                                dark:text-slate-400
                            "
                        >
                            Markdown
                        </span>

                    </div>


                    {/* MARKDOWN EDITOR */}

                    <div
                        className={`
                            overflow-hidden rounded-xl border

                            transition-colors

                            focus-within:ring-2

                            ${
                                hasError
                                    ? `
                                        border-rose-400
                                        focus-within:ring-rose-500/15
                                    `
                                    : `
                                        border-slate-200
                                        focus-within:border-cyan-400
                                        focus-within:ring-cyan-500/10

                                        dark:border-white/10
                                        dark:focus-within:border-cyan-400
                                    `
                            }
                        `}
                    >

                        {/* TOOLBAR */}

                        <div
                            className="
                                flex flex-wrap
                                items-center gap-1

                                border-b
                                border-slate-200

                                bg-slate-50/80

                                p-1.5

                                dark:border-white/[0.08]
                                dark:bg-white/[0.025]
                            "
                        >

                            {
                                markdownTools.map(
                                    (tool) => (
                                        <MarkdownToolButton
                                            key={tool.id}

                                            icon={tool.icon}
                                            label={tool.label}

                                            disabled={isDisabled}

                                            onClick={tool.action}
                                        />
                                    )
                                )
                            }

                        </div>


                        {/* TEXTAREA */}

                        <textarea
                            ref={textareaRef}

                            id={fieldId}
                            name="description"

                            value={description}

                            onChange={(event) =>
                                updateDescription(
                                    event.target.value
                                )
                            }

                            disabled={isDisabled}

                            aria-invalid={hasError}

                            aria-describedby={
                                hasError
                                    ? `${fieldId}-help ${fieldId}-error`
                                    : `${fieldId}-help`
                            }

                            rows={14}

                            spellCheck={false}

                            placeholder={
                                "## Topshiriq sharti\n\n" +
                                "Masalan: Mini bankomat dasturini yarating..."
                            }

                            className="
                                block w-full min-w-0

                                min-h-[280px]
                                resize-y

                                bg-transparent

                                px-3 py-3

                                font-mono text-xs
                                leading-6

                                text-slate-800

                                outline-none

                                placeholder:text-slate-400

                                disabled:cursor-not-allowed
                                disabled:opacity-60

                                sm:px-4
                                sm:text-sm

                                dark:text-slate-200
                                dark:placeholder:text-slate-600
                            "
                        />


                        {/* EDITOR FOOTER */}

                        <div
                            className="
                                flex flex-wrap
                                items-center justify-between

                                gap-2

                                border-t
                                border-slate-200

                                bg-slate-50/70

                                px-3 py-2.5

                                dark:border-white/[0.08]
                                dark:bg-white/[0.025]
                            "
                        >

                            <span
                                id={`${fieldId}-help`}

                                className="
                                    flex items-center gap-1.5

                                    text-[10px]
                                    text-slate-500

                                    dark:text-slate-400
                                "
                            >
                                <Info size={13}/>

                                Markdown qo‘llab-quvvatlanadi

                            </span>

                            <span
                                className={`
                                    text-[10px] font-semibold
                                    tabular-nums

                                    ${
                                        isOverLimit
                                            ? "text-rose-500"
                                            : `
                                                text-slate-500
                                                dark:text-slate-400
                                            `
                                    }
                                `}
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

                                {" ta belgi"}

                            </span>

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
                                                Topshiriq sharti
                                                belgilangan hajmdan
                                                oshib ketdi.
                                            </p>
                                        )
                                    }

                                </div>

                            </div>
                        )
                    }

                </div>


                {/* QUICK TEMPLATES */}

                <div className="mt-5">

                    <p
                        className="
                            mb-2

                            text-xs font-semibold
                            text-slate-700

                            dark:text-slate-300
                        "
                    >
                        Tezkor shablonlar
                    </p>

                    <div className="flex flex-wrap gap-2">

                        {
                            CONTENT_TEMPLATES.map(
                                (template) => {

                                    const Icon =
                                        template.icon;

                                    return (
                                        <button
                                            key={template.id}

                                            type="button"

                                            disabled={isDisabled}

                                            onClick={() =>
                                                insertTemplate(
                                                    template.value
                                                )
                                            }

                                            className={
                                                TEMPLATE_BUTTON_CLASS
                                            }
                                        >

                                            <Icon
                                                size={14}
                                                strokeWidth={1.8}
                                            />

                                            {template.label}

                                        </button>
                                    );
                                }
                            )
                        }

                    </div>

                </div>


                {/* MENTOR TIP */}

                <div
                    className="
                        mt-5 flex items-start gap-2.5

                        rounded-xl border

                        border-cyan-100
                        bg-cyan-50/60

                        p-3

                        dark:border-cyan-400/10
                        dark:bg-cyan-400/[0.035]
                    "
                >

                    <Lightbulb
                        size={17}

                        className="
                            mt-0.5 shrink-0

                            text-cyan-700

                            dark:text-cyan-300
                        "
                    />

                    <div>

                        <p
                            className="
                                text-xs font-semibold
                                text-cyan-800

                                dark:text-cyan-300
                            "
                        >
                            Mentor uchun maslahat
                        </p>

                        <p
                            className="
                                mt-1

                                text-[11px]
                                leading-relaxed

                                text-cyan-700/80

                                dark:text-cyan-200/60
                            "
                        >
                            Topshiriqning maqsadini,
                            kutilayotgan natijani va
                            bajarish talablarini aniq
                            yozing. Tayyor yechimni
                            berish o‘rniga o‘quvchini
                            mustaqil fikrlashga undang.
                        </p>

                    </div>

                </div>

            </section>
        );
    }
);


export default MentorAssignmentContentFields;

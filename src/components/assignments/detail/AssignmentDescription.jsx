import React, {
    memo,
    useMemo,
} from "react";

import {
    BookOpen,
    ChevronRight,
    Quote,
} from "lucide-react";

import AssignmentCodePreview
    from "./AssignmentCodePreview";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT DESCRIPTION
// =========================================================
//
// Supported Markdown subset:
//
// - Headings
// - Bold text
// - Italic text
// - Inline code
// - Paragraphs
// - Ordered lists
// - Unordered lists
// - Fenced code blocks
// - Indented code blocks
// - Blockquotes
// - Horizontal dividers
//
// Features:
//
// - Automatic section numbering
// - Duplicate title removal
// - Terminal output previews
// - Reusable code preview
// - Responsive typography
// - Dark and light mode
//
// Raw HTML is rendered as plain text.
//
// No dangerouslySetInnerHTML.
// No source code execution.
//
// =========================================================


// =========================================================
// MARKDOWN PATTERNS
// =========================================================

const MARKDOWN_PATTERNS = Object.freeze({
    heading:
        /^ {0,3}(#{1,6})[ \t]+(.+)$/,

    fence:
        /^ {0,3}(`{3,}|~{3,})[ \t]*([^\s`~]*)[^\r\n]*$/,

    orderedList:
        /^ {0,3}(\d{1,9})[.)][ \t]+(.+)$/,

    unorderedList:
        /^ {0,3}[-*+][ \t]+(.+)$/,

    indentedCode:
        /^( {4}|\t)/,

    divider:
        /^ {0,3}(?:-{3,}|\*{3,}|_{3,})[ \t]*$/,

    quote:
        /^ {0,3}>[ \t]?(.*)$/,
});


// =========================================================
// NORMALIZE MARKDOWN SOURCE
// =========================================================

const normalizeMarkdownSource = (source) => {
    if (typeof source !== "string") {
        return "";
    }

    return source.replace(/\r\n?/g, "\n");
};


// =========================================================
// NORMALIZE HEADING TEXT
// =========================================================
//
// Used only to compare the first Markdown heading
// against the assignment title.
//
// =========================================================

const normalizeHeadingText = (value) => {
    if (typeof value !== "string") {
        return "";
    }

    return value
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase();
};


// =========================================================
// SAFE INLINE MARKDOWN
// =========================================================
//
// Supported:
//
// **Bold**
// __Bold__
// *Italic*
// _Italic_
// `inline_code`
//
// Every value is rendered through React.
//
// Raw HTML never becomes executable markup.
//
// =========================================================

function renderInlineMarkdown(text) {
    if (typeof text !== "string") {
        return null;
    }

    const tokens = text.split(
        /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|_[^_\n]+_)/g
    );

    return tokens
        .filter(Boolean)
        .map((token, index) => {

            // =============================================
            // INLINE CODE
            // =============================================

            if (
                token.startsWith("`") &&
                token.endsWith("`")
            ) {
                return (
                    <code
                        key={index}
                        className="
                            break-words

                            rounded-md border

                            border-cyan-200/80

                            bg-cyan-50

                            px-1.5 py-0.5

                            font-mono text-[12px]

                            text-cyan-700

                            dark:border-cyan-500/15
                            dark:bg-cyan-500/[0.07]
                            dark:text-cyan-300
                        "
                    >
                        {token.slice(1, -1)}
                    </code>
                );
            }


            // =============================================
            // BOLD TEXT
            // =============================================

            if (
                (
                    token.startsWith("**") &&
                    token.endsWith("**")
                ) ||
                (
                    token.startsWith("__") &&
                    token.endsWith("__")
                )
            ) {
                return (
                    <strong
                        key={index}
                        className="
                            font-semibold

                            text-slate-900

                            dark:text-slate-100
                        "
                    >
                        {token.slice(2, -2)}
                    </strong>
                );
            }


            // =============================================
            // ITALIC TEXT
            // =============================================

            if (
                (
                    token.startsWith("*") &&
                    token.endsWith("*")
                ) ||
                (
                    token.startsWith("_") &&
                    token.endsWith("_")
                )
            ) {
                return (
                    <em
                        key={index}
                        className="
                            italic

                            text-slate-600

                            dark:text-slate-300
                        "
                    >
                        {token.slice(1, -1)}
                    </em>
                );
            }


            // =============================================
            // PLAIN TEXT
            // =============================================

            return (
                <React.Fragment key={index}>
                    {token}
                </React.Fragment>
            );
        });
}


// =========================================================
// MARKDOWN BLOCK START DETECTION
// =========================================================

const isMarkdownBlockStart = (line) => {
    if (typeof line !== "string") {
        return false;
    }

    return (
        MARKDOWN_PATTERNS.heading.test(line) ||

        MARKDOWN_PATTERNS.fence.test(line) ||

        MARKDOWN_PATTERNS.orderedList.test(line) ||

        MARKDOWN_PATTERNS.unorderedList.test(line) ||

        MARKDOWN_PATTERNS.indentedCode.test(line) ||

        MARKDOWN_PATTERNS.divider.test(line) ||

        MARKDOWN_PATTERNS.quote.test(line)
    );
};


// =========================================================
// CLOSING CODE FENCE
// =========================================================
//
// Supports backticks and tildes.
//
// The closing fence must use the same character
// and have at least the opening fence length.
//
// =========================================================

const isClosingFence = (
    line,
    openingFence
) => {
    if (
        typeof line !== "string" ||
        typeof openingFence !== "string"
    ) {
        return false;
    }

    const match = line.match(
        /^ {0,3}(`{3,}|~{3,})[ \t]*$/
    );

    if (!match) {
        return false;
    }

    const closingFence = match[1];

    return (
        closingFence[0] === openingFence[0] &&

        closingFence.length >= openingFence.length
    );
};


// =========================================================
// SAFE MARKDOWN BLOCK PARSER
// =========================================================
//
// Converts Markdown into structured JavaScript objects.
//
// It does not generate HTML.
//
// =========================================================

export function parseAssignmentMarkdown(source) {
    const normalized =
        normalizeMarkdownSource(source);

    if (!normalized.trim()) {
        return [];
    }

    const lines =
        normalized.split("\n");

    const blocks = [];

    let index = 0;


    // =====================================================
    // MAIN PARSER LOOP
    // =====================================================

    while (index < lines.length) {
        const line = lines[index];


        // =================================================
        // EMPTY LINE
        // =================================================

        if (!line.trim()) {
            index += 1;

            continue;
        }


        // =================================================
        // FENCED CODE BLOCK
        // =================================================
        //
        // ```python
        // print("Hello")
        // ```
        //
        // ```output
        // Hello
        // ```
        //
        // =================================================

        const fence =
            line.match(
                MARKDOWN_PATTERNS.fence
            );

        if (fence) {
            const openingFence = fence[1];

            const language = fence[2] || "";

            const codeLines = [];

            index += 1;

            while (
                index < lines.length &&
                !isClosingFence(
                    lines[index],
                    openingFence
                )
            ) {
                codeLines.push(
                    lines[index]
                );

                index += 1;
            }

            // Skip closing fence when present.

            if (index < lines.length) {
                index += 1;
            }

            blocks.push({
                type: "code",

                language,

                content:
                    codeLines.join("\n"),
            });

            continue;
        }


        // =================================================
        // INDENTED CODE BLOCK
        // =================================================
        //
        // Four spaces or a tab.
        //
        // Preserve blank lines inside code blocks.
        //
        // =================================================

        if (
            MARKDOWN_PATTERNS.indentedCode.test(line)
        ) {
            const codeLines = [];

            while (index < lines.length) {
                const currentLine =
                    lines[index];

                if (
                    MARKDOWN_PATTERNS.indentedCode.test(
                        currentLine
                    )
                ) {
                    codeLines.push(
                        currentLine.replace(
                            MARKDOWN_PATTERNS.indentedCode,
                            ""
                        )
                    );

                    index += 1;

                    continue;
                }


                // Preserve internal blank lines.

                if (!currentLine.trim()) {
                    let nextIndex = index;

                    while (
                        nextIndex < lines.length &&
                        !lines[nextIndex].trim()
                    ) {
                        nextIndex += 1;
                    }

                    const hasMoreCode =
                        nextIndex < lines.length &&
                        MARKDOWN_PATTERNS.indentedCode.test(
                            lines[nextIndex]
                        );

                    if (hasMoreCode) {
                        while (index < nextIndex) {
                            codeLines.push("");

                            index += 1;
                        }

                        continue;
                    }
                }

                break;
            }

            blocks.push({
                type: "code",

                language: "",

                content:
                    codeLines.join("\n"),
            });

            continue;
        }


        // =================================================
        // HEADINGS
        // =================================================

        const heading =
            line.match(
                MARKDOWN_PATTERNS.heading
            );

        if (heading) {
            const content = heading[2]
                .replace(/[ \t]+#+[ \t]*$/, "")
                .trim();

            blocks.push({
                type: "heading",

                level:
                    heading[1].length,

                content,
            });

            index += 1;

            continue;
        }


        // =================================================
        // HORIZONTAL DIVIDER
        // =================================================

        if (
            MARKDOWN_PATTERNS.divider.test(line)
        ) {
            blocks.push({
                type: "divider",
            });

            index += 1;

            continue;
        }


        // =================================================
        // BLOCKQUOTE
        // =================================================

        if (
            MARKDOWN_PATTERNS.quote.test(line)
        ) {
            const quoteLines = [];

            while (index < lines.length) {
                const match =
                    lines[index].match(
                        MARKDOWN_PATTERNS.quote
                    );

                if (!match) {
                    break;
                }

                quoteLines.push(
                    match[1]
                );

                index += 1;
            }

            blocks.push({
                type: "quote",

                content:
                    quoteLines.join("\n"),
            });

            continue;
        }


        // =================================================
        // ORDERED LIST
        // =================================================

        const ordered =
            line.match(
                MARKDOWN_PATTERNS.orderedList
            );

        if (ordered) {
            const items = [];

            const start =
                Number(ordered[1]);

            while (index < lines.length) {
                const match =
                    lines[index].match(
                        MARKDOWN_PATTERNS.orderedList
                    );

                if (!match) {
                    break;
                }

                items.push(
                    match[2].trim()
                );

                index += 1;
            }

            blocks.push({
                type: "ordered-list",

                start,

                items,
            });

            continue;
        }


        // =================================================
        // UNORDERED LIST
        // =================================================

        if (
            MARKDOWN_PATTERNS.unorderedList.test(line)
        ) {
            const items = [];

            while (index < lines.length) {
                const currentLine =
                    lines[index];

                if (
                    MARKDOWN_PATTERNS.divider.test(
                        currentLine
                    )
                ) {
                    break;
                }

                const match =
                    currentLine.match(
                        MARKDOWN_PATTERNS.unorderedList
                    );

                if (!match) {
                    break;
                }

                items.push(
                    match[1].trim()
                );

                index += 1;
            }

            blocks.push({
                type: "unordered-list",

                items,
            });

            continue;
        }


        // =================================================
        // PARAGRAPH
        // =================================================

        const paragraph = [line.trim()];

        index += 1;

        while (
            index < lines.length &&
            lines[index].trim() &&
            !isMarkdownBlockStart(
                lines[index]
            )
        ) {
            paragraph.push(
                lines[index].trim()
            );

            index += 1;
        }

        blocks.push({
            type: "paragraph",

            content:
                paragraph.join(" "),
        });
    }

    return blocks;
}


// =========================================================
// PREPARE DESCRIPTION BLOCKS
// =========================================================
//
// Remove the first H1 when it duplicates the
// assignment title already displayed in the header.
//
// Add automatic section numbers.
//
// =========================================================

export function prepareAssignmentDescription(
    description,
    assignmentTitle = ""
) {
    const blocks =
        parseAssignmentMarkdown(
            description
        );

    const firstBlock =
        blocks[0];

    const normalizedTitle =
        normalizeHeadingText(
            assignmentTitle
        );

    const duplicateTitle =
        normalizedTitle &&
        firstBlock?.type === "heading" &&
        firstBlock.level === 1 &&
        normalizeHeadingText(
            firstBlock.content
        ) === normalizedTitle;

    if (duplicateTitle) {
        blocks.shift();
    }

    let sectionNumber = 0;

    return blocks.map((block) => {
        const numberedHeading =
            block.type === "heading" &&
            block.level <= 2;

        if (numberedHeading) {
            sectionNumber += 1;
        }

        return {
            ...block,

            sectionNumber:
                numberedHeading
                    ? sectionNumber
                    : null,
        };
    });
}


// =========================================================
// SECTION NUMBER
// =========================================================

const SectionNumber = memo(function SectionNumber({
    number,
}) {
    return (
        <span
            aria-hidden="true"
            className="
                flex h-6 min-w-[28px]

                shrink-0 items-center
                justify-center

                rounded-md border

                border-cyan-200

                bg-cyan-50

                px-1

                font-mono text-[10px]

                font-semibold

                text-cyan-700

                dark:border-cyan-500/15
                dark:bg-cyan-500/[0.07]
                dark:text-cyan-400
            "
        >
            {String(number).padStart(2, "0")}
        </span>
    );
});


// =========================================================
// DESCRIPTION HEADING
// =========================================================
//
// The page header already contains the main H1.
//
// Description headings use H2 and deeper levels.
//
// =========================================================

const DescriptionHeading = memo(
    function DescriptionHeading({
        content,
        level,
        sectionNumber,
    }) {
        const Heading =
            level <= 2
                ? "h2"
                : `h${Math.min(6, level)}`;

        const isMainSection =
            level <= 2;

        return (
            <Heading
                className={`
                    flex min-w-0 items-start gap-2.5

                    font-bold leading-snug

                    text-slate-900

                    dark:text-slate-100

                    ${
                        isMainSection
                            ? "text-base"
                            : "text-sm"
                    }
                `}
            >

                {/* Main section number */}

                {sectionNumber !== null && (
                    <SectionNumber
                        number={sectionNumber}
                    />
                )}


                {/* Subsection marker */}

                {!isMainSection && (
                    <span
                        aria-hidden="true"
                        className="
                            mt-1.5

                            h-2 w-2

                            shrink-0 rounded-sm

                            bg-cyan-500/70
                        "
                    />
                )}


                {/* Heading content */}

                <span
                    className="
                        min-w-0 self-center

                        break-words
                    "
                >
                    {renderInlineMarkdown(content)}
                </span>

            </Heading>
        );
    }
);


// =========================================================
// DESCRIPTION PARAGRAPH
// =========================================================

const DescriptionParagraph = memo(
    function DescriptionParagraph({
        content,
    }) {
        return (
            <p
                className="
                    min-w-0 break-words

                    text-sm leading-7

                    text-slate-600

                    dark:text-slate-300
                "
            >
                {renderInlineMarkdown(content)}
            </p>
        );
    }
);


// =========================================================
// REQUIREMENT INDICATOR
// =========================================================

const RequirementIndicator = memo(
    function RequirementIndicator({
        ordered,
        number,
    }) {
        return (
            <span
                aria-hidden="true"
                className="
                    mt-0.5 flex

                    h-6 min-w-[24px]

                    shrink-0 items-center
                    justify-center

                    rounded-md

                    bg-cyan-100

                    px-1

                    font-mono text-[10px]

                    font-semibold

                    text-cyan-700

                    dark:bg-cyan-500/10
                    dark:text-cyan-400
                "
            >
                {ordered ? (
                    number
                ) : (
                    <ChevronRight
                        size={14}
                        strokeWidth={2}
                    />
                )}
            </span>
        );
    }
);


// =========================================================
// REQUIREMENT LIST
// =========================================================

const DescriptionList = memo(
    function DescriptionList({
        items,
        ordered = false,
        start = 1,
    }) {
        if (
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return null;
        }

        const List =
            ordered ? "ol" : "ul";

        return (
            <List
                role="list"

                start={
                    ordered
                        ? start
                        : undefined
                }

                className="space-y-1.5"
            >
                {items.map((item, index) => (
                    <li
                        key={index}
                        className="
                            flex min-w-0

                            items-start gap-2.5

                            rounded-lg border

                            border-slate-200/80

                            bg-slate-50

                            px-3 py-2

                            dark:border-[#263244]
                            dark:bg-white/[0.025]
                        "
                    >

                        {/* Number or bullet */}

                        <RequirementIndicator
                            ordered={ordered}
                            number={start + index}
                        />


                        {/* Requirement text */}

                        <span
                            className="
                                min-w-0 self-center

                                break-words

                                text-sm leading-relaxed

                                text-slate-700

                                dark:text-slate-300
                            "
                        >
                            {renderInlineMarkdown(item)}
                        </span>

                    </li>
                ))}
            </List>
        );
    }
);


// =========================================================
// BLOCKQUOTE / INFORMATION NOTE
// =========================================================
//
// A normal Markdown blockquote receives a neutral
// information style.
//
// =========================================================

const DescriptionQuote = memo(
    function DescriptionQuote({
        content,
    }) {
        return (
            <blockquote
                className="
                    relative min-w-0 overflow-hidden

                    rounded-r-xl border

                    border-slate-200
                    border-l-2 border-l-cyan-500

                    bg-slate-50

                    px-3 py-3

                    dark:border-[#263244]
                    dark:border-l-cyan-500
                    dark:bg-white/[0.025]
                "
            >

                <div className="flex items-start gap-2.5">

                    <Quote
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="
                            mt-0.5 shrink-0

                            text-cyan-600

                            dark:text-cyan-400
                        "
                    />

                    <p
                        className="
                            min-w-0

                            whitespace-pre-wrap

                            break-words

                            text-sm leading-relaxed

                            text-slate-600

                            dark:text-slate-300
                        "
                    >
                        {renderInlineMarkdown(content)}
                    </p>

                </div>

            </blockquote>
        );
    }
);


// =========================================================
// HORIZONTAL DIVIDER
// =========================================================

const DescriptionDivider = memo(
    function DescriptionDivider() {
        return (
            <hr
                className="
                    border-0 border-t

                    border-slate-200

                    dark:border-[#263244]
                "
            />
        );
    }
);


// =========================================================
// EMPTY DESCRIPTION
// =========================================================

const EmptyDescription = memo(
    function EmptyDescription() {
        return (
            <div
                className="
                    flex min-h-[200px]

                    flex-col items-center
                    justify-center

                    rounded-xl border border-dashed

                    border-slate-200

                    bg-slate-50/70

                    p-5 text-center

                    dark:border-[#263244]
                    dark:bg-white/[0.015]
                "
            >

                <div
                    className="
                        mb-3 flex h-12 w-12

                        items-center justify-center

                        rounded-xl border

                        border-slate-200

                        bg-white

                        text-slate-500

                        dark:border-[#263244]
                        dark:bg-white/[0.035]
                        dark:text-slate-400
                    "
                >
                    <BookOpen
                        size={24}
                        strokeWidth={1.6}
                        aria-hidden="true"
                    />
                </div>

                <h2
                    className="
                        text-sm font-bold

                        text-slate-900

                        dark:text-slate-100
                    "
                >
                    Topshiriq sharti mavjud emas
                </h2>

                <p
                    className="
                        mt-2 max-w-xs

                        text-xs leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    Ushbu topshiriq uchun batafsil
                    tavsif kiritilmagan.
                </p>

            </div>
        );
    }
);


// =========================================================
// DESCRIPTION BLOCK RENDERER
// =========================================================

const DescriptionBlock = memo(
    function DescriptionBlock({
        block,
        defaultLanguage,
    }) {

        switch (block.type) {

            // =============================================
            // HEADING
            // =============================================

            case "heading":
                return (
                    <DescriptionHeading
                        content={block.content}

                        level={block.level}

                        sectionNumber={
                            block.sectionNumber
                        }
                    />
                );


            // =============================================
            // PARAGRAPH
            // =============================================

            case "paragraph":
                return (
                    <DescriptionParagraph
                        content={block.content}
                    />
                );


            // =============================================
            // ORDERED LIST
            // =============================================

            case "ordered-list":
                return (
                    <DescriptionList
                        items={block.items}

                        start={block.start}

                        ordered
                    />
                );


            // =============================================
            // UNORDERED LIST
            // =============================================

            case "unordered-list":
                return (
                    <DescriptionList
                        items={block.items}
                    />
                );


            // =============================================
            // CODE BLOCK
            // =============================================

            case "code":
                return (
                    <AssignmentCodePreview
                        code={block.content}

                        language={
                            block.language ||
                            defaultLanguage
                        }
                    />
                );


            // =============================================
            // QUOTE
            // =============================================

            case "quote":
                return (
                    <DescriptionQuote
                        content={block.content}
                    />
                );


            // =============================================
            // DIVIDER
            // =============================================

            case "divider":
                return <DescriptionDivider />;


            // =============================================
            // UNKNOWN BLOCK
            // =============================================

            default:
                return null;
        }
    }
);


// =========================================================
// MAIN ASSIGNMENT DESCRIPTION
// =========================================================
//
// Props:
//
// description:
//     Markdown assignment description.
//
// assignmentTitle:
//     Main assignment title used to remove duplicate H1.
//
// language:
//     Optional default programming language.
//
// className:
//     Additional container styling.
//
// The parent ContentPanel owns the scrolling area.
//
// =========================================================

function AssignmentDescription({
    description,

    assignmentTitle = "",

    language = "",

    className = "",
}) {

    // =====================================================
    // PARSE DESCRIPTION
    // =====================================================

    const blocks = useMemo(
        () =>
            prepareAssignmentDescription(
                description,
                assignmentTitle
            ),

        [
            description,
            assignmentTitle,
        ]
    );


    // =====================================================
    // EMPTY STATE
    // =====================================================

    if (!blocks.length) {
        return <EmptyDescription />;
    }


    // =====================================================
    // DESCRIPTION RENDER
    // =====================================================

    return (
        <article
            aria-label="Topshiriq sharti"
            className={`
                min-w-0

                space-y-3.5

                break-words

                ${className}
            `}
        >
            {blocks.map((block, index) => {

                const startsNewSection =
                    index > 0 &&
                    block.type === "heading";

                return (
                    <div
                        key={`${block.type}-${index}`}
                        className={`
                            min-w-0

                            ${
                                startsNewSection
                                    ? "pt-2"
                                    : ""
                            }
                        `}
                    >
                        <DescriptionBlock
                            block={block}

                            defaultLanguage={language}
                        />
                    </div>
                );
            })}
        </article>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentDescription);
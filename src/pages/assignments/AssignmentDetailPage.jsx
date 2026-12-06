// src/pages/assignments/AssignmentDetailPage.jsx

import React, {
    memo,
    useEffect,
    useId,
    useMemo,
    useState,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    ArrowLeft,
    BookOpen,
    Check,
    ChevronRight,
    ClipboardList,
    Clock3,
    Code2,
    Coins,
    Copy,
    FileCode2,
    GraduationCap,
    Layers3,
    Lock,
    MessageSquareText,
    RefreshCw,
    Repeat2,
    ShieldCheck,
    Terminal,
    UserRound,
} from "lucide-react";

import {
    fetchAssignmentDetail,

    selectAssignmentDetailState,
    selectAssignmentDetail,

    ASSIGNMENT_REQUEST_STATUS,
} from "../../features/assignments/assignmentsSlice";

import {
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_STATUS,
} from "../../services/assignments/assignmentsApi";

import {
    getAssignmentText,
    getAssignmentCatalogName,
    getAssignmentDifficultyLabel,
    getAssignmentStatusLabel,
    getAssignmentMentorUsername,

    formatAssignmentMissionId,
    formatAssignmentReward,
    formatAssignmentDeadline,

    getAssignmentAttemptInformation,
    getAssignmentAvailability,

    isValidAssignmentSlug,
} from "../../utils/assignments/assignmentFormatters";


// =========================================================
// FSOCIETY — ASSIGNMENT DETAIL PAGE
// =========================================================
//
// - Protected assignment detail
// - Redux request lifecycle
// - Slug validation
// - Request cancellation
// - Account isolation
// - Safe Markdown subset
// - Read-only starter code preview
// - Clipboard support
// - Responsive mission sidebar
// - Dark / light mode
// - Global Winter Background compatibility
//
// =========================================================


// =========================================================
// CONSTANTS
// =========================================================

const {
    IDLE,
    LOADING,
    SUCCEEDED,
    FAILED,
} = ASSIGNMENT_REQUEST_STATUS;

const PANEL_CLASS = `
    min-w-0 rounded-xl border

    border-slate-200/90
    bg-white/95

    shadow-sm

    dark:border-white/[0.08]
    dark:bg-[#101720]/95
`;

const PAGE_CLASS = `
    relative z-10

    mx-auto w-full min-w-0
    max-w-[1440px]

    space-y-3

    px-3 pb-6 pt-3

    sm:px-5 sm:pt-4
    lg:px-6
`;

const BUTTON_CLASS = `
    inline-flex min-h-[38px]

    items-center justify-center gap-2

    rounded-lg border

    border-slate-200
    bg-slate-50

    px-3 py-2

    text-xs font-medium
    text-slate-700

    transition-colors

    hover:border-cyan-300
    hover:text-cyan-700

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:text-cyan-300

    motion-reduce:transition-none
`;


// =========================================================
// DIFFICULTY STYLES
// =========================================================

const DIFFICULTY_STYLES = {
    [ASSIGNMENT_DIFFICULTY.EASY]: `
        border-emerald-200
        bg-emerald-50
        text-emerald-700

        dark:border-emerald-500/15
        dark:bg-emerald-500/10
        dark:text-emerald-400
    `,

    [ASSIGNMENT_DIFFICULTY.MEDIUM]: `
        border-amber-200
        bg-amber-50
        text-amber-700

        dark:border-amber-500/15
        dark:bg-amber-500/10
        dark:text-amber-400
    `,

    [ASSIGNMENT_DIFFICULTY.HARD]: `
        border-red-200
        bg-red-50
        text-red-700

        dark:border-red-500/15
        dark:bg-red-500/10
        dark:text-red-400
    `,
};


// =========================================================
// STATUS STYLES
// =========================================================

const STATUS_STYLES = {
    [ASSIGNMENT_STATUS.PUBLISHED]: `
        text-emerald-700
        dark:text-emerald-400
    `,

    [ASSIGNMENT_STATUS.CLOSED]: `
        text-orange-700
        dark:text-orange-400
    `,

    [ASSIGNMENT_STATUS.DRAFT]: `
        text-slate-500
        dark:text-slate-400
    `,

    [ASSIGNMENT_STATUS.ARCHIVED]: `
        text-slate-500
        dark:text-slate-400
    `,
};


// =========================================================
// SAFE INLINE MARKDOWN
// =========================================================
//
// Supports:
// - **bold**
// - `inline code`
//
// Everything else remains plain React text.
// HTML is never injected.
//
// =========================================================

function renderInlineMarkdown(text) {
    return text
        .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
        .filter(Boolean)
        .map((part, index) => {
            if (
                part.startsWith("**") &&
                part.endsWith("**")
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
                        {part.slice(2, -2)}
                    </strong>
                );
            }

            if (
                part.startsWith("`") &&
                part.endsWith("`")
            ) {
                return (
                    <code
                        key={index}
                        className="
                            rounded-md
                            bg-cyan-50

                            px-1.5 py-0.5

                            font-mono text-xs
                            text-cyan-700

                            dark:bg-cyan-500/10
                            dark:text-cyan-300
                        "
                    >
                        {part.slice(1, -1)}
                    </code>
                );
            }

            return (
                <React.Fragment key={index}>
                    {part}
                </React.Fragment>
            );
        });
}


// =========================================================
// SAFE MARKDOWN BLOCK PARSER
// =========================================================
//
// Supports:
// - Headings
// - Paragraphs
// - Ordered lists
// - Unordered lists
// - Fenced code blocks
// - Indented code blocks
// - Horizontal dividers
//
// Raw HTML remains plain text.
//
// =========================================================

function parseMarkdownBlocks(source) {
    if (typeof source !== "string") {
        return [];
    }

    const lines = source
        .replace(/\r\n?/g, "\n")
        .split("\n");

    const blocks = [];

    let index = 0;

    const isBlockStart = (line) =>
        /^\s*```/.test(line) ||
        /^#{1,6}\s+/.test(line) ||
        /^\s*[-*+]\s+/.test(line) ||
        /^\s*\d+\.\s+/.test(line) ||
        /^( {4}|\t)/.test(line) ||
        /^\s*(-{3,}|\*{3,})\s*$/.test(line);

    while (index < lines.length) {
        const line = lines[index];

        if (!line.trim()) {
            index += 1;
            continue;
        }

        // Fenced code blocks.

        const fence = line.match(
            /^\s*```([a-zA-Z0-9_+-]*)\s*$/
        );

        if (fence) {
            const code = [];

            index += 1;

            while (
                index < lines.length &&
                !/^\s*```\s*$/.test(lines[index])
            ) {
                code.push(lines[index]);
                index += 1;
            }

            if (index < lines.length) {
                index += 1;
            }

            blocks.push({
                type: "code",
                language: fence[1] || "",
                content: code.join("\n"),
            });

            continue;
        }

        // Indented code blocks.

        if (/^( {4}|\t)/.test(line)) {
            const code = [];

            while (
                index < lines.length &&
                /^( {4}|\t)/.test(lines[index])
            ) {
                code.push(
                    lines[index].replace(
                        /^( {4}|\t)/,
                        ""
                    )
                );

                index += 1;
            }

            blocks.push({
                type: "code",
                language: "",
                content: code.join("\n"),
            });

            continue;
        }

        // Headings.

        const heading = line.match(
            /^(#{1,6})\s+(.+)$/
        );

        if (heading) {
            blocks.push({
                type: "heading",
                level: heading[1].length,
                content: heading[2],
            });

            index += 1;
            continue;
        }

        // Horizontal dividers.

        if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
            blocks.push({
                type: "divider",
            });

            index += 1;
            continue;
        }

        // Ordered or unordered list.

        const ordered = /^\s*\d+\.\s+/.test(line);

        const unordered = /^\s*[-*+]\s+/.test(line);

        if (ordered || unordered) {
            const pattern = ordered
                ? /^\s*\d+\.\s+/
                : /^\s*[-*+]\s+/;

            const items = [];

            const start = ordered
                ? Number(line.match(/^\s*(\d+)\./)?.[1] || 1)
                : 1;

            while (
                index < lines.length &&
                pattern.test(lines[index])
            ) {
                items.push(
                    lines[index].replace(pattern, "")
                );

                index += 1;
            }

            blocks.push({
                type: ordered ? "ordered" : "unordered",
                items,
                start,
            });

            continue;
        }

        // Normal paragraph.

        const paragraph = [line];

        index += 1;

        while (
            index < lines.length &&
            lines[index].trim() &&
            !isBlockStart(lines[index])
        ) {
            paragraph.push(lines[index]);

            index += 1;
        }

        blocks.push({
            type: "paragraph",
            content: paragraph.join(" "),
        });
    }

    return blocks;
}


// =========================================================
// READ-ONLY CODE BLOCK
// =========================================================

const CodeBlock = memo(function CodeBlock({
    code,
    language = "",
    title = "",
}) {
    const [copyStatus, setCopyStatus] =
        useState("idle");

    useEffect(() => {
        if (copyStatus === "idle") {
            return undefined;
        }

        const timeout = window.setTimeout(() => {
            setCopyStatus("idle");
        }, 2200);

        return () => window.clearTimeout(timeout);
    }, [copyStatus]);

    const handleCopy = async () => {
        try {
            if (
                !navigator.clipboard ||
                typeof navigator.clipboard.writeText !== "function"
            ) {
                throw new Error("Clipboard unavailable");
            }

            await navigator.clipboard.writeText(code);

            setCopyStatus("success");

        } catch {
            setCopyStatus("error");
        }
    };

    return (
        <div
            className="
                min-w-0 overflow-hidden

                rounded-lg border

                border-slate-200
                bg-slate-50

                dark:border-white/[0.08]
                dark:bg-[#080d15]
            "
        >

            {/* Code toolbar */}

            <div
                className="
                    flex items-center
                    justify-between gap-2

                    border-b
                    border-slate-200/80

                    px-3 py-2

                    dark:border-white/[0.06]
                "
            >
                <div className="flex min-w-0 items-center gap-2">

                    <FileCode2
                        size={14}
                        aria-hidden="true"
                        className="
                            shrink-0 text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <span
                        className="
                            truncate font-mono text-xs

                            text-slate-600
                            dark:text-slate-400
                        "
                    >
                        {title || language || "example"}
                    </span>

                </div>

                <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Kodni nusxalash"
                    className="
                        inline-flex items-center gap-1.5

                        rounded-md px-2 py-1

                        text-xs

                        text-slate-500

                        hover:bg-slate-200/80

                        dark:text-slate-400
                        dark:hover:bg-white/[0.06]

                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    {copyStatus === "success" ? (
                        <Check
                            size={14}
                            className="text-emerald-500"
                        />
                    ) : (
                        <Copy size={14} />
                    )}

                    {copyStatus === "success"
                        ? "Nusxalandi"
                        : "Copy"}

                </button>

            </div>

            <pre
                tabIndex={0}
                className="
                    max-h-[480px]

                    overflow-auto

                    p-4

                    text-xs leading-relaxed
                    font-mono

                    text-slate-800
                    dark:text-slate-200

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-cyan-500

                    sm:text-sm
                "
            >
                <code>{code}</code>
            </pre>

            <span
                className="sr-only"
                role="status"
            >
                {copyStatus === "success"
                    ? "Kod nusxalandi"
                    : ""}
            </span>

            {copyStatus === "error" && (
                <p
                    role="alert"
                    className="
                        border-t border-red-200

                        px-3 py-2

                        text-xs text-red-600

                        dark:border-red-500/15
                        dark:text-red-400
                    "
                >
                    Nusxalash imkoni bo‘lmadi.
                    Kodni belgilab qo‘lda nusxalang.
                </p>
            )}

        </div>
    );
});


// =========================================================
// ASSIGNMENT DESCRIPTION
// =========================================================

const AssignmentDescription = memo(
    function AssignmentDescription({
        description,
    }) {
        const blocks = useMemo(
            () => parseMarkdownBlocks(description),
            [description]
        );

        if (!blocks.length) {
            return (
                <p className="text-sm text-slate-500">
                    Topshiriq sharti kiritilmagan.
                </p>
            );
        }

        return (
            <div
                className="
                    min-w-0 space-y-4

                    break-words

                    text-sm leading-relaxed

                    text-slate-700
                    dark:text-slate-300
                "
            >
                {blocks.map((block, index) => {

                    if (block.type === "heading") {
                        const Heading =
                            block.level <= 2
                                ? "h2"
                                : block.level === 3
                                    ? "h3"
                                    : "h4";

                        return (
                            <Heading
                                key={index}
                                className={`
                                    font-bold

                                    text-slate-900
                                    dark:text-slate-100

                                    ${
                                        block.level <= 2
                                            ? "text-lg"
                                            : "text-base"
                                    }
                                `}
                            >
                                {renderInlineMarkdown(
                                    block.content
                                )}
                            </Heading>
                        );
                    }

                    if (block.type === "code") {
                        return (
                            <CodeBlock
                                key={index}
                                code={block.content}
                                language={block.language}
                            />
                        );
                    }

                    if (block.type === "divider") {
                        return (
                            <hr
                                key={index}
                                className="
                                    border-slate-200
                                    dark:border-white/[0.08]
                                "
                            />
                        );
                    }

                    if (
                        block.type === "ordered" ||
                        block.type === "unordered"
                    ) {
                        const ordered =
                            block.type === "ordered";

                        const List = ordered ? "ol" : "ul";

                        return (
                            <List
                                key={index}
                                start={
                                    ordered
                                        ? block.start
                                        : undefined
                                }
                                className={`
                                    space-y-1.5 pl-5

                                    marker:text-cyan-600

                                    dark:marker:text-cyan-400

                                    ${
                                        ordered
                                            ? "list-decimal"
                                            : "list-disc"
                                    }
                                `}
                            >
                                {block.items.map(
                                    (item, itemIndex) => (
                                        <li key={itemIndex}>
                                            {renderInlineMarkdown(item)}
                                        </li>
                                    )
                                )}
                            </List>
                        );
                    }

                    return (
                        <p key={index}>
                            {renderInlineMarkdown(
                                block.content
                            )}
                        </p>
                    );
                })}
            </div>
        );
    }
);


// =========================================================
// BREADCRUMB
// =========================================================

const AssignmentBreadcrumb = memo(
    function AssignmentBreadcrumb({
        missionId,
    }) {
        return (
            <nav
                aria-label="Sahifa navigatsiyasi"
                className="
                    flex flex-wrap
                    items-center gap-2

                    py-1

                    text-xs

                    text-slate-500
                    dark:text-slate-400
                "
            >
                <Link
                    to="/assignments"
                    className="
                        inline-flex items-center gap-1.5

                        rounded-md

                        hover:text-cyan-700
                        dark:hover:text-cyan-400

                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    <ArrowLeft
                        size={15}
                        aria-hidden="true"
                    />

                    Assignments
                </Link>

                <ChevronRight
                    size={13}
                    aria-hidden="true"
                />

                <span
                    aria-current="page"
                    className="
                        font-mono

                        text-slate-800
                        dark:text-slate-200
                    "
                >
                    {missionId
                        ? `Mission #${missionId}`
                        : "Detail"}
                </span>

            </nav>
        );
    }
);


// =========================================================
// MISSION HEADER
// =========================================================

const AssignmentDetailHeader = memo(
    function AssignmentDetailHeader({
        assignment,
    }) {
        const missionId =
            formatAssignmentMissionId(assignment.id);

        const language =
            getAssignmentCatalogName(
                assignment.language
            );

        const topic =
            getAssignmentCatalogName(
                assignment.topic
            );

        const difficulty =
            getAssignmentDifficultyLabel(
                assignment.difficulty,
                assignment.difficulty_display
            );

        const status =
            getAssignmentStatusLabel(
                assignment.status,
                assignment.status_display
            );

        return (
            <header
                className={`
                    relative isolate overflow-hidden

                    p-4 sm:p-5

                    ${PANEL_CLASS}
                `}
            >

                {/* Decorative accent */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        inset-x-0 top-0 h-[2px]

                        bg-gradient-to-r
                        from-cyan-500
                        via-indigo-500
                        to-transparent
                    "
                />

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute

                        -right-8 -top-8

                        hidden rotate-12

                        text-cyan-500/[0.05]
                        dark:text-cyan-400/[0.05]

                        md:block
                    "
                >
                    <Terminal
                        size={160}
                        strokeWidth={1}
                    />
                </div>

                <div className="relative space-y-2.5">

                    {/* Mission identifier and difficulty */}

                    <div
                        className="
                            flex flex-wrap
                            items-center
                            justify-between gap-2
                        "
                    >
                        <span
                            className="
                                inline-flex items-center gap-1.5

                                font-mono text-[10px]

                                tracking-widest

                                text-cyan-700
                                dark:text-cyan-400
                            "
                        >
                            <Terminal
                                size={14}
                                aria-hidden="true"
                            />

                            {missionId
                                ? `FSOCIETY://MISSION_${missionId}`
                                : "FSOCIETY://MISSION"}

                        </span>

                        {difficulty && (
                            <span
                                className={`
                                    rounded-md border

                                    px-2.5 py-1

                                    text-[11px] font-semibold

                                    ${
                                        DIFFICULTY_STYLES[
                                            assignment.difficulty
                                        ] ||
                                        "border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-300"
                                    }
                                `}
                            >
                                {difficulty}
                            </span>
                        )}

                    </div>


                    {/* Assignment title */}

                    <h1
                        className="
                            break-words

                            text-2xl font-bold
                            leading-tight tracking-tight

                            text-slate-950
                            dark:text-white

                            sm:text-3xl
                        "
                    >
                        {assignment.title || "Topshiriq"}
                    </h1>


                    {/* Summary */}

                    {assignment.summary && (
                        <p
                            className="
                                max-w-3xl break-words

                                text-sm leading-relaxed

                                text-slate-600
                                dark:text-slate-400
                            "
                        >
                            {assignment.summary}
                        </p>
                    )}


                    {/* Language, topic and status */}

                    <div
                        className="
                            flex flex-wrap
                            items-center gap-x-4 gap-y-2

                            pt-1

                            text-xs
                        "
                    >

                        {language && (
                            <span
                                className="
                                    inline-flex items-center gap-1.5

                                    text-cyan-700
                                    dark:text-cyan-300
                                "
                            >
                                <Code2
                                    size={15}
                                    aria-hidden="true"
                                />

                                {language}
                            </span>
                        )}

                        {topic && (
                            <span
                                className="
                                    inline-flex items-center gap-1.5

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                <BookOpen
                                    size={14}
                                    aria-hidden="true"
                                />

                                {topic}
                            </span>
                        )}

                        {status && (
                            <span
                                className={`
                                    inline-flex items-center gap-1.5

                                    ${
                                        STATUS_STYLES[
                                            assignment.status
                                        ] ||
                                        "text-slate-500 dark:text-slate-400"
                                    }
                                `}
                            >
                                <span
                                    aria-hidden="true"
                                    className="
                                        h-1.5 w-1.5
                                        rounded-full
                                        bg-current
                                    "
                                />

                                {status}
                            </span>
                        )}

                    </div>

                </div>

            </header>
        );
    }
);


// =========================================================
// DESCRIPTION / STARTER CODE TABS
// =========================================================

function AssignmentContentPanel({
    assignment,
}) {
    const [activeTab, setActiveTab] =
        useState("description");

    const descriptionId = useId();
    const codeId = useId();

    const hasStarterCode =
        typeof assignment.starter_code === "string" &&
        assignment.starter_code.trim().length > 0;

    const showCode =
        activeTab === "code" &&
        hasStarterCode;

    const tabClass = (active) => `
        inline-flex min-h-[38px]

        items-center justify-center gap-1.5

        rounded-lg px-3 py-2

        text-xs font-medium

        transition-colors

        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-cyan-500

        motion-reduce:transition-none

        ${
            active
                ? `
                    bg-cyan-50
                    text-cyan-700

                    dark:bg-cyan-500/10
                    dark:text-cyan-300
                `
                : `
                    text-slate-500

                    hover:bg-slate-100
                    hover:text-slate-800

                    dark:text-slate-400
                    dark:hover:bg-white/[0.05]
                `
        }
    `;

    return (
        <section className={PANEL_CLASS}>

            {/* Tab controls */}

            <div
                role="group"
                aria-label="Topshiriq mazmuni"
                className="
                    flex flex-wrap gap-1.5

                    border-b border-slate-200/80

                    p-2

                    dark:border-white/[0.06]
                "
            >

                <button
                    type="button"
                    aria-pressed={!showCode}
                    aria-controls={descriptionId}
                    onClick={() =>
                        setActiveTab("description")
                    }
                    className={tabClass(!showCode)}
                >
                    <BookOpen
                        size={15}
                        aria-hidden="true"
                    />

                    Topshiriq sharti
                </button>

                {hasStarterCode && (
                    <button
                        type="button"
                        aria-pressed={showCode}
                        aria-controls={codeId}
                        onClick={() =>
                            setActiveTab("code")
                        }
                        className={tabClass(showCode)}
                    >
                        <FileCode2
                            size={15}
                            aria-hidden="true"
                        />

                        Starter Code
                    </button>
                )}

            </div>


            {/* Description */}

            <div
                id={descriptionId}
                hidden={showCode}
                className="p-4 sm:p-5"
            >
                <AssignmentDescription
                    description={assignment.description}
                />
            </div>


            {/* Starter code */}

            {hasStarterCode && (
                <div
                    id={codeId}
                    hidden={!showCode}
                    className="space-y-3 p-4 sm:p-5"
                >
                    <p
                        className="
                            text-sm leading-relaxed

                            text-slate-600
                            dark:text-slate-400
                        "
                    >
                        Mentor taqdim etgan boshlang‘ich kod.
                        Kodni nusxalab, topshiriq shartiga
                        muvofiq davom ettirishingiz mumkin.
                    </p>

                    <CodeBlock
                        code={assignment.starter_code}
                        language={
                            getAssignmentCatalogName(
                                assignment.language
                            )
                        }
                        title="starter_code"
                    />

                </div>
            )}

        </section>
    );
}


// =========================================================
// SIDEBAR INFORMATION ITEM
// =========================================================

const InformationItem = memo(
    function InformationItem({
        Icon,
        label,
        value,
        valueClassName = "",
    }) {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return null;
        }

        return (
            <div
                className="
                    flex min-w-0
                    items-start gap-2.5
                "
            >
                <div
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center

                        rounded-lg

                        bg-slate-100

                        text-slate-500

                        dark:bg-white/[0.04]
                        dark:text-slate-400
                    "
                >
                    <Icon
                        size={17}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">

                    <p
                        className="
                            text-[10px] font-medium

                            uppercase tracking-wider

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {label}
                    </p>

                    <div
                        className={`
                            mt-1 break-words

                            text-sm font-semibold

                            text-slate-800
                            dark:text-slate-200

                            ${valueClassName}
                        `}
                    >
                        {value}
                    </div>

                </div>

            </div>
        );
    }
);


// =========================================================
// MISSION SIDEBAR
// =========================================================

const AssignmentSidebar = memo(
    function AssignmentSidebar({
        assignment,
    }) {
        const mentor =
            getAssignmentMentorUsername(
                assignment
            );

        const reward =
            formatAssignmentReward(
                assignment.reward_coins
            );

        const deadline =
            formatAssignmentDeadline(
                assignment.deadline
            );

        const attempts =
            getAssignmentAttemptInformation(
                assignment
            );

        const availability =
            getAssignmentAvailability(
                assignment
            );

        const requiresComments =
            typeof assignment.require_comments === "boolean"
                ? (
                    assignment.require_comments
                        ? "Majburiy"
                        : "Ixtiyoriy"
                )
                : null;

        const resubmission =
            typeof assignment.allow_resubmission === "boolean"
                ? (
                    assignment.allow_resubmission
                        ? "Ruxsat berilgan"
                        : "Ruxsat berilmagan"
                )
                : null;

        return (
            <aside className="min-w-0 space-y-3">

                {/* =====================================
                    REWARD PANEL
                ===================================== */}

                {reward !== null && (
                    <section
                        className={`
                            relative overflow-hidden

                            p-4

                            ${PANEL_CLASS}
                        `}
                    >

                        <div
                            aria-hidden="true"
                            className="
                                pointer-events-none absolute

                                -right-8 -top-8

                                h-32 w-32 rounded-full

                                bg-amber-400/10 blur-2xl
                            "
                        />

                        <div className="relative">

                            <p
                                className="
                                    font-mono text-[10px]

                                    tracking-widest

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                MISSION REWARD
                            </p>

                            <div
                                className="
                                    mt-2 flex items-center gap-2

                                    text-amber-600
                                    dark:text-amber-400
                                "
                            >
                                <Coins
                                    size={28}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />

                                <span
                                    className="
                                        text-3xl font-bold
                                        tracking-tight
                                    "
                                >
                                    {reward}

                                    <span className="ml-1 text-base">
                                        FC
                                    </span>

                                </span>

                            </div>

                            <p
                                className="
                                    mt-1.5

                                    text-xs leading-relaxed

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                Maksimal mukofot.
                                Mentor yechimni tasdiqlagandan
                                keyin beriladi.
                            </p>

                        </div>

                    </section>
                )}


                {/* =====================================
                    ASSIGNMENT INFORMATION
                ===================================== */}

                <section
                    className={`
                        space-y-4 p-4

                        ${PANEL_CLASS}
                    `}
                >
                    <div className="flex items-center gap-2">

                        <ClipboardList
                            size={17}
                            aria-hidden="true"
                            className="
                                text-cyan-600
                                dark:text-cyan-400
                            "
                        />

                        <h2
                            className="
                                text-sm font-bold

                                text-slate-900
                                dark:text-slate-100
                            "
                        >
                            Topshiriq ma’lumotlari
                        </h2>

                    </div>


                    <InformationItem
                        Icon={UserRound}
                        label="Mentor"
                        value={
                            mentor ? `@${mentor}` : null
                        }
                    />


                    <InformationItem
                        Icon={Clock3}
                        label="Yakuniy muddat"
                        value={
                            deadline
                                ? deadline.full
                                : assignment.deadline === null
                                    ? "Muddat belgilanmagan"
                                    : null
                        }
                    />


                    <InformationItem
                        Icon={Layers3}
                        label="Maksimal urinishlar"
                        value={attempts?.label}
                    />


                    <InformationItem
                        Icon={Repeat2}
                        label="Qayta topshirish"
                        value={resubmission}
                    />


                    <InformationItem
                        Icon={MessageSquareText}
                        label="Kod commentlari"
                        value={requiresComments}
                    />

                </section>


                {/* =====================================
                    SUBMISSION AVAILABILITY
                ===================================== */}

                <section
                    className={`
                        space-y-3 p-4

                        ${PANEL_CLASS}
                    `}
                >
                    <div
                        className={`
                            flex items-start gap-2

                            rounded-lg p-3

                            text-xs leading-relaxed

                            ${
                                availability.available === true
                                    ? `
                                        bg-emerald-50
                                        text-emerald-700

                                        dark:bg-emerald-500/10
                                        dark:text-emerald-300
                                    `
                                    : `
                                        bg-slate-100
                                        text-slate-600

                                        dark:bg-white/[0.04]
                                        dark:text-slate-400
                                    `
                            }
                        `}
                    >
                        {availability.available === true ? (
                            <ShieldCheck
                                size={17}
                                className="shrink-0"
                                aria-hidden="true"
                            />
                        ) : (
                            <Lock
                                size={16}
                                className="shrink-0"
                                aria-hidden="true"
                            />
                        )}

                        {availability.label}

                    </div>


                    {/* Workspace is not registered yet. */}

                    <button
                        type="button"
                        disabled
                        className="
                            flex min-h-[42px] w-full

                            cursor-not-allowed

                            items-center justify-center gap-2

                            rounded-lg border

                            border-slate-200
                            bg-slate-100

                            px-3 py-2

                            text-xs font-semibold

                            text-slate-500

                            dark:border-white/[0.06]
                            dark:bg-white/[0.035]
                            dark:text-slate-400
                        "
                    >
                        <Lock
                            size={15}
                            aria-hidden="true"
                        />

                        Kod muharriri hali ulanmagan

                    </button>

                    <p
                        className="
                            text-center text-[11px]
                            leading-relaxed

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        Kod yozish va topshirish imkoniyati
                        workspace integratsiyasidan keyin
                        faollashadi.
                    </p>

                </section>


                {/* =====================================
                    MENTOR REVIEW INFORMATION
                ===================================== */}

                <div
                    className="
                        flex items-start gap-2.5

                        rounded-xl border

                        border-indigo-200/80
                        bg-indigo-50/80

                        p-3

                        dark:border-indigo-500/15
                        dark:bg-indigo-500/[0.06]
                    "
                >
                    <GraduationCap
                        size={19}
                        className="
                            shrink-0

                            text-indigo-600
                            dark:text-indigo-400
                        "
                        aria-hidden="true"
                    />

                    <p
                        className="
                            text-xs leading-relaxed

                            text-indigo-700
                            dark:text-indigo-300
                        "
                    >
                        Yechimingiz mentor tomonidan
                        tekshiriladi va baholanadi.
                        Kodingiz boshqa o‘quvchilarga
                        ko‘rinmaydi.
                    </p>

                </div>

            </aside>
        );
    }
);


// =========================================================
// DETAIL SKELETON
// =========================================================

const SkeletonBlock = ({
    className = "",
}) => (
    <div
        aria-hidden="true"
        className={`
            rounded-md
            bg-slate-200/80

            dark:bg-white/[0.07]

            ${className}
        `}
    />
);

const AssignmentDetailSkeleton = memo(
    function AssignmentDetailSkeleton() {
        return (
            <main
                className={PAGE_CLASS}
                aria-busy="true"
            >
                <AssignmentBreadcrumb />

                <div
                    role="status"
                    aria-label="Topshiriq yuklanmoqda"
                    className="
                        space-y-3

                        motion-safe:animate-pulse
                    "
                >
                    <span className="sr-only">
                        Topshiriq yuklanmoqda...
                    </span>

                    <div
                        className={`
                            space-y-3 p-4

                            sm:p-5

                            ${PANEL_CLASS}
                        `}
                    >
                        <SkeletonBlock className="h-3 w-40" />

                        <SkeletonBlock className="h-8 w-3/5" />

                        <SkeletonBlock className="h-4 w-4/5" />

                        <SkeletonBlock className="h-3 w-1/3" />
                    </div>

                    <div
                        className="
                            grid grid-cols-1 gap-3

                            lg:grid-cols-[minmax(0,1fr)_320px]

                            xl:grid-cols-[minmax(0,1fr)_340px]
                        "
                    >
                        <div className={`${PANEL_CLASS} p-4 space-y-4`}>

                            <SkeletonBlock className="h-9 w-48" />

                            <SkeletonBlock className="h-6 w-1/2" />

                            {Array.from(
                                { length: 5 },
                                (_, index) => (
                                    <SkeletonBlock
                                        key={index}
                                        className={
                                            index === 4
                                                ? "h-3 w-3/5"
                                                : "h-3 w-full"
                                        }
                                    />
                                )
                            )}

                            <SkeletonBlock className="h-28 w-full" />

                        </div>

                        <div className="space-y-3">

                            <div className={`${PANEL_CLASS} p-4 space-y-3`}>

                                <SkeletonBlock className="h-3 w-24" />

                                <SkeletonBlock className="h-8 w-28" />

                                <SkeletonBlock className="h-3 w-full" />

                            </div>

                            <div className={`${PANEL_CLASS} p-4 space-y-4`}>

                                {Array.from(
                                    { length: 5 },
                                    (_, index) => (
                                        <div
                                            key={index}
                                            className="
                                                flex items-center gap-3
                                            "
                                        >
                                            <SkeletonBlock className="h-9 w-9 shrink-0" />

                                            <div className="flex-1 space-y-2">

                                                <SkeletonBlock className="h-2.5 w-20" />

                                                <SkeletonBlock className="h-4 w-3/4" />

                                            </div>

                                        </div>
                                    )
                                )}

                            </div>

                            <div className={`${PANEL_CLASS} p-4 space-y-3`}>

                                <SkeletonBlock className="h-12 w-full" />

                                <SkeletonBlock className="h-10 w-full" />

                            </div>

                        </div>

                    </div>

                </div>

            </main>
        );
    }
);


// =========================================================
// DETAIL ERROR STATE
// =========================================================

const AssignmentDetailError = ({
    error,
    invalidSlug = false,
    onRetry,
}) => {
    const isNotFound =
        invalidSlug ||
        error?.status === 404 ||
        error?.isNotFound === true;

    const isForbidden =
        error?.status === 403 ||
        error?.isForbidden === true;

    const title = isNotFound
        ? "Topshiriq topilmadi"
        : isForbidden
            ? "Kirishga ruxsat yo‘q"
            : "Topshiriq yuklanmadi";

    const message = isNotFound || isForbidden
        ? "Topshiriq mavjud emas yoki uni ko‘rish huquqingiz yo‘q."
        : getAssignmentText(error?.message) ||
          "Topshiriqni yuklashda xatolik yuz berdi.";

    return (
        <main className={PAGE_CLASS}>

            <AssignmentBreadcrumb />

            <section
                role="alert"
                className={`
                    flex min-h-[220px]

                    flex-col
                    items-center justify-center

                    px-5 py-7

                    text-center

                    ${PANEL_CLASS}
                `}
            >
                <div
                    className="
                        mb-3 flex h-12 w-12

                        items-center justify-center

                        rounded-xl

                        bg-red-50
                        text-red-600

                        dark:bg-red-500/10
                        dark:text-red-400
                    "
                >
                    <AlertCircle
                        size={25}
                        aria-hidden="true"
                    />
                </div>

                <h1
                    className="
                        text-lg font-bold

                        text-slate-900
                        dark:text-slate-100
                    "
                >
                    {title}
                </h1>

                <p
                    className="
                        mt-2 max-w-md break-words

                        text-sm

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {message}
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">

                    <Link
                        to="/assignments"
                        className={BUTTON_CLASS}
                    >
                        <ArrowLeft
                            size={15}
                            aria-hidden="true"
                        />

                        Topshiriqlar
                    </Link>

                    {!invalidSlug &&
                        !isNotFound &&
                        !isForbidden &&
                        onRetry && (
                            <button
                                type="button"
                                onClick={onRetry}
                                className="
                                    inline-flex items-center gap-2

                                    rounded-lg bg-cyan-600

                                    px-3 py-2

                                    text-xs font-semibold
                                    text-white

                                    hover:bg-cyan-700

                                    focus-visible:ring-2
                                    focus-visible:ring-cyan-500
                                "
                            >
                                <RefreshCw
                                    size={14}
                                    aria-hidden="true"
                                />

                                Qayta urinish
                            </button>
                        )}

                </div>

            </section>

        </main>
    );
};


// =========================================================
// AUTHENTICATED DETAIL CONTENT
// =========================================================

function AssignmentDetailContent({
    slug,
    userId,
}) {
    const dispatch = useDispatch();

    const detailState = useSelector(
        selectAssignmentDetailState
    );

    const assignment = useSelector(
        selectAssignmentDetail
    );

    const [refreshVersion, setRefreshVersion] =
        useState(0);

    // Fetch only the currently requested assignment.

    useEffect(() => {
        const request = dispatch(
            fetchAssignmentDetail(slug)
        );

        return () => {
            request.abort();
        };
    }, [
        dispatch,
        slug,
        userId,
        refreshVersion,
    ]);

    // Prevent displaying another assignment's data.

    const matchesSlug =
        detailState?.slug === slug;

    const isLoading =
        !matchesSlug ||
        detailState?.status === IDLE ||
        detailState?.status === LOADING;

    const isError =
        matchesSlug &&
        detailState?.status === FAILED;

    const isLoaded =
        matchesSlug &&
        detailState?.status === SUCCEEDED;


    // Loading.

    if (isLoading) {
        return <AssignmentDetailSkeleton />;
    }


    // Request error.

    if (isError) {
        return (
            <AssignmentDetailError
                error={detailState.error}
                onRetry={() =>
                    setRefreshVersion(
                        (version) => version + 1
                    )
                }
            />
        );
    }


    // Invalid or unexpected API response.

    if (
        !isLoaded ||
        !assignment ||
        typeof assignment !== "object" ||
        Array.isArray(assignment) ||
        assignment.slug !== slug
    ) {
        return (
            <AssignmentDetailError
                error={{
                    message:
                        "Backenddan topshiriq ma’lumotlari noto‘g‘ri qaytdi.",
                }}
                onRetry={() =>
                    setRefreshVersion(
                        (version) => version + 1
                    )
                }
            />
        );
    }


    // Main detail page.

    return (
        <main className={PAGE_CLASS}>

            <AssignmentBreadcrumb
                missionId={
                    formatAssignmentMissionId(
                        assignment.id
                    )
                }
            />

            <AssignmentDetailHeader
                assignment={assignment}
            />

            <div
                className="
                    grid grid-cols-1 gap-3

                    items-start

                    lg:grid-cols-[minmax(0,1fr)_320px]

                    xl:grid-cols-[minmax(0,1fr)_340px]
                "
            >

                <AssignmentContentPanel
                    key={assignment.slug}
                    assignment={assignment}
                />

                <AssignmentSidebar
                    assignment={assignment}
                />

            </div>

        </main>
    );
}


// =========================================================
// ASSIGNMENT DETAIL PAGE
// =========================================================

function AssignmentDetailPage() {
    const { slug } = useParams();

    const {
        user,
        isLoggedIn,
        isLoading,
    } = useSelector(
        (state) => state.auth
    );

    const userId =
        user?.id ??
        user?.pk ??
        null;


    // Validate route parameter before an API request.

    if (!isValidAssignmentSlug(slug)) {
        return (
            <AssignmentDetailError
                invalidSlug
            />
        );
    }


    // Authentication guard.

    if (
        isLoggedIn !== true ||
        isLoading !== false ||
        userId === null
    ) {
        return (
            <AssignmentDetailSkeleton />
        );
    }


    // Remount local state when the account or slug changes.

    return (
        <AssignmentDetailContent
            key={`${userId}:${slug}`}
            userId={String(userId)}
            slug={slug}
        />
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default AssignmentDetailPage;
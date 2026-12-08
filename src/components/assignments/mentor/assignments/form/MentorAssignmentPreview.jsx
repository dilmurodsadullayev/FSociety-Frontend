
// src/components/assignments/mentor/assignments/form/MentorAssignmentPreview.jsx

import React, {
    memo,
    useId,
    useMemo,
} from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
    AlertCircle,
    Bell,
    BellOff,
    BookOpen,
    CalendarClock,
    CheckCircle2,
    ClipboardList,
    Code2,
    Coins,
    Eye,
    FileCode2,
    FileText,
    Globe,
    GraduationCap,
    Infinity as InfinityIcon,
    Info,
    MessageSquareCode,
    RefreshCw,
    Send,
    ShieldCheck,
    Target,
    Users,
    XCircle,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT PREVIEW
// =========================================================
//
// Features:
//
// - Live assignment preview
// - Topic and language resolution
// - Difficulty indicator
// - FCoin reward
// - Deadline formatting
// - Safe Markdown rendering
// - Starter code preview
// - Submission rules
// - Audience information
// - Notification settings
// - Publication readiness hints
// - Responsive design
// - Dark / light mode
//
// This component does not:
//
// - Execute code
// - Send notifications
// - Send API requests
// - Modify form state
// - Publish assignments
//
// =========================================================


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0 rounded-2xl border

    border-slate-200/90
    bg-white/95

    p-3 shadow-sm

    sm:p-5

    dark:border-white/[0.08]
    dark:bg-[#101720]/95
`;

const SECTION_CLASS = `
    min-w-0 overflow-hidden

    rounded-xl border

    border-slate-200

    bg-white/70

    dark:border-white/[0.08]
    dark:bg-white/[0.015]
`;

const SECTION_HEADER_CLASS = `
    flex items-center gap-2

    border-b border-slate-200

    px-3 py-3

    text-xs font-bold

    text-slate-800

    sm:px-4

    dark:border-white/[0.08]
    dark:text-slate-200
`;


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = Object.freeze({

    easy: {
        label: "Oson",

        className: `
            border-emerald-200
            bg-emerald-50
            text-emerald-700

            dark:border-emerald-400/15
            dark:bg-emerald-400/10
            dark:text-emerald-300
        `,
    },

    medium: {
        label: "O‘rta",

        className: `
            border-amber-200
            bg-amber-50
            text-amber-700

            dark:border-amber-400/15
            dark:bg-amber-400/10
            dark:text-amber-300
        `,
    },

    hard: {
        label: "Qiyin",

        className: `
            border-rose-200
            bg-rose-50
            text-rose-700

            dark:border-rose-400/15
            dark:bg-rose-400/10
            dark:text-rose-300
        `,
    },

});


const UNKNOWN_DIFFICULTY = {

    label: "Belgilanmagan",

    className: `
        border-slate-200
        bg-slate-100
        text-slate-600

        dark:border-white/10
        dark:bg-white/[0.05]
        dark:text-slate-400
    `,
};


// =========================================================
// HELPERS
// =========================================================

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";


const getCatalogId = (value) => {

    const id =
        value &&
        typeof value === "object"

            ? value.id ?? value.pk

            : value;

    if (
        typeof id === "number" &&
        Number.isSafeInteger(id) &&
        id > 0
    ) {
        return String(id);
    }

    if (
        typeof id === "string" &&
        /^[1-9]\d*$/.test(id.trim())
    ) {
        return id.trim();
    }

    return null;
};


const getCatalogName = (
    value,
    catalog,
    fallback
) => {

    const id =
        getCatalogId(value);

    const item =
        id &&
        Array.isArray(catalog)

            ? catalog.find(
                (entry) =>
                    getCatalogId(entry) === id
            )

            : null;

    const resolved =
        item ?? value;

    if (
        resolved &&
        typeof resolved === "object"
    ) {

        return (
            normalizeText(resolved.name) ||
            normalizeText(resolved.title) ||
            normalizeText(resolved.label) ||
            fallback
        );
    }

    if (
        typeof resolved === "string" &&
        !getCatalogId(resolved)
    ) {
        return (
            normalizeText(resolved) ||
            fallback
        );
    }

    return fallback;
};


const getDifficulty = (value) => {

    if (
        Object.prototype.hasOwnProperty.call(
            DIFFICULTY_CONFIG,
            value
        )
    ) {
        return DIFFICULTY_CONFIG[value];
    }

    return UNKNOWN_DIFFICULTY;
};


const getReward = (value) => {

    if (
        value === "" ||
        value === null ||
        value === undefined
    ) {
        return null;
    }

    const number =
        Number(value);

    return (
        Number.isSafeInteger(number) &&
        number >= 0
    )
        ? number
        : null;
};


const getSelectedStudentCount = (students) => {

    if (!Array.isArray(students)) {
        return 0;
    }

    return new Set(

        students
            .map(getCatalogId)
            .filter(Boolean)

    ).size;
};


const getAttemptsLabel = (
    allowResubmission,
    maxAttempts
) => {

    if (!allowResubmission) {
        return "1 ta urinish";
    }

    if (
        maxAttempts === null ||
        maxAttempts === undefined ||
        maxAttempts === ""
    ) {
        return "Cheklanmagan";
    }

    const value =
        Number(maxAttempts);

    if (
        !Number.isSafeInteger(value) ||
        value < 1
    ) {
        return "Noto‘g‘ri qiymat";
    }

    return `${value} ta urinish`;
};


// =========================================================
// DATE FORMATTER
// =========================================================

const dateFormatter =
    new Intl.DateTimeFormat(
        "uz-UZ",
        {
            timeZone: "Asia/Tashkent",

            day: "2-digit",
            month: "long",
            year: "numeric",

            hour: "2-digit",
            minute: "2-digit",

            hourCycle: "h23",
        }
    );


const getDeadline = (value) => {

    if (!value) {

        return {
            label: "Muddatsiz",
            invalid: false,
            expired: false,
        };
    }

    const date =
        new Date(value);

    if (
        !Number.isFinite(date.getTime())
    ) {

        return {
            label: "Noto‘g‘ri sana",
            invalid: true,
            expired: false,
        };
    }

    return {

        label:
            dateFormatter.format(date),

        invalid: false,

        expired:
            date.getTime() <= Date.now(),
    };
};


// =========================================================
// SAFE MARKDOWN COMPONENTS
// =========================================================
//
// HTML is not executed.
// Raw HTML is skipped.
// External images are disabled.
// Markdown links are displayed as non-interactive text.
//
// =========================================================

const MARKDOWN_COMPONENTS = {

    h1: ({ children }) => (
        <h3
            className="
                mt-5 first:mt-0

                break-words

                text-lg font-bold

                text-slate-900

                dark:text-white
            "
        >
            {children}
        </h3>
    ),

    h2: ({ children }) => (
        <h4
            className="
                mt-5 first:mt-0

                break-words

                border-l-2
                border-cyan-500

                pl-3

                text-base font-bold

                text-slate-900

                dark:text-slate-100
            "
        >
            {children}
        </h4>
    ),

    h3: ({ children }) => (
        <h5
            className="
                mt-4 first:mt-0

                break-words

                text-sm font-bold

                text-cyan-700

                dark:text-cyan-300
            "
        >
            {children}
        </h5>
    ),

    h4: ({ children }) => (
        <h6
            className="
                mt-4 first:mt-0

                break-words

                text-sm font-semibold

                text-slate-800

                dark:text-slate-200
            "
        >
            {children}
        </h6>
    ),

    h5: ({ children }) => (
        <p className="mt-3 break-words font-bold">
            {children}
        </p>
    ),

    h6: ({ children }) => (
        <p className="mt-3 break-words font-semibold">
            {children}
        </p>
    ),

    p: ({ children }) => (
        <p
            className="
                break-words

                text-sm leading-7

                text-slate-700

                dark:text-slate-300
            "
        >
            {children}
        </p>
    ),

    strong: ({ children }) => (
        <strong
            className="
                font-bold

                text-slate-900

                dark:text-slate-100
            "
        >
            {children}
        </strong>
    ),

    ul: ({ children }) => (
        <ul
            className="
                list-disc space-y-1.5

                pl-5

                marker:text-cyan-500
            "
        >
            {children}
        </ul>
    ),

    ol: ({ children, start }) => (
        <ol
            start={start}

            className="
                list-decimal space-y-1.5

                pl-5

                marker:font-semibold
                marker:text-cyan-500
            "
        >
            {children}
        </ol>
    ),

    li: ({ children }) => (
        <li
            className="
                break-words

                pl-1

                text-sm leading-7

                text-slate-700

                dark:text-slate-300
            "
        >
            {children}
        </li>
    ),

    blockquote: ({ children }) => (
        <blockquote
            className="
                rounded-r-lg

                border-l-2
                border-cyan-400

                bg-cyan-50/60

                p-3

                dark:bg-cyan-400/[0.045]
            "
        >
            {children}
        </blockquote>
    ),

    pre: ({ children }) => (
        <pre
            tabIndex={0}

            className="
                max-w-full overflow-x-auto

                rounded-xl

                bg-[#111827]

                p-3

                font-mono text-xs

                leading-6

                text-slate-200

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-cyan-500

                sm:p-4
            "
        >
            {children}
        </pre>
    ),

    code: ({ children, className }) => (
        <code
            className={`
                font-mono text-[0.9em]

                ${
                    className?.startsWith("language-")
                        ? className
                        : `
                            rounded

                            bg-slate-500/10

                            px-1 py-0.5

                            text-cyan-700

                            dark:text-cyan-300
                        `
                }
            `}
        >
            {children}
        </code>
    ),

    a: ({ children }) => (
        <span
            className="
                break-words underline

                text-cyan-700

                dark:text-cyan-400
            "
        >
            {children}
        </span>
    ),

    hr: () => (
        <hr
            className="
                border-slate-200

                dark:border-white/[0.08]
            "
        />
    ),

    table: ({ children }) => (
        <div
            className="
                max-w-full overflow-x-auto

                rounded-lg border

                border-slate-200

                dark:border-white/[0.08]
            "
        >

            <table
                className="
                    w-full border-collapse

                    text-left text-xs
                "
            >
                {children}
            </table>

        </div>
    ),

    th: ({ children }) => (
        <th
            className="
                border-b border-slate-200

                bg-slate-100

                px-3 py-2

                font-semibold

                dark:border-white/[0.08]
                dark:bg-white/[0.05]
            "
        >
            {children}
        </th>
    ),

    td: ({ children }) => (
        <td
            className="
                border-b border-slate-200/60

                px-3 py-2

                dark:border-white/[0.06]
            "
        >
            {children}
        </td>
    ),

    input: ({ checked }) => (
        <input
            type="checkbox"

            checked={Boolean(checked)}

            disabled
            readOnly

            aria-label="Markdown vazifa holati"

            className="mr-2 accent-cyan-600"
        />
    ),

};


const MARKDOWN_PLUGINS = [
    remarkGfm,
];


// =========================================================
// PREVIEW SECTION
// =========================================================

const PreviewSection = memo(
    function PreviewSection({

        icon: Icon,

        title,

        children,

        iconClass = "text-cyan-500",

    }) {

        return (
            <section className={SECTION_CLASS}>

                <div className={SECTION_HEADER_CLASS}>

                    <Icon
                        size={17}

                        className={iconClass}

                        aria-hidden="true"
                    />

                    <h3>{title}</h3>

                </div>

                <div className="p-3 sm:p-4">
                    {children}
                </div>

            </section>
        );
    }
);


// =========================================================
// METRIC CARD
// =========================================================

const MetricCard = memo(
    function MetricCard({

        icon: Icon,

        label,

        value,

        accent = "text-cyan-600 dark:text-cyan-400",

        description,

    }) {

        return (
            <div
                className="
                    min-w-0 rounded-xl border

                    border-slate-200

                    bg-white/80

                    p-3

                    dark:border-white/[0.08]
                    dark:bg-white/[0.025]
                "
            >

                <div
                    className="
                        flex items-center gap-2

                        text-[11px] font-medium

                        text-slate-500

                        dark:text-slate-400
                    "
                >

                    <Icon
                        size={16}

                        className={`shrink-0 ${accent}`}
                    />

                    {label}

                </div>

                <p
                    className={`
                        mt-2 break-words

                        text-sm font-bold

                        sm:text-base

                        ${accent}
                    `}
                >
                    {value}
                </p>

                {
                    description && (
                        <p
                            className="
                                mt-1

                                text-[10px]

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            {description}
                        </p>
                    )
                }

            </div>
        );
    }
);


// =========================================================
// RULE ROW
// =========================================================

const RuleRow = memo(
    function RuleRow({

        icon: Icon,

        label,
        value,

        enabled,

    }) {

        return (
            <div
                className="
                    flex min-w-0

                    items-start justify-between

                    gap-3

                    rounded-lg border

                    border-slate-200/80

                    bg-slate-50/70

                    p-3

                    dark:border-white/[0.06]
                    dark:bg-white/[0.025]
                "
            >

                <div className="flex min-w-0 items-start gap-2">

                    <Icon
                        size={16}

                        className="
                            mt-0.5 shrink-0

                            text-slate-400
                        "
                    />

                    <span
                        className="
                            break-words

                            text-xs font-medium

                            text-slate-700

                            dark:text-slate-300
                        "
                    >
                        {label}
                    </span>

                </div>

                <div
                    className={`
                        flex max-w-[55%]

                        items-center gap-1.5

                        text-right

                        text-[11px] font-semibold

                        ${
                            enabled === true
                                ? `
                                    text-emerald-600

                                    dark:text-emerald-400
                                `
                                : enabled === false
                                    ? `
                                        text-slate-500

                                        dark:text-slate-400
                                    `
                                    : `
                                        text-cyan-700

                                        dark:text-cyan-300
                                    `
                        }
                    `}
                >

                    {
                        enabled === true && (
                            <CheckCircle2
                                size={14}

                                className="shrink-0"
                            />
                        )
                    }

                    {
                        enabled === false && (
                            <XCircle
                                size={14}

                                className="shrink-0"
                            />
                        )
                    }

                    <span className="break-words">
                        {value}
                    </span>

                </div>

            </div>
        );
    }
);


// =========================================================
// PUBLICATION READINESS
// =========================================================
//
// These checks are only UI hints.
//
// The parent form and Django backend remain
// responsible for complete validation.
//
// =========================================================

const getReadinessIssues = ({
    values,
    deadline,
    selectedCount,
    reward,
}) => {

    const issues = [];

    if (!normalizeText(values?.title)) {

        issues.push(
            "Topshiriq sarlavhasi kiritilmagan."
        );
    }

    if (!getCatalogId(values?.topic)) {

        issues.push(
            "Topshiriq mavzusi tanlanmagan."
        );
    }

    if (!getCatalogId(values?.language)) {

        issues.push(
            "Dasturlash tili tanlanmagan."
        );
    }

    if (!normalizeText(values?.description)) {

        issues.push(
            "Topshiriq sharti kiritilmagan."
        );
    }

    if (
        !Object.prototype.hasOwnProperty.call(
            DIFFICULTY_CONFIG,
            values?.difficulty
        )
    ) {

        issues.push(
            "Qiyinlik darajasi tanlanmagan."
        );
    }

    if (reward === null) {

        issues.push(
            "FCoin mukofoti noto‘g‘ri kiritilgan."
        );
    }

    if (deadline.invalid) {

        issues.push(
            "Topshirish muddati noto‘g‘ri."
        );

    } else if (deadline.expired) {

        issues.push(
            "Topshirish muddati kelajakdagi vaqt bo‘lishi kerak."
        );
    }

    if (
        values?.audience !== "all" &&
        values?.audience !== "selected"
    ) {

        issues.push(
            "Topshiriq auditoriyasi tanlanmagan."
        );
    }

    if (
        values?.audience === "selected" &&
        selectedCount === 0
    ) {

        issues.push(
            "Kamida bitta o‘quvchini tanlang."
        );
    }

    if (
        values?.audience === "all" &&
        selectedCount > 0
    ) {

        issues.push(
            "Ochiq auditoriyada tanlangan o‘quvchilar ro‘yxati bo‘sh bo‘lishi kerak."
        );
    }

    const maxAttempts =
        values?.max_attempts;

    const hasAttemptLimit =
        maxAttempts !== null &&
        maxAttempts !== undefined &&
        maxAttempts !== "";

    if (hasAttemptLimit) {

        const attempts =
            Number(maxAttempts);

        if (
            !Number.isSafeInteger(attempts) ||
            attempts < 1
        ) {

            issues.push(
                "Urinishlar soni musbat butun son bo‘lishi kerak."
            );

        } else if (
            values?.allow_resubmission === false &&
            attempts !== 1
        ) {

            issues.push(
                "Qayta topshirish o‘chirilganda faqat bitta urinish mumkin."
            );
        }
    }

    return issues;
};


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentPreview = memo(
    function MentorAssignmentPreview({

        values = {},

        topics = [],
        languages = [],

    }) {

        const previewId = useId();


        // =================================================
        // BASIC INFORMATION
        // =================================================

        const title =
            normalizeText(values?.title);

        const summary =
            normalizeText(values?.summary);

        const description =
            typeof values?.description === "string"

                ? values.description

                : "";

        const starterCode =
            typeof values?.starter_code === "string"

                ? values.starter_code

                : "";


        // =================================================
        // CATALOG INFORMATION
        // =================================================

        const topic =
            getCatalogName(
                values?.topic,

                topics,

                "Mavzu tanlanmagan"
            );

        const language =
            getCatalogName(
                values?.language,

                languages,

                "Til tanlanmagan"
            );

        const difficulty =
            getDifficulty(
                values?.difficulty
            );


        // =================================================
        // SETTINGS
        // =================================================

        const reward =
            getReward(
                values?.reward_coins ?? 0
            );

        const deadline =
            getDeadline(values?.deadline);

        const requireComments =
            values?.require_comments !== false;

        const allowResubmission =
            values?.allow_resubmission !== false;

        const attemptsLabel =
            getAttemptsLabel(
                allowResubmission,

                values?.max_attempts
            );


        // =================================================
        // AUDIENCE
        // =================================================

        const isAllAudience =
            values?.audience === "all";

        const selectedCount =
            getSelectedStudentCount(
                values?.selected_students
            );

        const audienceLabel =
            isAllAudience
                ? "Barcha mos foydalanuvchilar"
                : values?.audience === "selected"
                    ? `${selectedCount} nafar o‘quvchi`
                    : "Tanlanmagan";


        // =================================================
        // NOTIFICATION SETTINGS
        // =================================================

        const websiteEnabled =
            values?.notify_website !== false;

        const telegramEnabled =
            values?.notify_telegram !== false;


        // =================================================
        // CODE STATISTICS
        // =================================================

        const codeLineCount = useMemo(
            () => {

                if (!starterCode.length) {
                    return 0;
                }

                return starterCode
                    .split(/\r\n|\r|\n/)
                    .length;
            },

            [starterCode]
        );


        // =================================================
        // PUBLICATION READINESS
        // =================================================

        const readinessIssues =
            getReadinessIssues({

                values,
                deadline,
                selectedCount,
                reward,

            });

        const hasIssues =
            readinessIssues.length > 0;


        // =================================================
        // RENDER
        // =================================================

        return (
            <section
                className={PANEL_CLASS}

                aria-labelledby={`${previewId}-title`}
            >

                {/* =====================================
                    PREVIEW HEADER
                ===================================== */}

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

                                bg-cyan-50
                                text-cyan-700

                                dark:bg-cyan-400/10
                                dark:text-cyan-300
                            "
                        >

                            <Eye size={22}/>

                        </div>

                        <div className="min-w-0">

                            <h2
                                id={`${previewId}-title`}

                                className="
                                    text-sm font-bold

                                    text-slate-900

                                    sm:text-base

                                    dark:text-white
                                "
                            >
                                Topshiriqni oldindan ko‘rish
                            </h2>

                            <p
                                className="
                                    mt-1 text-xs

                                    leading-relaxed

                                    text-slate-500

                                    dark:text-slate-400
                                "
                            >
                                E’lon qilishdan oldin barcha
                                ma’lumotlarni tekshiring.
                            </p>

                        </div>

                    </div>

                    <span
                        className="
                            rounded-lg border

                            border-amber-200

                            bg-amber-50

                            px-2.5 py-1.5

                            text-[10px] font-semibold

                            text-amber-700

                            dark:border-amber-400/15
                            dark:bg-amber-400/10
                            dark:text-amber-300
                        "
                    >
                        Qoralama namunasi
                    </span>

                </div>


                {/* =====================================
                    ASSIGNMENT HERO
                ===================================== */}

                <div
                    className="
                        relative isolate

                        mt-5 min-w-0

                        overflow-hidden rounded-xl border

                        border-cyan-200/80

                        bg-gradient-to-br

                        from-cyan-50
                        via-white
                        to-slate-50

                        p-4

                        sm:p-5

                        dark:border-cyan-400/15

                        dark:from-[#142734]
                        dark:via-[#111d29]
                        dark:to-[#101720]
                    "
                >

                    {/* DECORATIVE BACKGROUND */}

                    <div
                        aria-hidden="true"

                        className="
                            pointer-events-none

                            absolute -right-10 -top-16

                            -z-10 h-48 w-48

                            rounded-full

                            bg-cyan-400/10

                            blur-3xl

                            dark:bg-cyan-400/[0.07]
                        "
                    />


                    {/* BRANDING */}

                    <div
                        className="
                            flex flex-wrap

                            items-center justify-between

                            gap-2
                        "
                    >

                        <div
                            className="
                                flex items-center gap-2

                                font-mono text-[10px]

                                font-bold tracking-wider

                                text-cyan-700

                                dark:text-cyan-400
                            "
                        >

                            <Code2 size={17}/>

                            FSOCIETY / CODE LAB

                        </div>

                        <span
                            className="
                                font-mono text-[9px]

                                font-semibold

                                tracking-widest

                                text-slate-400
                            "
                        >
                            PREVIEW
                        </span>

                    </div>


                    {/* TAGS */}

                    <div className="mt-5 flex flex-wrap gap-2">

                        <span
                            className="
                                max-w-full break-words

                                rounded-md border

                                border-slate-200

                                bg-white/80

                                px-2.5 py-1

                                text-[10px] font-semibold

                                text-slate-600

                                dark:border-white/10
                                dark:bg-white/[0.04]
                                dark:text-slate-300
                            "
                        >
                            {topic}
                        </span>

                        <span
                            className={`
                                rounded-md border

                                px-2.5 py-1

                                text-[10px] font-semibold

                                ${difficulty.className}
                            `}
                        >
                            {difficulty.label}
                        </span>

                        <span
                            className="
                                inline-flex max-w-full

                                items-center gap-1.5

                                rounded-md border

                                border-cyan-200

                                bg-cyan-50

                                px-2.5 py-1

                                text-[10px] font-semibold

                                text-cyan-700

                                dark:border-cyan-400/15
                                dark:bg-cyan-400/10
                                dark:text-cyan-300
                            "
                        >

                            <Code2
                                size={12}

                                className="shrink-0"
                            />

                            <span className="break-words">
                                {language}
                            </span>

                        </span>

                    </div>


                    {/* TITLE */}

                    <h2
                        className="
                            mt-4 break-words

                            text-xl font-black

                            leading-tight

                            text-slate-900

                            sm:text-2xl
                            lg:text-3xl

                            dark:text-white
                        "
                    >
                        {
                            title ||
                            "Topshiriq sarlavhasi"
                        }
                    </h2>


                    {/* SUMMARY */}

                    {
                        summary && (
                            <p
                                className="
                                    mt-3 break-words

                                    text-xs leading-relaxed

                                    text-slate-600

                                    sm:text-sm

                                    dark:text-slate-400
                                "
                            >
                                {summary}
                            </p>
                        )
                    }


                    {/* METRICS */}

                    <div
                        className="
                            mt-5 grid

                            grid-cols-1 gap-2.5

                            sm:grid-cols-2
                        "
                    >

                        <MetricCard
                            icon={Coins}

                            label="Maksimal mukofot"

                            value={
                                reward === null

                                    ? "Noto‘g‘ri qiymat"

                                    : `${reward.toLocaleString("uz-UZ")} FCoin`
                            }

                            accent="
                                text-amber-600
                                dark:text-amber-400
                            "

                            description={
                                "Mentor tasdiqlagandan keyin"
                            }
                        />

                        <MetricCard
                            icon={CalendarClock}

                            label="Topshirish muddati"

                            value={deadline.label}

                            accent={
                                deadline.invalid ||
                                deadline.expired

                                    ? `
                                        text-rose-600
                                        dark:text-rose-400
                                    `

                                    : `
                                        text-cyan-700
                                        dark:text-cyan-300
                                    `
                            }

                            description={
                                values?.deadline

                                    ? "Asia/Tashkent — UTC+5"

                                    : "Vaqt chegarasi yo‘q"
                            }
                        />

                    </div>

                </div>


                {/* =====================================
                    PREVIEW CONTENT GRID
                ===================================== */}

                <div
                    className="
                        mt-4 grid

                        grid-cols-1 gap-4

                        items-start

                        xl:grid-cols-[minmax(0,1.6fr)_minmax(260px,1fr)]
                    "
                >

                    {/* LEFT COLUMN */}

                    <div className="min-w-0 space-y-4">

                        {/* DESCRIPTION */}

                        <PreviewSection
                            icon={BookOpen}

                            title="Topshiriq sharti"
                        >

                            {
                                description.trim()
                                    ? (
                                        <div
                                            className="
                                                min-w-0 space-y-4

                                                text-slate-700

                                                dark:text-slate-300
                                            "
                                        >

                                            <ReactMarkdown
                                                remarkPlugins={
                                                    MARKDOWN_PLUGINS
                                                }

                                                components={
                                                    MARKDOWN_COMPONENTS
                                                }

                                                skipHtml

                                                disallowedElements={[
                                                    "img",
                                                ]}
                                            >
                                                {description}
                                            </ReactMarkdown>

                                        </div>
                                    )
                                    : (
                                        <div
                                            className="
                                                flex min-h-[150px]

                                                flex-col items-center

                                                justify-center gap-2

                                                rounded-xl border

                                                border-dashed

                                                border-slate-200

                                                p-4 text-center

                                                dark:border-white/10
                                            "
                                        >

                                            <FileText
                                                size={27}

                                                className="text-slate-400"
                                            />

                                            <p
                                                className="
                                                    text-xs font-semibold

                                                    text-slate-600

                                                    dark:text-slate-400
                                                "
                                            >
                                                Topshiriq sharti mavjud emas
                                            </p>

                                            <p
                                                className="
                                                    text-[11px]

                                                    text-slate-400
                                                "
                                            >
                                                Mazmun bo‘limida
                                                topshiriq shartini kiriting.
                                            </p>

                                        </div>
                                    )
                            }

                        </PreviewSection>


                        {/* STARTER CODE */}

                        <PreviewSection
                            icon={FileCode2}

                            title="Boshlang‘ich kod"

                            iconClass="text-emerald-500"
                        >

                            {
                                starterCode.trim()
                                    ? (
                                        <div
                                            className="
                                                min-w-0 overflow-hidden

                                                rounded-xl

                                                border border-slate-700

                                                bg-[#111827]
                                            "
                                        >

                                            <div
                                                className="
                                                    flex flex-wrap

                                                    items-center justify-between

                                                    gap-2

                                                    border-b border-white/10

                                                    bg-[#182231]

                                                    px-3 py-2.5
                                                "
                                            >

                                                <div
                                                    className="
                                                        flex items-center gap-2

                                                        text-xs font-medium

                                                        text-slate-300
                                                    "
                                                >

                                                    <FileCode2
                                                        size={15}

                                                        className="text-cyan-400"
                                                    />

                                                    {language}

                                                </div>

                                                <span
                                                    className="
                                                        font-mono text-[10px]

                                                        text-slate-400
                                                    "
                                                >
                                                    {codeLineCount} qator
                                                </span>

                                            </div>

                                            <pre
                                                tabIndex={0}

                                                aria-label="Boshlang‘ich kod"

                                                className="
                                                    max-h-[360px]

                                                    overflow-auto

                                                    p-3

                                                    font-mono text-xs

                                                    leading-6

                                                    text-slate-200

                                                    focus-visible:outline-none
                                                    focus-visible:ring-2
                                                    focus-visible:ring-inset
                                                    focus-visible:ring-cyan-500

                                                    sm:p-4
                                                "
                                            >

                                                <code>
                                                    {starterCode}
                                                </code>

                                            </pre>

                                        </div>
                                    )
                                    : (
                                        <div
                                            className="
                                                flex items-start gap-3

                                                rounded-lg

                                                bg-slate-50

                                                p-3

                                                dark:bg-white/[0.025]
                                            "
                                        >

                                            <Code2
                                                size={18}

                                                className="
                                                    shrink-0

                                                    text-slate-400
                                                "
                                            />

                                            <p
                                                className="
                                                    text-xs leading-relaxed

                                                    text-slate-500

                                                    dark:text-slate-400
                                                "
                                            >
                                                Boshlang‘ich kod kiritilmagan.
                                                O‘quvchi topshiriqni bo‘sh
                                                muharrirdan boshlashi mumkin.
                                            </p>

                                        </div>
                                    )
                            }

                        </PreviewSection>

                    </div>


                    {/* RIGHT COLUMN */}

                    <div className="min-w-0 space-y-4">

                        {/* SUBMISSION RULES */}

                        <PreviewSection
                            icon={ClipboardList}

                            title="Topshirish qoidalari"
                        >

                            <div className="space-y-2">

                                <RuleRow
                                    icon={MessageSquareCode}

                                    label="Kod commentlari"

                                    enabled={requireComments}

                                    value={
                                        requireComments

                                            ? "Majburiy"

                                            : "Ixtiyoriy"
                                    }
                                />

                                <RuleRow
                                    icon={RefreshCw}

                                    label="Qayta topshirish"

                                    enabled={allowResubmission}

                                    value={
                                        allowResubmission

                                            ? "Mumkin"

                                            : "Mumkin emas"
                                    }
                                />

                                <RuleRow
                                    icon={
                                        attemptsLabel === "Cheklanmagan"

                                            ? InfinityIcon

                                            : Target
                                    }

                                    label="Maksimal urinishlar"

                                    value={attemptsLabel}
                                />

                            </div>

                        </PreviewSection>


                        {/* AUDIENCE */}

                        <PreviewSection
                            icon={Users}

                            title="Topshiriq auditoriyasi"

                            iconClass="text-violet-500"
                        >

                            <div
                                className="
                                    flex items-start gap-3

                                    rounded-xl

                                    bg-violet-50/70

                                    p-3

                                    dark:bg-violet-400/[0.06]
                                "
                            >

                                {
                                    isAllAudience
                                        ? (
                                            <Globe
                                                size={21}

                                                className="
                                                    shrink-0

                                                    text-violet-600

                                                    dark:text-violet-300
                                                "
                                            />
                                        )
                                        : (
                                            <GraduationCap
                                                size={21}

                                                className="
                                                    shrink-0

                                                    text-violet-600

                                                    dark:text-violet-300
                                                "
                                            />
                                        )
                                }

                                <div className="min-w-0">

                                    <p
                                        className="
                                            break-words

                                            text-xs font-bold

                                            text-violet-800

                                            dark:text-violet-200
                                        "
                                    >
                                        {audienceLabel}
                                    </p>

                                    <p
                                        className="
                                            mt-1

                                            text-[11px]
                                            leading-relaxed

                                            text-violet-700/80

                                            dark:text-violet-300/70
                                        "
                                    >
                                        {
                                            isAllAudience

                                                ? "Topshiriq e’lon qilingach barcha mos foydalanuvchilarga ochiladi."

                                                : values?.audience === "selected"

                                                    ? "Faqat tanlangan o‘quvchilar uchun mo‘ljallangan."

                                                    : "Auditoriya bo‘limida kerakli variantni tanlang."
                                        }
                                    </p>

                                </div>

                            </div>

                        </PreviewSection>


                        {/* NOTIFICATION SETTINGS */}

                        <PreviewSection
                            icon={
                                websiteEnabled ||
                                telegramEnabled

                                    ? Bell

                                    : BellOff
                            }

                            title="Bildirishnomalar"

                            iconClass="text-sky-500"
                        >

                            <div className="space-y-2">

                                <RuleRow
                                    icon={Bell}

                                    label="FSociety"

                                    enabled={websiteEnabled}

                                    value={
                                        websiteEnabled

                                            ? "Yoqilgan"

                                            : "O‘chirilgan"
                                    }
                                />

                                <RuleRow
                                    icon={Send}

                                    label="Telegram"

                                    enabled={telegramEnabled}

                                    value={
                                        telegramEnabled

                                            ? "Yoqilgan"

                                            : "O‘chirilgan"
                                    }
                                />

                            </div>

                        </PreviewSection>


                        {/* PRIVACY INFORMATION */}

                        <div
                            className="
                                flex items-start gap-2.5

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

                                    text-emerald-600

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
                                    Maxfiy topshiriqlar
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
                                    O‘quvchilarning topshirgan
                                    kodlari boshqa o‘quvchilarga
                                    ko‘rsatilmaydi. Ruxsatlar
                                    backend orqali boshqariladi.
                                </p>

                            </div>

                        </div>

                    </div>

                </div>


                {/* =====================================
                    PUBLICATION READINESS
                ===================================== */}

                <section
                    className={`
                        mt-4 rounded-xl border p-3

                        sm:p-4

                        ${
                            hasIssues

                                ? `
                                    border-amber-200
                                    bg-amber-50/60

                                    dark:border-amber-400/15
                                    dark:bg-amber-400/[0.035]
                                `

                                : `
                                    border-emerald-200
                                    bg-emerald-50/60

                                    dark:border-emerald-400/15
                                    dark:bg-emerald-400/[0.035]
                                `
                        }
                    `}
                >

                    <div className="flex items-start gap-3">

                        {
                            hasIssues
                                ? (
                                    <AlertCircle
                                        size={21}

                                        className="
                                            mt-0.5 shrink-0

                                            text-amber-500
                                        "
                                    />
                                )
                                : (
                                    <CheckCircle2
                                        size={21}

                                        className="
                                            mt-0.5 shrink-0

                                            text-emerald-500
                                        "
                                    />
                                )
                        }

                        <div className="min-w-0 flex-1">

                            <h3
                                className={`
                                    text-xs font-bold

                                    ${
                                        hasIssues

                                            ? `
                                                text-amber-800

                                                dark:text-amber-300
                                            `

                                            : `
                                                text-emerald-800

                                                dark:text-emerald-300
                                            `
                                    }
                                `}
                            >
                                {
                                    hasIssues

                                        ? "E’lon qilishdan oldin tekshiring"

                                        : "Asosiy ma’lumotlar kiritilgan"
                                }
                            </h3>

                            {
                                hasIssues
                                    ? (
                                        <ul
                                            className="
                                                mt-3 list-disc

                                                space-y-1.5

                                                pl-4

                                                text-[11px]
                                                leading-relaxed

                                                text-amber-700

                                                dark:text-amber-300
                                            "
                                        >

                                            {
                                                readinessIssues.map(
                                                    (issue) => (
                                                        <li key={issue}>
                                                            {issue}
                                                        </li>
                                                    )
                                                )
                                            }

                                        </ul>
                                    )
                                    : (
                                        <p
                                            className="
                                                mt-1

                                                text-[11px]
                                                leading-relaxed

                                                text-emerald-700

                                                dark:text-emerald-300
                                            "
                                        >
                                            Dastlabki tekshiruvda
                                            majburiy ma’lumotlar mavjud.
                                            Yakuniy tekshiruv
                                            saqlash va e’lon qilish
                                            jarayonida amalga oshiriladi.
                                        </p>
                                    )
                            }

                        </div>

                    </div>

                </section>


                {/* =====================================
                    PREVIEW FOOTER
                ===================================== */}

                <div
                    className="
                        mt-4 flex items-start gap-2

                        text-[11px]

                        leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >

                    <Info
                        size={15}

                        className="mt-0.5 shrink-0"
                    />

                    <p>
                        Bu faqat topshiriqning oldindan
                        ko‘rish rejimi. Topshiriq hali
                        e’lon qilinmagan. Kodlar ishga
                        tushirilmaydi va bildirishnomalar
                        yuborilmaydi.
                    </p>

                </div>

            </section>
        );
    }
);


export default MentorAssignmentPreview;

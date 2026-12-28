import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    BookOpen,
    CheckCircle2,
    CircleDashed,
    Clock3,
    Coins,
    FileCode2,
    FilePenLine,
    GraduationCap,
    History,
    RefreshCw,
    ShieldCheck,
    Target,
    UserRound,
    X,
} from "lucide-react";


// ============================================================
// FSOCIETY — MENTOR STUDENT INSPECTOR
// ============================================================
//
// Responsibilities:
//
// - Selected student information
// - Student profile navigation
// - Assignment completion progress
// - Submission statistics
// - Current assignment page results
// - Assignment navigation
// - Submission review navigation
// - Dark / light mode
// - Responsive inspector panel
//
// No independent API requests.
//
// All information comes from the existing mentor
// dashboard progress matrix response.
//
// ============================================================


// ============================================================
// NUMBER FORMATTERS
// ============================================================

const NUMBER_FORMATTER = new Intl.NumberFormat(
    "uz-UZ"
);

const DECIMAL_FORMATTER = new Intl.NumberFormat(
    "uz-UZ",
    {
        maximumFractionDigits: 1,
    }
);

const DATE_FORMATTER = new Intl.DateTimeFormat(
    "uz-UZ",
    {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    }
);


// ============================================================
// SUBMISSION STATUS CONFIGURATION
// ============================================================

const STATUS_CONFIG = Object.freeze({

    accepted: {
        label: "Tasdiqlangan",

        icon: CheckCircle2,

        className:
            "text-emerald-700 dark:text-emerald-400",

        background:
            "bg-emerald-500/10",
    },

    submitted: {
        label: "Tekshiruvda",

        icon: Clock3,

        className:
            "text-amber-700 dark:text-amber-400",

        background:
            "bg-amber-500/10",
    },

    under_review: {
        label: "Tekshirilmoqda",

        icon: Clock3,

        className:
            "text-amber-700 dark:text-amber-400",

        background:
            "bg-amber-500/10",
    },

    changes_requested: {
        label: "Qayta ishlash",

        icon: RefreshCw,

        className:
            "text-orange-700 dark:text-orange-400",

        background:
            "bg-orange-500/10",
    },

    draft: {
        label: "Qoralama",

        icon: FilePenLine,

        className:
            "text-blue-700 dark:text-blue-400",

        background:
            "bg-blue-500/10",
    },

    not_submitted: {
        label: "Yuborilmagan",

        icon: CircleDashed,

        className:
            "text-slate-600 dark:text-slate-400",

        background:
            "bg-slate-500/10",
    },

    not_assigned: {
        label: "Biriktirilmagan",

        icon: CircleDashed,

        className:
            "text-slate-500 dark:text-slate-500",

        background:
            "bg-slate-500/10",
    },

    unknown: {
        label: "Holat noma’lum",

        icon: CircleDashed,

        className:
            "text-slate-500 dark:text-slate-400",

        background:
            "bg-slate-500/10",
    },
});


// ============================================================
// REVIEWABLE SUBMISSION STATUSES
// ============================================================

const REVIEWABLE_STATUSES = new Set([
    "submitted",
    "under_review",
    "changes_requested",
    "accepted",
]);


// ============================================================
// VALUE NORMALIZATION
// ============================================================

const normalizeNumber = (value) => {

    if (
        value === null ||
        value === undefined ||
        typeof value === "boolean"
    ) {
        return null;
    }

    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return null;
    }

    if (
        typeof value === "string" &&
        value.trim() === ""
    ) {
        return null;
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return null;
    }

    return number;
};


const normalizeCount = (value) => {

    const number = normalizeNumber(value);

    if (
        number === null ||
        !Number.isSafeInteger(number) ||
        number < 0
    ) {
        return null;
    }

    return number;
};


const normalizeId = (value) => {

    const number = normalizeCount(value);

    return number !== null && number > 0
        ? String(number)
        : null;
};


const normalizePercentage = (value) => {

    const number = normalizeNumber(value);

    if (
        number === null ||
        number < 0 ||
        number > 100
    ) {
        return null;
    }

    return number;
};


const normalizeScore = (value) => {

    return normalizePercentage(value);
};


// ============================================================
// DISPLAY FORMATTERS
// ============================================================

const formatCount = (value) => {

    const number = normalizeCount(value);

    return number === null
        ? "—"
        : NUMBER_FORMATTER.format(number);
};


const formatDecimal = (value) => {

    const number = normalizeNumber(value);

    return number === null
        ? "—"
        : DECIMAL_FORMATTER.format(number);
};


const formatDate = (value) => {

    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return DATE_FORMATTER.format(date);
};


// ============================================================
// STUDENT HELPERS
// ============================================================

const getStudentName = (student) => {

    if (!student) {
        return "O‘quvchi";
    }

    const fullName = [
        student.first_name,
        student.last_name,
    ]
        .filter(
            (value) =>
                typeof value === "string" &&
                value.trim()
        )
        .map(
            (value) => value.trim()
        )
        .join(" ");

    return (
        fullName ||
        student.username ||
        "O‘quvchi"
    );
};


const getStudentInitials = (student) => {

    const name = getStudentName(student);

    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(
            (word) =>
                Array.from(word)[0]
                    ?.toUpperCase() || ""
        )
        .join("") || "?";
};


const getStudentProfileUrl = (student) => {

    const username =
        typeof student?.username === "string"
            ? student.username.trim()
            : "";

    if (!username) {
        return null;
    }

    return `/${encodeURIComponent(username)}/profile`;
};


// ============================================================
// ASSIGNMENT / SUBMISSION URL HELPERS
// ============================================================

const getAssignmentUrl = (assignment) => {

    const slug =
        typeof assignment?.slug === "string"
            ? assignment.slug.trim()
            : "";

    if (!slug) {
        return null;
    }

    return `/assignments/${encodeURIComponent(slug)}`;
};


const getSubmissionUrl = (cell) => {

    const submissionId = normalizeId(
        cell?.submission_id
    );

    if (
        !submissionId ||
        !REVIEWABLE_STATUSES.has(cell?.status)
    ) {
        return null;
    }

    return (
        `/assignments/mentor/submissions/` +
        submissionId
    );
};


// ============================================================
// CELL STATUS
// ============================================================

const getCellStatus = (cell) => {

    if (!cell) {
        return "unknown";
    }

    const status =
        typeof cell.status === "string"
            ? cell.status
            : "";

    const hasSubmission = Boolean(
        normalizeId(cell.submission_id)
    );

    if (
        cell.is_assigned === false &&
        !hasSubmission &&
        (
            !status ||
            status === "not_submitted" ||
            status === "not_assigned"
        )
    ) {
        return "not_assigned";
    }

    if (
        !status &&
        cell.is_assigned === true &&
        !hasSubmission
    ) {
        return "not_submitted";
    }

    if (
        Object.prototype.hasOwnProperty.call(
            STATUS_CONFIG,
            status
        )
    ) {
        return status;
    }

    return "unknown";
};


// ============================================================
// ASSIGNMENT CELL MAPPING
// ============================================================

const buildAssignmentResults = (
    assignments,
    cells
) => {

    const safeAssignments =
        Array.isArray(assignments)
            ? assignments
            : [];

    const safeCells =
        Array.isArray(cells)
            ? cells
            : [];

    const cellMap = new Map();

    safeCells.forEach((cell) => {

        const assignmentId = normalizeId(
            cell?.assignment_id
        );

        if (assignmentId) {
            cellMap.set(
                assignmentId,
                cell
            );
        }
    });

    return safeAssignments.map(
        (assignment) => {

            const assignmentId = normalizeId(
                assignment?.id
            );

            return {
                assignment,

                cell:
                    cellMap.get(assignmentId) ??
                    null,
            };
        }
    );
};


// ============================================================
// CURRENT PAGE STATISTICS
// ============================================================
//
// These statistics are limited to assignments visible
// on the current assignment page.
//
// They must not be presented as lifetime statistics.
//
// ============================================================

const getCurrentPageStatistics = (results) => {

    const acceptedScores = [];

    results.forEach(({ cell }) => {

        if (cell?.status !== "accepted") {
            return;
        }

        const score = normalizeScore(
            cell.final_score
        );

        if (score !== null) {
            acceptedScores.push(score);
        }
    });

    const averageScore =
        acceptedScores.length > 0
            ? (
                acceptedScores.reduce(
                    (total, score) =>
                        total + score,
                    0
                ) /
                acceptedScores.length
            )
            : null;

    return {
        averageScore,

        gradedCount:
            acceptedScores.length,
    };
};


// ============================================================
// PROGRESS RING
// ============================================================

const StudentProgressRing = memo(
    function StudentProgressRing({
        percentage,
    }) {

        const progress =
            normalizePercentage(percentage);

        return (
            <div
                role="img"
                aria-label={
                    progress === null
                        ? "Progress mavjud emas"
                        : `${formatDecimal(progress)} foiz bajarilgan`
                }
                className="
                    relative
                    flex
                    h-[86px]
                    w-[86px]
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-slate-200
                    dark:bg-slate-800
                "
                style={{
                    backgroundImage:
                        progress !== null
                            ? `conic-gradient(
                                #10b981 ${progress}%,
                                transparent ${progress}%
                            )`
                            : undefined,
                }}
            >

                <div
                    aria-hidden="true"
                    className="
                        absolute
                        inset-[6px]
                        rounded-full
                        bg-white
                        dark:bg-slate-900
                    "
                />

                <div
                    aria-hidden="true"
                    className="
                        relative
                        flex
                        flex-col
                        items-center
                    "
                >

                    <span
                        className="
                            text-xl
                            font-bold
                            tracking-tight
                            text-slate-900
                            dark:text-white
                        "
                    >
                        {
                            progress === null
                                ? "—"
                                : `${formatDecimal(progress)}%`
                        }
                    </span>

                    <span
                        className="
                            text-[9px]
                            font-semibold
                            uppercase
                            tracking-wider
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        Progress
                    </span>

                </div>

            </div>
        );
    }
);


// ============================================================
// STATISTIC ITEM
// ============================================================

const StudentStatisticItem = memo(
    function StudentStatisticItem({
        icon: Icon,
        label,
        value,
        tone = "",
    }) {

        return (
            <div
                className="
                    min-w-0
                    rounded-xl
                    border
                    border-slate-200
                    bg-white
                    p-3
                    dark:border-slate-800
                    dark:bg-slate-900/80
                "
            >

                <div
                    className="
                        mb-2
                        flex
                        items-center
                        justify-between
                        gap-2
                    "
                >

                    <Icon
                        size={17}
                        className={tone}
                        aria-hidden="true"
                    />

                    <span
                        className={`
                            text-xl
                            font-bold
                            tabular-nums
                            ${tone}
                        `}
                    >
                        {formatCount(value)}
                    </span>

                </div>

                <p
                    className="
                        text-xs
                        font-medium
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {label}
                </p>

            </div>
        );
    }
);


// ============================================================
// STATUS BADGE
// ============================================================

const StudentSubmissionStatus = memo(
    function StudentSubmissionStatus({
        status,
    }) {

        const config =
            STATUS_CONFIG[status] ??
            STATUS_CONFIG.unknown;

        const Icon = config.icon;

        return (
            <span
                className={`
                    inline-flex
                    max-w-full
                    items-center
                    gap-1.5
                    rounded-md
                    px-2
                    py-1
                    text-[10px]
                    font-semibold
                    ${config.className}
                    ${config.background}
                `}
            >

                <Icon
                    size={12}
                    className="shrink-0"
                    aria-hidden="true"
                />

                {config.label}

            </span>
        );
    }
);


// ============================================================
// STUDENT IDENTITY
// ============================================================

const StudentIdentity = memo(
    function StudentIdentity({
        student,
        disabled,
    }) {

        const name = getStudentName(student);

        const profileUrl =
            getStudentProfileUrl(student);

        return (
            <div className="space-y-3">

                <div
                    className="
                        flex
                        items-center
                        gap-3
                    "
                >

                    <div
                        className="
                            flex
                            h-12
                            w-12
                            shrink-0
                            items-center
                            justify-center
                            rounded-2xl
                            border
                            border-cyan-500/20
                            bg-cyan-500/10
                            text-base
                            font-bold
                            text-cyan-700
                            dark:text-cyan-300
                        "
                    >
                        {getStudentInitials(student)}
                    </div>

                    <div className="min-w-0 flex-1">

                        <h3
                            className="
                                break-words
                                text-sm
                                font-bold
                                text-slate-900
                                dark:text-white
                            "
                        >
                            {name}
                        </h3>

                        {student?.username && (
                            <p
                                title={student.username}
                                className="
                                    mt-0.5
                                    truncate
                                    text-xs
                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                @{student.username}
                            </p>
                        )}

                        {student?.is_active === true && (
                            <span
                                className="
                                    mt-1
                                    inline-flex
                                    items-center
                                    gap-1
                                    text-[10px]
                                    font-medium
                                    text-emerald-700
                                    dark:text-emerald-400
                                "
                            >

                                <span
                                    className="
                                        h-1.5
                                        w-1.5
                                        rounded-full
                                        bg-emerald-500
                                    "
                                />

                                Faol foydalanuvchi

                            </span>
                        )}

                        {student?.is_active === false && (
                            <span
                                className="
                                    mt-1
                                    text-[10px]
                                    text-slate-500
                                "
                            >
                                Nofaol foydalanuvchi
                            </span>
                        )}

                    </div>

                </div>

                {profileUrl && !disabled && (
                    <Link
                        to={profileUrl}
                        className="
                            flex
                            w-full
                            items-center
                            justify-center
                            gap-2
                            rounded-lg
                            border
                            border-slate-200
                            px-3
                            py-2
                            text-xs
                            font-semibold
                            text-slate-700
                            transition-colors
                            hover:border-cyan-500/40
                            hover:bg-cyan-500/5
                            hover:text-cyan-700
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500
                            dark:border-slate-700
                            dark:text-slate-300
                            dark:hover:text-cyan-300
                        "
                    >

                        <UserRound size={14} />

                        Profilni ko‘rish

                        <ArrowUpRight size={13} />

                    </Link>
                )}

            </div>
        );
    }
);


// ============================================================
// STUDENT PROGRESS SUMMARY
// ============================================================

const StudentProgressSummary = memo(
    function StudentProgressSummary({
        statistics,
    }) {

        return (
            <div
                className="
                    rounded-xl
                    border
                    border-emerald-500/15
                    bg-emerald-500/[0.04]
                    p-3
                "
            >

                <div
                    className="
                        flex
                        items-center
                        gap-3
                    "
                >

                    <StudentProgressRing
                        percentage={
                            statistics.completion_percentage
                        }
                    />

                    <div className="min-w-0 flex-1">

                        <p
                            className="
                                text-xs
                                font-semibold
                                text-slate-700
                                dark:text-slate-200
                            "
                        >
                            Bajarish progressi
                        </p>

                        <p
                            className="
                                mt-1
                                text-lg
                                font-bold
                                tabular-nums
                                text-slate-900
                                dark:text-white
                            "
                        >

                            {formatCount(
                                statistics.accepted_count
                            )}

                            <span
                                className="
                                    mx-1
                                    text-sm
                                    font-normal
                                    text-slate-400
                                "
                            >
                                /
                            </span>

                            {formatCount(
                                statistics.assigned_count
                            )}

                        </p>

                        <p
                            className="
                                mt-0.5
                                text-[11px]
                                leading-relaxed
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            Tanlangan topshiriqlar doirasida
                            tasdiqlangan natijalar
                        </p>

                    </div>

                </div>

            </div>
        );
    }
);


// ============================================================
// STUDENT STATISTICS GRID
// ============================================================

const StudentStatistics = memo(
    function StudentStatistics({
        statistics,
    }) {

        return (
            <div className="grid grid-cols-2 gap-2">

                <StudentStatisticItem
                    icon={CheckCircle2}
                    label="Tasdiqlangan"
                    value={
                        statistics.accepted_count
                    }
                    tone="text-emerald-700 dark:text-emerald-400"
                />

                <StudentStatisticItem
                    icon={Clock3}
                    label="Tekshiruvda"
                    value={
                        statistics.pending_review_count
                    }
                    tone="text-amber-700 dark:text-amber-400"
                />

                <StudentStatisticItem
                    icon={RefreshCw}
                    label="Qayta ishlash"
                    value={
                        statistics.changes_requested_count
                    }
                    tone="text-orange-700 dark:text-orange-400"
                />

                <StudentStatisticItem
                    icon={CircleDashed}
                    label="Yuborilmagan"
                    value={
                        statistics.not_submitted_count
                    }
                    tone="text-slate-600 dark:text-slate-400"
                />

            </div>
        );
    }
);


// ============================================================
// AVERAGE SCORE
// ============================================================

const StudentAverageScore = memo(
    function StudentAverageScore({
        averageScore,
        gradedCount,
    }) {

        return (
            <div
                className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    border
                    border-violet-500/15
                    bg-violet-500/5
                    p-3
                "
            >

                <div
                    className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        bg-violet-500/10
                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    <Target size={18} />
                </div>

                <div className="min-w-0 flex-1">

                    <p
                        className="
                            text-xs
                            font-semibold
                            text-slate-700
                            dark:text-slate-200
                        "
                    >
                        O‘rtacha baho
                    </p>

                    <p
                        className="
                            mt-0.5
                            text-[10px]
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        Joriy sahifa · {formatCount(gradedCount)} ta baho
                    </p>

                </div>

                <span
                    className="
                        shrink-0
                        text-xl
                        font-bold
                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    {formatDecimal(averageScore)}
                </span>

            </div>
        );
    }
);


// ============================================================
// INDIVIDUAL ASSIGNMENT RESULT
// ============================================================

const StudentAssignmentResult = memo(
    function StudentAssignmentResult({
        assignment,
        cell,
        disabled,
    }) {

        const status = getCellStatus(cell);

        const config =
            STATUS_CONFIG[status] ??
            STATUS_CONFIG.unknown;

        const Icon = config.icon;

        const assignmentUrl =
            getAssignmentUrl(assignment);

        const submissionUrl =
            getSubmissionUrl(cell);

        const score =
            status === "accepted"
                ? normalizeScore(
                    cell?.final_score
                )
                : null;

        const attempts =
            normalizeCount(
                cell?.attempt_count
            );

        const awardedCoins =
            normalizeCount(
                cell?.awarded_coins
            );

        const submittedDate = formatDate(
            cell?.last_submitted_at
        );

        const isHistorical = (
            cell?.is_assigned === false &&
            Boolean(
                normalizeId(cell?.submission_id)
            )
        );

        const title =
            assignment?.title ||
            "Topshiriq";


        return (
            <article
                className={`
                    rounded-xl
                    border
                    p-3
                    transition-colors

                    ${
                        status === "accepted"
                            ? `
                                border-emerald-500/25
                                bg-emerald-500/[0.035]
                            `
                            : `
                                border-slate-200
                                bg-white
                                dark:border-slate-800
                                dark:bg-slate-900/80
                            `
                    }
                `}
            >

                <div
                    className="
                        flex
                        items-start
                        gap-2.5
                    "
                >

                    <div
                        className={`
                            flex
                            h-8
                            w-8
                            shrink-0
                            items-center
                            justify-center
                            rounded-lg
                            ${config.background}
                            ${config.className}
                        `}
                    >
                        <Icon size={16} />
                    </div>

                    <div
                        className="
                            min-w-0
                            flex-1
                        "
                    >

                        {assignmentUrl && !disabled ? (

                            <Link
                                to={assignmentUrl}
                                title={title}
                                className="
                                    block
                                    truncate
                                    text-xs
                                    font-semibold
                                    text-slate-900
                                    hover:text-cyan-700
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-cyan-500
                                    dark:text-slate-100
                                    dark:hover:text-cyan-400
                                "
                            >
                                {title}
                            </Link>

                        ) : (

                            <p
                                className="
                                    break-words
                                    text-xs
                                    font-semibold
                                    text-slate-900
                                    dark:text-slate-100
                                "
                            >
                                {title}
                            </p>

                        )}

                        <div className="mt-1.5">

                            <StudentSubmissionStatus
                                status={status}
                            />

                        </div>

                    </div>

                    {assignmentUrl && !disabled && (
                        <Link
                            to={assignmentUrl}
                            aria-label={`${title} topshirig‘iga o‘tish`}
                            title="Topshiriqqa o‘tish"
                            className="
                                rounded-md
                                p-1
                                text-slate-400
                                hover:bg-slate-500/10
                                hover:text-cyan-600
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-cyan-500
                                dark:hover:text-cyan-400
                            "
                        >
                            <ArrowUpRight size={15} />
                        </Link>
                    )}

                </div>

                {isHistorical && (
                    <div
                        className="
                            mt-2
                            flex
                            items-center
                            gap-1.5
                            text-[10px]
                            text-slate-500
                            dark:text-slate-400
                        "
                    >

                        <History size={12} />

                        Avvalgi ishtirok natijasi

                    </div>
                )}

                {(
                    score !== null ||
                    attempts > 0 ||
                    awardedCoins > 0
                ) && (
                    <div
                        className="
                            mt-3
                            flex
                            flex-wrap
                            items-center
                            gap-x-3
                            gap-y-1.5
                            text-[10px]
                            font-medium
                        "
                    >

                        {score !== null && (
                            <span
                                className="
                                    inline-flex
                                    items-center
                                    gap-1
                                    text-emerald-700
                                    dark:text-emerald-400
                                "
                            >

                                <ShieldCheck size={13} />

                                {formatDecimal(score)} ball

                            </span>
                        )}

                        {attempts > 0 && (
                            <span
                                className="
                                    inline-flex
                                    items-center
                                    gap-1
                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >

                                <FileCode2 size={12} />

                                {formatCount(attempts)} urinish

                            </span>
                        )}

                        {awardedCoins > 0 && (
                            <span
                                className="
                                    inline-flex
                                    items-center
                                    gap-1
                                    text-amber-700
                                    dark:text-amber-400
                                "
                            >

                                <Coins size={13} />

                                +{formatCount(awardedCoins)} FC

                            </span>
                        )}

                    </div>
                )}

                {submittedDate && (
                    <p
                        className="
                            mt-2
                            flex
                            items-center
                            gap-1
                            text-[10px]
                            text-slate-500
                            dark:text-slate-400
                        "
                    >

                        <Clock3 size={11} />

                        <time dateTime={cell.last_submitted_at}>

                            {submittedDate}

                        </time>

                    </p>
                )}

                {submissionUrl && !disabled && (
                    <Link
                        to={submissionUrl}
                        className="
                            mt-3
                            flex
                            items-center
                            justify-between
                            gap-2
                            border-t
                            border-slate-200
                            pt-2.5
                            text-[11px]
                            font-semibold
                            text-cyan-700
                            hover:text-cyan-600
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500
                            dark:border-slate-800
                            dark:text-cyan-400
                            dark:hover:text-cyan-300
                        "
                    >

                        {
                            status === "accepted"
                                ? "Natijani ko‘rish"
                                : "Yechimni ko‘rish"
                        }

                        <ArrowUpRight size={13} />

                    </Link>
                )}

            </article>
        );
    }
);


// ============================================================
// EMPTY ASSIGNMENTS STATE
// ============================================================

const EmptyStudentAssignments = memo(
    function EmptyStudentAssignments() {

        return (
            <div
                className="
                    flex
                    flex-col
                    items-center
                    rounded-xl
                    border
                    border-dashed
                    border-slate-300
                    px-3
                    py-6
                    text-center
                    dark:border-slate-700
                "
            >

                <BookOpen
                    size={24}
                    className="
                        mb-2
                        text-slate-400
                        dark:text-slate-500
                    "
                />

                <p
                    className="
                        text-xs
                        font-semibold
                        text-slate-700
                        dark:text-slate-300
                    "
                >
                    Topshiriqlar mavjud emas
                </p>

                <p
                    className="
                        mt-1
                        text-[11px]
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    Joriy sahifada natijalar topilmadi.
                </p>

            </div>
        );
    }
);


// ============================================================
// MAIN STUDENT INSPECTOR
// ============================================================

function MentorStudentInspector({
    row = null,

    assignments = [],

    assignmentPagination = null,

    onClose,

    disabled = false,

    loading = false,

    refreshing = false,

    className = "",
}) {

    // ========================================================
    // NO SELECTION — NO PANEL
    // ========================================================

    if (!row?.student) {
        return null;
    }

    const student = row.student;

    const statistics =
        row.statistics ?? {};

    const results = buildAssignmentResults(
        assignments,
        row.cells
    );

    const pageStatistics =
        getCurrentPageStatistics(results);

    const page = normalizeCount(
        assignmentPagination?.page
    );

    const isBusy =
        loading || refreshing;


    return (
        <section
            aria-label="Tanlangan o‘quvchi ma’lumotlari"
            aria-busy={isBusy}
            className={`
                flex
                min-w-0
                flex-col
                overflow-hidden
                rounded-2xl
                border
                border-slate-200
                bg-white
                text-slate-900
                shadow-sm
                dark:border-slate-700/70
                dark:bg-slate-900
                dark:text-slate-100
                ${className}
            `}
        >

            {/* ============================================
                PANEL HEADER
            ============================================ */}

            <header
                className="
                    flex
                    shrink-0
                    items-center
                    justify-between
                    gap-2
                    border-b
                    border-slate-200
                    px-4
                    py-3
                    dark:border-slate-800
                "
            >

                <div
                    className="
                        flex
                        min-w-0
                        items-center
                        gap-2
                    "
                >

                    <GraduationCap
                        size={18}
                        className="
                            shrink-0
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <h2
                        className="
                            text-sm
                            font-bold
                        "
                    >
                        O‘quvchi natijalari
                    </h2>

                </div>

                <div
                    className="
                        flex
                        items-center
                        gap-1
                    "
                >

                    {isBusy && (
                        <RefreshCw
                            size={14}
                            className="
                                text-cyan-500
                                motion-safe:animate-spin
                            "
                            aria-label="Yangilanmoqda"
                        />
                    )}

                    {typeof onClose === "function" && (
                        <button
                            type="button"
                            onClick={onClose}
                            title="Panelni yopish"
                            aria-label="O‘quvchi panelini yopish"
                            className="
                                hidden
                                h-8
                                w-8
                                items-center
                                justify-center
                                rounded-lg
                                text-slate-500
                                transition-colors
                                hover:bg-slate-100
                                hover:text-slate-900
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-cyan-500
                                xl:inline-flex
                                dark:text-slate-400
                                dark:hover:bg-slate-800
                                dark:hover:text-white
                            "
                        >
                            <X size={18} />
                        </button>
                    )}

                </div>

            </header>


            {/* ============================================
                PANEL CONTENT
            ============================================ */}

            <div
                className="
                    min-h-0
                    space-y-4
                    overflow-y-auto
                    p-3
                    sm:p-4
                "
            >

                <StudentIdentity
                    student={student}
                    disabled={disabled}
                />


                {/* STUDENT PROGRESS */}

                <StudentProgressSummary
                    statistics={statistics}
                />


                {/* STATISTICS */}

                <StudentStatistics
                    statistics={statistics}
                />


                {/* CURRENT PAGE AVERAGE SCORE */}

                <StudentAverageScore
                    averageScore={
                        pageStatistics.averageScore
                    }
                    gradedCount={
                        pageStatistics.gradedCount
                    }
                />


                {/* ASSIGNMENT RESULTS */}

                <section className="space-y-2.5">

                    <div
                        className="
                            flex
                            items-center
                            justify-between
                            gap-2
                        "
                    >

                        <h3
                            className="
                                text-xs
                                font-bold
                                text-slate-800
                                dark:text-slate-200
                            "
                        >
                            Joriy topshiriqlar
                        </h3>

                        {page !== null && page > 0 && (
                            <span
                                className="
                                    text-[10px]
                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                {page}-sahifa
                            </span>
                        )}

                    </div>

                    {results.length === 0 ? (

                        <EmptyStudentAssignments />

                    ) : (

                        <div className="space-y-2">

                            {results.map(
                                (
                                    {
                                        assignment,
                                        cell,
                                    },
                                    index
                                ) => (
                                    <StudentAssignmentResult
                                        key={
                                            assignment?.id ??
                                            assignment?.slug ??
                                            index
                                        }
                                        assignment={
                                            assignment
                                        }
                                        cell={cell}
                                        disabled={disabled}
                                    />
                                )
                            )}

                        </div>

                    )}

                </section>

            </div>

        </section>
    );
}


export default memo(
    MentorStudentInspector
);
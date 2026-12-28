// src/components/assignments/mentor/dashboard/MentorProgressMatrix.jsx

import React, {
    memo,
    useMemo,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    Users,
    UserRound,
    Check,
    Clock3,
    Eye,
    RotateCcw,
    CircleDashed,
    Minus,
    History,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    AlertCircle,
    ClipboardList,
} from "lucide-react";

// ============================================================
// FSOCIETY — MENTOR PROGRESS MATRIX
// ============================================================
//
// Responsibilities:
//
// - Student assignment progress matrix
// - Compact responsive table
// - Sticky student column
// - Sticky assignment headers
// - Student selection for inspector
// - Submission status visualization
// - Actual final scores
// - Historical submission visibility
// - Profile and assignment navigation
// - Independent student and assignment pagination
// - Loading, refreshing, error and empty states
// - Dark / Light mode
//
// All data is received from the dashboard API.
//
// ============================================================


// ============================================================
// ROUTES
// ============================================================

const ASSIGNMENTS_ROUTE =
    "/assignments";

const MENTOR_SUBMISSIONS_ROUTE =
    "/assignments/mentor/submissions";

const getAssignmentRoute = (slug) =>
    `${ASSIGNMENTS_ROUTE}/${encodeURIComponent(slug)}`;

const getProfileRoute = (username) =>
    `/${encodeURIComponent(username)}/profile`;

const getSubmissionRoute = (id) =>
    `${MENTOR_SUBMISSIONS_ROUTE}/${encodeURIComponent(id)}`;


// ============================================================
// MATRIX CONFIGURATION
// ============================================================

const STUDENT_COLUMN_WIDTH = 205;

const ASSIGNMENT_COLUMN_WIDTH = 138;

const EMPTY_ARRAY = Object.freeze([]);

const NUMBER_FORMATTER =
    new Intl.NumberFormat("uz-UZ");

const DECIMAL_FORMATTER =
    new Intl.NumberFormat(
        "uz-UZ",

        {
            maximumFractionDigits: 1,
        }
    );


// ============================================================
// SUBMISSION STATUSES
// ============================================================

const CELL_STATUS = Object.freeze({
    NOT_ASSIGNED: "not_assigned",

    NOT_SUBMITTED: "not_submitted",

    SUBMITTED: "submitted",

    UNDER_REVIEW: "under_review",

    CHANGES_REQUESTED: "changes_requested",

    ACCEPTED: "accepted",
});


// ============================================================
// STATUS CONFIGURATION
// ============================================================

const CELL_STATUS_CONFIG = Object.freeze({
    [CELL_STATUS.ACCEPTED]: {
        label: "Tasdiqlangan",

        icon: Check,

        className: `
            border-emerald-200/80
            bg-emerald-50
            text-emerald-700
            dark:border-emerald-500/15
            dark:bg-emerald-500/10
            dark:text-emerald-400
        `,
    },

    [CELL_STATUS.SUBMITTED]: {
        label: "Tekshiruvni kutmoqda",

        icon: Clock3,

        className: `
            border-amber-200
            bg-amber-50
            text-amber-700
            dark:border-amber-500/15
            dark:bg-amber-500/10
            dark:text-amber-400
        `,
    },

    [CELL_STATUS.UNDER_REVIEW]: {
        label: "Tekshirilmoqda",

        icon: Eye,

        className: `
            border-sky-200
            bg-sky-50
            text-sky-700
            dark:border-sky-500/15
            dark:bg-sky-500/10
            dark:text-sky-400
        `,
    },

    [CELL_STATUS.CHANGES_REQUESTED]: {
        label: "Qayta ishlash kerak",

        icon: RotateCcw,

        className: `
            border-orange-200
            bg-orange-50
            text-orange-700
            dark:border-orange-500/15
            dark:bg-orange-500/10
            dark:text-orange-400
        `,
    },

    [CELL_STATUS.NOT_SUBMITTED]: {
        label: "Topshirilmagan",

        icon: CircleDashed,

        className: `
            border-transparent
            bg-transparent
            text-slate-400
            dark:text-slate-500
        `,
    },

    [CELL_STATUS.NOT_ASSIGNED]: {
        label: "Biriktirilmagan",

        icon: Minus,

        className: `
            border-transparent
            bg-transparent
            text-slate-300
            dark:text-slate-600
        `,
    },
});

const UNKNOWN_STATUS_CONFIG = Object.freeze({
    label: "Ma’lumot mavjud emas",

    icon: AlertCircle,

    className: `
        border-transparent
        bg-transparent
        text-slate-400
        dark:text-slate-500
    `,
});

const REVIEWABLE_STATUSES =
    new Set([
        CELL_STATUS.SUBMITTED,

        CELL_STATUS.UNDER_REVIEW,

        CELL_STATUS.CHANGES_REQUESTED,

        CELL_STATUS.ACCEPTED,
    ]);


// ============================================================
// STYLES
// ============================================================

const PANEL_CLASS = `
    min-w-0 overflow-hidden
    rounded-xl border
    border-slate-200/90
    bg-white/95
    shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#101827]/95
    dark:shadow-none
`;

const TABLE_HEADER_CLASS = `
    sticky top-0 z-20
    border-b border-r
    border-slate-200
    bg-slate-50
    px-2.5 py-2.5
    text-left align-top
    dark:border-[#293548]
    dark:bg-[#172234]
`;

const TABLE_CELL_CLASS = `
    border-b border-r
    border-slate-100
    px-2 py-1.5
    text-center align-middle
    dark:border-[#253143]
`;

const SELECTED_CELL_CLASS = `
    bg-violet-50/80
    dark:bg-violet-500/[0.08]
`;

const PAGINATION_BUTTON_CLASS = `
    inline-flex h-7 min-w-[28px]
    items-center justify-center
    rounded-md border
    px-1.5
    text-[11px] font-semibold
    outline-none transition-colors
    focus-visible:ring-2
    focus-visible:ring-violet-500/40
    disabled:cursor-not-allowed
    disabled:opacity-40
    motion-reduce:transition-none
`;

const PAGINATION_INACTIVE_CLASS = `
    border-slate-200
    bg-white
    text-slate-600
    hover:border-violet-200
    hover:text-violet-600
    dark:border-white/[0.08]
    dark:bg-white/[0.025]
    dark:text-slate-400
    dark:hover:border-violet-500/30
    dark:hover:text-violet-300
`;

const PAGINATION_ACTIVE_CLASS = `
    border-violet-600
    bg-violet-600 text-white
    dark:border-violet-500
`;


// ============================================================
// HELPERS
// ============================================================

const cn = (...classes) =>
    classes.filter(Boolean).join(" ");

const getArray = (value) =>
    Array.isArray(value)
        ? value
        : EMPTY_ARRAY;

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";


// ============================================================
// RESOURCE ID NORMALIZATION
// ============================================================

const normalizeId = (value) => {
    if (
        Number.isSafeInteger(value) &&
        value > 0
    ) {
        return String(value);
    }

    if (
        typeof value === "string" &&
        /^\d+$/.test(value) &&
        /[1-9]/.test(value)
    ) {
        return value;
    }

    return null;
};


// ============================================================
// STUDENT ID
// ============================================================

export const getMatrixStudentId = (row) =>
    normalizeId(
        row?.student?.id
    );


// ============================================================
// NUMBER NORMALIZATION
// ============================================================

const normalizeNumber = (value) => {
    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return null;
    }

    if (
        typeof value === "string" &&
        !/^\d+(?:\.\d+)?$/.test(
            value.trim()
        )
    ) {
        return null;
    }

    const number = Number(value);

    return (
        Number.isFinite(number) &&
        number >= 0
    )

        ? number

        : null;
};

const normalizeCount = (value) => {
    const number =
        normalizeNumber(value);

    return (
        number !== null &&
        Number.isSafeInteger(number)
    )

        ? number

        : null;
};

const normalizePercentage = (value) => {
    const percentage =
        normalizeNumber(value);

    return (
        percentage !== null &&
        percentage <= 100
    )

        ? percentage

        : null;
};

const formatCount = (value) => {
    const count =
        normalizeCount(value);

    return count !== null
        ? NUMBER_FORMATTER.format(count)
        : "—";
};

const formatPercentage = (value) => {
    const percentage =
        normalizePercentage(value);

    return percentage !== null

        ? `${DECIMAL_FORMATTER.format(
            percentage
        )}%`

        : "—";
};


// ============================================================
// STUDENT NAME
// ============================================================

const getStudentName = (
    student
) => {
    const firstName =
        normalizeText(student?.first_name);

    const lastName =
        normalizeText(student?.last_name);

    const fullName = [
        firstName,

        lastName,
    ].filter(Boolean).join(" ");

    return (
        fullName ||

        normalizeText(student?.username) ||

        "O‘quvchi"
    );
};


// ============================================================
// STUDENT INITIALS
// ============================================================

const getStudentInitials = (
    student
) => {
    const firstName =
        normalizeText(student?.first_name);

    const lastName =
        normalizeText(student?.last_name);

    const names = [
        firstName,

        lastName,
    ].filter(Boolean);

    if (names.length) {
        return names
            .map(
                (name) =>
                    Array.from(name)[0] || ""
            )
            .join("")
            .toLocaleUpperCase();
    }

    return Array.from(
        normalizeText(student?.username)
    )
        .slice(0, 2)
        .join("")
        .toLocaleUpperCase();
};


// ============================================================
// AVATAR STYLES
// ============================================================

const AVATAR_STYLES = Object.freeze([
    `
        bg-violet-100 text-violet-700
        dark:bg-violet-500/15
        dark:text-violet-300
    `,

    `
        bg-sky-100 text-sky-700
        dark:bg-sky-500/15
        dark:text-sky-300
    `,

    `
        bg-emerald-100 text-emerald-700
        dark:bg-emerald-500/15
        dark:text-emerald-300
    `,

    `
        bg-amber-100 text-amber-700
        dark:bg-amber-500/15
        dark:text-amber-300
    `,

    `
        bg-rose-100 text-rose-700
        dark:bg-rose-500/15
        dark:text-rose-300
    `,
]);

const getAvatarStyle = (student) => {
    const value = String(
        student?.id ??
        student?.username ??
        ""
    );

    const hash = Array.from(value).reduce(
        (total, character) =>
            (
                total +
                character.codePointAt(0)
            ) % AVATAR_STYLES.length,

        0
    );

    return AVATAR_STYLES[hash];
};


// ============================================================
// CELL STATUS HELPER
// ============================================================

const getCellStatusConfig = (
    cell
) => {
    const status = cell?.status;

    if (
        Object.prototype.hasOwnProperty.call(
            CELL_STATUS_CONFIG,

            status
        )
    ) {
        return CELL_STATUS_CONFIG[status];
    }

    return UNKNOWN_STATUS_CONFIG;
};


// ============================================================
// HISTORICAL SUBMISSION
// ============================================================

const isHistoricalCell = (
    cell
) =>
    cell?.is_assigned === false &&
    REVIEWABLE_STATUSES.has(
        cell.status
    );


// ============================================================
// BUILD CELL MAP
// ============================================================

const buildCellMap = (
    cells
) => {
    const map = new Map();

    getArray(cells).forEach((cell) => {
        const assignmentId =
            normalizeId(
                cell?.assignment_id
            );

        if (
            assignmentId !== null &&
            !map.has(assignmentId)
        ) {
            map.set(
                assignmentId,

                cell
            );
        }
    });

    return map;
};


// ============================================================
// CELL DESCRIPTION
// ============================================================

const getCellDescription = (
    cell,

    assignment
) => {
    const config =
        getCellStatusConfig(cell);

    const parts = [
        normalizeText(assignment?.title),

        config.label,
    ].filter(Boolean);

    const score =
        normalizePercentage(
            cell?.final_score
        );

    const attemptCount =
        normalizeCount(
            cell?.attempt_count
        );

    const coins =
        normalizeCount(
            cell?.awarded_coins
        );

    if (
        cell?.status === CELL_STATUS.ACCEPTED &&
        score !== null
    ) {
        parts.push(
            `Baho: ${DECIMAL_FORMATTER.format(score)}`
        );
    }

    if (
        attemptCount !== null &&
        attemptCount > 0
    ) {
        parts.push(
            `Urinishlar: ${formatCount(attemptCount)}`
        );
    }

    if (
        coins !== null &&
        coins > 0
    ) {
        parts.push(
            `${formatCount(coins)} FCoin`
        );
    }

    if (isHistoricalCell(cell)) {
        parts.push(
            "Tarixiy natija"
        );
    }

    return parts.join(" • ");
};


// ============================================================
// MATRIX STATUS CELL
// ============================================================

const MatrixStatusCell = memo(
    function MatrixStatusCell({
        cell,

        assignment,

        selected,

        disabled,
    }) {
        const config =
            getCellStatusConfig(cell);

        const Icon = config.icon;

        const score =
            cell?.status === CELL_STATUS.ACCEPTED

                ? normalizePercentage(
                    cell.final_score
                )

                : null;

        const submissionId =
            normalizeId(
                cell?.submission_id
            );

        const description =
            getCellDescription(
                cell,

                assignment
            );

        const historical =
            isHistoricalCell(cell);

        const canOpenSubmission =
            submissionId !== null &&
            REVIEWABLE_STATUSES.has(
                cell?.status
            ) &&
            !disabled;

        const badgeClass = cn(
            `
                inline-flex min-h-[26px]
                min-w-[30px]
                items-center justify-center
                gap-1 rounded-md border
                px-1.5 py-1
                text-[11px] font-bold
                tabular-nums
            `,

            config.className,

            canOpenSubmission && `
                outline-none
                transition-colors
                hover:brightness-110
                focus-visible:ring-2
                focus-visible:ring-violet-500/40
                motion-reduce:transition-none
            `
        );

        const content = (
            <>
                <Icon
                    size={14}
                    strokeWidth={2}
                    aria-hidden="true"
                />

                {score !== null && (
                    <span>
                        {DECIMAL_FORMATTER.format(
                            score
                        )}
                    </span>
                )}

                {historical && (
                    <History
                        size={10}
                        aria-hidden="true"
                    />
                )}
            </>
        );

        return (
            <td
                className={cn(
                    TABLE_CELL_CLASS,

                    selected
                        ? SELECTED_CELL_CLASS
                        : "bg-white dark:bg-[#101827]"
                )}
            >
                {canOpenSubmission ? (
                    <Link
                        to={getSubmissionRoute(
                            submissionId
                        )}
                        title={description}
                        aria-label={description}
                        className={badgeClass}
                    >
                        {content}
                    </Link>
                ) : (
                    <span
                        role="img"
                        aria-label={description}
                        title={description}
                        className={badgeClass}
                    >
                        {content}
                    </span>
                )}
            </td>
        );
    }
);


// ============================================================
// STUDENT AVATAR
// ============================================================

const MatrixStudentAvatar = memo(
    function MatrixStudentAvatar({
        student,
    }) {
        return (
            <div
                className={cn(
                    `
                        flex h-7 w-7 shrink-0
                        items-center justify-center
                        rounded-lg
                        text-[10px] font-bold
                    `,

                    getAvatarStyle(student)
                )}
                aria-hidden="true"
            >
                {getStudentInitials(student) || (
                    <UserRound size={15} />
                )}
            </div>
        );
    }
);


// ============================================================
// COMPLETION PROGRESS
// ============================================================

const StudentCompletionProgress = memo(
    function StudentCompletionProgress({
        statistics,
    }) {
        const percentage =
            normalizePercentage(
                statistics?.completion_percentage
            );

        const accepted =
            normalizeCount(
                statistics?.accepted_count
            );

        const assigned =
            normalizeCount(
                statistics?.assigned_count
            );

        const description = [
            `Bajarilgan: ${formatPercentage(percentage)}`,

            accepted !== null &&
            assigned !== null

                ? `${formatCount(accepted)} / ${formatCount(assigned)}`

                : null,
        ].filter(Boolean).join(" • ");

        return (
            <div
                title={description}
                className="
                    mt-1 flex min-w-0
                    items-center gap-1.5
                "
            >
                <div
                    role="progressbar"
                    aria-label="Topshiriqlar bajarilishi"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={
                        percentage ?? undefined
                    }
                    aria-valuetext={description}
                    className="
                        h-1.5 min-w-0 flex-1
                        overflow-hidden
                        rounded-full
                        bg-slate-200
                        dark:bg-[#334155]
                    "
                >
                    {percentage !== null && (
                        <div
                            style={{
                                width: `${percentage}%`,
                            }}
                            className="
                                h-full rounded-full
                                bg-teal-500
                                dark:bg-teal-400
                            "
                        />
                    )}
                </div>

                <span className="
                    shrink-0 text-[10px]
                    font-semibold tabular-nums
                    text-slate-500
                    dark:text-slate-400
                ">
                    {formatPercentage(percentage)}
                </span>
            </div>
        );
    }
);


// ============================================================
// STICKY STUDENT CELL
// ============================================================

const MatrixStudentCell = memo(
    function MatrixStudentCell({
        row,

        selected,

        disabled,

        onSelectStudent,
    }) {
        const student =
            row.student;

        const studentId =
            getMatrixStudentId(row);

        const name =
            getStudentName(student);

        const username =
            normalizeText(student.username);

        const canSelect =
            studentId !== null &&
            typeof onSelectStudent === "function" &&
            !disabled;

        const studentContent = (
            <>
                <MatrixStudentAvatar
                    student={student}
                />

                <div className="min-w-0 flex-1">

                    <p
                        title={name}
                        className={cn(
                            `
                                truncate
                                text-[11px] font-bold
                                leading-tight
                            `,

                            selected

                                ? `
                                    text-violet-700
                                    dark:text-violet-300
                                `

                                : `
                                    text-slate-800
                                    dark:text-slate-200
                                `
                        )}
                    >
                        {name}
                    </p>

                    {username &&
                        username !== name && (
                            <p className="
                                mt-0.5 truncate
                                text-[10px]
                                leading-tight
                                text-slate-500
                                dark:text-slate-400
                            ">
                                @{username}
                            </p>
                        )}

                    {student.is_active === false && (
                        <span className="
                            text-[9px] font-medium
                            text-amber-600
                            dark:text-amber-400
                        ">
                            Faol emas
                        </span>
                    )}

                </div>
            </>
        );

        return (
            <th
                scope="row"
                className={cn(
                    `
                        sticky left-0 z-10
                        min-w-0 border-b border-r
                        border-slate-200
                        px-2.5 py-2
                        text-left align-middle
                        dark:border-[#293548]
                    `,

                    selected

                        ? `
                            bg-violet-50
                            dark:bg-[#272540]
                        `

                        : `
                            bg-white
                            dark:bg-[#101827]
                        `
                )}
            >
                <div className="
                    flex min-w-0
                    items-center gap-1.5
                ">
                    {canSelect ? (
                        <button
                            type="button"
                            onClick={() =>
                                onSelectStudent(
                                    studentId
                                )
                            }
                            aria-pressed={selected}
                            aria-label={`${name} natijalarini ko‘rish`}
                            className="
                                flex min-w-0 flex-1
                                items-center gap-2
                                rounded-md
                                text-left outline-none
                                focus-visible:ring-2
                                focus-visible:ring-violet-500/40
                            "
                        >
                            {studentContent}
                        </button>
                    ) : (
                        <div className="
                            flex min-w-0 flex-1
                            items-center gap-2
                        ">
                            {studentContent}
                        </div>
                    )}

                    {username && !disabled && (
                        <Link
                            to={getProfileRoute(username)}
                            title={`${name} profili`}
                            aria-label={`${name} profiliga o‘tish`}
                            className="
                                inline-flex h-6 w-6
                                shrink-0
                                items-center justify-center
                                rounded-md
                                text-slate-400
                                outline-none
                                hover:bg-slate-100
                                hover:text-violet-600
                                focus-visible:ring-2
                                focus-visible:ring-violet-500/40
                                dark:hover:bg-white/[0.05]
                                dark:hover:text-violet-400
                            "
                        >
                            <ArrowUpRight size={13} />
                        </Link>
                    )}
                </div>

                <StudentCompletionProgress
                    statistics={row.statistics}
                />

            </th>
        );
    }
);


// ============================================================
// ASSIGNMENT HEADER CELL
// ============================================================

const MatrixAssignmentHeader = memo(
    function MatrixAssignmentHeader({
        assignment,

        disabled,
    }) {
        const title =
            normalizeText(
                assignment.title
            ) || "Topshiriq";

        const slug =
            normalizeText(
                assignment.slug
            );

        const language =
            normalizeText(
                assignment.language?.name
            );

        const topic =
            normalizeText(
                assignment.topic?.name
            );

        const acceptedCount =
            normalizeCount(
                assignment.statistics?.accepted_count
            );

        const pendingCount =
            normalizeCount(
                assignment.statistics?.pending_review_count
            );

        return (
            <th
                scope="col"
                className={TABLE_HEADER_CLASS}
            >
                {language && (
                    <p className="
                        mb-1 truncate
                        text-[9px]
                        font-medium
                        text-violet-600
                        dark:text-violet-400
                    ">
                        {language}
                    </p>
                )}

                {slug && !disabled ? (
                    <Link
                        to={getAssignmentRoute(slug)}
                        title={title}
                        className="
                            line-clamp-2
                            text-[11px]
                            font-bold leading-4
                            text-slate-800
                            outline-none
                            hover:text-violet-600
                            focus-visible:ring-2
                            focus-visible:ring-violet-500/40
                            dark:text-slate-200
                            dark:hover:text-violet-400
                        "
                    >
                        {title}
                    </Link>
                ) : (
                    <p
                        title={title}
                        className="
                            line-clamp-2
                            text-[11px] font-bold
                            leading-4
                            text-slate-800
                            dark:text-slate-200
                        "
                    >
                        {title}
                    </p>
                )}

                {topic && (
                    <p
                        title={topic}
                        className="
                            mt-1 truncate
                            text-[9px] font-normal
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {topic}
                    </p>
                )}

                <div className="
                    mt-1.5 flex flex-wrap
                    items-center gap-x-2 gap-y-1
                    text-[10px]
                ">
                    {acceptedCount !== null && (
                        <span
                            title="Tasdiqlangan"
                            className="
                                inline-flex items-center
                                gap-1 text-emerald-600
                                dark:text-emerald-400
                            "
                        >
                            <Check size={10} />

                            {formatCount(acceptedCount)}
                        </span>
                    )}

                    {pendingCount !== null && (
                        <span
                            title="Tekshiruvda"
                            className="
                                inline-flex items-center
                                gap-1 text-amber-600
                                dark:text-amber-400
                            "
                        >
                            <Clock3 size={10} />

                            {formatCount(pendingCount)}
                        </span>
                    )}

                    {assignment.status === "closed" && (
                        <span className="
                            font-normal
                            text-slate-500
                            dark:text-slate-400
                        ">
                            Yopilgan
                        </span>
                    )}
                </div>

            </th>
        );
    }
);


// ============================================================
// MATRIX STUDENT ROW
// ============================================================

const MatrixStudentRow = memo(
    function MatrixStudentRow({
        row,

        assignments,

        selectedStudentId,

        disabled,

        onSelectStudent,
    }) {
        const studentId =
            getMatrixStudentId(row);

        const selected =
            studentId !== null &&
            studentId ===
                normalizeId(selectedStudentId);

        const cellMap = useMemo(
            () =>
                buildCellMap(
                    row.cells
                ),

            [row.cells]
        );

        const canSelect =
            studentId !== null &&
            typeof onSelectStudent === "function" &&
            !disabled;

        const handleRowClick = (event) => {
            if (!canSelect) {
                return;
            }

            // Navigation links and accessible buttons
            // must retain their own independent behavior.

            if (
                event.target.closest?.(
                    "a, button, input, select, textarea, [role='button']"
                )
            ) {
                return;
            }

            onSelectStudent(
                studentId
            );
        };

        return (
            <tr
                onClick={handleRowClick}
                className={cn(
                    "group",

                    canSelect && "cursor-pointer"
                )}
            >
                <MatrixStudentCell
                    row={row}
                    selected={selected}
                    disabled={disabled}
                    onSelectStudent={
                        onSelectStudent
                    }
                />

                {assignments.map((assignment) => {
                    const assignmentId =
                        normalizeId(
                            assignment.id
                        );

                    const cell =
                        cellMap.get(assignmentId);

                    return (
                        <MatrixStatusCell
                            key={assignmentId}
                            cell={cell}
                            assignment={assignment}
                            selected={selected}
                            disabled={disabled}
                        />
                    );
                })}

            </tr>
        );
    }
);


// ============================================================
// MATRIX TABLE
// ============================================================

const MatrixTable = memo(
    function MatrixTable({
        assignments,

        students,

        selectedStudentId,

        disabled,

        onSelectStudent,
    }) {
        const minimumWidth =
            STUDENT_COLUMN_WIDTH +

            assignments.length *
                ASSIGNMENT_COLUMN_WIDTH;

        return (
            <div
                tabIndex={0}
                aria-label="O‘quvchilar natijalari jadvali"
                className="
                    max-h-[min(68vh,760px)]
                    min-w-0 overflow-auto
                    overscroll-contain
                    border-y border-slate-200
                    outline-none
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-violet-500/30
                    dark:border-[#293548]
                "
            >
                <table
                    style={{
                        minWidth: minimumWidth,
                    }}
                    className="
                        w-full table-fixed
                        border-separate border-spacing-0
                    "
                >
                    <caption className="sr-only">
                        O‘quvchilarning topshiriqlar
                        bo‘yicha natijalari.
                    </caption>

                    <colgroup>
                        <col
                            style={{
                                width: STUDENT_COLUMN_WIDTH,
                            }}
                        />

                        {assignments.map((assignment) => (
                            <col
                                key={assignment.id}
                            />
                        ))}
                    </colgroup>

                    <thead>
                        <tr>
                            <th
                                scope="col"
                                className={cn(
                                    TABLE_HEADER_CLASS,

                                    "left-0 z-30"
                                )}
                            >
                                <div className="
                                    flex items-center gap-2
                                    text-xs font-bold
                                    text-slate-700
                                    dark:text-slate-200
                                ">
                                    <Users
                                        size={15}
                                        className="
                                            text-violet-500
                                        "
                                    />

                                    O‘quvchi
                                </div>

                                <p className="
                                    mt-1 text-[10px]
                                    font-normal
                                    text-slate-500
                                    dark:text-slate-400
                                ">
                                    Bajarilish darajasi
                                </p>
                            </th>

                            {assignments.map(
                                (assignment) => (
                                    <MatrixAssignmentHeader
                                        key={assignment.id}
                                        assignment={assignment}
                                        disabled={disabled}
                                    />
                                )
                            )}

                        </tr>
                    </thead>

                    <tbody>
                        {students.map((row) => (
                            <MatrixStudentRow
                                key={getMatrixStudentId(row)}
                                row={row}
                                assignments={assignments}
                                selectedStudentId={
                                    selectedStudentId
                                }
                                disabled={disabled}
                                onSelectStudent={
                                    onSelectStudent
                                }
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }
);


// ============================================================
// MATRIX HEADER
// ============================================================

const MatrixHeader = memo(
    function MatrixHeader({
        studentCount,

        assignmentCount,

        refreshing,
    }) {
        return (
            <div className="
                flex min-w-0 flex-wrap
                items-center justify-between
                gap-x-3 gap-y-2
                px-3 py-2.5
            ">
                <div className="
                    flex min-w-0
                    items-center gap-2
                ">
                    <ClipboardList
                        size={16}
                        className="
                            shrink-0 text-violet-500
                        "
                    />

                    <h2 className="
                        text-xs font-bold
                        text-slate-800
                        sm:text-sm
                        dark:text-slate-100
                    ">
                        Topshiriqlar bo‘yicha natijalar
                    </h2>

                    {refreshing && (
                        <RefreshCw
                            size={13}
                            className="
                                shrink-0
                                text-violet-500
                                motion-safe:animate-spin
                            "
                            aria-label="Yangilanmoqda"
                        />
                    )}
                </div>

                <div className="
                    flex flex-wrap
                    items-center gap-2
                    text-[10px]
                    text-slate-500
                    dark:text-slate-400
                ">
                    {studentCount !== null && (
                        <span>
                            {formatCount(studentCount)}
                            {" "}
                            o‘quvchi
                        </span>
                    )}

                    {studentCount !== null &&
                        assignmentCount !== null && (
                            <span>•</span>
                        )}

                    {assignmentCount !== null && (
                        <span>
                            {formatCount(assignmentCount)}
                            {" "}
                            topshiriq
                        </span>
                    )}
                </div>
            </div>
        );
    }
);


// ============================================================
// MATRIX STATUS LEGEND
// ============================================================

const MatrixLegend = memo(
    function MatrixLegend({
        hasHistoricalCells,
    }) {
        return (
            <div className="
                flex min-w-0 flex-wrap
                items-center gap-x-3 gap-y-2
                border-t border-slate-100
                px-3 py-2.5
                dark:border-white/[0.06]
            ">
                {Object.entries(
                    CELL_STATUS_CONFIG
                ).map(([status, config]) => {
                    const Icon = config.icon;

                    return (
                        <div
                            key={status}
                            className="
                                flex items-center gap-1
                            "
                        >
                            <span
                                className={cn(
                                    `
                                        inline-flex
                                        h-5 w-5
                                        items-center
                                        justify-center
                                        rounded border
                                    `,

                                    config.className
                                )}
                            >
                                <Icon
                                    size={12}
                                    aria-hidden="true"
                                />
                            </span>

                            <span className="
                                text-[10px] leading-tight
                                text-slate-500
                                dark:text-slate-400
                            ">
                                {config.label}
                            </span>
                        </div>
                    );
                })}

                {hasHistoricalCells && (
                    <div className="
                        flex items-center gap-1
                        text-[10px]
                        text-slate-500
                        dark:text-slate-400
                    ">
                        <History size={12} />

                        Tarixiy natija
                    </div>
                )}

            </div>
        );
    }
);


// ============================================================
// PAGINATION ITEMS
// ============================================================

const getPaginationItems = (
    currentPage,

    totalPages
) => {
    if (
        currentPage === null ||
        totalPages === null ||
        totalPages < 1
    ) {
        return EMPTY_ARRAY;
    }

    if (totalPages <= 5) {
        return Array.from(
            {
                length: totalPages,
            },

            (_, index) => index + 1
        );
    }

    const pages = Array.from(
        new Set([
            1,

            Math.max(1, currentPage - 1),

            currentPage,

            Math.min(
                totalPages,

                currentPage + 1
            ),

            totalPages,
        ])
    ).sort(
        (first, second) =>
            first - second
    );

    const result = [];

    pages.forEach(
        (page, index) => {
            if (
                index > 0 &&
                page - pages[index - 1] > 1
            ) {
                result.push(
                    `gap-${pages[index - 1]}`
                );
            }

            result.push(page);
        }
    );

    return result;
};


// ============================================================
// INDEPENDENT MATRIX PAGINATION
// ============================================================

const MatrixPagination = memo(
    function MatrixPagination({
        label,

        pagination,

        disabled,

        onPageChange,
    }) {
        if (!pagination) {
            return null;
        }

        const currentPage =
            normalizeCount(pagination.page);

        const totalPages =
            normalizeCount(
                pagination.total_pages
            );

        const totalCount =
            normalizeCount(
                pagination.count
            );

        const nextPage =
            normalizeCount(
                pagination.next_page
            );

        const previousPage =
            normalizeCount(
                pagination.previous_page
            );

        const pageItems =
            getPaginationItems(
                currentPage,

                totalPages
            );

        const controlsDisabled =
            disabled ||
            typeof onPageChange !== "function";

        const hasMultiplePages =
            totalPages !== null &&
            totalPages > 1;

        const changePage = (value) => {
            if (
                controlsDisabled ||
                !Number.isSafeInteger(value) ||
                value < 1 ||
                value === currentPage ||
                (
                    totalPages !== null &&
                    value > totalPages
                )
            ) {
                return;
            }

            onPageChange(value);
        };

        return (
            <nav
                aria-label={`${label} sahifalari`}
                className="
                    flex min-w-0 flex-wrap
                    items-center gap-2
                "
            >
                <span className="
                    text-[10px]
                    font-medium
                    text-slate-500
                    dark:text-slate-400
                ">
                    {label}

                    {totalCount !== null && (
                        ` (${formatCount(totalCount)})`
                    )}
                </span>

                {hasMultiplePages && (
                    <div className="
                        flex flex-wrap
                        items-center gap-1
                    ">
                        <button
                            type="button"
                            aria-label={`${label}: oldingi sahifa`}
                            disabled={
                                controlsDisabled ||
                                !pagination.has_previous ||
                                previousPage === null
                            }
                            onClick={() =>
                                changePage(previousPage)
                            }
                            className={cn(
                                PAGINATION_BUTTON_CLASS,

                                PAGINATION_INACTIVE_CLASS
                            )}
                        >
                            <ChevronLeft size={14} />
                        </button>

                        {pageItems.map((page) => {
                            if (
                                typeof page === "string"
                            ) {
                                return (
                                    <span
                                        key={page}
                                        className="
                                            px-1 text-[10px]
                                            text-slate-400
                                        "
                                    >
                                        …
                                    </span>
                                );
                            }

                            const active =
                                page === currentPage;

                            return (
                                <button
                                    key={page}
                                    type="button"
                                    aria-label={`${label}: ${page}-sahifa`}
                                    aria-current={
                                        active
                                            ? "page"
                                            : undefined
                                    }
                                    disabled={
                                        controlsDisabled ||
                                        active
                                    }
                                    onClick={() =>
                                        changePage(page)
                                    }
                                    className={cn(
                                        PAGINATION_BUTTON_CLASS,

                                        active

                                            ? `
                                                ${PAGINATION_ACTIVE_CLASS}
                                                disabled:opacity-100
                                            `

                                            : PAGINATION_INACTIVE_CLASS
                                    )}
                                >
                                    {page}
                                </button>
                            );
                        })}

                        <button
                            type="button"
                            aria-label={`${label}: keyingi sahifa`}
                            disabled={
                                controlsDisabled ||
                                !pagination.has_next ||
                                nextPage === null
                            }
                            onClick={() =>
                                changePage(nextPage)
                            }
                            className={cn(
                                PAGINATION_BUTTON_CLASS,

                                PAGINATION_INACTIVE_CLASS
                            )}
                        >
                            <ChevronRight size={14} />
                        </button>
                    </div>
                )}
            </nav>
        );
    }
);


// ============================================================
// MATRIX PAGINATION FOOTER
// ============================================================

const MatrixFooter = memo(
    function MatrixFooter({
        assignmentPagination,

        studentPagination,

        disabled,

        onAssignmentPageChange,

        onStudentPageChange,
    }) {
        return (
            <div className="
                flex min-w-0 flex-wrap
                items-center justify-between
                gap-3 px-3 py-2.5
            ">
                <MatrixPagination
                    label="Topshiriqlar"
                    pagination={
                        assignmentPagination
                    }
                    disabled={disabled}
                    onPageChange={
                        onAssignmentPageChange
                    }
                />

                <MatrixPagination
                    label="O‘quvchilar"
                    pagination={
                        studentPagination
                    }
                    disabled={disabled}
                    onPageChange={
                        onStudentPageChange
                    }
                />
            </div>
        );
    }
);


// ============================================================
// COMPACT MATRIX SKELETON
// ============================================================

export const MentorProgressMatrixSkeleton = memo(
    function MentorProgressMatrixSkeleton({
        rows = 6,

        columns = 5,
    }) {
        const rowCount = Math.min(
            12,

            Math.max(
                1,

                normalizeCount(rows) ?? 6
            )
        );

        const columnCount = Math.min(
            12,

            Math.max(
                1,

                normalizeCount(columns) ?? 5
            )
        );

        const skeletonClass = `
            rounded-md bg-slate-200
            dark:bg-white/[0.07]
        `;

        return (
            <div
                role="status"
                aria-label="O‘quvchilar natijalari yuklanmoqda"
                className="
                    min-w-0 overflow-hidden
                    motion-safe:animate-pulse
                "
            >
                <div className="p-3">

                    <div
                        className={cn(
                            skeletonClass,

                            "h-4 w-40"
                        )}
                    />

                </div>

                <div className="overflow-hidden">

                    <div
                        style={{
                            minWidth:
                                STUDENT_COLUMN_WIDTH +
                                columnCount *
                                ASSIGNMENT_COLUMN_WIDTH,
                        }}
                    >
                        {Array.from(
                            {
                                length: rowCount + 1,
                            },

                            (_, rowIndex) => (
                                <div
                                    key={rowIndex}
                                    style={{
                                        gridTemplateColumns:
                                            `${STUDENT_COLUMN_WIDTH}px repeat(${columnCount}, minmax(${ASSIGNMENT_COLUMN_WIDTH}px, 1fr))`,
                                    }}
                                    className="
                                        grid border-t
                                        border-slate-100
                                        dark:border-white/[0.05]
                                    "
                                >
                                    <div className="
                                        flex items-center
                                        gap-2 p-2.5
                                    ">
                                        <div
                                            className={cn(
                                                skeletonClass,

                                                "h-7 w-7 shrink-0"
                                            )}
                                        />

                                        <div className="
                                            flex-1 space-y-1.5
                                        ">
                                            <div
                                                className={cn(
                                                    skeletonClass,

                                                    "h-2.5 w-20"
                                                )}
                                            />

                                            <div
                                                className={cn(
                                                    skeletonClass,

                                                    "h-1.5 w-24"
                                                )}
                                            />
                                        </div>
                                    </div>

                                    {Array.from(
                                        {
                                            length: columnCount,
                                        },

                                        (_, columnIndex) => (
                                            <div
                                                key={columnIndex}
                                                className="
                                                    flex items-center
                                                    justify-center p-2
                                                "
                                            >
                                                <div
                                                    className={cn(
                                                        skeletonClass,

                                                        rowIndex === 0

                                                            ? "h-7 w-20"

                                                            : "h-6 w-11"
                                                    )}
                                                />
                                            </div>
                                        )
                                    )}

                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>
        );
    }
);


// ============================================================
// ERROR STATE
// ============================================================

const MatrixError = memo(
    function MatrixError({
        error,

        disabled,

        onRetry,
    }) {
        const message =
            normalizeText(
                typeof error === "string"

                    ? error

                    : error?.message
            ) ||

            "O‘quvchilar natijalarini yuklab bo‘lmadi.";

        return (
            <div
                role="alert"
                className="
                    m-3 flex flex-wrap
                    items-center justify-between
                    gap-3 rounded-lg border
                    border-rose-200
                    bg-rose-50 p-3
                    dark:border-rose-500/20
                    dark:bg-rose-500/[0.06]
                "
            >
                <div className="
                    flex min-w-0 flex-1
                    items-center gap-2
                ">
                    <AlertCircle
                        size={18}
                        className="
                            shrink-0 text-rose-500
                        "
                    />

                    <p className="
                        break-words text-xs
                        text-rose-700
                        dark:text-rose-400
                    ">
                        {message}
                    </p>
                </div>

                {typeof onRetry === "function" && (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={onRetry}
                        className="
                            inline-flex items-center
                            gap-1.5 rounded-md
                            bg-white px-2.5 py-2
                            text-xs font-semibold
                            text-rose-600
                            disabled:opacity-50
                            dark:bg-rose-500/10
                            dark:text-rose-300
                        "
                    >
                        <RefreshCw size={13} />

                        Qayta urinish
                    </button>
                )}
            </div>
        );
    }
);


// ============================================================
// EMPTY STATE
// ============================================================

const MatrixEmpty = memo(
    function MatrixEmpty({
        hasAssignments,

        disabled,

        onResetFilters,
    }) {
        return (
            <div className="
                flex min-h-[180px]
                flex-col items-center
                justify-center
                border-t border-slate-100
                px-4 py-7 text-center
                dark:border-white/[0.06]
            ">
                <div className="
                    mb-3 flex h-12 w-12
                    items-center justify-center
                    rounded-xl
                    bg-slate-100
                    text-slate-400
                    dark:bg-white/[0.05]
                    dark:text-slate-500
                ">
                    {hasAssignments ? (
                        <Users size={22} />
                    ) : (
                        <ClipboardList size={22} />
                    )}
                </div>

                <h3 className="
                    text-sm font-bold
                    text-slate-700
                    dark:text-slate-200
                ">
                    {hasAssignments

                        ? "O‘quvchilar topilmadi"

                        : "Topshiriqlar topilmadi"}
                </h3>

                <p className="
                    mt-1 text-xs
                    text-slate-500
                    dark:text-slate-400
                ">
                    Qidiruv yoki filtrlarni o‘zgartirib ko‘ring.
                </p>

                {typeof onResetFilters === "function" && (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={onResetFilters}
                        className="
                            mt-3 inline-flex
                            items-center gap-1.5
                            rounded-lg border
                            border-slate-200
                            px-3 py-2
                            text-xs font-medium
                            text-slate-600
                            hover:text-violet-600
                            disabled:opacity-50
                            dark:border-white/10
                            dark:text-slate-300
                            dark:hover:text-violet-400
                        "
                    >
                        <RotateCcw size={13} />

                        Filtrlarni tozalash
                    </button>
                )}
            </div>
        );
    }
);


// ============================================================
// MAIN MATRIX COMPONENT
// ============================================================
//
// New inspector integration props:
//
// selectedStudentId:
//     The currently selected student ID.
//
// onSelectStudent:
//     Callback receiving the normalized student ID.
//
// The parent component is responsible for opening
// and closing the student inspector.
//
// ============================================================

function MentorProgressMatrix({
    matrix = null,

    loading = false,

    refreshing = false,

    error = null,

    disabled = false,

    selectedStudentId = null,

    onSelectStudent,

    onRetry,

    onResetFilters,

    onAssignmentPageChange,

    onStudentPageChange,

    className = "",
}) {
    // ========================================================
    // BACKEND MATRIX COLLECTIONS
    // ========================================================

    const assignments = useMemo(
        () =>
            getArray(matrix?.assignments).filter(
                (assignment) =>
                    normalizeId(assignment?.id) !== null
            ),

        [matrix?.assignments]
    );

    const students = useMemo(
        () =>
            getArray(matrix?.students).filter(
                (row) =>
                    getMatrixStudentId(row) !== null
            ),

        [matrix?.students]
    );


    // ========================================================
    // PAGINATION
    // ========================================================

    const assignmentPagination =
        matrix?.assignment_pagination ??
        null;

    const studentPagination =
        matrix?.student_pagination ??
        null;

    const assignmentCount =
        normalizeCount(
            assignmentPagination?.count
        );

    const studentCount =
        normalizeCount(
            studentPagination?.count
        );


    // ========================================================
    // REQUEST STATES
    // ========================================================

    const initialLoading =
        loading && !matrix;

    const isRefreshing =
        refreshing ||
        (
            loading &&
            matrix !== null
        );

    const interactionDisabled =
        disabled ||
        initialLoading ||
        isRefreshing;


    // ========================================================
    // DATA STATE
    // ========================================================

    const hasAssignments =
        assignments.length > 0;

    const hasStudents =
        students.length > 0;

    const hasData =
        hasAssignments &&
        hasStudents;

    const hasHistoricalCells =
        students.some(
            (row) =>
                getArray(row.cells).some(
                    isHistoricalCell
                )
        );


    // ========================================================
    // INITIAL LOADING
    // ========================================================

    if (initialLoading) {
        return (
            <section
                className={cn(
                    PANEL_CLASS,

                    className
                )}
                aria-busy="true"
            >
                <MentorProgressMatrixSkeleton />
            </section>
        );
    }


    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            aria-label="O‘quvchilar progress matritsasi"
            aria-busy={loading || refreshing}
            className={cn(
                PANEL_CLASS,

                className
            )}
        >
            {/* MATRIX HEADER */}

            <MatrixHeader
                studentCount={studentCount}
                assignmentCount={assignmentCount}
                refreshing={isRefreshing}
            />


            {/* REQUEST ERROR */}

            {error && (
                <MatrixError
                    error={error}
                    disabled={interactionDisabled}
                    onRetry={onRetry}
                />
            )}


            {/* RESPONSIVE MATRIX */}

            {hasData ? (
                <>
                    <MatrixTable
                        assignments={assignments}
                        students={students}
                        selectedStudentId={
                            selectedStudentId
                        }
                        disabled={interactionDisabled}
                        onSelectStudent={
                            onSelectStudent
                        }
                    />

                    <MatrixFooter
                        assignmentPagination={
                            assignmentPagination
                        }
                        studentPagination={
                            studentPagination
                        }
                        disabled={interactionDisabled}
                        onAssignmentPageChange={
                            onAssignmentPageChange
                        }
                        onStudentPageChange={
                            onStudentPageChange
                        }
                    />

                    <MatrixLegend
                        hasHistoricalCells={
                            hasHistoricalCells
                        }
                    />
                </>
            ) : (
                !error && (
                    <MatrixEmpty
                        hasAssignments={hasAssignments}
                        disabled={interactionDisabled}
                        onResetFilters={onResetFilters}
                    />
                )
            )}

        </section>
    );
}


// ============================================================
// EXPORT
// ============================================================

export default memo(MentorProgressMatrix);
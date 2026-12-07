import React, {
    memo,
} from "react";

import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Circle,
    Clock3,
    CloudOff,
    Loader2,
    Lock,
    Send,
} from "lucide-react";

import {
    getPreviewLanguageInfo,
} from "../detail/AssignmentCodePreview";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT EDITOR STATUS BAR
// =========================================================
//
// Features:
//
// - Draft synchronization status
// - Unsaved changes indicator
// - Loading and saving states
// - Submission progress
// - Revision conflict indicator
// - Uncertain server response indicator
// - Read-only mode
// - Cursor position
// - Draft revision
// - Indentation information
// - Programming language
// - UTF-8 indicator
// - Dark and light mode
// - Responsive layout
//
// Presentation-only component.
//
// No API requests.
// No Redux mutations.
// No source code execution.
//
// =========================================================


// =========================================================
// EDITOR STATE CONSTANTS
// =========================================================
//
// These are frontend presentation states.
//
// They are not backend submission statuses.
//
// The workspace controller will translate Redux
// and local editor states into these values.
//
// =========================================================

export const ASSIGNMENT_EDITOR_STATUS = Object.freeze({
    IDLE: "idle",

    LOADING: "loading",

    STARTING: "starting",

    SAVED: "saved",

    UNSAVED: "unsaved",

    SAVING: "saving",

    SUBMITTING: "submitting",

    REFRESHING: "refreshing",

    CONFLICT: "conflict",

    UNCERTAIN: "uncertain",

    ERROR: "error",

    READ_ONLY: "read_only",
});


// =========================================================
// STATUS DESTRUCTURING
// =========================================================

const {
    IDLE,
    LOADING,
    STARTING,
    SAVED,
    UNSAVED,
    SAVING,
    SUBMITTING,
    REFRESHING,
    CONFLICT,
    UNCERTAIN,
    ERROR,
    READ_ONLY,
} = ASSIGNMENT_EDITOR_STATUS;


// =========================================================
// STATUS COLORS
// =========================================================

const STATUS_COLORS = Object.freeze({
    neutral: `
        text-slate-500

        dark:text-slate-400
    `,

    success: `
        text-emerald-700

        dark:text-emerald-400
    `,

    warning: `
        text-amber-700

        dark:text-amber-400
    `,

    loading: `
        text-cyan-700

        dark:text-cyan-400
    `,

    error: `
        text-red-600

        dark:text-red-400
    `,
});


// =========================================================
// STATUS CONFIGURATION
// =========================================================

const STATUS_CONFIG = Object.freeze({
    [IDLE]: {
        label: "Workspace idle",

        description:
            "Ish maydoni hali tayyor emas.",

        Icon: Circle,

        color: "neutral",

        spinning: false,
    },

    [LOADING]: {
        label: "Loading...",

        description:
            "Qoralama ma’lumotlari yuklanmoqda.",

        Icon: Loader2,

        color: "loading",

        spinning: true,
    },

    [STARTING]: {
        label: "Starting...",

        description:
            "Shaxsiy ish maydoni yaratilmoqda.",

        Icon: Loader2,

        color: "loading",

        spinning: true,
    },

    [SAVED]: {
        label: "Saved",

        description:
            "Qoralama server bilan sinxronlangan.",

        Icon: CheckCircle2,

        color: "success",

        spinning: false,
    },

    [UNSAVED]: {
        label: "Unsaved",

        description:
            "Saqlanmagan o‘zgarishlar mavjud.",

        Icon: Circle,

        color: "warning",

        spinning: false,
    },

    [SAVING]: {
        label: "Saving...",

        description:
            "Qoralama serverga saqlanmoqda.",

        Icon: Loader2,

        color: "loading",

        spinning: true,
    },

    [SUBMITTING]: {
        label: "Submitting...",

        description:
            "Yechim mentorga yuborilmoqda.",

        Icon: Send,

        color: "loading",

        spinning: false,
    },

    [REFRESHING]: {
        label: "Syncing...",

        description:
            "Serverdagi qoralama holati tekshirilmoqda.",

        Icon: Loader2,

        color: "loading",

        spinning: true,
    },

    [CONFLICT]: {
        label: "Revision conflict",

        description:
            "Serverdagi qoralama o‘zgargan. Revision tekshirilishi kerak.",

        Icon: AlertTriangle,

        color: "error",

        spinning: false,
    },

    [UNCERTAIN]: {
        label: "Sync required",

        description:
            "Oxirgi amal serverda bajarilgan yoki bajarilmaganligi hali tasdiqlanmagan.",

        Icon: CloudOff,

        color: "warning",

        spinning: false,
    },

    [ERROR]: {
        label: "Error",

        description:
            "Oxirgi amalni bajarishda xatolik yuz berdi.",

        Icon: AlertCircle,

        color: "error",

        spinning: false,
    },

    [READ_ONLY]: {
        label: "Read only",

        description:
            "Muharrir hozir faqat o‘qish uchun ochilgan.",

        Icon: Lock,

        color: "neutral",

        spinning: false,
    },
});


// =========================================================
// VALIDATE EDITOR STATUS
// =========================================================

export const isValidAssignmentEditorStatus = (
    status
) =>
    typeof status === "string" &&

    Object.prototype.hasOwnProperty.call(
        STATUS_CONFIG,

        status
    );


// =========================================================
// GET STATUS CONFIGURATION
// =========================================================

export function getAssignmentEditorStatusInfo(
    status
) {
    const normalizedStatus =
        isValidAssignmentEditorStatus(status)
            ? status
            : IDLE;

    return {
        status: normalizedStatus,

        ...STATUS_CONFIG[normalizedStatus],
    };
}


// =========================================================
// BUSY STATES
// =========================================================

export const isAssignmentEditorBusy = (
    status
) =>
    [
        LOADING,

        STARTING,

        SAVING,

        SUBMITTING,

        REFRESHING,
    ].includes(status);


// =========================================================
// RECONCILIATION STATES
// =========================================================
//
// Do not allow another write operation when the
// authoritative server state is uncertain.
//
// =========================================================

export const requiresAssignmentEditorSync = (
    status
) =>
    status === CONFLICT ||

    status === UNCERTAIN;


// =========================================================
// SHARED STYLES
// =========================================================

const STATUS_BAR_CLASS = `
    flex min-w-0 shrink-0 flex-wrap

    items-center justify-between

    gap-x-3 gap-y-1.5

    border-y border-slate-200

    bg-slate-50

    px-3 py-2

    font-mono text-[10px]

    text-slate-500

    dark:border-[#263244]

    dark:bg-[#101925]

    dark:text-slate-400
`;


// =========================================================
// NORMALIZE POSITIVE INTEGER
// =========================================================

const normalizePositiveInteger = (
    value
) =>
    Number.isSafeInteger(value) && value > 0
        ? value
        : null;


// =========================================================
// NORMALIZE REVISION
// =========================================================
//
// Revision zero is valid.
//
// Never display a fake revision when the server
// has not returned one.
//
// =========================================================

const normalizeRevision = (
    value
) =>
    Number.isSafeInteger(value) && value >= 0
        ? value
        : null;


// =========================================================
// NORMALIZE CURSOR POSITION
// =========================================================

const normalizeCursorPosition = (
    cursor
) => {
    const lineNumber =
        normalizePositiveInteger(
            cursor?.lineNumber
        );

    const column =
        normalizePositiveInteger(
            cursor?.column
        );

    if (
        lineNumber === null ||

        column === null
    ) {
        return null;
    }

    return {
        lineNumber,

        column,
    };
};


// =========================================================
// STATUS INDICATOR
// =========================================================

const EditorStatusIndicator = memo(
    function EditorStatusIndicator({
        status,
    }) {
        const config =
            getAssignmentEditorStatusInfo(
                status
            );

        const Icon =
            config.Icon;

        const colorClass =
            STATUS_COLORS[config.color] ||

            STATUS_COLORS.neutral;

        return (
            <span
                role="status"

                aria-live="polite"

                title={config.description}

                className={`
                    inline-flex min-w-0

                    items-center gap-1.5

                    font-semibold

                    ${colorClass}
                `}
            >

                {/* Status icon */}

                <Icon
                    size={13}

                    strokeWidth={1.8}

                    aria-hidden="true"

                    className={`
                        shrink-0

                        ${
                            config.spinning
                                ? "motion-safe:animate-spin"
                                : ""
                        }
                    `}
                />


                {/* Status label */}

                <span className="break-words">

                    {config.label}

                </span>

                <span className="sr-only">

                    {config.description}

                </span>

            </span>
        );
    }
);


// =========================================================
// UNSAVED CHANGES INDICATOR
// =========================================================
//
// A draft can have unsaved changes while another
// operation is running.
//
// Do not hide this fact behind a loading status.
//
// =========================================================

const UnsavedChangesIndicator = memo(
    function UnsavedChangesIndicator({
        visible,
    }) {
        if (!visible) {
            return null;
        }

        return (
            <span
                title="Saqlanmagan o‘zgarishlar mavjud"

                className="
                    inline-flex items-center gap-1

                    text-amber-700

                    dark:text-amber-400
                "
            >
                <span
                    aria-hidden="true"

                    className="
                        h-1.5 w-1.5

                        shrink-0 rounded-full

                        bg-current
                    "
                />

                <span>
                    Modified
                </span>

            </span>
        );
    }
);


// =========================================================
// READ-ONLY INDICATOR
// =========================================================

const ReadOnlyIndicator = memo(
    function ReadOnlyIndicator({
        visible,
    }) {
        if (!visible) {
            return null;
        }

        return (
            <span
                title="Kod muharriri faqat o‘qish uchun"

                className="
                    inline-flex items-center gap-1

                    text-slate-500

                    dark:text-slate-400
                "
            >
                <Lock
                    size={11}

                    strokeWidth={1.8}

                    aria-hidden="true"
                />

                READ ONLY

            </span>
        );
    }
);


// =========================================================
// METADATA SEPARATOR
// =========================================================

const MetadataSeparator = memo(
    function MetadataSeparator() {
        return (
            <span
                aria-hidden="true"

                className="
                    h-3 w-px shrink-0

                    bg-slate-300/80

                    dark:bg-[#344256]
                "
            />
        );
    }
);


// =========================================================
// REVISION INDICATOR
// =========================================================

const RevisionIndicator = memo(
    function RevisionIndicator({
        revision,
    }) {
        const normalized =
            normalizeRevision(
                revision
            );

        if (normalized === null) {
            return null;
        }

        return (
            <span
                title={`Serverdagi qoralama revision: ${normalized}`}

                className="
                    whitespace-nowrap

                    tabular-nums
                "
            >
                Rev. {normalized}
            </span>
        );
    }
);


// =========================================================
// CURSOR POSITION INDICATOR
// =========================================================

const CursorPositionIndicator = memo(
    function CursorPositionIndicator({
        cursor,
    }) {
        const position =
            normalizeCursorPosition(
                cursor
            );

        if (!position) {
            return null;
        }

        return (
            <span
                title="Kursor joylashuvi"

                className="
                    whitespace-nowrap

                    tabular-nums
                "
            >
                Ln {position.lineNumber},
                {" "}
                Col {position.column}
            </span>
        );
    }
);


// =========================================================
// LAST SAVED TIME
// =========================================================
//
// Use the timestamp returned by the server.
//
// Do not generate a client-side timestamp and
// pretend that the draft was saved successfully.
//
// =========================================================

const LastSavedIndicator = memo(
    function LastSavedIndicator({
        savedAt,
    }) {
        if (
            typeof savedAt !== "string" ||

            !savedAt.trim()
        ) {
            return null;
        }

        const date =
            new Date(savedAt);

        if (!Number.isFinite(date.getTime())) {
            return null;
        }

        const formattedTime =
            new Intl.DateTimeFormat(
                "uz-UZ",

                {
                    hour: "2-digit",

                    minute: "2-digit",

                    hour12: false,

                    timeZone: "Asia/Tashkent",
                }
            ).format(date);

        const formattedDate =
            new Intl.DateTimeFormat(
                "uz-UZ",

                {
                    dateStyle: "medium",

                    timeStyle: "medium",

                    timeZone: "Asia/Tashkent",
                }
            ).format(date);

        return (
            <time
                dateTime={savedAt}

                title={`Oxirgi saqlash: ${formattedDate}`}

                className="
                    hidden items-center gap-1

                    whitespace-nowrap

                    2xl:inline-flex
                "
            >
                <Clock3
                    size={11}

                    strokeWidth={1.8}

                    aria-hidden="true"
                />

                {formattedTime}

            </time>
        );
    }
);


// =========================================================
// INDENTATION INDICATOR
// =========================================================

const IndentationIndicator = memo(
    function IndentationIndicator({
        tabSize,
    }) {
        const normalizedTabSize =
            [2, 4, 8].includes(tabSize)
                ? tabSize
                : 4;

        return (
            <span
                title="Tab uchun bo‘sh joylar soni"

                className="whitespace-nowrap"
            >
                Spaces: {normalizedTabSize}
            </span>
        );
    }
);


// =========================================================
// LANGUAGE INDICATOR
// =========================================================

const LanguageIndicator = memo(
    function LanguageIndicator({
        language,
    }) {
        const info =
            getPreviewLanguageInfo(
                language
            );

        const label =
            info.id === "output"
                ? "Plain text"
                : info.label;

        return (
            <span
                title={`Muharrir tili: ${label}`}

                className="
                    max-w-full

                    break-words

                    font-semibold

                    text-cyan-700

                    dark:text-cyan-400
                "
            >
                {label}
            </span>
        );
    }
);


// =========================================================
// MAIN EDITOR STATUS BAR
// =========================================================
//
// Props:
//
// status:
//     ASSIGNMENT_EDITOR_STATUS value.
//
// dirty:
//     Local source differs from saved source.
//
// readOnly:
//     Whether editing is disabled.
//
// cursor:
//     { lineNumber, column }
//
// revision:
//     Last confirmed server revision.
//
// savedAt:
//     Last confirmed server draft timestamp.
//
// settings:
//     Shared editor settings.
//
// language:
//     Assignment programming language.
//
// className:
//     Additional styling.
//
// =========================================================

function AssignmentEditorStatusBar({
    status = IDLE,

    dirty = false,

    readOnly = false,

    cursor = null,

    revision = null,

    savedAt = null,

    settings,

    language = "",

    className = "",
}) {

    // =====================================================
    // NORMALIZE STATUS
    // =====================================================
    //
    // Never report Saved if unsaved changes exist.
    //
    // =====================================================

    const normalizedStatus =
        isValidAssignmentEditorStatus(status)
            ? status
            : IDLE;

    const displayStatus =
        normalizedStatus === SAVED && dirty
            ? UNSAVED
            : normalizedStatus === SAVED && readOnly
                ? READ_ONLY
                : normalizedStatus;


    // =====================================================
    // ADDITIONAL STATUS INDICATORS
    // =====================================================

    const showModified =
        dirty === true &&

        displayStatus !== UNSAVED;

    const showReadOnly =
        readOnly === true &&

        displayStatus !== READ_ONLY;

    const hasRevision =
        normalizeRevision(revision) !== null;


    // =====================================================
    // COMPONENT RENDER
    // =====================================================

    return (
        <div
            aria-label="Kod muharriri holati"

            className={`
                ${STATUS_BAR_CLASS}

                ${className}
            `}
        >

            {/* =========================================
                LEFT — DRAFT SYNCHRONIZATION STATUS
            ========================================= */}

            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center gap-x-2 gap-y-1
                "
            >

                <EditorStatusIndicator
                    status={displayStatus}
                />

                <UnsavedChangesIndicator
                    visible={showModified}
                />

                <ReadOnlyIndicator
                    visible={showReadOnly}
                />

                {hasRevision && (
                    <>
                        <MetadataSeparator />

                        <RevisionIndicator
                            revision={revision}
                        />
                    </>
                )}

                <LastSavedIndicator
                    savedAt={savedAt}
                />

            </div>


            {/* =========================================
                RIGHT — EDITOR INFORMATION
            ========================================= */}

            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center gap-x-3 gap-y-1
                "
            >

                {/* Cursor position */}

                <CursorPositionIndicator
                    cursor={cursor}
                />


                {/* Indentation */}

                <IndentationIndicator
                    tabSize={settings?.tabSize}
                />


                {/* Encoding */}

                <span
                    title="Matn kodlash formati"

                    className="whitespace-nowrap"
                >
                    UTF-8
                </span>


                {/* Programming language */}

                <LanguageIndicator
                    language={language}
                />

            </div>

        </div>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentEditorStatusBar);
import React, {
    memo,
    useState,
} from "react";
import { Link } from "react-router-dom";

import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Clock3,
    Code2,
    FileCode2,
    Loader2,
    Lock,
    Play,
    RefreshCw,
    ShieldCheck,
    Terminal,
} from "lucide-react";

import {
    getAssignmentAvailability,
    isValidAssignmentSlug,
} from "../../../utils/assignments/assignmentFormatters";

import useAssignmentWorkspace, {
    ASSIGNMENT_AUTOSAVE_DELAY,
} from "../../../hooks/assignments/useAssignmentWorkspace";

import AssignmentCodePreview
    from "../detail/AssignmentCodePreview";

import AssignmentCodeEditor, {
    DEFAULT_ASSIGNMENT_EDITOR_SETTINGS,
} from "./AssignmentCodeEditor";

import AssignmentEditorToolbar
    from "./AssignmentEditorToolbar";

import AssignmentEditorStatusBar, {
    ASSIGNMENT_EDITOR_STATUS,
} from "./AssignmentEditorStatusBar";

import AssignmentEditorActions
    from "./AssignmentEditorActions";

import AssignmentSubmitModal
    from "./AssignmentSubmitModal";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT EDITOR PANEL
// =========================================================
//
// Features:
//
// - Private student workspace
// - Explicit workspace initialization
// - Monaco Editor
// - Editor settings
// - Cursor tracking
// - Draft autosave
// - Manual draft saving
// - Revision conflict resolution
// - Server reconciliation
// - Custom submission modal
// - Submission snapshot protection
// - Submission success callback
// - Account isolation
// - Focus Mode
// - Responsive design
// - Dark and light mode
//
// API and Redux operations:
//
// useAssignmentWorkspace.js
//
// Student source code is never executed.
//
// =========================================================


const STATUS = ASSIGNMENT_EDITOR_STATUS;


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    flex min-w-0 min-h-[480px]

    flex-col overflow-hidden

    rounded-xl border

    border-slate-200
    bg-white

    shadow-sm

    dark:border-[#263244]
    dark:bg-[#111925]

    lg:h-full lg:min-h-0
`;

const TOOLBAR_CLASS = `
    flex min-w-0 shrink-0 flex-wrap

    items-center justify-between gap-2

    border-b border-slate-200

    bg-slate-50

    px-3 py-2.5

    dark:border-[#263244]
    dark:bg-[#151e2c]
`;

const BUTTON_CLASS = `
    inline-flex min-h-[36px]

    items-center justify-center gap-2

    rounded-lg border

    border-slate-200
    bg-white

    px-3 py-2

    text-xs font-semibold

    text-slate-700

    transition-colors duration-150

    enabled:hover:border-cyan-300
    enabled:hover:text-cyan-700

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:border-[#344256]
    dark:bg-[#182333]
    dark:text-slate-300

    dark:enabled:hover:border-cyan-500/30
    dark:enabled:hover:text-cyan-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    motion-reduce:transition-none
`;

const PRIMARY_BUTTON_CLASS = `
    inline-flex min-h-[42px]

    items-center justify-center gap-2

    rounded-lg

    bg-gradient-to-r

    from-cyan-600
    to-indigo-600

    px-4 py-2.5

    text-sm font-semibold
    text-white

    shadow-sm shadow-cyan-500/10

    transition-colors duration-150

    enabled:hover:brightness-110

    disabled:cursor-not-allowed
    disabled:opacity-40

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    motion-reduce:transition-none
`;

const NOTICE_CLASS = `
    rounded-lg border

    border-amber-200
    bg-amber-50

    p-3

    text-xs leading-relaxed

    text-amber-700

    dark:border-amber-500/15
    dark:bg-amber-500/[0.06]
    dark:text-amber-300
`;


// =========================================================
// SHARED HELPERS
// =========================================================

function getErrorMessage(error, fallback) {
    if (typeof error === "string" && error.trim()) {
        return error;
    }

    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    return fallback;
}

function getAssignmentOwnerId(assignment) {
    return (
        assignment?.created_by?.id ??
        assignment?.created_by?.pk ??
        null
    );
}

function isAssignmentOwner(assignment, userId) {
    const ownerId = getAssignmentOwnerId(assignment);

    return (
        ownerId !== null &&
        userId !== null &&
        userId !== undefined &&
        String(ownerId) === String(userId)
    );
}


// =========================================================
// PLACEHOLDER TOOLBAR
// =========================================================

const PlaceholderToolbar = memo(
    function PlaceholderToolbar({
        label = "Code Editor",
    }) {
        return (
            <div className={TOOLBAR_CLASS}>

                <div className="flex min-w-0 items-center gap-2">

                    <div
                        aria-hidden="true"
                        className="hidden shrink-0 gap-1 sm:flex"
                    >
                        <span className="h-2 w-2 rounded-full bg-red-400" />

                        <span className="h-2 w-2 rounded-full bg-amber-400" />

                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    </div>

                    <span
                        aria-hidden="true"
                        className="
                            hidden h-5 w-px

                            bg-slate-200
                            dark:bg-[#344256]

                            sm:block
                        "
                    />

                    <FileCode2
                        size={16}
                        aria-hidden="true"
                        className="
                            shrink-0

                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <span
                        className="
                            truncate

                            text-xs font-semibold

                            text-slate-700
                            dark:text-slate-200
                        "
                    >
                        {label}
                    </span>

                </div>

                <span
                    className="
                        font-mono text-[9px]

                        uppercase tracking-widest

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    CODE LAB PRO
                </span>

            </div>
        );
    }
);


// =========================================================
// PLACEHOLDER FOOTER
// =========================================================

const PlaceholderFooter = memo(
    function PlaceholderFooter() {
        return (
            <div
                className="
                    flex shrink-0 flex-wrap

                    items-center justify-between gap-2

                    border-t border-slate-200

                    bg-slate-50

                    px-3 py-2

                    font-mono text-[10px]

                    text-slate-500

                    dark:border-[#263244]
                    dark:bg-[#101925]
                    dark:text-slate-400
                "
            >

                <span className="inline-flex items-center gap-1.5">

                    <ShieldCheck
                        size={13}
                        aria-hidden="true"
                        className="
                            text-emerald-600
                            dark:text-emerald-400
                        "
                    />

                    PRIVATE WORKSPACE

                </span>

                <span>UTF-8</span>

            </div>
        );
    }
);


// =========================================================
// SHARED WORKSPACE PLACEHOLDER
// =========================================================
//
// Used by:
// - Loading state
// - Error state
// - Start workspace state
// - Mentor mode
// - Closed assignment state
//
// =========================================================

function WorkspacePlaceholder({
    Icon = Code2,

    title,

    message,

    label = "FSOCIETY // WORKSPACE",

    loading = false,

    danger = false,

    children,

    className = "",
}) {
    return (
        <section
            aria-busy={loading}
            className={`${PANEL_CLASS} ${className}`}
        >

            <PlaceholderToolbar />

            <div
                className="
                    relative isolate

                    flex min-h-[300px] min-w-0

                    flex-1 flex-col

                    items-center justify-center

                    overflow-auto

                    bg-[#f8fafc]

                    p-5 text-center

                    dark:bg-[#0b111b]
                "
            >

                {/* Decorative grid */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute

                        inset-0 -z-10

                        opacity-40
                        dark:opacity-20

                        [background-image:linear-gradient(to_right,rgba(100,116,139,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.08)_1px,transparent_1px)]

                        [background-size:24px_24px]
                    "
                />

                {/* Decorative glow */}

                <div
                    aria-hidden="true"
                    className={`
                        pointer-events-none absolute

                        -z-10

                        h-56 w-56 rounded-full

                        blur-3xl

                        ${
                            danger
                                ? "bg-red-500/[0.07]"
                                : "bg-cyan-500/[0.07]"
                        }
                    `}
                />

                {/* Main icon */}

                <div
                    className={`
                        relative mb-4

                        flex h-[72px] w-[72px]

                        shrink-0 items-center justify-center

                        rounded-2xl border

                        ${
                            danger
                                ? `
                                    border-red-200
                                    bg-red-50
                                    text-red-600

                                    dark:border-red-500/15
                                    dark:bg-red-500/10
                                    dark:text-red-400
                                `
                                : `
                                    border-cyan-200
                                    bg-cyan-50
                                    text-cyan-700

                                    dark:border-cyan-500/15
                                    dark:bg-cyan-500/[0.07]
                                    dark:text-cyan-400
                                `
                        }
                    `}
                >

                    <div
                        aria-hidden="true"
                        className="
                            pointer-events-none absolute

                            -inset-2 rotate-6

                            rounded-2xl border border-current

                            opacity-10
                        "
                    />

                    <Icon
                        size={34}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />

                </div>

                {/* Workspace identifier */}

                <span
                    className={`
                        inline-flex items-center gap-2

                        font-mono text-[10px]

                        uppercase tracking-[0.15em]

                        ${
                            danger
                                ? "text-red-600 dark:text-red-400"
                                : "text-cyan-700 dark:text-cyan-400"
                        }
                    `}
                >

                    {loading && (
                        <Loader2
                            size={14}
                            aria-hidden="true"
                            className="motion-safe:animate-spin"
                        />
                    )}

                    {label}

                </span>

                {/* Message */}

                <div
                    role={
                        danger
                            ? "alert"
                            : loading
                                ? "status"
                                : undefined
                    }
                    className="mt-2 w-full max-w-sm space-y-2"
                >

                    <h2
                        className="
                            break-words

                            text-lg font-extrabold

                            tracking-tight

                            text-slate-900
                            dark:text-white

                            sm:text-xl
                        "
                    >
                        {title}
                    </h2>

                    {message && (
                        <p
                            className="
                                break-words

                                text-xs leading-relaxed

                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            {message}
                        </p>
                    )}

                </div>

                {children}

            </div>

            <PlaceholderFooter />

        </section>
    );
}


// =========================================================
// WORKSPACE LOADING
// =========================================================

const WorkspaceLoading = memo(
    function WorkspaceLoading({
        className = "",
    }) {
        return (
            <WorkspacePlaceholder
                Icon={Code2}

                label="LOADING WORKSPACE"

                title="Ish maydoni yuklanmoqda"

                message="Shaxsiy qoralama ma’lumotlari olinmoqda..."

                loading

                className={className}
            />
        );
    }
);


// =========================================================
// WORKSPACE ERROR
// =========================================================

const WorkspaceError = memo(
    function WorkspaceError({
        error,

        busy = false,

        onRetry,

        className = "",
    }) {
        return (
            <WorkspacePlaceholder
                Icon={AlertCircle}

                label="WORKSPACE ERROR"

                title="Ish maydoni yuklanmadi"

                message={getErrorMessage(
                    error,
                    "Ish maydonini yuklab bo‘lmadi."
                )}

                danger

                className={className}
            >

                {typeof onRetry === "function" && (
                    <button
                        type="button"

                        disabled={busy}

                        onClick={() => {
                            void onRetry();
                        }}

                        className={`${BUTTON_CLASS} mt-4`}
                    >

                        <RefreshCw
                            size={15}
                            aria-hidden="true"
                            className={
                                busy
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        Qayta urinish

                    </button>
                )}

            </WorkspacePlaceholder>
        );
    }
);


// =========================================================
// START WORKSPACE PANEL
// =========================================================
//
// Opening the assignment must not automatically
// create a student submission.
//
// =========================================================

function StartWorkspacePanel({
    assignment,

    workspace,

    isOwner = false,

    className = "",
}) {

    const availability =
        getAssignmentAvailability(
            assignment,
            Date.now()
        );

    const blocked =
        isOwner ||
        availability?.available !== true;

    const starting =
        workspace.status === STATUS.STARTING;

    const refreshing =
        workspace.status === STATUS.REFRESHING;

    const requiresSync =
        Boolean(workspace.syncRequired);

    const title =
        isOwner
            ? "Mentor rejimi"
            : blocked
                ? "Ish maydoni yopilgan"
                : "Yechim yozishni boshlang";

    const message =
        isOwner
            ? "Siz ushbu topshiriq muallifisiz. O‘quvchilar yuborgan yechimlar mentor bo‘limida tekshiriladi."
            : blocked
                ? (
                    availability?.label ||
                    "Hozir ushbu topshiriqni boshlash mumkin emas."
                )
                : "Shaxsiy kod muharriringizni oching va topshiriqni bajarishni boshlang.";


    return (
        <WorkspacePlaceholder
            Icon={blocked ? Lock : Code2}

            title={title}

            message={message}

            className={className}
        >

            {/* Start workspace */}

            {!blocked && !requiresSync && (
                <button
                    type="button"

                    disabled={!workspace.canStart}

                    aria-busy={starting}

                    onClick={() => {
                        void workspace.start();
                    }}

                    className={`
                        ${PRIMARY_BUTTON_CLASS}

                        mt-5 min-w-[200px]
                    `}
                >

                    {starting ? (
                        <Loader2
                            size={18}
                            aria-hidden="true"
                            className="motion-safe:animate-spin"
                        />
                    ) : (
                        <Play
                            size={17}
                            aria-hidden="true"
                        />
                    )}

                    {starting
                        ? "Ish maydoni ochilmoqda..."
                        : "Topshiriqni boshlash"}

                </button>
            )}


            {/* Error / uncertain start */}

            {(workspace.error || requiresSync) && (
                <div
                    role="alert"

                    className={`
                        ${NOTICE_CLASS}

                        mt-4 w-full max-w-sm

                        space-y-2 text-left
                    `}
                >

                    <div className="flex items-start gap-2">

                        <AlertTriangle
                            size={16}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0"
                        />

                        <p className="min-w-0 break-words">

                            {getErrorMessage(
                                workspace.error,
                                "Server holatini tekshirish kerak."
                            )}

                        </p>

                    </div>

                    <button
                        type="button"

                        disabled={workspace.busy}

                        onClick={() => {
                            void workspace.reconcile();
                        }}

                        className={BUTTON_CLASS}
                    >

                        <RefreshCw
                            size={14}
                            aria-hidden="true"
                            className={
                                refreshing
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        Server holatini tekshirish

                    </button>

                </div>
            )}


            {/* Workspace features */}

            {!blocked && (
                <div
                    className="
                        mt-5 flex flex-wrap

                        items-center justify-center

                        gap-x-4 gap-y-2

                        text-[10px]

                        text-slate-500
                        dark:text-slate-400
                    "
                >

                    <span className="inline-flex items-center gap-1.5">

                        <ShieldCheck
                            size={14}
                            aria-hidden="true"
                            className="text-emerald-500"
                        />

                        Shaxsiy qoralama

                    </span>

                    <span className="inline-flex items-center gap-1.5">

                        <Clock3
                            size={14}
                            aria-hidden="true"
                            className="text-cyan-500"
                        />

                        Autosave

                    </span>

                    <span className="inline-flex items-center gap-1.5">

                        <Terminal
                            size={14}
                            aria-hidden="true"
                            className="text-indigo-500"
                        />

                        Monaco Editor

                    </span>

                </div>
            )}

        </WorkspacePlaceholder>
    );
}


// =========================================================
// AUTOSAVE SWITCH
// =========================================================

const AutosaveSwitch = memo(
    function AutosaveSwitch({
        enabled,

        disabled = false,

        onChange,
    }) {
        return (
            <button
                type="button"

                role="switch"

                aria-label="Avtomatik saqlash"

                aria-checked={enabled}

                disabled={disabled}

                onClick={() => onChange(!enabled)}

                className={`
                    relative inline-flex

                    h-5 w-9 shrink-0

                    items-center

                    rounded-full border

                    transition-colors duration-150

                    disabled:cursor-not-allowed
                    disabled:opacity-40

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-cyan-500

                    motion-reduce:transition-none

                    ${
                        enabled
                            ? `
                                border-emerald-600
                                bg-emerald-600
                            `
                            : `
                                border-slate-300
                                bg-slate-200

                                dark:border-[#344256]
                                dark:bg-[#263244]
                            `
                    }
                `}
            >

                <span
                    aria-hidden="true"
                    className={`
                        pointer-events-none absolute

                        left-0.5

                        h-3.5 w-3.5

                        rounded-full

                        bg-white shadow-sm

                        transition-transform duration-150

                        motion-reduce:transition-none

                        ${
                            enabled
                                ? "translate-x-4"
                                : "translate-x-0"
                        }
                    `}
                />

            </button>
        );
    }
);


// =========================================================
// AUTOSAVE CONTROL BAR
// =========================================================

function AutosaveControlBar({
    workspace,
}) {

    const enabled =
        workspace.autosaveEnabled;

    const effectivePaused =
        enabled &&
        (
            workspace.autosavePaused ||
            Boolean(workspace.syncRequired) ||
            workspace.readOnly
        );

    const label =
        !enabled
            ? "O‘chirilgan"
            : effectivePaused
                ? "Vaqtincha to‘xtatilgan"
                : `${ASSIGNMENT_AUTOSAVE_DELAY / 1000} soniya`;


    return (
        <div
            className="
                flex min-w-0 flex-wrap

                items-center justify-between gap-2

                border-b border-slate-200

                bg-slate-50/70

                px-3 py-2

                dark:border-[#263244]
                dark:bg-[#101925]
            "
        >

            {/* Autosave control */}

            <div className="flex min-w-0 flex-wrap items-center gap-2">

                <AutosaveSwitch
                    enabled={enabled}

                    disabled={Boolean(workspace.syncRequired)}

                    onChange={workspace.setAutosaveEnabled}
                />

                <span
                    className="
                        text-[11px] font-semibold

                        text-slate-700
                        dark:text-slate-300
                    "
                >
                    Autosave
                </span>

                <span
                    className={`
                        text-[10px]

                        ${
                            enabled && !effectivePaused
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-slate-500 dark:text-slate-400"
                        }
                    `}
                >
                    {label}
                </span>

            </div>


            {/* Server refresh */}

            <button
                type="button"

                disabled={workspace.busy}

                title="Serverdagi qoralama va yechim holatini yangilash"

                onClick={() => {
                    void workspace.reconcile();
                }}

                className="
                    inline-flex min-h-[28px]

                    items-center gap-1.5

                    rounded-md

                    px-2 py-1

                    text-[10px]

                    text-slate-500

                    enabled:hover:bg-slate-200/60
                    enabled:hover:text-cyan-700

                    disabled:cursor-not-allowed
                    disabled:opacity-40

                    dark:text-slate-400

                    dark:enabled:hover:bg-white/[0.05]
                    dark:enabled:hover:text-cyan-300

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-cyan-500
                "
            >

                <RefreshCw
                    size={13}
                    aria-hidden="true"
                    className={
                        workspace.status === STATUS.REFRESHING
                            ? "motion-safe:animate-spin"
                            : ""
                    }
                />

                Yangilash

            </button>

        </div>
    );
}


// =========================================================
// REVISION STAT
// =========================================================

function RevisionStat({
    label,

    revision,

    highlighted = false,
}) {
    return (
        <div
            className={`
                rounded-lg border

                bg-white p-2.5

                dark:bg-[#111925]

                ${
                    highlighted
                        ? `
                            border-amber-200

                            text-amber-700

                            dark:border-amber-500/15
                            dark:text-amber-300
                        `
                        : `
                            border-slate-200

                            text-slate-700

                            dark:border-[#344256]
                            dark:text-slate-200
                        `
                }
            `}
        >

            <p className="text-[10px] opacity-80">
                {label}
            </p>

            <p className="mt-1 font-mono text-lg font-bold">
                {revision ?? "—"}
            </p>

        </div>
    );
}


// =========================================================
// CONFLICT RESOLUTION PANEL
// =========================================================
//
// The local source must never be silently replaced.
//
// Server source is shown through a read-only preview.
//
// Choosing the local version still requires
// an explicit manual save.
//
// =========================================================

function WorkspaceConflictPanel({
    workspace,

    assignment,
}) {

    const remote =
        workspace.remoteSubmission;

    if (
        workspace.syncRequired !== STATUS.CONFLICT ||
        !remote
    ) {
        return null;
    }

    const sameSubmission =
        String(remote.id) ===
        String(workspace.submission?.id);

    const canKeepLocal =
        sameSubmission &&

        remote.can_edit_draft === true &&

        remote.is_accepted !== true &&

        getAssignmentAvailability(
            assignment,
            Date.now()
        )?.available === true;


    // =====================================================
    // USE SERVER SOURCE
    // =====================================================

    const handleUseServer = () => {

        if (workspace.busy) {
            return;
        }

        const confirmed = window.confirm(
            "Serverdagi kodni yuklaysizmi? Mahalliy variant almashtiriladi. Kerak bo‘lsa, avval uni nusxalab oling."
        );

        if (!confirmed) {
            return;
        }

        workspace.resolveConflict("server");
    };


    // =====================================================
    // KEEP LOCAL SOURCE
    // =====================================================

    const handleKeepLocal = () => {

        if (
            !canKeepLocal ||
            workspace.busy
        ) {
            return;
        }

        workspace.resolveConflict("local");
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Qoralama versiyalari"

            className="
                space-y-3

                border-b border-amber-200

                bg-amber-50/70

                p-3

                dark:border-amber-500/15
                dark:bg-amber-500/[0.04]
            "
        >

            {/* Conflict header */}

            <div className="flex min-w-0 items-start gap-2">

                <AlertTriangle
                    size={18}
                    aria-hidden="true"
                    className="
                        mt-0.5 shrink-0

                        text-amber-600
                        dark:text-amber-400
                    "
                />

                <div className="min-w-0">

                    <h3
                        className="
                            text-xs font-bold

                            text-amber-800
                            dark:text-amber-300
                        "
                    >
                        Ikkita qoralama versiyasi mavjud
                    </h3>

                    <p
                        className="
                            mt-1 text-[11px]

                            leading-relaxed

                            text-amber-700
                            dark:text-amber-300/80
                        "
                    >
                        Mahalliy kodingiz muharrirda
                        saqlab turilibdi.

                        Serverdagi variantni tekshiring
                        va qaysi kod bilan davom etishni
                        tanlang.
                    </p>

                </div>

            </div>


            {/* Revision comparison */}

            <div className="grid grid-cols-2 gap-2">

                <RevisionStat
                    label="Avvalgi revision"
                    revision={workspace.revision}
                />

                <RevisionStat
                    label="Server revision"
                    revision={remote.draft_revision}
                    highlighted
                />

            </div>


            {/* Server code preview */}

            <details
                className="
                    overflow-hidden

                    rounded-lg border

                    border-slate-200
                    bg-white

                    dark:border-[#344256]
                    dark:bg-[#111925]
                "
            >

                <summary
                    className="
                        cursor-pointer

                        px-3 py-2

                        text-xs font-medium

                        text-slate-700
                        dark:text-slate-200

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    Serverdagi kodni ko‘rish
                </summary>

                <div className="p-2">

                    <AssignmentCodePreview
                        code={remote.draft_code}

                        language={assignment.language}

                        title="Server draft"

                        variant="code"
                    />

                </div>

            </details>


            {/* Conflict actions */}

            <div className="flex flex-wrap gap-2">

                <button
                    type="button"

                    disabled={
                        !canKeepLocal ||
                        workspace.busy
                    }

                    onClick={handleKeepLocal}

                    className={`${BUTTON_CLASS} flex-1`}
                >

                    <Code2
                        size={15}
                        aria-hidden="true"
                    />

                    Mahalliy kodni saqlab qolish

                </button>

                <button
                    type="button"

                    disabled={workspace.busy}

                    onClick={handleUseServer}

                    className={`${BUTTON_CLASS} flex-1`}
                >

                    <RefreshCw
                        size={15}
                        aria-hidden="true"
                    />

                    Server kodini olish

                </button>

            </div>

            <p
                className="
                    text-[10px] leading-relaxed

                    text-amber-700
                    dark:text-amber-400
                "
            >
                Mahalliy variantni tanlaganingizda autosave
                vaqtincha to‘xtatiladi. Serverga yozish uchun
                Saqlash tugmasini alohida bosing.
            </p>

        </section>
    );
}


// =========================================================
// SUBMISSION SUCCESS MESSAGE
// =========================================================

const SubmissionSuccess = memo(
    function SubmissionSuccess({ daily }) {
        return (
            <div
                role="status"

                className="
                    flex items-start gap-2

                    border-b border-emerald-200

                    bg-emerald-50

                    px-3 py-2

                    text-[11px]

                    text-emerald-700

                    dark:border-emerald-500/15
                    dark:bg-emerald-500/[0.05]
                    dark:text-emerald-300
                "
            >

                <CheckCircle2
                    size={16}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0"
                />

                <span className="min-w-0 break-words">

                    {daily ? (
                        <>
                            Yechimingiz yuborildi! Mentor tekshiruvi kutilmoqda.{" "}
                            <Link
                                to="/daily-tasks"
                                className="font-semibold underline underline-offset-2"
                            >
                                Bugungi topshiriqlarga qaytish
                            </Link>
                        </>
                    ) : (
                        <>
                            Yechimingiz muvaffaqiyatli yuborildi.
                            Natijalar bo‘limida yuborilgan kodni
                            va mentor bahosini ko‘rishingiz mumkin.
                        </>
                    )}

                </span>

            </div>
        );
    }
);


// =========================================================
// ACTIVE EDITOR PANEL
// =========================================================

function ActiveEditorPanel({
    assignment,

    workspace,

    isDarkMode,

    focusMode,

    onToggleFocus,

    onSubmitSuccess,

    className,
}) {

    // =====================================================
    // EDITOR SETTINGS
    // =====================================================

    const [editorSettings, setEditorSettings] =
        useState(() => ({
            ...DEFAULT_ASSIGNMENT_EDITOR_SETTINGS,
        }));


    // =====================================================
    // CURSOR STATE
    // =====================================================

    const [cursor, setCursor] =
        useState({
            lineNumber: 1,
            column: 1,
        });


    // =====================================================
    // SUBMISSION STATE
    // =====================================================

    const [submitModalOpen, setSubmitModalOpen] =
        useState(false);

    const [submitted, setSubmitted] =
        useState(false);

    const submitting =
        workspace.status === STATUS.SUBMITTING;


    // =====================================================
    // SAVE DRAFT
    // =====================================================

    const handleSave = () => {

        if (
            !workspace.canSave ||
            submitModalOpen
        ) {
            return;
        }

        void workspace.saveDraft();
    };


    // =====================================================
    // OPEN SUBMISSION MODAL
    // =====================================================

    const handleRequestSubmit = () => {

        if (
            !workspace.canSubmit ||

            workspace.dirty ||

            workspace.busy ||

            workspace.syncRequired
        ) {
            return;
        }

        setSubmitModalOpen(true);
    };


    // =====================================================
    // CLOSE SUBMISSION MODAL
    // =====================================================

    const handleCloseSubmitModal = () => {

        if (submitting) {
            return;
        }

        setSubmitModalOpen(false);
    };


    // =====================================================
    // CONFIRM SOLUTION SUBMISSION
    // =====================================================
    //
    // Validate the exact source and revision shown
    // when the submission modal was opened.
    //
    // The workspace hook also performs its own
    // synchronous validation before dispatching.
    //
    // =====================================================

    const handleConfirmSubmit = async (
        studentNote,
        snapshot
    ) => {

        if (
            !submitModalOpen ||

            !workspace.canSubmit ||

            workspace.dirty ||

            workspace.busy ||

            workspace.syncRequired ||

            typeof studentNote !== "string" ||

            !snapshot
        ) {
            return false;
        }

        const sameSnapshot =
            snapshot.assignmentSlug ===
                assignment.slug &&

            String(snapshot.submissionId) ===
                String(workspace.submission?.id) &&

            snapshot.revision ===
                workspace.revision &&

            snapshot.code ===
                workspace.code;

        if (!sameSnapshot) {
            return false;
        }


        // Submit confirmed server draft.

        const success =
            await workspace.submitSolution(
                studentNote
            );

        if (!success) {
            return false;
        }


        // The server confirmed the submission.

        setSubmitted({ dailyItemId: workspace.dailyItemId });

        setSubmitModalOpen(false);


        // Notify the parent page.

        if (typeof onSubmitSuccess === "function") {
            onSubmitSuccess();
        }

        return true;
    };


    // =====================================================
    // LOCAL SOURCE CHANGES
    // =====================================================

    const handleCodeChange = (nextCode) => {

        if (
            submitModalOpen ||

            workspace.readOnly
        ) {
            return;
        }

        setSubmitted(false);

        workspace.changeCode(nextCode);
    };


    // =====================================================
    // EDITOR PANEL RENDER
    // =====================================================

    return (
        <section
            aria-label="Shaxsiy kod muharriri"

            className={`
                ${PANEL_CLASS}

                ${className}
            `}
        >

            {/* =============================================
                TOP — EDITOR TOOLBAR
            ============================================= */}

            <div
                className="
                    min-w-0 shrink-0

                    lg:max-h-[40%]
                    lg:overflow-y-auto
                    lg:overscroll-contain
                "
            >

                <AssignmentEditorToolbar
                    language={assignment.language}

                    code={workspace.code}

                    dirty={workspace.dirty}

                    readOnly={
                        workspace.readOnly ||
                        submitModalOpen
                    }

                    settings={editorSettings}

                    onSettingsChange={setEditorSettings}

                    focusMode={focusMode}

                    onToggleFocus={onToggleFocus}
                />

            </div>


            {/* =============================================
                CENTER — MONACO EDITOR
            ============================================= */}

            <AssignmentCodeEditor
                value={workspace.code}

                language={assignment.language}

                isDarkMode={isDarkMode}

                settings={editorSettings}

                readOnly={
                    workspace.readOnly ||
                    submitModalOpen
                }

                onChange={handleCodeChange}

                onCursorChange={setCursor}

                onSave={handleSave}
            />


            {/* =============================================
                EDITOR STATUS BAR
            ============================================= */}

            <AssignmentEditorStatusBar
                status={workspace.status}

                dirty={workspace.dirty}

                readOnly={workspace.readOnly}

                cursor={cursor}

                revision={workspace.revision}

                savedAt={workspace.savedAt}

                settings={editorSettings}

                language={assignment.language}
            />


            {/* =============================================
                BOTTOM — WORKSPACE CONTROLS
            ============================================= */}

            <div
                className="
                    min-w-0 shrink-0

                    lg:max-h-[45%]
                    lg:overflow-y-auto
                    lg:overscroll-contain
                "
            >

                {/* Autosave controls */}

                <AutosaveControlBar
                    workspace={workspace}
                />


                {/* Revision conflict resolution */}

                <WorkspaceConflictPanel
                    workspace={workspace}

                    assignment={assignment}
                />


                {/* Successful submission feedback */}

                {submitted &&
                    submitted.dailyItemId === workspace.dailyItemId &&
                    !workspace.dirty &&
                    !workspace.error &&
                    !workspace.syncRequired && (
                        <SubmissionSuccess daily={submitted.dailyItemId != null} />
                )}


                {/* Editor actions */}

                <AssignmentEditorActions
                    submission={workspace.submission}

                    status={workspace.status}

                    code={workspace.code}

                    dirty={workspace.dirty}

                    readOnly={workspace.readOnly}

                    canSave={workspace.canSave}

                    canSubmit={workspace.canSubmit}

                    disabled={
                        workspace.busy ||
                        submitModalOpen
                    }

                    error={workspace.error}

                    onSave={handleSave}

                    onRequestSubmit={handleRequestSubmit}

                    onReconcile={workspace.reconcile}
                />

            </div>


            {/* =============================================
                CUSTOM SUBMISSION MODAL
            ============================================= */}

            <AssignmentSubmitModal
                open={submitModalOpen}

                assignment={assignment}

                submission={workspace.submission}

                code={workspace.code}

                revision={workspace.revision}

                dirty={workspace.dirty}

                canSubmit={workspace.canSubmit}

                submitting={submitting}

                error={workspace.error}

                onConfirm={handleConfirmSubmit}

                onClose={handleCloseSubmitModal}
            />

        </section>
    );
}


// =========================================================
// AUTHENTICATED EDITOR PANEL
// =========================================================

function AssignmentEditorPanelContent({
    assignment,

    userId,

    isDarkMode,

    focusMode,

    onToggleFocus,

    onSubmitSuccess,

    className,
}) {

    // =====================================================
    // ASSIGNMENT OWNER
    // =====================================================

    const isOwner =
        isAssignmentOwner(
            assignment,
            userId
        );


    // =====================================================
    // WORKSPACE CONTROLLER
    // =====================================================

    const workspace =
        useAssignmentWorkspace({
            assignment,

            userId,

            enabled: !isOwner,
        });


    // =====================================================
    // MENTOR MODE
    // =====================================================

    if (isOwner) {
        return (
            <StartWorkspacePanel
                assignment={assignment}

                workspace={workspace}

                isOwner

                className={className}
            />
        );
    }


    // =====================================================
    // AUTHENTICATION PROTECTION
    // =====================================================

    if (!workspace.active) {
        return (
            <WorkspaceLoading
                className={className}
            />
        );
    }


    // =====================================================
    // INITIAL REQUEST LOADING
    // =====================================================

    if (
        workspace.loading &&
        !workspace.submission
    ) {
        return (
            <WorkspaceLoading
                className={className}
            />
        );
    }


    // =====================================================
    // INITIAL REQUEST ERROR
    // =====================================================

    if (
        !workspace.loaded &&

        !workspace.submission &&

        workspace.error
    ) {
        return (
            <WorkspaceError
                error={workspace.error}

                busy={workspace.busy}

                onRetry={workspace.reconcile}

                className={className}
            />
        );
    }


    // =====================================================
    // WORKSPACE NOT READY
    // =====================================================

    if (
        !workspace.loaded &&
        !workspace.submission
    ) {
        return (
            <WorkspaceLoading
                className={className}
            />
        );
    }


    // =====================================================
    // START WORKSPACE
    // =====================================================

    if (!workspace.submission) {
        return (
            <StartWorkspacePanel
                assignment={assignment}

                workspace={workspace}

                className={className}
            />
        );
    }


    // =====================================================
    // ACTIVE EDITOR
    // =====================================================
    //
    // Do not unmount an active editor while refreshing
    // or saving an existing draft.
    //
    // =====================================================

    return (
        <ActiveEditorPanel
            assignment={assignment}

            workspace={workspace}

            isDarkMode={isDarkMode}

            focusMode={focusMode}

            onToggleFocus={onToggleFocus}

            onSubmitSuccess={onSubmitSuccess}

            className={className}
        />
    );
}


// =========================================================
// ROOT EDITOR PANEL
// =========================================================

function AssignmentEditorPanel({
    assignment,

    userId,

    isDarkMode = false,

    focusMode = false,

    onToggleFocus,

    onSubmitSuccess,

    className = "",
}) {

    // =====================================================
    // ASSIGNMENT VALIDATION
    // =====================================================

    if (
        !assignment ||

        typeof assignment !== "object" ||

        Array.isArray(assignment) ||

        !isValidAssignmentSlug(assignment.slug)
    ) {
        return (
            <WorkspaceError
                error={{
                    message:
                        "Topshiriq ma’lumotlari noto‘g‘ri.",
                }}

                className={className}
            />
        );
    }


    // =====================================================
    // USER VALIDATION
    // =====================================================

    if (
        userId === null ||

        userId === undefined ||

        String(userId).trim() === ""
    ) {
        return (
            <WorkspaceLoading
                className={className}
            />
        );
    }


    // =====================================================
    // ACCOUNT / ASSIGNMENT ISOLATION
    // =====================================================

    return (
        <AssignmentEditorPanelContent
            key={`${userId}:${assignment.slug}`}

            assignment={assignment}

            userId={String(userId)}

            isDarkMode={isDarkMode}

            focusMode={focusMode}

            onToggleFocus={onToggleFocus}

            onSubmitSuccess={onSubmitSuccess}

            className={className}
        />
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentEditorPanel);
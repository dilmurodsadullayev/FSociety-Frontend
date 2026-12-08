
// src/pages/assignments/mentor/MentorAssignmentsPage.jsx

import React, {
    memo,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    Archive,
    ArrowLeft,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    FilePenLine,
    GraduationCap,
    LayoutGrid,
    Loader2,
    LockKeyhole,
    Plus,
    RefreshCw,
    Rocket,
    Search,
    ShieldCheck,
    X,
} from "lucide-react";


// =========================================================
// SERVICES
// =========================================================

import AssignmentService, {
    getAssignmentError,
} from "../../../services/assignments/assignmentsApi";


// =========================================================
// COMPONENTS
// =========================================================

import MentorAssignmentCard
    from "../../../components/assignments/mentor/assignments/MentorAssignmentCard";

import {
    getMentorUserId,
    hasMentorPermission,
    MentorAssignmentPageState,
} from "./MentorAssignmentCreatePage";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENTS MANAGEMENT PAGE
// =========================================================
//
// Responsibilities:
//
// - Mentor authentication
// - Owned assignments catalog
// - Server-side search
// - Server-side status filters
// - Server-side pagination
// - Assignment lifecycle management
// - Request cancellation
// - Duplicate mutation protection
// - Post-mutation reconciliation
// - Loading / error / empty states
// - Cross-account state isolation
//
// =========================================================


// =========================================================
// ROUTES
// =========================================================

const ASSIGNMENTS_ROUTE =
    "/assignments";

const MENTOR_ASSIGNMENTS_ROUTE =
    "/assignments/mentor";

const MENTOR_SUBMISSIONS_ROUTE =
    `${MENTOR_ASSIGNMENTS_ROUTE}/submissions`;

const CREATE_ASSIGNMENT_ROUTE =
    `${MENTOR_ASSIGNMENTS_ROUTE}/create`;


// =========================================================
// CONSTANTS
// =========================================================

const PAGE_SIZE = 9;

const SEARCH_DELAY = 350;

const MENTOR_SCOPE = "mentor";


const STATUS_FILTERS = [

    {
        value: "",
        label: "Barchasi",
        icon: LayoutGrid,
    },

    {
        value: "draft",
        label: "Qoralamalar",
        icon: FilePenLine,
    },

    {
        value: "published",
        label: "Faol",
        icon: Rocket,
    },

    {
        value: "closed",
        label: "Yopilgan",
        icon: LockKeyhole,
    },

    {
        value: "archived",
        label: "Arxiv",
        icon: Archive,
    },

];


// =========================================================
// LIFECYCLE ACTIONS
// =========================================================

const LIFECYCLE_ACTIONS = Object.freeze({

    publish: {

        requiredStatus: "draft",

        resultingStatus: "published",

        serviceMethod: "publishAssignment",

        confirmTitle: "Topshiriqni e’lon qilish",

        description:
            "Topshiriq belgilangan auditoriyaga ochiladi. " +
            "E’lon qilingan topshiriqni oddiy forma orqali " +
            "tahrirlash mumkin bo‘lmaydi.",

        successMessage:
            "Topshiriq muvaffaqiyatli e’lon qilindi.",

        buttonLabel: "E’lon qilish",

        icon: Rocket,

        buttonClass: `
            bg-emerald-600 text-white
            hover:bg-emerald-700
        `,

    },

    close: {

        requiredStatus: "published",

        resultingStatus: "closed",

        serviceMethod: "closeAssignment",

        confirmTitle: "Topshiriqni yopish",

        description:
            "Yangi yechimlar qabul qilinmaydi. " +
            "Avval yuborilgan yechimlar mentor " +
            "tekshiruvi uchun saqlanadi.",

        successMessage:
            "Topshiriq muvaffaqiyatli yopildi.",

        buttonLabel: "Topshiriqni yopish",

        icon: LockKeyhole,

        buttonClass: `
            bg-amber-600 text-white
            hover:bg-amber-700
        `,

    },

    archive: {

        requiredStatus: "closed",

        resultingStatus: "archived",

        serviceMethod: "archiveAssignment",

        confirmTitle: "Topshiriqni arxivlash",

        description:
            "Topshiriq arxiv holatiga o‘tkaziladi. " +
            "Unga tegishli ma’lumotlar tarixda saqlanadi.",

        successMessage:
            "Topshiriq muvaffaqiyatli arxivlandi.",

        buttonLabel: "Arxivlash",

        icon: Archive,

        buttonClass: `
            bg-violet-600 text-white
            hover:bg-violet-700
        `,

    },

});


// =========================================================
// SHARED STYLES
// =========================================================

const PAGE_CLASS = `
    relative z-10

    mx-auto w-full min-w-0
    max-w-[1600px]

    space-y-4

    px-3 pb-8 pt-3

    sm:px-5 sm:pt-5
    lg:px-6
`;


const PANEL_CLASS = `
    min-w-0 rounded-2xl border

    border-slate-200/90
    bg-white/95

    shadow-sm

    dark:border-white/[0.08]
    dark:bg-[#101720]/95
`;


const BUTTON_CLASS = `
    inline-flex min-h-[40px]

    items-center justify-center gap-2

    rounded-xl

    px-3.5 py-2.5

    text-xs font-semibold

    transition-colors

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    motion-reduce:transition-none
`;


const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}

    border border-slate-200
    bg-slate-50 text-slate-700

    hover:border-cyan-300
    hover:text-cyan-700

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:text-cyan-300
`;


const PRIMARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}

    bg-cyan-600 text-white

    hover:bg-cyan-700
`;


// =========================================================
// HELPERS
// =========================================================

const isRecord = (value) =>

    value !== null &&

    typeof value === "object" &&

    !Array.isArray(value);


const getValidSlug = (value) => {

    if (
        typeof value !== "string" ||
        value.length > 180 ||
        !/^[a-zA-Z0-9_-]+$/.test(value)
    ) {
        return "";
    }

    return value;
};


const getActionConfig = (action) =>

    Object.prototype.hasOwnProperty.call(
        LIFECYCLE_ACTIONS,
        action
    )
        ? LIFECYCLE_ACTIONS[action]
        : null;


const getOwnerId = (assignment) => {

    const owner =
        assignment?.created_by ??
        assignment?.created_by_id;

    return getMentorUserId(
        isRecord(owner)
            ? owner
            : { id: owner }
    );
};


const getErrorText = (value) => {

    if (typeof value === "string") {
        return value;
    }

    if (Array.isArray(value)) {

        return value
            .map(getErrorText)
            .filter(Boolean)
            .join(" ");
    }

    if (isRecord(value)) {

        return Object.values(value)
            .map(getErrorText)
            .filter(Boolean)
            .join(" ");
    }

    return "";
};


// =========================================================
// NORMALIZE CATALOG RESPONSE
// =========================================================

const normalizeCatalogResponse = (
    response,
    userId
) => {

    const payload =
        response?.data ?? response;

    let results;
    let count;
    let next;
    let previous;

    if (Array.isArray(payload)) {

        results = payload;

        count = payload.length;

        next = null;

        previous = null;

    } else if (
        isRecord(payload) &&
        Array.isArray(payload.results)
    ) {

        results = payload.results;

        count =
            Number.isSafeInteger(payload.count) &&
            payload.count >= 0
                ? payload.count
                : results.length;

        next = payload.next ?? null;

        previous = payload.previous ?? null;

    } else {

        throw new Error(
            "Topshiriqlar ro‘yxati noto‘g‘ri formatda qaytdi."
        );
    }


    // =====================================================
    // VALIDATE RETURNED RESOURCES
    // =====================================================

    const seenSlugs = new Set();

    results.forEach((assignment) => {

        if (
            !isRecord(assignment) ||
            !getValidSlug(assignment.slug)
        ) {

            throw new Error(
                "Server noto‘g‘ri topshiriq ma’lumotini qaytardi."
            );
        }

        const ownerId =
            getOwnerId(assignment);

        // Some list serializers may not include the owner.
        // Server-side mentor scope remains mandatory.

        if (
            ownerId &&
            ownerId !== String(userId)
        ) {

            throw new Error(
                "Mentor ro‘yxatida boshqa foydalanuvchining " +
                "topshirig‘i aniqlandi."
            );
        }

        if (
            seenSlugs.has(assignment.slug)
        ) {

            throw new Error(
                "Server takroriy topshiriqlarni qaytardi."
            );
        }

        seenSlugs.add(assignment.slug);
    });

    return {

        assignments: results,

        count,

        hasNextPage: Boolean(next),

        hasPreviousPage: Boolean(previous),

    };
};


// =========================================================
// NORMALIZE MUTATION RESPONSE
// =========================================================

const unwrapAssignment = (response) =>

    response?.assignment ??

    response?.data?.assignment ??

    response?.data ??

    response;


// =========================================================
// HEADER
// =========================================================

const MentorAssignmentsHeader = memo(
    function MentorAssignmentsHeader({
        disabled = false,
    }) {

        return (
            <header
                className="
                    relative isolate min-w-0

                    overflow-hidden rounded-2xl border

                    border-cyan-200/80

                    bg-gradient-to-br
                    from-cyan-50
                    via-white
                    to-slate-50

                    p-4 shadow-sm

                    sm:p-6

                    dark:border-cyan-400/15
                    dark:from-[#102733]
                    dark:via-[#111c28]
                    dark:to-[#101720]
                "
            >

                {/* BACKGROUND DECORATION */}

                <div
                    aria-hidden="true"

                    className="
                        pointer-events-none
                        absolute -right-10 -top-20
                        -z-10

                        h-72 w-72 rounded-full

                        bg-cyan-400/10 blur-3xl

                        dark:bg-cyan-400/[0.06]
                    "
                />


                {/* TOP ROW */}

                <div
                    className="
                        flex flex-wrap items-center
                        justify-between gap-3
                    "
                >

                    <div
                        className="
                            inline-flex items-center gap-2

                            font-mono text-[10px]
                            font-bold tracking-wider

                            text-cyan-700

                            dark:text-cyan-400
                        "
                    >
                        <GraduationCap size={18}/>

                        FSOCIETY / MENTOR
                    </div>

                    <span
                        className="
                            inline-flex items-center gap-1.5

                            rounded-lg border
                            border-emerald-200
                            bg-emerald-50

                            px-2.5 py-1.5

                            text-[10px] font-semibold

                            text-emerald-700

                            dark:border-emerald-400/15
                            dark:bg-emerald-400/10
                            dark:text-emerald-300
                        "
                    >
                        <ShieldCheck size={14}/>

                        Mentor access
                    </span>

                </div>


                {/* MAIN CONTENT */}

                <div
                    className="
                        mt-5 flex flex-col gap-5

                        lg:flex-row
                        lg:items-end
                        lg:justify-between
                    "
                >

                    <div className="min-w-0">

                        <h1
                            className="
                                text-2xl font-black
                                tracking-tight

                                text-slate-900

                                sm:text-3xl

                                dark:text-white
                            "
                        >
                            Mentor Control Center
                        </h1>

                        <p
                            className="
                                mt-2 max-w-xl

                                text-xs leading-relaxed

                                text-slate-600

                                sm:text-sm

                                dark:text-slate-400
                            "
                        >
                            Topshiriqlar yarating, ularni
                            o‘quvchilarga taqdim eting va
                            topshiriqlarning barcha
                            bosqichlarini boshqaring.
                        </p>

                    </div>


                    {/* PAGE ACTIONS */}

                    <div
                        className="
                            flex flex-col gap-2

                            sm:flex-row
                        "
                    >

                        {
                            disabled
                                ? (
                                    <>
                                        <span
                                            aria-disabled="true"

                                            className={`
                                                ${SECONDARY_BUTTON_CLASS}
                                                opacity-50
                                            `}
                                        >
                                            <ArrowLeft size={16}/>

                                            Code Lab
                                        </span>

                                        <span
                                            aria-disabled="true"

                                            className={`
                                                ${PRIMARY_BUTTON_CLASS}
                                                opacity-50
                                            `}
                                        >
                                            <Plus size={18}/>

                                            Yangi topshiriq
                                        </span>
                                    </>
                                )
                                : (
                                    <>
                                        <Link
                                            to={ASSIGNMENTS_ROUTE}

                                            className={
                                                SECONDARY_BUTTON_CLASS
                                            }
                                        >
                                            <ArrowLeft size={16}/>

                                            Code Lab
                                        </Link>

                                        <Link
                                            to={CREATE_ASSIGNMENT_ROUTE}

                                            className={
                                                PRIMARY_BUTTON_CLASS
                                            }
                                        >
                                            <Plus size={18}/>

                                            Yangi topshiriq
                                        </Link>
                                    </>
                                )
                        }

                    </div>

                </div>

            </header>
        );
    }
);


// =========================================================
// FILTER TOOLBAR
// =========================================================

const MentorAssignmentsToolbar = memo(
    function MentorAssignmentsToolbar({

        search,

        status,

        loading = false,

        disabled = false,

        onSearchChange,

        onStatusChange,

        onRefresh,

        onReset,

    }) {

        return (
            <section
                className={`
                    ${PANEL_CLASS}

                    space-y-3 p-3

                    sm:p-4
                `}
            >

                {/* STATUS FILTERS */}

                <div
                    role="group"

                    aria-label="Topshiriq holati"

                    className="
                        flex flex-wrap gap-2
                    "
                >

                    {
                        STATUS_FILTERS.map(
                            (filter) => {

                                const Icon =
                                    filter.icon;

                                const active =
                                    status === filter.value;

                                return (
                                    <button
                                        key={filter.value}

                                        type="button"

                                        aria-pressed={active}

                                        disabled={disabled}

                                        onClick={() =>
                                            onStatusChange(
                                                filter.value
                                            )
                                        }

                                        className={`
                                            inline-flex min-h-[36px]

                                            items-center gap-1.5

                                            rounded-lg border

                                            px-3 py-2

                                            text-[11px] font-semibold

                                            transition-colors

                                            focus-visible:outline-none
                                            focus-visible:ring-2
                                            focus-visible:ring-cyan-500

                                            disabled:opacity-50

                                            ${
                                                active

                                                    ? `
                                                        border-cyan-200
                                                        bg-cyan-50
                                                        text-cyan-700

                                                        dark:border-cyan-400/20
                                                        dark:bg-cyan-400/10
                                                        dark:text-cyan-300
                                                    `

                                                    : `
                                                        border-slate-200
                                                        bg-slate-50
                                                        text-slate-600

                                                        hover:border-cyan-300

                                                        dark:border-white/[0.08]
                                                        dark:bg-white/[0.025]
                                                        dark:text-slate-400
                                                    `
                                            }
                                        `}
                                    >

                                        <Icon size={14}/>

                                        {filter.label}

                                    </button>
                                );
                            }
                        )
                    }

                </div>


                {/* SEARCH AND REFRESH */}

                <div
                    className="
                        flex flex-col gap-2

                        border-t border-slate-200
                        pt-3

                        sm:flex-row

                        dark:border-white/[0.08]
                    "
                >

                    <div
                        className="
                            relative min-w-0 flex-1
                        "
                    >

                        <Search
                            size={17}

                            className="
                                pointer-events-none

                                absolute left-3 top-1/2

                                -translate-y-1/2

                                text-slate-400
                            "
                        />

                        <input
                            type="search"

                            aria-label="Topshiriqni qidirish"

                            value={search}

                            maxLength={120}

                            disabled={disabled}

                            onChange={(event) =>
                                onSearchChange(
                                    event.target.value
                                )
                            }

                            placeholder={
                                "Topshiriq nomi bo‘yicha qidiring..."
                            }

                            className="
                                block min-h-[42px]
                                w-full min-w-0

                                rounded-xl border
                                border-slate-200

                                bg-slate-50/70

                                py-2.5 pl-10 pr-10

                                text-xs text-slate-800

                                outline-none

                                placeholder:text-slate-400

                                focus:border-cyan-400
                                focus:ring-2
                                focus:ring-cyan-500/10

                                disabled:opacity-60

                                dark:border-white/10
                                dark:bg-white/[0.035]
                                dark:text-slate-200
                            "
                        />

                        {
                            Boolean(search) && (
                                <button
                                    type="button"

                                    aria-label="Qidiruvni tozalash"

                                    disabled={disabled}

                                    onClick={() =>
                                        onSearchChange("")
                                    }

                                    className="
                                        absolute right-2 top-1/2
                                        -translate-y-1/2

                                        rounded-md p-1.5

                                        text-slate-400

                                        hover:text-slate-700

                                        dark:hover:text-slate-100
                                    "
                                >
                                    <X size={16}/>
                                </button>
                            )
                        }

                    </div>

                    <button
                        type="button"

                        disabled={disabled || loading}

                        onClick={onRefresh}

                        className={
                            SECONDARY_BUTTON_CLASS
                        }
                    >

                        <RefreshCw
                            size={15}

                            className={
                                loading
                                    ? "animate-spin motion-reduce:animate-none"
                                    : ""
                            }
                        />

                        Yangilash

                    </button>

                    {
                        (
                            Boolean(status) ||
                            Boolean(search)
                        ) && (
                            <button
                                type="button"

                                disabled={disabled}

                                onClick={onReset}

                                className={
                                    SECONDARY_BUTTON_CLASS
                                }
                            >
                                <X size={15}/>

                                Tozalash
                            </button>
                        )
                    }

                </div>

            </section>
        );
    }
);


// =========================================================
// GRID SKELETON
// =========================================================

const MentorAssignmentsSkeleton = memo(
    function MentorAssignmentsSkeleton() {

        return (
            <div
                role="status"

                aria-label="Topshiriqlar yuklanmoqda"

                className="
                    grid grid-cols-1 gap-3

                    md:grid-cols-2
                    xl:grid-cols-3
                "
            >

                {
                    Array.from(
                        { length: 6 },
                        (_, index) => (
                            <div
                                key={index}

                                aria-hidden="true"

                                className={`
                                    ${PANEL_CLASS}

                                    animate-pulse

                                    space-y-4 p-4

                                    motion-reduce:animate-none
                                `}
                            >

                                <div
                                    className="
                                        flex items-center
                                        justify-between
                                    "
                                >

                                    <div
                                        className="
                                            h-10 w-10 rounded-xl

                                            bg-slate-200
                                            dark:bg-white/[0.07]
                                        "
                                    />

                                    <div
                                        className="
                                            h-6 w-24 rounded-lg

                                            bg-slate-100
                                            dark:bg-white/[0.05]
                                        "
                                    />

                                </div>

                                <div
                                    className="
                                        h-5 w-4/5 rounded

                                        bg-slate-200
                                        dark:bg-white/[0.07]
                                    "
                                />

                                <div className="space-y-2">

                                    <div
                                        className="
                                            h-3 w-full rounded

                                            bg-slate-100
                                            dark:bg-white/[0.05]
                                        "
                                    />

                                    <div
                                        className="
                                            h-3 w-2/3 rounded

                                            bg-slate-100
                                            dark:bg-white/[0.05]
                                        "
                                    />

                                </div>

                                <div className="grid grid-cols-2 gap-2">

                                    {
                                        [1, 2].map((item) => (
                                            <div
                                                key={item}

                                                className="
                                                    h-16 rounded-xl

                                                    bg-slate-100
                                                    dark:bg-white/[0.04]
                                                "
                                            />
                                        ))
                                    }

                                </div>

                                <div
                                    className="
                                        h-4 w-1/2 rounded

                                        bg-slate-100
                                        dark:bg-white/[0.05]
                                    "
                                />

                                <div
                                    className="
                                        flex justify-between gap-3

                                        border-t border-slate-200
                                        pt-3

                                        dark:border-white/[0.08]
                                    "
                                >

                                    <div
                                        className="
                                            h-9 w-24 rounded-lg

                                            bg-slate-200
                                            dark:bg-white/[0.06]
                                        "
                                    />

                                    <div
                                        className="
                                            h-9 w-28 rounded-lg

                                            bg-slate-200
                                            dark:bg-white/[0.06]
                                        "
                                    />

                                </div>

                            </div>
                        )
                    )
                }

            </div>
        );
    }
);


// =========================================================
// EMPTY STATE
// =========================================================

const MentorAssignmentsEmpty = memo(
    function MentorAssignmentsEmpty({

        hasFilters = false,

        onReset,

    }) {

        const Icon =
            hasFilters
                ? Search
                : ClipboardList;

        return (
            <section
                className={`
                    ${PANEL_CLASS}

                    flex min-h-[320px]

                    flex-col items-center
                    justify-center

                    p-6 text-center
                `}
            >

                <div
                    className="
                        flex h-16 w-16

                        items-center justify-center

                        rounded-2xl

                        bg-cyan-50 text-cyan-600

                        dark:bg-cyan-400/10
                        dark:text-cyan-400
                    "
                >
                    <Icon size={30}/>
                </div>

                <h2
                    className="
                        mt-4 text-lg font-bold

                        text-slate-900
                        dark:text-white
                    "
                >
                    {
                        hasFilters
                            ? "Topshiriq topilmadi"
                            : "Hozircha topshiriqlar mavjud emas"
                    }
                </h2>

                <p
                    className="
                        mt-2 max-w-sm

                        text-xs leading-relaxed

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {
                        hasFilters
                            ? "Qidiruv yoki status filtrini o‘zgartirib ko‘ring."
                            : "Birinchi topshirig‘ingizni yarating va o‘quvchilaringizga taqdim eting."
                    }
                </p>

                {
                    hasFilters
                        ? (
                            <button
                                type="button"

                                onClick={onReset}

                                className={`
                                    ${SECONDARY_BUTTON_CLASS}
                                    mt-5
                                `}
                            >
                                <RefreshCw size={15}/>

                                Filtrlarni tozalash
                            </button>
                        )
                        : (
                            <Link
                                to={CREATE_ASSIGNMENT_ROUTE}

                                className={`
                                    ${PRIMARY_BUTTON_CLASS}
                                    mt-5
                                `}
                            >
                                <Plus size={17}/>

                                Birinchi topshiriqni yaratish
                            </Link>
                        )
                }

            </section>
        );
    }
);


// =========================================================
// REQUEST MESSAGE
// =========================================================

function RequestMessage({

    message,

    type = "error",

    onDismiss,

}) {

    if (!message) {
        return null;
    }

    const success =
        type === "success";

    const Icon =
        success
            ? CheckCircle2
            : AlertCircle;

    return (
        <div
            role={success ? "status" : "alert"}

            className={`
                flex items-start gap-2.5

                rounded-xl border p-3

                text-xs leading-relaxed

                ${
                    success

                        ? `
                            border-emerald-200
                            bg-emerald-50
                            text-emerald-700

                            dark:border-emerald-400/15
                            dark:bg-emerald-400/[0.05]
                            dark:text-emerald-300
                        `

                        : `
                            border-rose-200
                            bg-rose-50
                            text-rose-700

                            dark:border-rose-400/15
                            dark:bg-rose-400/[0.05]
                            dark:text-rose-300
                        `
                }
            `}
        >

            <Icon
                size={18}
                className="mt-0.5 shrink-0"
            />

            <p className="min-w-0 flex-1 break-words">
                {message}
            </p>

            {
                typeof onDismiss === "function" && (
                    <button
                        type="button"

                        aria-label="Xabarni yopish"

                        onClick={onDismiss}

                        className="
                            shrink-0 rounded-md p-1

                            hover:bg-black/5
                            dark:hover:bg-white/5
                        "
                    >
                        <X size={15}/>
                    </button>
                )
            }

        </div>
    );
}


// =========================================================
// ACTION CONFIRMATION
// =========================================================
//
// Uses native dialog for modal focus management
// and keyboard accessibility.
//
// =========================================================

function MentorActionConfirmation({

    confirmation,

    pending = false,

    onConfirm,

    onCancel,

}) {

    const dialogRef =
        useRef(null);

    const config =
        getActionConfig(
            confirmation?.action
        );

    const isOpen =
        Boolean(confirmation && config);


    useEffect(() => {

        const dialog =
            dialogRef.current;

        if (!dialog) {
            return undefined;
        }

        if (isOpen && !dialog.open) {

            dialog.showModal();
        }

        return () => {

            if (dialog.open) {
                dialog.close();
            }
        };

    }, [isOpen]);


    if (!isOpen) {
        return null;
    }

    const Icon =
        config.icon;


    return (
        <dialog
            ref={dialogRef}

            aria-labelledby="mentor-action-title"

            aria-describedby="mentor-action-description"

            onCancel={(event) => {

                event.preventDefault();

                if (!pending) {
                    onCancel?.();
                }
            }}

            className="
                fixed inset-0

                m-auto

                w-[calc(100%-2rem)]
                max-w-md

                rounded-2xl border
                border-slate-200

                bg-white p-0

                text-slate-900

                shadow-2xl

                backdrop:bg-black/60
                backdrop:backdrop-blur-sm

                dark:border-white/10
                dark:bg-[#101720]
                dark:text-slate-100
            "
        >

            <div className="p-5">

                <div
                    className="
                        flex items-start
                        justify-between gap-3
                    "
                >

                    <div
                        className="
                            flex h-12 w-12

                            items-center justify-center

                            rounded-xl

                            bg-slate-100
                            text-slate-700

                            dark:bg-white/[0.06]
                            dark:text-slate-300
                        "
                    >
                        <Icon size={24}/>
                    </div>

                    <button
                        type="button"

                        aria-label="Oynani yopish"

                        disabled={pending}

                        onClick={onCancel}

                        className="
                            rounded-lg p-2

                            text-slate-400

                            hover:bg-slate-100

                            disabled:opacity-50

                            dark:hover:bg-white/[0.05]
                        "
                    >
                        <X size={19}/>
                    </button>

                </div>

                <h2
                    id="mentor-action-title"

                    className="
                        mt-4 text-lg font-bold
                    "
                >
                    {config.confirmTitle}
                </h2>

                <div
                    className="
                        mt-3 rounded-xl

                        bg-slate-50 p-3

                        dark:bg-white/[0.035]
                    "
                >

                    <p
                        className="
                            text-[10px] font-medium

                            text-slate-400
                        "
                    >
                        TOPSHIRIQ
                    </p>

                    <p
                        className="
                            mt-1 break-words

                            text-sm font-semibold

                            text-slate-800
                            dark:text-slate-100
                        "
                    >
                        {
                            confirmation.assignment.title ||
                            confirmation.assignment.slug
                        }
                    </p>

                </div>

                <p
                    id="mentor-action-description"

                    className="
                        mt-4 text-xs leading-relaxed

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {config.description}
                </p>


                {/* DIALOG ACTIONS */}

                <div
                    className="
                        mt-5 grid grid-cols-2 gap-2
                    "
                >

                    <button
                        type="button"

                        autoFocus

                        disabled={pending}

                        onClick={onCancel}

                        className={
                            SECONDARY_BUTTON_CLASS
                        }
                    >
                        Bekor qilish
                    </button>

                    <button
                        type="button"

                        disabled={pending}

                        onClick={onConfirm}

                        className={`
                            ${BUTTON_CLASS}
                            ${config.buttonClass}
                        `}
                    >

                        {
                            pending
                                ? (
                                    <Loader2
                                        size={16}

                                        className="
                                            animate-spin
                                            motion-reduce:animate-none
                                        "
                                    />
                                )
                                : (
                                    <Icon size={16}/>
                                )
                        }

                        {
                            pending
                                ? "Bajarilmoqda..."
                                : config.buttonLabel
                        }

                    </button>

                </div>

            </div>

        </dialog>
    );
}


// =========================================================
// PAGINATION
// =========================================================

const MentorAssignmentsPagination = memo(
    function MentorAssignmentsPagination({

        page,

        count,

        hasNextPage,

        hasPreviousPage,

        disabled = false,

        onPageChange,

    }) {

        const totalPages =
            Math.max(
                1,
                Math.ceil(count / PAGE_SIZE)
            );

        if (
            page <= 1 &&
            !hasNextPage &&
            !hasPreviousPage
        ) {
            return null;
        }

        return (
            <nav
                aria-label="Topshiriqlar sahifalari"

                className={`
                    ${PANEL_CLASS}

                    flex flex-wrap items-center
                    justify-between gap-3 p-3
                `}
            >

                <button
                    type="button"

                    disabled={
                        disabled ||
                        page <= 1 ||
                        !hasPreviousPage
                    }

                    onClick={() =>
                        onPageChange(page - 1)
                    }

                    className={
                        SECONDARY_BUTTON_CLASS
                    }
                >

                    <ChevronLeft size={16}/>

                    Oldingi

                </button>

                <span
                    aria-live="polite"

                    className="
                        font-mono text-xs font-semibold

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {page} / {Math.max(page, totalPages)}
                </span>

                <button
                    type="button"

                    disabled={
                        disabled ||
                        !hasNextPage
                    }

                    onClick={() =>
                        onPageChange(page + 1)
                    }

                    className={
                        SECONDARY_BUTTON_CLASS
                    }
                >

                    Keyingi

                    <ChevronRight size={16}/>

                </button>

            </nav>
        );
    }
);


// =========================================================
// AUTHORIZED PAGE CONTENT
// =========================================================

function MentorAssignmentsContent({

    userId,

}) {

    // =====================================================
    // SEARCH AND QUERY STATE
    // =====================================================

    const [searchInput, setSearchInput] =
        useState("");

    const [query, setQuery] =
        useState({
            search: "",
            status: "",
            page: 1,
        });

    const [refreshVersion, setRefreshVersion] =
        useState(0);


    // =====================================================
    // SERVER STATE
    // =====================================================

    const [result, setResult] =
        useState({

            requestKey: null,

            status: "idle",

            assignments: [],

            count: 0,

            hasNextPage: false,

            hasPreviousPage: false,

            error: null,

        });


    // =====================================================
    // MUTATION STATE
    // =====================================================

    const [confirmation, setConfirmation] =
        useState(null);

    const [pendingAction, setPendingAction] =
        useState(null);

    const [successMessage, setSuccessMessage] =
        useState("");

    const [actionError, setActionError] =
        useState("");


    // =====================================================
    // REFERENCES
    // =====================================================

    const mountedRef =
        useRef(false);

    const mutationLockRef =
        useRef(false);

    const mutationControllerRef =
        useRef(null);


    // =====================================================
    // COMPONENT CLEANUP
    // =====================================================

    useEffect(() => {

        mountedRef.current = true;

        return () => {

            mountedRef.current = false;

            mutationControllerRef.current?.abort();
        };

    }, []);


    // =====================================================
    // DEBOUNCED SEARCH
    // =====================================================

    const normalizedSearch =
        searchInput.trim();

    const isSearchPending =
        normalizedSearch !== query.search;

    useEffect(() => {

        if (
            normalizedSearch === query.search
        ) {
            return undefined;
        }

        const timer = setTimeout(() => {

            setQuery((previous) => ({

                ...previous,

                search: normalizedSearch,

                page: 1,

            }));

        }, SEARCH_DELAY);

        return () => {

            clearTimeout(timer);
        };

    }, [
        normalizedSearch,
        query.search,
    ]);


    // =====================================================
    // REQUEST IDENTITY
    // =====================================================

    const requestKey =
        JSON.stringify([

            userId,

            query.search,

            query.status,

            query.page,

            refreshVersion,

        ]);

    const isCurrentResult =
        result.requestKey === requestKey;

    const isLoading =

        isSearchPending ||

        !isCurrentResult ||

        result.status === "idle" ||

        result.status === "loading";

    const isLoaded =

        !isLoading &&

        result.status === "succeeded";

    const hasError =

        !isLoading &&

        result.status === "failed";

    const isMutating =
        Boolean(pendingAction);

    const hasFilters =
        Boolean(query.search) ||
        Boolean(query.status);


    // =====================================================
    // FETCH OWNED ASSIGNMENTS
    // =====================================================

    useEffect(() => {

        let active = true;

        const controller =
            new AbortController();

        setResult({

            requestKey,

            status: "loading",

            assignments: [],

            count: 0,

            hasNextPage: false,

            hasPreviousPage: false,

            error: null,

        });


        const loadAssignments = async () => {

            try {

                const params = {

                    scope: MENTOR_SCOPE,

                    page: query.page,

                    page_size: PAGE_SIZE,

                };

                if (query.search) {

                    params.search =
                        query.search;
                }

                if (query.status) {

                    params.status =
                        query.status;
                }


                const response =
                    await AssignmentService
                        .getAssignments(
                            params,
                            {
                                signal:
                                    controller.signal,
                            }
                        );

                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }


                const normalized =
                    normalizeCatalogResponse(
                        response,
                        userId
                    );


                // Return to a valid page if the previous
                // page becomes empty.

                if (
                    query.page > 1 &&
                    normalized.assignments.length === 0
                ) {

                    setQuery((previous) => ({
                        ...previous,

                        page: Math.max(
                            1,
                            previous.page - 1
                        ),
                    }));

                    return;
                }


                setResult({

                    requestKey,

                    status: "succeeded",

                    ...normalized,

                    error: null,

                });

            } catch (error) {

                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                const normalized =
                    getAssignmentError(error);

                if (normalized.isAborted) {
                    return;
                }

                const message =
                    error?.response

                        ? normalized.message

                        : (
                            error?.isAxiosError
                                ? normalized.message
                                : error?.message ||
                                    normalized.message
                        );

                setResult({

                    requestKey,

                    status: "failed",

                    assignments: [],

                    count: 0,

                    hasNextPage: false,

                    hasPreviousPage: false,

                    error: message,

                });
            }
        };

        loadAssignments();

        return () => {

            active = false;

            controller.abort();
        };

    }, [
        requestKey,
        query.search,
        query.status,
        query.page,
        userId,
    ]);


    // =====================================================
    // FILTER HANDLERS
    // =====================================================

    const handleSearchChange = (value) => {

        if (mutationLockRef.current) {
            return;
        }

        setSearchInput(value);
    };


    const handleStatusChange = (status) => {

        if (mutationLockRef.current) {
            return;
        }

        const isValid =
            STATUS_FILTERS.some(
                (filter) =>
                    filter.value === status
            );

        if (!isValid) {
            return;
        }

        setQuery((previous) => ({

            ...previous,

            status,

            page: 1,

        }));
    };


    const handleResetFilters = () => {

        if (mutationLockRef.current) {
            return;
        }

        setSearchInput("");

        setQuery({

            search: "",

            status: "",

            page: 1,

        });
    };


    const handleRefresh = () => {

        if (mutationLockRef.current) {
            return;
        }

        setRefreshVersion(
            (previous) => previous + 1
        );
    };


    // =====================================================
    // PAGINATION
    // =====================================================

    const handlePageChange = (page) => {

        if (
            !isLoaded ||
            mutationLockRef.current ||
            !Number.isSafeInteger(page) ||
            page < 1
        ) {
            return;
        }

        if (
            page > query.page &&
            !result.hasNextPage
        ) {
            return;
        }

        if (
            page < query.page &&
            !result.hasPreviousPage
        ) {
            return;
        }

        setQuery((previous) => ({

            ...previous,

            page,

        }));
    };


    // =====================================================
    // OPEN CONFIRMATION
    // =====================================================

    const handleRequestAction = (
        assignment,
        action
    ) => {

        if (
            mutationLockRef.current ||
            !isLoaded
        ) {
            return;
        }

        const config =
            getActionConfig(action);

        const slug =
            getValidSlug(
                assignment?.slug
            );

        if (
            !config ||
            !slug ||
            assignment.status !==
                config.requiredStatus
        ) {
            return;
        }


        // Verify this assignment belongs to the
        // currently loaded mentor catalog.

        const currentAssignment =
            result.assignments.find(
                (item) =>
                    item.slug === slug
            );

        if (
            !currentAssignment ||
            currentAssignment.status !==
                config.requiredStatus
        ) {
            return;
        }

        setActionError("");

        setSuccessMessage("");

        setConfirmation({

            assignment: currentAssignment,

            action,

        });
    };


    // =====================================================
    // CANCEL CONFIRMATION
    // =====================================================

    const handleCancelConfirmation = () => {

        if (mutationLockRef.current) {
            return;
        }

        setConfirmation(null);
    };


    // =====================================================
    // EXECUTE LIFECYCLE ACTION
    // =====================================================

    const handleConfirmAction = async () => {

        if (
            !confirmation ||
            mutationLockRef.current ||
            !isLoaded
        ) {
            return;
        }

        const {

            assignment,

            action,

        } = confirmation;

        const config =
            getActionConfig(action);

        const slug =
            getValidSlug(
                assignment.slug
            );

        const currentAssignment =
            result.assignments.find(
                (item) =>
                    item.slug === slug
            );

        if (
            !config ||
            !slug ||
            !currentAssignment ||
            currentAssignment.status !==
                config.requiredStatus
        ) {

            setConfirmation(null);

            setActionError(
                "Topshiriq holati o‘zgargan. Ro‘yxatni yangilang."
            );

            return;
        }


        const method =
            AssignmentService[
                config.serviceMethod
            ];

        if (typeof method !== "function") {

            setConfirmation(null);

            setActionError(
                "Ushbu API amali mavjud emas."
            );

            return;
        }


        // =================================================
        // SYNCHRONOUS MUTATION LOCK
        // =================================================

        mutationLockRef.current = true;

        setPendingAction({
            slug,
            action,
        });

        setSuccessMessage("");

        setActionError("");

        const controller =
            new AbortController();

        mutationControllerRef.current =
            controller;


        try {

            const response =
                await method.call(
                    AssignmentService,
                    slug,
                    {
                        signal:
                            controller.signal,
                    }
                );

            if (
                !mountedRef.current ||
                controller.signal.aborted
            ) {
                return;
            }

            const updatedAssignment =
                unwrapAssignment(response);


            // Success must be confirmed by the API.

            if (
                updatedAssignment?.slug !== slug ||

                updatedAssignment?.status !==
                    config.resultingStatus
            ) {

                setActionError(
                    "Amal natijasi aniq tasdiqlanmadi. " +
                    "Serverdagi joriy holat qayta yuklanadi."
                );

            } else {

                setSuccessMessage(
                    config.successMessage
                );
            }

        } catch (error) {

            if (
                !mountedRef.current ||
                controller.signal.aborted
            ) {
                return;
            }

            const normalized =
                getAssignmentError(error);

            const details =
                getErrorText(
                    normalized.details
                );

            if (
                normalized.isNetworkError ||
                normalized.status === null ||
                normalized.status >= 500
            ) {

                setActionError(
                    "So‘rov natijasi noma’lum. " +
                    "Amalni takrorlashdan oldin " +
                    "topshiriqning serverdagi holati tekshiriladi."
                );

            } else {

                setActionError(
                    details ||
                    normalized.message ||
                    "Amalni bajarishda xatolik yuz berdi."
                );
            }

        } finally {

            mutationLockRef.current = false;

            mutationControllerRef.current = null;

            if (mountedRef.current) {

                // Reload canonical server state after
                // both success and failure.
                //
                // Do not perform optimistic updates.

                setResult((previous) => ({

                    ...previous,

                    requestKey: null,

                    status: "loading",

                }));

                setQuery((previous) => ({

                    ...previous,

                    page: 1,

                }));

                setRefreshVersion(
                    (previous) => previous + 1
                );

                setPendingAction(null);

                setConfirmation(null);
            }
        }
    };


    // =====================================================
    // MAIN RENDER
    // =====================================================

    return (
        <main className={PAGE_CLASS}>

            <MentorAssignmentsHeader
                disabled={isMutating}
            />


            {/* MENTOR SUBMISSION QUEUE */}

            <section className={`${PANEL_CLASS} p-4 sm:p-5`}>
                <div className="flex flex-wrap items-center justify-between gap-4">

                    <div className="flex min-w-0 flex-1 items-center gap-3">

                        <div
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400"
                        >
                            <ClipboardList
                                size={24}
                                aria-hidden="true"
                            />
                        </div>

                        <div className="min-w-0">
                            <h2
                                className="text-sm font-bold text-slate-900 dark:text-slate-100 sm:text-base"
                            >
                                Yechimlar markazi
                            </h2>

                            <p
                                className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400"
                            >
                                O‘quvchilar yuborgan yechimlarni ko‘ring va tekshiring.
                            </p>
                        </div>
                    </div>

                    {isMutating ? (
                        <span
                            aria-disabled="true"
                            className={`${SECONDARY_BUTTON_CLASS} cursor-not-allowed opacity-50`}
                        >
                            <ClipboardList
                                size={16}
                                aria-hidden="true"
                            />

                            Yechimlarni tekshirish
                        </span>
                    ) : (
                        <Link
                            to={MENTOR_SUBMISSIONS_ROUTE}
                            className={`${BUTTON_CLASS} bg-violet-600 text-white hover:bg-violet-700`}
                        >
                            <ClipboardList
                                size={16}
                                aria-hidden="true"
                            />

                            Yechimlarni tekshirish
                        </Link>
                    )}

                </div>
            </section>


            {/* SEARCH AND FILTERS */}

            <MentorAssignmentsToolbar

                search={searchInput}

                status={query.status}

                loading={isLoading}

                disabled={
                    isMutating ||
                    Boolean(confirmation)
                }

                onSearchChange={
                    handleSearchChange
                }

                onStatusChange={
                    handleStatusChange
                }

                onRefresh={
                    handleRefresh
                }

                onReset={
                    handleResetFilters
                }
            />


            {/* ACTION MESSAGES */}

            <RequestMessage

                type="success"

                message={successMessage}

                onDismiss={() =>
                    setSuccessMessage("")
                }
            />

            <RequestMessage

                type="error"

                message={actionError}

                onDismiss={() =>
                    setActionError("")
                }
            />


            {/* CATALOG HEADER */}

            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-2 px-1
                "
            >

                <div
                    className="
                        flex items-center gap-2
                    "
                >

                    <ClipboardList
                        size={18}

                        className="
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <h2
                        className="
                            text-sm font-bold

                            text-slate-900

                            sm:text-base

                            dark:text-slate-100
                        "
                    >
                        Mening topshiriqlarim
                    </h2>

                </div>

                {
                    isLoaded && (
                        <span
                            aria-live="polite"

                            className="
                                rounded-lg

                                bg-slate-100
                                px-2.5 py-1.5

                                text-[11px] font-semibold

                                text-slate-600

                                dark:bg-white/[0.05]
                                dark:text-slate-400
                            "
                        >
                            {
                                result.count
                                    .toLocaleString("uz-UZ")
                            } ta natija
                        </span>
                    )
                }

            </div>


            {/* LOADING */}

            {
                isLoading && (
                    <MentorAssignmentsSkeleton/>
                )
            }


            {/* ERROR STATE */}

            {
                hasError && (
                    <section
                        role="alert"

                        className={`
                            ${PANEL_CLASS}

                            flex min-h-[260px]

                            flex-col items-center
                            justify-center

                            p-6 text-center
                        `}
                    >

                        <div
                            className="
                                flex h-14 w-14

                                items-center justify-center

                                rounded-2xl

                                bg-rose-50 text-rose-500

                                dark:bg-rose-400/10
                            "
                        >
                            <AlertCircle size={28}/>
                        </div>

                        <h3
                            className="
                                mt-4 text-sm font-bold

                                text-slate-900
                                dark:text-white
                            "
                        >
                            Topshiriqlarni yuklab bo‘lmadi
                        </h3>

                        <p
                            className="
                                mt-2 max-w-sm

                                text-xs leading-relaxed

                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            {result.error}
                        </p>

                        <button
                            type="button"

                            onClick={handleRefresh}

                            className={`
                                ${SECONDARY_BUTTON_CLASS}

                                mt-4
                            `}
                        >

                            <RefreshCw size={16}/>

                            Qayta urinish

                        </button>

                    </section>
                )
            }


            {/* EMPTY STATE */}

            {
                isLoaded &&
                result.assignments.length === 0 && (
                    <MentorAssignmentsEmpty

                        hasFilters={hasFilters}

                        onReset={
                            handleResetFilters
                        }
                    />
                )
            }


            {/* ASSIGNMENTS GRID */}

            {
                isLoaded &&
                result.assignments.length > 0 && (
                    <section
                        aria-label="Mentor topshiriqlari"

                        className="
                            grid grid-cols-1 gap-3

                            md:grid-cols-2
                            xl:grid-cols-3
                        "
                    >

                        {
                            result.assignments.map(
                                (assignment) => (
                                    <MentorAssignmentCard

                                        key={assignment.slug}

                                        assignment={assignment}

                                        disabled={
                                            isMutating ||
                                            Boolean(confirmation)
                                        }

                                        pendingAction={
                                            pendingAction?.slug ===
                                                assignment.slug

                                                ? pendingAction.action

                                                : null
                                        }

                                        onAction={
                                            handleRequestAction
                                        }

                                        editBasePath={
                                            MENTOR_ASSIGNMENTS_ROUTE
                                        }

                                        detailBasePath={
                                            ASSIGNMENTS_ROUTE
                                        }
                                    />
                                )
                            )
                        }

                    </section>
                )
            }


            {/* PAGINATION */}

            {
                isLoaded && (
                    <MentorAssignmentsPagination

                        page={query.page}

                        count={result.count}

                        hasNextPage={
                            result.hasNextPage
                        }

                        hasPreviousPage={
                            result.hasPreviousPage
                        }

                        disabled={
                            isMutating ||
                            Boolean(confirmation)
                        }

                        onPageChange={
                            handlePageChange
                        }
                    />
                )
            }


            {/* CONFIRMATION DIALOG */}

            <MentorActionConfirmation

                confirmation={
                    confirmation
                }

                pending={
                    isMutating
                }

                onConfirm={
                    handleConfirmAction
                }

                onCancel={
                    handleCancelConfirmation
                }
            />

        </main>
    );
}


// =========================================================
// AUTHENTICATION GUARD
// =========================================================

function MentorAssignmentsPage() {

    const {

        user,

        isLoggedIn,

        isLoading,

    } = useSelector(
        (state) => state.auth
    );

    const userId =
        getMentorUserId(user);


    // =====================================================
    // AUTH LOADING
    // =====================================================

    if (isLoading) {

        return (
            <MentorAssignmentPageState

                type="loading"

                title="Mentor huquqlari tekshirilmoqda"

                description="Hisob ma’lumotlari yuklanmoqda."
            />
        );
    }


    // =====================================================
    // AUTHENTICATION REQUIRED
    // =====================================================

    if (
        !isLoggedIn ||
        !userId
    ) {

        return (
            <MentorAssignmentPageState

                type="forbidden"

                title="Tizimga kirish talab qilinadi"

                description={
                    "Mentor boshqaruv markazidan " +
                    "foydalanish uchun tizimga kiring."
                }
            />
        );
    }


    // =====================================================
    // MENTOR PERMISSION
    // =====================================================

    if (!hasMentorPermission(user)) {

        return (
            <MentorAssignmentPageState

                type="forbidden"

                title="Mentor huquqi talab qilinadi"

                description={
                    "Ushbu boshqaruv markazi faqat " +
                    "mentorlar uchun mavjud."
                }
            />
        );
    }


    // =====================================================
    // AUTHORIZED CONTENT
    // =====================================================

    return (
        <MentorAssignmentsContent

            key={`mentor-assignments:${userId}`}

            userId={userId}
        />
    );
}


export default MentorAssignmentsPage;

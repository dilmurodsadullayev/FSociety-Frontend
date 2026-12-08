
// src/components/assignments/mentor/assignments/MentorAssignmentCard.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    Archive,
    ArrowUpRight,
    CalendarClock,
    Clock3,
    Code2,
    Coins,
    Eye,
    FilePenLine,
    Globe,
    GraduationCap,
    Layers3,
    Loader2,
    LockKeyhole,
    Rocket,
    Users,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT CARD
// =========================================================
//
// Responsibilities:
//
// - Assignment status presentation
// - Assignment metadata
// - Lifecycle actions
// - Edit and detail navigation
// - Loading and disabled states
// - Responsive layout
// - Dark / light mode
//
// No direct API requests.
//
// =========================================================


// =========================================================
// STATUS CONFIGURATION
// =========================================================

const STATUS_CONFIG = Object.freeze({

    draft: {
        label: "Qoralama",
        icon: FilePenLine,
        dotClass: "bg-amber-500",
        accentClass: "from-amber-500/80",
        badgeClass: `
            border-amber-200 bg-amber-50 text-amber-700
            dark:border-amber-400/15
            dark:bg-amber-400/10 dark:text-amber-300
        `,
    },

    published: {
        label: "E’lon qilingan",
        icon: Rocket,
        dotClass: "bg-emerald-500",
        accentClass: "from-emerald-500/80",
        badgeClass: `
            border-emerald-200 bg-emerald-50 text-emerald-700
            dark:border-emerald-400/15
            dark:bg-emerald-400/10 dark:text-emerald-300
        `,
    },

    closed: {
        label: "Yopilgan",
        icon: LockKeyhole,
        dotClass: "bg-slate-500",
        accentClass: "from-slate-500/80",
        badgeClass: `
            border-slate-200 bg-slate-100 text-slate-600
            dark:border-white/10
            dark:bg-white/[0.05] dark:text-slate-400
        `,
    },

    archived: {
        label: "Arxivlangan",
        icon: Archive,
        dotClass: "bg-violet-500",
        accentClass: "from-violet-500/80",
        badgeClass: `
            border-violet-200 bg-violet-50 text-violet-700
            dark:border-violet-400/15
            dark:bg-violet-400/10 dark:text-violet-300
        `,
    },

});


const UNKNOWN_STATUS = {

    label: "Noma’lum holat",
    icon: Layers3,
    dotClass: "bg-slate-400",
    accentClass: "from-slate-400/70",
    badgeClass: `
        border-slate-200 bg-slate-100 text-slate-600
        dark:border-white/10
        dark:bg-white/[0.05] dark:text-slate-400
    `,

};


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = Object.freeze({

    easy: {
        label: "Oson",
        className: "text-emerald-600 dark:text-emerald-400",
    },

    medium: {
        label: "O‘rta",
        className: "text-amber-600 dark:text-amber-400",
    },

    hard: {
        label: "Qiyin",
        className: "text-rose-600 dark:text-rose-400",
    },

});


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex min-h-[38px]
    items-center justify-center gap-1.5

    rounded-xl border
    px-3 py-2

    text-[11px] font-semibold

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

    border-slate-200 bg-slate-50 text-slate-700

    hover:border-cyan-300
    hover:text-cyan-700

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:text-cyan-300
`;


const ACTION_CONFIG = Object.freeze({

    publish: {
        label: "E’lon qilish",
        loadingLabel: "E’lon qilinmoqda...",
        icon: Rocket,

        className: `
            border-emerald-200
            bg-emerald-50 text-emerald-700

            hover:border-emerald-300
            hover:bg-emerald-100

            dark:border-emerald-400/15
            dark:bg-emerald-400/10
            dark:text-emerald-300
            dark:hover:bg-emerald-400/15
        `,
    },

    close: {
        label: "Topshiriqni yopish",
        loadingLabel: "Yopilmoqda...",
        icon: LockKeyhole,

        className: `
            border-amber-200
            bg-amber-50 text-amber-700

            hover:border-amber-300
            hover:bg-amber-100

            dark:border-amber-400/15
            dark:bg-amber-400/10
            dark:text-amber-300
            dark:hover:bg-amber-400/15
        `,
    },

    archive: {
        label: "Arxivlash",
        loadingLabel: "Arxivlanmoqda...",
        icon: Archive,

        className: `
            border-violet-200
            bg-violet-50 text-violet-700

            hover:border-violet-300
            hover:bg-violet-100

            dark:border-violet-400/15
            dark:bg-violet-400/10
            dark:text-violet-300
            dark:hover:bg-violet-400/15
        `,
    },

});


// =========================================================
// HELPERS
// =========================================================

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";


const getConfig = (
    config,
    key,
    fallback
) => {

    return Object.prototype.hasOwnProperty.call(
        config,
        key
    )
        ? config[key]
        : fallback;
};


const getCatalogName = (
    value,
    fallback
) => {

    if (
        value &&
        typeof value === "object"
    ) {
        return (
            normalizeText(value.name) ||
            normalizeText(value.title) ||
            normalizeText(value.label) ||
            fallback
        );
    }

    if (
        typeof value === "string" &&
        value.trim() &&
        !/^\d+$/.test(value.trim())
    ) {
        return value.trim();
    }

    return fallback;
};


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


const getRewardLabel = (value) => {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "—";
    }

    const reward = Number(value);

    if (
        !Number.isSafeInteger(reward) ||
        reward < 0
    ) {
        return "—";
    }

    return reward.toLocaleString("uz-UZ");
};


// =========================================================
// DATE FORMATTER
// =========================================================

const dateFormatter = new Intl.DateTimeFormat(
    "uz-UZ",
    {
        timeZone: "Asia/Tashkent",

        year: "numeric",
        month: "long",
        day: "numeric",

        hour: "2-digit",
        minute: "2-digit",

        hourCycle: "h23",
    }
);


const formatDate = (value) => {

    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (
        !Number.isFinite(date.getTime())
    ) {
        return "";
    }

    return dateFormatter.format(date);
};


// =========================================================
// DEADLINE INFORMATION
// =========================================================

const getDeadlineInformation = (value) => {

    if (!value) {
        return {
            label: "Muddatsiz",
            expired: false,
        };
    }

    const date = new Date(value);

    if (
        !Number.isFinite(date.getTime())
    ) {
        return {
            label: "Noto‘g‘ri sana",
            expired: false,
        };
    }

    return {
        label: dateFormatter.format(date),

        expired:
            date.getTime() <= Date.now(),
    };
};


// =========================================================
// AVAILABLE ACTION
// =========================================================

const getLifecycleAction = (status) => {

    switch (status) {

        case "draft":
            return "publish";

        case "published":
            return "close";

        case "closed":
            return "archive";

        default:
            return null;
    }
};


// =========================================================
// AUDIENCE LABEL
// =========================================================

const getAudienceLabel = (assignment) => {

    if (assignment?.audience === "all") {
        return "Barcha foydalanuvchilar";
    }

    if (assignment?.audience === "selected") {

        const count =
            assignment.selected_students_count;

        if (
            Number.isSafeInteger(count) &&
            count >= 0
        ) {
            return `${count} nafar o‘quvchi`;
        }

        if (
            Array.isArray(
                assignment.selected_students
            )
        ) {
            return (
                `${assignment.selected_students.length} ` +
                "nafar o‘quvchi"
            );
        }

        return "Tanlangan o‘quvchilar";
    }

    return "Auditoriya belgilanmagan";
};


// =========================================================
// META ITEM
// =========================================================

const MetaItem = memo(
    function MetaItem({
        icon: Icon,
        label,
        value,
        valueClass = "",
    }) {

        return (
            <div
                className="
                    min-w-0 rounded-xl border
                    border-slate-200/80
                    bg-slate-50/70 p-2.5

                    dark:border-white/[0.06]
                    dark:bg-white/[0.025]
                "
            >

                <div
                    className="
                        flex items-center gap-1.5
                        text-[10px] font-medium
                        text-slate-500 dark:text-slate-400
                    "
                >
                    <Icon
                        size={14}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    {label}
                </div>

                <p
                    className={`
                        mt-1.5 break-words
                        text-xs font-bold

                        ${
                            valueClass ||
                            "text-slate-800 dark:text-slate-200"
                        }
                    `}
                >
                    {value}
                </p>

            </div>
        );
    }
);


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentCard = memo(
    function MentorAssignmentCard({

        assignment,

        disabled = false,

        pendingAction = null,

        onAction,

        editBasePath = "/assignments/mentor",

        detailBasePath = "/assignments",

    }) {

        if (
            !assignment ||
            typeof assignment !== "object"
        ) {
            return null;
        }


        // =================================================
        // ASSIGNMENT INFORMATION
        // =================================================

        const slug =
            getValidSlug(assignment.slug);

        const status =
            normalizeText(assignment.status);

        const statusConfig =
            getConfig(
                STATUS_CONFIG,
                status,
                UNKNOWN_STATUS
            );

        const StatusIcon =
            statusConfig.icon;

        const difficulty =
            getConfig(
                DIFFICULTY_CONFIG,
                assignment.difficulty,
                {
                    label: "Belgilanmagan",
                    className: "text-slate-400",
                }
            );

        const title =
            normalizeText(assignment.title) ||
            "Nomsiz topshiriq";

        const summary =
            normalizeText(assignment.summary);

        const topic =
            getCatalogName(
                assignment.topic,
                "Mavzu"
            );

        const language =
            getCatalogName(
                assignment.language,
                "Til belgilanmagan"
            );

        const reward =
            getRewardLabel(
                assignment.reward_coins
            );

        const deadline =
            getDeadlineInformation(
                assignment.deadline
            );

        const createdAt =
            formatDate(assignment.created_at);

        const audience =
            getAudienceLabel(assignment);

        const AudienceIcon =
            assignment.audience === "all"
                ? Globe
                : Users;


        // =================================================
        // ACTION STATE
        // =================================================

        const action =
            getLifecycleAction(status);

        const actionConfig =
            action
                ? ACTION_CONFIG[action]
                : null;

        const ActionIcon =
            actionConfig?.icon;

        const isBusy =
            Boolean(pendingAction);

        const isDisabled =
            disabled ||
            isBusy ||
            !slug;

        const canEdit =
            status === "draft" &&
            Boolean(slug);

        const canView =
            Boolean(slug) &&
            [
                "published",
                "closed",
                "archived",
            ].includes(status);

        const editRoute =
            `${editBasePath}/${slug}/edit`;

        const detailRoute =
            `${detailBasePath}/${slug}`;


        // =================================================
        // RENDER
        // =================================================

        return (
            <article
                aria-busy={isBusy}

                className="
                    group relative isolate

                    flex h-full min-w-0 flex-col

                    overflow-hidden rounded-2xl border

                    border-slate-200/90
                    bg-white/95

                    p-3.5 shadow-sm

                    transition-colors

                    hover:border-cyan-300/70

                    sm:p-4

                    dark:border-white/[0.08]
                    dark:bg-[#101720]/95
                    dark:hover:border-cyan-400/20

                    motion-reduce:transition-none
                "
            >

                {/* STATUS ACCENT */}

                <div
                    aria-hidden="true"

                    className={`
                        pointer-events-none
                        absolute inset-x-0 top-0 h-px

                        bg-gradient-to-r
                        ${statusConfig.accentClass}
                        via-transparent to-transparent
                    `}
                />


                {/* HEADER */}

                <div
                    className="
                        flex flex-wrap items-start
                        justify-between gap-2
                    "
                >

                    <div
                        className="
                            flex min-w-0 items-center gap-2
                        "
                    >

                        <div
                            className="
                                flex h-10 w-10 shrink-0
                                items-center justify-center

                                rounded-xl

                                bg-cyan-50 text-cyan-700

                                dark:bg-cyan-400/10
                                dark:text-cyan-300
                            "
                        >
                            <GraduationCap
                                size={21}
                                strokeWidth={1.8}
                            />
                        </div>

                        <div className="min-w-0">

                            <p
                                className="
                                    font-mono text-[9px]
                                    font-bold tracking-wider

                                    text-cyan-700
                                    dark:text-cyan-400
                                "
                            >
                                CODE LAB
                            </p>

                            <p
                                className="
                                    mt-1 break-words
                                    text-[11px] font-semibold

                                    text-slate-600
                                    dark:text-slate-400
                                "
                            >
                                {topic}
                            </p>

                        </div>

                    </div>


                    {/* STATUS BADGE */}

                    <span
                        className={`
                            inline-flex shrink-0
                            items-center gap-1.5

                            rounded-lg border
                            px-2 py-1.5

                            text-[10px] font-semibold

                            ${statusConfig.badgeClass}
                        `}
                    >

                        <span
                            className={`
                                h-1.5 w-1.5 rounded-full
                                ${statusConfig.dotClass}
                            `}
                        />

                        {statusConfig.label}

                    </span>

                </div>


                {/* ASSIGNMENT TITLE */}

                <h3
                    title={title}

                    className="
                        mt-4 line-clamp-2 break-words

                        text-base font-bold leading-snug

                        text-slate-900

                        sm:text-lg

                        dark:text-slate-100
                    "
                >
                    {title}
                </h3>


                {/* ASSIGNMENT SUMMARY */}

                <p
                    className="
                        mt-2 min-h-[40px]

                        line-clamp-2 break-words

                        text-xs leading-relaxed

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {
                        summary ||
                        "Qisqa tavsif kiritilmagan."
                    }
                </p>


                {/* TAGS */}

                <div
                    className="
                        mt-3 flex flex-wrap
                        items-center gap-2
                    "
                >

                    <span
                        className="
                            inline-flex items-center gap-1.5

                            rounded-md border
                            border-slate-200

                            bg-slate-50

                            px-2 py-1

                            text-[10px] font-semibold

                            text-slate-600

                            dark:border-white/[0.08]
                            dark:bg-white/[0.03]
                            dark:text-slate-300
                        "
                    >
                        <Code2 size={13}/>

                        {language}
                    </span>

                    <span
                        className={`
                            text-[10px] font-semibold
                            ${difficulty.className}
                        `}
                    >
                        {difficulty.label}
                    </span>

                </div>


                {/* METADATA */}

                <div
                    className="
                        mt-4 grid grid-cols-2 gap-2
                    "
                >

                    <MetaItem
                        icon={Coins}

                        label="Maksimal mukofot"

                        value={`${reward} FCoin`}

                        valueClass="
                            text-amber-600
                            dark:text-amber-400
                        "
                    />

                    <MetaItem
                        icon={CalendarClock}

                        label="Topshirish muddati"

                        value={deadline.label}

                        valueClass={
                            deadline.expired
                                ? "text-rose-600 dark:text-rose-400"
                                : ""
                        }
                    />

                </div>


                {/* AUDIENCE */}

                <div
                    className="
                        mt-3 flex min-w-0
                        items-center gap-2

                        text-[11px]

                        text-slate-500
                        dark:text-slate-400
                    "
                >

                    <AudienceIcon
                        size={15}
                        className="shrink-0 text-violet-500"
                    />

                    <span className="break-words">
                        {audience}
                    </span>

                </div>


                {/* CREATION DATE */}

                {
                    createdAt && (
                        <div
                            className="
                                mt-2 flex items-start gap-2

                                text-[10px]
                                text-slate-400
                            "
                        >

                            <Clock3
                                size={14}
                                className="shrink-0"
                            />

                            <span>
                                Yaratilgan: {createdAt}
                            </span>

                        </div>
                    )
                }


                {/* PUSH FOOTER TO THE BOTTOM */}

                <div className="flex-1"/>


                {/* ACTION BAR */}

                <div
                    className="
                        mt-4 flex flex-wrap
                        items-center justify-between gap-2

                        border-t border-slate-200
                        pt-3

                        dark:border-white/[0.08]
                    "
                >

                    {
                        canEdit && (
                            isDisabled
                                ? (
                                    <span
                                        aria-disabled="true"

                                        className={`
                                            ${SECONDARY_BUTTON_CLASS}
                                            cursor-not-allowed opacity-50
                                        `}
                                    >
                                        <FilePenLine size={15}/>

                                        Tahrirlash
                                    </span>
                                )
                                : (
                                    <Link
                                        to={editRoute}

                                        className={
                                            SECONDARY_BUTTON_CLASS
                                        }
                                    >
                                        <FilePenLine size={15}/>

                                        Tahrirlash
                                    </Link>
                                )
                        )
                    }

                    {
                        canView && (
                            isDisabled
                                ? (
                                    <span
                                        aria-disabled="true"

                                        className={`
                                            ${SECONDARY_BUTTON_CLASS}
                                            cursor-not-allowed opacity-50
                                        `}
                                    >
                                        <Eye size={15}/>

                                        Ko‘rish
                                    </span>
                                )
                                : (
                                    <Link
                                        to={detailRoute}

                                        className={
                                            SECONDARY_BUTTON_CLASS
                                        }
                                    >
                                        <Eye size={15}/>

                                        Ko‘rish

                                        <ArrowUpRight size={13}/>
                                    </Link>
                                )
                        )
                    }


                    {/* LIFECYCLE ACTION */}

                    {
                        actionConfig &&
                        ActionIcon && (
                            <button
                                type="button"

                                disabled={
                                    isDisabled ||
                                    typeof onAction !== "function"
                                }

                                onClick={() =>
                                    onAction?.(
                                        assignment,
                                        action
                                    )
                                }

                                className={`
                                    ${BUTTON_CLASS}
                                    ${actionConfig.className}
                                `}
                            >

                                {
                                    isBusy
                                        ? (
                                            <Loader2
                                                size={15}

                                                className="
                                                    animate-spin
                                                    motion-reduce:animate-none
                                                "
                                            />
                                        )
                                        : (
                                            <ActionIcon size={15}/>
                                        )
                                }

                                {
                                    isBusy
                                        ? actionConfig.loadingLabel
                                        : actionConfig.label
                                }

                            </button>
                        )
                    }


                    {/* ARCHIVED STATUS */}

                    {
                        status === "archived" && (
                            <span
                                className="
                                    inline-flex items-center gap-1.5

                                    text-[10px] font-medium

                                    text-violet-600
                                    dark:text-violet-400
                                "
                            >
                                <StatusIcon size={14}/>

                                Tarixda saqlangan
                            </span>
                        )
                    }

                </div>

            </article>
        );
    }
);


export default MentorAssignmentCard;

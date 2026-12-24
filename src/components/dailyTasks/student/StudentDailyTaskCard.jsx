import React from "react";
import { Link } from "react-router-dom";

import {
    ArrowRight,
    CheckCircle2,
    Circle,
    Clock,
    Eye,
    FilePenLine,
    History,
    ListChecks,
    Pencil,
    Play,
    Send,
    Star,
} from "lucide-react";


// =========================================================
// STATUS COLORS
// =========================================================

const neutral = `
    bg-slate-100
    text-slate-700

    dark:bg-slate-800
    dark:text-slate-200
`;

const blue = `
    bg-sky-50
    text-sky-800

    dark:bg-sky-950
    dark:text-sky-200
`;

const purple = `
    bg-violet-50
    text-violet-800

    dark:bg-violet-950
    dark:text-violet-200
`;

const green = `
    bg-emerald-50
    text-emerald-800

    dark:bg-emerald-950
    dark:text-emerald-200
`;

const amber = `
    bg-amber-50
    text-amber-900

    dark:bg-amber-950
    dark:text-amber-200
`;


// =========================================================
// TASK STATES
// =========================================================

const states = {
    not_started: [
        "Boshlanmagan",
        Circle,
        neutral,
        "Boshlash",
        Play,
    ],

    in_progress: [
        "Jarayonda",
        Pencil,
        blue,
        "Davom etish",
        ArrowRight,
    ],

    changes_requested: [
        "Tuzatish kerak",
        FilePenLine,
        amber,
        "Tuzatish",
        Pencil,
    ],

    submitted: [
        "Yuborildi",
        Send,
        blue,
    ],

    under_review: [
        "Tekshirilmoqda",
        ListChecks,
        purple,
    ],

    accepted: [
        "Qabul qilindi",
        CheckCircle2,
        green,
    ],

    previously_accepted: [
        "Avval qabul qilingan",
        History,
        neutral,
    ],

    accepted_elsewhere: [
        "Rejadan tashqarida qabul qilingan",
        CheckCircle2,
        neutral,
    ],

    pending_elsewhere: [
        "Rejadan tashqarida yuborilgan",
        Clock,
        purple,
    ],
};


// =========================================================
// UZBEK MONTHS
// =========================================================

const months = [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
];


// =========================================================
// TASHKENT TIMEZONE
// =========================================================

const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",

    year: "numeric",
    month: "numeric",
    day: "numeric",

    hour: "2-digit",
    minute: "2-digit",

    hourCycle: "h23",
});


// =========================================================
// DEADLINE FORMAT
// =========================================================

function formatDeadline(time) {
    const parts = Object.fromEntries(
        clock
            .formatToParts(time)
            .map(part => [
                part.type,
                part.value,
            ])
    );

    return (
        Number(parts.day) +
        "-" +
        months[Number(parts.month) - 1] +
        " " +
        parts.year +
        ", " +
        parts.hour +
        ":" +
        parts.minute
    );
}


// =========================================================
// STUDENT DAILY TASK CARD
// =========================================================

export default function StudentDailyTaskCard({
    item,
    next = false,
}) {
    // =====================================================
    // STATUS CONFIGURATION
    // =====================================================

    const [
        label,
        Icon,
        color,
        action,
        ActionIcon,
    ] = Object.hasOwn(states, item.status)
        ? states[item.status]
        : [
            "Holat noma’lum",
            Circle,
            neutral,
        ];


    // =====================================================
    // TASK PERMISSIONS
    // =====================================================

    const canWork =
        item.can_work === true &&
        Boolean(action);

    const highlight =
        next && canWork;

    const button = canWork
        ? action
        : "Ko‘rish";

    const ButtonIcon = canWork
        ? ActionIcon
        : Eye;


    // =====================================================
    // ASSIGNMENT ROUTE
    // =====================================================

    const path =
        "/assignments/" +
        encodeURIComponent(item.slug);

    const url = canWork
        ? path +
          "?daily_item_id=" +
          encodeURIComponent(item.item_id)
        : path;


    // =====================================================
    // DEADLINE
    // =====================================================

    const time = item.deadline
        ? Date.parse(item.deadline)
        : NaN;


    // =====================================================
    // PROGRESS EXCLUSION
    // =====================================================

    const excluded =
        !item.is_bonus &&
        [
            "previously_accepted",
            "accepted_elsewhere",
        ].includes(item.status);


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <li
            className={`
                grid
                min-w-0
                items-center
                gap-3

                rounded-2xl
                border

                p-3

                sm:p-4
                sm:min-h-[108px]
                sm:grid-cols-[minmax(0,1fr)_8rem]

                ${
                    highlight
                        ? `
                            border-indigo-400

                            bg-gradient-to-r
                            from-indigo-50
                            to-white

                            dark:border-indigo-400/50
                            dark:bg-indigo-400/10
                            dark:from-indigo-500/10
                            dark:to-transparent
                        `
                        : `
                            border-slate-200
                            bg-slate-50

                            dark:border-white/10
                            dark:bg-slate-950/30
                        `
                }
            `}
        >
            {/* ========================================= */}
            {/* TASK INFORMATION                          */}
            {/* ========================================= */}

            <div
                className="
                    min-w-0
                    space-y-2.5
                "
            >
                {/* ===================================== */}
                {/* TASK HEADER                           */}
                {/* ===================================== */}

                <div
                    className="
                        flex
                        flex-wrap
                        items-center
                        gap-2
                    "
                >
                    {/* Task title */}

                    <h4
                        className="
                            min-w-0

                            text-base
                            font-bold

                            [overflow-wrap:anywhere]

                            sm:text-lg
                        "
                    >
                        {item.position}. {item.title}
                    </h4>


                    {/* ============================= */}
                    {/* NEXT TASK BADGE               */}
                    {/* ============================= */}

                    {highlight && (
                        <span
                            className="
                                inline-flex
                                items-center
                                gap-1

                                rounded-full

                                bg-indigo-100

                                px-2
                                py-1

                                text-xs
                                font-semibold

                                text-indigo-800

                                dark:bg-indigo-400/15
                                dark:text-indigo-200
                            "
                        >
                            <ArrowRight
                                size={14}
                                aria-hidden="true"
                            />

                            Keyingi topshiriq
                        </span>
                    )}


                    {/* ============================= */}
                    {/* EXCLUDED TASK BADGE           */}
                    {/* ============================= */}

                    {excluded && (
                        <span
                            className="
                                rounded-full

                                border
                                border-slate-300

                                px-2
                                py-1

                                text-xs
                                font-medium

                                text-slate-600

                                dark:border-white/15
                                dark:text-slate-300
                            "
                        >
                            Foizga kirmaydi
                        </span>
                    )}


                    {/* ============================= */}
                    {/* BONUS BADGE                   */}
                    {/* ============================= */}

                    {item.is_bonus && (
                        <span
                            className="
                                inline-flex
                                items-center
                                gap-1

                                text-[13px]
                                leading-5

                                text-amber-800

                                dark:text-amber-300
                            "
                        >
                            <Star
                                size={14}
                                aria-hidden="true"
                            />

                            Bonus
                        </span>
                    )}
                </div>


                {/* ===================================== */}
                {/* TASK METADATA                         */}
                {/* ===================================== */}

                <div
                    className="
                        flex
                        flex-wrap
                        items-center

                        gap-x-3
                        gap-y-2

                        text-[13px]
                        leading-5

                        text-slate-600

                        dark:text-slate-300
                    "
                >
                    {/* ============================= */}
                    {/* STATUS BADGE                  */}
                    {/* ============================= */}

                    <span
                        className={`
                            inline-flex
                            min-w-0
                            items-center
                            gap-1.5

                            rounded-lg

                            px-2.5
                            py-1

                            font-medium

                            ${color}
                        `}
                    >
                        <Icon
                            size={14}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        {label}
                    </span>


                    {/* ============================= */}
                    {/* DEADLINE                      */}
                    {/* ============================= */}

                    <span
                        className="
                            inline-flex
                            min-w-0
                            items-center
                            gap-1.5
                        "
                    >
                        <Clock
                            size={14}
                            aria-hidden="true"
                            className="
                                shrink-0

                                text-cyan-700

                                dark:text-cyan-300
                            "
                        />

                        {Number.isFinite(time) ? (
                            <time
                                dateTime={item.deadline}
                            >
                                Muddat · {formatDeadline(time)}
                            </time>
                        ) : (
                            "Muddat belgilanmagan"
                        )}
                    </span>
                </div>
            </div>


            {/* ========================================= */}
            {/* ACTION BUTTON                             */}
            {/* ========================================= */}

            <Link
                to={url}
                aria-label={
                    button + " — " + item.title
                }
                className={`
                    inline-flex
                    min-h-11
                    items-center
                    justify-center
                    gap-2

                    rounded-xl
                    border

                    px-2

                    text-sm
                    font-semibold

                    focus-visible:ring-2
                    focus-visible:ring-cyan-500

                    ${
                        highlight
                            ? `
                                border-transparent

                                bg-gradient-to-r
                                from-indigo-700
                                to-violet-700

                                text-white

                                hover:brightness-110
                            `
                            : `
                                border-cyan-700/30

                                bg-cyan-50
                                text-cyan-800

                                hover:border-cyan-500

                                dark:border-cyan-400/25
                                dark:bg-cyan-400/10
                                dark:text-cyan-200
                            `
                    }
                `}
            >
                {button}

                <ButtonIcon
                    size={16}
                    aria-hidden="true"
                />
            </Link>
        </li>
    );
}
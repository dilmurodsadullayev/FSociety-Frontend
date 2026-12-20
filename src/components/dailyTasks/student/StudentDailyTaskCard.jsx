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

const neutral =
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200";

const blue =
    "bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-200";

const purple =
    "bg-violet-50 text-violet-800 dark:bg-violet-950 dark:text-violet-200";

const green =
    "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200";

const amber =
    "bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200";


// =========================================================
// TASK STATUS CONFIGURATION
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
// DEADLINE FORMATTER
// =========================================================

const deadline = new Intl.DateTimeFormat("uz-UZ", {
    timeZone: "Asia/Tashkent",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
});


// =========================================================
// STUDENT DAILY TASK CARD
// =========================================================

export default function StudentDailyTaskCard({
    item,
    next = false,
}) {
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

    const highlight = next && canWork;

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
    // RENDER
    // =====================================================

    return (
        <li
            className={
                "flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center " +
                (
                    highlight
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/40"
                        : "border-slate-200 dark:border-white/10"
                )
            }
        >
            <div className="min-w-0 flex-1 space-y-2">

                {/* NEXT TASK */}

                {highlight && (
                    <p
                        className="
                            flex items-center gap-1
                            text-xs font-bold
                            text-teal-800
                            dark:text-teal-200
                        "
                    >
                        <ArrowRight
                            size={15}
                            aria-hidden="true"
                        />

                        Keyingi topshiriq
                    </p>
                )}


                {/* TASK TITLE */}

                <h4 className="break-words font-semibold">
                    {item.position}. {item.title}
                </h4>


                {/* TASK INFORMATION */}

                <div
                    className="
                        flex flex-wrap
                        items-center gap-2
                        text-xs
                    "
                >

                    {/* STATUS BADGE */}

                    <span
                        className={
                            "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-medium " +
                            color
                        }
                    >
                        <Icon
                            size={14}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        {label}
                    </span>


                    {/* BONUS BADGE */}

                    {item.is_bonus && (
                        <span
                            className="
                                inline-flex items-center gap-1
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


                    {/* DEADLINE */}

                    {Number.isFinite(time) && (
                        <time
                            dateTime={item.deadline}
                            className="
                                inline-flex items-center gap-1
                                text-slate-600
                                dark:text-slate-300
                            "
                        >
                            <Clock
                                size={14}
                                aria-hidden="true"
                            />

                            Muddat · {deadline.format(time)}
                        </time>
                    )}

                </div>
            </div>


            {/* ACTION BUTTON */}

            <Link
                to={url}
                aria-label={button + " — " + item.title}
                className={
                    "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-teal-500 " +
                    (
                        highlight
                            ? "border-teal-700 bg-teal-700 text-white hover:bg-teal-800"
                            : "border-slate-400/50 hover:border-teal-500"
                    )
                }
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
// src/components/assignments/mentor/submissions/MentorSubmissionsEmpty.jsx

import React, { memo } from "react";
import {
    CheckCircle2,
    Clock3,
    FilterX,
    Inbox,
    RefreshCw,
    RotateCcw,
    SearchX,
} from "lucide-react";

import {
    MENTOR_SUBMISSION_QUEUE,
    DEFAULT_SUBMISSION_QUEUE,
    normalizeSubmissionQueue,
} from "./MentorSubmissionFilters";

const EMPTY_CONFIG = Object.freeze({
    [MENTOR_SUBMISSION_QUEUE.ALL]: {
        Icon: Inbox,
        title: "Hozircha yechimlar mavjud emas",
        description:
            "O‘quvchilar topshiriqlarga yechim yuborganida, ular shu yerda ko‘rinadi.",
        label: "Yechimlar tarixi",
        color: "text-violet-600 dark:text-violet-400",
        background: "bg-violet-500/10",
        border: "border-violet-500/15",
    },
    [MENTOR_SUBMISSION_QUEUE.PENDING]: {
        Icon: Clock3,
        title: "Tekshirish kutilayotgan yechimlar yo‘q",
        description:
            "Yangi yechim yuborilganda, u ushbu bo‘limda paydo bo‘ladi.",
        label: "Tekshiruv navbati",
        color: "text-amber-600 dark:text-amber-400",
        background: "bg-amber-500/10",
        border: "border-amber-500/15",
    },
    [MENTOR_SUBMISSION_QUEUE.ACCEPTED]: {
        Icon: CheckCircle2,
        title: "Tasdiqlangan yechimlar mavjud emas",
        description:
            "Mentor tomonidan tasdiqlangan yechimlar shu yerda saqlanadi.",
        label: "Tasdiqlangan yechimlar",
        color: "text-emerald-600 dark:text-emerald-400",
        background: "bg-emerald-500/10",
        border: "border-emerald-500/15",
    },
    [MENTOR_SUBMISSION_QUEUE.CHANGES_REQUESTED]: {
        Icon: RotateCcw,
        title: "Qayta ishlashga yuborilgan yechimlar yo‘q",
        description:
            "Kamchiliklarni tuzatish uchun qaytarilgan yechimlar shu yerda ko‘rinadi.",
        label: "Qayta ishlash",
        color: "text-orange-600 dark:text-orange-400",
        background: "bg-orange-500/10",
        border: "border-orange-500/15",
    },
});

const SEARCH_EMPTY_CONFIG = Object.freeze({
    Icon: SearchX,
    title: "Qidiruv bo‘yicha natija topilmadi",
    description:
        "Boshqa qidiruv so‘zidan foydalaning yoki filterlarni o‘zgartirib ko‘ring.",
    label: "Qidiruv natijasi",
    color: "text-violet-600 dark:text-violet-400",
    background: "bg-violet-500/10",
    border: "border-violet-500/15",
});

const BUTTON_CLASS = `
    inline-flex min-h-[42px] min-w-0
    items-center justify-center gap-2
    rounded-lg border px-3.5 py-2
    text-center text-xs font-semibold
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500
    disabled:cursor-not-allowed
    disabled:opacity-50
    transition-colors
    motion-reduce:transition-none
`;

const PRIMARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border-violet-200
    bg-violet-50 text-violet-700
    hover:border-violet-300
    hover:bg-violet-100
    dark:border-violet-400/20
    dark:bg-violet-400/10
    dark:text-violet-300
    dark:hover:bg-violet-400/15
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border-slate-200
    bg-white text-slate-600
    hover:bg-slate-100
    hover:text-slate-900
    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:bg-white/[0.06]
`;

const EmptyAction = memo(function EmptyAction({
    Icon,
    label,
    onClick,
    disabled = false,
    loading = false,
    primary = false,
}) {
    if (typeof onClick !== "function") {
        return null;
    }

    return (
        <button
            type="button"
            disabled={disabled || loading}
            aria-busy={loading}
            onClick={onClick}
            className={`
                w-full min-[400px]:w-auto
                ${primary
                    ? PRIMARY_BUTTON_CLASS
                    : SECONDARY_BUTTON_CLASS}
            `}
        >
            <Icon
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
                className={`
                    shrink-0
                    ${loading
                        ? "motion-safe:animate-spin"
                        : ""}
                `}
            />

            <span className="min-w-0 break-words">
                {label}
            </span>
        </button>
    );
});

function MentorSubmissionsEmpty({
    queue = DEFAULT_SUBMISSION_QUEUE,
    search = "",
    hasFilters = false,
    loading = false,
    disabled = false,
    onReset,
    onRefresh,
    className = "",
}) {
    const activeQueue = normalizeSubmissionQueue(queue);

    const searchValue =
        typeof search === "string"
            ? search.trim()
            : "";

    const hasSearch = Boolean(searchValue);

    const canReset =
        typeof onReset === "function" &&
        (
            hasSearch ||
            hasFilters ||
            activeQueue !== DEFAULT_SUBMISSION_QUEUE
        );

    const config = hasSearch
        ? SEARCH_EMPTY_CONFIG
        : EMPTY_CONFIG[activeQueue];

    const Icon = config.Icon;

    return (
        <section
            aria-label={config.title}
            aria-busy={loading}
            className={`
                relative isolate w-full min-w-0
                overflow-hidden rounded-xl border
                border-slate-200/90
                bg-white/95 shadow-sm

                dark:border-white/[0.08]
                dark:bg-[#141c28]/95

                ${className}
            `}
        >
            {/* Background decoration */}

            <div
                aria-hidden="true"
                className={`
                    pointer-events-none absolute
                    -top-24 left-1/2 -z-10
                    h-48 w-48 -translate-x-1/2
                    rounded-full blur-3xl
                    opacity-60
                    ${config.background}
                `}
            />

            {/* Compact content */}

            <div
                className="
                    flex min-w-0 flex-col
                    items-center justify-center
                    gap-3 px-4 py-6
                    text-center

                    sm:px-6 sm:py-8
                "
            >
                <div
                    className={`
                        relative flex h-14 w-14
                        shrink-0 items-center
                        justify-center rounded-2xl border

                        ${config.color}
                        ${config.background}
                        ${config.border}
                    `}
                >
                    <Icon
                        size={28}
                        strokeWidth={1.6}
                        aria-hidden="true"
                    />
                </div>

                <div className="w-full min-w-0 max-w-md">
                    <p
                        className={`
                            font-mono text-[10px]
                            font-semibold tracking-wider
                            uppercase
                            ${config.color}
                        `}
                    >
                        {config.label}
                    </p>

                    <h2
                        className="
                            mt-1.5 break-words
                            [overflow-wrap:anywhere]
                            text-sm font-bold
                            leading-snug
                            text-slate-900

                            sm:text-base
                            dark:text-slate-100
                        "
                    >
                        {config.title}
                    </h2>

                    <p
                        className="
                            mt-1.5 break-words
                            text-xs leading-relaxed
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {config.description}
                    </p>

                    {hasSearch && (
                        <div
                            className="
                                mx-auto mt-2
                                max-w-full
                                rounded-lg border
                                border-slate-200
                                bg-slate-50
                                px-2.5 py-1.5

                                dark:border-white/[0.07]
                                dark:bg-white/[0.035]
                            "
                        >
                            <p
                                className="
                                    break-words
                                    [overflow-wrap:anywhere]
                                    text-[11px]
                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                Qidiruv:{" "}

                                <span
                                    className="
                                        font-semibold
                                        text-violet-600
                                        dark:text-violet-400
                                    "
                                >
                                    {searchValue}
                                </span>
                            </p>
                        </div>
                    )}
                </div>

                {/* Available actions */}

                {(canReset ||
                    typeof onRefresh === "function") && (
                    <div
                        className="
                            flex w-full min-w-0
                            flex-col items-center
                            justify-center gap-2

                            min-[400px]:flex-row
                            min-[400px]:flex-wrap
                        "
                    >
                        {canReset && (
                            <EmptyAction
                                Icon={FilterX}
                                label="Filterlarni tozalash"
                                onClick={onReset}
                                disabled={disabled || loading}
                                primary
                            />
                        )}

                        <EmptyAction
                            Icon={RefreshCw}
                            label={
                                loading
                                    ? "Yangilanmoqda..."
                                    : "Yangilash"
                            }
                            onClick={onRefresh}
                            disabled={disabled}
                            loading={loading}
                            primary={!canReset}
                        />
                    </div>
                )}
            </div>
        </section>
    );
}

export default memo(MentorSubmissionsEmpty);
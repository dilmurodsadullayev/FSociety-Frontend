
// src/components/users/UsersStates.jsx

import React, { memo } from "react";

import {
    AlertTriangle,
    RefreshCw,
    SearchX,
    UsersRound,
    X,
} from "lucide-react";


// =========================================================
// SHARED STATE STYLES
// =========================================================

const STATE_STYLES = {

    error: {

        container: `
            border-rose-200/90
            bg-rose-50/80

            dark:border-rose-400/20
            dark:bg-[#181521]/95
        `,

        icon: `
            border-rose-200
            bg-rose-100
            text-rose-600

            dark:border-rose-400/20
            dark:bg-rose-400/10
            dark:text-rose-300
        `,

        action: `
            border-rose-600
            bg-rose-600
            text-white

            hover:border-rose-700
            hover:bg-rose-700

            focus-visible:ring-rose-500

            dark:border-rose-500
            dark:bg-rose-600
            dark:hover:bg-rose-500
        `,
    },

    empty: {

        container: `
            border-dashed
            border-slate-300
            bg-white/90

            dark:border-white/[0.12]
            dark:bg-[#0e1625]/95
        `,

        icon: `
            border-indigo-200
            bg-indigo-50
            text-indigo-600

            dark:border-indigo-400/20
            dark:bg-indigo-400/[0.10]
            dark:text-indigo-300
        `,

        action: `
            border-indigo-200
            bg-indigo-50
            text-indigo-700

            hover:border-indigo-300
            hover:bg-indigo-100

            focus-visible:ring-indigo-500

            dark:border-indigo-400/20
            dark:bg-indigo-400/[0.10]
            dark:text-indigo-300

            dark:hover:border-indigo-400/40
            dark:hover:bg-indigo-400/[0.15]
        `,
    },
};


// =========================================================
// SHARED STATE ACTION
// =========================================================

const StateAction = memo(({
    Icon,
    label,
    onClick,
    className = "",
}) => {

    if (
        !label ||
        typeof onClick !== "function"
    ) {
        return null;
    }

    return (
        <button
            type="button"

            onClick={onClick}

            className={`
                inline-flex min-h-10
                w-full shrink-0
                items-center justify-center
                gap-2

                rounded-xl border

                px-3.5 py-2

                text-xs font-bold

                transition-colors duration-200

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-offset-2

                sm:w-auto

                dark:focus-visible:ring-offset-[#0e1625]

                motion-reduce:transition-none

                ${className}
            `}
        >
            {Icon && (
                <Icon
                    size={15}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0"
                />
            )}

            <span>
                {label}
            </span>
        </button>
    );
});

StateAction.displayName = "StateAction";


// =========================================================
// SHARED USERS STATE PANEL
// =========================================================

const UsersStatePanel = memo(({
    variant = "empty",

    Icon,

    title,

    description,

    ActionIcon,

    actionLabel,

    onAction,
}) => {

    const styles =
        STATE_STYLES[variant] ??
        STATE_STYLES.empty;

    const isError = variant === "error";

    return (
        <section
            role={isError ? "alert" : "status"}

            className={`
                relative isolate

                w-full min-w-0
                overflow-hidden

                rounded-2xl border

                px-4 py-5

                backdrop-blur-xl

                sm:px-5 sm:py-5

                ${styles.container}
            `}
        >

            {/* AMBIENT GLOW */}

            <div
                aria-hidden="true"

                className={`
                    pointer-events-none absolute

                    -left-20 -top-24

                    h-48 w-48 rounded-full

                    blur-[65px]

                    ${
                        isError
                            ? "bg-rose-500/[0.06]"
                            : "bg-indigo-500/[0.06]"
                    }
                `}
            />


            {/* MAIN CONTENT */}

            <div
                className="
                    relative flex min-w-0
                    flex-col gap-4

                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                "
            >

                {/* ICON AND MESSAGE */}

                <div
                    className="
                        flex min-w-0 flex-1
                        items-center gap-3
                    "
                >

                    {/* STATE ICON */}

                    <div
                        className={`
                            flex h-12 w-12
                            shrink-0 items-center
                            justify-center

                            rounded-xl border

                            sm:h-14 sm:w-14

                            ${styles.icon}
                        `}
                    >
                        <Icon
                            size={24}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>


                    {/* MESSAGE */}

                    <div className="min-w-0 flex-1">

                        <h2
                            className="
                                text-sm font-black
                                leading-tight
                                tracking-tight

                                text-slate-900

                                sm:text-base

                                dark:text-white
                            "
                        >
                            {title}
                        </h2>

                        <p
                            className="
                                mt-1.5

                                whitespace-pre-wrap
                                break-words

                                text-xs
                                leading-relaxed

                                text-slate-600

                                sm:text-sm

                                dark:text-slate-400
                            "
                        >
                            {description}
                        </p>

                    </div>
                </div>


                {/* OPTIONAL ACTION */}

                <StateAction
                    Icon={ActionIcon}

                    label={actionLabel}

                    onClick={onAction}

                    className={styles.action}
                />

            </div>
        </section>
    );
});

UsersStatePanel.displayName = "UsersStatePanel";


// =========================================================
// NORMALIZE ERROR MESSAGE
// =========================================================

const getSafeErrorMessage = (error) => {

    const fallback =
        "Server bilan bog‘lanishda xatolik yuz berdi.";

    if (typeof error !== "string") {
        return fallback;
    }

    const message = error.trim();

    if (
        !message ||
        /<html|<!doctype/i.test(message)
    ) {
        return fallback;
    }

    return message;
};


// =========================================================
// USERS ERROR STATE
// =========================================================

export const UsersErrorState = memo(
    function UsersErrorState({
        error,
        onRetry,
    }) {

        return (
            <UsersStatePanel

                variant="error"

                Icon={AlertTriangle}

                title="Foydalanuvchilar yuklanmadi"

                description={
                    getSafeErrorMessage(error)
                }

                ActionIcon={RefreshCw}

                actionLabel="Qayta urinish"

                onAction={onRetry}
            />
        );
    }
);


// =========================================================
// USERS EMPTY STATE
// =========================================================

export const UsersEmptyState = memo(
    function UsersEmptyState({
        hasSearch = false,
        onClear,
    }) {

        const Icon = hasSearch

            ? SearchX

            : UsersRound;

        const title = hasSearch

            ? "Foydalanuvchi topilmadi"

            : "Hamjamiyat hozircha bo‘sh";

        const description = hasSearch

            ? "Qidiruvga mos foydalanuvchi topilmadi. Boshqa so‘z bilan urinib ko‘ring."

            : "Hozircha ko‘rsatish uchun foydalanuvchilar yo‘q.";

        return (
            <UsersStatePanel

                variant="empty"

                Icon={Icon}

                title={title}

                description={description}

                ActionIcon={X}

                actionLabel={
                    hasSearch
                        ? "Qidiruvni tozalash"
                        : ""
                }

                onAction={
                    hasSearch
                        ? onClear
                        : undefined
                }
            />
        );
    }
);

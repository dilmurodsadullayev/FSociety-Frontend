// src/components/assignments/mentor/submissions/MentorSubmissionsError.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    AlertCircle,
    ArrowLeft,
    Clock3,
    FileQuestion,
    LogIn,
    RefreshCw,
    ServerCrash,
    ShieldAlert,
    WifiOff,
} from "lucide-react";

const MENTOR_ROUTE = "/assignments/mentor";

const ERROR_CONFIG = Object.freeze({
    unauthorized: {
        Icon: LogIn,
        label: "SESSION REQUIRED",
        title: "Hisobingizga qaytadan kiring",
        description:
            "Sessiyangiz tugagan yoki autentifikatsiya talab qilinmoqda.",
        retryable: false,
        color: "text-amber-600 dark:text-amber-400",
        background: "bg-amber-500/10",
        border: "border-amber-500/15",
    },
    forbidden: {
        Icon: ShieldAlert,
        label: "ACCESS RESTRICTED",
        title: "Kirish huquqi mavjud emas",
        description:
            "Ushbu ma’lumotlarni ko‘rish uchun tegishli mentor huquqiga ega bo‘lishingiz kerak.",
        retryable: false,
        color: "text-rose-600 dark:text-rose-400",
        background: "bg-rose-500/10",
        border: "border-rose-500/15",
    },
    notFound: {
        Icon: FileQuestion,
        label: "NOT FOUND",
        title: "Ma’lumot topilmadi",
        description:
            "So‘ralgan ma’lumot mavjud emas yoki undan foydalanish imkoni yo‘q.",
        retryable: true,
        color: "text-violet-600 dark:text-violet-400",
        background: "bg-violet-500/10",
        border: "border-violet-500/15",
    },
    network: {
        Icon: WifiOff,
        label: "CONNECTION ERROR",
        title: "Server bilan bog‘lanib bo‘lmadi",
        description:
            "Internet aloqangizni tekshiring va qaytadan urinib ko‘ring.",
        retryable: true,
        color: "text-orange-600 dark:text-orange-400",
        background: "bg-orange-500/10",
        border: "border-orange-500/15",
    },
    rateLimit: {
        Icon: Clock3,
        label: "TOO MANY REQUESTS",
        title: "So‘rovlar soni cheklangan",
        description:
            "Juda ko‘p so‘rov yuborildi. Biroz vaqt o‘tgach qayta urinib ko‘ring.",
        retryable: true,
        color: "text-amber-600 dark:text-amber-400",
        background: "bg-amber-500/10",
        border: "border-amber-500/15",
    },
    server: {
        Icon: ServerCrash,
        label: "SERVER ERROR",
        title: "Serverda vaqtinchalik muammo",
        description:
            "Server so‘rovni bajara olmadi. Keyinroq qayta urinib ko‘ring.",
        retryable: true,
        color: "text-rose-600 dark:text-rose-400",
        background: "bg-rose-500/10",
        border: "border-rose-500/15",
    },
    validation: {
        Icon: AlertCircle,
        label: "INVALID REQUEST",
        title: "So‘rov parametrlari noto‘g‘ri",
        description:
            "Qidiruv, filter yoki sahifa parametrlarini tekshirib ko‘ring.",
        retryable: false,
        color: "text-amber-600 dark:text-amber-400",
        background: "bg-amber-500/10",
        border: "border-amber-500/15",
    },
    unknown: {
        Icon: AlertCircle,
        label: "REQUEST FAILED",
        title: "Yechimlarni yuklab bo‘lmadi",
        description:
            "Ma’lumotlarni olishda kutilmagan xatolik yuz berdi. Qayta urinib ko‘ring.",
        retryable: true,
        color: "text-rose-600 dark:text-rose-400",
        background: "bg-rose-500/10",
        border: "border-rose-500/15",
    },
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
    border-transparent
    bg-violet-600 text-white
    hover:bg-violet-700
    dark:bg-violet-600
    dark:hover:bg-violet-500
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

function getHttpStatus(error) {
    const value =
        error?.response?.status ??
        error?.status ??
        error?.statusCode ??
        null;

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    const status = Number(value);

    return (
        Number.isInteger(status) &&
        status >= 400 &&
        status <= 599
    )
        ? status
        : null;
}

function isNetworkError(error) {
    return (
        error?.isNetworkError === true ||
        error?.code === "ERR_NETWORK" ||
        error?.code === "ECONNABORTED" ||
        error?.code === "ETIMEDOUT"
    );
}

function getErrorConfig(error) {
    const status = getHttpStatus(error);

    switch (status) {
        case 400:
        case 422:
            return ERROR_CONFIG.validation;

        case 401:
            return ERROR_CONFIG.unauthorized;

        case 403:
            return ERROR_CONFIG.forbidden;

        case 404:
            return ERROR_CONFIG.notFound;

        case 429:
            return ERROR_CONFIG.rateLimit;

        default:
            break;
    }

    if (status !== null && status >= 500) {
        return ERROR_CONFIG.server;
    }

    if (isNetworkError(error)) {
        return ERROR_CONFIG.network;
    }

    return ERROR_CONFIG.unknown;
}

const RetryButton = memo(function RetryButton({
    loading,
    disabled,
    onRetry,
}) {
    if (typeof onRetry !== "function") {
        return null;
    }

    return (
        <button
            type="button"
            disabled={disabled || loading}
            aria-busy={loading}
            onClick={onRetry}
            className={`
                ${PRIMARY_BUTTON_CLASS}
                w-full min-[400px]:w-auto
            `}
        >
            <RefreshCw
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
                {loading
                    ? "Yuklanmoqda..."
                    : "Qayta urinish"}
            </span>
        </button>
    );
});

const BackButton = memo(function BackButton({
    backPath,
    disabled,
}) {
    const content = (
        <>
            <ArrowLeft
                size={15}
                strokeWidth={1.8}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                Mentor markazi
            </span>
        </>
    );

    if (disabled) {
        return (
            <span
                aria-disabled="true"
                className={`
                    ${SECONDARY_BUTTON_CLASS}
                    w-full cursor-not-allowed
                    opacity-50 min-[400px]:w-auto
                `}
            >
                {content}
            </span>
        );
    }

    return (
        <Link
            to={backPath}
            className={`
                ${SECONDARY_BUTTON_CLASS}
                w-full min-[400px]:w-auto
            `}
        >
            {content}
        </Link>
    );
});

function MentorSubmissionsError({
    error = null,
    loading = false,
    disabled = false,
    showBack = true,
    backPath = MENTOR_ROUTE,
    onRetry,
    onReset,
    className = "",
}) {
    const config = getErrorConfig(error);
    const status = getHttpStatus(error);
    const Icon = config.Icon;

    const canRetry =
        config.retryable &&
        typeof onRetry === "function";

    const canReset =
        config === ERROR_CONFIG.validation &&
        typeof onReset === "function";

    const unavailable = disabled || loading;

    return (
        <section
            role="alert"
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
            {/* Subtle background glow */}

            <div
                aria-hidden="true"
                className={`
                    pointer-events-none absolute
                    -top-20 left-1/2 -z-10
                    h-40 w-40 -translate-x-1/2
                    rounded-full blur-3xl
                    opacity-60
                    ${config.background}
                `}
            />

            {/* Error content */}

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
                        flex h-14 w-14 shrink-0
                        items-center justify-center
                        rounded-2xl border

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
                    <div
                        className={`
                            flex min-w-0 flex-wrap
                            items-center justify-center
                            gap-1.5
                            font-mono text-[10px]
                            font-semibold tracking-wider

                            ${config.color}
                        `}
                    >
                        {status !== null && (
                            <span
                                className={`
                                    rounded-md border
                                    px-1.5 py-0.5
                                    tabular-nums

                                    ${config.background}
                                    ${config.border}
                                `}
                            >
                                {status}
                            </span>
                        )}

                        <span>{config.label}</span>
                    </div>

                    <h2
                        className="
                            mt-2 break-words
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
                </div>

                {/* Error recovery actions */}

                {(canRetry || canReset || showBack) && (
                    <div
                        className="
                            flex w-full min-w-0
                            flex-col items-center
                            justify-center gap-2

                            min-[400px]:flex-row
                            min-[400px]:flex-wrap
                        "
                    >
                        {showBack && (
                            <BackButton
                                backPath={backPath}
                                disabled={unavailable}
                            />
                        )}

                        {canReset && (
                            <button
                                type="button"
                                disabled={unavailable}
                                onClick={onReset}
                                className={`
                                    ${PRIMARY_BUTTON_CLASS}
                                    w-full min-[400px]:w-auto
                                `}
                            >
                                <RefreshCw
                                    size={15}
                                    className="shrink-0"
                                    aria-hidden="true"
                                />

                                Filterlarni tozalash
                            </button>
                        )}

                        {canRetry && (
                            <RetryButton
                                loading={loading}
                                disabled={disabled}
                                onRetry={onRetry}
                            />
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}

export default memo(MentorSubmissionsError);
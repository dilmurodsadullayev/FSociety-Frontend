// src/components/fcoin/transactions/FCoinTransactionState.jsx

import React, { memo } from "react";

import {
    AlertCircle,
    ArrowDownLeft,
    ArrowUpRight,
    Clock3,
    FilterX,
    RefreshCw,
    ServerCrash,
    ShieldAlert,
    Wallet,
    WifiOff,
} from "lucide-react";

import {
    FCOIN_HISTORY_FILTER,
    FCOIN_TONES,
} from "../fcoinConfig";

import {
    FCoinTransactionsSkeleton,
} from "./FCoinTransactionSkeleton";

// =========================================================
// TRANSACTION REQUEST STATUS
// =========================================================

export const FCOIN_REQUEST_STATUS = Object.freeze({
    IDLE: "idle",
    LOADING: "loading",
    SUCCESS: "success",
    ERROR: "error",
});

// =========================================================
// EMPTY STATE CONFIGURATION
// =========================================================

const EMPTY_CONFIG = Object.freeze({
    [FCOIN_HISTORY_FILTER.ALL]: {
        Icon: Wallet,
        title: "Hozircha tranzaksiyalar mavjud emas",
        description:
            "FCoin olganingizda yoki sarflaganingizda, " +
            "tranzaksiyalaringiz shu yerda ko‘rinadi.",
        tone: "amber",
    },

    [FCOIN_HISTORY_FILTER.EARN]: {
        Icon: ArrowDownLeft,
        title: "Kirim tranzaksiyalari mavjud emas",
        description:
            "Platformadagi faolligingiz uchun FCoin " +
            "olganingizda, ular shu yerda ko‘rinadi.",
        tone: "emerald",
    },

    [FCOIN_HISTORY_FILTER.SPEND]: {
        Icon: ArrowUpRight,
        title: "Chiqim tranzaksiyalari mavjud emas",
        description:
            "FCoin sarflaganingizda xarajatlaringiz " +
            "ushbu bo‘limda saqlanadi.",
        tone: "rose",
    },
});

const EMPTY_PAGE_CONFIG = Object.freeze({
    Icon: Wallet,
    title: "Bu sahifada tranzaksiyalar mavjud emas",
    description:
        "Tranzaksiyalar ro‘yxati o‘zgargan bo‘lishi mumkin. " +
        "Birinchi sahifaga qaytib ko‘ring.",
    tone: "amber",
});

// =========================================================
// ERROR STATE CONFIGURATION
// =========================================================

const ERROR_CONFIG = Object.freeze({
    unauthorized: {
        Icon: ShieldAlert,
        title: "Hisobingizga kiring",
        description:
            "Shaxsiy FCoin tarixingizni ko‘rish uchun " +
            "hisobingizga kirishingiz kerak.",
        tone: "amber",
        retryable: false,
    },

    forbidden: {
        Icon: ShieldAlert,
        title: "Kirish huquqi mavjud emas",
        description:
            "Ushbu tranzaksiyalarni ko‘rish uchun " +
            "tegishli ruxsat mavjud emas.",
        tone: "rose",
        retryable: false,
    },

    network: {
        Icon: WifiOff,
        title: "Server bilan bog‘lanib bo‘lmadi",
        description:
            "Internet aloqangizni tekshiring " +
            "va qayta urinib ko‘ring.",
        tone: "amber",
        retryable: true,
    },

    rateLimit: {
        Icon: Clock3,
        title: "So‘rovlar soni cheklangan",
        description:
            "Juda ko‘p so‘rov yuborildi. " +
            "Biroz vaqt o‘tgach qayta urinib ko‘ring.",
        tone: "amber",
        retryable: true,
    },

    validation: {
        Icon: AlertCircle,
        title: "So‘rov parametrlari noto‘g‘ri",
        description:
            "Filterlarni tozalab, birinchi sahifadan " +
            "qayta boshlang.",
        tone: "amber",
        retryable: false,
    },

    server: {
        Icon: ServerCrash,
        title: "Serverda vaqtinchalik muammo",
        description:
            "Tranzaksiyalarni hozir yuklab bo‘lmadi. " +
            "Keyinroq qayta urinib ko‘ring.",
        tone: "rose",
        retryable: true,
    },

    unknown: {
        Icon: AlertCircle,
        title: "Tranzaksiyalarni yuklab bo‘lmadi",
        description:
            "Ma’lumotlarni olishda kutilmagan xatolik " +
            "yuz berdi. Qayta urinib ko‘ring.",
        tone: "rose",
        retryable: true,
    },
});

// =========================================================
// SHARED STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex min-h-[38px] min-w-0
    items-center justify-center gap-1.5
    rounded-lg border px-3 py-2
    text-xs font-semibold

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-amber-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    transition-colors
    motion-reduce:transition-none
`;

const PRIMARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border-amber-500/20
    bg-amber-500/10 text-amber-700
    hover:bg-amber-500/15

    dark:text-amber-300
    dark:hover:bg-amber-400/15
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border-slate-200
    bg-white text-slate-600
    hover:bg-slate-50
    hover:text-slate-900

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:bg-white/[0.06]
`;

// =========================================================
// ERROR HELPERS
// =========================================================

function getHttpStatus(error) {
    const raw =
        error?.response?.status ??
        error?.status ??
        error?.statusCode;

    if (
        typeof raw !== "number" &&
        typeof raw !== "string"
    ) {
        return null;
    }

    const status = Number(raw);

    return (
        Number.isInteger(status) &&
        status >= 400 &&
        status <= 599
    )
        ? status
        : null;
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

        case 429:
            return ERROR_CONFIG.rateLimit;

        default:
            break;
    }

    if (status !== null && status >= 500) {
        return ERROR_CONFIG.server;
    }

    const networkError =
        error?.isNetworkError === true ||
        error?.code === "ERR_NETWORK" ||
        error?.code === "ECONNABORTED" ||
        error?.code === "ETIMEDOUT";

    if (networkError) {
        return ERROR_CONFIG.network;
    }

    return ERROR_CONFIG.unknown;
}

// =========================================================
// STATE ACTION BUTTON
// =========================================================

const StateAction = memo(function StateAction({
    Icon,
    label,
    onClick,
    disabled = false,
    primary = false,
}) {
    if (typeof onClick !== "function") {
        return null;
    }

    return (
        <button
            type="button"
            disabled={disabled}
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
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                {label}
            </span>
        </button>
    );
});

// =========================================================
// SHARED COMPACT STATE LAYOUT
// =========================================================

const StateLayout = memo(function StateLayout({
    config,
    statusCode = null,
    isError = false,
    children,
}) {
    const Icon = config.Icon;

    return (
        <div
            role={isError ? "alert" : undefined}
            className="
                relative isolate w-full min-w-0
                overflow-hidden
            "
        >
            {/* Subtle background decoration */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    -top-24 left-1/2 -z-10
                    h-48 w-48 -translate-x-1/2
                    rounded-full bg-amber-400/[0.045]
                    blur-3xl
                "
            />

            {/* Compact state content */}

            <div
                className="
                    flex min-w-0 flex-col
                    items-center justify-center gap-3
                    px-4 py-6 text-center
                    sm:px-5 sm:py-7
                "
            >
                <div
                    className={`
                        flex h-12 w-12 shrink-0
                        items-center justify-center
                        rounded-xl border
                        ${FCOIN_TONES[config.tone] ||
                            FCOIN_TONES.neutral}
                    `}
                >
                    <Icon
                        size={25}
                        strokeWidth={1.7}
                        aria-hidden="true"
                    />
                </div>

                <div className="w-full min-w-0 max-w-sm">
                    {statusCode !== null && (
                        <span
                            className="
                                font-mono text-[10px]
                                font-semibold tabular-nums
                                text-rose-600
                                dark:text-rose-400
                            "
                        >
                            HTTP {statusCode}
                        </span>
                    )}

                    <h3
                        className="
                            mt-0.5 break-words
                            text-sm font-bold leading-snug
                            text-slate-800
                            dark:text-slate-100
                        "
                    >
                        {config.title}
                    </h3>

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

                {children && (
                    <div
                        className="
                            flex w-full min-w-0 flex-col
                            items-center justify-center gap-2
                            min-[400px]:flex-row
                            min-[400px]:flex-wrap
                        "
                    >
                        {children}
                    </div>
                )}
            </div>
        </div>
    );
});

// =========================================================
// EMPTY TRANSACTION STATE
// =========================================================

export const FCoinTransactionEmpty = memo(
    function FCoinTransactionEmpty({
        filter = FCOIN_HISTORY_FILTER.ALL,
        currentPage = 1,
        disabled = false,
        onReset,
        onRetry,
        onFirstPage,
    }) {
        const isFiltered =
            filter === FCOIN_HISTORY_FILTER.EARN ||
            filter === FCOIN_HISTORY_FILTER.SPEND;

        const isEmptyPage =
            Number.isSafeInteger(currentPage) &&
            currentPage > 1;

        const config = isEmptyPage
            ? EMPTY_PAGE_CONFIG
            : EMPTY_CONFIG[filter] ||
                EMPTY_CONFIG[FCOIN_HISTORY_FILTER.ALL];

        const canReset =
            isFiltered &&
            typeof onReset === "function";

        const canGoFirst =
            isEmptyPage &&
            typeof onFirstPage === "function";

        const canRetry =
            typeof onRetry === "function";

        return (
            <StateLayout config={config}>
                {canGoFirst && (
                    <StateAction
                        Icon={ArrowDownLeft}
                        label="Birinchi sahifaga qaytish"
                        onClick={onFirstPage}
                        disabled={disabled}
                        primary
                    />
                )}

                {canReset && (
                    <StateAction
                        Icon={FilterX}
                        label="Filterlarni tozalash"
                        onClick={onReset}
                        disabled={disabled}
                        primary={!canGoFirst}
                    />
                )}

                {canRetry && (
                    <StateAction
                        Icon={RefreshCw}
                        label="Yangilash"
                        onClick={onRetry}
                        disabled={disabled}
                        primary={!canReset && !canGoFirst}
                    />
                )}
            </StateLayout>
        );
    }
);

// =========================================================
// TRANSACTION ERROR STATE
// =========================================================

export const FCoinTransactionError = memo(
    function FCoinTransactionError({
        error = null,
        disabled = false,
        onRetry,
        onReset,
    }) {
        const config = getErrorConfig(error);
        const statusCode = getHttpStatus(error);

        const canRetry =
            config.retryable &&
            typeof onRetry === "function";

        const canReset =
            config === ERROR_CONFIG.validation &&
            typeof onReset === "function";

        return (
            <StateLayout
                config={config}
                statusCode={statusCode}
                isError
            >
                {canReset && (
                    <StateAction
                        Icon={FilterX}
                        label="Filterlarni tozalash"
                        onClick={onReset}
                        disabled={disabled}
                        primary
                    />
                )}

                {canRetry && (
                    <StateAction
                        Icon={RefreshCw}
                        label="Qayta urinish"
                        onClick={onRetry}
                        disabled={disabled}
                        primary
                    />
                )}
            </StateLayout>
        );
    }
);

// =========================================================
// MAIN TRANSACTION STATE
// =========================================================

function FCoinTransactionState({
    status = FCOIN_REQUEST_STATUS.IDLE,
    error = null,
    empty = false,

    filter = FCOIN_HISTORY_FILTER.ALL,
    currentPage = 1,
    skeletonCount = 10,
    disabled = false,

    onRetry,
    onReset,
    onFirstPage,
}) {
    if (
        status === FCOIN_REQUEST_STATUS.IDLE ||
        status === FCOIN_REQUEST_STATUS.LOADING
    ) {
        return (
            <FCoinTransactionsSkeleton
                count={skeletonCount}
            />
        );
    }

    if (status === FCOIN_REQUEST_STATUS.ERROR) {
        return (
            <FCoinTransactionError
                error={error}
                disabled={disabled}
                onRetry={onRetry}
                onReset={onReset}
            />
        );
    }

    if (
        status === FCOIN_REQUEST_STATUS.SUCCESS &&
        empty
    ) {
        return (
            <FCoinTransactionEmpty
                filter={filter}
                currentPage={currentPage}
                disabled={disabled}
                onRetry={onRetry}
                onReset={onReset}
                onFirstPage={onFirstPage}
            />
        );
    }

    return null;
}

export default memo(FCoinTransactionState);
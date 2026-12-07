import React, {
    memo,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    AlertCircle,
    AlertTriangle,
    ArrowLeft,
    Clock3,
    FileQuestion,
    Loader2,
    Lock,
    LogIn,
    RefreshCw,
    Server,
    ShieldAlert,
    Terminal,
    WifiOff,
} from "lucide-react";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT DETAIL ERROR
// =========================================================
//
// Features:
//
// - HTTP error classification
// - Authentication error state
// - Permission denied state
// - Assignment not found state
// - Rate limit state
// - Network error state
// - Server error state
// - Manual retry
// - Safe catalog navigation
// - Dark and light mode
// - Responsive design
// - Reduced motion support
//
// No API requests are performed directly.
//
// Raw backend exception details are not displayed.
//
// =========================================================


// =========================================================
// ERROR TYPES
// =========================================================

export const ASSIGNMENT_DETAIL_ERROR_TYPE =
    Object.freeze({
        INVALID: "invalid",

        UNAUTHORIZED: "unauthorized",

        FORBIDDEN: "forbidden",

        NOT_FOUND: "not_found",

        GONE: "gone",

        RATE_LIMIT: "rate_limit",

        NETWORK: "network",

        SERVER: "server",

        UNKNOWN: "unknown",
    });

const ERROR_TYPE =
    ASSIGNMENT_DETAIL_ERROR_TYPE;


// =========================================================
// ERROR COLOR VARIANTS
// =========================================================

const ERROR_VARIANTS = Object.freeze({
    cyan: {
        text: `
            text-cyan-700

            dark:text-cyan-400
        `,

        icon: `
            border-cyan-200

            bg-cyan-50

            text-cyan-700

            dark:border-cyan-500/20

            dark:bg-cyan-500/10

            dark:text-cyan-400
        `,

        glow: "bg-cyan-500/10",

        accent: "from-cyan-500",
    },

    amber: {
        text: `
            text-amber-700

            dark:text-amber-400
        `,

        icon: `
            border-amber-200

            bg-amber-50

            text-amber-700

            dark:border-amber-500/20

            dark:bg-amber-500/10

            dark:text-amber-400
        `,

        glow: "bg-amber-500/10",

        accent: "from-amber-500",
    },

    red: {
        text: `
            text-red-600

            dark:text-red-400
        `,

        icon: `
            border-red-200

            bg-red-50

            text-red-600

            dark:border-red-500/20

            dark:bg-red-500/10

            dark:text-red-400
        `,

        glow: "bg-red-500/10",

        accent: "from-red-500",
    },
});


// =========================================================
// ERROR CONFIGURATION
// =========================================================

const ERROR_CONFIG = Object.freeze({

    // Invalid assignment URL or request.

    [ERROR_TYPE.INVALID]: {
        title: "Topshiriq manzili noto‘g‘ri",

        description:
            "Topshiriq manzilini tekshiring yoki katalogdan kerakli topshiriqni qaytadan oching.",

        technicalLabel: "INVALID REQUEST",

        Icon: AlertCircle,

        variant: "amber",

        retryable: false,
    },


    // Authentication required.

    [ERROR_TYPE.UNAUTHORIZED]: {
        title: "Sessiya yakunlangan",

        description:
            "Topshiriqni ko‘rish va shaxsiy kod muharriridan foydalanish uchun hisobingizga qaytadan kiring.",

        technicalLabel: "AUTHENTICATION REQUIRED",

        Icon: Lock,

        variant: "amber",

        retryable: false,
    },


    // Permission denied.

    [ERROR_TYPE.FORBIDDEN]: {
        title: "Kirish huquqi mavjud emas",

        description:
            "Ushbu topshiriqni ko‘rish uchun sizga ruxsat berilmagan. Zarur bo‘lsa, mentor bilan bog‘laning.",

        technicalLabel: "ACCESS DENIED",

        Icon: ShieldAlert,

        variant: "amber",

        retryable: false,
    },


    // Missing or inaccessible assignment.

    [ERROR_TYPE.NOT_FOUND]: {
        title: "Topshiriq topilmadi",

        description:
            "Topshiriq o‘chirilgan, manzili o‘zgargan yoki siz uchun mavjud emas. Katalogdagi boshqa topshiriqlarni ko‘rib chiqing.",

        technicalLabel: "ASSIGNMENT NOT FOUND",

        Icon: FileQuestion,

        variant: "cyan",

        retryable: false,
    },


    // Resource no longer available.

    [ERROR_TYPE.GONE]: {
        title: "Topshiriq mavjud emas",

        description:
            "Ushbu topshiriq endi mavjud emas. Topshiriqlar katalogiga qaytishingiz mumkin.",

        technicalLabel: "RESOURCE GONE",

        Icon: FileQuestion,

        variant: "amber",

        retryable: false,
    },


    // Request throttling.

    [ERROR_TYPE.RATE_LIMIT]: {
        title: "So‘rovlar soni oshib ketdi",

        description:
            "Qisqa vaqt ichida juda ko‘p so‘rov yuborildi. Biroz vaqt o‘tgach, qayta urinib ko‘ring.",

        technicalLabel: "RATE LIMIT EXCEEDED",

        Icon: Clock3,

        variant: "amber",

        retryable: true,
    },


    // Connection errors.

    [ERROR_TYPE.NETWORK]: {
        title: "Internet aloqasida muammo",

        description:
            "Server bilan aloqa o‘rnatib bo‘lmadi. Internetga ulanishni tekshiring va qayta urinib ko‘ring.",

        technicalLabel: "CONNECTION FAILED",

        Icon: WifiOff,

        variant: "amber",

        retryable: true,
    },


    // Server-side errors.

    [ERROR_TYPE.SERVER]: {
        title: "Serverda vaqtinchalik muammo",

        description:
            "Topshiriq ma’lumotlarini yuklashda server xatoligi yuz berdi. Keyinroq qayta urinib ko‘ring.",

        technicalLabel: "SERVER ERROR",

        Icon: Server,

        variant: "red",

        retryable: true,
    },


    // Unknown errors.

    [ERROR_TYPE.UNKNOWN]: {
        title: "Topshiriqni yuklab bo‘lmadi",

        description:
            "Kutilmagan xatolik yuz berdi. Sahifani qayta yuklashga urinib ko‘ring.",

        technicalLabel: "WORKSPACE ERROR",

        Icon: AlertTriangle,

        variant: "red",

        retryable: true,
    },
});


// =========================================================
// HTTP STATUS NORMALIZATION
// =========================================================
//
// Supports:
//
// - Axios errors
// - Normalized AssignmentService errors
// - Explicit numeric HTTP status
//
// Never generate an artificial HTTP status.
//
// =========================================================

function normalizeHttpStatus(error, explicitStatus) {
    const rawStatus =
        explicitStatus ??

        error?.response?.status ??

        error?.status ??

        error?.statusCode ??

        null;

    if (
        rawStatus === null ||
        rawStatus === undefined ||
        rawStatus === ""
    ) {
        return null;
    }

    const status = Number(rawStatus);

    if (
        !Number.isInteger(status) ||
        status < 400 ||
        status > 599
    ) {
        return null;
    }

    return status;
}


// =========================================================
// NETWORK ERROR DETECTION
// =========================================================

function isNetworkError(error) {
    return (
        error?.isNetworkError === true ||

        error?.code === "ERR_NETWORK" ||

        error?.code === "ECONNABORTED" ||

        error?.code === "ETIMEDOUT"
    );
}


// =========================================================
// ERROR CLASSIFICATION
// =========================================================

export function getAssignmentDetailErrorInfo(
    error,
    explicitStatus = null
) {
    const status =
        normalizeHttpStatus(
            error,
            explicitStatus
        );

    let type = ERROR_TYPE.UNKNOWN;

    if (
        status === 400 ||
        error?.code === "invalid_slug"
    ) {
        type = ERROR_TYPE.INVALID;

    } else if (status === 401) {
        type = ERROR_TYPE.UNAUTHORIZED;

    } else if (status === 403) {
        type = ERROR_TYPE.FORBIDDEN;

    } else if (status === 404) {
        type = ERROR_TYPE.NOT_FOUND;

    } else if (status === 410) {
        type = ERROR_TYPE.GONE;

    } else if (status === 429) {
        type = ERROR_TYPE.RATE_LIMIT;

    } else if (
        status !== null &&
        status >= 500
    ) {
        type = ERROR_TYPE.SERVER;

    } else if (
        status === 408 ||

        (
            status === null &&
            isNetworkError(error)
        )
    ) {
        type = ERROR_TYPE.NETWORK;
    }

    return {
        type,

        status,

        ...ERROR_CONFIG[type],
    };
}


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex min-h-[40px]

    min-w-0 items-center

    justify-center gap-2

    rounded-lg border

    px-4 py-2.5

    text-xs font-semibold

    transition-colors duration-150

    disabled:cursor-not-allowed

    disabled:opacity-50

    focus-visible:outline-none

    focus-visible:ring-2

    motion-reduce:transition-none
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}

    border-slate-200

    bg-white

    text-slate-700

    hover:border-cyan-300

    hover:bg-cyan-50

    hover:text-cyan-700

    dark:border-[#344256]

    dark:bg-[#182333]

    dark:text-slate-300

    dark:hover:border-cyan-500/30

    dark:hover:bg-cyan-500/[0.07]

    dark:hover:text-cyan-300

    focus-visible:ring-cyan-500
`;

const PRIMARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}

    border-cyan-600

    bg-gradient-to-r

    from-cyan-600

    to-indigo-600

    text-white

    shadow-sm

    enabled:hover:brightness-110

    enabled:active:brightness-95

    focus-visible:ring-cyan-500
`;


// =========================================================
// ERROR WINDOW HEADER
// =========================================================

const ErrorWindowHeader = memo(
    function ErrorWindowHeader({
        status,
        technicalLabel,
        variant,
    }) {
        return (
            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center

                    justify-between gap-2

                    border-b border-slate-200

                    bg-slate-50

                    px-3 py-2.5

                    dark:border-[#263244]

                    dark:bg-[#151e2c]
                "
            >

                {/* =====================================
                    WINDOW IDENTIFIER
                ===================================== */}

                <div className="flex min-w-0 items-center gap-2">

                    <div
                        aria-hidden="true"

                        className="
                            hidden shrink-0

                            items-center gap-1

                            sm:flex
                        "
                    >
                        <span className="h-2 w-2 rounded-full bg-red-400" />

                        <span className="h-2 w-2 rounded-full bg-amber-400" />

                        <span className="h-2 w-2 rounded-full bg-emerald-400" />

                        <span
                            className="
                                mx-1 h-4 w-px

                                bg-slate-300

                                dark:bg-[#344256]
                            "
                        />

                    </div>

                    <Terminal
                        size={15}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="
                            shrink-0 text-slate-500

                            dark:text-slate-400
                        "
                    />

                    <span
                        className="
                            truncate

                            font-mono text-xs

                            text-slate-600

                            dark:text-slate-300
                        "
                    >
                        workspace.error
                    </span>

                </div>


                {/* =====================================
                    ERROR IDENTIFIER
                ===================================== */}

                <span
                    className={`
                        font-mono text-[10px]

                        font-semibold

                        ${variant.text}
                    `}
                >
                    {status !== null
                        ? `HTTP ${status}`
                        : technicalLabel}
                </span>

            </div>
        );
    }
);


// =========================================================
// ERROR ICON
// =========================================================

const ErrorIllustration = memo(
    function ErrorIllustration({
        Icon,
        variant,
    }) {
        return (
            <div
                aria-hidden="true"

                className="
                    relative isolate

                    flex h-24 w-24

                    shrink-0

                    items-center

                    justify-center
                "
            >

                {/* Decorative glow */}

                <div
                    className={`
                        pointer-events-none absolute

                        inset-0 -z-10

                        rounded-full blur-2xl

                        ${variant.glow}
                    `}
                />


                {/* Outer decorative frame */}

                <div
                    className="
                        absolute inset-1

                        rotate-6

                        rounded-2xl border

                        border-slate-200/70

                        dark:border-white/[0.05]
                    "
                />


                {/* Main icon container */}

                <div
                    className={`
                        relative flex h-[76px] w-[76px]

                        items-center

                        justify-center

                        rounded-2xl border

                        ${variant.icon}
                    `}
                >
                    <Icon
                        size={36}

                        strokeWidth={1.5}
                    />

                    <div
                        className="
                            absolute

                            -bottom-1 -right-1

                            flex h-6 w-6

                            items-center

                            justify-center

                            rounded-md border

                            border-slate-200

                            bg-white

                            dark:border-[#344256]

                            dark:bg-[#151e2c]
                        "
                    >
                        <AlertCircle
                            size={13}

                            strokeWidth={2}
                        />
                    </div>

                </div>

            </div>
        );
    }
);


// =========================================================
// ERROR ACTIONS
// =========================================================

const ErrorActions = memo(
    function ErrorActions({
        type,

        retryable,

        retrying,

        onRetry,
    }) {
        const showLogin =
            type === ERROR_TYPE.UNAUTHORIZED;

        const showRetry =
            retryable &&

            typeof onRetry === "function";

        return (
            <div
                className="
                    flex w-full max-w-md

                    flex-wrap items-stretch

                    justify-center gap-2

                    sm:w-auto
                "
            >

                {/* =====================================
                    RETURN TO ASSIGNMENTS
                ===================================== */}

                <Link
                    to="/assignments"

                    className={`
                        ${SECONDARY_BUTTON_CLASS}

                        flex-1 sm:flex-none
                    `}
                >
                    <ArrowLeft
                        size={16}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="shrink-0"
                    />

                    <span>
                        Topshiriqlarga qaytish
                    </span>

                </Link>


                {/* =====================================
                    LOGIN ACTION
                ===================================== */}

                {showLogin && (
                    <Link
                        to="/login"

                        className={`
                            ${PRIMARY_BUTTON_CLASS}

                            flex-1 sm:flex-none
                        `}
                    >
                        <LogIn
                            size={16}

                            strokeWidth={1.8}

                            aria-hidden="true"
                        />

                        Hisobga kirish

                    </Link>
                )}


                {/* =====================================
                    MANUAL RETRY
                ===================================== */}

                {showRetry && (
                    <button
                        type="button"

                        disabled={retrying}

                        aria-busy={retrying}

                        onClick={() => {
                            if (!retrying) {
                                onRetry();
                            }
                        }}

                        className={`
                            ${PRIMARY_BUTTON_CLASS}

                            flex-1 sm:flex-none
                        `}
                    >

                        {retrying ? (
                            <Loader2
                                size={16}

                                aria-hidden="true"

                                className="
                                    motion-safe:animate-spin
                                "
                            />
                        ) : (
                            <RefreshCw
                                size={16}

                                strokeWidth={1.8}

                                aria-hidden="true"
                            />
                        )}

                        {retrying
                            ? "Yuklanmoqda..."
                            : "Qayta urinish"}

                    </button>
                )}

            </div>
        );
    }
);


// =========================================================
// ERROR WINDOW FOOTER
// =========================================================

const ErrorWindowFooter = memo(
    function ErrorWindowFooter({
        retrying,
    }) {
        return (
            <div
                className="
                    flex min-w-0

                    flex-wrap items-center

                    justify-between gap-2

                    border-t border-slate-200

                    bg-slate-50/70

                    px-3 py-2.5

                    font-mono text-[9px]

                    text-slate-500

                    dark:border-[#263244]

                    dark:bg-[#101925]

                    dark:text-slate-400
                "
            >

                <span
                    className="
                        inline-flex items-center gap-1.5
                    "
                >
                    <Terminal
                        size={12}

                        aria-hidden="true"

                        className="
                            text-cyan-600

                            dark:text-cyan-400
                        "
                    />

                    FSOCIETY CODE LAB

                </span>

                <span
                    className="
                        inline-flex items-center gap-1.5
                    "
                >

                    <span
                        aria-hidden="true"

                        className={`
                            h-1.5 w-1.5

                            rounded-full

                            ${
                                retrying
                                    ? "bg-cyan-500 motion-safe:animate-pulse"
                                    : "bg-amber-500"
                            }
                        `}
                    />

                    {retrying
                        ? "RECONNECTING"
                        : "WORKSPACE UNAVAILABLE"}

                </span>

            </div>
        );
    }
);


// =========================================================
// MAIN ASSIGNMENT DETAIL ERROR
// =========================================================
//
// Props:
//
// error:
//     Normalized Redux or Axios error.
//
// status:
//     Optional explicit HTTP status.
//
// retrying:
//     Current retry request state.
//
// onRetry:
//     Parent-controlled retry callback.
//
// className:
//     Optional additional page styles.
//
// =========================================================

function AssignmentDetailError({
    error = null,

    status = null,

    retrying = false,

    onRetry,

    className = "",
}) {

    // =====================================================
    // DERIVED ERROR INFORMATION
    // =====================================================

    const info =
        getAssignmentDetailErrorInfo(
            error,

            status
        );

    const variant =
        ERROR_VARIANTS[info.variant] ||

        ERROR_VARIANTS.red;

    const Icon = info.Icon;


    // =====================================================
    // ERROR RENDER
    // =====================================================

    return (
        <main
            className={`
                relative z-10

                mx-auto w-full min-w-0

                max-w-[1800px]

                px-2 py-2

                sm:px-4 sm:py-3

                ${className}
            `}
        >

            <section
                aria-label="Topshiriq yuklanishidagi xatolik"

                aria-busy={retrying}

                className="
                    relative isolate

                    mx-auto w-full

                    max-w-3xl

                    overflow-hidden

                    rounded-xl border

                    border-slate-200

                    bg-white

                    shadow-sm

                    dark:border-[#263244]

                    dark:bg-[#111925]
                "
            >

                {/* =====================================
                    ERROR COLOR ACCENT
                ===================================== */}

                <div
                    aria-hidden="true"

                    className={`
                        h-[2px]

                        bg-gradient-to-r

                        ${variant.accent}

                        via-transparent

                        to-transparent
                    `}
                />


                {/* =====================================
                    IDE WINDOW HEADER
                ===================================== */}

                <ErrorWindowHeader
                    status={info.status}

                    technicalLabel={
                        info.technicalLabel
                    }

                    variant={variant}
                />


                {/* =====================================
                    ERROR CONTENT
                ===================================== */}

                <div
                    className="
                        relative isolate

                        flex min-h-[300px]

                        flex-col

                        items-center

                        justify-center

                        overflow-hidden

                        px-4 py-7

                        text-center

                        sm:px-8 sm:py-9
                    "
                >

                    {/* Background grid */}

                    <div
                        aria-hidden="true"

                        className="
                            pointer-events-none

                            absolute inset-0 -z-10

                            opacity-40

                            dark:opacity-20

                            [background-image:linear-gradient(to_right,rgba(100,116,139,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.07)_1px,transparent_1px)]

                            [background-size:24px_24px]
                        "
                    />


                    {/* Decorative glow */}

                    <div
                        aria-hidden="true"

                        className={`
                            pointer-events-none

                            absolute

                            -top-24 left-1/2

                            -z-10

                            h-64 w-64

                            -translate-x-1/2

                            rounded-full

                            blur-3xl

                            ${variant.glow}
                        `}
                    />


                    {/* Error illustration */}

                    <ErrorIllustration
                        Icon={Icon}

                        variant={variant}
                    />


                    {/* Error message */}

                    <div
                        role="alert"

                        className="
                            mt-3 w-full max-w-md

                            space-y-2
                        "
                    >

                        <p
                            className={`
                                break-words

                                font-mono text-[10px]

                                font-semibold

                                tracking-[0.15em]

                                ${variant.text}
                            `}
                        >
                            CODE LAB / {info.technicalLabel}
                        </p>

                        <h1
                            className="
                                break-words

                                text-xl

                                font-extrabold

                                tracking-tight

                                text-slate-950

                                dark:text-white

                                sm:text-2xl
                            "
                        >
                            {info.title}
                        </h1>

                        <p
                            className="
                                text-sm

                                leading-relaxed

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            {info.description}
                        </p>

                    </div>


                    {/* =================================
                        ERROR ACTIONS
                    ================================= */}

                    <div className="mt-5 w-full sm:w-auto">

                        <ErrorActions
                            type={info.type}

                            retryable={info.retryable}

                            retrying={retrying}

                            onRetry={onRetry}
                        />

                    </div>

                </div>


                {/* =====================================
                    WORKSPACE FOOTER
                ===================================== */}

                <ErrorWindowFooter
                    retrying={retrying}
                />

            </section>

        </main>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentDetailError);
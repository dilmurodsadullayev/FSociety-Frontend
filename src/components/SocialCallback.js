// src/components/SocialCallback.js

import React, {
    memo,
    useEffect,
    useRef,
} from "react";

import { useDispatch } from "react-redux";

import {
    useNavigate,
    useParams,
    useLocation,
} from "react-router-dom";

import {
    Github,
    LoaderCircle,
    ShieldCheck,
    Fingerprint,
    LockKeyhole,
    ArrowLeft,
} from "lucide-react";

import {
    signUserStart,
    signUserSuccess,
    signUserFailer,
} from "../features/auth/Auth";

import AuthService from "../services/auth";


// =========================================================
// FSOCIETY — SOCIAL AUTHENTICATION CALLBACK
//
// Features:
// - Google OAuth
// - GitHub OAuth
// - Responsive authentication screen
// - Dark / Light Mode
// - Transparent page background
// - Global Winter Background compatibility
// - Reduced motion support
// - Duplicate request protection
// =========================================================


// =========================================================
// PROVIDER CONFIGURATION
// =========================================================

const PROVIDERS = Object.freeze({
    google: {
        name: "Google",
        label: "GOOGLE OAUTH",
    },

    github: {
        name: "GitHub",
        label: "GITHUB OAUTH",
    },
});


// =========================================================
// GOOGLE ICON
// =========================================================

const GoogleIcon = memo(function GoogleIcon({
    size = 32,
    className = "",
}) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={className}
        >
            <path
                fill="#4285F4"
                d="M21.6 12.227c0-.709-.064-1.39-.182-2.045H12v3.868h5.382a4.6 4.6 0 0 1-1.996 3.018v2.51h3.232c1.891-1.741 2.982-4.304 2.982-7.35Z"
            />

            <path
                fill="#34A853"
                d="M12 22c2.7 0 4.964-.895 6.618-2.422l-3.232-2.51c-.895.6-2.04.954-3.386.954-2.605 0-4.81-1.759-5.6-4.123H3.06v2.59A10 10 0 0 0 12 22Z"
            />

            <path
                fill="#FBBC05"
                d="M6.4 13.9a6.01 6.01 0 0 1 0-3.8V7.51H3.06a10 10 0 0 0 0 8.98L6.4 13.9Z"
            />

            <path
                fill="#EA4335"
                d="M12 5.977c1.468 0 2.786.505 3.823 1.495l2.868-2.868C16.959 2.99 14.7 2 12 2a10 10 0 0 0-8.94 5.51L6.4 10.1c.79-2.364 2.995-4.123 5.6-4.123Z"
            />
        </svg>
    );
});


// =========================================================
// PROVIDER ICON
// =========================================================

const ProviderIcon = memo(function ProviderIcon({
    provider,
}) {
    if (provider === "github") {
        return (
            <Github
                size={34}
                strokeWidth={1.8}
                aria-hidden="true"
                className="
                    text-slate-900
                    dark:text-white
                "
            />
        );
    }

    if (provider === "google") {
        return <GoogleIcon size={36} />;
    }

    return (
        <Fingerprint
            size={34}
            strokeWidth={1.7}
            aria-hidden="true"
            className="
                text-indigo-600
                dark:text-indigo-400
            "
        />
    );
});


// =========================================================
// AUTHENTICATION LOADER
// =========================================================

const SocialAuthLoader = memo(
    function SocialAuthLoader({
        provider,
    }) {
        return (
            <div
                aria-hidden="true"
                className="
                    relative mx-auto

                    flex h-24 w-24
                    items-center justify-center

                    sm:h-28 sm:w-28
                "
            >
                {/* AMBIENT GLOW */}

                <div
                    className="
                        pointer-events-none absolute

                        inset-2 rounded-full

                        bg-indigo-500/15

                        blur-xl

                        dark:bg-indigo-500/25
                    "
                />


                {/* OUTER STATIC RING */}

                <div
                    className="
                        absolute inset-0

                        rounded-full border

                        border-indigo-200/80

                        dark:border-indigo-400/20
                    "
                />


                {/* ANIMATED OUTER RING */}

                <div
                    className="
                        absolute inset-0

                        rounded-full

                        border-[3px]
                        border-transparent

                        border-r-indigo-400/50
                        border-t-indigo-600

                        motion-safe:animate-spin

                        dark:border-t-indigo-400
                        dark:border-r-indigo-400/30
                    "
                />


                {/* INNER STATIC RING */}

                <div
                    className="
                        absolute inset-2

                        rounded-full border

                        border-dashed
                        border-indigo-200/70

                        dark:border-indigo-400/15
                    "
                />


                {/* PROVIDER ICON CONTAINER */}

                <div
                    className="
                        relative z-10

                        flex h-16 w-16
                        items-center justify-center

                        rounded-full border

                        border-white

                        bg-white

                        shadow-[0_8px_30px_rgba(79,70,229,0.12)]

                        dark:border-white/10
                        dark:bg-[#182132]

                        dark:shadow-[0_8px_30px_rgba(0,0,0,0.25)]

                        sm:h-[72px]
                        sm:w-[72px]
                    "
                >
                    <ProviderIcon
                        provider={provider}
                    />
                </div>


                {/* CONNECTION INDICATOR */}

                <span
                    className="
                        absolute bottom-0 right-0 z-20

                        flex h-7 w-7
                        items-center justify-center

                        rounded-full

                        border-2 border-white

                        bg-indigo-600
                        text-white

                        dark:border-[#111827]
                        dark:bg-indigo-500
                    "
                >
                    <LoaderCircle
                        size={15}
                        strokeWidth={2.5}
                        className="motion-safe:animate-spin"
                    />
                </span>

            </div>
        );
    }
);


// =========================================================
// FSOCIETY BRAND
// =========================================================

const CallbackBrand = memo(
    function CallbackBrand() {
        return (
            <div
                className="
                    flex items-center
                    justify-center gap-2.5
                "
            >
                <div
                    className="
                        flex h-11 w-11 shrink-0
                        items-center justify-center

                        rounded-xl border

                        border-indigo-200/80
                        bg-indigo-50

                        dark:border-indigo-400/15
                        dark:bg-indigo-500/10
                    "
                >
                    <img
                        src="/images/logo/f_society-navbar.webp"

                        alt=""

                        width={36}
                        height={36}

                        draggable={false}

                        className="
                            h-9 w-9
                            select-none object-contain
                        "
                    />
                </div>

                <div className="text-left">
                    <p
                        className="
                            text-xl font-black

                            leading-none
                            tracking-tight

                            text-slate-900
                            dark:text-white
                        "
                    >
                        F<span className="text-indigo-600 dark:text-indigo-400">
                            Society
                        </span>
                    </p>

                    <p
                        className="
                            mt-1

                            font-mono text-[9px]
                            font-bold uppercase

                            tracking-[0.15em]

                            text-slate-500
                            dark:text-slate-500
                        "
                    >
                        Secure authentication
                    </p>
                </div>
            </div>
        );
    }
);


// =========================================================
// PROVIDER BADGE
// =========================================================

const ProviderBadge = memo(
    function ProviderBadge({
        label,
    }) {
        return (
            <div
                className="
                    inline-flex items-center gap-1.5

                    rounded-full border

                    border-indigo-200/80
                    bg-indigo-50/80

                    px-3 py-1.5

                    font-mono text-[10px]
                    font-bold uppercase

                    tracking-[0.12em]

                    text-indigo-700

                    dark:border-indigo-400/15
                    dark:bg-indigo-500/[0.08]
                    dark:text-indigo-300
                "
            >
                <Fingerprint
                    size={13}
                    strokeWidth={2}
                    aria-hidden="true"
                />

                {label}
            </div>
        );
    }
);


// =========================================================
// INDETERMINATE PROGRESS INDICATOR
//
// No artificial progress percentage is displayed.
// =========================================================

const CallbackProgress = memo(
    function CallbackProgress() {
        return (
            <div
                aria-hidden="true"

                className="
                    h-1 w-full

                    overflow-hidden
                    rounded-full

                    bg-slate-200/80
                    dark:bg-white/[0.07]
                "
            >
                <div
                    className="
                        h-full w-full

                        rounded-full

                        bg-gradient-to-r

                        from-indigo-500/30
                        via-indigo-500
                        to-indigo-500/30

                        motion-safe:animate-pulse

                        dark:via-indigo-400
                    "
                />
            </div>
        );
    }
);


// =========================================================
// CALLBACK STATUS FOOTER
// =========================================================

const CallbackSecurityStatus = memo(
    function CallbackSecurityStatus() {
        return (
            <div
                className="
                    flex flex-wrap items-center
                    justify-center gap-x-4 gap-y-2

                    border-t

                    border-slate-200/80

                    pt-4

                    dark:border-white/[0.07]
                "
            >
                <div
                    className="
                        flex items-center gap-1.5

                        text-[11px] font-medium

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    <ShieldCheck
                        size={15}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="
                            text-emerald-600
                            dark:text-emerald-400
                        "
                    />

                    Hisob tasdiqlanmoqda
                </div>

                <div
                    className="
                        flex items-center gap-1.5

                        text-[11px] font-medium

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    <LockKeyhole
                        size={13}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />

                    OAuth 2.0
                </div>
            </div>
        );
    }
);


// =========================================================
// MAIN SOCIAL CALLBACK COMPONENT
// =========================================================

function SocialCallback() {
    const { provider } = useParams();

    const location = useLocation();

    const dispatch = useDispatch();

    const navigate = useNavigate();


    // =====================================================
    // DUPLICATE REQUEST PROTECTION
    //
    // OAuth authorization codes must not be exchanged
    // multiple times.
    // =====================================================

    const hasRunRef = useRef(false);

    const cancelledRef = useRef(false);


    // =====================================================
    // PROVIDER DATA
    // =====================================================

    const providerConfig =
        PROVIDERS[provider] ?? {
            name: "OAuth",
            label: "SOCIAL AUTH",
        };


    // =====================================================
    // SOCIAL AUTHENTICATION
    // =====================================================

    useEffect(() => {
        if (hasRunRef.current) {
            return;
        }

        hasRunRef.current = true;

        const params = new URLSearchParams(
            location.search
        );

        const code = params.get("code");

        const oauthError = params.get("error");


        // =================================================
        // AUTHENTICATION FAILURE
        // =================================================

        const failAuthentication = (message) => {
            if (cancelledRef.current) {
                return;
            }

            dispatch(signUserFailer(message));

            navigate("/login", {
                replace: true,
            });
        };


        // =================================================
        // VALIDATE PROVIDER
        // =================================================

        if (
            !["google", "github"].includes(provider)
        ) {
            failAuthentication(
                "Noto‘g‘ri autentifikatsiya provayderi."
            );

            return;
        }


        // =================================================
        // GOOGLE / GITHUB RETURNED ERROR
        // =================================================

        if (oauthError) {
            const message =
                oauthError === "access_denied"
                    ? "Avtorizatsiya bekor qilindi."
                    : "Ijtimoiy tarmoq orqali kirishda xatolik yuz berdi.";

            failAuthentication(message);

            return;
        }


        // =================================================
        // AUTHORIZATION CODE VALIDATION
        // =================================================

        if (!code) {
            failAuthentication(
                "OAuth tasdiqlash kodi topilmadi."
            );

            return;
        }


        // =================================================
        // AUTHENTICATION START
        // =================================================

        dispatch(signUserStart());


        // =================================================
        // BACKEND AUTHENTICATION REQUEST
        // =================================================

        const authenticate = async () => {
            try {
                const data =
                    await AuthService.socialLogin(
                        provider,
                        code
                    );

                if (cancelledRef.current) {
                    return;
                }


                // =========================================
                // VERIFY AUTHENTICATED USER RESPONSE
                // =========================================

                if (
                    !data?.user ||
                    typeof data.user !== "object" ||
                    Array.isArray(data.user) ||
                    data.user.id == null
                ) {
                    throw new Error(
                        "Foydalanuvchi ma’lumotlari kelmadi."
                    );
                }


                // =========================================
                // AUTHENTICATION SUCCESS
                //
                // App.js manages the notification
                // WebSocket after Redux login succeeds.
                // =========================================

                dispatch(
                    signUserSuccess(data.user)
                );

                navigate("/", {
                    replace: true,
                });

            } catch (error) {
                if (cancelledRef.current) {
                    return;
                }


                // =========================================
                // SAFE ERROR DIAGNOSTICS
                //
                // Never log:
                // - Authorization codes
                // - JWT tokens
                // - Cookies
                // - Full Axios request configurations
                // =========================================

                console.error(
                    "[FSociety] Social authentication failed",
                    {
                        provider,

                        status:
                            error?.response?.status ??
                            error?.status ??
                            null,

                        code:
                            error?.code ?? null,
                    }
                );


                // =========================================
                // USER-FRIENDLY ERROR MESSAGE
                // =========================================

                const message =
                    error?.message ||
                    "Ijtimoiy tarmoq orqali kirishda xatolik yuz berdi.";

                failAuthentication(message);
            }
        };

        void authenticate();

    }, [
        provider,
        location.search,
        dispatch,
        navigate,
    ]);


    // =====================================================
    // CANCEL AND RETURN TO LOGIN
    // =====================================================

    const handleCancel = () => {
        cancelledRef.current = true;

        dispatch(
            signUserFailer(
                "Avtorizatsiya bekor qilindi."
            )
        );

        navigate("/login", {
            replace: true,
        });
    };


    // =====================================================
    // PAGE RENDER
    // =====================================================

    return (
        <main
            className="
                relative isolate

                flex min-h-screen min-h-[100dvh]
                w-full min-w-0

                flex-col items-center
                justify-center

                overflow-x-hidden

                bg-transparent

                px-4 py-8

                text-slate-900

                dark:bg-transparent
                dark:text-slate-100

                sm:px-6
                sm:py-10
            "
        >

            {/* =============================================
                AUTHENTICATION CONTENT WRAPPER

                No opaque full-height background.
                Global Winter Background remains visible.
            ============================================= */}

            <div
                className="
                    relative z-10

                    w-full min-w-0
                    max-w-[420px]
                "
            >

                {/* =========================================
                    AUTHENTICATION CARD
                ========================================= */}

                <section
                    aria-labelledby="social-callback-title"

                    className="
                        relative isolate

                        w-full min-w-0

                        overflow-hidden

                        rounded-3xl border

                        border-white/80

                        bg-white/[0.94]

                        shadow-[0_24px_80px_rgba(15,23,42,0.20)]

                        backdrop-blur-xl

                        dark:border-white/[0.09]
                        dark:bg-[#0d1422]/95

                        dark:shadow-[0_24px_90px_rgba(0,0,0,0.55)]
                    "
                >

                    {/* TOP ACCENT LINE */}

                    <div
                        aria-hidden="true"

                        className="
                            absolute inset-x-0 top-0

                            h-px

                            bg-gradient-to-r

                            from-transparent
                            via-indigo-500
                            to-transparent
                        "
                    />


                    {/* DECORATIVE INDIGO GLOW */}

                    <div
                        aria-hidden="true"

                        className="
                            pointer-events-none absolute

                            -left-20 -top-24

                            h-56 w-56

                            rounded-full

                            bg-indigo-500/[0.08]

                            blur-3xl

                            dark:bg-indigo-500/[0.12]
                        "
                    />


                    {/* DECORATIVE CYAN GLOW */}

                    <div
                        aria-hidden="true"

                        className="
                            pointer-events-none absolute

                            -bottom-24 -right-20

                            h-56 w-56

                            rounded-full

                            bg-cyan-500/[0.07]

                            blur-3xl

                            dark:bg-cyan-500/[0.10]
                        "
                    />


                    {/* MAIN CONTENT */}

                    <div
                        className="
                            relative z-10

                            flex min-w-0 flex-col
                            items-center

                            gap-5

                            p-5

                            sm:gap-6
                            sm:p-8
                        "
                    >

                        {/* FSOCIETY BRAND */}

                        <CallbackBrand />


                        {/* PROVIDER BADGE */}

                        <ProviderBadge
                            label={providerConfig.label}
                        />


                        {/* ANIMATED AUTHENTICATION LOADER */}

                        <SocialAuthLoader
                            provider={provider}
                        />


                        {/* AUTHENTICATION INFORMATION */}

                        <div
                            role="status"
                            aria-live="polite"

                            className="
                                w-full min-w-0

                                space-y-2

                                text-center
                            "
                        >
                            <h1
                                id="social-callback-title"

                                className="
                                    text-xl font-black

                                    leading-tight
                                    tracking-tight

                                    text-slate-900

                                    dark:text-white

                                    sm:text-2xl
                                "
                            >
                                Hisobingiz tasdiqlanmoqda
                            </h1>

                            <p
                                className="
                                    mx-auto max-w-[300px]

                                    break-words

                                    text-xs
                                    leading-relaxed

                                    text-slate-500

                                    dark:text-slate-400

                                    sm:text-sm
                                "
                            >
                                {providerConfig.name} orqali
                                FSociety hisobingizga
                                ulanmoqdamiz.
                            </p>
                        </div>


                        {/* AUTHENTICATION PROGRESS */}

                        <div
                            className="
                                w-full min-w-0

                                space-y-3
                            "
                        >
                            <CallbackProgress />

                            <div
                                className="
                                    flex items-center
                                    justify-center gap-2
                                "
                            >
                                <span
                                    aria-hidden="true"

                                    className="
                                        h-1.5 w-1.5

                                        shrink-0 rounded-full

                                        bg-indigo-500

                                        motion-safe:animate-pulse

                                        dark:bg-indigo-400
                                    "
                                />

                                <span
                                    className="
                                        font-mono

                                        text-[10px]
                                        font-medium

                                        text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    Server javobi tekshirilmoqda...
                                </span>
                            </div>
                        </div>


                        {/* SECURITY STATUS */}

                        <div className="w-full">
                            <CallbackSecurityStatus />
                        </div>


                        {/* RETURN TO LOGIN */}

                        <button
                            type="button"

                            onClick={handleCancel}

                            className="
                                group inline-flex

                                items-center
                                justify-center gap-2

                                rounded-lg

                                px-3 py-2

                                text-xs font-semibold

                                text-slate-500

                                transition-colors

                                hover:bg-slate-100
                                hover:text-indigo-700

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-indigo-500

                                dark:text-slate-400

                                dark:hover:bg-white/[0.05]
                                dark:hover:text-indigo-300

                                motion-reduce:transition-none
                            "
                        >
                            <ArrowLeft
                                size={14}
                                strokeWidth={2}

                                aria-hidden="true"

                                className="
                                    transition-transform

                                    motion-safe:group-hover:-translate-x-0.5
                                "
                            />

                            Kirish sahifasiga qaytish
                        </button>

                    </div>

                </section>


                {/* =========================================
                    PAGE FOOTER
                ========================================= */}

                <div
                    className="
                        mt-5

                        flex flex-wrap items-center
                        justify-center gap-2

                        text-center

                        font-mono text-[9px]
                        font-medium uppercase

                        tracking-[0.12em]

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    <ShieldCheck
                        size={13}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />

                    FSociety // Connect. Code. Collaborate.
                </div>

            </div>
        </main>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(SocialCallback);
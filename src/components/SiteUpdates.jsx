// src/components/SiteUpdates.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    AlertTriangle,
    ChevronDown,
    History,
    Loader2,
    Newspaper,
    RefreshCw,
} from "lucide-react";

// =========================================================
// SERVICES
// =========================================================

import UpdateService from "../services/updates";

// =========================================================
// REDUX ACTIONS
// =========================================================

import {
    getUpdatesFailure,
    getUpdatesStart,
    getUpdatesSuccess,
    toggleUpdateLikeFailure,
    toggleUpdateLikeStart,
    toggleUpdateLikeSuccess,
} from "../features/updates/Updates";

// =========================================================
// COMPONENTS
// =========================================================

import SiteUpdateCard from "./siteUpdates/SiteUpdateCard";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./home/main/homeStyles";

// =========================================================
// FSOCIETY — COMPACT SITE UPDATES
// =========================================================
//
// Features:
//
// - Compact section header
// - Original gradient title
// - Original section description
// - Shared Home background
// - Hero-aligned horizontal spacing
// - Reduced vertical spacing
// - Featured update
// - Recent updates dropdown
// - Nested update accordion
// - Like / Unlike
// - Redux integration
// - Loading skeleton
// - Error and retry
// - Background refresh
// - Duplicate like request protection
// - Stale response protection
// - Dark / Light mode
// - Responsive design
// - Reduced motion support
//
// Removed:
//
// - Changelog system badge
// - System Updates status card
// - Independent section gradient
// - Decorative grid background
// - Decorative glow effects
// - Decorative footer
// - Excessive padding and margins
//
// =========================================================

// =========================================================
// CONSTANTS
// =========================================================

const UPDATES_LIMIT = 5;

const EMPTY_ARRAY = [];

const EMPTY_STATE = {};

const ACCORDION_TRANSITION = {
    duration: 0.25,
    ease: [0.16, 1, 0.3, 1],
};

// =========================================================
// SHARED DESIGN
// =========================================================

const PANEL_CLASS = `
    relative
    min-w-0
    overflow-hidden

    rounded-2xl
    border

    border-[#dfe6f1]
    bg-[#f8faff]

    shadow-[0_8px_24px_rgba(15,23,42,0.035)]

    dark:border-white/[0.08]
    dark:bg-white/[0.025]

    dark:shadow-none
`;

const TEXT_MUTED_CLASS = `
    text-slate-600
    dark:text-slate-400
`;

const SKELETON_CLASS = `
    rounded-lg

    bg-slate-200/90

    dark:bg-white/[0.08]
`;

// =========================================================
// HELPERS — VALID ID
// =========================================================

const hasValidId = (value) =>
    value !== null &&
    value !== undefined &&
    String(value).trim() !== "";

// =========================================================
// HELPERS — COMPARE IDS
// =========================================================

const sameId = (first, second) =>
    hasValidId(first) &&
    hasValidId(second) &&
    String(first) === String(second);

// =========================================================
// HELPERS — NORMALIZE ERROR
// =========================================================

const getErrorMessage = (
    error,
    fallback = "Xatolik yuz berdi."
) => {
    const data =
        error?.serverData ??
        error?.response?.data;

    const values = [
        typeof error === "string"
            ? error
            : null,

        typeof data === "string"
            ? data
            : null,

        data?.detail,

        data?.error,

        data?.message,

        data?.non_field_errors,

        error?.error,

        error?.message,
    ];

    for (const value of values) {
        if (
            typeof value === "string" &&
            value.trim()
        ) {
            if (/<html|<!doctype/i.test(value)) {
                return fallback;
            }

            return value.trim();
        }

        if (
            Array.isArray(value) &&
            value.length
        ) {
            const first = value.find(
                (item) =>
                    typeof item === "string" &&
                    item.trim()
            );

            if (first) {
                return /<html|<!doctype/i.test(first)
                    ? fallback
                    : first.trim();
            }
        }
    }

    return fallback;
};

// =========================================================
// HELPERS — SAFE COUNT
// =========================================================

const getSafeCount = (
    value,
    minimum = 0
) => {
    if (
        value === null ||
        value === undefined ||
        typeof value === "boolean" ||
        (
            typeof value === "string" &&
            !value.trim()
        )
    ) {
        return minimum;
    }

    const count = Number(value);

    return Number.isFinite(count)
        ? Math.max(
            minimum,
            Math.floor(count)
        )
        : minimum;
};

// =========================================================
// SECTION HEADER
// =========================================================
//
// Keep the original title and description.
//
// Remove:
// - Changelog badge
// - System status card
// - Large margins
//
// =========================================================

const UpdatesHeader = memo(
    function UpdatesHeader() {
        return (
            <header
                className="
                    w-full
                    min-w-0

                    mb-3

                    sm:mb-4
                "
            >
                {/* =====================================
                    SECTION TITLE
                ===================================== */}

                <h2
                    id="fsociety-updates-title"

                    className="
                        min-w-0

                        break-words

                        text-xl
                        font-black

                        leading-tight
                        tracking-[-0.035em]

                        text-slate-900

                        sm:text-2xl
                        lg:text-[28px]

                        dark:text-white
                    "
                >
                    Saytda{" "}

                    <span
                        className="
                            bg-gradient-to-r

                            from-cyan-600
                            via-indigo-600
                            to-fuchsia-600

                            bg-clip-text
                            text-transparent

                            dark:from-cyan-300
                            dark:via-indigo-300
                            dark:to-fuchsia-300
                        "
                    >
                        nimalar o‘zgardi?
                    </span>
                </h2>

                {/* =====================================
                    SECTION DESCRIPTION
                ===================================== */}

                <p
                    className={`
                        mt-1.5

                        min-w-0
                        max-w-3xl

                        text-xs
                        leading-5

                        sm:text-sm
                        sm:leading-6

                        ${TEXT_MUTED_CLASS}
                    `}
                >
                    Yangi imkoniyatlar, tuzatilgan
                    xatolar, xavfsizlik yangilanishlari
                    va platformadagi muhim o‘zgarishlar.
                </p>
            </header>
        );
    }
);

// =========================================================
// SKELETON BLOCK
// =========================================================

const SkeletonBlock = ({
    className = "",
}) => (
    <div
        aria-hidden="true"

        className={`
            ${SKELETON_CLASS}

            ${className}
        `}
    />
);

// =========================================================
// LOADING SKELETON
// =========================================================

const UpdatesSkeleton = memo(
    function UpdatesSkeleton() {
        return (
            <div
                role="status"

                aria-label="Yangiliklar yuklanmoqda"

                className="
                    min-w-0

                    animate-pulse
                    space-y-3

                    motion-reduce:animate-none
                "
            >
                <span className="sr-only">
                    Saytdagi yangiliklar yuklanmoqda.
                </span>

                {/* =====================================
                    FEATURED UPDATE SKELETON
                ===================================== */}

                <div
                    className={`
                        ${PANEL_CLASS}

                        p-3.5
                        sm:p-4
                    `}
                >
                    <div
                        className="
                            flex
                            min-w-0

                            items-start
                            gap-3
                        "
                    >
                        {/* ICON */}

                        <SkeletonBlock
                            className="
                                h-11
                                w-11

                                shrink-0

                                rounded-xl
                            "
                        />

                        {/* CONTENT */}

                        <div className="min-w-0 flex-1">

                            <div
                                className="
                                    flex
                                    flex-wrap
                                    items-center
                                    gap-2
                                "
                            >
                                <SkeletonBlock
                                    className="
                                        h-2.5
                                        w-24
                                        max-w-full

                                        rounded-full
                                    "
                                />

                                <SkeletonBlock
                                    className="
                                        h-4
                                        w-12
                                    "
                                />

                                <SkeletonBlock
                                    className="
                                        h-4
                                        w-16
                                    "
                                />
                            </div>

                            {/* TITLE */}

                            <SkeletonBlock
                                className="
                                    mt-3

                                    h-4
                                    w-2/3

                                    rounded-lg
                                "
                            />

                            {/* DESCRIPTION */}

                            <SkeletonBlock
                                className="
                                    mt-2.5

                                    h-3
                                    w-[85%]

                                    rounded-full
                                "
                            />

                            <SkeletonBlock
                                className="
                                    mt-2

                                    h-3
                                    w-1/2

                                    rounded-full
                                "
                            />
                        </div>

                        {/* FEATURED BADGE */}

                        <SkeletonBlock
                            className="
                                hidden

                                h-6
                                w-16

                                shrink-0

                                rounded-full

                                sm:block
                            "
                        />
                    </div>

                    {/* =================================
                        FEATURED FOOTER
                    ================================= */}

                    <div
                        className={`
                            mt-4

                            flex
                            flex-wrap

                            items-center
                            justify-between

                            gap-3

                            border-t

                            pt-3

                            ${homeStyles.divider}
                        `}
                    >
                        <SkeletonBlock
                            className="
                                h-3
                                w-28

                                rounded-full
                            "
                        />

                        <SkeletonBlock
                            className="
                                h-8
                                w-14

                                rounded-xl
                            "
                        />
                    </div>
                </div>

                {/* =====================================
                    MORE UPDATES SKELETON
                ===================================== */}

                <div
                    className={`
                        ${PANEL_CLASS}

                        p-3
                        sm:p-3.5
                    `}
                >
                    <div
                        className="
                            flex
                            min-w-0

                            items-center
                            gap-3
                        "
                    >
                        <SkeletonBlock
                            className="
                                h-9
                                w-9

                                shrink-0

                                rounded-xl
                            "
                        />

                        <div
                            className="
                                min-w-0
                                flex-1

                                space-y-2
                            "
                        >
                            <SkeletonBlock
                                className="
                                    h-3
                                    w-32
                                    max-w-full

                                    rounded-full
                                "
                            />

                            <SkeletonBlock
                                className="
                                    h-2.5
                                    w-24
                                    max-w-full

                                    rounded-full
                                "
                            />
                        </div>

                        <SkeletonBlock
                            className="
                                h-8
                                w-8

                                shrink-0

                                rounded-lg
                            "
                        />
                    </div>
                </div>
            </div>
        );
    }
);

// =========================================================
// ERROR STATE
// =========================================================

const UpdatesError = memo(
    function UpdatesError({
        message,
        onRetry,
        isLoading = false,
    }) {
        return (
            <div
                role="alert"

                className="
                    min-w-0

                    rounded-2xl

                    border
                    border-rose-200

                    bg-rose-50/80

                    px-4
                    py-5

                    text-center

                    sm:px-6
                    sm:py-6

                    dark:border-rose-400/20
                    dark:bg-rose-400/[0.055]
                "
            >
                {/* =====================================
                    ERROR ICON
                ===================================== */}

                <div
                    className="
                        mx-auto

                        grid
                        h-11
                        w-11

                        place-items-center

                        rounded-xl

                        border
                        border-rose-200

                        bg-rose-100
                        text-rose-700

                        dark:border-rose-400/20
                        dark:bg-rose-400/[0.10]
                        dark:text-rose-300
                    "
                >
                    <AlertTriangle
                        size={21}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                {/* =====================================
                    ERROR TITLE
                ===================================== */}

                <h3
                    className="
                        mt-3

                        text-sm
                        font-black

                        tracking-tight

                        text-slate-900

                        dark:text-white
                    "
                >
                    Yangiliklarni yuklab bo‘lmadi
                </h3>

                {/* =====================================
                    ERROR DESCRIPTION
                ===================================== */}

                <p
                    className="
                        mx-auto
                        mt-2
                        max-w-lg

                        break-words

                        text-xs
                        leading-5

                        text-slate-600

                        dark:text-slate-300
                    "
                >
                    {message ||
                        "Server bilan bog‘lanishda xatolik yuz berdi."}
                </p>

                {/* =====================================
                    RETRY BUTTON
                ===================================== */}

                <button
                    type="button"

                    onClick={onRetry}

                    disabled={
                        isLoading ||
                        typeof onRetry !== "function"
                    }

                    className="
                        mt-4

                        inline-flex
                        min-h-9

                        items-center
                        justify-center
                        gap-2

                        rounded-xl

                        border
                        border-rose-300

                        bg-white

                        px-3
                        py-2

                        text-xs
                        font-black

                        text-rose-800

                        transition-colors

                        hover:bg-rose-100

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-rose-500

                        disabled:cursor-not-allowed
                        disabled:opacity-50

                        dark:border-rose-400/25
                        dark:bg-rose-400/[0.09]
                        dark:text-rose-300

                        dark:hover:bg-rose-400/[0.14]

                        motion-reduce:transition-none
                    "
                >
                    <RefreshCw
                        size={14}

                        aria-hidden="true"

                        className={
                            isLoading
                                ? "animate-spin motion-reduce:animate-none"
                                : ""
                        }
                    />

                    {isLoading
                        ? "Yuklanmoqda..."
                        : "Qayta urinish"}
                </button>
            </div>
        );
    }
);

// =========================================================
// EMPTY STATE
// =========================================================

const UpdatesEmpty = memo(
    function UpdatesEmpty() {
        return (
            <div
                role="status"

                className="
                    flex
                    min-w-0

                    items-center
                    gap-3

                    rounded-2xl

                    border
                    border-dashed
                    border-slate-300

                    bg-white/50

                    px-4
                    py-4

                    dark:border-white/[0.12]
                    dark:bg-white/[0.025]
                "
            >
                {/* =====================================
                    EMPTY ICON
                ===================================== */}

                <div
                    className="
                        grid
                        h-10
                        w-10

                        shrink-0

                        place-items-center

                        rounded-xl

                        border
                        border-indigo-200

                        bg-indigo-50
                        text-indigo-700

                        dark:border-indigo-400/20
                        dark:bg-indigo-400/[0.09]
                        dark:text-indigo-300
                    "
                >
                    <Newspaper
                        size={20}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                {/* =====================================
                    EMPTY INFORMATION
                ===================================== */}

                <div className="min-w-0 flex-1">

                    <h3
                        className="
                            text-sm
                            font-bold

                            text-slate-800

                            dark:text-slate-100
                        "
                    >
                        Hozircha yangilik yo‘q
                    </h3>

                    <p
                        className="
                            mt-1

                            text-xs
                            leading-5

                            text-slate-600

                            dark:text-slate-400
                        "
                    >
                        Yangi o‘zgarishlar shu yerda
                        avtomatik ko‘rinadi.
                    </p>
                </div>
            </div>
        );
    }
);

// =========================================================
// BACKGROUND REFRESH ERROR
// =========================================================

const UpdatesRefreshError = memo(
    function UpdatesRefreshError({
        message,
        onRetry,
        isLoading = false,
    }) {
        return (
            <div
                role="alert"

                className="
                    mb-3

                    flex
                    min-w-0
                    flex-col

                    gap-3

                    rounded-xl

                    border
                    border-amber-200

                    bg-amber-50

                    p-3

                    sm:flex-row
                    sm:items-center
                    sm:justify-between

                    dark:border-amber-400/20
                    dark:bg-amber-400/[0.065]
                "
            >
                {/* =====================================
                    REFRESH ERROR MESSAGE
                ===================================== */}

                <div
                    className="
                        flex
                        min-w-0

                        items-start
                        gap-2
                    "
                >
                    <AlertTriangle
                        size={16}

                        aria-hidden="true"

                        className="
                            mt-0.5

                            shrink-0

                            text-amber-700

                            dark:text-amber-300
                        "
                    />

                    <p
                        className="
                            min-w-0

                            break-words

                            text-xs
                            leading-5

                            text-amber-900

                            dark:text-amber-100
                        "
                    >
                        {message}
                    </p>
                </div>

                {/* =====================================
                    RETRY BUTTON
                ===================================== */}

                <button
                    type="button"

                    onClick={onRetry}

                    disabled={
                        isLoading ||
                        typeof onRetry !== "function"
                    }

                    className="
                        inline-flex
                        min-h-8

                        shrink-0

                        items-center
                        justify-center
                        gap-2

                        self-start

                        rounded-lg

                        border
                        border-amber-300

                        bg-white

                        px-3
                        py-1.5

                        text-[11px]
                        font-black

                        text-amber-900

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-amber-500

                        disabled:cursor-not-allowed
                        disabled:opacity-50

                        sm:self-auto

                        dark:border-amber-400/25
                        dark:bg-amber-400/[0.09]
                        dark:text-amber-300

                        motion-reduce:transition-none
                    "
                >
                    <RefreshCw
                        size={13}

                        aria-hidden="true"

                        className={
                            isLoading
                                ? "animate-spin motion-reduce:animate-none"
                                : ""
                        }
                    />

                    Yangilash
                </button>
            </div>
        );
    }
);

// =========================================================
// SITE UPDATES — MAIN COMPONENT
// =========================================================

const SiteUpdates = () => {
    const dispatch = useDispatch();

    const prefersReducedMotion =
        useReducedMotion();

    // =====================================================
    // LOCAL UI STATE
    // =====================================================

    const [
        dropdownOpen,
        setDropdownOpen,
    ] = useState(false);

    const [
        openedUpdateId,
        setOpenedUpdateId,
    ] = useState(null);

    // =====================================================
    // REQUEST REFS
    // =====================================================

    const mountedRef = useRef(false);

    const requestVersionRef = useRef(0);

    const likePendingRef = useRef(
        new Set()
    );

    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const isLoggedIn = useSelector(
        (state) =>
            Boolean(state.auth?.isLoggedIn)
    );

    // =====================================================
    // UPDATES REDUX
    // =====================================================

    const updatesState = useSelector(
        (state) =>
            state.updates ?? EMPTY_STATE
    );

    const {
        updates,

        count = 0,

        isLoading = false,

        error = null,

        likingUpdateIds,

        likeError = null,
    } = updatesState;

    // =====================================================
    // SAFE DATA
    // =====================================================

    const safeUpdates = useMemo(
        () =>
            Array.isArray(updates)
                ? updates.filter(
                    (update) =>
                        update &&
                        typeof update === "object" &&
                        !Array.isArray(update)
                )
                : EMPTY_ARRAY,

        [updates]
    );

    const likingIds =
        Array.isArray(likingUpdateIds)
            ? likingUpdateIds
            : EMPTY_ARRAY;

    // =====================================================
    // FEATURED + DROPDOWN
    // =====================================================

    const featuredUpdate =
        safeUpdates[0] || null;

    const dropdownUpdates = useMemo(
        () => safeUpdates.slice(1),

        [safeUpdates]
    );

    // =====================================================
    // TOTAL COUNT
    // =====================================================

    const totalCount = getSafeCount(
        count,

        safeUpdates.length
    );

    // =====================================================
    // DISPLAY ERRORS
    // =====================================================

    const displayError = getErrorMessage(
        error,

        "Yangiliklarni yuklab bo‘lmadi."
    );

    const displayLikeError = likeError
        ? getErrorMessage(
            likeError,

            "Like yuborishda xatolik yuz berdi."
        )
        : null;

    // =====================================================
    // CHECK LIKE LOADING
    // =====================================================

    const isLikingUpdate = useCallback(
        (updateId) =>
            likingIds.some(
                (id) =>
                    sameId(
                        id,
                        updateId
                    )
            ),

        [likingIds]
    );

    // =====================================================
    // FETCH UPDATES
    // =====================================================
    //
    // Original service and Redux contract preserved.
    //
    // Ignore outdated requests.
    // Ignore results after unmount.
    //
    // =====================================================

    const fetchUpdates = useCallback(
        async () => {
            const requestVersion =
                ++requestVersionRef.current;

            dispatch(
                getUpdatesStart()
            );

            try {
                const response =
                    await UpdateService.getUpdates(
                        UPDATES_LIMIT
                    );

                if (
                    !mountedRef.current ||
                    requestVersion !==
                        requestVersionRef.current
                ) {
                    return;
                }

                dispatch(
                    getUpdatesSuccess(
                        response
                    )
                );
            } catch (fetchError) {
                if (
                    !mountedRef.current ||
                    requestVersion !==
                        requestVersionRef.current
                ) {
                    return;
                }

                const message =
                    getErrorMessage(
                        fetchError,

                        "Saytdagi yangiliklarni yuklab bo‘lmadi."
                    );

                dispatch(
                    getUpdatesFailure(
                        message
                    )
                );
            }
        },

        [dispatch]
    );

    // =====================================================
    // INITIAL LOAD / CLEANUP
    // =====================================================

    useEffect(() => {
        mountedRef.current = true;

        void fetchUpdates();

        return () => {
            mountedRef.current = false;

            requestVersionRef.current += 1;

            likePendingRef.current.clear();
        };
    }, [fetchUpdates]);

    // =====================================================
    // LIKE / UNLIKE UPDATE
    // =====================================================
    //
    // Preserve:
    //
    // - Authentication check
    // - Redux Start / Success / Failure
    // - Original API method
    // - Duplicate request lock
    // - Mixed string / number IDs
    //
    // =====================================================

    const handleLike = useCallback(
        async (updateId) => {
            if (!hasValidId(updateId)) {
                return;
            }

            // ===============================================
            // AUTHENTICATION REQUIRED
            // ===============================================

            if (!isLoggedIn) {
                dispatch(
                    toggleUpdateLikeFailure({
                        id: updateId,

                        error:
                            "Like bosish uchun tizimga kirishingiz kerak.",
                    })
                );

                return;
            }

            // ===============================================
            // DUPLICATE REQUEST PROTECTION
            // ===============================================

            const key = String(updateId);

            if (
                likePendingRef.current.has(key) ||
                isLikingUpdate(updateId)
            ) {
                return;
            }

            likePendingRef.current.add(key);

            dispatch(
                toggleUpdateLikeStart(
                    updateId
                )
            );

            try {
                // ===========================================
                // LIKE / UNLIKE API
                // ===========================================

                const response =
                    await UpdateService.toggleLike(
                        updateId
                    );

                if (!mountedRef.current) {
                    return;
                }

                dispatch(
                    toggleUpdateLikeSuccess(
                        response
                    )
                );
            } catch (requestError) {
                if (!mountedRef.current) {
                    return;
                }

                const message =
                    getErrorMessage(
                        requestError,

                        "Like yuborishda xatolik yuz berdi."
                    );

                dispatch(
                    toggleUpdateLikeFailure({
                        id: updateId,

                        error: message,
                    })
                );
            } finally {
                likePendingRef.current.delete(
                    key
                );
            }
        },

        [
            dispatch,
            isLoggedIn,
            isLikingUpdate,
        ]
    );

    // =====================================================
    // COMPACT UPDATE ACCORDION
    // =====================================================

    const toggleUpdate = useCallback(
        (updateId) => {
            if (!hasValidId(updateId)) {
                return;
            }

            setOpenedUpdateId(
                (current) =>
                    sameId(
                        current,

                        updateId
                    )
                        ? null
                        : updateId
            );
        },

        []
    );

    // =====================================================
    // MORE UPDATES DROPDOWN
    // =====================================================

    const toggleDropdown = useCallback(() => {
        setDropdownOpen(
            (current) => !current
        );

        // Close nested accordion when dropdown changes.

        setOpenedUpdateId(null);
    }, []);

    // =====================================================
    // DERIVED UI STATE
    // =====================================================

    const hasUpdates =
        Boolean(featuredUpdate);

    const showInitialLoading =
        isLoading &&
        !hasUpdates;

    const showInitialError =
        !isLoading &&
        Boolean(error) &&
        !hasUpdates;

    const showEmpty =
        !isLoading &&
        !error &&
        !hasUpdates;

    const showRefreshError =
        Boolean(error) &&
        hasUpdates &&
        !isLoading;

    // =====================================================
    // ANIMATION CONFIGURATION
    // =====================================================

    const dropdownTransition =
        prefersReducedMotion
            ? { duration: 0 }
            : ACCORDION_TRANSITION;

    const alertTransition =
        prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.16 };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            id="changelog"

            aria-labelledby="fsociety-updates-title"

            aria-busy={isLoading}

            className={`
                relative

                w-full
                min-w-0

                overflow-hidden

                border-b

                bg-transparent
                dark:bg-transparent

                px-3.5
                py-4

                sm:px-6
                sm:py-5

                lg:px-7
                lg:py-6

                xl:px-8

                ${homeStyles.divider}
            `}
        >
            {/* =============================================
                SHARED HOME BACKGROUND

                No independent gradient.
                No independent grid.
                No decorative glow.

                Background is inherited from Main.jsx.

                Hero and SiteUpdates use the same
                horizontal spacing.
            ============================================= */}

            <div className="relative w-full min-w-0">

                {/* =========================================
                    COMPACT SECTION HEADER

                    Original title and description.

                    No Changelog badge.
                    No System Updates status card.
                    No large empty spaces.
                ========================================= */}

                <UpdatesHeader />

                {/* =========================================
                    LIKE ERROR
                ========================================= */}

                <AnimatePresence initial={false}>
                    {displayLikeError && (
                        <motion.div
                            key="updates-like-error"

                            role="alert"

                            initial={
                                prefersReducedMotion
                                    ? false
                                    : {
                                        opacity: 0,
                                        y: -6,
                                    }
                            }

                            animate={{
                                opacity: 1,
                                y: 0,
                            }}

                            exit={
                                prefersReducedMotion
                                    ? {
                                        opacity: 0,
                                    }
                                    : {
                                        opacity: 0,
                                        y: -6,
                                    }
                            }

                            transition={
                                alertTransition
                            }

                            className="
                                mb-3

                                flex
                                min-w-0

                                items-start
                                gap-2.5

                                rounded-xl

                                border
                                border-rose-200

                                bg-rose-50

                                px-3
                                py-2.5

                                text-xs
                                font-semibold
                                leading-5

                                text-rose-800

                                dark:border-rose-400/20
                                dark:bg-rose-400/[0.07]
                                dark:text-rose-200
                            "
                        >
                            <AlertTriangle
                                size={16}

                                aria-hidden="true"

                                className="
                                    mt-0.5
                                    shrink-0
                                "
                            />

                            <span
                                className="
                                    min-w-0
                                    break-words
                                "
                            >
                                {displayLikeError}
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* =========================================
                    UPDATES CONTENT

                    No unnecessary top margin.
                    Header already controls spacing.
                ========================================= */}

                <div className="w-full min-w-0">

                    {/* =====================================
                        INITIAL LOADING
                    ===================================== */}

                    {showInitialLoading && (
                        <UpdatesSkeleton />
                    )}

                    {/* =====================================
                        INITIAL ERROR
                    ===================================== */}

                    {showInitialError && (
                        <UpdatesError
                            message={
                                displayError
                            }

                            onRetry={
                                fetchUpdates
                            }

                            isLoading={
                                isLoading
                            }
                        />
                    )}

                    {/* =====================================
                        EMPTY STATE
                    ===================================== */}

                    {showEmpty && (
                        <UpdatesEmpty />
                    )}

                    {/* =====================================
                        UPDATES LIST
                    ===================================== */}

                    {hasUpdates && (
                        <div className="min-w-0">

                            {/* =============================
                                BACKGROUND REFRESH
                            ============================= */}

                            {isLoading && (
                                <div
                                    role="status"

                                    className="
                                        mb-2

                                        flex

                                        items-center
                                        justify-end
                                        gap-2

                                        font-mono

                                        text-[10px]
                                        font-bold

                                        uppercase
                                        tracking-wide

                                        text-slate-500

                                        dark:text-slate-400
                                    "
                                >
                                    <Loader2
                                        size={13}

                                        aria-hidden="true"

                                        className="
                                            animate-spin

                                            text-indigo-600

                                            dark:text-indigo-400

                                            motion-reduce:animate-none
                                        "
                                    />

                                    Yangilanmoqda
                                </div>
                            )}

                            {/* =============================
                                NON-BLOCKING REFRESH ERROR
                            ============================= */}

                            {showRefreshError && (
                                <UpdatesRefreshError
                                    message={
                                        displayError
                                    }

                                    onRetry={
                                        fetchUpdates
                                    }

                                    isLoading={
                                        isLoading
                                    }
                                />
                            )}

                            {/* =============================
                                FEATURED UPDATE

                                Original component preserved.

                                Existing props:

                                - variant
                                - update
                                - likeLoading
                                - onLike
                            ============================= */}

                            <SiteUpdateCard
                                variant="featured"

                                update={
                                    featuredUpdate
                                }

                                likeLoading={
                                    isLikingUpdate(
                                        featuredUpdate.id
                                    )
                                }

                                onLike={
                                    handleLike
                                }
                            />

                            {/* =============================
                                RECENT UPDATES DROPDOWN
                            ============================= */}

                            {dropdownUpdates.length > 0 && (
                                <div
                                    className={`
                                        ${PANEL_CLASS}

                                        mt-3
                                    `}
                                >
                                    {/* =====================
                                        DROPDOWN BUTTON
                                    ===================== */}

                                    <button
                                        type="button"

                                        onClick={
                                            toggleDropdown
                                        }

                                        aria-expanded={
                                            dropdownOpen
                                        }

                                        aria-controls="fsociety-updates-dropdown"

                                        className="
                                            group

                                            flex
                                            w-full
                                            min-w-0

                                            items-center
                                            justify-between
                                            gap-3

                                            px-3
                                            py-3

                                            sm:px-4

                                            text-left

                                            transition-colors
                                            duration-150

                                            hover:bg-indigo-50/80

                                            focus-visible:outline-none
                                            focus-visible:ring-2
                                            focus-visible:ring-inset
                                            focus-visible:ring-indigo-500

                                            dark:hover:bg-white/[0.045]

                                            motion-reduce:transition-none
                                        "
                                    >
                                        {/* =================
                                            LEFT CONTENT
                                        ================= */}

                                        <div
                                            className="
                                                flex
                                                min-w-0

                                                items-center
                                                gap-3
                                            "
                                        >
                                            {/* ICON */}

                                            <span
                                                className="
                                                    grid
                                                    h-9
                                                    w-9

                                                    shrink-0

                                                    place-items-center

                                                    rounded-xl

                                                    border
                                                    border-indigo-200

                                                    bg-indigo-50

                                                    text-indigo-700

                                                    dark:border-indigo-400/20
                                                    dark:bg-indigo-400/[0.09]
                                                    dark:text-indigo-300
                                                "
                                            >
                                                <Newspaper
                                                    size={17}

                                                    aria-hidden="true"
                                                />
                                            </span>

                                            {/* TITLE */}

                                            <div className="min-w-0">

                                                <p
                                                    className="
                                                        truncate

                                                        text-[12px]
                                                        font-black

                                                        text-slate-800

                                                        dark:text-slate-100
                                                    "
                                                >
                                                    Oxirgi yangiliklar
                                                </p>

                                                <p
                                                    className="
                                                        mt-0.5

                                                        font-mono

                                                        text-[9px]
                                                        font-medium

                                                        uppercase
                                                        tracking-wider

                                                        text-slate-500

                                                        dark:text-slate-400
                                                    "
                                                >
                                                    Jami {totalCount} ta update
                                                </p>
                                            </div>
                                        </div>

                                        {/* =================
                                            RIGHT CONTENT
                                        ================= */}

                                        <div
                                            className="
                                                flex
                                                shrink-0

                                                items-center
                                                gap-2
                                            "
                                        >
                                            {/* ACTION LABEL */}

                                            <span
                                                className="
                                                    hidden

                                                    text-[11px]
                                                    font-bold

                                                    text-slate-600

                                                    sm:inline

                                                    dark:text-slate-300
                                                "
                                            >
                                                {dropdownOpen
                                                    ? "Yopish"
                                                    : "Ko‘rsatish"}
                                            </span>

                                            {/* CHEVRON */}

                                            <span
                                                className="
                                                    grid
                                                    h-8
                                                    w-8

                                                    place-items-center

                                                    rounded-lg

                                                    border
                                                    border-slate-200

                                                    bg-slate-50

                                                    dark:border-white/[0.10]
                                                    dark:bg-white/[0.045]
                                                "
                                            >
                                                <ChevronDown
                                                    size={16}

                                                    aria-hidden="true"

                                                    className={`
                                                        transition-transform
                                                        duration-200

                                                        ${
                                                            dropdownOpen
                                                                ? `
                                                                    rotate-180

                                                                    text-indigo-600
                                                                    dark:text-indigo-300
                                                                `
                                                                : `
                                                                    text-slate-500
                                                                    dark:text-slate-400
                                                                `
                                                        }

                                                        motion-reduce:transition-none
                                                    `}
                                                />
                                            </span>
                                        </div>
                                    </button>

                                    {/* =====================
                                        DROPDOWN BODY
                                    ===================== */}

                                    <AnimatePresence initial={false}>
                                        {dropdownOpen && (
                                            <motion.div
                                                id="fsociety-updates-dropdown"

                                                initial={
                                                    prefersReducedMotion
                                                        ? false
                                                        : {
                                                            height: 0,
                                                            opacity: 0,
                                                        }
                                                }

                                                animate={{
                                                    height: "auto",
                                                    opacity: 1,
                                                }}

                                                exit={{
                                                    height: 0,
                                                    opacity: 0,
                                                }}

                                                transition={
                                                    dropdownTransition
                                                }

                                                className="
                                                    min-w-0

                                                    overflow-hidden
                                                "
                                            >
                                                <div
                                                    className={`
                                                        min-w-0

                                                        border-t

                                                        ${homeStyles.divider}
                                                    `}
                                                >
                                                    {dropdownUpdates.map(
                                                        (
                                                            update,
                                                            index
                                                        ) => (
                                                            <SiteUpdateCard
                                                                key={
                                                                    update.id ??
                                                                    `update-${index}`
                                                                }

                                                                variant="compact"

                                                                update={
                                                                    update
                                                                }

                                                                opened={
                                                                    sameId(
                                                                        openedUpdateId,

                                                                        update.id
                                                                    )
                                                                }

                                                                onToggle={() =>
                                                                    toggleUpdate(
                                                                        update.id
                                                                    )
                                                                }

                                                                likeLoading={
                                                                    isLikingUpdate(
                                                                        update.id
                                                                    )
                                                                }

                                                                onLike={
                                                                    handleLike
                                                                }
                                                            />
                                                        )
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}

                            {/* =============================
                                TOTAL UPDATES INFORMATION

                                Display only when the API
                                has more available updates.
                            ============================= */}

                            {totalCount > safeUpdates.length && (
                                <div
                                    className="
                                        mt-3

                                        flex
                                        min-w-0
                                        flex-wrap

                                        items-center
                                        justify-center

                                        gap-x-2
                                        gap-y-1

                                        text-center

                                        text-[10px]
                                        font-medium
                                        leading-5

                                        text-slate-600

                                        dark:text-slate-400
                                    "
                                >
                                    <History
                                        size={13}

                                        aria-hidden="true"

                                        className="
                                            shrink-0

                                            text-indigo-600

                                            dark:text-indigo-400
                                        "
                                    />

                                    <span>
                                        Oxirgi{" "}

                                        <strong
                                            className="
                                                font-black

                                                text-slate-800

                                                dark:text-slate-200
                                            "
                                        >
                                            {safeUpdates.length}
                                        </strong>{" "}

                                        ta yangilik ko‘rsatildi.
                                    </span>

                                    <span>
                                        Jami{" "}

                                        <strong
                                            className="
                                                font-black

                                                text-indigo-700

                                                dark:text-indigo-300
                                            "
                                        >
                                            {totalCount}
                                        </strong>{" "}

                                        ta mavjud.
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* =========================================
                    NO DECORATIVE FOOTER

                    Removed unnecessary arrow and lines.

                    The section ends directly after
                    the update cards.
                ========================================= */}

            </div>
        </section>
    );
};

// =========================================================
// EXPORT
// =========================================================

export default memo(SiteUpdates);
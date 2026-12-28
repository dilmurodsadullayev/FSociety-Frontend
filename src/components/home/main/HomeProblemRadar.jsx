// src/components/home/main/HomeProblemRadar.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { Link } from "react-router-dom";

import { useSelector } from "react-redux";

import {
    ArrowRight,
    Bug,
    ClipboardList,
    Code2,
    Coins,
    GraduationCap,
    LockKeyhole,
} from "lucide-react";


// =========================================================
// ASSIGNMENT API
// =========================================================

import AssignmentService, {
    ASSIGNMENT_STATUS,
    getAssignmentError,
    normalizeAssignmentSlug,
} from "../../../services/assignments/assignmentsApi";


// =========================================================
// SHARED UTILS
// =========================================================

import {
    formatFullNumber,
} from "../../../utils/formatCompactNumber";


// =========================================================
// EXISTING RADAR COMPONENTS
// =========================================================

import RadarProblemItem
    from "./radar/RadarProblemItem";

import {
    RadarSkeleton,
    RadarError,
    RadarEmpty,
} from "./radar/RadarStates";


// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./homeStyles";


// =========================================================
// FSOCIETY — HOME ACTIVITY RADAR
// =========================================================
//
// Architecture:
//
// HomeProblemRadar
// ├── RadarHeader
// ├── RadarTabs
// ├── AssignmentRadarBody
// │   ├── Local assignment request controller
// │   ├── RadarAssignmentItem
// │   └── AssignmentEmpty
// │
// ├── ProblemRadarBody
// │   ├── RadarProblemItem
// │   ├── RadarSkeleton
// │   ├── RadarError
// │   └── RadarEmpty
// │
// └── RadarFooter
//
// Features:
//
// - Assignments / Problems tabs
// - Latest published assignments
// - Top 3 trending problems
// - Student and mentor access scopes
// - Authentication isolation
// - Independent request states
// - AbortController support
// - Stale response protection
// - Backend ordering preserved
// - Duplicate protection
// - Error and retry
// - Empty state
// - Dark / Light mode
// - Responsive layout
// - Accessibility support
// - Reduced motion support
//
// Assignment requests remain independent from the
// main assignment catalog Redux state.
//
// =========================================================


// =========================================================
// CONFIGURATION
// =========================================================

const RADAR_LIMIT = 3;

const EMPTY_ITEMS = Object.freeze([]);

const RADAR_TAB = Object.freeze({

    ASSIGNMENTS: "assignments",

    PROBLEMS: "problems",

});

const REQUEST_STATUS = Object.freeze({

    IDLE: "idle",

    LOADING: "loading",

    SUCCEEDED: "succeeded",

    FAILED: "failed",

});


// =========================================================
// ROUTES
// =========================================================

const ROUTES = Object.freeze({

    ASSIGNMENTS: "/assignments",

    MENTOR: "/assignments/mentor",

    PROBLEMS: "/problems",

    REGISTER: "/register",

});


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = {

    easy: {

        label: "Oson",

        className: `

            border-emerald-200
            bg-emerald-50
            text-emerald-700

            dark:border-emerald-400/20
            dark:bg-emerald-400/10
            dark:text-emerald-300

        `,

    },

    medium: {

        label: "O‘rta",

        className: `

            border-amber-200
            bg-amber-50
            text-amber-700

            dark:border-amber-400/20
            dark:bg-amber-400/10
            dark:text-amber-300

        `,

    },

    hard: {

        label: "Qiyin",

        className: `

            border-rose-200
            bg-rose-50
            text-rose-700

            dark:border-rose-400/20
            dark:bg-rose-400/10
            dark:text-rose-300

        `,

    },

};


// =========================================================
// HELPERS — SAFE TEXT
// =========================================================

const getText = (
    value
) =>

    typeof value === "string"

        ? value.trim()

        : "";


// =========================================================
// HELPERS — CATALOG NAME
// =========================================================

const getCatalogName = (
    value
) => {

    if (typeof value === "string") {

        return value.trim();

    }

    return (

        getText(value?.name) ||

        getText(value?.title) ||

        getText(value?.label)

    );

};


// =========================================================
// HELPERS — USER ID
// =========================================================

function getUserId(user) {

    const id =

        user?.id ??

        user?.pk;

    const normalized = String(

        id ?? ""

    ).trim();

    return /^[1-9]\d*$/.test(normalized)

        ? normalized

        : null;

}


// =========================================================
// HELPERS — SAFE PROBLEM DATA
// =========================================================
//
// Rules:
//
// - Accept valid problem objects only.
// - Preserve backend ordering.
// - Remove duplicate problem IDs.
// - Display a maximum of three problems.
// - Preserve all backend fields.
//
// =========================================================

const getSafeProblems = (
    problems
) => {

    if (!Array.isArray(problems)) {

        return EMPTY_ITEMS;

    }

    const seenIds = new Set();

    const results = [];

    for (const problem of problems) {

        // Invalid problem

        if (

            !problem ||

            typeof problem !== "object" ||

            Array.isArray(problem)

        ) {

            continue;

        }

        // Duplicate ID protection

        const id = problem.id;

        const hasValidId =

            (

                typeof id === "number" ||

                typeof id === "string"

            ) &&

            String(id).trim() !== "";

        if (hasValidId) {

            const normalizedId = String(

                id

            ).trim();

            if (

                seenIds.has(normalizedId)

            ) {

                continue;

            }

            seenIds.add(normalizedId);

        }

        results.push(problem);

        if (

            results.length >= RADAR_LIMIT

        ) {

            break;

        }

    }

    return results.length

        ? results

        : EMPTY_ITEMS;

};


// =========================================================
// HELPERS — SAFE ASSIGNMENT DATA
// =========================================================
//
// Supports:
//
// - Paginated DRF responses
// - Unpaginated array responses
//
// Never displays draft, archived or closed assignments
// in the latest published assignments radar.
//
// =========================================================

function getSafeAssignments(response) {

    const rows = Array.isArray(response)

        ? response

        : response?.results;

    if (!Array.isArray(rows)) {

        throw new TypeError(

            "Topshiriqlar ro‘yxati noto‘g‘ri formatda qaytdi."

        );

    }

    const seenSlugs = new Set();

    const results = [];

    for (const assignment of rows) {

        if (

            !assignment ||

            typeof assignment !== "object" ||

            Array.isArray(assignment) ||

            assignment.status !== ASSIGNMENT_STATUS.PUBLISHED

        ) {

            continue;

        }

        let slug;

        try {

            slug = normalizeAssignmentSlug(

                assignment.slug

            );

        } catch {

            continue;

        }

        if (seenSlugs.has(slug)) {

            continue;

        }

        seenSlugs.add(slug);

        results.push({

            ...assignment,

            slug,

        });

        if (

            results.length >= RADAR_LIMIT

        ) {

            break;

        }

    }

    return results;

}


// =========================================================
// RADAR HEADER
// =========================================================

const RadarHeader = memo(

    function RadarHeader({

        activeTab,

        isMentor = false,

    }) {

        const isAssignments =

            activeTab === RADAR_TAB.ASSIGNMENTS;

        const HeaderIcon = isAssignments

            ? GraduationCap

            : Code2;

        return (

            <div

                className={`

                    flex
                    min-w-0

                    items-center
                    justify-between

                    gap-3

                    border-b

                    px-2
                    pb-3

                    ${homeStyles.divider}

                `}

            >

                {/* HEADER INFORMATION */}

                <div

                    className="

                        flex
                        min-w-0

                        items-center

                        gap-3

                    "

                >

                    <div

                        className="

                            grid
                            h-9
                            w-9

                            shrink-0

                            place-items-center

                            rounded-xl

                            border
                            border-cyan-400/20

                            bg-cyan-400/[0.06]

                            text-cyan-700

                            dark:text-cyan-300

                        "

                    >

                        <HeaderIcon

                            size={17}

                            strokeWidth={2}

                            aria-hidden="true"

                        />

                    </div>

                    <div className="min-w-0">

                        <p

                            className={`

                                truncate

                                font-mono
                                text-[9px]
                                font-black

                                uppercase
                                tracking-[0.12em]

                                ${homeStyles.eyebrow}

                            `}

                        >

                            {isAssignments

                                ? "Code Lab"

                                : "Problem Radar"

                            }

                        </p>

                        <h3

                            className="

                                mt-0.5

                                truncate

                                text-sm
                                font-black

                                text-slate-800

                                dark:text-slate-100

                            "

                        >

                            {isAssignments

                                ? (

                                    isMentor

                                        ? "Mening topshiriqlarim"

                                        : "Yangi topshiriqlar"

                                )

                                : "Hozir trendda"

                            }

                        </h3>

                    </div>

                </div>


                {/* LIST TYPE INDICATOR */}

                <span

                    title={

                        isAssignments

                            ? "So‘nggi e’lon qilingan topshiriqlar"

                            : "Eng mashhur uchta muammo"

                    }

                    className="

                        inline-flex

                        shrink-0

                        items-center
                        gap-1.5

                        rounded-full

                        border
                        border-emerald-400/20

                        bg-emerald-400/[0.06]

                        px-2.5
                        py-1

                        font-mono
                        text-[9px]
                        font-bold

                        uppercase

                        text-emerald-700

                        dark:text-emerald-300

                    "

                >

                    <span

                        aria-hidden="true"

                        className="

                            h-1.5
                            w-1.5

                            shrink-0

                            rounded-full

                            bg-emerald-500

                        "

                    />

                    {isAssignments

                        ? "Yangi"

                        : `Top ${RADAR_LIMIT}`

                    }

                </span>

            </div>

        );

    }

);


// =========================================================
// RADAR TAB BUTTON
// =========================================================

const RadarTabButton = memo(

    function RadarTabButton({

        Icon,

        label,

        active = false,

        onClick,

    }) {

        return (

            <button

                type="button"

                aria-pressed={active}

                onClick={onClick}

                className={`

                    inline-flex

                    min-h-10
                    min-w-0

                    items-center
                    justify-center

                    gap-2

                    rounded-xl

                    border

                    px-2

                    text-xs
                    font-bold

                    transition-colors
                    duration-200

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-indigo-500

                    motion-reduce:transition-none

                    ${

                        active

                            ? `

                                border-indigo-200
                                bg-indigo-50
                                text-indigo-700

                                dark:border-indigo-400/20
                                dark:bg-indigo-400/[0.12]
                                dark:text-indigo-200

                            `

                            : `

                                border-transparent

                                text-slate-500

                                hover:bg-slate-100
                                hover:text-slate-800

                                dark:text-slate-400
                                dark:hover:bg-white/[0.05]
                                dark:hover:text-slate-200

                            `

                    }

                `}

            >

                <Icon

                    size={15}

                    strokeWidth={2}

                    aria-hidden="true"

                    className="shrink-0"

                />

                <span className="min-w-0 break-words">

                    {label}

                </span>

            </button>

        );

    }

);


// =========================================================
// RADAR TABS
// =========================================================

const RadarTabs = memo(

    function RadarTabs({

        activeTab,

        onChange,

    }) {

        return (

            <div

                role="group"

                aria-label="Radar bo‘limini tanlash"

                className="

                    mt-3

                    grid
                    grid-cols-2

                    gap-1

                    rounded-[14px]

                    border
                    border-slate-200

                    bg-slate-100/70

                    p-1

                    dark:border-white/[0.07]
                    dark:bg-white/[0.025]

                "

            >

                <RadarTabButton

                    Icon={ClipboardList}

                    label="Topshiriqlar"

                    active={

                        activeTab === RADAR_TAB.ASSIGNMENTS

                    }

                    onClick={() =>

                        onChange(RADAR_TAB.ASSIGNMENTS)

                    }

                />

                <RadarTabButton

                    Icon={Bug}

                    label="Muammolar"

                    active={

                        activeTab === RADAR_TAB.PROBLEMS

                    }

                    onClick={() =>

                        onChange(RADAR_TAB.PROBLEMS)

                    }

                />

            </div>

        );

    }

);


// =========================================================
// ASSIGNMENT DIFFICULTY BADGE
// =========================================================

const AssignmentDifficultyBadge = memo(

    function AssignmentDifficultyBadge({

        difficulty,

        display,

    }) {

        const config =

            DIFFICULTY_CONFIG[difficulty];

        const label =

            getText(display) ||

            config?.label ||

            "";

        if (!label) {

            return null;

        }

        return (

            <span

                className={`

                    inline-flex

                    shrink-0

                    rounded-md
                    border

                    px-1.5
                    py-0.5

                    text-[10px]
                    font-bold

                    ${

                        config?.className ??

                        `

                            border-slate-200
                            text-slate-500

                            dark:border-white/10
                            dark:text-slate-400

                        `

                    }

                `}

            >

                {label}

            </span>

        );

    }

);


// =========================================================
// RADAR ASSIGNMENT ITEM
// =========================================================
//
// Compact assignment preview.
//
// Entire card opens the assignment detail page.
//
// =========================================================

const RadarAssignmentItem = memo(

    function RadarAssignmentItem({

        assignment,

    }) {

        const title =

            getText(assignment.title) ||

            "Nomsiz topshiriq";

        const language = getCatalogName(

            assignment.language

        );

        const topic = getCatalogName(

            assignment.topic

        );

        const metadata = [

            language,

            topic,

        ].filter(Boolean).join(" · ");

        const reward = assignment.reward_coins;

        const hasReward = (

            Number.isSafeInteger(reward) &&

            reward > 0

        );

        const expired =

            assignment.is_expired === true;

        const detailRoute =

            `${ROUTES.ASSIGNMENTS}/${assignment.slug}`;

        return (

            <Link

                to={detailRoute}

                title={title}

                className={`

                    group/assignment

                    block

                    min-w-0

                    rounded-2xl
                    border

                    p-3

                    transition-colors
                    duration-200

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-indigo-500

                    hover:border-indigo-300
                    dark:hover:border-indigo-400/30

                    motion-reduce:transition-none

                    ${homeStyles.surface}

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

                    {/* ASSIGNMENT ICON */}

                    <div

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
                            dark:bg-indigo-400/10
                            dark:text-indigo-300

                        "

                    >

                        <Code2

                            size={17}

                            aria-hidden="true"

                        />

                    </div>


                    {/* ASSIGNMENT CONTENT */}

                    <div className="min-w-0 flex-1">

                        <p

                            className="

                                break-words
                                line-clamp-2

                                text-xs
                                font-bold
                                leading-5

                                text-slate-900

                                dark:text-slate-100

                                group-hover/assignment:text-indigo-700
                                dark:group-hover/assignment:text-indigo-300

                            "

                        >

                            {title}

                        </p>

                        {metadata && (

                            <p

                                className={`

                                    mt-0.5

                                    truncate

                                    text-[11px]

                                    ${homeStyles.subtitle}

                                `}

                            >

                                {metadata}

                            </p>

                        )}


                        {/* DIFFICULTY / FCOIN / DEADLINE */}

                        <div

                            className="

                                mt-2

                                flex
                                flex-wrap
                                items-center

                                gap-x-2
                                gap-y-1

                            "

                        >

                            <AssignmentDifficultyBadge

                                difficulty={assignment.difficulty}

                                display={

                                    assignment.difficulty_display

                                }

                            />

                            {hasReward && (

                                <span

                                    className="

                                        inline-flex

                                        items-center
                                        gap-1

                                        text-[10px]
                                        font-semibold

                                        text-amber-700

                                        dark:text-amber-300

                                    "

                                >

                                    <Coins

                                        size={12}

                                        aria-hidden="true"

                                    />

                                    {formatFullNumber(reward)} FC

                                </span>

                            )}

                            {expired && (

                                <span

                                    className="

                                        text-[10px]

                                        text-rose-600

                                        dark:text-rose-300

                                    "

                                >

                                    Muddati tugagan

                                </span>

                            )}

                        </div>

                    </div>


                    {/* DETAIL LINK INDICATOR */}

                    <ArrowRight

                        size={15}

                        aria-hidden="true"

                        className="

                            mt-0.5
                            shrink-0

                            text-slate-400

                            transition-transform
                            duration-200

                            group-hover/assignment:translate-x-0.5

                            motion-reduce:transform-none

                        "

                    />

                </div>

            </Link>

        );

    }

);


// =========================================================
// ASSIGNMENTS EMPTY STATE
// =========================================================

const AssignmentEmpty = memo(

    function AssignmentEmpty({

        isMentor = false,

    }) {

        return (

            <div

                className="

                    flex
                    min-h-44

                    flex-col

                    items-center
                    justify-center

                    gap-2

                    rounded-2xl

                    border
                    border-dashed
                    border-slate-200

                    bg-slate-50/60

                    px-4
                    py-5

                    text-center

                    dark:border-white/10
                    dark:bg-white/[0.02]

                "

            >

                <ClipboardList

                    size={28}

                    aria-hidden="true"

                    className="

                        text-indigo-500

                        dark:text-indigo-300

                    "

                />

                <p

                    className="

                        text-sm
                        font-semibold

                        text-slate-800

                        dark:text-slate-200

                    "

                >

                    {isMentor

                        ? "E’lon qilingan topshiriqlaringiz yo‘q"

                        : "Hozircha topshiriqlar mavjud emas"

                    }

                </p>

                <p

                    className={`

                        max-w-64

                        text-xs
                        leading-5

                        ${homeStyles.subtitle}

                    `}

                >

                    {isMentor

                        ? "Topshiriqlarni e’lon qilganingizdan so‘ng ular shu yerda ko‘rinadi."

                        : "Sizga yangi topshiriq taqdim etilganda shu yerda ko‘rinadi."

                    }

                </p>

            </div>

        );

    }

);


// =========================================================
// ASSIGNMENT AUTHENTICATION STATE
// =========================================================

function AssignmentAuthState({

    isLoggedIn,

}) {

    return (

        <div

            className="

                flex
                min-h-40

                flex-col
                items-center
                justify-center

                gap-2

                rounded-2xl

                border
                border-dashed
                border-slate-200

                px-4
                py-5

                text-center

                dark:border-white/10

            "

        >

            <LockKeyhole

                size={24}

                aria-hidden="true"

                className="

                    text-indigo-500

                    dark:text-indigo-300

                "

            />

            <p

                className="

                    text-sm
                    font-bold

                    text-slate-800

                    dark:text-slate-100

                "

            >

                {isLoggedIn

                    ? "Hisob ma’lumotlari mavjud emas"

                    : "Code Lab’ga qo‘shiling"

                }

            </p>

            <p

                className={`

                    text-xs
                    leading-5

                    ${homeStyles.subtitle}

                `}

            >

                {isLoggedIn

                    ? "Topshiriqlarni ko‘rish uchun faol hisob talab etiladi."

                    : "Topshiriqlarni ko‘rish va bajarish uchun tizimga kiring."

                }

            </p>

        </div>

    );

}


// =========================================================
// ASSIGNMENT RADAR BODY
// =========================================================
//
// Request:
//
// GET /api/assignments/
//
// Query:
//
// page=1
// page_size=3
// scope=student or mentor
// status=published
// ordering=newest
//
// This request uses the existing AssignmentService.
//
// It does not modify the main assignment catalog Redux
// state or overwrite its search and pagination.
//
// =========================================================

function AssignmentRadarBody({

    scope,

}) {

    const [

        request,

        setRequest,

    ] = useState({

        data: EMPTY_ITEMS,

        status: REQUEST_STATUS.IDLE,

        error: null,

    });

    const [

        refreshVersion,

        setRefreshVersion,

    ] = useState(0);


    // =====================================================
    // FETCH LATEST PUBLISHED ASSIGNMENTS
    // =====================================================

    useEffect(() => {

        const controller = new AbortController();

        let mounted = true;

        setRequest((previous) => ({

            ...previous,

            status: REQUEST_STATUS.LOADING,

            error: null,

        }));

        async function loadAssignments() {

            try {

                const response =

                    await AssignmentService.getAssignments(

                        {

                            page: 1,

                            page_size: RADAR_LIMIT,

                            scope,

                            status: ASSIGNMENT_STATUS.PUBLISHED,

                            ordering: "newest",

                        },

                        {

                            signal: controller.signal,

                        }

                    );

                if (

                    !mounted ||

                    controller.signal.aborted

                ) {

                    return;

                }

                const assignments = getSafeAssignments(

                    response

                );

                setRequest({

                    data: assignments,

                    status: REQUEST_STATUS.SUCCEEDED,

                    error: null,

                });

            } catch (error) {

                if (

                    !mounted ||

                    controller.signal.aborted

                ) {

                    return;

                }

                const normalized = getAssignmentError(

                    error

                );

                if (normalized?.isAborted) {

                    // The component remains idle until
                    // another explicit request is made.

                    setRequest((previous) => ({

                        ...previous,

                        status:

                            previous.data.length > 0

                                ? REQUEST_STATUS.SUCCEEDED

                                : REQUEST_STATUS.FAILED,

                        error:

                            previous.data.length > 0

                                ? null

                                : "So‘rov bekor qilindi.",

                    }));

                    return;

                }

                setRequest((previous) => ({

                    ...previous,

                    status: REQUEST_STATUS.FAILED,

                    error:

                        normalized?.message ||

                        "Topshiriqlarni yuklab bo‘lmadi.",

                }));

            }

        }

        loadAssignments();

        return () => {

            mounted = false;

            controller.abort();

        };

    }, [

        scope,

        refreshVersion,

    ]);


    // =====================================================
    // RETRY
    // =====================================================

    const retry = useCallback(() => {

        setRefreshVersion(

            (previous) => previous + 1

        );

    }, []);


    // =====================================================
    // REQUEST STATES
    // =====================================================

    const loading = (

        request.status === REQUEST_STATUS.IDLE ||

        request.status === REQUEST_STATUS.LOADING

    );

    const hasAssignments =

        request.data.length > 0;

    const showSkeleton =

        loading && !hasAssignments;

    const showError =

        request.status === REQUEST_STATUS.FAILED;

    const showEmpty = (

        request.status === REQUEST_STATUS.SUCCEEDED &&

        !hasAssignments

    );


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div

            aria-busy={loading}

            className="min-w-0"

        >

            {loading && hasAssignments && (

                <span

                    role="status"

                    className="sr-only"

                >

                    Topshiriqlar yangilanmoqda.

                </span>

            )}

            {showError && (

                <RadarError

                    message={request.error}

                    onRetry={retry}

                    hasData={hasAssignments}

                    isRetrying={loading}

                />

            )}

            {showSkeleton && (

                <RadarSkeleton

                    rows={RADAR_LIMIT}

                />

            )}

            {hasAssignments && (

                <div

                    className="

                        min-w-0

                        space-y-2.5

                    "

                >

                    {request.data.map((assignment) => (

                        <RadarAssignmentItem

                            key={assignment.slug}

                            assignment={assignment}

                        />

                    ))}

                </div>

            )}

            {showEmpty && (

                <AssignmentEmpty

                    isMentor={scope === "mentor"}

                />

            )}

        </div>

    );

}


// =========================================================
// EXISTING PROBLEM RADAR BODY
// =========================================================
//
// Preserve all original problem presentation.
//
// Existing cards remain available during refresh
// or a background request failure.
//
// =========================================================

function ProblemRadarBody({

    problems,

    isLoading = false,

    error = null,

    onRetry,

}) {

    const safeProblems = useMemo(

        () => getSafeProblems(problems),

        [problems]

    );

    const hasProblems =

        safeProblems.length > 0;

    const loading =

        Boolean(isLoading);

    const hasError = Boolean(error);

    const showSkeleton =

        loading && !hasProblems;

    const isRefreshing =

        loading && hasProblems;

    const showError =

        hasError && !loading;

    const showEmpty = (

        !hasProblems &&

        !loading &&

        !hasError

    );

    return (

        <div

            aria-busy={loading}

            className="min-w-0"

        >

            {isRefreshing && (

                <span

                    role="status"

                    className="sr-only"

                >

                    Trenddagi muammolar yangilanmoqda.

                </span>

            )}

            {showError && (

                <RadarError

                    message={error}

                    onRetry={onRetry}

                    hasData={hasProblems}

                    isRetrying={loading}

                />

            )}

            {showSkeleton && (

                <RadarSkeleton

                    rows={RADAR_LIMIT}

                />

            )}

            {hasProblems && (

                <div

                    className="

                        min-w-0

                        space-y-2.5

                    "

                >

                    {safeProblems.map(

                        (problem, index) => (

                            <RadarProblemItem

                                key={

                                    problem.id ??

                                    `radar-${index}`

                                }

                                problem={problem}

                                index={index}

                            />

                        )

                    )}

                </div>

            )}

            {showEmpty && <RadarEmpty />}

        </div>

    );

}


// =========================================================
// RADAR FOOTER
// =========================================================

const RadarFooter = memo(

    function RadarFooter({

        activeTab,

        isMentor,

        isLoggedIn,

    }) {

        const isAssignments =

            activeTab === RADAR_TAB.ASSIGNMENTS;

        const route = isAssignments

            ? (

                !isLoggedIn

                    ? ROUTES.REGISTER

                    : isMentor

                        ? ROUTES.MENTOR

                        : ROUTES.ASSIGNMENTS

            )

            : ROUTES.PROBLEMS;

        const label =

            isAssignments && !isLoggedIn

                ? "Ro‘yxatdan o‘tish"

                : "Barchasi";

        const accessibleLabel = isAssignments

            ? (

                !isLoggedIn

                    ? "Ro‘yxatdan o‘tish"

                    : "Barcha topshiriqlarni ko‘rish"

            )

            : "Barcha muammolarni ko‘rish";

        return (

            <div

                className={`

                    mt-3

                    flex
                    min-w-0

                    items-center
                    justify-between

                    gap-3

                    border-t

                    px-2
                    pt-3

                    ${homeStyles.divider}

                `}

            >

                <span

                    className="

                        min-w-0

                        truncate

                        text-[10px]

                        text-slate-500

                        dark:text-slate-400

                    "

                >

                    {isAssignments

                        ? "So‘nggi e’lonlar"

                        : "Eng mashhur muammolar"

                    }

                </span>

                <Link

                    to={route}

                    aria-label={accessibleLabel}

                    className="

                        group/radar-link

                        ml-auto

                        inline-flex
                        min-h-8

                        shrink-0

                        items-center
                        gap-1.5

                        rounded-md

                        text-xs
                        font-bold

                        text-cyan-700

                        transition-colors
                        duration-150

                        hover:text-indigo-700

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-indigo-500

                        dark:text-cyan-300
                        dark:hover:text-cyan-200

                        motion-reduce:transition-none

                    "

                >

                    {label}

                    <ArrowRight

                        size={14}

                        strokeWidth={2}

                        aria-hidden="true"

                        className="

                            shrink-0

                            transition-transform
                            duration-150

                            group-hover/radar-link:translate-x-0.5

                            motion-reduce:transform-none

                        "

                    />

                </Link>

            </div>

        );

    }

);


// =========================================================
// MAIN — HOME ACTIVITY RADAR
// =========================================================

function HomeProblemRadar({

    problems = EMPTY_ITEMS,

    isLoading = false,

    error = null,

    onRetry,

}) {

    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const auth = useSelector(

        (state) => state.auth

    );

    const user =

        auth?.user ?? null;

    const isLoggedIn =

        auth?.isLoggedIn === true;

    const authLoading =

        auth?.isLoading === true;

    const userId = getUserId(user);

    const isActive =

        user?.is_active !== false;


    // =====================================================
    // MENTOR PERMISSION
    // =====================================================
    //
    // Existing FSociety mentor permission:
    //
    // Active authenticated superuser.
    //
    // Backend remains responsible for authorization.
    //
    // =====================================================

    const isMentor = (

        isLoggedIn &&

        !authLoading &&

        userId !== null &&

        isActive &&

        user?.is_superuser === true

    );


    // =====================================================
    // ASSIGNMENT ACCESS
    // =====================================================

    const canLoadAssignments = (

        isLoggedIn &&

        !authLoading &&

        userId !== null &&

        isActive

    );


    // =====================================================
    // ASSIGNMENT SCOPE
    // =====================================================

    const scope = isMentor

        ? "mentor"

        : "student";


    // =====================================================
    // ACTIVE TAB
    // =====================================================

    const [

        activeTab,

        setActiveTab,

    ] = useState(

        RADAR_TAB.ASSIGNMENTS

    );


    // =====================================================
    // CHANGE TAB
    // =====================================================

    const changeTab = useCallback((value) => {

        if (

            value === RADAR_TAB.ASSIGNMENTS ||

            value === RADAR_TAB.PROBLEMS

        ) {

            setActiveTab(value);

        }

    }, []);


    // =====================================================
    // DISPLAY FLAGS
    // =====================================================

    const isAssignments =

        activeTab === RADAR_TAB.ASSIGNMENTS;


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <section

            aria-label="Topshiriqlar va trenddagi muammolar"

            data-testid="home-problem-radar"

            className="

                relative

                w-full
                min-w-0

            "

        >

            {/* ========================================
                BACKGROUND GLOW
            ======================================== */}

            <div

                aria-hidden="true"

                className="

                    pointer-events-none

                    absolute
                    -inset-10

                    hidden

                    rounded-full

                    bg-cyan-500/[0.035]

                    blur-3xl

                    sm:block

                "

            />


            {/* ========================================
                RADAR PANEL
            ======================================== */}

            <div

                className="

                    relative

                    w-full
                    min-w-0

                    overflow-hidden

                    rounded-[26px]

                    border
                    border-[#dce5f1]

                    bg-white/95

                    p-3

                    shadow-[0_15px_45px_rgba(30,41,59,0.08)]

                    backdrop-blur-sm

                    dark:border-white/[0.09]

                    dark:bg-[#0b1018]/95

                    dark:shadow-[0_30px_90px_rgba(0,0,0,0.30)]

                "

            >

                {/* HEADER */}

                <RadarHeader

                    activeTab={activeTab}

                    isMentor={isMentor}

                />


                {/* TABS */}

                <RadarTabs

                    activeTab={activeTab}

                    onChange={changeTab}

                />


                {/* ====================================
                    RADAR BODY
                ==================================== */}

                <div

                    className="

                        mt-3

                        min-w-0

                    "

                >

                    {isAssignments ? (

                        authLoading ? (

                            <RadarSkeleton

                                rows={RADAR_LIMIT}

                            />

                        ) : canLoadAssignments ? (

                            <AssignmentRadarBody

                                key={`${userId}:${scope}`}

                                scope={scope}

                            />

                        ) : (

                            <AssignmentAuthState

                                isLoggedIn={isLoggedIn}

                            />

                        )

                    ) : (

                        <ProblemRadarBody

                            problems={problems}

                            isLoading={isLoading}

                            error={error}

                            onRetry={onRetry}

                        />

                    )}

                </div>


                {/* ====================================
                    RADAR FOOTER
                ==================================== */}

                <RadarFooter

                    activeTab={activeTab}

                    isMentor={isMentor}

                    isLoggedIn={isLoggedIn}

                />

            </div>

        </section>

    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(HomeProblemRadar);
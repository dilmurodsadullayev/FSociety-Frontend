
// src/pages/assignments/mentor/MentorAssignmentCreatePage.jsx

import React, {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    GraduationCap,
    Loader2,
    LockKeyhole,
    RefreshCw,
    ShieldCheck,
} from "lucide-react";


// =========================================================
// SERVICES
// =========================================================

import AssignmentService
    from "../../../services/assignments/assignmentsApi";

import UserService
    from "../../../services/user";


// =========================================================
// REDUX
// =========================================================

import {
    fetchAssignmentTopics,
    fetchAssignmentLanguages,

    selectAssignmentTopics,
    selectAssignmentTopicsLoading,
    selectAssignmentTopicsError,

    selectAssignmentLanguages,
    selectAssignmentLanguagesLoading,
    selectAssignmentLanguagesError,

} from "../../../features/assignments/assignmentsSlice";


// =========================================================
// ASSIGNMENT CONSTANTS
// =========================================================

import {
    ASSIGNMENT_FORM_LIMITS,
    ASSIGNMENT_ROUTES,

    ASSIGNMENT_STUDENTS_PAGE_SIZE,
    ASSIGNMENT_STUDENT_SEARCH_DELAY,
    ASSIGNMENT_STUDENT_SEARCH_MAX_LENGTH,

} from "../../../utils/assignments/assignmentFormConstants";


// =========================================================
// COMPONENTS
// =========================================================

import MentorAssignmentForm
    from "../../../components/assignments/mentor/assignments/form/MentorAssignmentForm";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT CREATE PAGE
// =========================================================
//
// Responsibilities:
//
// - Authentication guard
// - Mentor permission guard
// - Shared create / edit screen
// - Backend-synchronized form limits
// - Redux assignment catalogs
// - Student search and pagination
// - Student metadata caching
// - Stale request protection
// - Cross-account state isolation
// - Assignment lifecycle callbacks
// - Mentor navigation
//
// =========================================================


// =========================================================
// ROUTES
// =========================================================

export const ASSIGNMENTS_ROUTE =
    ASSIGNMENT_ROUTES.catalog;

export const MENTOR_ASSIGNMENTS_ROUTE =
    ASSIGNMENT_ROUTES.mentor;


// =========================================================
// CONSTANTS
// =========================================================

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_LIMITS = Object.freeze({});


// =========================================================
// SHARED STYLES
// =========================================================

const PAGE_CLASS = `
    relative z-10

    mx-auto w-full min-w-0

    max-w-[1440px]

    space-y-4

    px-3 pb-8 pt-3

    sm:px-5 sm:pt-5

    lg:px-6
`;

const PANEL_CLASS = `
    min-w-0

    rounded-2xl border

    border-slate-200/90
    bg-white/95

    p-4 shadow-sm

    dark:border-white/[0.08]
    dark:bg-[#101720]/95
`;

const BUTTON_CLASS = `
    inline-flex min-h-[40px]

    items-center justify-center gap-2

    rounded-xl border

    border-slate-200

    bg-slate-50

    px-4 py-2

    text-xs font-semibold

    text-slate-700

    transition-colors

    hover:border-cyan-300
    hover:text-cyan-700

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:text-cyan-300

    motion-reduce:transition-none
`;


// =========================================================
// USER ID VALIDATION
// =========================================================

export const getMentorUserId = (user) => {

    const id =
        user?.id ?? user?.pk;

    if (
        typeof id === "number" &&
        Number.isSafeInteger(id) &&
        id > 0
    ) {
        return String(id);
    }

    if (
        typeof id === "string" &&
        /^[1-9]\d*$/.test(id)
    ) {
        return id;
    }

    return null;
};


// =========================================================
// MENTOR PERMISSION
// =========================================================

export const hasMentorPermission = (user) =>

    Boolean(getMentorUserId(user)) &&

    user?.is_superuser === true &&

    user?.is_active !== false;


// =========================================================
// ERROR HELPERS
// =========================================================

const getErrorMessage = (
    error,
    fallback
) => {

    if (
        typeof error === "string" &&
        error.trim()
    ) {
        return error.trim();
    }

    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message.trim();
    }

    return fallback;
};


// =========================================================
// NORMALIZE STUDENT SEARCH
// =========================================================

const normalizeStudentSearch = (value) => {

    if (typeof value !== "string") {
        return "";
    }

    return value
        .trim()
        .replace(/^@/, "")
        .slice(
            0,
            ASSIGNMENT_STUDENT_SEARCH_MAX_LENGTH
        );
};


// =========================================================
// NORMALIZE STUDENT RESPONSE
// =========================================================

const normalizeStudentResponse = (response) => {

    if (Array.isArray(response)) {

        return {
            students: response,
            count: response.length,
            hasNextPage: false,
            hasPreviousPage: false,
        };
    }

    if (
        !response ||
        typeof response !== "object" ||
        !Array.isArray(response.results)
    ) {

        throw new Error(
            "O‘quvchilar ro‘yxati noto‘g‘ri formatda qaytdi."
        );
    }

    const count =
        Number(response.count);

    return {

        students:
            response.results,

        count:
            Number.isSafeInteger(count) &&
            count >= 0
                ? count
                : response.results.length,

        hasNextPage:
            Boolean(response.next),

        hasPreviousPage:
            Boolean(response.previous),

    };
};


// =========================================================
// INITIAL STUDENT REQUEST STATE
// =========================================================

const createStudentRequestState = (
    requestKey = null,
    loading = true
) => ({

    requestKey,

    students: [],

    count: 0,

    hasNextPage: false,

    hasPreviousPage: false,

    loading,

    error: null,

});


// =========================================================
// INITIAL STUDENT CACHE
// =========================================================

const createStudentCache = (assignment) => {

    const cache = new Map();

    const students =
        assignment?.selected_students;

    if (!Array.isArray(students)) {
        return cache;
    }

    students.forEach((student) => {

        if (
            !student ||
            typeof student !== "object"
        ) {
            return;
        }

        const id =
            getMentorUserId(student);

        if (id) {

            cache.set(
                id,
                student
            );
        }
    });

    return cache;
};


// =========================================================
// SHARED PAGE STATE
// =========================================================

export function MentorAssignmentPageState({

    type = "loading",

    title,

    description,

    onRetry,

    backTo,

}) {

    const isLoading =
        type === "loading";

    const isForbidden =
        type === "forbidden";

    const Icon =
        isLoading

            ? Loader2

            : isForbidden

                ? LockKeyhole

                : AlertCircle;

    const returnRoute =
        backTo ??
        (
            isForbidden

                ? ASSIGNMENTS_ROUTE

                : MENTOR_ASSIGNMENTS_ROUTE
        );

    const returnLabel =
        returnRoute === MENTOR_ASSIGNMENTS_ROUTE

            ? "Mentor markaziga qaytish"

            : "Topshiriqlarga qaytish";


    return (
        <main className={PAGE_CLASS}>

            <section
                role={
                    isLoading
                        ? "status"
                        : "alert"
                }

                aria-busy={isLoading}

                className={`
                    ${PANEL_CLASS}

                    flex min-h-[360px]

                    flex-col items-center
                    justify-center

                    px-5 py-10

                    text-center
                `}
            >

                <div
                    className={`
                        flex h-16 w-16

                        items-center justify-center

                        rounded-2xl

                        ${
                            isLoading

                                ? `
                                    bg-cyan-50 text-cyan-600

                                    dark:bg-cyan-400/10
                                    dark:text-cyan-400
                                `

                                : `
                                    bg-rose-50 text-rose-500

                                    dark:bg-rose-400/10
                                `
                        }
                    `}
                >

                    <Icon
                        size={30}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className={
                            isLoading
                                ? "animate-spin motion-reduce:animate-none"
                                : ""
                        }
                    />

                </div>

                <h1
                    className="
                        mt-5 text-lg font-bold

                        text-slate-900
                        dark:text-white
                    "
                >
                    {
                        title ||
                        (
                            isLoading

                                ? "Ma’lumotlar yuklanmoqda"

                                : "Sahifani ochib bo‘lmadi"
                        )
                    }
                </h1>

                {
                    description && (
                        <p
                            className="
                                mt-2 max-w-md

                                text-xs leading-relaxed

                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            {description}
                        </p>
                    )
                }

                {
                    !isLoading && (
                        <div
                            className="
                                mt-5 flex flex-wrap

                                justify-center gap-2
                            "
                        >

                            <Link
                                to={returnRoute}

                                className={BUTTON_CLASS}
                            >

                                <ArrowLeft size={16}/>

                                {returnLabel}

                            </Link>

                            {
                                typeof onRetry === "function" && (
                                    <button
                                        type="button"

                                        onClick={onRetry}

                                        className={BUTTON_CLASS}
                                    >

                                        <RefreshCw size={16}/>

                                        Qayta urinish

                                    </button>
                                )
                            }

                        </div>
                    )
                }

            </section>

        </main>
    );
}


// =========================================================
// SHARED MENTOR ASSIGNMENT FORM SCREEN
// =========================================================
//
// Used by:
//
// MentorAssignmentCreatePage
// MentorAssignmentEditPage
//
// =========================================================

export function MentorAssignmentFormScreen({

    userId,

    mode = "create",

    initialAssignment = null,

    limits = EMPTY_LIMITS,

}) {

    const dispatch =
        useDispatch();

    const navigate =
        useNavigate();


    // =====================================================
    // BACKEND-SYNCHRONIZED LIMITS
    // =====================================================

    const formLimits = useMemo(
        () => ({

            ...ASSIGNMENT_FORM_LIMITS,

            ...limits,

        }),

        [limits]
    );


    // =====================================================
    // REDUX — TOPIC CATALOG
    // =====================================================

    const topics = useSelector(
        selectAssignmentTopics
    );

    const topicsLoading = useSelector(
        selectAssignmentTopicsLoading
    );

    const topicsError = useSelector(
        selectAssignmentTopicsError
    );


    // =====================================================
    // REDUX — LANGUAGE CATALOG
    // =====================================================

    const languages = useSelector(
        selectAssignmentLanguages
    );

    const languagesLoading = useSelector(
        selectAssignmentLanguagesLoading
    );

    const languagesError = useSelector(
        selectAssignmentLanguagesError
    );


    // =====================================================
    // CATALOG RETRY STATE
    // =====================================================

    const [topicsVersion, setTopicsVersion] =
        useState(0);

    const [languagesVersion, setLanguagesVersion] =
        useState(0);


    // =====================================================
    // STUDENT SEARCH STATE
    // =====================================================

    const [searchInput, setSearchInput] =
        useState("");

    const [studentQuery, setStudentQuery] =
        useState({

            search: "",

            page: 1,

        });

    const [studentsVersion, setStudentsVersion] =
        useState(0);


    // =====================================================
    // STUDENT REQUEST STATE
    // =====================================================

    const [studentResult, setStudentResult] =
        useState(
            () => createStudentRequestState()
        );


    // =====================================================
    // STUDENT METADATA CACHE
    // =====================================================

    const [studentCache, setStudentCache] =
        useState(
            () =>
                createStudentCache(
                    initialAssignment
                )
        );


    // =====================================================
    // DRAFT AND PUBLICATION STATE
    // =====================================================

    const [savedAssignment, setSavedAssignment] =
        useState(initialAssignment);

    const [publishedAssignment, setPublishedAssignment] =
        useState(null);


    // =====================================================
    // FETCH TOPICS
    // =====================================================

    useEffect(() => {

        const request =
            dispatch(
                fetchAssignmentTopics()
            );

        return () => {

            request?.abort?.();
        };

    }, [
        dispatch,
        userId,
        topicsVersion,
    ]);


    // =====================================================
    // FETCH LANGUAGES
    // =====================================================

    useEffect(() => {

        const request =
            dispatch(
                fetchAssignmentLanguages()
            );

        return () => {

            request?.abort?.();
        };

    }, [
        dispatch,
        userId,
        languagesVersion,
    ]);


    // =====================================================
    // DEBOUNCED STUDENT SEARCH
    // =====================================================

    const normalizedSearch =
        normalizeStudentSearch(
            searchInput
        );

    useEffect(() => {

        const timer = setTimeout(() => {

            setStudentQuery(
                (previous) => {

                    if (
                        previous.search ===
                        normalizedSearch
                    ) {
                        return previous;
                    }

                    return {

                        search:
                            normalizedSearch,

                        page: 1,

                    };
                }
            );

        }, ASSIGNMENT_STUDENT_SEARCH_DELAY);

        return () => {

            clearTimeout(timer);
        };

    }, [normalizedSearch]);


    // =====================================================
    // REQUEST IDENTITY
    // =====================================================

    const requestKey =
        JSON.stringify([

            userId,

            studentQuery.search,

            studentQuery.page,

            studentsVersion,

        ]);

    const searchPending =
        normalizedSearch !==
        studentQuery.search;


    // =====================================================
    // FETCH STUDENTS
    // =====================================================
    //
    // Existing UserService does not support AbortSignal.
    //
    // Stale responses are ignored when the current
    // query or component identity changes.
    //
    // =====================================================

    useEffect(() => {

        let active = true;

        setStudentResult(
            createStudentRequestState(
                requestKey
            )
        );

        const loadStudents = async () => {

            try {

                const response =
                    await UserService.getUsers(

                        studentQuery.page,

                        ASSIGNMENT_STUDENTS_PAGE_SIZE,

                        studentQuery.search,

                        "Reyting"

                    );

                if (!active) {
                    return;
                }

                const result =
                    normalizeStudentResponse(
                        response
                    );


                // =========================================
                // FILTER AND DEDUPLICATE STUDENTS
                // =========================================

                const uniqueStudents =
                    new Map();

                result.students.forEach(
                    (student) => {

                        const id =
                            getMentorUserId(
                                student
                            );

                        if (
                            !id ||
                            id === String(userId) ||
                            student?.is_active === false
                        ) {
                            return;
                        }

                        uniqueStudents.set(
                            id,
                            student
                        );
                    }
                );

                const students =
                    Array.from(
                        uniqueStudents.values()
                    );


                // =========================================
                // CACHE STUDENT METADATA
                // =========================================

                setStudentCache(
                    (previous) => {

                        const next =
                            new Map(previous);

                        students.forEach(
                            (student) => {

                                next.set(

                                    getMentorUserId(student),

                                    student

                                );
                            }
                        );

                        return next;
                    }
                );


                // =========================================
                // SAVE REQUEST RESULT
                // =========================================

                setStudentResult({

                    requestKey,

                    students,

                    count:
                        result.count,

                    hasNextPage:
                        result.hasNextPage,

                    hasPreviousPage:
                        result.hasPreviousPage,

                    loading: false,

                    error: null,

                });

            } catch (error) {

                if (!active) {
                    return;
                }

                setStudentResult({

                    ...createStudentRequestState(
                        requestKey,
                        false
                    ),

                    error: getErrorMessage(

                        error,

                        "O‘quvchilarni yuklab bo‘lmadi."

                    ),

                });
            }
        };

        loadStudents();

        return () => {

            active = false;
        };

    }, [
        requestKey,
        userId,
        studentQuery.page,
        studentQuery.search,
    ]);


    // =====================================================
    // STUDENT SEARCH HANDLER
    // =====================================================

    const handleStudentSearchChange = (
        value
    ) => {

        if (
            typeof value !== "string"
        ) {
            return;
        }

        setSearchInput(

            value.slice(
                0,
                ASSIGNMENT_STUDENT_SEARCH_MAX_LENGTH
            )

        );
    };


    // =====================================================
    // STUDENT PAGINATION
    // =====================================================

    const handleStudentPageChange = (
        nextPage
    ) => {

        if (
            searchPending ||
            studentResult.loading ||
            studentResult.requestKey !== requestKey
        ) {
            return;
        }

        if (
            !Number.isSafeInteger(nextPage) ||
            nextPage < 1
        ) {
            return;
        }

        if (
            nextPage > studentQuery.page &&
            !studentResult.hasNextPage
        ) {
            return;
        }

        if (
            nextPage < studentQuery.page &&
            !studentResult.hasPreviousPage
        ) {
            return;
        }

        setStudentQuery(
            (previous) => ({

                ...previous,

                page: nextPage,

            })
        );
    };


    // =====================================================
    // STUDENT RETRY
    // =====================================================

    const handleRetryStudents = () => {

        setStudentsVersion(
            (previous) => previous + 1
        );
    };


    // =====================================================
    // CURRENT REQUEST VALIDATION
    // =====================================================

    const isCurrentStudentResult =

        studentResult.requestKey === requestKey &&

        !searchPending;


    // =====================================================
    // SELECTED STUDENT METADATA
    // =====================================================

    const cachedStudents = useMemo(
        () =>
            Array.from(
                studentCache.values()
            ),

        [studentCache]
    );


    // =====================================================
    // STUDENT CATALOG PROPS
    // =====================================================

    const studentCatalog = {

        students:

            isCurrentStudentResult

                ? studentResult.students

                : EMPTY_ARRAY,

        selectedStudents:
            cachedStudents,

        studentsLoading:

            searchPending ||

            !isCurrentStudentResult ||

            studentResult.loading,

        studentsError:

            isCurrentStudentResult

                ? studentResult.error

                : null,

        searchValue:
            searchInput,

        onSearchChange:
            handleStudentSearchChange,

        page:
            studentQuery.page,

        hasNextPage:

            isCurrentStudentResult &&

            studentResult.hasNextPage,

        hasPreviousPage:

            isCurrentStudentResult &&

            studentResult.hasPreviousPage,

        studentsCount:

            isCurrentStudentResult

                ? studentResult.count

                : null,

        onPageChange:
            handleStudentPageChange,

        onRetry:
            handleRetryStudents,

    };


    // =====================================================
    // DRAFT SAVED CALLBACK
    // =====================================================

    const handleDraftSaved = (
        assignment
    ) => {

        if (!assignment?.slug) {
            return;
        }

        setSavedAssignment(
            assignment
        );

        // Keep the form mounted.
        //
        // Do not navigate automatically after saving
        // a draft, because the mentor may continue
        // editing or publishing the same assignment.
    };


    // =====================================================
    // PUBLISHED CALLBACK
    // =====================================================

    const handlePublished = (
        assignment
    ) => {

        if (
            !assignment?.slug ||
            assignment?.status !== "published"
        ) {
            return;
        }

        setSavedAssignment(
            assignment
        );

        setPublishedAssignment(
            assignment
        );
    };


    // =====================================================
    // RETURN TO MENTOR CONTROL CENTER
    // =====================================================

    const handleCancel = () => {

        navigate(

            MENTOR_ASSIGNMENTS_ROUTE,

            {

                replace:
                    Boolean(publishedAssignment),

            }

        );
    };


    // =====================================================
    // RETRY CATALOGS
    // =====================================================

    const handleRetryTopics = () => {

        setTopicsVersion(
            (previous) => previous + 1
        );
    };


    const handleRetryLanguages = () => {

        setLanguagesVersion(
            (previous) => previous + 1
        );
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <main className={PAGE_CLASS}>

            {/* =============================================
                MENTOR CONTEXT BAR
            ============================================= */}

            <div
                className={`
                    ${PANEL_CLASS}

                    flex flex-wrap

                    items-center justify-between

                    gap-3
                `}
            >

                <div
                    className="
                        flex min-w-0 items-center gap-3
                    "
                >

                    <div
                        className="
                            flex h-10 w-10 shrink-0

                            items-center justify-center

                            rounded-xl

                            bg-violet-50 text-violet-700

                            dark:bg-violet-400/10
                            dark:text-violet-300
                        "
                    >

                        <GraduationCap
                            size={21}

                            aria-hidden="true"
                        />

                    </div>

                    <div className="min-w-0">

                        <p
                            className="
                                text-xs font-bold

                                text-slate-900
                                dark:text-white
                            "
                        >
                            Mentor Control Center
                        </p>

                        <p
                            className="
                                mt-1 text-[10px]

                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            {
                                mode === "edit"

                                    ? "Topshiriqni boshqarish"

                                    : "Yangi topshiriq tayyorlash"
                            }
                        </p>

                    </div>

                </div>

                <span
                    className="
                        inline-flex items-center gap-1.5

                        rounded-lg

                        bg-emerald-50

                        px-2.5 py-1.5

                        text-[10px] font-semibold

                        text-emerald-700

                        dark:bg-emerald-400/10
                        dark:text-emerald-300
                    "
                >

                    <ShieldCheck size={14}/>

                    Mentor access

                </span>

            </div>


            {/* =============================================
                PUBLICATION SUCCESS
            ============================================= */}

            {
                publishedAssignment && (
                    <section
                        role="status"

                        className="
                            flex flex-wrap

                            items-center justify-between

                            gap-3

                            rounded-2xl border

                            border-emerald-200

                            bg-emerald-50

                            p-4

                            dark:border-emerald-400/15
                            dark:bg-emerald-400/[0.05]
                        "
                    >

                        <div
                            className="
                                flex min-w-0

                                items-start gap-3
                            "
                        >

                            <CheckCircle2
                                size={24}

                                className="
                                    shrink-0 text-emerald-500
                                "
                            />

                            <div className="min-w-0">

                                <p
                                    className="
                                        text-sm font-bold

                                        text-emerald-800
                                        dark:text-emerald-300
                                    "
                                >
                                    Topshiriq e’lon qilindi!
                                </p>

                                <p
                                    className="
                                        mt-1 break-words

                                        text-xs

                                        text-emerald-700
                                        dark:text-emerald-400
                                    "
                                >
                                    {
                                        publishedAssignment.title ||
                                        "Topshiriq"
                                    }
                                </p>

                                <p
                                    className="
                                        mt-2 text-[11px]

                                        leading-relaxed

                                        text-emerald-700/80
                                        dark:text-emerald-300/70
                                    "
                                >
                                    Topshiriq belgilangan
                                    auditoriya uchun ochildi.
                                </p>

                            </div>

                        </div>

                        <Link
                            to={MENTOR_ASSIGNMENTS_ROUTE}

                            replace

                            className={BUTTON_CLASS}
                        >

                            <ArrowLeft size={15}/>

                            Mentor markaziga qaytish

                        </Link>

                    </section>
                )
            }


            {/* =============================================
                SAVED ASSIGNMENT IDENTITY
            ============================================= */}

            {
                savedAssignment?.slug &&
                !publishedAssignment && (
                    <div
                        className="
                            flex flex-wrap

                            items-center gap-x-2 gap-y-1

                            px-1

                            text-[11px]

                            text-slate-500
                            dark:text-slate-400
                        "
                    >

                        <CheckCircle2
                            size={14}

                            className="
                                shrink-0 text-emerald-500
                            "
                        />

                        <span>
                            Saqlangan topshiriq:
                        </span>

                        <code
                            className="
                                break-all

                                font-mono

                                text-cyan-700
                                dark:text-cyan-400
                            "
                        >
                            {savedAssignment.slug}
                        </code>

                    </div>
                )
            }


            {/* =============================================
                ASSIGNMENT FORM
            ============================================= */}

            <MentorAssignmentForm

                key={
                    `${userId}:${mode}:` +
                    `${initialAssignment?.slug ?? "new"}`
                }

                mode={mode}

                initialAssignment={
                    initialAssignment
                }

                assignmentService={
                    AssignmentService
                }

                currentUserId={
                    userId
                }

                topics={
                    Array.isArray(topics)
                        ? topics
                        : EMPTY_ARRAY
                }

                languages={
                    Array.isArray(languages)
                        ? languages
                        : EMPTY_ARRAY
                }

                topicsLoading={
                    topicsLoading
                }

                languagesLoading={
                    languagesLoading
                }

                topicsError={
                    topicsError
                }

                languagesError={
                    languagesError
                }

                onRetryTopics={
                    handleRetryTopics
                }

                onRetryLanguages={
                    handleRetryLanguages
                }

                studentCatalog={
                    studentCatalog
                }

                limits={
                    formLimits
                }

                onDraftSaved={
                    handleDraftSaved
                }

                onPublished={
                    handlePublished
                }

                onCancel={
                    handleCancel
                }
            />

        </main>
    );
}


// =========================================================
// CREATE PAGE — AUTHENTICATION GUARD
// =========================================================

function MentorAssignmentCreatePage() {

    const {

        user,

        isLoggedIn,

        isLoading,

    } = useSelector(
        (state) => state.auth
    );

    const userId =
        getMentorUserId(user);


    // =====================================================
    // AUTH LOADING
    // =====================================================

    if (isLoading) {

        return (
            <MentorAssignmentPageState

                type="loading"

                title="Mentor huquqlari tekshirilmoqda"

                description={
                    "Hisob ma’lumotlari yuklanmoqda."
                }
            />
        );
    }


    // =====================================================
    // AUTHENTICATION REQUIRED
    // =====================================================

    if (
        !isLoggedIn ||
        !userId
    ) {

        return (
            <MentorAssignmentPageState

                type="forbidden"

                title="Tizimga kirish talab qilinadi"

                description={
                    "Topshiriq yaratish uchun " +
                    "FSociety hisobingizga kiring."
                }

                backTo={
                    ASSIGNMENTS_ROUTE
                }
            />
        );
    }


    // =====================================================
    // MENTOR PERMISSION
    // =====================================================

    if (!hasMentorPermission(user)) {

        return (
            <MentorAssignmentPageState

                type="forbidden"

                title="Mentor huquqi talab qilinadi"

                description={
                    "Yangi topshiriq yaratish " +
                    "faqat faol mentorlar uchun mavjud."
                }

                backTo={
                    ASSIGNMENTS_ROUTE
                }
            />
        );
    }


    // =====================================================
    // AUTHORIZED CONTENT
    // =====================================================

    return (
        <MentorAssignmentFormScreen

            key={`create:${userId}`}

            userId={userId}

            mode="create"
        />
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default MentorAssignmentCreatePage;

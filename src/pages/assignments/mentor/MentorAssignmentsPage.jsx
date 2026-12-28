// src/pages/assignments/mentor/MentorAssignmentsPage.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    AlertTriangle,
    RefreshCw,
} from "lucide-react";


// ============================================================
// DASHBOARD HOOK
// ============================================================

import useMentorDashboard
    from "../../../hooks/assignments/mentor/useMentorDashboard";


// ============================================================
// DASHBOARD LAYOUT
// ============================================================

import MentorDashboardWorkspace
    from "../../../components/assignments/mentor/dashboard/MentorDashboardWorkspace";

import MentorDashboardHeader
    from "../../../components/assignments/mentor/dashboard/MentorDashboardHeader";

import {
    MENTOR_DASHBOARD_SECTION,
} from "../../../components/assignments/mentor/dashboard/MentorDashboardTabs";


// ============================================================
// DASHBOARD OVERVIEW COMPONENTS
// ============================================================

import MentorDashboardStats
    from "../../../components/assignments/mentor/dashboard/MentorDashboardStats";

import MentorDashboardActivity
    from "../../../components/assignments/mentor/dashboard/MentorDashboardActivity";

import MentorDashboardReviewQueue
    from "../../../components/assignments/mentor/dashboard/MentorDashboardReviewQueue";

import MentorQuickActions
    from "../../../components/assignments/mentor/dashboard/MentorQuickActions";


// ============================================================
// STUDENT PROGRESS COMPONENTS
// ============================================================

import MentorProgressFilters
    from "../../../components/assignments/mentor/dashboard/MentorProgressFilters";

import MentorProgressMatrix, {
    getMatrixStudentId,
} from "../../../components/assignments/mentor/dashboard/MentorProgressMatrix";

import MentorStudentInspector
    from "../../../components/assignments/mentor/dashboard/MentorStudentInspector";


// ============================================================
// LOADING COMPONENTS
// ============================================================

import MentorDashboardSkeleton
    from "../../../components/assignments/mentor/dashboard/MentorDashboardSkeleton";


// ============================================================
// ASSIGNMENT MANAGEMENT
// ============================================================

import MentorAssignmentsCatalog
    from "./MentorAssignmentsCatalog";


// ============================================================
// AUTHENTICATION AND PERMISSIONS
// ============================================================

import {
    getMentorUserId,
    hasMentorPermission,
    MentorAssignmentPageState,
} from "./MentorAssignmentCreatePage";


// ============================================================
// FSOCIETY — MENTOR PROGRESS WORKSPACE
// ============================================================
//
// Responsibilities:
//
// - Mentor authentication
// - Account isolation
// - Dashboard section navigation
// - Assignment management
// - Overview statistics
// - Submission review queue
// - Student progress matrix
// - Student selection
// - Conditional student inspector
// - Assignment and student pagination
// - Reference catalog management
// - Independent loading states
// - Independent error states
// - Responsive workspace layout
// - Dark / light mode
//
// Business operations remain inside existing
// services, hooks and catalog components.
//
// ============================================================


// ============================================================
// SECTION CONSTANTS
// ============================================================

const {
    OVERVIEW,
    ASSIGNMENTS,
    STUDENTS,
} = MENTOR_DASHBOARD_SECTION;


const DEFAULT_SECTION = STUDENTS;


const INTERNAL_SECTIONS = new Set([
    OVERVIEW,
    ASSIGNMENTS,
    STUDENTS,
]);


// ============================================================
// APPLICATION ROUTES
// ============================================================

const MENTOR_ROUTES = Object.freeze({

    DASHBOARD:
        "/assignments/mentor",

    CREATE_ASSIGNMENT:
        "/assignments/mentor/create",

    SUBMISSIONS:
        "/assignments/mentor/submissions",

    REVIEW_HISTORY:
        "/assignments/mentor/submissions?queue=accepted",

    DAILY_TASKS:
        "/assignments/mentor/daily-tasks",

    CODE_LAB:
        "/assignments",
});


// ============================================================
// SHARED CONSTANTS
// ============================================================

const EMPTY_ARRAY = Object.freeze([]);


// ============================================================
// SHARED STYLES
// ============================================================

const ERROR_PANEL_CLASS = `
    min-w-0

    rounded-xl
    border
    border-red-500/20

    bg-red-50/80

    dark:border-red-500/20
    dark:bg-red-500/[0.06]
`;


const WARNING_PANEL_CLASS = `
    min-w-0

    rounded-xl
    border
    border-amber-500/20

    bg-amber-50/80

    dark:border-amber-500/20
    dark:bg-amber-500/[0.06]
`;


const RETRY_BUTTON_CLASS = `
    inline-flex
    shrink-0

    items-center
    justify-center
    gap-1.5

    rounded-lg
    border

    px-3
    py-2

    text-xs
    font-semibold

    transition-colors

    disabled:cursor-not-allowed
    disabled:opacity-50

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500
`;


// ============================================================
// GENERAL HELPERS
// ============================================================

const isRecord = (value) => (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
);


// ============================================================
// ERROR MESSAGE NORMALIZATION
// ============================================================

const getDashboardErrorMessage = (
    error,
    fallback
) => {

    if (
        typeof error === "string" &&
        error.trim()
    ) {
        return error.trim();
    }

    if (!isRecord(error)) {
        return fallback;
    }

    if (
        typeof error.message === "string" &&
        error.message.trim()
    ) {
        return error.message.trim();
    }

    if (
        typeof error.detail === "string" &&
        error.detail.trim()
    ) {
        return error.detail.trim();
    }

    if (
        typeof error.data?.detail === "string" &&
        error.data.detail.trim()
    ) {
        return error.data.detail.trim();
    }

    return fallback;
};


// ============================================================
// MENTOR DISPLAY NAME
// ============================================================

const getMentorDisplayName = (user) => {

    if (!user) {
        return "Mentor";
    }

    const fullName = [
        user.first_name,
        user.last_name,
    ]
        .filter(
            (value) =>
                typeof value === "string" &&
                value.trim()
        )
        .map(
            (value) => value.trim()
        )
        .join(" ");


    if (fullName) {
        return fullName;
    }


    if (
        typeof user.full_name === "string" &&
        user.full_name.trim()
    ) {
        return user.full_name.trim();
    }


    if (
        typeof user.username === "string" &&
        user.username.trim()
    ) {
        return user.username.trim();
    }

    return "Mentor";
};


// ============================================================
// SELECTED STUDENT ID NORMALIZATION
// ============================================================

const normalizeSelectedStudentId = (value) => {

    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {
        return null;
    }

    const normalized = String(value).trim();

    if (!/^[1-9]\d*$/.test(normalized)) {
        return null;
    }

    return normalized;
};


// ============================================================
// FIND SELECTED STUDENT
// ============================================================

const findSelectedStudent = (
    students,
    selectedStudentId
) => {

    const normalizedId =
        normalizeSelectedStudentId(
            selectedStudentId
        );

    if (
        !normalizedId ||
        !Array.isArray(students)
    ) {
        return null;
    }

    return (
        students.find(
            (row) =>
                normalizeSelectedStudentId(
                    getMatrixStudentId(row)
                ) === normalizedId
        ) ??
        null
    );
};


// ============================================================
// DASHBOARD ERROR NOTICE
// ============================================================

const DashboardErrorNotice = memo(
    function DashboardErrorNotice({
        title = "Ma’lumotlarni yuklab bo‘lmadi",

        error,

        fallback =
            "Ma’lumotlarni yuklashda xatolik yuz berdi.",

        loading = false,

        onRetry,

        className = "",
    }) {

        const message =
            getDashboardErrorMessage(
                error,
                fallback
            );

        const canRetry =
            typeof onRetry === "function";


        return (
            <div
                role="alert"
                className={`
                    ${ERROR_PANEL_CLASS}

                    flex
                    flex-wrap
                    items-center
                    gap-3

                    p-3
                    sm:p-4

                    ${className}
                `}
            >

                {/* ERROR ICON */}

                <div
                    className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg

                        bg-red-500/10
                        text-red-600

                        dark:text-red-400
                    "
                >

                    <AlertCircle size={18} />

                </div>


                {/* ERROR CONTENT */}

                <div
                    className="
                        min-w-0
                        flex-1
                    "
                >

                    <h3
                        className="
                            text-sm
                            font-semibold

                            text-red-800
                            dark:text-red-300
                        "
                    >

                        {title}

                    </h3>

                    <p
                        className="
                            mt-1
                            break-words
                            text-xs
                            leading-relaxed

                            text-red-700
                            dark:text-red-400/80
                        "
                    >

                        {message}

                    </p>

                </div>


                {/* RETRY ACTION */}

                {canRetry && (

                    <button
                        type="button"

                        disabled={loading}

                        onClick={onRetry}

                        className={`
                            ${RETRY_BUTTON_CLASS}

                            border-red-500/20

                            text-red-700
                            hover:bg-red-500/10

                            dark:text-red-300
                        `}
                    >

                        <RefreshCw
                            size={14}
                            className={
                                loading
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        Qayta urinish

                    </button>

                )}

            </div>
        );
    }
);


// ============================================================
// REFERENCE CATALOG ERROR
// ============================================================
//
// Topic and language errors must not block the
// entire dashboard or existing student results.
//
// ============================================================

const DashboardReferenceError = memo(
    function DashboardReferenceError({
        topicsError,

        languagesError,

        loading = false,

        onRetry,
    }) {

        if (
            !topicsError &&
            !languagesError
        ) {
            return null;
        }

        const messages = [];

        if (topicsError) {

            messages.push(
                getDashboardErrorMessage(
                    topicsError,
                    "Mavzularni yuklab bo‘lmadi."
                )
            );
        }

        if (languagesError) {

            messages.push(
                getDashboardErrorMessage(
                    languagesError,
                    "Dasturlash tillarini yuklab bo‘lmadi."
                )
            );
        }


        return (
            <div
                role="status"

                className={`
                    ${WARNING_PANEL_CLASS}

                    flex
                    flex-wrap
                    items-center
                    gap-3

                    p-3
                `}
            >

                <AlertTriangle
                    size={18}

                    className="
                        shrink-0
                        text-amber-600
                        dark:text-amber-400
                    "
                />

                <div
                    className="
                        min-w-0
                        flex-1
                    "
                >

                    <p
                        className="
                            text-xs
                            font-semibold

                            text-amber-800
                            dark:text-amber-300
                        "
                    >

                        Ayrim filtrlar mavjud emas

                    </p>

                    <p
                        className="
                            mt-1
                            break-words
                            text-[11px]

                            text-amber-700
                            dark:text-amber-400/80
                        "
                    >

                        {messages.join(" ")}

                    </p>

                </div>

                {typeof onRetry === "function" && (

                    <button
                        type="button"

                        disabled={loading}

                        onClick={onRetry}

                        className={`
                            ${RETRY_BUTTON_CLASS}

                            border-amber-500/20

                            text-amber-700
                            hover:bg-amber-500/10

                            dark:text-amber-300
                        `}
                    >

                        <RefreshCw
                            size={13}
                            className={
                                loading
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        Yangilash

                    </button>

                )}

            </div>
        );
    }
);


// ============================================================
// DASHBOARD OVERVIEW SECTION
// ============================================================
//
// Overview contains:
//
// - Assignment statistics
// - Student statistics
// - Submission statistics
// - Quick actions
// - Activity chart
// - Review queue
//
// ============================================================

const DashboardOverviewSection = memo(
    function DashboardOverviewSection({
        dashboard,

        disabled = false,

        onCreateAssignment,

        onOpenAssignments,

        onOpenQueue,

        onOpenHistory,
    }) {

        // ====================================================
        // FIRST REQUEST LOADING
        // ====================================================

        if (
            dashboard.overviewInitialLoading &&
            !dashboard.overview
        ) {

            return (
                <MentorDashboardSkeleton
                    section="overview"

                    includeHeader={false}

                    includeTabs={false}

                    includeSidebar={false}

                    includeStats

                    days={dashboard.days}
                />
            );
        }


        // ====================================================
        // OVERVIEW ERROR WITHOUT EXISTING DATA
        // ====================================================

        if (
            dashboard.overviewError &&
            !dashboard.overview
        ) {

            return (
                <div className="space-y-3">

                    <DashboardErrorNotice
                        title="Statistikalarni yuklab bo‘lmadi"

                        error={dashboard.overviewError}

                        loading={dashboard.overviewLoading}

                        onRetry={dashboard.retryOverview}
                    />

                    <MentorQuickActions
                        pendingCount={
                            dashboard.pendingReviewCount
                        }

                        disabled={disabled}

                        showTemplates={false}

                        onCreateAssignment={
                            onCreateAssignment
                        }

                        onOpenAssignments={
                            onOpenAssignments
                        }

                        onOpenQueue={
                            onOpenQueue
                        }

                        onOpenHistory={
                            onOpenHistory
                        }
                    />

                </div>
            );
        }


        return (
            <section
                aria-label="Mentor umumiy statistikasi"

                className="
                    min-w-0
                    space-y-3
                "
            >

                {/* ========================================
                    GENERAL STATISTICS
                ======================================== */}

                <MentorDashboardStats
                    overview={dashboard.overview}

                    mode="full"

                    loading={
                        dashboard.overviewInitialLoading
                    }

                    refreshing={
                        dashboard.overviewRefreshing
                    }

                    error={
                        dashboard.overviewError
                    }

                    onRetry={
                        dashboard.retryOverview
                    }
                />


                {/* ========================================
                    QUICK ACTIONS
                ======================================== */}

                <MentorQuickActions
                    pendingCount={
                        dashboard.pendingReviewCount
                    }

                    disabled={disabled}

                    showTemplates={false}

                    onCreateAssignment={
                        onCreateAssignment
                    }

                    onOpenAssignments={
                        onOpenAssignments
                    }

                    onOpenQueue={
                        onOpenQueue
                    }

                    onOpenHistory={
                        onOpenHistory
                    }
                />


                {/* ========================================
                    ACTIVITY AND REVIEW QUEUE
                ======================================== */}

                <div
                    className="
                        grid
                        min-w-0

                        grid-cols-1
                        gap-3

                        xl:grid-cols-2
                    "
                >

                    <div className="min-w-0">

                        <MentorDashboardActivity
                            activity={
                                dashboard.activity
                            }

                            days={
                                dashboard.days
                            }

                            loading={
                                dashboard.overviewInitialLoading
                            }

                            refreshing={
                                dashboard.overviewRefreshing
                            }

                            error={
                                dashboard.overviewError
                            }

                            disabled={disabled}

                            onDaysChange={
                                dashboard.setActivityDays
                            }

                            onRetry={
                                dashboard.retryOverview
                            }
                        />

                    </div>


                    <div className="min-w-0">

                        <MentorDashboardReviewQueue
                            reviewQueue={
                                dashboard.reviewQueue
                            }

                            pendingCount={
                                dashboard.pendingReviewCount
                            }

                            loading={
                                dashboard.overviewInitialLoading
                            }

                            refreshing={
                                dashboard.overviewRefreshing
                            }

                            error={
                                dashboard.overviewError
                            }

                            disabled={disabled}

                            onRetry={
                                dashboard.retryOverview
                            }

                            onOpenQueue={
                                onOpenQueue
                            }
                        />

                    </div>

                </div>

            </section>
        );
    }
);


// ============================================================
// STUDENT PROGRESS SECTION
// ============================================================
//
// Responsibilities:
//
// - Compact statistics
// - Assignment and student filters
// - Progress matrix
// - Student selection
// - Independent pagination
//
// The inspector is rendered by MentorDashboardWorkspace.
//
// It is not rendered inside this section.
//
// ============================================================

const DashboardStudentsSection = memo(
    function DashboardStudentsSection({
        dashboard,

        selectedStudentId = null,

        disabled = false,

        onSelectStudent,

        onFiltersChange,

        onResetFilters,

        onAssignmentPageChange,

        onStudentPageChange,
    }) {

        return (
            <section
                aria-label="O‘quvchilar progressi"

                className="
                    min-w-0
                    space-y-3
                "
            >

                {/* ========================================
                    COMPACT STATISTICS
                ======================================== */}

                <MentorDashboardStats
                    overview={dashboard.overview}

                    mode="compact"

                    loading={
                        dashboard.overviewInitialLoading
                    }

                    refreshing={
                        dashboard.overviewRefreshing
                    }

                    error={
                        dashboard.overviewError
                    }

                    onRetry={
                        dashboard.retryOverview
                    }
                />


                {/* ========================================
                    REFERENCE CATALOG ERROR
                ======================================== */}

                <DashboardReferenceError
                    topicsError={
                        dashboard.topicsError
                    }

                    languagesError={
                        dashboard.languagesError
                    }

                    loading={
                        dashboard.catalogsLoading ||
                        dashboard.topicsLoading ||
                        dashboard.languagesLoading
                    }

                    onRetry={
                        dashboard.retryReferenceData
                    }
                />


                {/* ========================================
                    COMPACT FILTER TOOLBAR
                ======================================== */}

                <MentorProgressFilters
                    params={
                        dashboard.matrixParams
                    }

                    topics={
                        dashboard.topics
                    }

                    languages={
                        dashboard.languages
                    }

                    topicsLoading={
                        dashboard.topicsLoading
                    }

                    languagesLoading={
                        dashboard.languagesLoading
                    }

                    loading={
                        dashboard.matrixLoading
                    }

                    disabled={disabled}

                    onChange={
                        onFiltersChange
                    }
                />


                {/* ========================================
                    STUDENT PROGRESS MATRIX
                ======================================== */}

                <MentorProgressMatrix
                    matrix={
                        dashboard.matrix
                    }

                    loading={
                        dashboard.matrixInitialLoading
                    }

                    refreshing={
                        dashboard.matrixRefreshing
                    }

                    error={
                        dashboard.matrixError
                    }

                    selectedStudentId={
                        selectedStudentId
                    }

                    disabled={disabled}

                    onSelectStudent={
                        onSelectStudent
                    }

                    onRetry={
                        dashboard.retryMatrix
                    }

                    onResetFilters={
                        onResetFilters
                    }

                    onAssignmentPageChange={
                        onAssignmentPageChange
                    }

                    onStudentPageChange={
                        onStudentPageChange
                    }
                />

            </section>
        );
    }
);


// ============================================================
// AUTHORIZED DASHBOARD CONTENT
// ============================================================
//
// This component only mounts after authentication
// and mentor permission checks.
//
// Its key includes the authenticated user ID.
//
// Account changes unmount all previous local state.
//
// ============================================================

function MentorDashboardContent({
    user,

    userId,
}) {

    const navigate = useNavigate();


    // ========================================================
    // ACTIVE SECTION
    // ========================================================

    const [
        activeSection,
        setActiveSection,
    ] = useState(DEFAULT_SECTION);


    // ========================================================
    // SELECTED STUDENT
    // ========================================================

    const [
        selectedStudentId,
        setSelectedStudentId,
    ] = useState(null);


    // ========================================================
    // ASSIGNMENT CATALOG MOUNT STATE
    // ========================================================
    //
    // The catalog remains mounted after its first visit.
    //
    // This preserves:
    //
    // - Assignment search
    // - Active filters
    // - Pagination
    // - Existing catalog state
    //
    // ========================================================

    const [
        catalogVisited,
        setCatalogVisited,
    ] = useState(
        DEFAULT_SECTION === ASSIGNMENTS
    );


    // ========================================================
    // ASSIGNMENT CATALOG ACTION STATE
    // ========================================================
    //
    // Prevent navigation while a lifecycle operation
    // or confirmation is active.
    //
    // ========================================================

    const [
        catalogBusy,
        setCatalogBusy,
    ] = useState(false);


    // ========================================================
    // ASSIGNMENT CATALOG REFRESH VERSION
    // ========================================================

    const [
        catalogRefreshVersion,
        setCatalogRefreshVersion,
    ] = useState(0);


    // ========================================================
    // SECTION FLAGS
    // ========================================================

    const isOverview =
        activeSection === OVERVIEW;

    const isAssignments =
        activeSection === ASSIGNMENTS;

    const isStudents =
        activeSection === STUDENTS;


    // ========================================================
    // DASHBOARD DATA CONTROLLER
    // ========================================================

    const dashboard = useMentorDashboard({

        userId,

        enabled: true,

        matrixEnabled: isStudents,
    });


    // ========================================================
    // MENTOR DISPLAY NAME
    // ========================================================

    const mentorName = useMemo(

        () => getMentorDisplayName(user),

        [user]
    );


    // ========================================================
    // MATRIX STUDENTS
    // ========================================================

    const matrixStudents =
        Array.isArray(dashboard.matrixStudents)

            ? dashboard.matrixStudents

            : Array.isArray(dashboard.matrix?.students)

                ? dashboard.matrix.students

                : EMPTY_ARRAY;


    // ========================================================
    // MATRIX ASSIGNMENTS
    // ========================================================

    const matrixAssignments =
        Array.isArray(dashboard.matrixAssignments)

            ? dashboard.matrixAssignments

            : Array.isArray(dashboard.matrix?.assignments)

                ? dashboard.matrix.assignments

                : EMPTY_ARRAY;


    // ========================================================
    // SELECTED STUDENT ROW
    // ========================================================
    //
    // Store only the selected ID.
    //
    // Derive the student's latest information from
    // the current matrix response.
    //
    // Never keep an outdated student object in state.
    //
    // ========================================================

    const selectedStudentRow = useMemo(

        () => {

            if (
                !isStudents ||
                !selectedStudentId
            ) {
                return null;
            }

            return findSelectedStudent(
                matrixStudents,
                selectedStudentId
            );
        },

        [
            isStudents,
            matrixStudents,
            selectedStudentId,
        ]
    );


    // ========================================================
    // CLEAR INVALID STUDENT SELECTION
    // ========================================================
    //
    // Keep the selection during a request.
    //
    // Clear it only after a successful matrix response
    // no longer contains the selected student.
    //
    // ========================================================

    useEffect(() => {

        if (!selectedStudentId) {
            return;
        }

        if (!isStudents) {

            setSelectedStudentId(null);

            return;
        }

        if (
            dashboard.matrixLoading ||
            dashboard.matrixRefreshing ||
            dashboard.matrixError ||
            !dashboard.matrix
        ) {
            return;
        }

        if (!selectedStudentRow) {

            setSelectedStudentId(null);
        }

    }, [
        isStudents,
        selectedStudentId,
        selectedStudentRow,
        dashboard.matrix,
        dashboard.matrixLoading,
        dashboard.matrixRefreshing,
        dashboard.matrixError,
    ]);


    // ========================================================
    // CLOSE STUDENT INSPECTOR
    // ========================================================

    const handleCloseStudent = useCallback(

        () => {

            setSelectedStudentId(null);
        },

        []
    );


    // ========================================================
    // SELECT STUDENT
    // ========================================================
    //
    // Selecting the same student again closes the panel.
    //
    // Selecting another student updates the inspector
    // without creating another request.
    //
    // ========================================================

    const handleSelectStudent = useCallback(

        (studentId) => {

            if (
                !isStudents ||
                catalogBusy
            ) {
                return;
            }

            const nextStudentId =
                normalizeSelectedStudentId(
                    studentId
                );

            if (!nextStudentId) {
                return;
            }

            const studentExists =
                findSelectedStudent(
                    matrixStudents,
                    nextStudentId
                );

            if (!studentExists) {
                return;
            }

            setSelectedStudentId(
                (previousStudentId) => (

                    previousStudentId === nextStudentId

                        ? null

                        : nextStudentId
                )
            );
        },

        [
            isStudents,
            catalogBusy,
            matrixStudents,
        ]
    );


    // ========================================================
    // CHANGE DASHBOARD SECTION
    // ========================================================

    const handleSectionChange = useCallback(

        (nextSection) => {

            if (catalogBusy) {
                return;
            }

            if (
                !INTERNAL_SECTIONS.has(
                    nextSection
                )
            ) {
                return;
            }

            if (
                nextSection === activeSection
            ) {
                return;
            }


            // Close student inspector when leaving
            // the students section.

            if (
                nextSection !== STUDENTS
            ) {

                setSelectedStudentId(null);
            }


            // Mount assignment catalog on first visit.
            //
            // Refresh existing catalog after returning.

            if (
                nextSection === ASSIGNMENTS
            ) {

                if (!catalogVisited) {

                    setCatalogVisited(true);

                } else {

                    setCatalogRefreshVersion(
                        (version) => version + 1
                    );
                }
            }


            setActiveSection(nextSection);
        },

        [
            activeSection,
            catalogBusy,
            catalogVisited,
        ]
    );


    // ========================================================
    // OPEN ASSIGNMENT CREATION
    // ========================================================

    const handleCreateAssignment = useCallback(

        () => {

            if (catalogBusy) {
                return;
            }

            navigate(
                MENTOR_ROUTES.CREATE_ASSIGNMENT
            );
        },

        [
            catalogBusy,
            navigate,
        ]
    );


    // ========================================================
    // OPEN ASSIGNMENT MANAGEMENT
    // ========================================================

    const handleOpenAssignments = useCallback(

        () => {

            handleSectionChange(
                ASSIGNMENTS
            );
        },

        [
            handleSectionChange,
        ]
    );


    // ========================================================
    // OPEN REVIEW QUEUE
    // ========================================================

    const handleOpenQueue = useCallback(

        () => {

            if (catalogBusy) {
                return;
            }

            navigate(
                MENTOR_ROUTES.SUBMISSIONS
            );
        },

        [
            catalogBusy,
            navigate,
        ]
    );


    // ========================================================
    // OPEN REVIEW HISTORY
    // ========================================================

    const handleOpenHistory = useCallback(

        () => {

            if (catalogBusy) {
                return;
            }

            navigate(
                MENTOR_ROUTES.REVIEW_HISTORY
            );
        },

        [
            catalogBusy,
            navigate,
        ]
    );


    // ========================================================
    // REFRESH ENTIRE DASHBOARD
    // ========================================================

    const handleRefresh = useCallback(

        () => {

            if (
                catalogBusy ||
                dashboard.refreshing
            ) {
                return;
            }

            dashboard.refreshDashboard();


            // If the visible section is the assignment
            // catalog, refresh its independent request.

            if (isAssignments) {

                setCatalogRefreshVersion(
                    (version) => version + 1
                );
            }
        },

        [
            catalogBusy,
            dashboard.refreshing,
            dashboard.refreshDashboard,
            isAssignments,
        ]
    );


    // ========================================================
    // ASSIGNMENT MUTATION COMPLETED
    // ========================================================
    //
    // Called by the existing assignment catalog after
    // lifecycle operations finish.
    //
    // The catalog manages its own local result refresh.
    // The dashboard separately refreshes its statistics.
    //
    // ========================================================

    const handleAssignmentMutationSettled = useCallback(

        () => {

            dashboard.refreshDashboard();
        },

        [
            dashboard.refreshDashboard,
        ]
    );


    // ========================================================
    // APPLY MATRIX FILTERS
    // ========================================================
    //
    // Filters can change the student population.
    //
    // Close the previous inspector before applying
    // the new query.
    //
    // ========================================================

    const handleMatrixFiltersChange = useCallback(

        (nextParams) => {

            if (
                catalogBusy ||
                !isRecord(nextParams)
            ) {
                return;
            }

            handleCloseStudent();

            dashboard.setMatrixParams(
                nextParams
            );
        },

        [
            catalogBusy,
            handleCloseStudent,
            dashboard.setMatrixParams,
        ]
    );


    // ========================================================
    // RESET MATRIX FILTERS
    // ========================================================

    const handleResetMatrixFilters = useCallback(

        () => {

            if (catalogBusy) {
                return;
            }

            handleCloseStudent();

            dashboard.resetMatrixFilters();
        },

        [
            catalogBusy,
            handleCloseStudent,
            dashboard.resetMatrixFilters,
        ]
    );


    // ========================================================
    // ASSIGNMENT PAGINATION
    // ========================================================
    //
    // Keep the selected student ID when changing
    // assignment columns.
    //
    // The inspector will display results belonging
    // to the new assignment page.
    //
    // ========================================================

    const handleAssignmentPageChange = useCallback(

        (page) => {

            if (
                catalogBusy ||
                dashboard.matrixLoading
            ) {
                return;
            }

            dashboard.setAssignmentPage(
                page
            );
        },

        [
            catalogBusy,
            dashboard.matrixLoading,
            dashboard.setAssignmentPage,
        ]
    );


    // ========================================================
    // STUDENT PAGINATION
    // ========================================================
    //
    // The current student may not exist on the
    // next student page.
    //
    // Close the inspector before switching rows.
    //
    // ========================================================

    const handleStudentPageChange = useCallback(

        (page) => {

            if (
                catalogBusy ||
                dashboard.matrixLoading
            ) {
                return;
            }

            handleCloseStudent();

            dashboard.setStudentPage(
                page
            );
        },

        [
            catalogBusy,
            dashboard.matrixLoading,
            dashboard.setStudentPage,
            handleCloseStudent,
        ]
    );


    // ========================================================
    // STUDENT INSPECTOR ELEMENT
    // ========================================================
    //
    // IMPORTANT:
    //
    // No selected student = inspector is null.
    //
    // MentorDashboardWorkspace will not create
    // an empty right-side column.
    //
    // ========================================================

    const inspector = (
        isStudents &&
        selectedStudentRow
    ) ? (

        <MentorStudentInspector
            row={
                selectedStudentRow
            }

            assignments={
                matrixAssignments
            }

            assignmentPagination={
                dashboard.assignmentPagination ??
                dashboard.matrix?.assignment_pagination ??
                null
            }

            loading={
                dashboard.matrixInitialLoading
            }

            refreshing={
                dashboard.matrixRefreshing
            }

            disabled={
                catalogBusy ||
                dashboard.matrixLoading
            }

            onClose={
                handleCloseStudent
            }
        />

    ) : null;


    // ========================================================
    // COMPACT DASHBOARD HEADER
    // ========================================================

    const header = (

        <MentorDashboardHeader
            activeSection={
                activeSection
            }

            mentorName={
                mentorName
            }

            showMentorName={false}

            refreshing={
                dashboard.refreshing
            }

            disabled={
                catalogBusy
            }

            onRefresh={
                handleRefresh
            }

            onCreateAssignment={
                handleCreateAssignment
            }
        />

    );


    // ========================================================
    // RENDER PROGRESS WORKSPACE
    // ========================================================

    return (
        <MentorDashboardWorkspace
            activeSection={
                activeSection
            }

            onSectionChange={
                handleSectionChange
            }

            pendingReviewCount={
                dashboard.pendingReviewCount
            }

            user={user}

            disabled={
                catalogBusy
            }

            defaultCollapsed={false}

            stickyTop={84}

            header={header}

            inspector={inspector}

            onCloseInspector={
                handleCloseStudent
            }
        >

            {/* ============================================
                MAIN CONTENT CONTAINER
            ============================================ */}

            <div
                className="
                    relative
                    min-w-0
                    space-y-3
                "
            >

                {/* ========================================
                    OVERVIEW SECTION
                ======================================== */}

                {isOverview && (

                    <DashboardOverviewSection
                        dashboard={
                            dashboard
                        }

                        disabled={
                            catalogBusy
                        }

                        onCreateAssignment={
                            handleCreateAssignment
                        }

                        onOpenAssignments={
                            handleOpenAssignments
                        }

                        onOpenQueue={
                            handleOpenQueue
                        }

                        onOpenHistory={
                            handleOpenHistory
                        }
                    />

                )}


                {/* ========================================
                    ASSIGNMENT MANAGEMENT SECTION
                ======================================== */}

                {catalogVisited && (

                    <div
                        hidden={!isAssignments}

                        className={
                            isAssignments

                                ? "min-w-0"

                                : "hidden"
                        }
                    >

                        <MentorAssignmentsCatalog
                            embedded

                            externalRefreshVersion={
                                catalogRefreshVersion
                            }

                            onBusyChange={
                                setCatalogBusy
                            }

                            onMutationSettled={
                                handleAssignmentMutationSettled
                            }
                        />

                    </div>

                )}


                {/* ========================================
                    STUDENT PROGRESS SECTION
                ======================================== */}

                {isStudents && (

                    <DashboardStudentsSection
                        dashboard={
                            dashboard
                        }

                        selectedStudentId={
                            selectedStudentId
                        }

                        disabled={
                            catalogBusy
                        }

                        onSelectStudent={
                            handleSelectStudent
                        }

                        onFiltersChange={
                            handleMatrixFiltersChange
                        }

                        onResetFilters={
                            handleResetMatrixFilters
                        }

                        onAssignmentPageChange={
                            handleAssignmentPageChange
                        }

                        onStudentPageChange={
                            handleStudentPageChange
                        }
                    />

                )}

            </div>

        </MentorDashboardWorkspace>
    );
}


// ============================================================
// PROTECTED MENTOR DASHBOARD PAGE
// ============================================================
//
// Authentication and authorization wrapper.
//
// The dashboard hook is never mounted for:
//
// - Anonymous users
// - Users whose authentication is loading
// - Users without mentor permissions
//
// Backend permissions remain the authoritative
// security boundary.
//
// ============================================================

function MentorAssignmentsPage() {

    const {
        user,

        isLoggedIn,

        isLoading,
    } = useSelector(
        (state) => state.auth
    );


    // ========================================================
    // AUTHENTICATED USER ID
    // ========================================================

    const userId =
        getMentorUserId(user);


    // ========================================================
    // AUTHENTICATION LOADING
    // ========================================================

    if (isLoading) {

        return (
            <MentorAssignmentPageState
                type="loading"

                title="Mentor huquqlari tekshirilmoqda"

                description="Hisob ma’lumotlari yuklanmoqda."
            />
        );
    }


    // ========================================================
    // AUTHENTICATION REQUIRED
    // ========================================================

    if (
        !isLoggedIn ||
        !userId
    ) {

        return (
            <MentorAssignmentPageState
                type="forbidden"

                title="Tizimga kirish talab qilinadi"

                description={
                    "Mentor boshqaruv markazidan " +
                    "foydalanish uchun tizimga kiring."
                }
            />
        );
    }


    // ========================================================
    // MENTOR PERMISSION
    // ========================================================

    if (!hasMentorPermission(user)) {

        return (
            <MentorAssignmentPageState
                type="forbidden"

                title="Mentor huquqi talab qilinadi"

                description={
                    "Ushbu boshqaruv markazi faqat " +
                    "mentorlar uchun mavjud."
                }
            />
        );
    }


    // ========================================================
    // AUTHORIZED DASHBOARD
    // ========================================================
    //
    // Changing the authenticated user remounts
    // dashboard content and clears previous local state.
    //
    // ========================================================

    return (
        <MentorDashboardContent
            key={
                `mentor-dashboard:${userId}`
            }

            user={user}

            userId={userId}
        />
    );
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default MentorAssignmentsPage;
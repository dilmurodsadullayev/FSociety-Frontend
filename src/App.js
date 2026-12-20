
// src/App.js

import React, {
    lazy,
    Suspense,
    useContext,
    useEffect,
    useRef,
} from "react";

import {
    BrowserRouter as Router,
    Routes,
    Route,
    Outlet,
    Navigate,
    useLocation,
} from "react-router-dom";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    buildAuthPageUrl,
    getAuthReturnPath,
} from "./utils/authReturnPath";


// =========================================================
// APPLICATION COMPONENTS
// =========================================================

import {
    Main,
    Navbar,
    Footer,
    Login,
    Register,
    Problems,
    Feedback,
    FCoin,
    Users,
    Profile,
    NotFound,
    ProblemDetail,
    ProblemCreate,
    ProblemSolutionUpdate,
    NotificationsPage,
    MyProblems,
    ProjectDetail,
    PostDetail,
    Projects,
    SocialCallback,
} from "./components";


// =========================================================
// PROFILE FRAMES
// =========================================================

import FrameShop
    from "./components/frame-shop/FrameShop";

import MyFrames
    from "./components/frame-shop/MyFrames";

import FrameVaultNavigation
    from "./components/frame-shop/FrameVaultNavigation";


// =========================================================
// UNIVERSAL EVENTS
// =========================================================

import EventsController
    from "./components/events/EventsController";

import EventsPage
    from "./components/events/EventsPage";


// =========================================================
// DAILY LOGIN FCOIN
// =========================================================

import DailyLoginCoinController
    from "./components/coins/DailyLoginCoinController";


// =========================================================
// SESSION SECURITY
// =========================================================
//
// Silent server-side session lifecycle integration.
//
// No alert.
// No modal.
// No countdown.
// No login history UI.
//
// =========================================================

import SessionActivityController
    from "./components/sessions/SessionActivityController";


// =========================================================
// ASSIGNMENTS — STUDENT CODE LAB
// =========================================================

import AssignmentsPage
    from "./pages/assignments/AssignmentsPage";

import AssignmentDetailPage
    from "./pages/assignments/AssignmentDetailPage";

import AssignmentWorkspacePage
    from "./pages/assignments/AssignmentWorkspacePage";


// =========================================================
// AUTH SERVICE
// =========================================================

import AuthService from "./services/auth";


// =========================================================
// REDUX AUTHENTICATION
// =========================================================

import {
    logoutUser,
    signUserStart,
    signUserSuccess,
} from "./features/auth/Auth";


// =========================================================
// NOTIFICATION WEBSOCKET
// =========================================================

import {
    connectWebSocket,
    disconnectWebSocket,
} from "./middleware/notificationMiddleware";


// =========================================================
// GLOBAL UI
// =========================================================

import AppLoader from "./components/AppLoader";

import AuthToast from "./components/ui/AuthToast";


// =========================================================
// THEME CONTEXT
// =========================================================

import {
    ThemeContext,
    ThemeProvider,
} from "./context/ThemeContext";


// =========================================================
// NEW YEAR / WINTER EXPERIENCE
// =========================================================

import {
    NewYearProvider,
    useNewYear,
} from "./features/newYear/context/NewYearContext";

import Snowfall
    from "./features/newYear/components/Snowfall";

import WinterBackground
    from "./components/ui/winter/WinterBackground";


// =========================================================
// LAZY — COMMUNITY TREE
// =========================================================

const CommunityTreePage = lazy(
    () => import(
        "./features/communityTree/pages/CommunityTreePage"
    )
);


// =========================================================
// LAZY — MENTOR CONTROL CENTER
// =========================================================

const MentorDailyTasksPage = lazy(
    () => import("./pages/dailyTasks/mentor/MentorDailyTasksPage")
);

const MentorAssignmentsPage = lazy(
    () => import(
        "./pages/assignments/mentor/MentorAssignmentsPage"
    )
);

const MentorAssignmentCreatePage = lazy(
    () => import(
        "./pages/assignments/mentor/MentorAssignmentCreatePage"
    )
);

const MentorAssignmentEditPage = lazy(
    () => import(
        "./pages/assignments/mentor/MentorAssignmentEditPage"
    )
);


// =========================================================
// LAZY — MENTOR SUBMISSION QUEUE
// =========================================================

const MentorSubmissionsPage = lazy(
    () => import(
        "./pages/assignments/mentor/MentorSubmissionsPage"
    )
);


// =========================================================
// LAZY — MENTOR CODE REVIEW WORKSPACE
// =========================================================

const MentorSubmissionReviewPage = lazy(
    () => import(
        "./pages/assignments/mentor/MentorSubmissionReviewPage"
    )
);


// =========================================================
// AUTHENTICATED USER NORMALIZER
// =========================================================

const getAuthenticatedUser = (response) => {

    const user = response?.user ?? response;

    if (
        !user ||
        typeof user !== "object" ||
        Array.isArray(user)
    ) {
        return null;
    }

    if (
        user.id === null ||
        user.id === undefined ||
        user.id === ""
    ) {
        return null;
    }

    return user;
};


// =========================================================
// PRIVATE ROUTE
// =========================================================

const PrivateRoute = ({ children }) => {

    const location = useLocation();

    const {
        isLoggedIn,
        isLoading,
    } = useSelector(
        (state) => state.auth
    );

    if (isLoading) {
        return <AppLoader />;
    }

    if (!isLoggedIn) {

        return (
            <Navigate
                to={buildAuthPageUrl(
                    "/login",
                    location.pathname
                )}
                replace
            />
        );
    }

    return children;
};


// =========================================================
// MENTOR ROUTE
// =========================================================
//
// Frontend access guard.
//
// Django remains responsible for actual authorization,
// assignment ownership and resource-level permissions.
//
// =========================================================

const MentorRoute = ({ children }) => {

    const location = useLocation();

    const {
        user,
        isLoggedIn,
        isLoading,
    } = useSelector(
        (state) => state.auth
    );

    if (isLoading) {
        return <AppLoader />;
    }

    if (!isLoggedIn) {

        return (
            <Navigate
                to={buildAuthPageUrl(
                    "/login",
                    location.pathname
                )}
                replace
            />
        );
    }

    const userId =
        user?.id ??
        user?.pk ??
        null;

    const hasMentorAccess =
        userId !== null &&
        userId !== "" &&
        user?.is_superuser === true &&
        user?.is_active !== false;

    if (!hasMentorAccess) {

        return (
            <Navigate
                to="/assignments"
                replace
            />
        );
    }

    return (
        <Suspense fallback={<AppLoader />}>
            {children}
        </Suspense>
    );
};


// =========================================================
// PUBLIC AUTHENTICATION PAGE
// =========================================================

const PublicAuthPage = ({ children }) => {

    const location = useLocation();

    const {
        isLoggedIn,
        isLoading,
    } = useSelector(
        (state) => state.auth
    );

    if (isLoading) {
        return <AppLoader />;
    }

    if (isLoggedIn) {

        return (
            <Navigate
                to={
                    getAuthReturnPath(
                        location.search
                    ) || "/"
                }
                replace
            />
        );
    }

    return (
        <div
            className="
                relative z-10
                flex min-h-screen min-h-[100dvh]
                w-full min-w-0 flex-col

                bg-transparent text-slate-900

                transition-colors duration-200

                dark:bg-transparent
                dark:text-slate-100

                motion-reduce:transition-none
            "
        >
            {children}
        </div>
    );
};


// =========================================================
// APPLICATION LAYOUT
// =========================================================

const AppLayout = ({
    requireAuth = true,
    showFrameNavigation = false,
}) => {

    const {
        isDark,
        toggleTheme,
    } = useContext(ThemeContext);

    const isDarkMode = isDark;

    const layout = (

        <div
            className="
                relative z-10
                flex min-h-screen min-h-[100dvh]
                w-full min-w-0 flex-col

                bg-transparent text-gray-800

                transition-colors duration-300

                dark:bg-transparent
                dark:text-gray-200

                motion-reduce:transition-none
            "
        >

            {/* NAVBAR */}

            <Navbar
                isDarkMode={isDarkMode}
                toggleTheme={toggleTheme}
            />


            {/* FRAME VAULT NAVIGATION */}

            {showFrameNavigation && (
                <FrameVaultNavigation />
            )}


            {/* MAIN CONTENT */}

            <div
                className="
                    min-w-0 flex-grow

                    bg-transparent text-gray-800

                    transition-colors duration-300

                    dark:bg-transparent
                    dark:text-gray-200

                    motion-reduce:transition-none
                "
            >
                <Outlet />
            </div>


            {/* FOOTER */}

            <Footer />

        </div>
    );

    if (requireAuth) {

        return (
            <PrivateRoute>
                {layout}
            </PrivateRoute>
        );
    }

    return layout;
};


// =========================================================
// APPLICATION CONTENT
// =========================================================

function AppContent() {

    const dispatch = useDispatch();

    const isLoggedIn = useSelector(
        (state) =>
            Boolean(state.auth?.isLoggedIn)
    );


    // =====================================================
    // AUTH REQUEST GENERATION
    // =====================================================

    const authGenerationRef = useRef(0);


    // =====================================================
    // FORCED LOGOUT LISTENER
    // =====================================================
    //
    // Invalidates pending authentication requests.
    //
    // The existing auth:logout event is used by:
    //
    // - Axios refresh failure handling.
    // - Cross-tab authentication changes.
    // - Silent Session Activity Controller.
    //
    // Redux authentication and session lifecycle
    // are cleared together by logoutUser().
    //
    // PrivateRoute handles login navigation.
    //
    // No additional session alert or modal.
    //
    // =====================================================

    useEffect(() => {

        const handleForceLogout = () => {

            ++authGenerationRef.current;

            dispatch(logoutUser());

            dispatch(disconnectWebSocket());
        };

        window.addEventListener(
            "auth:logout",
            handleForceLogout
        );

        return () => {

            window.removeEventListener(
                "auth:logout",
                handleForceLogout
            );
        };

    }, [dispatch]);


    // =====================================================
    // INITIAL AUTHENTICATION CHECK
    // =====================================================
    //
    // Restore authentication using HttpOnly cookies.
    //
    // Axios handles access token refresh when needed.
    //
    // Redux session lifecycle binds the authenticated
    // owner after signUserSuccess().
    //
    // SessionActivityController subsequently reads
    // authoritative server-side session metadata.
    //
    // =====================================================

    useEffect(() => {

        let isMounted = true;

        const currentGeneration =
            ++authGenerationRef.current;

        const isCurrentRequest = () =>
            isMounted &&
            currentGeneration ===
                authGenerationRef.current;


        const checkUserStatus = async () => {

            dispatch(signUserStart());

            try {

                const response =
                    await AuthService.getUser();

                if (!isCurrentRequest()) {
                    return;
                }

                const authenticatedUser =
                    getAuthenticatedUser(
                        response
                    );

                if (authenticatedUser) {

                    dispatch(
                        signUserSuccess(
                            authenticatedUser
                        )
                    );

                    return;
                }

                dispatch(logoutUser());

            } catch {

                if (!isCurrentRequest()) {
                    return;
                }

                dispatch(logoutUser());
            }
        };

        void checkUserStatus();

        return () => {

            isMounted = false;

            ++authGenerationRef.current;
        };

    }, [dispatch]);


    // =====================================================
    // WEBSOCKET NOTIFICATIONS
    // =====================================================

    useEffect(() => {

        if (isLoggedIn) {

            dispatch(connectWebSocket());

        } else {

            dispatch(disconnectWebSocket());
        }

        return () => {

            dispatch(disconnectWebSocket());
        };

    }, [
        dispatch,
        isLoggedIn,
    ]);


    // =====================================================
    // APPLICATION ROUTES
    // =====================================================

    return (
        <Routes>

            {/* =============================================
                PUBLIC AUTHENTICATION
            ============================================= */}

            <Route
                path="/login"
                element={
                    <PublicAuthPage>
                        <Login />
                    </PublicAuthPage>
                }
            />

            <Route
                path="/register"
                element={
                    <PublicAuthPage>
                        <Register />
                    </PublicAuthPage>
                }
            />


            {/* =============================================
                OAUTH CALLBACK
            ============================================= */}

            <Route
                path="/callback/:provider"
                element={
                    <div
                        className="
                            relative z-10
                            flex min-h-screen min-h-[100dvh]
                            w-full min-w-0
                            items-center justify-center

                            bg-transparent text-slate-900

                            transition-colors duration-200

                            dark:text-gray-100
                        "
                    >
                        <SocialCallback />
                    </div>
                }
            />


            {/* =============================================
                PROFILE FRAMES — FRAME VAULT
            ============================================= */}

            <Route
                path="/frames"
                element={
                    <AppLayout
                        requireAuth={false}
                        showFrameNavigation
                    />
                }
            >
                <Route
                    path="shop"
                    element={<FrameShop />}
                />

                <Route
                    path="my"
                    element={
                        <PrivateRoute>
                            <MyFrames />
                        </PrivateRoute>
                    }
                />
            </Route>


            {/* =============================================
                UNIVERSAL EVENTS — PUBLIC
            ============================================= */}

            <Route
                path="/events"
                element={
                    <AppLayout requireAuth={false} />
                }
            >
                <Route
                    index
                    element={<EventsPage />}
                />
            </Route>


            {/* =============================================
                COMMUNITY TREE — PUBLIC
            ============================================= */}

            <Route
                path="/community-tree"
                element={
                    <AppLayout requireAuth={false} />
                }
            >
                <Route
                    index
                    element={
                        <Suspense fallback={<AppLoader />}>
                            <CommunityTreePage />
                        </Suspense>
                    }
                />
            </Route>


            {/* =============================================
                PROTECTED APPLICATION
            ============================================= */}

            <Route
                path="/"
                element={<AppLayout />}
            >

                {/* HOME */}

                <Route
                    index
                    element={<Main />}
                />


                {/* =========================================
                    ASSIGNMENTS — CODE LAB
                ========================================= */}

                <Route
                    path="assignments"
                    element={<AssignmentsPage />}
                />


                {/* =========================================
                    MENTOR CONTROL CENTER
                ========================================= */}

                <Route
                    path="assignments/mentor"
                    element={
                        <MentorRoute>
                            <MentorAssignmentsPage />
                        </MentorRoute>
                    }
                />


                <Route
                    path="assignments/mentor/daily-tasks"
                    element={
                        <MentorRoute>
                            <MentorDailyTasksPage />
                        </MentorRoute>
                    }
                />

                {/* CREATE ASSIGNMENT */}

                <Route
                    path="assignments/mentor/create"
                    element={
                        <MentorRoute>
                            <MentorAssignmentCreatePage />
                        </MentorRoute>
                    }
                />


                {/* EDIT ASSIGNMENT */}

                <Route
                    path="assignments/mentor/:slug/edit"
                    element={
                        <MentorRoute>
                            <MentorAssignmentEditPage />
                        </MentorRoute>
                    }
                />


                {/* =========================================
                    MENTOR SUBMISSION QUEUE
                ========================================= */}

                <Route
                    path="assignments/mentor/submissions"
                    element={
                        <MentorRoute>
                            <MentorSubmissionsPage />
                        </MentorRoute>
                    }
                />


                {/* =========================================
                    MENTOR CODE REVIEW WORKSPACE
                ========================================= */}

                <Route
                    path="assignments/mentor/submissions/:submissionId"
                    element={
                        <MentorRoute>
                            <MentorSubmissionReviewPage />
                        </MentorRoute>
                    }
                />


                {/* =========================================
                    ASSIGNMENT DETAIL
                ========================================= */}

                <Route
                    path="assignments/:slug"
                    element={<AssignmentDetailPage />}
                />


                {/* STUDENT WORKSPACE */}

                <Route
                    path="assignments/:slug/workspace"
                    element={<AssignmentWorkspacePage />}
                />


                {/* =========================================
                    PROBLEMS
                ========================================= */}

                <Route
                    path="problems"
                    element={<Problems />}
                />

                <Route
                    path="my-problems"
                    element={<MyProblems />}
                />

                <Route
                    path="problem-create"
                    element={<ProblemCreate />}
                />

                <Route
                    path="problem/:id/edit"
                    element={<ProblemCreate />}
                />

                <Route
                    path="problem/:id/solution/:solutionId/edit"
                    element={<ProblemSolutionUpdate />}
                />

                <Route
                    path="problem/:id/detail"
                    element={<ProblemDetail />}
                />


                {/* =========================================
                    FEEDBACK
                ========================================= */}

                <Route
                    path="feedback"
                    element={<Feedback />}
                />


                {/* =========================================
                    FCOIN ECONOMY CENTER
                ========================================= */}

                <Route
                    path="fcoin"
                    element={<FCoin />}
                />


                {/* =========================================
                    LEGACY FCOIN HISTORY REDIRECT
                ========================================= */}

                <Route
                    path="fcoin-history"
                    element={
                        <Navigate
                            to="/fcoin"
                            replace
                        />
                    }
                />


                {/* =========================================
                    USERS & PROFILE
                ========================================= */}

                <Route
                    path="users"
                    element={<Users />}
                />

                <Route
                    path=":username/profile"
                    element={<Profile />}
                />


                {/* =========================================
                    PROJECTS
                ========================================= */}

                <Route
                    path="projects"
                    element={<Projects />}
                />

                <Route
                    path="project/:projectId/detail"
                    element={<ProjectDetail />}
                />


                {/* =========================================
                    NOTIFICATIONS
                ========================================= */}

                <Route
                    path="notifications"
                    element={<NotificationsPage />}
                />


                {/* =========================================
                    POSTS
                ========================================= */}

                <Route
                    path=":username/post/:slug/"
                    element={<PostDetail />}
                />

            </Route>


            {/* =============================================
                NOT FOUND
            ============================================= */}

            <Route
                path="*"
                element={
                    <div
                        className="
                            relative z-10
                            flex min-h-screen min-h-[100dvh]
                            w-full min-w-0
                            items-center justify-center

                            bg-transparent text-slate-900

                            transition-colors duration-200

                            dark:text-gray-100
                        "
                    >
                        <NotFound />
                    </div>
                }
            />

        </Routes>
    );
}


// =========================================================
// APP INNER
// =========================================================

const AppInner = () => {

    const { settings } = useNewYear();

    const isWinterBackgroundEnabled =
        settings?.winterBackgroundEnabled ?? true;

    return (
        <Router>

            <div
                className="
                    relative isolate
                    min-h-screen min-h-[100dvh]
                    w-full min-w-0
                    overflow-x-clip
                "
            >

                {/* =========================================
                    GLOBAL WINTER BACKGROUND
                ========================================= */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none
                        fixed inset-0 z-0
                        overflow-hidden
                    "
                >
                    <WinterBackground
                        enabled={
                            isWinterBackgroundEnabled
                        }
                        showMonogram
                        showCubes
                    />
                </div>


                {/* =========================================
                    APPLICATION CONTENT
                ========================================= */}

                <div
                    className="
                        relative z-10
                        min-h-screen min-h-[100dvh]
                    "
                >

                    {/* =====================================
                        GLOBAL AUTHENTICATION TOAST
                    ===================================== */}

                    <AuthToast />


                    {/* =====================================
                        UNIVERSAL EVENT CONTROLLER
                    ===================================== */}

                    <EventsController />


                    {/* =====================================
                        DAILY LOGIN FCOIN CONTROLLER
                    ===================================== */}

                    <DailyLoginCoinController />


                    {/* =====================================
                        ROUTED APPLICATION
                    ===================================== */}

                    <AppContent />


                    {/* =====================================
                        SILENT SESSION SECURITY
                    =====================================

                        Mounted once at application level.

                        Waits for authenticated Redux state.

                        Fetches server session metadata.

                        Registers explicit user activity
                        according to backend policy.

                        Background requests, refresh,
                        notification polling and daily
                        F Coin requests do not extend
                        session activity.

                        Verifies expiration with backend.

                        Uses existing auth:logout event
                        when the session is invalid.

                        Renders no visible UI.

                        No alert.
                        No modal.
                        No countdown.
                        No login history.

                    ===================================== */}

                    <SessionActivityController />


                    {/* =====================================
                        GLOBAL WINTER SNOWFALL
                    ===================================== */}

                    <Snowfall />

                </div>

            </div>

        </Router>
    );
};


// =========================================================
// ROOT APPLICATION
// =========================================================

function App() {

    const existingThemeContext =
        useContext(ThemeContext);

    if (existingThemeContext) {

        return (
            <NewYearProvider>
                <AppInner />
            </NewYearProvider>
        );
    }

    return (
        <ThemeProvider>
            <NewYearProvider>
                <AppInner />
            </NewYearProvider>
        </ThemeProvider>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default App;

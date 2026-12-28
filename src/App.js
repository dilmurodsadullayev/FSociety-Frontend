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


// =========================================================
// AUTH RETURN PATH
// =========================================================

import {
    buildAuthPageUrl,
    getAuthReturnPath,
} from "./utils/authReturnPath";


// =========================================================
// MAIN COMPONENTS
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
// FRAME SHOP
// =========================================================

import FrameShop
    from "./components/frame-shop/FrameShop";

import MyFrames
    from "./components/frame-shop/MyFrames";

import FrameVaultNavigation
    from "./components/frame-shop/FrameVaultNavigation";


// =========================================================
// EVENTS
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
// SESSION ACTIVITY
// =========================================================

import SessionActivityController
    from "./components/sessions/SessionActivityController";


// =========================================================
// ASSIGNMENTS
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

import AuthService
    from "./services/auth";


// =========================================================
// REDUX AUTH
// =========================================================

import {
    logoutUser,
    signUserStart,
    signUserSuccess,
} from "./features/auth/Auth";


// =========================================================
// WEBSOCKET
// =========================================================

import {
    connectWebSocket,
    disconnectWebSocket,
} from "./middleware/notificationMiddleware";


// =========================================================
// GLOBAL UI
// =========================================================

import AppLoader
    from "./components/AppLoader";

import AuthToast
    from "./components/ui/AuthToast";


// =========================================================
// THEME
// =========================================================

import {
    ThemeContext,
    ThemeProvider,
} from "./context/ThemeContext";


// =========================================================
// WINTER AND NEW YEAR
// =========================================================

import {
    NewYearProvider,
    useNewYear,
} from "./features/newYear/context/NewYearContext";

import {
    WinterAudioProvider,
} from "./features/newYear/context/WinterAudioContext";

import Snowfall
    from "./features/newYear/components/Snowfall";

import WinterBackground
    from "./components/ui/winter/WinterBackground";


// =========================================================
// COMMUNITY TREE
// =========================================================

const CommunityTreePage = lazy(() =>
    import(
        "./features/communityTree/pages/CommunityTreePage"
    )
);


// =========================================================
// STUDENT DAILY TASKS
// =========================================================

const StudentDailyTasksPage = lazy(() =>
    import(
        "./pages/dailyTasks/student/StudentDailyTasksPage"
    )
);


// =========================================================
// MENTOR DAILY TASKS
// =========================================================

const MentorDailyTasksPage = lazy(() =>
    import(
        "./pages/dailyTasks/mentor/MentorDailyTasksPage"
    )
);


// =========================================================
// MENTOR ASSIGNMENTS
// =========================================================

const MentorAssignmentsPage = lazy(() =>
    import(
        "./pages/assignments/mentor/MentorAssignmentsPage"
    )
);

const MentorAssignmentCreatePage = lazy(() =>
    import(
        "./pages/assignments/mentor/MentorAssignmentCreatePage"
    )
);

const MentorAssignmentEditPage = lazy(() =>
    import(
        "./pages/assignments/mentor/MentorAssignmentEditPage"
    )
);

const MentorSubmissionsPage = lazy(() =>
    import(
        "./pages/assignments/mentor/MentorSubmissionsPage"
    )
);

const MentorSubmissionReviewPage = lazy(() =>
    import(
        "./pages/assignments/mentor/MentorSubmissionReviewPage"
    )
);


// =========================================================
// AUTHENTICATED USER NORMALIZATION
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


    // Authentication loading

    if (isLoading) {
        return <AppLoader />;
    }


    // Authentication required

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


    // Authenticated user

    return children;
};


// =========================================================
// MENTOR ROUTE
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


    // Authentication loading

    if (isLoading) {
        return <AppLoader />;
    }


    // Authentication required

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


    // Mentor permissions

    const userId =
        user?.id ??
        user?.pk ??
        null;

    const hasMentorAccess =
        userId !== null &&
        userId !== "" &&
        user?.is_superuser === true &&
        user?.is_active !== false;


    // Access denied

    if (!hasMentorAccess) {
        return (
            <Navigate
                to="/assignments"
                replace
            />
        );
    }


    // Mentor page

    return (
        <Suspense fallback={<AppLoader />}>
            {children}
        </Suspense>
    );
};


// =========================================================
// PUBLIC AUTH PAGE
// =========================================================

const PublicAuthPage = ({ children }) => {
    const location = useLocation();

    const {
        isLoggedIn,
        isLoading,
    } = useSelector(
        (state) => state.auth
    );


    // Authentication loading

    if (isLoading) {
        return <AppLoader />;
    }


    // Already authenticated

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


    // Public authentication layout

    return (
        <div
            className="
                relative z-10

                flex
                min-h-screen
                min-h-[100dvh]

                w-full
                min-w-0

                flex-col

                bg-transparent
                text-slate-900

                transition-colors
                duration-200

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


    // =====================================================
    // PAGE LAYOUT
    // =====================================================

    const layout = (
        <div
            className="
                relative z-10

                flex
                min-h-screen
                min-h-[100dvh]

                w-full
                min-w-0

                flex-col

                bg-transparent
                text-gray-800

                transition-colors
                duration-300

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


            {/* FRAME NAVIGATION */}

            {showFrameNavigation && (
                <FrameVaultNavigation />
            )}


            {/* PAGE CONTENT */}

            <div
                className="
                    min-w-0
                    flex-grow

                    bg-transparent
                    text-gray-800

                    transition-colors
                    duration-300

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


    // =====================================================
    // PRIVATE LAYOUT
    // =====================================================

    if (requireAuth) {
        return (
            <PrivateRoute>
                {layout}
            </PrivateRoute>
        );
    }


    // =====================================================
    // PUBLIC LAYOUT
    // =====================================================

    return layout;
};


// =========================================================
// APPLICATION CONTENT
// =========================================================

function AppContent() {
    const dispatch = useDispatch();

    const isLoggedIn = useSelector(
        (state) => Boolean(
            state.auth?.isLoggedIn
        )
    );


    // =====================================================
    // AUTH REQUEST GENERATION
    // =====================================================

    const authGenerationRef = useRef(0);


    // =====================================================
    // FORCE LOGOUT EVENT
    // =====================================================

    useEffect(() => {
        const handleForceLogout = () => {
            ++authGenerationRef.current;

            dispatch(
                logoutUser()
            );

            dispatch(
                disconnectWebSocket()
            );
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
    // CHECK USER AUTHENTICATION
    // =====================================================

    useEffect(() => {
        let isMounted = true;

        const currentGeneration =
            ++authGenerationRef.current;


        // Check whether the request is still valid

        const isCurrentRequest = () =>
            isMounted &&
            currentGeneration === authGenerationRef.current;


        // Check authenticated user

        const checkUserStatus = async () => {
            dispatch(
                signUserStart()
            );

            try {
                const response =
                    await AuthService.getUser();

                if (!isCurrentRequest()) {
                    return;
                }

                const authenticatedUser =
                    getAuthenticatedUser(response);

                if (authenticatedUser) {
                    dispatch(
                        signUserSuccess(
                            authenticatedUser
                        )
                    );

                    return;
                }

                dispatch(
                    logoutUser()
                );

            } catch {
                if (!isCurrentRequest()) {
                    return;
                }

                dispatch(
                    logoutUser()
                );
            }
        };


        // Start authentication check

        void checkUserStatus();


        // Cleanup

        return () => {
            isMounted = false;
        };

    }, [dispatch]);


    // =====================================================
    // WEBSOCKET CONNECTION
    // =====================================================

    useEffect(() => {
        if (isLoggedIn) {
            dispatch(
                connectWebSocket()
            );
        } else {
            dispatch(
                disconnectWebSocket()
            );
        }

        return () => {
            dispatch(
                disconnectWebSocket()
            );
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

            {/* =========================================
                AUTHENTICATION
            ========================================= */}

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


            {/* =========================================
                SOCIAL AUTH CALLBACK
            ========================================= */}

            <Route
                path="/callback/:provider"
                element={
                    <div
                        className="
                            relative z-10

                            flex

                            min-h-screen
                            min-h-[100dvh]

                            w-full
                            min-w-0

                            items-center
                            justify-center

                            bg-transparent
                            text-slate-900

                            transition-colors
                            duration-200

                            dark:text-gray-100
                        "
                    >
                        <SocialCallback />
                    </div>
                }
            />


            {/* =========================================
                FRAME SHOP
            ========================================= */}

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


            {/* =========================================
                EVENTS
            ========================================= */}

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


            {/* =========================================
                COMMUNITY TREE
            ========================================= */}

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


            {/* =========================================
                PRIVATE APPLICATION
            ========================================= */}

            <Route
                path="/"
                element={<AppLayout />}
            >

                {/* HOME */}

                <Route
                    index
                    element={<Main />}
                />


                {/* =====================================
                    STUDENT DAILY TASKS
                ===================================== */}

                <Route
                    path="daily-tasks"
                    element={
                        <Suspense fallback={<AppLoader />}>
                            <StudentDailyTasksPage />
                        </Suspense>
                    }
                />


                {/* =====================================
                    ASSIGNMENTS CATALOG
                ===================================== */}

                <Route
                    path="assignments"
                    element={<AssignmentsPage />}
                />


                {/* =====================================
                    MENTOR ASSIGNMENTS
                ===================================== */}

                <Route
                    path="assignments/mentor"
                    element={
                        <MentorRoute>
                            <MentorAssignmentsPage />
                        </MentorRoute>
                    }
                />


                {/* =====================================
                    MENTOR DAILY TASKS
                ===================================== */}

                <Route
                    path="assignments/mentor/daily-tasks"
                    element={
                        <MentorRoute>
                            <MentorDailyTasksPage />
                        </MentorRoute>
                    }
                />


                {/* =====================================
                    CREATE ASSIGNMENT
                ===================================== */}

                <Route
                    path="assignments/mentor/create"
                    element={
                        <MentorRoute>
                            <MentorAssignmentCreatePage />
                        </MentorRoute>
                    }
                />


                {/* =====================================
                    EDIT ASSIGNMENT
                ===================================== */}

                <Route
                    path="assignments/mentor/:slug/edit"
                    element={
                        <MentorRoute>
                            <MentorAssignmentEditPage />
                        </MentorRoute>
                    }
                />


                {/* =====================================
                    MENTOR SUBMISSIONS
                ===================================== */}

                <Route
                    path="assignments/mentor/submissions"
                    element={
                        <MentorRoute>
                            <MentorSubmissionsPage />
                        </MentorRoute>
                    }
                />


                {/* =====================================
                    MENTOR SUBMISSION REVIEW
                ===================================== */}

                <Route
                    path="assignments/mentor/submissions/:submissionId"
                    element={
                        <MentorRoute>
                            <MentorSubmissionReviewPage />
                        </MentorRoute>
                    }
                />


                {/* =====================================
                    ASSIGNMENT DETAIL
                ===================================== */}

                <Route
                    path="assignments/:slug"
                    element={
                        <AssignmentDetailPage />
                    }
                />


                {/* =====================================
                    ASSIGNMENT WORKSPACE
                ===================================== */}

                <Route
                    path="assignments/:slug/workspace"
                    element={
                        <AssignmentWorkspacePage />
                    }
                />


                {/* =====================================
                    PROBLEMS
                ===================================== */}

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
                    element={
                        <ProblemSolutionUpdate />
                    }
                />

                <Route
                    path="problem/:id/detail"
                    element={<ProblemDetail />}
                />


                {/* =====================================
                    FEEDBACK
                ===================================== */}

                <Route
                    path="feedback"
                    element={<Feedback />}
                />


                {/* =====================================
                    FCOIN
                ===================================== */}

                <Route
                    path="fcoin"
                    element={<FCoin />}
                />


                {/* FCOIN HISTORY REDIRECT */}

                <Route
                    path="fcoin-history"
                    element={
                        <Navigate
                            to="/fcoin"
                            replace
                        />
                    }
                />


                {/* =====================================
                    USERS AND PROFILE
                ===================================== */}

                <Route
                    path="users"
                    element={<Users />}
                />

                <Route
                    path=":username/profile"
                    element={<Profile />}
                />


                {/* =====================================
                    PROJECTS
                ===================================== */}

                <Route
                    path="projects"
                    element={<Projects />}
                />

                <Route
                    path="project/:projectId/detail"
                    element={<ProjectDetail />}
                />


                {/* =====================================
                    NOTIFICATIONS
                ===================================== */}

                <Route
                    path="notifications"
                    element={<NotificationsPage />}
                />


                {/* =====================================
                    POST DETAIL
                ===================================== */}

                <Route
                    path=":username/post/:slug/"
                    element={<PostDetail />}
                />

            </Route>


            {/* =========================================
                NOT FOUND
            ========================================= */}

            <Route
                path="*"
                element={
                    <div
                        className="
                            relative z-10

                            flex

                            min-h-screen
                            min-h-[100dvh]

                            w-full
                            min-w-0

                            items-center
                            justify-center

                            bg-transparent
                            text-slate-900

                            transition-colors
                            duration-200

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
// APPLICATION INNER
// =========================================================

const AppInner = () => {
    const {
        settings,
    } = useNewYear();


    // =====================================================
    // WINTER BACKGROUND SETTINGS
    // =====================================================

    const isWinterBackgroundEnabled =
        settings?.winterBackgroundEnabled ?? true;


    // =====================================================
    // APPLICATION
    // =====================================================

    return (
        <Router>

            <div
                className="
                    relative
                    isolate

                    min-h-screen
                    min-h-[100dvh]

                    w-full
                    min-w-0

                    overflow-x-clip
                "
            >

                {/* =====================================
                    GLOBAL WINTER BACKGROUND
                ===================================== */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none

                        fixed
                        inset-0

                        z-0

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


                {/* =====================================
                    APPLICATION LAYER
                ===================================== */}

                <div
                    className="
                        relative

                        z-10

                        min-h-screen
                        min-h-[100dvh]
                    "
                >

                    {/* AUTH TOAST */}

                    <AuthToast />


                    {/* EVENTS CONTROLLER */}

                    <EventsController />


                    {/* DAILY LOGIN FCOIN CONTROLLER */}

                    <DailyLoginCoinController />


                    {/* APPLICATION ROUTES */}

                    <AppContent />


                    {/* SESSION ACTIVITY CONTROLLER */}

                    <SessionActivityController />


                    {/* GLOBAL SNOWFALL */}

                    <Snowfall />

                </div>

            </div>

        </Router>
    );
};


// =========================================================
// GLOBAL APPLICATION PROVIDERS
// =========================================================

function AppProviders() {
    return (
        <NewYearProvider>

            <WinterAudioProvider>

                <AppInner />

            </WinterAudioProvider>

        </NewYearProvider>
    );
}


// =========================================================
// ROOT APPLICATION
// =========================================================

function App() {
    const existingThemeContext =
        useContext(ThemeContext);


    // ThemeProvider already exists

    if (existingThemeContext) {
        return (
            <AppProviders />
        );
    }


    // Create ThemeProvider when missing

    return (
        <ThemeProvider>

            <AppProviders />

        </ThemeProvider>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default App;
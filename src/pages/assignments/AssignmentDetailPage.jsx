import React, {
    memo,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";

import {
    Navigate,
    useParams,
    useSearchParams,
} from "react-router-dom";

import {
    useDispatch,
    useSelector,
} from "react-redux";


// =========================================================
// THEME CONTEXT
// =========================================================

import {
    ThemeContext,
} from "../../context/ThemeContext";


// =========================================================
// ASSIGNMENT REDUX
// =========================================================

import {
    fetchAssignmentDetail,
    selectAssignmentDetailState,
    selectAssignmentDetail,
    ASSIGNMENT_REQUEST_STATUS,
} from "../../features/assignments/assignmentsSlice";


// =========================================================
// STUDENT WORKSPACE REDUX
// =========================================================

import {
    selectSubmissionWorkspaceState,
    selectWorkspaceSubmission,
} from "../../features/assignments/assignmentSubmissionsSlice";


// =========================================================
// UTILITIES
// =========================================================

import {
    isValidAssignmentSlug,
} from "../../utils/assignments/assignmentFormatters";


// =========================================================
// DETAIL COMPONENTS
// =========================================================

import AssignmentDetailHeader
    from "../../components/assignments/detail/AssignmentDetailHeader";

import AssignmentDetailLayout
    from "../../components/assignments/detail/AssignmentDetailLayout";

import AssignmentContentTabs, {
    ASSIGNMENT_CONTENT_TAB,
    isValidAssignmentContentTab,
} from "../../components/assignments/detail/AssignmentContentTabs";

import AssignmentResultsPanel
    from "../../components/assignments/detail/AssignmentResultsPanel";

import AssignmentDetailSkeleton
    from "../../components/assignments/detail/AssignmentDetailSkeleton";

import AssignmentDetailError
    from "../../components/assignments/detail/AssignmentDetailError";


// =========================================================
// WORKSPACE COMPONENTS
// =========================================================

import AssignmentEditorPanel
    from "../../components/assignments/workspace/AssignmentEditorPanel";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT DETAIL PAGE
// =========================================================
//
// Responsibilities:
//
// - Assignment detail loading
// - Authentication validation
// - Assignment slug validation
// - Account isolation
// - Stale request protection
// - Request cancellation
// - Loading skeleton
// - Error states
// - Dark and light theme integration
// - Focus Mode
// - URL-controlled content tabs
// - Direct Results tab navigation
// - Submission attempt counter
// - Results refresh
// - Automatic Results tab after submission
//
// Actual student workspace operations are handled by:
//
// useAssignmentWorkspace.js
//
// Never initialize a student submission automatically.
//
// Never execute student source code.
//
// =========================================================


// =========================================================
// REQUEST STATUS
// =========================================================

const {
    SUCCEEDED,
    FAILED,
} = ASSIGNMENT_REQUEST_STATUS;


// =========================================================
// CONTENT TAB IDENTIFIERS
// =========================================================

const {
    DESCRIPTION,
    RESULTS,
} = ASSIGNMENT_CONTENT_TAB;


// =========================================================
// VALIDATE USER ID
// =========================================================

function isValidUserId(value) {

    if (typeof value === "number") {

        return (
            Number.isSafeInteger(value) &&
            value > 0
        );

    }

    if (typeof value === "string") {

        return /^[1-9]\d*$/.test(value);

    }

    return false;

}


// =========================================================
// VALIDATE ASSIGNMENT RESPONSE
// =========================================================

function isValidAssignmentResponse(
    assignment,
    slug,
) {

    return (

        Boolean(assignment) &&

        typeof assignment === "object" &&

        !Array.isArray(assignment) &&

        assignment.slug === slug &&

        isValidAssignmentSlug(
            assignment.slug
        )

    );

}


// =========================================================
// VALIDATE SUBMISSION ATTEMPT COUNT
// =========================================================

function getAttemptCount(
    submission,
    workspaceState,
    assignmentSlug,
) {

    // Only use the currently opened assignment.

    if (
        workspaceState?.slug !==
        assignmentSlug
    ) {

        return null;

    }

    if (
        workspaceState.status !==
        SUCCEEDED
    ) {

        return null;

    }

    if (
        submission?.assignment?.slug &&
        submission.assignment.slug !== assignmentSlug
    ) {

        return null;

    }

    const count =
        submission?.attempt_count;

    if (
        !Number.isSafeInteger(count) ||
        count < 0
    ) {

        return null;

    }

    return count;

}


// =========================================================
// ASSIGNMENT DETAIL WORKSPACE
// =========================================================
//
// This component is mounted after a successful
// assignment detail response.
//
// Changing the active tab must not unmount
// the student's editor.
//
// The editor panel owns its private workspace
// controller and draft state.
//
// =========================================================

const AssignmentDetailWorkspace = memo(
    function AssignmentDetailWorkspace({
        assignment,
        userId,
        isDarkMode,
    }) {


        // =================================================
        // FOCUS MODE
        // =================================================

        const [focusMode, setFocusMode] =
            useState(false);


        // =================================================
        // URL-CONTROLLED CONTENT TAB
        // =================================================
        //
        // Default:
        //     /assignments/<slug>
        //
        // Results:
        //     /assignments/<slug>?tab=results
        //
        // Invalid tab values fall back to DESCRIPTION.
        //
        // =================================================

        const [searchParams, setSearchParams] =
            useSearchParams();

        const requestedTab =
            searchParams.get("tab");

        const activeTab =
            requestedTab === "results"
                ? RESULTS
                : (
                    typeof requestedTab === "string" &&
                    isValidAssignmentContentTab(requestedTab)
                        ? requestedTab
                        : DESCRIPTION
                );


        // =================================================
        // RESULTS REFRESH STATE
        // =================================================
        //
        // Increment after every confirmed submission.
        //
        // ResultsPanel will refresh its attempt history
        // even when the Results tab is already open.
        //
        // =================================================

        const [resultsRefreshKey, setResultsRefreshKey] =
            useState(0);


        // =================================================
        // READ STUDENT WORKSPACE STATE
        // =================================================
        //
        // Read-only selectors.
        //
        // Do not open another workspace here.
        //
        // AssignmentEditorPanel is responsible for
        // opening and closing the workspace.
        //
        // =================================================

        const workspaceState = useSelector(
            selectSubmissionWorkspaceState
        );

        const submission = useSelector(
            selectWorkspaceSubmission
        );


        // =================================================
        // SUBMISSION ATTEMPT COUNTER
        // =================================================

        const attemptCount =
            getAttemptCount(
                submission,
                workspaceState,
                assignment.slug,
            );


        // =================================================
        // TOGGLE FOCUS MODE
        // =================================================

        const handleToggleFocus =
            useCallback(() => {

                setFocusMode(
                    (current) => !current
                );

            }, []);


        // =================================================
        // SET FOCUS MODE
        // =================================================

        const handleFocusModeChange =
            useCallback((value) => {

                setFocusMode(
                    value === true
                );

            }, []);


        // =================================================
        // CHANGE CONTENT TAB
        // =================================================
        //
        // Existing URL parameters are preserved.
        //
        // replace: true prevents unnecessary browser
        // history entries when switching tabs.
        //
        // =================================================

        const handleTabChange =
            useCallback((nextTab) => {

                if (
                    !isValidAssignmentContentTab(
                        nextTab
                    )
                ) {

                    return;

                }

                setSearchParams((current) => {

                    const params =
                        new URLSearchParams(current);

                    if (nextTab === DESCRIPTION) {

                        params.delete("tab");

                    } else {

                        params.set(
                            "tab",
                            nextTab === RESULTS
                                ? "results"
                                : nextTab,
                        );

                    }

                    return params;

                }, {
                    replace: true,
                });

            }, [
                setSearchParams,
            ]);


        // =================================================
        // CONFIRMED SUBMISSION CALLBACK
        // =================================================
        //
        // 1. Refresh attempt history.
        // 2. Open the Results tab.
        //
        // The editor remains mounted.
        //
        // =================================================

        const handleSubmitSuccess =
            useCallback(() => {

                setResultsRefreshKey(
                    (current) => current + 1
                );

                handleTabChange(RESULTS);

            }, [
                handleTabChange,
            ]);


        // =================================================
        // ASSIGNMENT DETAIL RENDER
        // =================================================

        return (
            <AssignmentDetailLayout

                // =========================================
                // FOCUS MODE
                // =========================================

                focusMode={focusMode}

                onFocusModeChange={
                    handleFocusModeChange
                }

                initialLeftWidth={44}


                // =========================================
                // HEADER
                // =========================================

                header={
                    <AssignmentDetailHeader

                        assignment={assignment}

                        focusMode={focusMode}

                        onToggleFocus={
                            handleToggleFocus
                        }

                    />
                }


                // =========================================
                // LEFT PANEL
                //
                // Description
                // Starter Code
                // Submission Results
                // =========================================

                leftPanel={
                    <AssignmentContentTabs

                        assignment={assignment}

                        activeTab={activeTab}

                        onTabChange={
                            handleTabChange
                        }

                        attemptCount={
                            attemptCount
                        }

                        resultsPanel={
                            <AssignmentResultsPanel

                                assignment={assignment}

                                userId={userId}

                                refreshKey={
                                    resultsRefreshKey
                                }

                            />
                        }

                    />
                }


                // =========================================
                // RIGHT PANEL
                //
                // Private student workspace
                // Monaco Editor
                // Autosave
                // Revision protection
                // Submission Modal
                // =========================================

                rightPanel={
                    <AssignmentEditorPanel

                        assignment={assignment}

                        userId={userId}

                        isDarkMode={isDarkMode}

                        focusMode={focusMode}

                        onToggleFocus={
                            handleToggleFocus
                        }

                        onSubmitSuccess={
                            handleSubmitSuccess
                        }

                    />
                }

            />
        );
    }
);


// =========================================================
// INITIAL REQUEST STATE
// =========================================================

function createRequestState() {

    return {

        loading: true,

        error: null,

    };

}


// =========================================================
// AUTHENTICATED DETAIL CONTENT
// =========================================================
//
// Handles the assignment detail request.
//
// Student workspace loading is intentionally
// not performed here.
//
// =========================================================

function AssignmentDetailContent({
    slug,
    userId,
    isDarkMode,
}) {

    const dispatch =
        useDispatch();


    // =====================================================
    // ASSIGNMENT DETAIL REDUX
    // =====================================================

    const detailState = useSelector(
        selectAssignmentDetailState
    );

    const assignment = useSelector(
        selectAssignmentDetail
    );


    // =====================================================
    // LOCAL REQUEST STATE
    // =====================================================

    const [requestState, setRequestState] =
        useState(createRequestState);

    const [refreshVersion, setRefreshVersion] =
        useState(0);


    // =====================================================
    // FETCH ASSIGNMENT DETAIL
    // =====================================================
    //
    // Abort previous reads when:
    //
    // - The route changes.
    // - The account changes.
    // - The request is retried.
    // - The component unmounts.
    //
    // This is a read-only GET request.
    //
    // =====================================================

    useEffect(() => {

        let active = true;

        setRequestState(
            createRequestState()
        );

        const request = dispatch(
            fetchAssignmentDetail(slug)
        );

        request

            .unwrap()

            .then(() => {

                if (!active) {

                    return;

                }

                setRequestState({

                    loading: false,

                    error: null,

                });

            })

            .catch((error) => {

                if (!active) {

                    return;

                }

                setRequestState({

                    loading: false,

                    error,

                });

            });

        return () => {

            active = false;

            request.abort();

        };

    }, [

        dispatch,

        slug,

        userId,

        refreshVersion,

    ]);


    // =====================================================
    // RETRY REQUEST
    // =====================================================

    const handleRetry =
        useCallback(() => {

            setRequestState(
                createRequestState()
            );

            setRefreshVersion(
                (current) => current + 1
            );

        }, []);


    // =====================================================
    // MATCH CURRENT ASSIGNMENT
    // =====================================================

    const matchesSlug =
        detailState?.slug === slug;

    const detailFailed =
        matchesSlug &&
        detailState?.status === FAILED;

    const detailLoaded =
        matchesSlug &&
        detailState?.status === SUCCEEDED;


    // =====================================================
    // LOADING STATE
    // =====================================================

    if (requestState.loading) {

        return <AssignmentDetailSkeleton />;

    }


    // =====================================================
    // REQUEST ERROR
    // =====================================================

    if (
        requestState.error ||
        detailFailed
    ) {

        return (
            <AssignmentDetailError

                error={
                    requestState.error ||
                    detailState?.error
                }

                onRetry={handleRetry}

                retrying={
                    requestState.loading
                }

            />
        );

    }


    // =====================================================
    // RESPONSE VALIDATION
    // =====================================================

    if (

        !detailLoaded ||

        !isValidAssignmentResponse(
            assignment,
            slug
        )

    ) {

        return (
            <AssignmentDetailError

                error={{

                    code: "invalid_response",

                    message:
                        "Backenddan topshiriq ma’lumotlari noto‘g‘ri qaytdi.",

                }}

                onRetry={handleRetry}

            />
        );

    }


    // =====================================================
    // MAIN WORKSPACE
    // =====================================================

    return (
        <AssignmentDetailWorkspace

            key={`${userId}:${slug}`}

            assignment={assignment}

            userId={userId}

            isDarkMode={isDarkMode}

        />
    );

}


// =========================================================
// ROOT ASSIGNMENT DETAIL PAGE
// =========================================================

function AssignmentDetailPage() {


    // =====================================================
    // CURRENT ROUTE
    // =====================================================

    const { slug } =
        useParams();


    // =====================================================
    // AUTHENTICATION STATE
    // =====================================================

    const {
        user,
        isLoggedIn,
        isLoading,
    } = useSelector(
        (state) => state.auth
    );

    const userId =
        user?.id ??
        user?.pk ??
        null;


    // =====================================================
    // GLOBAL FSOCIETY THEME
    // =====================================================

    const theme =
        useContext(ThemeContext);

    const isDarkMode =
        theme?.isDark === true;


    // =====================================================
    // VALIDATE ASSIGNMENT SLUG
    // =====================================================

    if (!isValidAssignmentSlug(slug)) {

        return (
            <AssignmentDetailError

                status={400}

                error={{
                    code: "invalid_slug",
                }}

            />
        );

    }


    // =====================================================
    // AUTHENTICATION LOADING
    // =====================================================

    if (isLoading !== false) {

        return <AssignmentDetailSkeleton />;

    }


    // =====================================================
    // AUTHENTICATION REQUIRED
    // =====================================================

    if (isLoggedIn !== true) {

        return (
            <Navigate
                to="/login"
                replace
            />
        );

    }


    // =====================================================
    // VALIDATE AUTHENTICATED USER
    // =====================================================

    if (!isValidUserId(userId)) {

        return (
            <AssignmentDetailError
                status={401}
            />
        );

    }


    // =====================================================
    // ACCOUNT AND ASSIGNMENT ISOLATION
    // =====================================================
    //
    // A new user or assignment receives a new page
    // instance, including:
    //
    // - Editor workspace
    // - Local source code
    // - Submission modal
    // - Content tabs
    // - Focus Mode
    // - Attempt history
    //
    // =====================================================

    return (
        <AssignmentDetailContent

            key={`${userId}:${slug}`}

            slug={slug}

            userId={String(userId)}

            isDarkMode={isDarkMode}

        />
    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default AssignmentDetailPage;
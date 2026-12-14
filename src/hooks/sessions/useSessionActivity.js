
// src/hooks/sessions/useSessionActivity.js

import {
    useEffect,
} from "react";

import {
    useSelector,
    useStore,
} from "react-redux";

import {
    fetchSessionStatus,
    registerSessionActivity,
    selectCanRegisterSessionActivity,
} from "../../features/sessions/sessionSlice";

import {
    normalizeSessionUserId,
} from "../../services/sessions/sessionService";


// =========================================================
// FSOCIETY — SILENT SESSION ACTIVITY HOOK
// =========================================================
//
// Responsibilities:
//
// - Initialize authenticated session metadata.
// - Listen for trusted user activity.
// - Respect server-defined activity intervals.
// - Verify session expiration with the backend.
// - Recover from temporary network failures.
// - Prevent stale authentication operations.
// - Clean up timers, listeners and pending requests.
//
// No alert.
// No modal.
// No countdown UI.
// No JWT storage.
//
// Backend session validation remains authoritative.
//
// =========================================================


// =========================================================
// ACTIVITY EVENTS
// =========================================================
//
// Do not count:
//
// - Background HTTP requests.
// - WebSocket heartbeats.
// - Automatic token refresh.
// - Programmatic DOM events.
// - Page focus alone.
// - Visibility changes alone.
//
// =========================================================

const ACTIVITY_EVENTS = [
    "pointerdown",
    "pointermove",
    "keydown",
    "wheel",
    "touchstart",
];


// =========================================================
// TIMING CONSTANTS
// =========================================================

// Limit high-frequency DOM event processing.

const INPUT_PROCESS_INTERVAL_MS = 1000;


// Avoid repeated status requests near expiration.

const MIN_STATUS_INTERVAL_MS = 2000;


// Verify session after returning to a browser tab.

const RESUME_STATUS_INTERVAL_MS = 30000;


// Small delay before checking the estimated deadline.

const EXPIRATION_GRACE_MS = 250;


// Temporary error recovery.

const INITIAL_RETRY_DELAY_MS = 2000;

const MAX_RETRY_DELAY_MS = 30000;


// Check externally pending Redux requests.

const PENDING_CHECK_INTERVAL_MS = 1000;


// Browser setTimeout maximum supported delay.

const MAX_TIMER_DELAY_MS = 2147483647;


// =========================================================
// TERMINAL SESSION STATES
// =========================================================

const TERMINAL_PHASES = new Set([
    "unauthorized",

    "session_changed",
]);


// =========================================================
// BROWSER HELPERS
// =========================================================

const isBrowserOnline = () => {

    if (
        typeof navigator === "undefined"
    ) {
        return true;
    }

    return navigator.onLine !== false;
};


const isDocumentVisible = () => {

    if (
        typeof document === "undefined"
    ) {
        return false;
    }

    return (
        document.visibilityState === "visible"
    );
};


// =========================================================
// VERIFY TRUSTED USER ACTIVITY
// =========================================================
//
// isTrusted filters programmatic dispatchEvent()
// calls in ordinary browser environments.
//
// This is not a cryptographic proof of human
// presence and must not be treated as one.
//
// =========================================================

const isTrustedActivity = (event) => {

    if (
        !event ||
        event.isTrusted !== true
    ) {
        return false;
    }

    // Holding down one keyboard key must not
    // continuously extend the session.

    if (
        event.type === "keydown" &&
        event.repeat === true
    ) {
        return false;
    }

    return true;
};


// =========================================================
// SILENT SESSION ACTIVITY HOOK
// =========================================================

const useSessionActivity = () => {

    const store = useStore();


    // =====================================================
    // AUTHENTICATION STATE
    // =====================================================

    const isLoggedIn = useSelector(

        (state) =>
            state.auth?.isLoggedIn === true
    );


    // =====================================================
    // SESSION OWNER
    // =====================================================

    const ownerId = useSelector(

        (state) =>
            state.session?.ownerId ?? null
    );


    // =====================================================
    // SESSION GENERATION
    // =====================================================
    //
    // Changes after logout, login or account switching.
    //
    // Does not change during ordinary profile
    // or F Coin synchronization.
    //
    // =====================================================

    const generation = useSelector(

        (state) =>
            state.session?.generation ?? 0
    );


    // =====================================================
    // SESSION ACTIVITY LIFECYCLE
    // =====================================================

    useEffect(() => {

        // =============================================
        // BROWSER ENVIRONMENT
        // =============================================

        if (
            typeof window === "undefined" ||
            typeof document === "undefined"
        ) {
            return undefined;
        }


        // =============================================
        // AUTHENTICATED USERS ONLY
        // =============================================

        if (
            !isLoggedIn ||
            !ownerId
        ) {
            return undefined;
        }


        // =============================================
        // CAPTURE CURRENT SESSION CONTEXT
        // =============================================

        const context = {
            ownerId,

            generation,
        };


        // =============================================
        // EFFECT STATE
        // =============================================

        let disposed = false;

        let timerId = null;

        let pendingTask = null;

        let terminalNotified = false;

        let lastInputAt = -Infinity;

        let lastStatusStartedAt = -Infinity;

        let retryNotBefore = 0;

        let retryDelay =
            INITIAL_RETRY_DELAY_MS;


        // =============================================
        // READ CURRENT AUTHENTICATION CONTEXT
        // =============================================
        //
        // Always read live Redux state.
        //
        // Never rely on stale render closures
        // when processing asynchronous responses.
        //
        // =============================================

        const getCurrentState = () => {

            if (disposed) {
                return null;
            }

            const state =
                store.getState();

            const currentUserId =
                normalizeSessionUserId(
                    state.auth?.user?.id
                );

            if (
                state.auth?.isLoggedIn !== true ||

                currentUserId !== context.ownerId ||

                state.session?.ownerId !== context.ownerId ||

                state.session?.generation !== context.generation
            ) {
                return null;
            }

            return state;
        };


        // =============================================
        // CLEAR CURRENT TIMER
        // =============================================

        const clearTimer = () => {

            if (timerId === null) {
                return;
            }

            window.clearTimeout(
                timerId
            );

            timerId = null;
        };


        // =============================================
        // NOTIFY CONFIRMED SESSION TERMINATION
        // =============================================
        //
        // Reuse the existing auth:logout event.
        //
        // App.js handles authentication cleanup,
        // WebSocket disconnection and route guards.
        //
        // No direct navigation is performed here.
        //
        // =============================================

        const notifyTerminalSession = () => {

            if (
                disposed ||
                terminalNotified
            ) {
                return;
            }

            const state =
                getCurrentState();

            if (
                !state ||
                !TERMINAL_PHASES.has(
                    state.session.phase
                )
            ) {
                return;
            }

            terminalNotified = true;

            clearTimer();

            window.dispatchEvent(

                new Event("auth:logout")
            );
        };


        // =============================================
        // RESET RETRY BACKOFF
        // =============================================

        const resetRetryBackoff = () => {

            retryNotBefore = 0;

            retryDelay =
                INITIAL_RETRY_DELAY_MS;
        };


        // =============================================
        // INCREASE RETRY BACKOFF
        // =============================================

        const increaseRetryBackoff = () => {

            retryNotBefore =
                Date.now() + retryDelay;

            retryDelay = Math.min(

                retryDelay * 2,

                MAX_RETRY_DELAY_MS
            );
        };


        // =============================================
        // TIMER SCHEDULER
        // =============================================

        const scheduleTimer = (
            delay
        ) => {

            clearTimer();

            if (disposed) {
                return;
            }

            const safeDelay = Math.min(

                MAX_TIMER_DELAY_MS,

                Math.max(
                    0,
                    delay
                )
            );

            timerId = window.setTimeout(

                () => {
                    timerId = null;

                    handleTimer();
                },

                safeDelay
            );
        };


        // =============================================
        // SCHEDULE NEXT SESSION CHECK
        // =============================================

        const scheduleNextCheck = () => {

            clearTimer();

            const state =
                getCurrentState();

            if (!state) {
                return;
            }

            const sessionState =
                state.session;

            // =========================================
            // TERMINAL SESSION
            // =========================================

            if (
                TERMINAL_PHASES.has(
                    sessionState.phase
                )
            ) {

                notifyTerminalSession();

                return;
            }

            // =========================================
            // OWN PENDING REQUEST
            // =========================================

            if (pendingTask) {
                return;
            }

            // =========================================
            // EXTERNAL PENDING REQUEST
            // =========================================

            if (
                sessionState.pendingRequestId
            ) {

                scheduleTimer(
                    PENDING_CHECK_INTERVAL_MS
                );

                return;
            }

            // =========================================
            // OFFLINE BROWSER
            // =========================================
            //
            // Wait for the browser's online event.
            //
            // Do not log out based on a network
            // connectivity failure.
            //
            // =========================================

            if (!isBrowserOnline()) {
                return;
            }

            const now =
                Date.now();

            const statusThrottleDelay = Math.max(

                0,

                lastStatusStartedAt +
                    MIN_STATUS_INTERVAL_MS -
                    now
            );

            // =========================================
            // TEMPORARY REQUEST FAILURE
            // =========================================

            if (
                sessionState.phase === "error"
            ) {

                if (
                    !sessionState.error?.retryable
                ) {
                    return;
                }

                // Avoid repeated network recovery
                // attempts in a hidden browser tab.

                if (!isDocumentVisible()) {
                    return;
                }

                const retryDelayRemaining =
                    Math.max(

                        0,

                        retryNotBefore - now
                    );

                scheduleTimer(

                    Math.max(
                        statusThrottleDelay,

                        retryDelayRemaining
                    )
                );

                return;
            }

            // =========================================
            // SESSION METADATA NOT AVAILABLE
            // =========================================

            if (
                sessionState.phase !== "ready" ||
                !sessionState.session
            ) {

                scheduleTimer(
                    statusThrottleDelay
                );

                return;
            }

            // =========================================
            // SERVER-ESTIMATED SESSION DEADLINE
            // =========================================
            //
            // Schedule one status check near expiration.
            //
            // No one-second countdown timer.
            // No periodic activity heartbeat.
            //
            // A local deadline does not prove that the
            // server session has expired because another
            // tab may have registered real activity.
            //
            // =========================================

            const expiresAt =
                sessionState.session.localExpiresAt;

            if (
                !Number.isFinite(expiresAt)
            ) {

                scheduleTimer(
                    statusThrottleDelay
                );

                return;
            }

            const expirationDelay = Math.max(

                0,

                expiresAt +
                    EXPIRATION_GRACE_MS -
                    now
            );

            scheduleTimer(

                Math.max(

                    expirationDelay,

                    statusThrottleDelay
                )
            );
        };


        // =============================================
        // HANDLE COMPLETED REQUEST
        // =============================================

        const finishRequest = (
            task
        ) => {

            if (
                pendingTask !== task
            ) {
                return;
            }

            pendingTask = null;

            const state =
                getCurrentState();

            if (!state) {
                return;
            }

            const sessionState =
                state.session;

            // =========================================
            // TEMPORARY FAILURE
            // =========================================

            if (
                sessionState.phase === "error" &&
                sessionState.error?.retryable
            ) {

                increaseRetryBackoff();

            } else {

                resetRetryBackoff();
            }

            // =========================================
            // CONFIRMED SESSION FAILURE
            // =========================================

            if (
                TERMINAL_PHASES.has(
                    sessionState.phase
                )
            ) {

                notifyTerminalSession();

                return;
            }

            scheduleNextCheck();
        };


        // =============================================
        // EXECUTE SESSION REQUEST
        // =============================================
        //
        // Only one controller request at a time.
        //
        // Redux thunk conditions additionally protect
        // against external concurrent requests.
        //
        // =============================================

        const runRequest = (
            operation
        ) => {

            const state =
                getCurrentState();

            if (
                !state ||

                pendingTask ||

                state.session.pendingRequestId ||

                !isBrowserOnline() ||

                TERMINAL_PHASES.has(
                    state.session.phase
                )
            ) {

                return false;
            }

            // =========================================
            // VALIDATE OPERATION
            // =========================================

            if (
                operation !== "status" &&
                operation !== "activity"
            ) {
                return false;
            }

            const now =
                Date.now();

            // =========================================
            // STATUS REQUEST THROTTLING
            // =========================================

            if (
                operation === "status"
            ) {

                if (
                    now - lastStatusStartedAt <
                        MIN_STATUS_INTERVAL_MS
                ) {

                    return false;
                }

                lastStatusStartedAt = now;
            }

            // =========================================
            // ACTIVITY REQUEST VALIDATION
            // =========================================

            if (
                operation === "activity"
            ) {

                if (
                    !isDocumentVisible() ||

                    !selectCanRegisterSessionActivity(
                        state,

                        now
                    )
                ) {

                    return false;
                }
            }

            clearTimer();

            // =========================================
            // CREATE REDUX ASYNC TASK
            // =========================================

            const task = store.dispatch(

                operation === "status"

                    ? fetchSessionStatus(
                        context
                    )

                    : registerSessionActivity(
                        context
                    )
            );

            pendingTask = task;

            // Redux Toolkit async thunks resolve to
            // their fulfilled/rejected actions.

            task.then(

                () => finishRequest(task),

                () => finishRequest(task)
            );

            return true;
        };


        // =============================================
        // TIMER CALLBACK
        // =============================================
        //
        // Timers may verify session status.
        //
        // Timers must NEVER register user activity.
        //
        // =============================================

        const handleTimer = () => {

            const state =
                getCurrentState();

            if (!state) {
                return;
            }

            if (
                TERMINAL_PHASES.has(
                    state.session.phase
                )
            ) {

                notifyTerminalSession();

                return;
            }

            // =========================================
            // WAIT FOR ONLINE EVENT
            // =========================================

            if (!isBrowserOnline()) {
                return;
            }

            // =========================================
            // RETRYABLE NETWORK ERROR
            // =========================================

            if (
                state.session.phase === "error"
            ) {

                if (
                    !state.session.error?.retryable ||

                    !isDocumentVisible()
                ) {
                    return;
                }

                if (
                    Date.now() < retryNotBefore
                ) {

                    scheduleNextCheck();

                    return;
                }
            }

            // =========================================
            // VERIFY CURRENT SESSION
            // =========================================

            const started =
                runRequest("status");

            if (!started) {

                scheduleNextCheck();
            }
        };


        // =============================================
        // HANDLE REAL USER ACTIVITY
        // =============================================

        const handleUserActivity = (
            event
        ) => {

            // =========================================
            // IGNORE SYNTHETIC EVENTS
            // =========================================

            if (
                !isTrustedActivity(event)
            ) {
                return;
            }

            // =========================================
            // VISIBLE BROWSER TAB ONLY
            // =========================================

            if (
                !isDocumentVisible()
            ) {
                return;
            }

            const state =
                getCurrentState();

            if (!state) {
                return;
            }

            // =========================================
            // HIGH-FREQUENCY EVENT THROTTLING
            // =========================================
            //
            // pointermove may fire dozens of times
            // per second.
            //
            // Do not process every movement.
            //
            // =========================================

            const now =
                Date.now();

            if (
                now - lastInputAt <
                    INPUT_PROCESS_INTERVAL_MS
            ) {
                return;
            }

            lastInputAt = now;

            // =========================================
            // NO NETWORK CONNECTION
            // =========================================

            if (!isBrowserOnline()) {
                return;
            }

            const sessionState =
                state.session;

            // =========================================
            // CONFIRMED SESSION TERMINATION
            // =========================================

            if (
                TERMINAL_PHASES.has(
                    sessionState.phase
                )
            ) {

                notifyTerminalSession();

                return;
            }

            // =========================================
            // PENDING REQUEST
            // =========================================

            if (
                pendingTask ||
                sessionState.pendingRequestId
            ) {
                return;
            }

            // =========================================
            // RECOVER FROM TEMPORARY FAILURE
            // =========================================

            if (
                sessionState.phase === "error"
            ) {

                if (
                    sessionState.error?.retryable &&

                    now >= retryNotBefore
                ) {

                    runRequest("status");
                }

                return;
            }

            // =========================================
            // SESSION STATUS NOT INITIALIZED
            // =========================================

            if (
                sessionState.phase !== "ready" ||
                !sessionState.session
            ) {

                runRequest("status");

                return;
            }

            // =========================================
            // LOCAL DEADLINE REACHED
            // =========================================
            //
            // Verify the server session first.
            //
            // User activity cannot revive an expired
            // server-side session.
            //
            // =========================================

            if (
                now >=
                    sessionState.session.localExpiresAt
            ) {

                runRequest("status");

                return;
            }

            // =========================================
            // SERVER ACTIVITY INTERVAL
            // =========================================

            if (
                !selectCanRegisterSessionActivity(
                    state,

                    now
                )
            ) {
                return;
            }

            // =========================================
            // REGISTER EXPLICIT USER ACTIVITY
            // =========================================
            //
            // This is the only place where an activity
            // request is dispatched by this hook.
            //
            // =========================================

            runRequest("activity");
        };


        // =============================================
        // HANDLE RETURN TO BROWSER TAB
        // =============================================
        //
        // Returning to a tab triggers a read-only
        // session status check when necessary.
        //
        // It does not extend idle timeout.
        //
        // =============================================

        const handleResume = () => {

            if (
                !isDocumentVisible() ||
                !isBrowserOnline()
            ) {
                return;
            }

            const state =
                getCurrentState();

            if (!state) {
                return;
            }

            const sessionState =
                state.session;

            if (
                TERMINAL_PHASES.has(
                    sessionState.phase
                )
            ) {

                notifyTerminalSession();

                return;
            }

            if (
                pendingTask ||
                sessionState.pendingRequestId
            ) {
                return;
            }

            const now =
                Date.now();

            if (
                sessionState.phase === "error" &&

                sessionState.error?.retryable &&

                now < retryNotBefore
            ) {

                scheduleNextCheck();

                return;
            }

            const session =
                sessionState.session;

            const deadlineReached =

                session &&
                now >= session.localExpiresAt;

            const statusCheckDue =

                now - lastStatusStartedAt >=
                    RESUME_STATUS_INTERVAL_MS;

            if (
                !session ||

                deadlineReached ||

                statusCheckDue
            ) {

                const started =
                    runRequest("status");

                if (started) {
                    return;
                }
            }

            scheduleNextCheck();
        };


        // =============================================
        // HANDLE VISIBILITY CHANGE
        // =============================================

        const handleVisibilityChange = () => {

            if (isDocumentVisible()) {

                handleResume();

            } else {

                scheduleNextCheck();
            }
        };


        // =============================================
        // HANDLE NETWORK RECOVERY
        // =============================================
        //
        // Online event verifies session status.
        //
        // It does not register activity.
        //
        // =============================================

        const handleOnline = () => {

            const state =
                getCurrentState();

            if (!state) {
                return;
            }

            if (
                TERMINAL_PHASES.has(
                    state.session.phase
                )
            ) {

                notifyTerminalSession();

                return;
            }

            resetRetryBackoff();

            const started =
                runRequest("status");

            if (!started) {

                scheduleNextCheck();
            }
        };


        // =============================================
        // REGISTER ACTIVITY LISTENERS
        // =============================================

        for (
            const eventName of ACTIVITY_EVENTS
        ) {

            window.addEventListener(

                eventName,

                handleUserActivity,

                {
                    passive: true,

                    capture: true,
                }
            );
        }


        // =============================================
        // REGISTER VISIBILITY LISTENER
        // =============================================

        document.addEventListener(

            "visibilitychange",

            handleVisibilityChange
        );


        // =============================================
        // REGISTER FOCUS LISTENER
        // =============================================

        window.addEventListener(

            "focus",

            handleResume
        );


        // =============================================
        // REGISTER NETWORK LISTENER
        // =============================================

        window.addEventListener(

            "online",

            handleOnline
        );


        // =============================================
        // INITIAL SESSION BOOTSTRAP
        // =============================================
        //
        // Only fetch session status.
        //
        // Mounting the application must not extend
        // the backend idle timeout.
        //
        // =============================================

        const started =
            runRequest("status");

        if (!started) {

            scheduleNextCheck();
        }


        // =============================================
        // CLEANUP
        // =============================================
        //
        // Runs after:
        //
        // - Logout.
        // - Account switching.
        // - Authentication generation changes.
        // - Application unmount.
        // - React StrictMode effect cleanup.
        //
        // =============================================

        return () => {

            disposed = true;

            clearTimer();

            // =========================================
            // CANCEL CONTROLLER REQUEST
            // =========================================

            const task =
                pendingTask;

            pendingTask = null;

            if (
                typeof task?.abort === "function"
            ) {

                task.abort();
            }

            // =========================================
            // REMOVE ACTIVITY LISTENERS
            // =========================================

            for (
                const eventName of ACTIVITY_EVENTS
            ) {

                window.removeEventListener(

                    eventName,

                    handleUserActivity,

                    true
                );
            }

            // =========================================
            // REMOVE VISIBILITY LISTENER
            // =========================================

            document.removeEventListener(

                "visibilitychange",

                handleVisibilityChange
            );

            // =========================================
            // REMOVE FOCUS LISTENER
            // =========================================

            window.removeEventListener(

                "focus",

                handleResume
            );

            // =========================================
            // REMOVE NETWORK LISTENER
            // =========================================

            window.removeEventListener(

                "online",

                handleOnline
            );
        };

    }, [
        store,

        isLoggedIn,

        ownerId,

        generation,
    ]);
};


// =========================================================
// EXPORT
// =========================================================

export default useSessionActivity;

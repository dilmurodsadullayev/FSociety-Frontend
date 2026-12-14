
// src/middleware/notificationMiddleware.test.js

import notificationMiddleware, {
    connectWebSocket,
    disconnectWebSocket,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from "./notificationMiddleware";

import {
    wsConnected,
    wsDisconnected,
    setNotifications,
    addNotification,
    clearNotifications,
    markNotificationAsReadLocally,
    markAllNotificationsAsReadLocally,
} from "../features/notificationSlice";

import SessionService from
    "../services/sessions/sessionService";


// =========================================================
// FSOCIETY — WEBSOCKET SECURITY REGRESSION TESTS
// =========================================================
//
// Coverage:
//
// - Session preflight.
// - Duplicate connection prevention.
// - Notification payload compatibility.
// - Optimistic read status.
// - Authentication close codes.
// - Exponential reconnect backoff.
// - Network recovery.
// - Session identity validation.
// - Account switching.
// - Same-account re-login.
// - Stale WebSocket callbacks.
// - AbortController cleanup.
// - Logout cleanup.
// - Reconnect limits.
// - Connection timeout.
//
// No external network requests are performed.
//
// =========================================================


// =========================================================
// API MOCK
// =========================================================
//
// Preserve the real SessionService normalization logic.
//
// Prevent the API module from initializing a real
// HTTP transport during these middleware tests.
//
// =========================================================

jest.mock("../services/api", () => ({
    __esModule: true,

    default: {
        get: jest.fn(),
        post: jest.fn(),
    },
}));


// =========================================================
// CONFIGURATION MOCK
// =========================================================

jest.mock("../services/config", () => ({
    API_URL: "http://localhost:8000/api",

    WS_URL: "ws://localhost:8000/ws/notifications/",
}));


// =========================================================
// TEST CONSTANTS
// =========================================================

const WS_URL =
    "ws://localhost:8000/ws/notifications/";

const USER_A = {
    id: 15,
    username: "test_user_a",
};

const USER_B = {
    id: 24,
    username: "test_user_b",
};

const SESSION_A =
    "8755ea97-0832-4d8d-854a-fd005d8b071d";

const SESSION_B =
    "9755ea97-0832-4d8d-854a-fd005d8b071d";

const SESSION_C =
    "a755ea97-0832-4d8d-854a-fd005d8b071d";

const RECONNECT_DELAYS = [
    2000,
    4000,
    8000,
    16000,
    30000,
    30000,
    30000,
    30000,
];


// =========================================================
// MOCK WEBSOCKET
// =========================================================
//
// Simulates browser WebSocket lifecycle.
//
// Tests explicitly control:
//
// - Connection opening.
// - Incoming messages.
// - Transport failures.
// - Server-side closure.
//
// =========================================================

class MockWebSocket {

    constructor(url) {

        this.url = url;

        this.readyState =
            MockWebSocket.CONNECTING;

        this.onopen = null;

        this.onmessage = null;

        this.onerror = null;

        this.onclose = null;

        this.send = jest.fn();

        this.close = jest.fn(() => {

            this.readyState =
                MockWebSocket.CLOSED;
        });

        MockWebSocket.instances.push(
            this
        );
    }


    // =====================================================
    // SIMULATE CONNECTION OPEN
    // =====================================================

    serverOpen() {

        this.readyState =
            MockWebSocket.OPEN;

        this.onopen?.({
            type: "open",
        });
    }


    // =====================================================
    // SIMULATE SERVER MESSAGE
    // =====================================================

    serverMessage(data) {

        this.onmessage?.({
            data: JSON.stringify(data),
        });
    }


    // =====================================================
    // SIMULATE INVALID MESSAGE
    // =====================================================

    serverRawMessage(data) {

        this.onmessage?.({
            data,
        });
    }


    // =====================================================
    // SIMULATE TRANSPORT ERROR
    // =====================================================

    serverError() {

        this.onerror?.({
            type: "error",
        });
    }


    // =====================================================
    // SIMULATE SERVER CLOSE
    // =====================================================

    serverClose(
        code = 1006,
        reason = ""
    ) {

        this.readyState =
            MockWebSocket.CLOSED;

        this.onclose?.({
            code,
            reason,

            wasClean:
                code === 1000,
        });
    }
}


MockWebSocket.CONNECTING = 0;

MockWebSocket.OPEN = 1;

MockWebSocket.CLOSING = 2;

MockWebSocket.CLOSED = 3;

MockWebSocket.instances = [];


// =========================================================
// CREATE DEFERRED PROMISE
// =========================================================
//
// Used for pending session status requests.
//
// Allows tests to simulate responses that arrive
// after logout or authentication context changes.
//
// =========================================================

const createDeferred = () => {

    let resolve;
    let reject;

    const promise = new Promise(
        (resolvePromise, rejectPromise) => {

            resolve = resolvePromise;

            reject = rejectPromise;
        }
    );

    return {
        promise,
        resolve,
        reject,
    };
};


// =========================================================
// FLUSH ASYNC OPERATIONS
// =========================================================

const flushPromises = async () => {

    for (let index = 0; index < 6; index += 1) {

        await Promise.resolve();
    }
};


// =========================================================
// ADVANCE FAKE TIMERS
// =========================================================

const advanceTime = async (milliseconds) => {

    jest.advanceTimersByTime(
        milliseconds
    );

    await flushPromises();
};


// =========================================================
// CREATE SESSION FIXTURE
// =========================================================
//
// Uses the normalized SessionService response format.
//
// =========================================================

const createSession = ({
    user = USER_A,
    sessionId = SESSION_A,
    expiresIn = 180000,
} = {}) => ({

    sessionId,

    userId:
        String(user.id),

    isActive: true,

    isPrivileged: false,

    rememberMe: false,

    activityUpdated: false,

    localExpiresAt:
        Date.now() + expiresIn,

    localIdleExpiresAt:
        Date.now() + expiresIn,

    localAbsoluteExpiresAt:
        Date.now() + 600000,

    idleTimeoutSeconds: 180,

    absoluteTimeoutSeconds: 600,

    activityWriteIntervalSeconds: 30,
});


// =========================================================
// CREATE AUTHENTICATION STATE
// =========================================================

const createAuthState = ({
    user = USER_A,
    sessionId = SESSION_A,
    generation = 1,
    phase = "ready",
} = {}) => ({

    auth: {

        isLoggedIn: true,

        user,
    },

    session: {

        ownerId:
            String(user.id),

        generation,

        phase,

        session:
            createSession({
                user,
                sessionId,
            }),
    },
});


// =========================================================
// CREATE GUEST STATE
// =========================================================

const createGuestState = (
    generation = 0
) => ({

    auth: {

        isLoggedIn: false,

        user: null,
    },

    session: {

        ownerId: null,

        generation,

        phase: "idle",

        session: null,
    },
});


// =========================================================
// CREATE HTTP ERROR
// =========================================================

const createHttpError = (
    status,
    code
) => {

    const error = new Error(
        `HTTP ${status}`
    );

    error.isAxiosError = true;

    error.response = {

        status,

        data: {
            code,

            detail: code,
        },
    };

    return error;
};


// =========================================================
// CREATE NETWORK ERROR
// =========================================================

const createNetworkError = () => {

    const error = new Error(
        "Network Error"
    );

    error.code = "ERR_NETWORK";

    error.isAxiosError = true;

    return error;
};


// =========================================================
// MOCK REDUX STORE
// =========================================================
//
// Execute the actual notification middleware.
//
// The test reducer simulates authentication lifecycle
// changes without importing unrelated feature slices.
//
// Real notification action creators are preserved.
//
// =========================================================

const createTestStore = (
    initialState = createAuthState()
) => {

    let state = initialState;

    const next = jest.fn((action) => {

        switch (action.type) {

            // =============================================
            // TEST AUTHENTICATION CHANGE
            // =============================================

            case "test/setAuthState":

                state = action.payload;

                break;


            // =============================================
            // TEST SESSION PHASE CHANGE
            // =============================================

            case "test/setSessionPhase":

                state = {

                    ...state,

                    session: {

                        ...state.session,

                        phase: action.payload,
                    },
                };

                break;


            // =============================================
            // TEST SESSION ID CHANGE
            // =============================================

            case "test/setSessionId":

                state = {

                    ...state,

                    session: {

                        ...state.session,

                        session: {

                            ...state.session.session,

                            sessionId:
                                action.payload,
                        },
                    },
                };

                break;


            // =============================================
            // AUTH LOGOUT
            // =============================================

            case "auth/logoutUser":

                state = createGuestState(
                    state.session.generation + 1
                );

                break;


            default:

                break;
        }

        return action;
    });

    const store = {

        getState:
            () => state,

        dispatch: null,
    };

    const middleware =
        notificationMiddleware(store)(next);

    store.dispatch = jest.fn(
        (action) => middleware(action)
    );

    return {

        store,

        next,

        dispatch:
            store.dispatch,

        getState:
            store.getState,
    };
};


// =========================================================
// GET CURRENT MOCK SOCKET
// =========================================================

const getLatestSocket = () => {

    const instances =
        MockWebSocket.instances;

    return instances[
        instances.length - 1
    ];
};


// =========================================================
// TEST SUITE
// =========================================================

describe(
    "FSociety WebSocket Security Middleware",

    () => {

        let testStore;

        let getStatus;

        let logoutListener;

        let originalWebSocket;

        let online = true;

        let onlineSpy;


        // =================================================
        // TEST SETUP
        // =================================================

        beforeEach(() => {

            jest.useFakeTimers();

            originalWebSocket =
                global.WebSocket;

            global.WebSocket =
                MockWebSocket;

            MockWebSocket.instances = [];

            online = true;

            onlineSpy = jest.spyOn(
                navigator,
                "onLine",
                "get"
            ).mockImplementation(
                () => online
            );

            getStatus = jest.spyOn(
                SessionService,
                "getStatus"
            ).mockImplementation(
                async () => createSession()
            );

            logoutListener = jest.fn();

            window.addEventListener(
                "auth:logout",

                logoutListener
            );

            testStore =
                createTestStore();
        });


        // =================================================
        // TEST CLEANUP
        // =================================================

        afterEach(() => {

            testStore?.dispatch(
                disconnectWebSocket(true)
            );

            window.removeEventListener(
                "auth:logout",

                logoutListener
            );

            jest.clearAllTimers();

            jest.useRealTimers();

            onlineSpy?.mockRestore();

            jest.restoreAllMocks();

            global.WebSocket =
                originalWebSocket;

            MockWebSocket.instances = [];
        });


        // =================================================
        // CONNECT TEST HELPER
        // =================================================

        const connect = async () => {

            testStore.dispatch(
                connectWebSocket()
            );

            await flushPromises();

            return getLatestSocket();
        };


        // =================================================
        // OPEN CONNECTED SOCKET HELPER
        // =================================================

        const connectAndOpen = async () => {

            const socket =
                await connect();

            socket.serverOpen();

            return socket;
        };


        // =================================================
        // 1. GUEST CANNOT CONNECT
        // =================================================

        test(
            "does not connect for unauthenticated users",

            async () => {

                testStore =
                    createTestStore(
                        createGuestState()
                    );

                await connect();

                expect(getStatus)
                    .not.toHaveBeenCalled();

                expect(MockWebSocket.instances)
                    .toHaveLength(0);
            }
        );


        // =================================================
        // 2. SESSION PREFLIGHT IS REQUIRED
        // =================================================

        test(
            "waits for session validation before opening WebSocket",

            async () => {

                const deferred =
                    createDeferred();

                getStatus.mockReturnValueOnce(
                    deferred.promise
                );

                testStore.dispatch(
                    connectWebSocket()
                );

                expect(getStatus)
                    .toHaveBeenCalledTimes(1);

                expect(MockWebSocket.instances)
                    .toHaveLength(0);

                deferred.resolve(
                    createSession()
                );

                await flushPromises();

                expect(MockWebSocket.instances)
                    .toHaveLength(1);

                expect(getLatestSocket().url)
                    .toBe(WS_URL);
            }
        );


        // =================================================
        // 3. DUPLICATE CONNECT PREVENTION
        // =================================================

        test(
            "prevents duplicate session preflight and WebSocket connections",

            async () => {

                const deferred =
                    createDeferred();

                getStatus.mockReturnValueOnce(
                    deferred.promise
                );

                testStore.dispatch(
                    connectWebSocket()
                );

                testStore.dispatch(
                    connectWebSocket()
                );

                testStore.dispatch(
                    connectWebSocket()
                );

                expect(getStatus)
                    .toHaveBeenCalledTimes(1);

                deferred.resolve(
                    createSession()
                );

                await flushPromises();

                const socket =
                    getLatestSocket();

                socket.serverOpen();

                testStore.dispatch(
                    connectWebSocket()
                );

                expect(MockWebSocket.instances)
                    .toHaveLength(1);

                expect(getStatus)
                    .toHaveBeenCalledTimes(1);
            }
        );


        // =================================================
        // 4. NOTIFICATION PAYLOAD COMPATIBILITY
        // =================================================

        test(
            "processes initial and real-time notification messages",

            async () => {

                const socket =
                    await connectAndOpen();

                const notification = {
                    id: 101,

                    content_type: "info",

                    message: "Test notification",

                    created_at:
                        "2026-12-14T12:00:00Z",

                    is_read: false,

                    metadata: {
                        source: "session_test",
                    },

                    sender: {
                        id: 24,
                        username: "test_sender",
                    },

                    recipient: null,

                    object_id: null,
                };

                socket.serverMessage({

                    type: "initial_notifications",

                    notifications: [
                        notification,
                    ],
                });

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        wsConnected()
                    );

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        setNotifications([
                            notification,
                        ])
                    );

                socket.serverMessage({

                    type: "new_notification",

                    data: {

                        ...notification,

                        id: 102,
                    },
                });

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        addNotification({

                            ...notification,

                            id: 102,
                        })
                    );
            }
        );


        // =================================================
        // 5. OPTIMISTIC MARK-AS-READ
        // =================================================

        test(
            "preserves mark-one and mark-all notification actions",

            async () => {

                const socket =
                    await connectAndOpen();

                testStore.dispatch(
                    markNotificationAsRead(101)
                );

                expect(socket.send)
                    .toHaveBeenCalledWith(

                        JSON.stringify({
                            command: "mark_as_read",
                            action: "mark_as_read",
                            notification_id: 101,
                        })
                    );

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        markNotificationAsReadLocally(
                            101
                        )
                    );

                testStore.dispatch(
                    markAllNotificationsAsRead()
                );

                expect(socket.send)
                    .toHaveBeenCalledWith(

                        JSON.stringify({
                            command: "mark_all_as_read",
                            action: "mark_all_as_read",
                        })
                    );

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        markAllNotificationsAsReadLocally()
                    );
            }
        );


        // =================================================
        // 6. FAILED OPTIMISTIC ACTION RECOVERY
        // =================================================

        test(
            "requests server notification state after failed mark-as-read",

            async () => {

                const socket =
                    await connectAndOpen();

                socket.serverMessage({

                    action:
                        "mark_as_read_response",

                    notification_id: 101,

                    success: false,
                });

                expect(socket.send)
                    .toHaveBeenCalledWith(

                        JSON.stringify({

                            command:
                                "fetch_unread_notifications",

                            action:
                                "fetch_unread_notifications",
                        })
                    );
            }
        );


        // =================================================
        // 7. INVALID JSON IS IGNORED
        // =================================================

        test(
            "ignores malformed WebSocket messages",

            async () => {

                const socket =
                    await connectAndOpen();

                const warn = jest.spyOn(
                    console,
                    "warn"
                ).mockImplementation(
                    () => {}
                );

                testStore.next.mockClear();

                socket.serverRawMessage(
                    "{invalid-json"
                );

                socket.serverRawMessage(
                    "null"
                );

                socket.serverRawMessage(
                    "[]"
                );

                expect(testStore.next)
                    .not.toHaveBeenCalled();

                expect(logoutListener)
                    .not.toHaveBeenCalled();

                expect(warn)
                    .toHaveBeenCalledTimes(1);
            }
        );


        // =================================================
        // 8–9. AUTHENTICATION AND ABNORMAL CLOSE
        // =================================================

        test.each([
            4003,
            1006,
        ])(

            "revalidates the session before reconnecting after close code %s",

            async (closeCode) => {

                const socket =
                    await connectAndOpen();

                socket.serverClose(
                    closeCode
                );

                expect(logoutListener)
                    .not.toHaveBeenCalled();

                expect(getStatus)
                    .toHaveBeenCalledTimes(1);

                await advanceTime(1999);

                expect(MockWebSocket.instances)
                    .toHaveLength(1);

                await advanceTime(1);

                expect(getStatus)
                    .toHaveBeenCalledTimes(2);

                expect(MockWebSocket.instances)
                    .toHaveLength(2);

                expect(logoutListener)
                    .not.toHaveBeenCalled();
            }
        );


        // =================================================
        // 10. TEMPORARY NETWORK FAILURE
        // =================================================

        test(
            "retries temporary session preflight network failures",

            async () => {

                getStatus.mockRejectedValueOnce(
                    createNetworkError()
                );

                await connect();

                expect(MockWebSocket.instances)
                    .toHaveLength(0);

                expect(logoutListener)
                    .not.toHaveBeenCalled();

                await advanceTime(2000);

                expect(getStatus)
                    .toHaveBeenCalledTimes(2);

                expect(MockWebSocket.instances)
                    .toHaveLength(1);
            }
        );


        // =================================================
        // 11. CONFIRMED SESSION EXPIRATION
        // =================================================

        test(
            "stops reconnecting when the server confirms idle expiration",

            async () => {

                const socket =
                    await connectAndOpen();

                getStatus.mockRejectedValueOnce(

                    createHttpError(
                        401,
                        "session_idle_expired"
                    )
                );

                socket.serverClose(4003);

                await advanceTime(2000);

                expect(logoutListener)
                    .toHaveBeenCalledTimes(1);

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        clearNotifications()
                    );

                await advanceTime(120000);

                expect(MockWebSocket.instances)
                    .toHaveLength(1);

                expect(getStatus)
                    .toHaveBeenCalledTimes(2);
            }
        );


        // =================================================
        // 12. FORBIDDEN PREFLIGHT
        // =================================================

        test(
            "stops WebSocket connection without forcing logout on HTTP 403",

            async () => {

                getStatus.mockRejectedValueOnce(

                    createHttpError(
                        403,
                        "csrf_failed"
                    )
                );

                await connect();

                await advanceTime(120000);

                expect(MockWebSocket.instances)
                    .toHaveLength(0);

                expect(getStatus)
                    .toHaveBeenCalledTimes(1);

                expect(logoutListener)
                    .not.toHaveBeenCalled();
            }
        );


        // =================================================
        // 13. WRONG SESSION USER
        // =================================================

        test(
            "rejects a session belonging to another account",

            async () => {

                getStatus.mockResolvedValueOnce(

                    createSession({
                        user: USER_B,

                        sessionId: SESSION_B,
                    })
                );

                await connect();

                expect(MockWebSocket.instances)
                    .toHaveLength(0);

                expect(logoutListener)
                    .toHaveBeenCalledTimes(1);

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        clearNotifications()
                    );
            }
        );


        // =================================================
        // 14. LOGOUT DURING PENDING PREFLIGHT
        // =================================================

        test(
            "aborts pending preflight and ignores its late response after logout",

            async () => {

                const deferred =
                    createDeferred();

                getStatus.mockReturnValueOnce(
                    deferred.promise
                );

                testStore.dispatch(
                    connectWebSocket()
                );

                const requestOptions =
                    getStatus.mock.calls[0][0];

                expect(
                    requestOptions.signal.aborted
                ).toBe(false);

                testStore.dispatch({
                    type: "auth/logoutUser",
                });

                expect(
                    requestOptions.signal.aborted
                ).toBe(true);

                deferred.resolve(
                    createSession()
                );

                await flushPromises();

                expect(MockWebSocket.instances)
                    .toHaveLength(0);

                expect(logoutListener)
                    .not.toHaveBeenCalled();
            }
        );


        // =================================================
        // 15. ACCOUNT SWITCHING
        // =================================================

        test(
            "closes the old account socket and ignores stale callbacks",

            async () => {

                const oldSocket =
                    await connectAndOpen();

                const staleMessage =
                    oldSocket.onmessage;

                const staleClose =
                    oldSocket.onclose;

                getStatus.mockResolvedValueOnce(

                    createSession({
                        user: USER_B,
                        sessionId: SESSION_B,
                    })
                );

                testStore.dispatch({

                    type: "test/setAuthState",

                    payload: createAuthState({
                        user: USER_B,
                        sessionId: SESSION_B,
                        generation: 2,
                    }),
                });

                await flushPromises();

                expect(oldSocket.close)
                    .toHaveBeenCalledTimes(1);

                expect(MockWebSocket.instances)
                    .toHaveLength(2);

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        clearNotifications()
                    );

                const newSocket =
                    getLatestSocket();

                newSocket.serverOpen();

                testStore.next.mockClear();

                // Simulate callbacks that were already
                // queued before the old socket closed.

                staleMessage({

                    data: JSON.stringify({

                        type: "new_notification",

                        data: {
                            id: 999,
                            message: "Old account data",
                        },
                    }),
                });

                staleClose({
                    code: 4003,
                    reason: "Old session closed",
                });

                await advanceTime(30000);

                expect(testStore.next)
                    .not.toHaveBeenCalled();

                expect(MockWebSocket.instances)
                    .toHaveLength(2);

                expect(logoutListener)
                    .not.toHaveBeenCalled();
            }
        );


        // =================================================
        // 16. SAME-ACCOUNT RE-LOGIN
        // =================================================

        test(
            "creates a new WebSocket for a new session generation of the same user",

            async () => {

                const oldSocket =
                    await connectAndOpen();

                getStatus.mockResolvedValueOnce(

                    createSession({
                        user: USER_A,
                        sessionId: SESSION_C,
                    })
                );

                testStore.dispatch({

                    type: "test/setAuthState",

                    payload: createAuthState({

                        user: USER_A,

                        sessionId: SESSION_C,

                        generation: 2,
                    }),
                });

                await flushPromises();

                expect(oldSocket.close)
                    .toHaveBeenCalledTimes(1);

                expect(getStatus)
                    .toHaveBeenCalledTimes(2);

                expect(MockWebSocket.instances)
                    .toHaveLength(2);

                expect(logoutListener)
                    .not.toHaveBeenCalled();
            }
        );


        // =================================================
        // 17. LOGOUT CANCELS RECONNECT TIMER
        // =================================================

        test(
            "cancels scheduled reconnection after logout",

            async () => {

                const socket =
                    await connectAndOpen();

                socket.serverClose(1006);

                testStore.dispatch({
                    type: "auth/logoutUser",
                });

                await advanceTime(120000);

                window.dispatchEvent(
                    new Event("online")
                );

                await flushPromises();

                expect(MockWebSocket.instances)
                    .toHaveLength(1);

                expect(getStatus)
                    .toHaveBeenCalledTimes(1);

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        clearNotifications()
                    );
            }
        );


        // =================================================
        // 18. TERMINAL REDUX SESSION STATE
        // =================================================

        test(
            "closes the connection when Redux session becomes unauthorized",

            async () => {

                const socket =
                    await connectAndOpen();

                testStore.dispatch({

                    type: "test/setSessionPhase",

                    payload: "unauthorized",
                });

                expect(socket.close)
                    .toHaveBeenCalledTimes(1);

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        clearNotifications()
                    );

                await advanceTime(120000);

                expect(getStatus)
                    .toHaveBeenCalledTimes(1);
            }
        );


        // =================================================
        // 19. SESSION IDENTITY MISMATCH
        // =================================================

        test(
            "closes the socket when the current session ID changes unexpectedly",

            async () => {

                const socket =
                    await connectAndOpen();

                testStore.dispatch({

                    type: "test/setSessionId",

                    payload: SESSION_C,
                });

                expect(socket.close)
                    .toHaveBeenCalledTimes(1);

                expect(logoutListener)
                    .toHaveBeenCalledTimes(1);

                expect(testStore.next)
                    .toHaveBeenCalledWith(
                        clearNotifications()
                    );
            }
        );


        // =================================================
        // 20. OFFLINE AND ONLINE RECOVERY
        // =================================================

        test(
            "waits for network recovery before reconnecting",

            async () => {

                online = false;

                await connect();

                expect(getStatus)
                    .not.toHaveBeenCalled();

                expect(MockWebSocket.instances)
                    .toHaveLength(0);

                online = true;

                window.dispatchEvent(
                    new Event("online")
                );

                await flushPromises();

                expect(getStatus)
                    .toHaveBeenCalledTimes(1);

                expect(MockWebSocket.instances)
                    .toHaveLength(1);

                expect(logoutListener)
                    .not.toHaveBeenCalled();
            }
        );


        // =================================================
        // 21. MAXIMUM RECONNECT ATTEMPTS
        // =================================================

        test(
            "limits unstable connections to eight automatic reconnect attempts",

            async () => {

                await connect();

                for (
                    const delay of RECONNECT_DELAYS
                ) {

                    getLatestSocket()
                        .serverClose(1006);

                    await advanceTime(delay);
                }

                // Close the eighth reconnect attempt.

                getLatestSocket()
                    .serverClose(1006);

                await advanceTime(120000);

                // Initial connection + 8 reconnects.

                expect(MockWebSocket.instances)
                    .toHaveLength(9);

                expect(getStatus)
                    .toHaveBeenCalledTimes(9);

                expect(testStore.next)
                    .toHaveBeenCalledWith(

                        wsDisconnected(
                            "WebSocket qayta ulanish limiti tugadi."
                        )
                    );

                expect(logoutListener)
                    .not.toHaveBeenCalled();
            }
        );


        // =================================================
        // 22. CONNECTION TIMEOUT
        // =================================================

        test(
            "closes a stuck handshake and schedules safe reconnection",

            async () => {

                const socket =
                    await connect();

                expect(socket.readyState)
                    .toBe(
                        MockWebSocket.CONNECTING
                    );

                await advanceTime(15000);

                expect(socket.close)
                    .toHaveBeenCalledWith(

                        1000,

                        "Connection timeout."
                    );

                expect(MockWebSocket.instances)
                    .toHaveLength(1);

                await advanceTime(2000);

                expect(MockWebSocket.instances)
                    .toHaveLength(2);

                expect(getStatus)
                    .toHaveBeenCalledTimes(2);

                expect(logoutListener)
                    .not.toHaveBeenCalled();
            }
        );


        // =================================================
        // 23. NORMAL CONNECTION CLOSE
        // =================================================

        test(
            "does not reconnect after a normal intentional closure",

            async () => {

                const socket =
                    await connectAndOpen();

                socket.serverClose(
                    1000,
                    "Normal closure"
                );

                await advanceTime(120000);

                expect(MockWebSocket.instances)
                    .toHaveLength(1);

                expect(getStatus)
                    .toHaveBeenCalledTimes(1);

                expect(logoutListener)
                    .not.toHaveBeenCalled();
            }
        );
    }
);

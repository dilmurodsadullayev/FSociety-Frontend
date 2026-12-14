
// src/middleware/notificationMiddleware.js

import {
    wsConnected,
    wsDisconnected,
    setNotifications,
    addNotification,
    setLoading,
    clearNotifications,
    markNotificationAsReadLocally,
    markAllNotificationsAsReadLocally,
} from "../features/notificationSlice";

import {
    API_URL,
    WS_URL,
} from "../services/config";

import SessionService, {
    normalizeSessionUserId,
    normalizeSessionError,
} from "../services/sessions/sessionService";


// =========================================================
// ACTION TYPES
// =========================================================

const CONNECT_WS =
    "notifications/connectWebSocket";

const DISCONNECT_WS =
    "notifications/disconnectWebSocket";

const MARK_ONE =
    "notifications/markNotificationAsRead";

const MARK_ALL =
    "notifications/markAllNotificationsAsRead";


// =========================================================
// ACTION CREATORS
// =========================================================

export const connectWebSocket = () => ({
    type: CONNECT_WS,
});

export const disconnectWebSocket = (
    shouldClear = false
) => ({
    type: DISCONNECT_WS,

    payload: {
        shouldClear,
    },
});

export const markNotificationAsRead = (id) => ({
    type: MARK_ONE,

    payload: {
        notification_id: id,
    },
});

export const markAllNotificationsAsRead = () => ({
    type: MARK_ALL,
});


// =========================================================
// WEBSOCKET CONFIGURATION
// =========================================================

const MAX_RECONNECT_ATTEMPTS = 8;

const INITIAL_RECONNECT_DELAY = 2000;

const MAX_RECONNECT_DELAY = 30000;

const CONNECTION_TIMEOUT = 15000;

const STABLE_CONNECTION_DURATION = 30000;


// =========================================================
// TERMINAL SESSION STATES
// =========================================================

const TERMINAL_SESSION_PHASES = new Set([
    "unauthorized",
    "session_changed",
]);

const TERMINAL_SESSION_CODES = new Set([
    "session_invalid",
    "session_revoked",
    "session_expired",
    "session_idle_expired",
    "session_user_inactive",
    "session_token_invalid",
    "session_refresh_mismatch",
    "refresh_token_missing",
]);


// =========================================================
// WEBSOCKET CLOSE CODES
// =========================================================

const WS_NORMAL_CLOSE = 1000;

const WS_MANUAL_CLOSE = 4000;

const WS_AUTHENTICATION_FAILED = 4003;

const WS_ABNORMAL_CLOSE = 1006;


// =========================================================
// COMMON HELPERS
// =========================================================

const idFrom = (value) =>
    value?.id ??
    value?.notification_id ??
    value?.pk;

const isBrowserOnline = () =>
    typeof navigator === "undefined" ||
    navigator.onLine !== false;


// =========================================================
// WEBSOCKET URL
// =========================================================
//
// Explicit WS_URL has priority.
//
// Otherwise use the configured backend API origin.
//
// Avoid localhost / 127.0.0.1 cookie mismatches.
//
// =========================================================

const getWebSocketUrl = () => {

    if (WS_URL) {
        return WS_URL;
    }

    if (
        typeof API_URL === "string" &&
        /^https?:\/\//i.test(API_URL)
    ) {

        const backendUrl = new URL(API_URL);

        const protocol =
            backendUrl.protocol === "https:"
                ? "wss:"
                : "ws:";

        return (
            `${protocol}//${backendUrl.host}` +
            "/ws/notifications/"
        );
    }

    const protocol =
        window.location.protocol === "https:"
            ? "wss"
            : "ws";

    const local = [
        "localhost",
        "127.0.0.1",
    ].includes(
        window.location.hostname
    );

    const host = local

        ? `${window.location.hostname}:8000`

        : window.location.host;

    return (
        `${protocol}://${host}/ws/notifications/`
    );
};


// =========================================================
// SAFE JSON PARSER
// =========================================================

const safeJsonParse = (raw) => {

    try {

        const value = JSON.parse(raw);

        if (
            !value ||
            typeof value !== "object" ||
            Array.isArray(value)
        ) {

            return null;
        }

        return value;

    } catch {

        console.warn(
            "Notification WebSocket: invalid JSON."
        );

        return null;
    }
};


// =========================================================
// NORMALIZE NOTIFICATION
// =========================================================
//
// Preserve existing backend payload fields.
//
// Supports:
//
// - notification_data
// - notification
// - data
// - legacy flat notifications
//
// =========================================================

const normalizeNotification = (payload) => {

    if (
        !payload ||
        typeof payload !== "object"
    ) {

        return null;
    }

    const raw =
        payload.notification_data ??
        payload.notification ??
        payload.data ??
        payload;

    if (
        !raw ||
        typeof raw !== "object" ||
        !idFrom(raw)
    ) {

        return null;
    }

    return {

        ...raw,

        id:
            idFrom(raw),

        sender:
            raw.sender ?? null,

        recipient:
            raw.recipient ?? null,

        content_type:
            raw.content_type ??
            raw.notification_type ??
            raw.type ??
            "info",

        object_id:
            raw.object_id ?? null,

        message:
            raw.message ??
            raw.text ??
            raw.body ??
            "",

        created_at:
            raw.created_at ??
            new Date().toISOString(),

        is_read:
            Boolean(raw.is_read),
    };
};


const normalizeNotifications = (values) => {

    return (
        Array.isArray(values)
            ? values
            : []
    )
        .map(normalizeNotification)
        .filter(Boolean);
};


// =========================================================
// AUTHENTICATION CONTEXT
// =========================================================
//
// WebSocket connections belong to a specific
// authenticated user and session generation.
//
// A successful login creates a new generation,
// even when the same user logs in again.
//
// =========================================================

const getAuthContext = (state) => {

    if (
        state.auth?.isLoggedIn !== true
    ) {

        return null;
    }

    const userId = normalizeSessionUserId(
        state.auth?.user?.id
    );

    const sessionState = state.session;

    if (
        !userId ||
        !sessionState ||
        sessionState.ownerId !== userId ||
        !Number.isSafeInteger(
            sessionState.generation
        ) ||
        TERMINAL_SESSION_PHASES.has(
            sessionState.phase
        )
    ) {

        return null;
    }

    return {

        userId,

        generation:
            sessionState.generation,
    };
};


const isSameContext = (first, second) => {

    if (!first || !second) {
        return first === second;
    }

    return (

        first.userId === second.userId &&

        first.generation === second.generation
    );
};


// =========================================================
// NOTIFICATION MIDDLEWARE
// =========================================================

const notificationMiddleware = (store) => {

    // =====================================================
    // CONNECTION STATE
    // =====================================================

    let websocket = null;

    let reconnectTimer = null;

    let connectionTimer = null;

    let reconnectAttempts = 0;

    let preflightRequest = null;

    let connectionEnabled = false;

    let connectionContext = null;

    let boundSessionId = null;

    let connectionGeneration = 0;

    let onlineListenerAttached = false;


    // =====================================================
    // READ CURRENT CONTEXT
    // =====================================================

    const getCurrentContext = () => {

        return getAuthContext(
            store.getState()
        );
    };


    const getCurrentSessionId = () => {

        return (
            store.getState().session
                ?.session?.sessionId ?? null
        );
    };


    // =====================================================
    // CHECK CURRENT CONNECTION GENERATION
    // =====================================================

    const isCurrentGeneration = (
        generation,
        context
    ) => {

        if (
            !connectionEnabled ||
            generation !== connectionGeneration ||
            !isSameContext(
                connectionContext,
                context
            ) ||
            !isSameContext(
                getCurrentContext(),
                context
            )
        ) {

            return false;
        }

        const currentSessionId =
            getCurrentSessionId();

        if (
            boundSessionId &&
            currentSessionId &&
            boundSessionId !== currentSessionId
        ) {

            return false;
        }

        return true;
    };


    // =====================================================
    // SOCKET STATUS
    // =====================================================

    const isOpen = (socket) => {

        return (

            typeof WebSocket !== "undefined" &&

            socket?.readyState === WebSocket.OPEN
        );
    };


    const isConnecting = (socket) => {

        return (

            typeof WebSocket !== "undefined" &&

            socket?.readyState ===
                WebSocket.CONNECTING
        );
    };


    // =====================================================
    // CANCEL RECONNECT TIMER
    // =====================================================

    const cancelReconnect = () => {

        if (reconnectTimer !== null) {

            clearTimeout(
                reconnectTimer
            );

            reconnectTimer = null;
        }
    };


    // =====================================================
    // CANCEL CONNECTION TIMEOUT
    // =====================================================

    const cancelConnectionTimeout = () => {

        if (connectionTimer !== null) {

            clearTimeout(
                connectionTimer
            );

            connectionTimer = null;
        }
    };


    // =====================================================
    // CANCEL SESSION PREFLIGHT
    // =====================================================

    const cancelPreflight = () => {

        const request = preflightRequest;

        preflightRequest = null;

        if (request) {

            request.controller.abort();
        }
    };


    // =====================================================
    // DETACH SOCKET CALLBACKS
    // =====================================================

    const detachSocket = (socket) => {

        if (!socket) {
            return;
        }

        socket.onopen = null;

        socket.onmessage = null;

        socket.onerror = null;

        socket.onclose = null;
    };


    // =====================================================
    // CLOSE SOCKET TRANSPORT
    // =====================================================

    const closeSocketTransport = (
        socket,
        reason = "Client disconnected."
    ) => {

        if (!socket) {
            return;
        }

        detachSocket(socket);

        if (
            isOpen(socket) ||
            isConnecting(socket)
        ) {

            try {

                socket.close(
                    WS_NORMAL_CLOSE,
                    reason
                );

            } catch {

                // Browser may already be closing
                // the WebSocket connection.
            }
        }
    };


    // =====================================================
    // REMOVE ONLINE LISTENER
    // =====================================================

    const removeOnlineListener = () => {

        if (
            !onlineListenerAttached ||
            typeof window === "undefined"
        ) {

            return;
        }

        window.removeEventListener(
            "online",
            handleOnline
        );

        onlineListenerAttached = false;
    };


    // =====================================================
    // ATTACH ONLINE LISTENER
    // =====================================================

    const attachOnlineListener = () => {

        if (
            onlineListenerAttached ||
            typeof window === "undefined"
        ) {

            return;
        }

        window.addEventListener(
            "online",
            handleOnline
        );

        onlineListenerAttached = true;
    };


    // =====================================================
    // STOP CONNECTION LIFECYCLE
    // =====================================================
    //
    // Invalidate all pending asynchronous operations
    // before closing the transport.
    //
    // Old account callbacks must not update Redux.
    //
    // =====================================================

    const closeCurrentSocket = (
        shouldClear = false,
        errorMessage = null
    ) => {

        connectionEnabled = false;

        connectionGeneration += 1;

        connectionContext = null;

        boundSessionId = null;

        reconnectAttempts = 0;

        cancelReconnect();

        cancelConnectionTimeout();

        cancelPreflight();

        removeOnlineListener();

        const oldSocket = websocket;

        websocket = null;

        closeSocketTransport(
            oldSocket
        );

        if (shouldClear) {

            store.dispatch(
                clearNotifications()
            );
        }

        store.dispatch(
            wsDisconnected(
                errorMessage
            )
        );
    };


    // =====================================================
    // FORCE LOCAL SESSION CLEANUP
    // =====================================================
    //
    // Only used when the server confirms an invalid
    // session or the authenticated identity changes.
    //
    // A raw WebSocket close code is not enough.
    //
    // Existing App.js handles auth:logout.
    //
    // =====================================================

    const notifyInvalidSession = (
        generation,
        context
    ) => {

        if (
            !isCurrentGeneration(
                generation,
                context
            )
        ) {

            return;
        }

        closeCurrentSocket(true);

        if (typeof window !== "undefined") {

            window.dispatchEvent(
                new Event("auth:logout")
            );
        }
    };


    // =====================================================
    // SEND WEBSOCKET MESSAGE
    // =====================================================

    const send = (message) => {

        if (
            !isCurrentGeneration(
                connectionGeneration,
                connectionContext
            ) ||
            !isOpen(websocket)
        ) {

            return false;
        }

        try {

            websocket.send(
                JSON.stringify(message)
            );

            return true;

        } catch {

            console.warn(
                "Notification WebSocket send failed."
            );

            return false;
        }
    };


    // =====================================================
    // REQUEST NOTIFICATION LIST
    // =====================================================
    //
    // Used to restore server truth after failed
    // optimistic notification actions.
    //
    // The backend sends initial_notifications
    // automatically on successful connection.
    //
    // =====================================================

    const requestList = () => {

        return send({

            command:
                "fetch_unread_notifications",

            action:
                "fetch_unread_notifications",
        });
    };


    // =====================================================
    // SCHEDULE RECONNECT
    // =====================================================
    //
    // Exponential backoff:
    //
    // 2s, 4s, 8s, 16s, 30s, 30s, 30s, 30s.
    //
    // Reconnect always performs session preflight
    // before opening another WebSocket.
    //
    // =====================================================

    const scheduleReconnect = () => {

        if (
            !isCurrentGeneration(
                connectionGeneration,
                connectionContext
            )
        ) {

            return;
        }

        if (
            reconnectTimer !== null ||
            !isBrowserOnline()
        ) {

            return;
        }

        if (
            reconnectAttempts >=
            MAX_RECONNECT_ATTEMPTS
        ) {

            store.dispatch(
                wsDisconnected(
                    "WebSocket qayta ulanish limiti tugadi."
                )
            );

            return;
        }

        const generation =
            connectionGeneration;

        const context =
            connectionContext;

        const delay = Math.min(

            INITIAL_RECONNECT_DELAY *
                (2 ** reconnectAttempts),

            MAX_RECONNECT_DELAY
        );

        reconnectAttempts += 1;

        reconnectTimer = setTimeout(
            () => {

                reconnectTimer = null;

                if (
                    !isCurrentGeneration(
                        generation,
                        context
                    )
                ) {

                    return;
                }

                void connectInternal();

            },
            delay
        );
    };


    // =====================================================
    // NETWORK RECOVERY
    // =====================================================
    //
    // When the browser returns online, allow a new
    // bounded reconnect sequence.
    //
    // No automatic reconnect after logout.
    //
    // =====================================================

    function handleOnline() {

        if (
            !isCurrentGeneration(
                connectionGeneration,
                connectionContext
            )
        ) {

            return;
        }

        if (
            isOpen(websocket) ||
            isConnecting(websocket) ||
            preflightRequest
        ) {

            return;
        }

        cancelReconnect();

        reconnectAttempts = 0;

        void connectInternal();
    }


    // =====================================================
    // HANDLE INCOMING MESSAGE
    // =====================================================

    const handleMessage = (message) => {

        const kind = message?.type;

        const command = message?.command;

        const action = message?.action;


        // =================================================
        // INITIAL NOTIFICATIONS
        // =================================================

        if (
            kind === "initial_notifications" ||
            kind === "unread_notifications" ||
            command === "unread_notifications"
        ) {

            store.dispatch(
                setNotifications(
                    normalizeNotifications(
                        message.notifications
                    )
                )
            );

            return;
        }


        // =================================================
        // READ STATUS UPDATE
        // =================================================

        if (kind === "read_status_update") {

            if (
                message.mark_all &&
                message.is_read
            ) {

                store.dispatch(
                    markAllNotificationsAsReadLocally()
                );

            } else if (
                message.is_read &&
                message.notification_id != null
            ) {

                store.dispatch(
                    markNotificationAsReadLocally(
                        message.notification_id
                    )
                );
            }

            return;
        }


        // =================================================
        // MARK ONE — SERVER RESPONSE
        // =================================================

        if (
            kind === "notification_marked_as_read" ||

            kind === "mark_as_read_success" ||

            command === "mark_as_read_success" ||

            action === "mark_as_read_response" ||

            (
                command === "mark_as_read" &&
                message.status === "success"
            )
        ) {

            if (message.success === false) {

                requestList();

            } else {

                const id =

                    message.notification_id ??

                    message.id ??

                    message.notification?.id ??

                    message.data?.id;

                if (id != null) {

                    store.dispatch(
                        markNotificationAsReadLocally(
                            id
                        )
                    );
                }
            }

            return;
        }


        // =================================================
        // MARK ALL — SERVER RESPONSE
        // =================================================

        if (
            kind ===
                "all_notifications_marked_as_read" ||

            kind ===
                "mark_all_as_read_success" ||

            command ===
                "mark_all_as_read_success" ||

            action ===
                "mark_all_as_read_response" ||

            (
                command === "mark_all_as_read" &&
                message.status === "success"
            )
        ) {

            if (message.success === false) {

                requestList();

            } else {

                store.dispatch(
                    markAllNotificationsAsReadLocally()
                );
            }

            return;
        }


        // =================================================
        // NEW REAL-TIME NOTIFICATION
        // =================================================

        if (
            kind === "new_notification" ||

            message.notification_data ||

            message.notification
        ) {

            const normalized =
                normalizeNotification(
                    message
                );

            if (normalized) {

                store.dispatch(
                    addNotification(
                        normalized
                    )
                );
            }

            return;
        }


        // =================================================
        // LEGACY FLAT NOTIFICATION
        // =================================================

        if (
            message.content_type &&
            idFrom(message)
        ) {

            const normalized =
                normalizeNotification(
                    message
                );

            if (normalized) {

                store.dispatch(
                    addNotification(
                        normalized
                    )
                );
            }
        }
    };


    // =====================================================
    // HANDLE SESSION PREFLIGHT FAILURE
    // =====================================================

    const handlePreflightError = (
        error,
        generation,
        context
    ) => {

        if (
            !isCurrentGeneration(
                generation,
                context
            )
        ) {

            return;
        }

        const normalized =
            normalizeSessionError(
                error
            );


        // =================================================
        // CANCELLED REQUEST
        // =================================================

        if (
            normalized.kind === "cancelled"
        ) {

            store.dispatch(
                wsDisconnected(null)
            );

            return;
        }


        // =================================================
        // SESSION IDENTITY CHANGED
        // =================================================

        if (
            normalized.kind === "session_changed" ||

            normalized.code === "session_changed"
        ) {

            notifyInvalidSession(
                generation,
                context
            );

            return;
        }


        // =================================================
        // CONFIRMED INVALID SERVER SESSION
        // =================================================

        if (
            normalized.status === 401 &&

            TERMINAL_SESSION_CODES.has(
                normalized.code
            )
        ) {

            notifyInvalidSession(
                generation,
                context
            );

            return;
        }


        // =================================================
        // UNCONFIRMED AUTHENTICATION FAILURE
        // =================================================
        //
        // Stop opening WebSockets, but do not
        // force logout based on an ambiguous error.
        //
        // Axios and SessionActivityController remain
        // responsible for authentication state.
        //
        // =================================================

        if (
            normalized.status === 401 ||

            normalized.status === 403 ||

            normalized.kind === "unauthorized" ||

            normalized.kind === "forbidden"
        ) {

            closeCurrentSocket(

                false,

                "WebSocket sessiyasini tasdiqlab bo‘lmadi."
            );

            return;
        }


        // =================================================
        // TEMPORARY NETWORK OR SERVER FAILURE
        // =================================================

        store.dispatch(
            wsDisconnected(
                normalized.message ||

                "WebSocket sessiyasini tekshirishda xatolik."
            )
        );

        if (normalized.retryable) {

            scheduleReconnect();

            return;
        }

        closeCurrentSocket(

            false,

            normalized.message ||

            "WebSocket ulanishi to‘xtatildi."
        );
    };


    // =====================================================
    // CREATE WEBSOCKET TRANSPORT
    // =====================================================
    //
    // Called only after successful HTTP session
    // preflight.
    //
    // The actual WebSocket handshake is still
    // independently validated by Django.
    //
    // =====================================================

    const openSocket = (
        generation,
        context
    ) => {

        if (
            !isCurrentGeneration(
                generation,
                context
            )
        ) {

            return;
        }

        if (
            isOpen(websocket) ||
            isConnecting(websocket)
        ) {

            return;
        }

        let socket;

        try {

            socket = new WebSocket(
                getWebSocketUrl()
            );

        } catch {

            store.dispatch(
                wsDisconnected(
                    "WebSocket ulanishini yaratib bo‘lmadi."
                )
            );

            scheduleReconnect();

            return;
        }

        websocket = socket;

        let openedAt = null;

        let socketHadError = false;


        // =================================================
        // VERIFY SOCKET IDENTITY
        // =================================================

        const isCurrent = () => {

            return (

                websocket === socket &&

                isCurrentGeneration(
                    generation,
                    context
                )
            );
        };


        // =================================================
        // CONNECTION TIMEOUT
        // =================================================

        cancelConnectionTimeout();

        connectionTimer = setTimeout(
            () => {

                connectionTimer = null;

                if (
                    !isCurrent() ||
                    !isConnecting(socket)
                ) {

                    return;
                }

                websocket = null;

                closeSocketTransport(
                    socket,

                    "Connection timeout."
                );

                store.dispatch(
                    wsDisconnected(
                        "WebSocket ulanish vaqti tugadi."
                    )
                );

                scheduleReconnect();

            },
            CONNECTION_TIMEOUT
        );


        // =================================================
        // ON OPEN
        // =================================================

        socket.onopen = () => {

            if (!isCurrent()) {

                closeSocketTransport(
                    socket
                );

                return;
            }

            openedAt = Date.now();

            cancelConnectionTimeout();

            cancelReconnect();

            // Do not reset reconnectAttempts immediately.
            //
            // An unstable server could repeatedly open
            // and close connections, creating an endless
            // reconnect loop.

            store.dispatch(
                wsConnected()
            );

            // Django automatically sends the initial
            // notification list.
        };


        // =================================================
        // ON MESSAGE
        // =================================================

        socket.onmessage = (event) => {

            if (!isCurrent()) {

                return;
            }

            const message =
                safeJsonParse(
                    event.data
                );

            if (message) {

                handleMessage(
                    message
                );
            }
        };


        // =================================================
        // ON ERROR
        // =================================================

        socket.onerror = () => {

            if (!isCurrent()) {

                return;
            }

            socketHadError = true;

            store.dispatch(
                wsDisconnected(
                    "WebSocket ulanishida xatolik yuz berdi."
                )
            );

            // Do not force logout here.
            //
            // Let the browser deliver its close event.
            //
            // A failed handshake is often reported
            // as close code 1006.
        };


        // =================================================
        // ON CLOSE
        // =================================================

        socket.onclose = (event) => {

            if (!isCurrent()) {

                return;
            }

            cancelConnectionTimeout();

            websocket = null;

            detachSocket(
                socket
            );

            const closeCode =
                event.code;

            const stableConnection = (

                openedAt !== null &&

                Date.now() - openedAt >=
                    STABLE_CONNECTION_DURATION
            );

            if (stableConnection) {

                reconnectAttempts = 0;
            }

            store.dispatch(
                wsDisconnected(

                    event.reason ||

                    `Disconnected: ${closeCode}`
                )
            );


            // =============================================
            // NORMAL / INTENTIONAL SERVER CLOSE
            // =============================================

            if (
                closeCode === WS_NORMAL_CLOSE ||

                closeCode === WS_MANUAL_CLOSE
            ) {

                closeCurrentSocket(false);

                return;
            }


            // =============================================
            // AUTHENTICATION / ABNORMAL CLOSURE
            // =============================================
            //
            // 4003 can mean an invalid session.
            //
            // 1006 can mean a failed handshake,
            // network failure or origin rejection.
            //
            // Neither code independently confirms
            // that the HTTP session has expired.
            //
            // Reconnect performs HTTP session preflight.
            //
            // =============================================

            if (
                closeCode ===
                    WS_AUTHENTICATION_FAILED ||

                closeCode ===
                    WS_ABNORMAL_CLOSE
            ) {

                scheduleReconnect();

                return;
            }


            // =============================================
            // SERVER RESTART / TRANSPORT FAILURE
            // =============================================

            if (
                socketHadError ||

                closeCode === 1001 ||

                closeCode === 1011 ||

                closeCode === 1012 ||

                closeCode === 1013
            ) {

                scheduleReconnect();

                return;
            }


            // =============================================
            // OTHER CLOSE CODES
            // =============================================

            scheduleReconnect();
        };
    };


    // =====================================================
    // CONNECT INTERNAL
    // =====================================================
    //
    // Every new WebSocket connection performs a
    // read-only session status request first.
    //
    // Axios handles refresh-token rotation.
    //
    // No direct refresh request is sent here.
    //
    // Session status does not extend idle timeout.
    //
    // =====================================================

    async function connectInternal() {

        const context =
            connectionContext;

        const generation =
            connectionGeneration;

        if (
            !isCurrentGeneration(
                generation,
                context
            )
        ) {

            return;
        }

        if (
            typeof WebSocket === "undefined" ||
            typeof window === "undefined"
        ) {

            return;
        }

        if (
            !isBrowserOnline()
        ) {

            store.dispatch(
                wsDisconnected(null)
            );

            return;
        }

        if (
            isOpen(websocket) ||

            isConnecting(websocket) ||

            preflightRequest
        ) {

            return;
        }

        cancelReconnect();


        // =================================================
        // CREATE SINGLE-FLIGHT PREFLIGHT REQUEST
        // =================================================

        const request = {

            controller:
                new AbortController(),

            generation,

            context,
        };

        preflightRequest = request;

        store.dispatch(
            setLoading(true)
        );

        try {

            // =============================================
            // READ SERVER-SIDE SESSION STATUS
            // =============================================

            const session =
                await SessionService.getStatus({

                    signal:
                        request.controller.signal,
                });


            // =============================================
            // REJECT STALE PREFLIGHT RESPONSES
            // =============================================

            if (
                preflightRequest !== request ||

                request.controller.signal.aborted ||

                !isCurrentGeneration(
                    generation,
                    context
                )
            ) {

                return;
            }


            // =============================================
            // VALIDATE SESSION USER
            // =============================================

            if (
                session.isActive !== true ||

                session.userId !== context.userId ||

                !session.sessionId
            ) {

                notifyInvalidSession(
                    generation,
                    context
                );

                return;
            }


            // =============================================
            // VALIDATE SESSION IDENTITY
            // =============================================

            const expectedSessionId =

                boundSessionId ??

                getCurrentSessionId();

            if (
                expectedSessionId &&

                session.sessionId !== expectedSessionId
            ) {

                notifyInvalidSession(
                    generation,
                    context
                );

                return;
            }

            boundSessionId =
                session.sessionId;


            // =============================================
            // CHECK LOCAL EXPIRATION ESTIMATE
            // =============================================
            //
            // A response can arrive close to expiration.
            //
            // Do not open a new socket using metadata
            // that is already locally expired.
            //
            // The backend remains authoritative.
            //
            // =============================================

            if (
                Number.isFinite(
                    session.localExpiresAt
                ) &&

                Date.now() >= session.localExpiresAt
            ) {

                store.dispatch(
                    wsDisconnected(
                        "WebSocket sessiyasi qayta tekshiriladi."
                    )
                );

                scheduleReconnect();

                return;
            }


            // =============================================
            // OPEN VALIDATED CONNECTION
            // =============================================

            preflightRequest = null;

            openSocket(
                generation,
                context
            );

        } catch (error) {

            if (
                request.controller.signal.aborted ||

                !isCurrentGeneration(
                    generation,
                    context
                )
            ) {

                return;
            }

            handlePreflightError(

                error,

                generation,

                context
            );

        } finally {

            if (
                preflightRequest === request
            ) {

                preflightRequest = null;
            }
        }
    }


    // =====================================================
    // START CONNECTION LIFECYCLE
    // =====================================================

    const startConnection = (
        context = getCurrentContext()
    ) => {

        if (!context) {

            return;
        }

        // =============================================
        // EXISTING AUTHENTICATION CONTEXT
        // =============================================

        if (
            connectionEnabled &&

            isSameContext(
                connectionContext,
                context
            )
        ) {

            if (
                isOpen(websocket) ||

                isConnecting(websocket) ||

                preflightRequest ||

                reconnectTimer !== null
            ) {

                return;
            }

            // Explicit CONNECT_WS may restart a
            // previously exhausted reconnect sequence.

            reconnectAttempts = 0;

            void connectInternal();

            return;
        }


        // =============================================
        // NEW AUTHENTICATION GENERATION
        // =============================================

        if (
            connectionEnabled ||
            connectionContext ||
            websocket ||
            preflightRequest
        ) {

            closeCurrentSocket(true);
        }

        connectionGeneration += 1;

        connectionEnabled = true;

        connectionContext = context;

        boundSessionId =
            getCurrentSessionId();

        reconnectAttempts = 0;

        attachOnlineListener();

        void connectInternal();
    };


    // =====================================================
    // REDUX AUTHENTICATION LIFECYCLE
    // =====================================================
    //
    // Detect:
    //
    // - Login.
    // - Logout.
    // - Account switching.
    // - Same-account re-login.
    // - Session generation changes.
    // - Terminal session states.
    //
    // Runs after the root reducer so that it sees
    // the latest authentication and session state.
    //
    // =====================================================

    const reconcileAuthContext = (
        previousContext,
        nextContext
    ) => {

        if (
            isSameContext(
                previousContext,
                nextContext
            )
        ) {

            return;
        }

        // Clear notifications belonging to the old
        // authentication context.

        closeCurrentSocket(true);

        if (nextContext) {

            startConnection(
                nextContext
            );
        }
    };


    // =====================================================
    // REDUX MIDDLEWARE HANDLER
    // =====================================================

    return (next) => (action) => {

        const previousContext =
            getCurrentContext();

        // Allow all reducers and other middleware
        // to process the action first.

        const result = next(action);

        const nextContext =
            getCurrentContext();


        // =================================================
        // EXPLICIT LOGOUT
        // =================================================

        if (
            action.type === "auth/logoutUser"
        ) {

            closeCurrentSocket(true);

            return result;
        }


        // =================================================
        // AUTH CONTEXT CHANGE
        // =================================================

        reconcileAuthContext(

            previousContext,

            nextContext
        );


        // =================================================
        // SESSION IDENTITY CONSISTENCY
        // =================================================

        const currentSessionId =
            getCurrentSessionId();

        if (
            connectionEnabled &&

            boundSessionId &&

            currentSessionId &&

            currentSessionId !== boundSessionId
        ) {

            closeCurrentSocket(true);

            if (typeof window !== "undefined") {

                window.dispatchEvent(
                    new Event("auth:logout")
                );
            }

            return result;
        }


        // =================================================
        // NOTIFICATION ACTIONS
        // =================================================

        switch (action.type) {

            // =============================================
            // CONNECT WEBSOCKET
            // =============================================

            case CONNECT_WS: {

                startConnection();

                break;
            }


            // =============================================
            // DISCONNECT WEBSOCKET
            // =============================================

            case DISCONNECT_WS: {

                closeCurrentSocket(

                    Boolean(
                        action.payload?.shouldClear
                    )
                );

                break;
            }


            // =============================================
            // MARK ONE AS READ
            // =============================================

            case MARK_ONE: {

                const id =
                    action.payload?.notification_id;

                if (id == null) {

                    break;
                }

                const sent = send({

                    command:
                        "mark_as_read",

                    action:
                        "mark_as_read",

                    notification_id:
                        id,
                });

                if (sent) {

                    store.dispatch(
                        markNotificationAsReadLocally(
                            id
                        )
                    );
                }

                break;
            }


            // =============================================
            // MARK ALL AS READ
            // =============================================

            case MARK_ALL: {

                const sent = send({

                    command:
                        "mark_all_as_read",

                    action:
                        "mark_all_as_read",
                });

                if (sent) {

                    store.dispatch(
                        markAllNotificationsAsReadLocally()
                    );
                }

                break;
            }


            // =============================================
            // OTHER ACTIONS
            // =============================================

            default:

                break;
        }

        return result;
    };
};


// =========================================================
// EXPORT
// =========================================================

export default notificationMiddleware;

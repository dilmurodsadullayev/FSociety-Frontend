
// src/services/api.js

import axios from "axios";

import { API_URL } from "./config";

import RefreshCoordinator
    from "./sessions/refreshCoordinator";


// =========================================================
// FSOCIETY — AXIOS API CLIENT
// =========================================================
//
// Features:
//
// - Django / DRF API.
// - HttpOnly JWT cookie authentication.
// - Cross-site CSRF token bootstrap.
// - Single-flight CSRF requests.
// - CSRF generation protection.
// - Automatic CSRF headers.
// - FormData compatibility.
// - Automatic JWT refresh.
// - Single-flight JWT refresh.
// - Browser Web Locks coordination.
// - Authentication generation protection.
// - Cross-tab account change detection.
// - Session identity verification.
// - Retry original request once.
// - Safe logout notifications.
// - OAuth / Login / Register exclusions.
// - No automatic logout for temporary network errors.
//
// JWT tokens are never stored in browser storage.
//
// =========================================================


// =========================================================
// API CONFIGURATION
// =========================================================

const normalizeBaseURL = (url) => {
    if (!url) {
        return "/api";
    }

    const normalized = String(url)
        .trim()
        .replace(/\/+$/, "");

    return normalized || "/api";
};

const BASE_URL = normalizeBaseURL(API_URL);

const AUTH_REQUEST_TIMEOUT = 30000;

const SESSION_REQUEST_TIMEOUT = 15000;


// =========================================================
// BROWSER AUTHENTICATION COORDINATION
// =========================================================
//
// AUTH_LOCK_NAME must match refreshCoordinator.js.
//
// AUTH_CONTEXT_STORAGE_KEY contains only a random,
// non-secret authentication change identifier.
//
// It never contains:
//
// - Access tokens.
// - Refresh tokens.
// - Passwords.
// - Session UUIDs.
// - User information.
//
// =========================================================

const AUTH_LOCK_NAME =
    "fsociety:auth-session:v1";

const AUTH_CONTEXT_STORAGE_KEY =
    "fsociety:auth-context:v1";


// =========================================================
// AXIOS OPTIONS
// =========================================================
//
// CSRF token is obtained from Django's /csrf/ endpoint.
//
// Backend and frontend may use different domains.
//
// Do not set a global Content-Type.
// FormData must retain its multipart boundary.
//
// =========================================================

const AXIOS_OPTIONS = {
    baseURL: BASE_URL,

    withCredentials: true,

    xsrfCookieName: "csrftoken",

    xsrfHeaderName: "X-CSRFToken",

    withXSRFToken: false,
};


// =========================================================
// MAIN API INSTANCE
// =========================================================

const instance = axios.create(
    AXIOS_OPTIONS
);


// =========================================================
// RAW REFRESH CLIENT
// =========================================================
//
// Does not use the main response interceptor.
//
// Prevents recursive refresh requests.
//
// =========================================================

const refreshClient = axios.create({
    ...AXIOS_OPTIONS,

    timeout: SESSION_REQUEST_TIMEOUT,
});


// =========================================================
// RAW CSRF CLIENT
// =========================================================

const csrfClient = axios.create({
    ...AXIOS_OPTIONS,

    timeout: SESSION_REQUEST_TIMEOUT,
});


// =========================================================
// AUTHENTICATION ENDPOINTS
// =========================================================

const AUTH_ENDPOINTS = [
    "/users/login/",
    "/users/register/",
    "/users/logout/",
    "/users/token/refresh/",
    "/users/auth/google/",
    "/users/auth/github/",
];

const AUTH_SUCCESS_ENDPOINTS = [
    "/users/login/",
    "/users/register/",
    "/users/auth/google/",
    "/users/auth/github/",
];

const LOGOUT_ENDPOINT =
    "/users/logout/";

const REFRESH_ENDPOINT =
    "/users/token/refresh/";

const SESSION_STATUS_ENDPOINT =
    "/users/session/status/";

const CURRENT_USER_ENDPOINT =
    "/users/user/";

const CSRF_ENDPOINT =
    "/csrf/";


// =========================================================
// ERROR HELPERS
// =========================================================

const createApiError = (
    code,
    message
) => {
    const error = new Error(message);

    error.code = code;

    return error;
};


const createSessionChangedError = () =>
    createApiError(
        "session_changed",

        "Joriy autentifikatsiya sessiyasi o‘zgargan."
    );


const createSessionExpiredError = () =>
    createApiError(
        "session_expired",

        "Autentifikatsiya sessiyasi tugagan."
    );


// =========================================================
// REQUEST PATH HELPERS
// =========================================================

const getRequestPath = (url = "") => {
    try {
        const parsed = new URL(
            String(url || ""),

            "http://fsociety.local"
        );

        const path = parsed.pathname;

        return path.endsWith("/")
            ? path
            : `${path}/`;

    } catch {
        const path = String(url || "")
            .split("?")[0]
            .split("#")[0];

        return path.endsWith("/")
            ? path
            : `${path}/`;
    }
};


const matchesEndpoint = (
    url,
    endpoints
) => {
    const path = getRequestPath(url);

    return endpoints.some(
        (endpoint) =>
            path.endsWith(endpoint)
    );
};


const isAuthEndpoint = (url) =>
    matchesEndpoint(
        url,
        AUTH_ENDPOINTS
    );


const isAuthSuccessEndpoint = (url) =>
    matchesEndpoint(
        url,
        AUTH_SUCCESS_ENDPOINTS
    );


const isLogoutEndpoint = (url) =>
    matchesEndpoint(
        url,
        [LOGOUT_ENDPOINT]
    );


const isRefreshEndpoint = (url) =>
    matchesEndpoint(
        url,
        [REFRESH_ENDPOINT]
    );


const isCsrfEndpoint = (url) =>
    matchesEndpoint(
        url,
        [CSRF_ENDPOINT]
    );


const isSessionStatusEndpoint = (url) =>
    matchesEndpoint(
        url,
        [SESSION_STATUS_ENDPOINT]
    );


const isCurrentUserEndpoint = (url) =>
    matchesEndpoint(
        url,
        [CURRENT_USER_ENDPOINT]
    );


// =========================================================
// HTTP METHOD HELPERS
// =========================================================

const getRequestMethod = (config) =>
    String(config?.method || "get")
        .toLowerCase();


const isUnsafeMethod = (method) =>
    ![
        "get",
        "head",
        "options",
        "trace",
    ].includes(
        String(method || "get")
            .toLowerCase()
    );


const isAuthMutation = (config) =>
    getRequestMethod(config) === "post" &&
    isAuthEndpoint(config?.url || "");


// =========================================================
// BACKEND ORIGIN VALIDATION
// =========================================================
//
// Never attach FSociety authentication-related
// headers to an unrelated third-party origin.
//
// Use Axios getUri() to inspect the resolved
// request URL.
//
// =========================================================

const isBackendRequest = (config) => {
    if (
        typeof window === "undefined"
    ) {
        return false;
    }

    try {
        const expectedOrigin = new URL(
            BASE_URL,

            window.location.origin
        ).origin;

        const requestBaseOrigin = new URL(
            config.baseURL || BASE_URL,

            window.location.origin
        ).origin;

        if (
            requestBaseOrigin !== expectedOrigin
        ) {
            return false;
        }

        const rawUrl = String(
            config.url || ""
        ).trim();

        if (rawUrl.startsWith("//")) {
            return false;
        }

        const resolvedUrl = instance.getUri(
            config
        );

        const destination = new URL(
            resolvedUrl,

            window.location.origin
        );

        return (
            (
                destination.protocol === "http:" ||
                destination.protocol === "https:"
            ) &&

            destination.origin === expectedOrigin
        );

    } catch {
        return false;
    }
};


// =========================================================
// AUTHENTICATION STATE
// =========================================================
//
// authGeneration:
//
// Changes after login, logout, account switching
// or confirmed session invalidation.
//
// Does not change after normal refresh rotation.
//
// refreshFlight:
//
// Shared in-flight refresh operation for the
// current authentication generation.
//
// sessionIdentity:
//
// Non-secret identity metadata used to verify
// that refresh responses belong to the same session.
//
// =========================================================

let authGeneration = 0;

let refreshFlight = null;

let sessionInvalidated = false;

let blockedByAccountChange = false;

let sessionIdentity = {
    sessionId: null,

    userId: null,
};


// =========================================================
// CSRF STATE
// =========================================================

let csrfToken = null;

let csrfPromise = null;

let csrfGeneration = 0;


// =========================================================
// CLEAR CSRF TOKEN
// =========================================================
//
// Invalidate pending CSRF responses as well as
// the currently cached token.
//
// =========================================================

const clearCsrfToken = () => {
    csrfGeneration += 1;

    csrfToken = null;

    csrfPromise = null;
};


// =========================================================
// GET CSRF TOKEN
// =========================================================

const getCsrfToken = () => {
    if (csrfToken) {
        return Promise.resolve(
            csrfToken
        );
    }

    if (csrfPromise) {
        return csrfPromise;
    }

    const generation =
        csrfGeneration;

    let pending;

    pending = csrfClient

        .get(CSRF_ENDPOINT)

        .then(({ data }) => {
            if (
                generation !== csrfGeneration
            ) {
                throw createApiError(
                    "csrf_context_changed",

                    "CSRF autentifikatsiya konteksti o‘zgargan."
                );
            }

            const token =
                data?.csrfToken;

            if (
                typeof token !== "string" ||
                !token.trim()
            ) {
                throw createApiError(
                    "csrf_token_missing",

                    "Django CSRF endpoint token qaytarmadi."
                );
            }

            csrfToken = token;

            return token;
        })

        .finally(() => {
            if (csrfPromise === pending) {
                csrfPromise = null;
            }
        });

    csrfPromise = pending;

    return pending;
};


// =========================================================
// SET REQUEST HEADER
// =========================================================

const setRequestHeader = (
    config,
    name,
    value
) => {
    if (!config.headers) {
        config.headers = {};
    }

    if (
        typeof config.headers.set === "function"
    ) {
        config.headers.set(
            name,
            value
        );

    } else {
        config.headers[name] = value;
    }
};


// =========================================================
// REMOVE REQUEST HEADER
// =========================================================

const removeRequestHeader = (
    config,
    name
) => {
    if (!config.headers) {
        return;
    }

    if (
        typeof config.headers.delete === "function"
    ) {
        config.headers.delete(name);

        return;
    }

    for (
        const key of Object.keys(config.headers)
    ) {
        if (
            key.toLowerCase() === name.toLowerCase()
        ) {
            delete config.headers[key];
        }
    }
};


// =========================================================
// ATTACH CSRF HEADER
// =========================================================
//
// Execute immediately before sending the request.
//
// For authentication operations, this happens
// inside the browser lock.
//
// =========================================================

const attachCsrfHeader = async (
    config
) => {
    if (
        !isUnsafeMethod(config.method)
    ) {
        return config;
    }

    if (
        !isBackendRequest(config)
    ) {
        return config;
    }

    const token =
        await getCsrfToken();

    setRequestHeader(
        config,

        "X-CSRFToken",

        token
    );

    return config;
};


// =========================================================
// LEGACY AUTH STORAGE CLEANUP
// =========================================================
//
// Do not clear unrelated browser storage.
//
// Do not delete AUTH_CONTEXT_STORAGE_KEY.
//
// =========================================================

const clearLegacyAuthStorage = () => {
    if (
        typeof window === "undefined"
    ) {
        return;
    }

    const authKeys = [
        "user",
        "isLoggedIn",
        "access",
        "refresh",
        "access_token",
        "refresh_token",
        "token",
    ];

    for (
        const storageName of [
            "localStorage",
            "sessionStorage",
        ]
    ) {
        try {
            const storage =
                window[storageName];

            for (const key of authKeys) {
                storage.removeItem(key);
            }

        } catch {
            // Browser storage may be blocked.
        }
    }
};


// =========================================================
// DISPATCH EXISTING LOGOUT EVENT
// =========================================================
//
// App.js handles Redux and WebSocket cleanup.
//
// No modal.
// No alert.
// No forced location.href redirect.
//
// =========================================================

const dispatchLogoutEvent = () => {
    if (
        typeof window === "undefined"
    ) {
        return;
    }

    window.dispatchEvent(
        new Event("auth:logout")
    );
};


// =========================================================
// RESET SESSION IDENTITY
// =========================================================

const resetSessionIdentity = () => {
    sessionIdentity = {
        sessionId: null,

        userId: null,
    };
};


// =========================================================
// INVALIDATE LOCAL SESSION
// =========================================================

const invalidateLocalSession = ({
    accountChanged = false,

    cleanupStorage = true,

    notify = true,

} = {}) => {
    authGeneration += 1;

    sessionInvalidated = true;

    blockedByAccountChange =
        accountChanged;

    resetSessionIdentity();

    clearCsrfToken();

    if (cleanupStorage) {
        clearLegacyAuthStorage();
    }

    if (notify) {
        dispatchLogoutEvent();
    }
};


// =========================================================
// CONFIRMED SESSION EXPIRATION
// =========================================================

const notifySessionExpired = () => {
    if (sessionInvalidated) {
        return;
    }

    invalidateLocalSession();
};


// =========================================================
// READ CROSS-TAB AUTH CONTEXT
// =========================================================
//
// This value is not an authentication credential.
//
// Backend cookies and server-side session validation
// remain authoritative.
//
// =========================================================

const readSharedAuthContext = () => {
    if (
        typeof window === "undefined"
    ) {
        return {
            available: false,

            value: null,
        };
    }

    try {
        return {
            available: true,

            value: window.localStorage.getItem(
                AUTH_CONTEXT_STORAGE_KEY
            ),
        };

    } catch {
        return {
            available: false,

            value: null,
        };
    }
};


let sharedAuthContext =
    readSharedAuthContext().value;


// =========================================================
// CREATE NON-SECRET CONTEXT IDENTIFIER
// =========================================================

const createContextIdentifier = () => {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }

    // This identifier is not a credential
    // and is not used as a security secret.

    return (
        `${Date.now().toString(36)}-` +
        `${Math.random().toString(36).slice(2)}`
    );
};


// =========================================================
// PUBLISH AUTHENTICATION CHANGE
// =========================================================
//
// Called after successful login or logout.
//
// Other tabs detect the new context without
// receiving JWT tokens or private user data.
//
// =========================================================

const publishAuthContext = () => {
    if (
        typeof window === "undefined"
    ) {
        return;
    }

    try {
        const nextContext =
            createContextIdentifier();

        window.localStorage.setItem(
            AUTH_CONTEXT_STORAGE_KEY,

            nextContext
        );

        sharedAuthContext =
            nextContext;

    } catch {
        // Cross-tab context propagation is unavailable.
        // Local authentication checks remain active.
    }
};


// =========================================================
// SYNCHRONIZE CROSS-TAB AUTH CONTEXT
// =========================================================

const synchronizeSharedAuthContext = () => {
    const current =
        readSharedAuthContext();

    if (!current.available) {
        return false;
    }

    if (
        current.value === sharedAuthContext
    ) {
        return false;
    }

    sharedAuthContext =
        current.value;

    // Do not clear shared browser storage here.
    // Another tab may have just completed login.
    //
    // Only invalidate this tab's authentication state.

    invalidateLocalSession({
        accountChanged: true,

        cleanupStorage: false,

        notify: true,
    });

    return true;
};


// =========================================================
// STORAGE EVENT LISTENER
// =========================================================

const handleAuthStorageChange = (
    event
) => {
    if (
        event.key !== AUTH_CONTEXT_STORAGE_KEY &&
        event.key !== null
    ) {
        return;
    }

    synchronizeSharedAuthContext();
};


if (
    typeof window !== "undefined"
) {
    window.addEventListener(
        "storage",

        handleAuthStorageChange
    );
}


// =========================================================
// CAPTURE AUTHENTICATION CONTEXT
// =========================================================

const captureAuthContext = () => {
    synchronizeSharedAuthContext();

    return {
        generation: authGeneration,
    };
};


// =========================================================
// ASSERT CURRENT AUTHENTICATION CONTEXT
// =========================================================

const assertCurrentAuthContext = (
    context
) => {
    synchronizeSharedAuthContext();

    if (
        !context ||
        context.generation !== authGeneration
    ) {
        throw createSessionChangedError();
    }
};


// =========================================================
// REQUEST CANCELLATION
// =========================================================

const assertRequestNotCancelled = (
    config
) => {
    if (
        config.signal?.aborted
    ) {
        throw new axios.CanceledError(
            "So‘rov bekor qilindi."
        );
    }

    config.cancelToken?.throwIfRequested();
};


// =========================================================
// NORMALIZE USER IDENTIFIER
// =========================================================

const normalizeUserId = (value) => {
    if (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value > 0
    ) {
        return String(value);
    }

    if (
        typeof value === "string" &&
        /^[1-9]\d*$/.test(value)
    ) {
        return value;
    }

    return null;
};


// =========================================================
// READ RESPONSE USER ID
// =========================================================

const getResponseUserId = (data) => {
    const user =
        data?.user ??
        data?.data?.user ??
        data?.data ??
        data;

    return normalizeUserId(
        user?.id ?? user?.pk
    );
};


// =========================================================
// PARSE RAW ADAPTER RESPONSE
// =========================================================
//
// Axios response transforms execute after
// the adapter returns.
//
// Authentication responses may still contain
// raw JSON strings at this stage.
//
// =========================================================

const parseResponseData = (data) => {
    if (
        typeof data === "string"
    ) {
        try {
            return JSON.parse(data);

        } catch {
            return null;
        }
    }

    return data;
};


// =========================================================
// REJECT CHANGED ACCOUNT IDENTITY
// =========================================================

const rejectChangedAccount = () => {
    if (!blockedByAccountChange) {
        invalidateLocalSession({
            accountChanged: true,

            cleanupStorage: false,

            notify: true,
        });
    }

    throw createSessionChangedError();
};


// =========================================================
// REMEMBER CURRENT USER
// =========================================================

const rememberCurrentUser = (
    userId
) => {
    const normalized =
        normalizeUserId(userId);

    if (!normalized) {
        return;
    }

    if (
        sessionIdentity.userId &&
        sessionIdentity.userId !== normalized
    ) {
        rejectChangedAccount();
    }

    sessionIdentity = {
        ...sessionIdentity,

        userId: normalized,
    };
};


// =========================================================
// REMEMBER SERVER SESSION
// =========================================================

const rememberSession = (
    session
) => {
    const sessionId =
        session?.session_id;

    const userId =
        normalizeUserId(
            session?.user_id
        );

    if (
        session?.is_active !== true ||
        typeof sessionId !== "string" ||
        !sessionId ||
        !userId
    ) {
        throw createApiError(
            "invalid_session_response",

            "Server sessiya holatini tasdiqlamadi."
        );
    }

    if (
        sessionIdentity.sessionId &&
        sessionIdentity.sessionId !== sessionId
    ) {
        rejectChangedAccount();
    }

    if (
        sessionIdentity.userId &&
        sessionIdentity.userId !== userId
    ) {
        rejectChangedAccount();
    }

    sessionIdentity = {
        sessionId,

        userId,
    };

    return session;
};


// =========================================================
// COMPLETE SUCCESSFUL LOGIN
// =========================================================
//
// A new login always creates a new authentication
// generation, even when the same user logs in.
//
// =========================================================

const completeLogin = (
    response
) => {
    authGeneration += 1;

    sessionInvalidated = false;

    blockedByAccountChange = false;

    clearCsrfToken();

    resetSessionIdentity();

    const data = parseResponseData(
        response.data
    );

    const userId =
        getResponseUserId(data);

    if (userId) {
        sessionIdentity.userId =
            userId;
    }

    publishAuthContext();
};


// =========================================================
// COMPLETE SUCCESSFUL LOGOUT
// =========================================================

const completeLogout = () => {
    authGeneration += 1;

    sessionInvalidated = true;

    blockedByAccountChange = false;

    resetSessionIdentity();

    clearCsrfToken();

    clearLegacyAuthStorage();

    publishAuthContext();

    // Existing logout callers remain responsible
    // for their normal Redux logout flow.
};


// =========================================================
// BROWSER SHARED LOCK
// =========================================================
//
// Authentication mutations use the exclusive lock.
//
// Ordinary backend requests use shared locks,
// so they can still run concurrently.
//
// When Web Locks is unavailable, ordinary requests
// use the existing direct execution fallback.
//
// =========================================================

const runWithSharedAuthLock = (
    operation,
    signal
) => {
    const locks =
        typeof navigator !== "undefined"

            ? navigator.locks

            : null;

    if (
        !locks ||
        typeof locks.request !== "function"
    ) {
        return operation();
    }

    const options = {
        mode: "shared",
    };

    if (signal) {
        options.signal = signal;
    }

    return locks.request(
        AUTH_LOCK_NAME,

        options,

        operation
    );
};


// =========================================================
// RAW REFRESH CLIENT REQUEST INTERCEPTOR
// =========================================================
//
// This client is called from inside the
// RefreshCoordinator exclusive lock.
//
// Do not attach another browser lock here.
// That would cause a recursive lock deadlock.
//
// =========================================================

refreshClient.interceptors.request.use(
    attachCsrfHeader
);


// =========================================================
// RAW SESSION STATUS REQUEST
// =========================================================
//
// No automatic refresh interceptor.
// No activity update.
// No JWT rotation.
//
// =========================================================

const probeCurrentSession = async () => {
    const { data } = await refreshClient.get(
        SESSION_STATUS_ENDPOINT
    );

    return data;
};


// =========================================================
// RAW REFRESH REQUEST
// =========================================================
//
// Obtain a fresh CSRF token before rotation.
//
// Never call the main Axios instance here.
//
// =========================================================

const rotateRefreshToken = async () => {
    clearCsrfToken();

    return refreshClient.post(
        REFRESH_ENDPOINT,

        {}
    );
};


// =========================================================
// REFRESH FAILURE CLASSIFICATION
// =========================================================
//
// Only known backend session failures trigger
// automatic logout.
//
// A generic HTTP 400 is not sufficient evidence.
//
// Network errors, timeouts, 403, 429 and 5xx
// responses must not automatically invalidate
// authentication.
//
// =========================================================

const INVALID_REFRESH_CODES = new Set([
    "refresh_token_missing",

    "session_invalid",

    "session_revoked",

    "session_expired",

    "session_idle_expired",

    "session_user_inactive",

    "session_token_invalid",

    "session_refresh_mismatch",
]);


const isInvalidRefreshSession = (
    error
) => {
    const status =
        error?.response?.status;

    const code =
        error?.response?.data?.code;

    const url =
        error?.config?.url || "";

    return (
        status === 401 &&

        isRefreshEndpoint(url) &&

        INVALID_REFRESH_CODES.has(code)
    );
};


// =========================================================
// AUTOMATIC SESSION REFRESH
// =========================================================
//
// Single-flight per authentication generation.
//
// RefreshCoordinator:
//
// 1. Acquires the exclusive browser lock.
// 2. Checks the existing access cookie.
// 3. Rotates refresh token only when necessary.
// 4. Verifies the resulting server session.
//
// =========================================================

const refreshSession = (
    context
) => {
    try {
        assertCurrentAuthContext(
            context
        );

        if (
            sessionInvalidated ||
            blockedByAccountChange
        ) {
            throw createSessionExpiredError();
        }

    } catch (error) {
        return Promise.reject(error);
    }

    // Reuse the current generation's refresh request.

    if (
        refreshFlight &&
        refreshFlight.generation === context.generation
    ) {
        return refreshFlight.promise;
    }

    const flight = {
        generation: context.generation,

        promise: null,
    };

    const expectedSession = {
        ...sessionIdentity,
    };

    flight.promise = RefreshCoordinator.refresh({
        probe: probeCurrentSession,

        rotate: rotateRefreshToken,

        expectedSession,

        assertCurrent: () => {
            assertCurrentAuthContext(
                context
            );

            if (
                sessionInvalidated ||
                blockedByAccountChange
            ) {
                throw createSessionExpiredError();
            }
        },
    })

        .then((result) => {
            assertCurrentAuthContext(
                context
            );

            rememberSession(
                result.session
            );

            return result;
        })

        .catch((error) => {
            // A late refresh failure must never
            // invalidate a newer authentication session.

            assertCurrentAuthContext(
                context
            );

            if (
                error?.code === "session_changed"
            ) {
                rejectChangedAccount();
            }

            if (
                isInvalidRefreshSession(error)
            ) {
                notifySessionExpired();
            }

            throw error;
        })

        .finally(() => {
            if (refreshFlight === flight) {
                refreshFlight = null;
            }
        });

    refreshFlight = flight;

    return flight.promise;
};


// =========================================================
// RESOLVE ORIGINAL AXIOS ADAPTER
// =========================================================
//
// Preserve Axios's normal transport adapter.
//
// Do not create an additional Axios request from
// inside the main adapter.
//
// =========================================================

const resolveOriginalAdapter = (
    config
) => {
    const adapter =
        config._fsOriginalAdapter ??
        instance.defaults.adapter;

    if (
        typeof adapter === "function"
    ) {
        return adapter;
    }

    if (
        typeof axios.getAdapter !== "function"
    ) {
        throw createApiError(
            "axios_adapter_unavailable",

            "Axios transport adapter mavjud emas."
        );
    }

    return axios.getAdapter(
        adapter,

        config
    );
};


// =========================================================
// SEND BACKEND REQUEST
// =========================================================
//
// Runs inside the appropriate shared or exclusive
// browser lock.
//
// =========================================================

const sendBackendRequest = async (
    config
) => {
    const context =
        config._fsAuthContext;

    const url =
        config.url || "";

    assertCurrentAuthContext(
        context
    );

    assertRequestNotCancelled(
        config
    );

    // =====================================================
    // PREVENT REQUESTS FROM A STALE BROWSER TAB
    // =====================================================
    //
    // After an external account change, explicit login
    // and CSRF bootstrap remain available.
    //
    // Do not send old account operations using the
    // newly installed browser cookies.
    //
    // =====================================================

    if (
        blockedByAccountChange &&
        !(
            isAuthSuccessEndpoint(url) &&
            getRequestMethod(config) === "post"
        ) &&
        !(
            isCsrfEndpoint(url) &&
            getRequestMethod(config) === "get"
        )
    ) {
        throw createSessionChangedError();
    }

    // =====================================================
    // FRESH CSRF FOR AUTHENTICATION MUTATIONS
    // =====================================================

    if (isAuthMutation(config)) {
        clearCsrfToken();
    }

    // =====================================================
    // PREPARE CSRF HEADER
    // =====================================================

    await attachCsrfHeader(
        config
    );

    // Recheck after asynchronous CSRF preparation.

    assertCurrentAuthContext(
        context
    );

    assertRequestNotCancelled(
        config
    );

    // =====================================================
    // SEND THROUGH AXIOS ORIGINAL ADAPTER
    // =====================================================

    const adapter =
        resolveOriginalAdapter(config);

    const response =
        await adapter(config);

    // =====================================================
    // VERIFY RESPONSE CONTEXT
    // =====================================================

    assertCurrentAuthContext(
        context
    );

    // =====================================================
    // IGNORE NON-SUCCESS AUTHENTICATION RESPONSES
    // =====================================================

    const successful =
        response.status >= 200 &&
        response.status < 300;

    if (
        !successful ||
        !isAuthMutation(config)
    ) {
        return response;
    }

    // =====================================================
    // LOGIN / REGISTER / OAUTH SUCCESS
    // =====================================================

    if (isAuthSuccessEndpoint(url)) {
        completeLogin(
            response
        );

        return response;
    }

    // =====================================================
    // LOGOUT SUCCESS
    // =====================================================

    if (isLogoutEndpoint(url)) {
        completeLogout();

        return response;
    }

    // =====================================================
    // EXPLICIT REFRESH SUCCESS
    // =====================================================
    //
    // AuthService.refreshToken() may call the refresh
    // endpoint directly.
    //
    // The explicit request is already serialized by
    // the exclusive lock.
    //
    // Verify the replacement session without
    // recursively acquiring another lock.
    //
    // =====================================================

    if (isRefreshEndpoint(url)) {
        const session =
            await probeCurrentSession();

        assertCurrentAuthContext(
            context
        );

        rememberSession(
            session
        );
    }

    return response;
};


// =========================================================
// COORDINATED AXIOS ADAPTER
// =========================================================
//
// Authentication mutations:
//
// - Login.
// - Register.
// - Google OAuth.
// - GitHub OAuth.
// - Logout.
// - Explicit refresh.
//
// Use an exclusive lock.
//
// Ordinary API requests use shared locks.
//
// =========================================================

const coordinatedAdapter = (
    config
) => {
    const execute = () =>
        sendBackendRequest(config);

    if (
        isAuthMutation(config)
    ) {
        return RefreshCoordinator.runExclusive(
            execute
        );
    }

    return runWithSharedAuthLock(
        execute,

        config.signal
    );
};


// =========================================================
// MAIN REQUEST INTERCEPTOR
// =========================================================

instance.interceptors.request.use(

    (config) => {
        // =============================================
        // VERIFY TRUSTED BACKEND
        // =============================================

        if (
            !isBackendRequest(config)
        ) {
            config.withCredentials = false;

            config.withXSRFToken = false;

            removeRequestHeader(
                config,

                "X-CSRFToken"
            );

            return config;
        }

        // =============================================
        // PRESERVE ORIGINAL REQUEST CONTEXT
        // =============================================
        //
        // Never replace this context during a retry.
        //
        // The original request belongs to the original
        // authenticated account.
        //
        // =============================================

        if (!config._fsAuthContext) {
            config._fsAuthContext =
                captureAuthContext();
        }

        assertCurrentAuthContext(
            config._fsAuthContext
        );

        // =============================================
        // PRESERVE ORIGINAL ADAPTER
        // =============================================

        if (
            config.adapter !== coordinatedAdapter
        ) {
            config._fsOriginalAdapter =
                config.adapter ??
                instance.defaults.adapter;
        }

        config.adapter =
            coordinatedAdapter;

        // =============================================
        // AUTH REQUEST TIMEOUT
        // =============================================
        //
        // Preserve existing explicit request timeouts.
        // Ordinary API timeouts remain unchanged.
        //
        // =============================================

        if (
            isAuthMutation(config) &&
            !config.timeout
        ) {
            config.timeout =
                AUTH_REQUEST_TIMEOUT;
        }

        return config;
    },

    (error) =>
        Promise.reject(error)
);


// =========================================================
// MAIN RESPONSE INTERCEPTOR
// =========================================================

instance.interceptors.response.use(

    // =====================================================
    // SUCCESS RESPONSE
    // =====================================================

    (response) => {
        const config =
            response.config;

        const url =
            config?.url || "";

        const context =
            config?._fsAuthContext;

        if (
            !context ||
            !isBackendRequest(config)
        ) {
            return response;
        }

        // Login and logout already changed the
        // generation inside the exclusive lock.

        if (
            isAuthMutation(config) &&
            (
                isAuthSuccessEndpoint(url) ||
                isLogoutEndpoint(url)
            )
        ) {
            return response;
        }

        assertCurrentAuthContext(
            context
        );

        // =============================================
        // REMEMBER CURRENT USER IDENTITY
        // =============================================

        if (
            getRequestMethod(config) === "get" &&
            isCurrentUserEndpoint(url)
        ) {
            rememberCurrentUser(
                getResponseUserId(
                    response.data
                )
            );
        }

        // =============================================
        // REMEMBER SERVER SESSION IDENTITY
        // =============================================

        if (
            getRequestMethod(config) === "get" &&
            isSessionStatusEndpoint(url)
        ) {
            rememberSession(
                response.data
            );
        }

        return response;
    },


    // =====================================================
    // ERROR RESPONSE
    // =====================================================

    async (error) => {
        const originalRequest =
            error?.config;

        const status =
            error?.response?.status;

        const url =
            originalRequest?.url || "";

        // =============================================
        // MISSING REQUEST CONTEXT
        // =============================================

        if (
            !originalRequest ||
            !originalRequest._fsAuthContext ||
            !isBackendRequest(originalRequest)
        ) {
            throw error;
        }

        const context =
            originalRequest._fsAuthContext;

        // =============================================
        // REJECT STALE AUTHENTICATION RESPONSES
        // =============================================

        assertCurrentAuthContext(
            context
        );

        // =============================================
        // ONLY HANDLE HTTP 401
        // =============================================

        if (status !== 401) {
            throw error;
        }

        // =============================================
        // EXCLUDE AUTHENTICATION ENDPOINTS
        // =============================================
        //
        // Login errors reach LoginForm.
        // Register errors reach RegisterForm.
        // OAuth errors reach SocialCallback.
        //
        // Refresh and logout never recurse.
        //
        // =============================================

        if (
            isAuthEndpoint(url) ||
            isCsrfEndpoint(url)
        ) {
            throw error;
        }

        // =============================================
        // EXPLICIT REFRESH OPT-OUT
        // =============================================

        if (
            originalRequest.skipAuthRefresh === true
        ) {
            throw error;
        }

        // =============================================
        // RETRY ORIGINAL REQUEST ONLY ONCE
        // =============================================

        if (
            originalRequest._retry === true
        ) {
            throw error;
        }

        // =============================================
        // INVALIDATED SESSION
        // =============================================

        if (
            sessionInvalidated ||
            blockedByAccountChange
        ) {
            throw error;
        }

        // =============================================
        // CHECK CANCELLATION
        // =============================================

        assertRequestNotCancelled(
            originalRequest
        );

        // =============================================
        // MARK RETRY
        // =============================================

        originalRequest._retry = true;

        // =============================================
        // REFRESH CURRENT SESSION
        // =============================================
        //
        // Parallel 401 requests share one promise.
        //
        // The coordinator checks whether another
        // browser tab already refreshed the token.
        //
        // =============================================

        await refreshSession(
            context
        );

        // =============================================
        // VERIFY AUTH CONTEXT AFTER REFRESH
        // =============================================

        assertCurrentAuthContext(
            context
        );

        assertRequestNotCancelled(
            originalRequest
        );

        if (
            sessionInvalidated ||
            blockedByAccountChange
        ) {
            throw createSessionExpiredError();
        }

        // =============================================
        // RETRY ORIGINAL REQUEST
        // =============================================
        //
        // Preserve original method, payload, headers,
        // FormData and authentication context.
        //
        // The coordinated adapter rechecks the context
        // immediately before sending the request.
        //
        // =============================================

        return instance(
            originalRequest
        );
    }
);


// =========================================================
// EXPORT
// =========================================================

export default instance;

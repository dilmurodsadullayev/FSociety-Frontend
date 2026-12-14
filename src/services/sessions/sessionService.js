
// src/services/sessions/sessionService.js

import api from "../api";


// =========================================================
// FSOCIETY — SESSION SERVICE
// =========================================================
//
// Responsibilities:
//
// - Fetch authenticated session status.
// - Register explicit user activity.
// - Normalize backend session data.
// - Support AbortController.
// - Calculate conservative local deadlines.
// - Normalize session errors.
//
// JWT tokens remain inside HttpOnly cookies.
//
// =========================================================


// =========================================================
// ENDPOINTS
// =========================================================

export const SESSION_ENDPOINTS = Object.freeze({
    STATUS: "/users/session/status/",
    ACTIVITY: "/users/session/activity/",
});


// =========================================================
// CONSTANTS
// =========================================================

const REQUEST_TIMEOUT = 15000;

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


// =========================================================
// NORMALIZE USER ID
// =========================================================

export const normalizeSessionUserId = (value) => {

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
// NORMALIZE SESSION ID
// =========================================================

export const normalizeSessionId = (value) => {

    if (
        typeof value !== "string" ||
        !UUID_PATTERN.test(value)
    ) {
        return null;
    }

    return value.toLowerCase();
};


// =========================================================
// INVALID RESPONSE ERROR
// =========================================================

const createInvalidResponseError = () => {

    const error = new Error(
        "Serverdan noto‘g‘ri sessiya ma’lumotlari olindi."
    );

    error.code = "invalid_session_response";

    return error;
};


// =========================================================
// VALIDATE NON-NEGATIVE INTEGER
// =========================================================

const readNonNegativeInteger = (value) => {

    if (
        !Number.isSafeInteger(value) ||
        value < 0
    ) {
        throw createInvalidResponseError();
    }

    return value;
};


// =========================================================
// VALIDATE POSITIVE INTEGER
// =========================================================

const readPositiveInteger = (value) => {

    const normalized = readNonNegativeInteger(value);

    if (normalized === 0) {
        throw createInvalidResponseError();
    }

    return normalized;
};


// =========================================================
// VALIDATE DATETIME
// =========================================================

const readDateTime = (value) => {

    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        throw createInvalidResponseError();
    }

    const timestamp = Date.parse(value);

    if (!Number.isFinite(timestamp)) {
        throw createInvalidResponseError();
    }

    return timestamp;
};


// =========================================================
// VALIDATE BOOLEAN
// =========================================================

const readBoolean = (value) => {

    if (typeof value !== "boolean") {
        throw createInvalidResponseError();
    }

    return value;
};


// =========================================================
// NORMALIZE SESSION RESPONSE
// =========================================================

export const normalizeSessionResponse = (
    data,
    {
        requestedAt = Date.now(),
        receivedAt = Date.now(),
    } = {}
) => {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        throw createInvalidResponseError();
    }

    // =====================================================
    // SESSION IDENTITY
    // =====================================================

    const sessionId = normalizeSessionId(
        data.session_id
    );

    const userId = normalizeSessionUserId(
        data.user_id
    );

    if (
        !sessionId ||
        !userId ||
        data.is_active !== true
    ) {
        throw createInvalidResponseError();
    }

    // =====================================================
    // SERVER TIMESTAMPS
    // =====================================================

    const createdAt = readDateTime(
        data.created_at
    );

    const lastActivityAt = readDateTime(
        data.last_activity_at
    );

    const serverTime = readDateTime(
        data.server_time
    );

    const idleExpiresAt = readDateTime(
        data.idle_expires_at
    );

    const absoluteExpiresAt = readDateTime(
        data.absolute_expires_at
    );

    // =====================================================
    // SESSION DEADLINE VALIDATION
    // =====================================================

    if (
        idleExpiresAt <= serverTime ||
        absoluteExpiresAt <= serverTime ||
        idleExpiresAt > absoluteExpiresAt ||
        createdAt > serverTime ||
        lastActivityAt < createdAt ||
        lastActivityAt > serverTime
    ) {
        throw createInvalidResponseError();
    }

    // =====================================================
    // POLICY VALUES
    // =====================================================

    const idleTimeoutSeconds = readPositiveInteger(
        data.idle_timeout_seconds
    );

    const absoluteTimeoutSeconds = readPositiveInteger(
        data.absolute_timeout_seconds
    );

    const activityWriteIntervalSeconds =
        readPositiveInteger(
            data.activity_write_interval_seconds
        );

    const nextActivityWriteInSeconds =
        readNonNegativeInteger(
            data.next_activity_write_in_seconds
        );

    if (
        idleTimeoutSeconds > absoluteTimeoutSeconds ||
        activityWriteIntervalSeconds >= idleTimeoutSeconds ||
        nextActivityWriteInSeconds > activityWriteIntervalSeconds
    ) {
        throw createInvalidResponseError();
    }

    // =====================================================
    // REMAINING SERVER TIME
    // =====================================================

    const idleRemainingSeconds =
        readNonNegativeInteger(
            data.idle_remaining_seconds
        );

    const absoluteRemainingSeconds =
        readNonNegativeInteger(
            data.absolute_remaining_seconds
        );

    const remainingSeconds =
        readNonNegativeInteger(
            data.remaining_seconds
        );

    // =====================================================
    // LOCAL DEADLINES
    // =====================================================
    //
    // Convert server-relative remaining time into
    // local timestamps.
    //
    // Use request start time conservatively so
    // network delay does not extend the local estimate.
    //
    // Backend expiration remains authoritative.
    //
    // =====================================================

    const idleRemainingMs = Math.max(
        0,
        idleExpiresAt - serverTime
    );

    const absoluteRemainingMs = Math.max(
        0,
        absoluteExpiresAt - serverTime
    );

    const localIdleExpiresAt =
        requestedAt + idleRemainingMs;

    const localAbsoluteExpiresAt =
        requestedAt + absoluteRemainingMs;

    const localExpiresAt = Math.min(
        localIdleExpiresAt,
        localAbsoluteExpiresAt
    );

    // =====================================================
    // NEXT ACTIVITY REQUEST
    // =====================================================

    const nextActivityRequestAt =
        receivedAt +
        nextActivityWriteInSeconds * 1000;

    // =====================================================
    // NORMALIZED RESPONSE
    // =====================================================

    return {

        sessionId,
        userId,

        isActive: true,

        isPrivileged: readBoolean(
            data.is_privileged
        ),

        rememberMe: readBoolean(
            data.remember_me
        ),

        activityUpdated: readBoolean(
            data.activity_updated
        ),

        createdAt,
        lastActivityAt,
        serverTime,

        idleExpiresAt,
        absoluteExpiresAt,

        localIdleExpiresAt,
        localAbsoluteExpiresAt,
        localExpiresAt,

        idleRemainingSeconds,
        absoluteRemainingSeconds,
        remainingSeconds,

        idleTimeoutSeconds,
        absoluteTimeoutSeconds,
        activityWriteIntervalSeconds,
        nextActivityWriteInSeconds,

        nextActivityRequestAt,

        requestedAt,
        receivedAt,

        requestDurationMs: Math.max(
            0,
            receivedAt - requestedAt
        ),
    };
};


// =========================================================
// NORMALIZE SESSION ERRORS
// =========================================================
//
// Only serializable, safe error information is returned.
//
// Never put the original Axios error into Redux.
//
// =========================================================

export const normalizeSessionError = (error) => {

    const status = Number.isInteger(
        error?.response?.status
    )
        ? error.response.status
        : null;

    const backendCode =
        typeof error?.response?.data?.code === "string"
            ? error.response.data.code
            : null;

    // =====================================================
    // REQUEST CANCELLED
    // =====================================================

    if (
        error?.code === "ERR_CANCELED" ||
        error?.name === "AbortError" ||
        error?.name === "CanceledError"
    ) {

        return {
            kind: "cancelled",
            code: "request_cancelled",
            status,
            message: "So‘rov bekor qilindi.",
            retryable: false,
        };
    }

    // =====================================================
    // ACCOUNT / SESSION CHANGED
    // =====================================================

    if (
        status === 409 ||
        error?.code === "session_changed"
    ) {

        return {
            kind: "session_changed",
            code: "session_changed",
            status,
            message:
                "Joriy sessiya o‘zgargan. " +
                "Akkaunt holatini qayta tekshiring.",
            retryable: false,
        };
    }

    // =====================================================
    // AUTHENTICATION REJECTED
    // =====================================================

    if (status === 401) {

        return {
            kind: "unauthorized",
            code: backendCode || "session_unauthorized",
            status,
            message:
                "Sessiyani tasdiqlab bo‘lmadi.",
            retryable: false,
        };
    }

    // =====================================================
    // ACCESS / CSRF ERROR
    // =====================================================

    if (status === 403) {

        return {
            kind: "forbidden",
            code: backendCode || "session_forbidden",
            status,
            message:
                "Sessiya so‘roviga ruxsat berilmadi.",
            retryable: false,
        };
    }

    // =====================================================
    // INVALID SERVER RESPONSE
    // =====================================================

    if (error?.code === "invalid_session_response") {

        return {
            kind: "invalid_response",
            code: "invalid_session_response",
            status,
            message:
                "Serverdan noto‘g‘ri sessiya ma’lumotlari olindi.",
            retryable: false,
        };
    }

    // =====================================================
    // TIMEOUT
    // =====================================================

    if (
        error?.code === "ECONNABORTED" ||
        error?.code === "ETIMEDOUT"
    ) {

        return {
            kind: "timeout",
            code: "session_request_timeout",
            status,
            message:
                "Server javobi kechikmoqda.",
            retryable: true,
        };
    }

    // =====================================================
    // RATE LIMITING
    // =====================================================

    if (status === 429) {

        return {
            kind: "rate_limited",
            code: "session_rate_limited",
            status,
            message:
                "So‘rovlar soni vaqtinchalik cheklangan.",
            retryable: true,
        };
    }

    // =====================================================
    // SERVER ERROR
    // =====================================================

    if (status !== null && status >= 500) {

        return {
            kind: "server_error",
            code: "session_server_error",
            status,
            message:
                "Serverda vaqtinchalik xatolik yuz berdi.",
            retryable: true,
        };
    }

    // =====================================================
    // NETWORK ERROR
    // =====================================================

    if (!error?.response) {

        return {
            kind: "network_error",
            code: "session_network_error",
            status: null,
            message:
                "Server bilan bog‘lanib bo‘lmadi.",
            retryable: true,
        };
    }

    // =====================================================
    // FALLBACK
    // =====================================================

    return {
        kind: "request_error",
        code: backendCode || "session_request_error",
        status,
        message:
            "Sessiya so‘rovida xatolik yuz berdi.",
        retryable: false,
    };
};


// =========================================================
// SESSION SERVICE
// =========================================================

const SessionService = {

    // =====================================================
    // GET SESSION STATUS
    // =====================================================
    //
    // Read-only operation.
    // Does not extend the session idle timeout.
    //
    // =====================================================

    async getStatus(options = {}) {

        const requestedAt = Date.now();

        const { data } = await api.get(
            SESSION_ENDPOINTS.STATUS,
            {
                signal: options.signal,
                timeout: REQUEST_TIMEOUT,
            }
        );

        return normalizeSessionResponse(
            data,
            {
                requestedAt,
                receivedAt: Date.now(),
            }
        );
    },


    // =====================================================
    // REGISTER USER ACTIVITY
    // =====================================================
    //
    // Call only after explicit user activity.
    //
    // Never call automatically from:
    //
    // - Notification polling.
    // - Daily coin requests.
    // - Seasonal gift requests.
    // - WebSocket heartbeats.
    // - Access token refresh.
    //
    // =====================================================

    async registerActivity(
        sessionId,
        options = {}
    ) {

        const normalizedSessionId =
            normalizeSessionId(sessionId);

        if (!normalizedSessionId) {

            const error = new Error(
                "Sessiya identifikatori noto‘g‘ri."
            );

            error.code = "session_changed";

            throw error;
        }

        const requestedAt = Date.now();

        const { data } = await api.post(
            SESSION_ENDPOINTS.ACTIVITY,

            {
                session_id: normalizedSessionId,
            },

            {
                signal: options.signal,
                timeout: REQUEST_TIMEOUT,
            }
        );

        const session = normalizeSessionResponse(
            data,
            {
                requestedAt,
                receivedAt: Date.now(),
            }
        );

        // Prevent accepting a response belonging
        // to another session.

        if (
            session.sessionId !== normalizedSessionId
        ) {

            const error = new Error(
                "Joriy sessiya o‘zgargan."
            );

            error.code = "session_changed";

            throw error;
        }

        return session;
    },
};


export default SessionService;

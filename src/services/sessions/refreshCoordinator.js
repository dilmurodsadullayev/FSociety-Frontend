
// src/services/sessions/refreshCoordinator.js

// =========================================================
// FSOCIETY — REFRESH COORDINATOR
// =========================================================
//
// Responsibilities:
//
// - Serialize authentication operations.
// - Coordinate refresh requests across browser tabs.
// - Avoid unnecessary refresh token rotation.
// - Detect stale authentication contexts.
// - Preserve session identity.
// - Recover from ambiguous refresh token conflicts.
//
// No JWT storage.
// No Redux dependency.
// No automatic logout.
// No alerts or modal windows.
//
// =========================================================

const AUTH_LOCK_NAME = "fsociety:auth-session:v1";


// =========================================================
// BROWSER LOCK MANAGER
// =========================================================

const getBrowserLocks = () => {
    if (typeof navigator === "undefined") {
        return null;
    }

    return navigator.locks ?? null;
};


// =========================================================
// ERROR HELPERS
// =========================================================

const getHttpStatus = (error) =>
    error?.response?.status ?? null;


const getErrorCode = (error) =>
    error?.response?.data?.code ??
    error?.code ??
    null;


const createCoordinatorError = (code, message) => {
    const error = new Error(message);

    error.code = code;

    return error;
};


// =========================================================
// SESSION IDENTITY VALIDATION
// =========================================================

const validateSession = (
    session,
    expectedSession = null
) => {
    if (
        !session ||
        session.is_active !== true ||
        typeof session.session_id !== "string" ||
        !session.session_id ||
        session.user_id == null
    ) {
        throw createCoordinatorError(
            "invalid_session_response",
            "Server sessiya holatini tasdiqlamadi."
        );
    }

    // Verify the expected session identifier.

    if (
        expectedSession?.sessionId &&
        session.session_id !== expectedSession.sessionId
    ) {
        throw createCoordinatorError(
            "session_changed",
            "Joriy sessiya o‘zgargan."
        );
    }

    // Verify the expected account owner.

    if (
        expectedSession?.userId != null &&
        String(session.user_id) !==
            String(expectedSession.userId)
    ) {
        throw createCoordinatorError(
            "session_changed",
            "Joriy foydalanuvchi o‘zgargan."
        );
    }

    return session;
};


// =========================================================
// AMBIGUOUS REFRESH FAILURE
// =========================================================
//
// A rejected refresh token can indicate that another
// browser tab has already rotated the same token.
//
// The current access cookie must be checked before
// treating this failure as session expiration.
//
// =========================================================

const isRefreshConflict = (error) => {
    if (getHttpStatus(error) !== 401) {
        return false;
    }

    const code = getErrorCode(error);

    return (
        code === "session_token_invalid" ||
        code === "session_refresh_mismatch"
    );
};


// =========================================================
// CREATE REFRESH COORDINATOR
// =========================================================

export const createRefreshCoordinator = ({
    lockName = AUTH_LOCK_NAME,
    getLocks = getBrowserLocks,
} = {}) => {

    // =====================================================
    // SAME-TAB OPERATION QUEUE
    // =====================================================
    //
    // Also provides a fallback when Web Locks API
    // is unavailable.
    //
    // The fallback cannot guarantee cross-tab
    // mutual exclusion.
    //
    // =====================================================

    let queue = Promise.resolve();


    // =====================================================
    // RUN EXCLUSIVE AUTH OPERATION
    // =====================================================

    const runExclusive = (operation) => {
        if (typeof operation !== "function") {
            return Promise.reject(
                new TypeError(
                    "Authentication operation must be a function."
                )
            );
        }

        const execute = async () => {
            const locks = getLocks();

            // Browser-wide coordination for the
            // current frontend origin.

            if (
                locks &&
                typeof locks.request === "function"
            ) {
                return locks.request(
                    lockName,
                    {
                        mode: "exclusive",
                    },
                    operation
                );
            }

            // Same-tab fallback.

            return operation();
        };

        const result = queue.then(execute);

        // A failed operation must not permanently
        // block subsequent operations.

        queue = result.then(
            () => undefined,
            () => undefined
        );

        return result;
    };


    // =====================================================
    // REFRESH SESSION
    // =====================================================
    //
    // probe:
    //   Read the current session from the backend.
    //
    // rotate:
    //   Submit the refresh token rotation request.
    //
    // assertCurrent:
    //   Throw if the original authentication
    //   context has changed.
    //
    // expectedSession:
    //   Optional sessionId and userId constraints.
    //
    // IMPORTANT:
    //
    // probe and rotate must use a raw Axios client
    // without automatic refresh interception.
    //
    // Never call refresh() or runExclusive()
    // recursively from inside these callbacks.
    //
    // =====================================================

    const refresh = ({
        probe,
        rotate,
        expectedSession = null,
        assertCurrent = () => {},
    } = {}) => {

        if (
            typeof probe !== "function" ||
            typeof rotate !== "function" ||
            typeof assertCurrent !== "function"
        ) {
            return Promise.reject(
                new TypeError(
                    "Invalid refresh coordinator callbacks."
                )
            );
        }

        // =================================================
        // VERIFY CONTEXT BEFORE AND AFTER NETWORK REQUEST
        // =================================================

        const guarded = async (operation) => {
            assertCurrent();

            try {
                return await operation();

            } finally {
                assertCurrent();
            }
        };


        // =================================================
        // READ AND VALIDATE CURRENT SESSION
        // =================================================

        const probeSession = async () => {
            const session = await guarded(probe);

            return validateSession(
                session,
                expectedSession
            );
        };


        // =================================================
        // SERIALIZED REFRESH FLOW
        // =================================================

        return runExclusive(async () => {

            assertCurrent();

            // =============================================
            // 1. CHECK EXISTING ACCESS COOKIE
            // =============================================
            //
            // Another browser tab may already have
            // completed token rotation.
            //
            // If the current access cookie works,
            // rotation is unnecessary.
            //
            // =============================================

            try {
                const session = await probeSession();

                return {
                    session,
                    rotated: false,
                    recovered: false,
                };

            } catch (error) {

                // Only a 401 indicates that the current
                // access cookie cannot authenticate.

                if (getHttpStatus(error) !== 401) {
                    throw error;
                }
            }


            // =============================================
            // 2. ROTATE REFRESH TOKEN
            // =============================================

            try {
                await guarded(rotate);

            } catch (error) {

                // =========================================
                // 3. RECOVER FROM REFRESH CONFLICT
                // =========================================
                //
                // Useful when Web Locks are unavailable
                // or an older tab does not participate
                // in the same locking protocol.
                //
                // =========================================

                if (!isRefreshConflict(error)) {
                    throw error;
                }

                assertCurrent();

                try {
                    const session = await probeSession();

                    return {
                        session,
                        rotated: false,
                        recovered: true,
                    };

                } catch (probeError) {

                    if (
                        getHttpStatus(probeError) === 401
                    ) {
                        throw error;
                    }

                    throw probeError;
                }
            }


            // =============================================
            // 4. VERIFY REPLACEMENT SESSION
            // =============================================
            //
            // A successful refresh response is not
            // sufficient if the browser failed to
            // accept the replacement cookies.
            //
            // =============================================

            try {
                const session = await probeSession();

                return {
                    session,
                    rotated: true,
                    recovered: false,
                };

            } catch (error) {

                if (getHttpStatus(error) === 401) {
                    throw createCoordinatorError(
                        "session_unconfirmed",
                        "Yangilangan sessiyani tasdiqlab bo‘lmadi."
                    );
                }

                throw error;
            }
        });
    };


    // =====================================================
    // PUBLIC API
    // =====================================================

    return {
        runExclusive,
        refresh,
    };
};


// =========================================================
// SHARED COORDINATOR INSTANCE
// =========================================================

const RefreshCoordinator =
    createRefreshCoordinator();


export default RefreshCoordinator;

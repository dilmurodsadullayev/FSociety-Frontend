
// src/features/sessions/sessionLifecycle.test.js

import {
    combineReducers,
    configureStore,
} from "@reduxjs/toolkit";

import AuthReducer, {
    signUserSuccess,
    signUserFailure,
    signUserFailer,
    checkAuthSuccess,
    checkAuthFailure,
    logoutUser,
} from "../auth/Auth";

import sessionReducer, {
    fetchSessionStatus,
    registerSessionActivity,
} from "./sessionSlice";

import {
    syncSessionLifecycle,
} from "./sessionLifecycle";

import SessionService
    from "../../services/sessions/sessionService";


// =========================================================
// MOCK AXIOS CLIENT
// =========================================================

jest.mock("../../services/api", () => ({
    __esModule: true,

    default: {
        get: jest.fn(),
        post: jest.fn(),
    },
}));


// =========================================================
// TEST USERS
// =========================================================

const USER_A = {
    id: 15,
    username: "mrrobot",
    coins: 100,
};

const USER_B = {
    id: 24,
    username: "test_user",
    coins: 200,
};

const SESSION_A =
    "8755ea97-0832-4d8d-854a-fd005d8b071d";


// =========================================================
// TEST STORE
// =========================================================

const createTestStore = () => {

    const appReducer = combineReducers({
        auth: AuthReducer,
        session: sessionReducer,
    });

    return configureStore({

        reducer: (state, action) => {

            const nextState = appReducer(
                state,
                action
            );

            return syncSessionLifecycle(
                nextState,
                action
            );
        },

        devTools: false,
    });
};


// =========================================================
// TEST SESSION METADATA
// =========================================================

const createSession = (
    userId = "15"
) => {

    const now = Date.now();

    return {
        sessionId: SESSION_A,
        userId,

        isActive: true,

        localExpiresAt:
            now + 180000,

        nextActivityRequestAt:
            now - 1000,

        idleTimeoutSeconds: 180,

        absoluteTimeoutSeconds: 600,

        activityWriteIntervalSeconds: 30,
    };
};


// =========================================================
// GET CURRENT REQUEST CONTEXT
// =========================================================

const getContext = (store) => {

    const session = store.getState().session;

    return {
        ownerId: session.ownerId,

        generation: session.generation,
    };
};


// =========================================================
// LOAD SESSION METADATA
// =========================================================

const loadSession = (store) => {

    const context = getContext(store);

    const requestId = "initial-session-request";

    store.dispatch(

        fetchSessionStatus.pending(
            requestId,
            context
        )
    );

    store.dispatch(

        fetchSessionStatus.fulfilled(

            createSession(context.ownerId),

            requestId,

            context
        )
    );
};


// =========================================================
// SESSION LIFECYCLE TESTS
// =========================================================

describe("FSociety Session Lifecycle", () => {

    let store;

    beforeEach(() => {
        store = createTestStore();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });


    // =====================================================
    // 1. INITIAL STATE
    // =====================================================

    test("starts without an authenticated session", () => {

        const state = store.getState();

        expect(
            state.session.ownerId
        ).toBeNull();

        expect(
            state.session.generation
        ).toBe(0);

        expect(
            state.session.session
        ).toBeNull();

        expect(
            state.session.phase
        ).toBe("idle");
    });


    // =====================================================
    // 2. LOGIN ESTABLISHES SESSION OWNER
    // =====================================================

    test("binds session ownership after login", () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        const state = store.getState();

        expect(
            state.auth.isLoggedIn
        ).toBe(true);

        expect(
            state.session.ownerId
        ).toBe("15");

        expect(
            state.session.generation
        ).toBe(1);
    });


    // =====================================================
    // 3. AUTHENTICATION BOOTSTRAP
    // =====================================================

    test("binds the session during auth bootstrap", () => {

        store.dispatch(
            checkAuthSuccess(USER_A)
        );

        const session = store.getState().session;

        expect(
            session.ownerId
        ).toBe("15");

        expect(
            session.generation
        ).toBe(1);
    });


    // =====================================================
    // 4. SAME USER UPDATE PRESERVES SESSION
    // =====================================================

    test("preserves session during F Coin synchronization", () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        loadSession(store);

        const previousSession =
            store.getState().session;

        store.dispatch(

            checkAuthSuccess({
                ...USER_A,
                coins: 150,
            })
        );

        const state = store.getState();

        expect(
            state.auth.user.coins
        ).toBe(150);

        expect(
            state.session
        ).toBe(previousSession);

        expect(
            state.session.generation
        ).toBe(1);

        expect(
            state.session.phase
        ).toBe("ready");
    });


    // =====================================================
    // 5. SAME USER LOGIN CREATES NEW GENERATION
    // =====================================================

    test("creates a new generation after repeated login", () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        loadSession(store);

        store.dispatch(
            signUserSuccess(USER_A)
        );

        const session = store.getState().session;

        expect(
            session.ownerId
        ).toBe("15");

        expect(
            session.generation
        ).toBe(2);

        expect(
            session.session
        ).toBeNull();

        expect(
            session.phase
        ).toBe("idle");
    });


    // =====================================================
    // 6. ACCOUNT SWITCHING
    // =====================================================

    test("clears the old session when account changes", () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        loadSession(store);

        store.dispatch(
            signUserSuccess(USER_B)
        );

        const session = store.getState().session;

        expect(
            session.ownerId
        ).toBe("24");

        expect(
            session.generation
        ).toBe(2);

        expect(
            session.session
        ).toBeNull();
    });


    // =====================================================
    // 7. LOGOUT INVALIDATES SESSION
    // =====================================================

    test("clears session metadata after logout", () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        loadSession(store);

        store.dispatch(
            logoutUser()
        );

        const state = store.getState();

        expect(
            state.auth.isLoggedIn
        ).toBe(false);

        expect(
            state.session.ownerId
        ).toBeNull();

        expect(
            state.session.session
        ).toBeNull();

        expect(
            state.session.generation
        ).toBe(2);

        expect(
            state.session.pendingRequestId
        ).toBeNull();
    });


    // =====================================================
    // 8. AUTHENTICATION FAILURES
    // =====================================================

    test.each([

        ["login failure", signUserFailure],

        ["legacy failure", signUserFailer],

        ["auth check failure", checkAuthFailure],

    ])("invalidates session after %s", (_, action) => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        loadSession(store);

        store.dispatch(
            action()
        );

        const state = store.getState();

        expect(
            state.auth.isLoggedIn
        ).toBe(false);

        expect(
            state.session.ownerId
        ).toBeNull();

        expect(
            state.session.session
        ).toBeNull();

        expect(
            state.session.generation
        ).toBe(2);
    });


    // =====================================================
    // 9. STALE STATUS RESPONSE AFTER ACCOUNT SWITCH
    // =====================================================

    test("ignores a late status response from another account", () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        const oldContext = getContext(store);

        const requestId = "old-status-request";

        store.dispatch(

            fetchSessionStatus.pending(
                requestId,
                oldContext
            )
        );

        store.dispatch(
            signUserSuccess(USER_B)
        );

        store.dispatch(

            fetchSessionStatus.fulfilled(

                createSession("15"),

                requestId,

                oldContext
            )
        );

        const session = store.getState().session;

        expect(
            session.ownerId
        ).toBe("24");

        expect(
            session.generation
        ).toBe(2);

        expect(
            session.session
        ).toBeNull();
    });


    // =====================================================
    // 10. A -> B -> A ACCOUNT SWITCH
    // =====================================================

    test("rejects stale responses after A-B-A switching", () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        const oldContext = getContext(store);

        const requestId = "old-account-a-request";

        store.dispatch(

            fetchSessionStatus.pending(
                requestId,
                oldContext
            )
        );

        store.dispatch(
            signUserSuccess(USER_B)
        );

        store.dispatch(
            signUserSuccess(USER_A)
        );

        store.dispatch(

            fetchSessionStatus.fulfilled(

                createSession("15"),

                requestId,

                oldContext
            )
        );

        const session = store.getState().session;

        expect(
            session.ownerId
        ).toBe("15");

        expect(
            session.generation
        ).toBe(3);

        expect(
            session.session
        ).toBeNull();
    });


    // =====================================================
    // 11. LATE ACTIVITY RESPONSE AFTER LOGOUT
    // =====================================================

    test("ignores activity responses after logout", () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        loadSession(store);

        const context = getContext(store);

        const requestId = "old-activity-request";

        store.dispatch(

            registerSessionActivity.pending(
                requestId,
                context
            )
        );

        store.dispatch(
            logoutUser()
        );

        store.dispatch(

            registerSessionActivity.fulfilled(

                createSession("15"),

                requestId,

                context
            )
        );

        const session = store.getState().session;

        expect(
            session.ownerId
        ).toBeNull();

        expect(
            session.session
        ).toBeNull();

        expect(
            session.generation
        ).toBe(2);
    });


    // =====================================================
    // 12. NETWORK ERRORS PRESERVE AUTHENTICATION
    // =====================================================

    test("preserves authentication during temporary network errors", () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        loadSession(store);

        const context = getContext(store);

        const requestId = "network-error-request";

        store.dispatch(

            fetchSessionStatus.pending(
                requestId,
                context
            )
        );

        store.dispatch(

            fetchSessionStatus.rejected(

                new Error("Network Error"),

                requestId,

                context,

                {
                    kind: "network_error",

                    code: "session_network_error",

                    status: null,

                    message: "Network Error",

                    retryable: true,
                }
            )
        );

        const state = store.getState();

        expect(
            state.auth.isLoggedIn
        ).toBe(true);

        expect(
            state.session.phase
        ).toBe("error");

        expect(
            state.session.session
        ).not.toBeNull();

        expect(
            state.session.error.retryable
        ).toBe(true);
    });


    // =====================================================
    // 13. STALE ASYNCHRONOUS THUNK
    // =====================================================

    test("rejects an asynchronous status result after switching accounts", async () => {

        store.dispatch(
            signUserSuccess(USER_A)
        );

        const context = getContext(store);

        let resolveRequest;

        const deferred = new Promise((resolve) => {

            resolveRequest = resolve;
        });

        jest.spyOn(

            SessionService,

            "getStatus"

        ).mockReturnValue(deferred);

        const pending = store.dispatch(

            fetchSessionStatus(context)
        );

        store.dispatch(
            signUserSuccess(USER_B)
        );

        resolveRequest(
            createSession("15")
        );

        const result = await pending;

        expect(
            fetchSessionStatus.rejected.match(result)
        ).toBe(true);

        expect(
            store.getState().session.ownerId
        ).toBe("24");

        expect(
            store.getState().session.session
        ).toBeNull();
    });

});

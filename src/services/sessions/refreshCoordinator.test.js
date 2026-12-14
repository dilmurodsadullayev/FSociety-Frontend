
// src/services/sessions/refreshCoordinator.test.js

import {
    createRefreshCoordinator,
} from "./refreshCoordinator";


// =========================================================
// TEST FIXTURES
// =========================================================

const SESSION_ID =
    "8755ea97-0832-4d8d-854a-fd005d8b071d";

const OTHER_SESSION_ID =
    "9755ea97-0832-4d8d-854a-fd005d8b071d";

const createSession = (overrides = {}) => ({
    session_id: SESSION_ID,
    user_id: 15,
    is_active: true,
    ...overrides,
});


// =========================================================
// HTTP ERROR FIXTURE
// =========================================================

const createHttpError = (
    status,
    code
) => {
    const error = new Error(
        code || `HTTP ${status}`
    );

    error.response = {
        status,
        data: {
            code,
        },
    };

    return error;
};


// =========================================================
// DEFERRED PROMISE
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
// MOCK BROWSER LOCK MANAGER
// =========================================================
//
// Simulates a shared exclusive lock between
// separate coordinator instances.
//
// =========================================================

const createMockLockManager = () => {
    const queues = new Map();

    return {
        request: jest.fn(
            (name, options, operation) => {
                const previous =
                    queues.get(name) ??
                    Promise.resolve();

                const current =
                    previous.then(operation);

                queues.set(
                    name,

                    current.then(
                        () => undefined,
                        () => undefined
                    )
                );

                return current;
            }
        ),
    };
};


// =========================================================
// REFRESH COORDINATOR TESTS
// =========================================================

describe("FSociety RefreshCoordinator", () => {

    let coordinator;

    beforeEach(() => {
        coordinator = createRefreshCoordinator({
            getLocks: () => null,
        });
    });


    // =====================================================
    // 1. VALID ACCESS SKIPS REFRESH
    // =====================================================

    test("does not rotate when access is already valid", async () => {
        const session = createSession();

        const probe = jest.fn()
            .mockResolvedValue(session);

        const rotate = jest.fn();

        const result = await coordinator.refresh({
            probe,
            rotate,
        });

        expect(result.session).toEqual(session);

        expect(result.rotated).toBe(false);

        expect(result.recovered).toBe(false);

        expect(probe).toHaveBeenCalledTimes(1);

        expect(rotate).not.toHaveBeenCalled();
    });


    // =====================================================
    // 2. EXPIRED ACCESS TRIGGERS ROTATION
    // =====================================================

    test("rotates an expired access session", async () => {
        const session = createSession();

        const probe = jest.fn()

            .mockRejectedValueOnce(
                createHttpError(401)
            )

            .mockResolvedValueOnce(session);

        const rotate = jest.fn()
            .mockResolvedValue({});

        const result = await coordinator.refresh({
            probe,
            rotate,
        });

        expect(result.session).toEqual(session);

        expect(result.rotated).toBe(true);

        expect(rotate).toHaveBeenCalledTimes(1);

        expect(probe).toHaveBeenCalledTimes(2);
    });


    // =====================================================
    // 3. SAME-TAB REQUESTS ARE SERIALIZED
    // =====================================================

    test("parallel same-tab refreshes rotate only once", async () => {
        let accessValid = false;

        const probe = jest.fn(async () => {
            if (!accessValid) {
                throw createHttpError(401);
            }

            return createSession();
        });

        const rotate = jest.fn(async () => {
            accessValid = true;
        });

        const results = await Promise.all([
            coordinator.refresh({
                probe,
                rotate,
            }),

            coordinator.refresh({
                probe,
                rotate,
            }),

            coordinator.refresh({
                probe,
                rotate,
            }),
        ]);

        expect(rotate).toHaveBeenCalledTimes(1);

        expect(results.map(
            (result) => result.rotated
        )).toEqual([
            true,
            false,
            false,
        ]);
    });


    // =====================================================
    // 4. MULTI-TAB LOCK COORDINATION
    // =====================================================

    test("shared browser locks prevent duplicate rotation", async () => {
        const locks = createMockLockManager();

        const tabA = createRefreshCoordinator({
            getLocks: () => locks,
        });

        const tabB = createRefreshCoordinator({
            getLocks: () => locks,
        });

        let accessValid = false;

        const probe = jest.fn(async () => {
            if (!accessValid) {
                throw createHttpError(401);
            }

            return createSession();
        });

        const rotate = jest.fn(async () => {
            accessValid = true;
        });

        const results = await Promise.all([
            tabA.refresh({
                probe,
                rotate,
            }),

            tabB.refresh({
                probe,
                rotate,
            }),
        ]);

        expect(locks.request)
            .toHaveBeenCalledTimes(2);

        expect(rotate)
            .toHaveBeenCalledTimes(1);

        expect(
            results.filter(
                (result) => result.rotated
            )
        ).toHaveLength(1);
    });


    // =====================================================
    // 5. STALE REFRESH CONFLICT RECOVERY
    // =====================================================

    test("recovers when another tab has rotated", async () => {
        const session = createSession();

        const probe = jest.fn()

            .mockRejectedValueOnce(
                createHttpError(401)
            )

            .mockResolvedValueOnce(session);

        const rotate = jest.fn()
            .mockRejectedValueOnce(
                createHttpError(
                    401,
                    "session_token_invalid"
                )
            );

        const result = await coordinator.refresh({
            probe,
            rotate,
        });

        expect(result.session).toEqual(session);

        expect(result.rotated).toBe(false);

        expect(result.recovered).toBe(true);
    });


    // =====================================================
    // 6. EXPIRED SESSION CANNOT RECOVER
    // =====================================================

    test("does not hide an idle-expired session", async () => {
        const error = createHttpError(
            401,
            "session_idle_expired"
        );

        const probe = jest.fn()
            .mockRejectedValue(
                createHttpError(401)
            );

        const rotate = jest.fn()
            .mockRejectedValue(error);

        await expect(
            coordinator.refresh({
                probe,
                rotate,
            })
        ).rejects.toBe(error);

        expect(rotate)
            .toHaveBeenCalledTimes(1);

        expect(probe)
            .toHaveBeenCalledTimes(1);
    });


    // =====================================================
    // 7. NETWORK ERROR DOES NOT TRIGGER ROTATION
    // =====================================================

    test("propagates temporary network errors", async () => {
        const error = new Error("Network Error");

        const probe = jest.fn()
            .mockRejectedValue(error);

        const rotate = jest.fn();

        await expect(
            coordinator.refresh({
                probe,
                rotate,
            })
        ).rejects.toBe(error);

        expect(rotate)
            .not.toHaveBeenCalled();
    });


    // =====================================================
    // 8. CSRF ERROR IS PRESERVED
    // =====================================================

    test("propagates CSRF failures without retry", async () => {
        const csrfError = createHttpError(
            403,
            "csrf_failed"
        );

        const probe = jest.fn()
            .mockRejectedValue(
                createHttpError(401)
            );

        const rotate = jest.fn()
            .mockRejectedValue(csrfError);

        await expect(
            coordinator.refresh({
                probe,
                rotate,
            })
        ).rejects.toBe(csrfError);

        expect(rotate)
            .toHaveBeenCalledTimes(1);
    });


    // =====================================================
    // 9. CHANGED SESSION ID IS REJECTED
    // =====================================================

    test("rejects a different session identifier", async () => {
        const probe = jest.fn()
            .mockResolvedValue(
                createSession({
                    session_id: OTHER_SESSION_ID,
                })
            );

        const rotate = jest.fn();

        await expect(
            coordinator.refresh({
                probe,
                rotate,

                expectedSession: {
                    sessionId: SESSION_ID,
                    userId: 15,
                },
            })
        ).rejects.toMatchObject({
            code: "session_changed",
        });

        expect(rotate)
            .not.toHaveBeenCalled();
    });


    // =====================================================
    // 10. CHANGED ACCOUNT IS REJECTED
    // =====================================================

    test("rejects a different authenticated user", async () => {
        const probe = jest.fn()
            .mockResolvedValue(
                createSession({
                    user_id: 24,
                })
            );

        const rotate = jest.fn();

        await expect(
            coordinator.refresh({
                probe,
                rotate,

                expectedSession: {
                    userId: 15,
                },
            })
        ).rejects.toMatchObject({
            code: "session_changed",
        });

        expect(rotate)
            .not.toHaveBeenCalled();
    });


    // =====================================================
    // 11. FAILED OPERATION RELEASES THE QUEUE
    // =====================================================

    test("allows the next operation after failure", async () => {
        const first = coordinator.runExclusive(
            async () => {
                throw new Error(
                    "Operation failed"
                );
            }
        );

        const second = coordinator.runExclusive(
            async () => "SUCCESS"
        );

        await expect(first)
            .rejects.toThrow(
                "Operation failed"
            );

        await expect(second)
            .resolves.toBe("SUCCESS");
    });


    // =====================================================
    // 12. STALE AUTHENTICATION CONTEXT IS REJECTED
    // =====================================================

    test("rejects a response after authentication changes", async () => {
        const deferred = createDeferred();
        const started = createDeferred();

        let generation = 1;

        const expectedGeneration = generation;

        const assertCurrent = () => {
            if (
                generation !==
                expectedGeneration
            ) {
                const error = new Error(
                    "Authentication changed"
                );

                error.code = "session_changed";

                throw error;
            }
        };

        const probe = jest.fn(() => {
            started.resolve();

            return deferred.promise;
        });

        const rotate = jest.fn();

        const pending = coordinator.refresh({
            probe,
            rotate,
            assertCurrent,
        });

        await started.promise;

        // Simulate logout or another login.

        generation += 1;

        deferred.resolve(
            createSession()
        );

        await expect(pending)
            .rejects.toMatchObject({
                code: "session_changed",
            });

        expect(rotate)
            .not.toHaveBeenCalled();
    });

});

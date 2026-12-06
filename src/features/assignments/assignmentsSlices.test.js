// src/features/assignments/assignmentsSlices.test.js

import {
    configureStore,
} from "@reduxjs/toolkit";

import api from "../../services/api";

import AuthReducer, {
    signUserStart,
    signUserSuccess,
    signUserFailure,
    signUserFailer,
    checkAuthSuccess,
    checkAuthFailure,
    logoutUser,
} from "../auth/Auth";

import assignmentsReducer, * as catalog
    from "./assignmentsSlice";

import assignmentSubmissionsReducer, * as student
    from "./assignmentSubmissionsSlice";

import assignmentMentorReducer, * as mentor
    from "./assignmentMentorSlice";


// =========================================================
// FSOCIETY — ASSIGNMENTS REDUX TESTS
// =========================================================
//
// Coverage:
//
// - Real Redux Toolkit reducer integration
// - Authentication conditions
// - Assignment catalog
// - Pagination
// - Independent request states
// - Stale responses
// - Request cancellation
// - Private workspace
// - Draft saving
// - Revision conflict handling
// - Concurrent write protection
// - Submission history
// - Mentor queue
// - Mentor review finalization
// - Authentication session isolation
//
// External HTTP requests are mocked.
//
// =========================================================


// =========================================================
// AXIOS MOCK
// =========================================================

jest.mock("../../services/api", () => ({
    __esModule: true,

    default: {
        get: jest.fn(),
        post: jest.fn(),
        patch: jest.fn(),
    },
}));


// =========================================================
// FIXTURES
// =========================================================

const STUDENT = {
    id: 1,
    username: "student",
    is_active: true,
    coins: 100,
};

const OTHER_STUDENT = {
    id: 2,
    username: "other_student",
    is_active: true,
    coins: 50,
};

const MENTOR = {
    id: 3,
    username: "mentor",
    is_active: true,
    is_superuser: true,
};

const SLUG = "python-mini-bankomat";

const OTHER_SLUG = "password-generator";

const ASSIGNMENT = {
    id: 10,
    slug: SLUG,
    title: "Python Mini Bankomat",
    reward_coins: 30,
    status: "published",
};

const OTHER_ASSIGNMENT = {
    id: 11,
    slug: OTHER_SLUG,
    title: "Password Generator",
    reward_coins: 15,
    status: "published",
};

const SUBMISSION = {
    id: 20,
    assignment: ASSIGNMENT,
    status: "draft",
    draft_code: "# Starter code\n",
    draft_revision: 0,
    attempt_count: 0,
    remaining_attempts: 3,
    can_edit_draft: true,
    can_submit: true,
    awarded_coins: 0,
};

const SAVED_SUBMISSION = {
    ...SUBMISSION,
    draft_code: "# Solution\nprint(100)\n",
    draft_revision: 1,
};

const SUBMITTED = {
    ...SAVED_SUBMISSION,
    status: "submitted",
    attempt_count: 1,
    remaining_attempts: 2,
    can_edit_draft: false,
    can_submit: false,
};

const ATTEMPT = {
    id: 30,
    submission: SUBMISSION.id,
    attempt_number: 1,
    draft_revision: 1,
    source_code: SAVED_SUBMISSION.draft_code,
};

const MENTOR_SUBMISSION = {
    id: SUBMISSION.id,
    assignment: ASSIGNMENT,
    student: STUDENT,
    status: "submitted",
    attempt_count: 1,
    final_score: null,
    awarded_coins: 0,
};

const REVIEW = {
    id: 40,
    attempt: ATTEMPT.id,
    submission_id: SUBMISSION.id,
    score: 95,
    decision: "accepted",
    feedback: "Ajoyib natija!",
    reward_coins: 30,
    notes: [],
};


// =========================================================
// TEST STORE
// =========================================================
//
// Use real reducers but isolate unrelated application
// middleware and event gift listeners.
//
// =========================================================

const createTestStore = () =>
    configureStore({
        reducer: {
            auth: AuthReducer,
            assignments: assignmentsReducer,
            assignmentSubmissions:
                assignmentSubmissionsReducer,
            assignmentMentor:
                assignmentMentorReducer,
        },

        devTools: false,
    });

const createAuthenticatedStore = (
    user = STUDENT
) => {
    const store = createTestStore();

    store.dispatch(
        signUserSuccess(user)
    );

    return store;
};

const createPage = (results = [], extra = {}) => ({
    count: results.length,
    next: null,
    previous: null,
    results,
    ...extra,
});


// =========================================================
// DEFERRED RESPONSE HELPER
// =========================================================
//
// Allows tests to resolve requests in a different order
// without using real delays or timers.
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
// ERROR FIXTURE
// =========================================================

const createHttpError = (
    status,
    data = {}
) => ({
    isAxiosError: true,

    response: {
        status,
        data,
    },
});


// =========================================================
// WORKSPACE FIXTURE HELPER
// =========================================================

const loadWorkspace = async (
    store,
    submission = SUBMISSION,
    slug = SLUG
) => {
    store.dispatch(
        student.openSubmissionWorkspace(slug)
    );

    api.get.mockResolvedValueOnce({
        data: submission,
    });

    await store.dispatch(
        student.fetchAssignmentSubmission(slug)
    ).unwrap();
};


// =========================================================
// TEST SETUP
// =========================================================

beforeEach(() => {
    api.get.mockReset();
    api.post.mockReset();
    api.patch.mockReset();
});


// =========================================================
// AUTHENTICATION TESTS
// =========================================================

describe("Assignments authentication", () => {
    test("all assignment slices initialize correctly", () => {
        const store = createTestStore();

        const state = store.getState();

        expect(state.assignments.ownerId).toBeNull();

        expect(
            state.assignmentSubmissions.ownerId
        ).toBeNull();

        expect(
            state.assignmentMentor.ownerId
        ).toBeNull();
    });

    test("anonymous catalog request is rejected before HTTP", async () => {
        const store = createTestStore();

        const action = await store.dispatch(
            catalog.fetchAssignments()
        );

        expect(
            action.meta.condition
        ).toBe(true);

        expect(api.get).not.toHaveBeenCalled();
    });

    test("anonymous submission request does not call HTTP", async () => {
        const store = createTestStore();

        const action = await store.dispatch(
            student.fetchMySubmissions()
        );

        expect(action.meta.condition).toBe(true);

        expect(api.get).not.toHaveBeenCalled();
    });

    test("anonymous mentor mutation does not call HTTP", async () => {
        const store = createTestStore();

        const action = await store.dispatch(
            mentor.createMentorAssignment({
                title: "Unauthorized assignment",
            })
        );

        expect(action.meta.condition).toBe(true);

        expect(api.post).not.toHaveBeenCalled();
    });

    test("login initializes ownerId in all slices", () => {
        const store = createAuthenticatedStore();

        const state = store.getState();

        expect(state.assignments.ownerId).toBe("1");

        expect(
            state.assignmentSubmissions.ownerId
        ).toBe("1");

        expect(
            state.assignmentMentor.ownerId
        ).toBe("1");
    });

    test("same account refresh preserves assignment data", async () => {
        const store = createAuthenticatedStore();

        api.get.mockResolvedValueOnce({
            data: createPage([ASSIGNMENT]),
        });

        await store.dispatch(
            catalog.fetchAssignments()
        ).unwrap();

        store.dispatch(
            checkAuthSuccess({
                ...STUDENT,
                coins: 130,
            })
        );

        expect(
            catalog.selectAssignments(
                store.getState()
            )
        ).toEqual([ASSIGNMENT]);
    });

    test("another account clears existing catalog", async () => {
        const store = createAuthenticatedStore();

        api.get.mockResolvedValueOnce({
            data: createPage([ASSIGNMENT]),
        });

        await store.dispatch(
            catalog.fetchAssignments()
        ).unwrap();

        store.dispatch(
            checkAuthSuccess(OTHER_STUDENT)
        );

        expect(
            catalog.selectAssignments(store.getState())
        ).toEqual([]);

        expect(
            store.getState().assignments.ownerId
        ).toBe("2");
    });
});


// =========================================================
// CATALOG TESTS
// =========================================================

describe("Assignment catalog Redux", () => {
    test("catalog loading and pagination are handled", async () => {
        const store = createAuthenticatedStore();

        const deferred = createDeferred();

        api.get.mockReturnValueOnce(
            deferred.promise
        );

        const pending = store.dispatch(
            catalog.fetchAssignments({
                page: 1,
            })
        );

        expect(
            catalog.selectAssignmentsLoading(
                store.getState()
            )
        ).toBe(true);

        deferred.resolve({
            data: createPage(
                [ASSIGNMENT],
                {
                    count: 12,
                    next: "/api/assignments/?page=2",
                }
            ),
        });

        await pending.unwrap();

        const state = store.getState();

        expect(
            catalog.selectAssignments(state)
        ).toEqual([ASSIGNMENT]);

        expect(
            catalog.selectAssignmentsCount(state)
        ).toBe(12);

        expect(
            catalog.selectAssignmentsNext(state)
        ).toBe("/api/assignments/?page=2");

        expect(
            catalog.selectAssignmentsPrevious(state)
        ).toBeNull();

        expect(
            catalog.selectAssignmentsLoaded(state)
        ).toBe(true);
    });

    test("catalog supports unpaginated results", async () => {
        const store = createAuthenticatedStore();

        api.get.mockResolvedValueOnce({
            data: [
                ASSIGNMENT,
                OTHER_ASSIGNMENT,
            ],
        });

        await store.dispatch(
            catalog.fetchAssignments()
        ).unwrap();

        expect(
            catalog.selectAssignmentsCount(
                store.getState()
            )
        ).toBe(2);
    });

    test("catalog stores normalized API errors", async () => {
        const store = createAuthenticatedStore();

        api.get.mockRejectedValueOnce(
            createHttpError(
                403,
                {
                    detail: "Forbidden",
                }
            )
        );

        await store.dispatch(
            catalog.fetchAssignments()
        );

        expect(
            catalog.selectAssignmentsError(
                store.getState()
            )
        ).toMatchObject({
            status: 403,
            isForbidden: true,
        });
    });

    test("topic and language requests have independent loading states", async () => {
        const store = createAuthenticatedStore();

        const topicsRequest = createDeferred();
        const languagesRequest = createDeferred();

        api.get
            .mockReturnValueOnce(
                topicsRequest.promise
            )
            .mockReturnValueOnce(
                languagesRequest.promise
            );

        const topicsPending = store.dispatch(
            catalog.fetchAssignmentTopics()
        );

        const languagesPending = store.dispatch(
            catalog.fetchAssignmentLanguages()
        );

        expect(
            catalog.selectAssignmentsLoading(
                store.getState()
            )
        ).toBe(false);

        expect(
            catalog.selectAssignmentTopicsLoading(
                store.getState()
            )
        ).toBe(true);

        topicsRequest.resolve({
            data: [
                { id: 1, name: "Python Core" },
            ],
        });

        await topicsPending.unwrap();

        expect(
            catalog.selectAssignmentTopicsLoading(
                store.getState()
            )
        ).toBe(false);

        expect(
            catalog.selectAssignmentLanguagesLoading(
                store.getState()
            )
        ).toBe(true);

        languagesRequest.resolve({
            data: [
                { id: 1, name: "Python" },
            ],
        });

        await languagesPending.unwrap();

        expect(
            catalog.selectAssignmentLanguages(
                store.getState()
            )
        ).toEqual([
            { id: 1, name: "Python" },
        ]);
    });
});


// =========================================================
// STALE RESPONSE PROTECTION
// =========================================================

describe("Assignments stale response protection", () => {
    test("older catalog request cannot overwrite newer results", async () => {
        const store = createAuthenticatedStore();

        const older = createDeferred();
        const newer = createDeferred();

        api.get
            .mockReturnValueOnce(older.promise)
            .mockReturnValueOnce(newer.promise);

        const first = store.dispatch(
            catalog.fetchAssignments({
                search: "Bankomat",
            })
        );

        const second = store.dispatch(
            catalog.fetchAssignments({
                search: "Password",
            })
        );

        newer.resolve({
            data: createPage([OTHER_ASSIGNMENT]),
        });

        await second.unwrap();

        older.resolve({
            data: createPage([ASSIGNMENT]),
        });

        await first.unwrap();

        expect(
            catalog.selectAssignments(
                store.getState()
            )
        ).toEqual([OTHER_ASSIGNMENT]);
    });

    test("older detail response cannot overwrite another assignment", async () => {
        const store = createAuthenticatedStore();

        const older = createDeferred();
        const newer = createDeferred();

        api.get
            .mockReturnValueOnce(older.promise)
            .mockReturnValueOnce(newer.promise);

        const first = store.dispatch(
            catalog.fetchAssignmentDetail(SLUG)
        );

        const second = store.dispatch(
            catalog.fetchAssignmentDetail(OTHER_SLUG)
        );

        newer.resolve({
            data: OTHER_ASSIGNMENT,
        });

        await second.unwrap();

        older.resolve({
            data: ASSIGNMENT,
        });

        await first.unwrap();

        expect(
            catalog.selectAssignmentDetail(
                store.getState()
            )
        ).toEqual(OTHER_ASSIGNMENT);

        expect(
            catalog.selectAssignmentDetailSlug(
                store.getState()
            )
        ).toBe(OTHER_SLUG);
    });

    test("clearing detail invalidates its pending response", async () => {
        const store = createAuthenticatedStore();

        const deferred = createDeferred();

        api.get.mockReturnValueOnce(
            deferred.promise
        );

        const pending = store.dispatch(
            catalog.fetchAssignmentDetail(SLUG)
        );

        store.dispatch(
            catalog.clearAssignmentDetail()
        );

        deferred.resolve({
            data: ASSIGNMENT,
        });

        await pending.unwrap();

        expect(
            catalog.selectAssignmentDetail(
                store.getState()
            )
        ).toBeNull();
    });

    test("aborted request clears loading without storing an error", async () => {
        const store = createAuthenticatedStore();

        const deferred = createDeferred();

        api.get.mockReturnValueOnce(
            deferred.promise
        );

        const pending = store.dispatch(
            catalog.fetchAssignments()
        );

        pending.abort();

        const action = await pending;

        expect(action.meta.aborted).toBe(true);

        expect(
            catalog.selectAssignmentsLoading(
                store.getState()
            )
        ).toBe(false);

        expect(
            catalog.selectAssignmentsError(
                store.getState()
            )
        ).toBeNull();

        deferred.resolve({
            data: createPage([ASSIGNMENT]),
        });
    });
});


// =========================================================
// STUDENT WORKSPACE TESTS
// =========================================================

describe("Student private workspace", () => {
    test("workspace must be opened before fetching", async () => {
        const store = createAuthenticatedStore();

        const action = await store.dispatch(
            student.fetchAssignmentSubmission(SLUG)
        );

        expect(action.meta.condition).toBe(true);

        expect(api.get).not.toHaveBeenCalled();
    });

    test("workspace stores saved draft and revision", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        const state = store.getState();

        expect(
            student.selectWorkspaceSubmission(state)
        ).toEqual(SUBMISSION);

        expect(
            student.selectSavedDraftCode(state)
        ).toBe(SUBMISSION.draft_code);

        expect(
            student.selectSavedDraftRevision(state)
        ).toBe(0);

        expect(
            student.selectCanEditDraft(state)
        ).toBe(true);
    });

    test("workspace supports nested submission response", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(
            store,
            {
                submission: SUBMISSION,
            }
        );

        expect(
            student.selectWorkspaceSubmission(
                store.getState()
            )
        ).toEqual(SUBMISSION);
    });

    test("missing submission is represented as null", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(
            store,
            {
                submission: null,
            }
        );

        expect(
            student.selectWorkspaceSubmission(
                store.getState()
            )
        ).toBeNull();
    });

    test("starting submission stores the backend draft", async () => {
        const store = createAuthenticatedStore();

        store.dispatch(
            student.openSubmissionWorkspace(SLUG)
        );

        api.post.mockResolvedValueOnce({
            data: SUBMISSION,
        });

        await store.dispatch(
            student.startAssignmentSubmission(SLUG)
        ).unwrap();

        expect(
            student.selectSavedDraftRevision(
                store.getState()
            )
        ).toBe(0);

        expect(
            student.selectWorkspaceSubmission(
                store.getState()
            )
        ).toEqual(SUBMISSION);
    });

    test("changing workspace removes previous private code", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        store.dispatch(
            student.openSubmissionWorkspace(
                OTHER_SLUG
            )
        );

        expect(
            student.selectSavedDraftCode(
                store.getState()
            )
        ).toBeNull();
    });

    test("closing workspace clears its source code", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        store.dispatch(
            student.closeSubmissionWorkspace()
        );

        expect(
            student.selectWorkspaceSubmission(
                store.getState()
            )
        ).toBeNull();
    });
});


// =========================================================
// STUDENT DRAFT SAVING
// =========================================================

describe("Student draft saving", () => {
    test("successful save stores server revision", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        api.patch.mockResolvedValueOnce({
            data: SAVED_SUBMISSION,
        });

        await store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: SAVED_SUBMISSION.draft_code,
                expected_revision: 0,
            })
        ).unwrap();

        expect(
            student.selectSavedDraftRevision(
                store.getState()
            )
        ).toBe(1);

        expect(
            student.selectSavedDraftCode(
                store.getState()
            )
        ).toBe(SAVED_SUBMISSION.draft_code);
    });

    test("revision conflict preserves saved draft", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        api.patch.mockRejectedValueOnce(
            createHttpError(
                409,
                {
                    detail: "Revision conflict",
                    current_revision: 5,
                }
            )
        );

        await store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: "print(999)",
                expected_revision: 0,
            })
        );

        const state = store.getState();

        expect(
            student.selectSavedDraftCode(state)
        ).toBe(SUBMISSION.draft_code);

        expect(
            student.selectSavedDraftRevision(state)
        ).toBe(0);

        expect(
            student.selectSubmissionRevisionConflict(state)
        ).toMatchObject({
            status: 409,
            currentRevision: 5,
            isConflict: true,
        });
    });

    test("string revision returned by DRF is normalized", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        api.patch.mockRejectedValueOnce(
            createHttpError(
                409,
                {
                    detail: "Revision conflict",
                    current_revision: "7",
                }
            )
        );

        await store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: "print(999)",
                expected_revision: 0,
            })
        );

        expect(
            student.selectSubmissionRevisionConflict(
                store.getState()
            ).currentRevision
        ).toBe(7);
    });

    test("network failure marks write result as uncertain", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        api.patch.mockRejectedValueOnce({
            isAxiosError: true,
            message: "Network Error",
        });

        await store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: "print(200)",
                expected_revision: 0,
            })
        );

        expect(
            student.selectSubmissionWriteUncertain(
                store.getState()
            )
        ).toBe(true);
    });

    test("older GET response cannot overwrite a completed save", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        const deferred = createDeferred();

        api.get.mockReturnValueOnce(
            deferred.promise
        );

        const pendingRead = store.dispatch(
            student.fetchAssignmentSubmission(SLUG)
        );

        api.patch.mockResolvedValueOnce({
            data: SAVED_SUBMISSION,
        });

        await store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: SAVED_SUBMISSION.draft_code,
                expected_revision: 0,
            })
        ).unwrap();

        deferred.resolve({
            data: SUBMISSION,
        });

        await pendingRead.unwrap();

        expect(
            student.selectSavedDraftRevision(
                store.getState()
            )
        ).toBe(1);
    });
});


// =========================================================
// CONCURRENT WORKSPACE WRITES
// =========================================================

describe("Workspace write protection", () => {
    test("second save is blocked during an active save", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        const deferred = createDeferred();

        api.patch.mockReturnValueOnce(
            deferred.promise
        );

        const first = store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: "print(100)",
                expected_revision: 0,
            })
        );

        const second = await store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: "print(200)",
                expected_revision: 0,
            })
        );

        expect(second.meta.condition).toBe(true);

        expect(api.patch).toHaveBeenCalledTimes(1);

        deferred.resolve({
            data: SAVED_SUBMISSION,
        });

        await first.unwrap();
    });

    test("submit is blocked while draft save is active", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        const deferred = createDeferred();

        api.patch.mockReturnValueOnce(
            deferred.promise
        );

        const pendingSave = store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: "print(100)",
                expected_revision: 0,
            })
        );

        const rejectedSubmit = await store.dispatch(
            student.submitAssignmentSolution({
                slug: SLUG,
                expected_revision: 0,
            })
        );

        expect(
            rejectedSubmit.meta.condition
        ).toBe(true);

        expect(api.post).not.toHaveBeenCalled();

        deferred.resolve({
            data: SAVED_SUBMISSION,
        });

        await pendingSave.unwrap();
    });

    test("duplicate submission is blocked while POST is pending", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(
            store,
            SAVED_SUBMISSION
        );

        const deferred = createDeferred();

        api.post.mockReturnValueOnce(
            deferred.promise
        );

        const payload = {
            slug: SLUG,
            expected_revision: 1,
            student_note: "Topshiriq bajarildi.",
        };

        const first = store.dispatch(
            student.submitAssignmentSolution(payload)
        );

        const second = await store.dispatch(
            student.submitAssignmentSolution(payload)
        );

        expect(second.meta.condition).toBe(true);

        expect(api.post).toHaveBeenCalledTimes(1);

        deferred.resolve({
            data: {
                submission: SUBMITTED,
                attempt: ATTEMPT,
                created: true,
            },
        });

        await first.unwrap();

        expect(
            student.selectWorkspaceSubmission(
                store.getState()
            ).status
        ).toBe("submitted");
    });

    test("navigation preserves active write lock", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        const deferred = createDeferred();

        api.patch.mockReturnValueOnce(
            deferred.promise
        );

        const pending = store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: "print(100)",
                expected_revision: 0,
            })
        );

        store.dispatch(
            student.openSubmissionWorkspace(
                OTHER_SLUG
            )
        );

        expect(
            student.selectSubmissionWriting(
                store.getState()
            )
        ).toBe(true);

        const blocked = await store.dispatch(
            student.startAssignmentSubmission(
                OTHER_SLUG
            )
        );

        expect(blocked.meta.condition).toBe(true);

        deferred.resolve({
            data: SAVED_SUBMISSION,
        });

        await pending.unwrap();

        expect(
            student.selectSubmissionWorkspaceSlug(
                store.getState()
            )
        ).toBe(OTHER_SLUG);

        expect(
            student.selectWorkspaceSubmission(
                store.getState()
            )
        ).toBeNull();

        expect(
            student.selectSubmissionWriting(
                store.getState()
            )
        ).toBe(false);
    });
});


// =========================================================
// SUBMISSION RESPONSE TESTS
// =========================================================

describe("Student submission responses", () => {
    test.each([true, false])(
        "submit preserves backend created flag: %p",
        async (created) => {
            const store = createAuthenticatedStore();

            await loadWorkspace(
                store,
                SAVED_SUBMISSION
            );

            api.post.mockResolvedValueOnce({
                data: {
                    submission: SUBMITTED,
                    attempt: ATTEMPT,
                    created,
                },
            });

            await store.dispatch(
                student.submitAssignmentSolution({
                    slug: SLUG,
                    expected_revision: 1,
                })
            ).unwrap();

            expect(
                student.selectSubmissionWriteState(
                    store.getState()
                ).created
            ).toBe(created);

            expect(
                student.selectWorkspaceSubmission(
                    store.getState()
                ).status
            ).toBe("submitted");

            expect(
                student.selectCanEditDraft(
                    store.getState()
                )
            ).toBe(false);
        }
    );

    test("successful submission invalidates old submission list", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(
            store,
            SAVED_SUBMISSION
        );

        api.get.mockResolvedValueOnce({
            data: createPage([SUBMISSION]),
        });

        await store.dispatch(
            student.fetchMySubmissions()
        ).unwrap();

        api.post.mockResolvedValueOnce({
            data: {
                submission: SUBMITTED,
                attempt: ATTEMPT,
                created: true,
            },
        });

        await store.dispatch(
            student.submitAssignmentSolution({
                slug: SLUG,
                expected_revision: 1,
            })
        ).unwrap();

        expect(
            student.selectMySubmissions(
                store.getState()
            )
        ).toEqual([]);
    });
});


// =========================================================
// STUDENT HISTORY TESTS
// =========================================================

describe("Student submission history", () => {
    test("attempt history preserves backend pagination", async () => {
        const store = createAuthenticatedStore();

        api.get.mockResolvedValueOnce({
            data: createPage(
                [ATTEMPT],
                { count: 3 }
            ),
        });

        await store.dispatch(
            student.fetchMySubmissionAttempts({
                submissionId: SUBMISSION.id,
                params: {
                    page: 1,
                },
            })
        ).unwrap();

        expect(
            student.selectMySubmissionAttempts(
                store.getState()
            )
        ).toEqual([ATTEMPT]);

        expect(
            student.selectMySubmissionAttemptsCount(
                store.getState()
            )
        ).toBe(3);
    });

    test("selected attempt preserves immutable source code", async () => {
        const store = createAuthenticatedStore();

        api.get.mockResolvedValueOnce({
            data: ATTEMPT,
        });

        await store.dispatch(
            student.fetchMySubmissionAttempt({
                submissionId: SUBMISSION.id,
                attemptId: ATTEMPT.id,
            })
        ).unwrap();

        expect(
            student.selectMySubmissionAttempt(
                store.getState()
            ).source_code
        ).toBe(ATTEMPT.source_code);
    });

    test("review detail exposes mentor feedback", async () => {
        const store = createAuthenticatedStore();

        api.get.mockResolvedValueOnce({
            data: REVIEW,
        });

        await store.dispatch(
            student.fetchMyAttemptReview({
                submissionId: SUBMISSION.id,
                attemptId: ATTEMPT.id,
            })
        ).unwrap();

        expect(
            student.selectMyAttemptReview(
                store.getState()
            )
        ).toEqual(REVIEW);
    });
});


// =========================================================
// MENTOR REDUX TESTS
// =========================================================

describe("Mentor assignments Redux", () => {
    test("mentor dashboard stores queue results", async () => {
        const store = createAuthenticatedStore(MENTOR);

        api.get.mockResolvedValueOnce({
            data: createPage(
                [MENTOR_SUBMISSION]
            ),
        });

        await store.dispatch(
            mentor.fetchMentorSubmissions({
                queue: "pending",
            })
        ).unwrap();

        expect(
            mentor.selectMentorSubmissions(
                store.getState()
            )
        ).toEqual([MENTOR_SUBMISSION]);

        expect(
            mentor.selectMentorSubmissionsCount(
                store.getState()
            )
        ).toBe(1);
    });

    test("assignment creation stores mutation result", async () => {
        const store = createAuthenticatedStore(MENTOR);

        const created = {
            ...ASSIGNMENT,
            status: "draft",
        };

        api.post.mockResolvedValueOnce({
            data: created,
        });

        await store.dispatch(
            mentor.createMentorAssignment({
                title: ASSIGNMENT.title,
            })
        ).unwrap();

        expect(
            mentor.selectMentorMutationResult(
                store.getState()
            )
        ).toEqual(created);

        expect(
            mentor.selectMentorMutationSucceeded(
                store.getState()
            )
        ).toBe(true);
    });

    test("mentor stores submitted source code", async () => {
        const store = createAuthenticatedStore(MENTOR);

        api.get.mockResolvedValueOnce({
            data: ATTEMPT,
        });

        await store.dispatch(
            mentor.fetchMentorSubmissionAttempt({
                submissionId: SUBMISSION.id,
                attemptId: ATTEMPT.id,
            })
        ).unwrap();

        expect(
            mentor.selectMentorAttemptSourceCode(
                store.getState()
            )
        ).toBe(ATTEMPT.source_code);
    });

    test("backend permission rejection is preserved", async () => {
        const store = createAuthenticatedStore(STUDENT);

        api.get.mockRejectedValueOnce(
            createHttpError(403)
        );

        await store.dispatch(
            mentor.fetchMentorSubmissions()
        );

        expect(
            mentor.selectMentorSubmissionsError(
                store.getState()
            )
        ).toMatchObject({
            status: 403,
            isForbidden: true,
        });
    });

    test("review finalization stores actual backend reward", async () => {
        const store = createAuthenticatedStore(MENTOR);

        const result = {
            submission: {
                ...MENTOR_SUBMISSION,
                status: "accepted",
                final_score: 95,
                awarded_coins: 30,
            },
            review: REVIEW,
        };

        api.post.mockResolvedValueOnce({
            data: result,
        });

        await store.dispatch(
            mentor.finalizeMentorReview({
                submissionId: SUBMISSION.id,
                attemptId: ATTEMPT.id,
                score: 95,
                decision: "accepted",
                feedback: "Ajoyib natija!",
            })
        ).unwrap();

        expect(
            mentor.selectMentorMutationResult(
                store.getState()
            )
        ).toEqual(result);

        // Mentor's own balance must not be changed
        // by accepting a student's solution.

        expect(
            store.getState().auth.user.coins
        ).toBe(MENTOR.coins);
    });

    test("duplicate review finalization is blocked", async () => {
        const store = createAuthenticatedStore(MENTOR);

        const deferred = createDeferred();

        api.post.mockReturnValueOnce(
            deferred.promise
        );

        const payload = {
            submissionId: SUBMISSION.id,
            attemptId: ATTEMPT.id,
            score: 95,
            decision: "accepted",
        };

        const first = store.dispatch(
            mentor.finalizeMentorReview(payload)
        );

        const second = await store.dispatch(
            mentor.finalizeMentorReview(payload)
        );

        expect(second.meta.condition).toBe(true);

        expect(api.post).toHaveBeenCalledTimes(1);

        deferred.resolve({
            data: {
                submission: {
                    ...MENTOR_SUBMISSION,
                    status: "accepted",
                },
                review: REVIEW,
            },
        });

        await first.unwrap();
    });

    test("review conflict preserves the current server status", async () => {
        const store = createAuthenticatedStore(MENTOR);

        api.post.mockRejectedValueOnce(
            createHttpError(
                409,
                {
                    detail: "Yechim avval baholangan.",
                    current_status: "accepted",
                }
            )
        );

        await store.dispatch(
            mentor.finalizeMentorReview({
                submissionId: SUBMISSION.id,
                attemptId: ATTEMPT.id,
                score: 95,
                decision: "accepted",
            })
        );

        expect(
            mentor.selectMentorMutationConflict(
                store.getState()
            )
        ).toMatchObject({
            status: 409,
            currentStatus: "accepted",
        });
    });

    test("review finalization invalidates old mentor queue", async () => {
        const store = createAuthenticatedStore(MENTOR);

        api.get.mockResolvedValueOnce({
            data: createPage([
                MENTOR_SUBMISSION,
            ]),
        });

        await store.dispatch(
            mentor.fetchMentorSubmissions({
                queue: "pending",
            })
        ).unwrap();

        api.post.mockResolvedValueOnce({
            data: {
                submission: {
                    ...MENTOR_SUBMISSION,
                    status: "accepted",
                },
                review: REVIEW,
            },
        });

        await store.dispatch(
            mentor.finalizeMentorReview({
                submissionId: SUBMISSION.id,
                attemptId: ATTEMPT.id,
                score: 95,
                decision: "accepted",
            })
        ).unwrap();

        expect(
            mentor.selectMentorSubmissions(
                store.getState()
            )
        ).toEqual([]);

        expect(
            mentor.selectMentorSubmissionsParams(
                store.getState()
            )
        ).toEqual({
            queue: "pending",
        });
    });

    test("pending mentor queue cannot restore old review state", async () => {
        const store = createAuthenticatedStore(MENTOR);

        const deferred = createDeferred();

        api.get.mockReturnValueOnce(
            deferred.promise
        );

        const pendingQueue = store.dispatch(
            mentor.fetchMentorSubmissions({
                queue: "pending",
            })
        );

        api.post.mockResolvedValueOnce({
            data: {
                submission: {
                    ...MENTOR_SUBMISSION,
                    status: "accepted",
                },
                review: REVIEW,
            },
        });

        await store.dispatch(
            mentor.finalizeMentorReview({
                submissionId: SUBMISSION.id,
                attemptId: ATTEMPT.id,
                score: 95,
                decision: "accepted",
            })
        ).unwrap();

        deferred.resolve({
            data: createPage([
                MENTOR_SUBMISSION,
            ]),
        });

        await pendingQueue.unwrap();

        expect(
            mentor.selectMentorSubmissions(
                store.getState()
            )
        ).toEqual([]);
    });
});


// =========================================================
// AUTHENTICATION SESSION ISOLATION
// =========================================================

describe("Private assignment session isolation", () => {
    test.each([
        ["logout", logoutUser],
        ["login start", signUserStart],
        ["login failure", signUserFailure],
        ["legacy login failure", signUserFailer],
        ["auth failure", checkAuthFailure],
    ])(
        "%s clears all private assignment caches",
        async (_name, authAction) => {
            const store = createAuthenticatedStore();

            await loadWorkspace(
                store,
                SAVED_SUBMISSION
            );

            api.get.mockResolvedValueOnce({
                data: createPage([ASSIGNMENT]),
            });

            await store.dispatch(
                catalog.fetchAssignments()
            ).unwrap();

            api.get.mockResolvedValueOnce({
                data: ATTEMPT,
            });

            await store.dispatch(
                mentor.fetchMentorSubmissionAttempt({
                    submissionId: SUBMISSION.id,
                    attemptId: ATTEMPT.id,
                })
            ).unwrap();

            store.dispatch(authAction());

            const state = store.getState();

            expect(
                state.assignments.ownerId
            ).toBeNull();

            expect(
                state.assignmentSubmissions.ownerId
            ).toBeNull();

            expect(
                state.assignmentMentor.ownerId
            ).toBeNull();

            expect(
                catalog.selectAssignments(state)
            ).toEqual([]);

            expect(
                student.selectSavedDraftCode(state)
            ).toBeNull();

            expect(
                mentor.selectMentorAttemptSourceCode(state)
            ).toBeNull();
        }
    );

    test("late catalog response cannot restore data after logout", async () => {
        const store = createAuthenticatedStore();

        const deferred = createDeferred();

        api.get.mockReturnValueOnce(
            deferred.promise
        );

        const pending = store.dispatch(
            catalog.fetchAssignments()
        );

        store.dispatch(logoutUser());

        deferred.resolve({
            data: createPage([ASSIGNMENT]),
        });

        await pending;

        expect(
            catalog.selectAssignments(
                store.getState()
            )
        ).toEqual([]);
    });

    test("late draft save cannot restore another user's code", async () => {
        const store = createAuthenticatedStore();

        await loadWorkspace(store);

        const deferred = createDeferred();

        api.patch.mockReturnValueOnce(
            deferred.promise
        );

        const pending = store.dispatch(
            student.saveAssignmentDraft({
                slug: SLUG,
                draft_code: "PRIVATE_STUDENT_CODE",
                expected_revision: 0,
            })
        );

        store.dispatch(logoutUser());

        store.dispatch(
            signUserSuccess(OTHER_STUDENT)
        );

        deferred.resolve({
            data: {
                ...SAVED_SUBMISSION,
                draft_code: "PRIVATE_STUDENT_CODE",
            },
        });

        await pending;

        expect(
            student.selectSavedDraftCode(
                store.getState()
            )
        ).toBeNull();

        expect(
            store.getState()
                .assignmentSubmissions.ownerId
        ).toBe("2");
    });

    test("late mentor attempt cannot restore private submitted code", async () => {
        const store = createAuthenticatedStore(MENTOR);

        const deferred = createDeferred();

        api.get.mockReturnValueOnce(
            deferred.promise
        );

        const pending = store.dispatch(
            mentor.fetchMentorSubmissionAttempt({
                submissionId: SUBMISSION.id,
                attemptId: ATTEMPT.id,
            })
        );

        store.dispatch(logoutUser());

        store.dispatch(
            signUserSuccess(STUDENT)
        );

        deferred.resolve({
            data: ATTEMPT,
        });

        await pending;

        expect(
            mentor.selectMentorAttemptSourceCode(
                store.getState()
            )
        ).toBeNull();
    });

    test("A to B to A account switch ignores original response", async () => {
        const store = createAuthenticatedStore(STUDENT);

        const deferred = createDeferred();

        api.get.mockReturnValueOnce(
            deferred.promise
        );

        const original = store.dispatch(
            catalog.fetchAssignments()
        );

        store.dispatch(
            signUserSuccess(OTHER_STUDENT)
        );

        store.dispatch(
            signUserSuccess(STUDENT)
        );

        api.get.mockResolvedValueOnce({
            data: createPage([OTHER_ASSIGNMENT]),
        });

        await store.dispatch(
            catalog.fetchAssignments()
        ).unwrap();

        deferred.resolve({
            data: createPage([ASSIGNMENT]),
        });

        await original;

        expect(
            catalog.selectAssignments(
                store.getState()
            )
        ).toEqual([OTHER_ASSIGNMENT]);
    });
});
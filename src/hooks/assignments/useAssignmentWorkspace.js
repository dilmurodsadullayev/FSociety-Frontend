import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { useLocation } from "react-router-dom";

import {
    useDispatch,
    useSelector,
    useStore,
} from "react-redux";

import {
    openSubmissionWorkspace,
    closeSubmissionWorkspace,

    fetchAssignmentSubmission,
    startAssignmentSubmission,
    saveAssignmentDraft,
    submitAssignmentSolution,

    clearSubmissionWriteError,

    selectSubmissionWorkspaceState,
    selectWorkspaceSubmission,
    selectSubmissionWriting,
} from "../../features/assignments/assignmentSubmissionsSlice";

import {
    ASSIGNMENT_REQUEST_STATUS,
} from "../../features/assignments/assignmentsSlice";

import {
    SUBMISSION_STATUS,
} from "../../services/assignments/assignmentsApi";

import {
    getAssignmentAvailability,
    isValidAssignmentSlug,
} from "../../utils/assignments/assignmentFormatters";

import {
    ASSIGNMENT_EDITOR_STATUS,
} from "../../components/assignments/workspace/AssignmentEditorStatusBar";


// =========================================================
// FSOCIETY — CODE LAB PRO
// STUDENT WORKSPACE CONTROLLER
// =========================================================
//
// Responsibilities:
//
// - Open and close student workspace
// - Fetch private student submission
// - Explicit submission initialization
// - Local draft management
// - Debounced autosave
// - Manual draft saving
// - Optimistic revision locking
// - Safe conflict reconciliation
// - Submission request locking
// - Account and assignment isolation
// - Stale response protection
// - Unsaved draft warning
//
// No source code execution.
// No private source code in localStorage.
//
// =========================================================


export const ASSIGNMENT_AUTOSAVE_DELAY = 2000;

const STATUS = ASSIGNMENT_EDITOR_STATUS;

const {
    SUCCEEDED,
} = ASSIGNMENT_REQUEST_STATUS;


// =========================================================
// INITIAL WORKSPACE STATE
// =========================================================

function createInitialState() {
    return {
        initial: true,

        loaded: false,

        submission: null,

        code: "",

        operation: null,

        error: null,

        syncRequired: null,

        remoteSubmission: null,

        autosavePaused: false,
    };
}


// =========================================================
// AUTHENTICATION VALIDATION
// =========================================================

function matchesAuthenticatedUser(state, userId) {
    const auth = state?.auth;

    const currentUserId =
        auth?.user?.id ??
        auth?.user?.pk ??
        null;

    return (
        userId !== null &&
        userId !== undefined &&

        auth?.isLoggedIn === true &&
        auth?.isLoading === false &&

        currentUserId !== null &&

        String(currentUserId) === String(userId)
    );
}


// =========================================================
// SUBMISSION RESPONSE VALIDATION
// =========================================================

function isValidSubmission(submission) {
    if (
        !submission ||
        typeof submission !== "object" ||
        Array.isArray(submission)
    ) {
        return false;
    }

    const id = submission.id;

    const validId =
        (
            typeof id === "number" &&
            Number.isSafeInteger(id) &&
            id > 0
        ) ||
        (
            typeof id === "string" &&
            /^[1-9]\d*$/.test(id)
        );

    return (
        validId &&

        typeof submission.draft_code === "string" &&

        Number.isSafeInteger(submission.draft_revision) &&

        submission.draft_revision >= 0
    );
}


// =========================================================
// EMPTY SUBMISSION RESPONSE
// =========================================================
//
// Only a successful GET response may confirm that
// the current student has not started an assignment.
//
// A failed request never means "no submission".
//
// =========================================================

function isEmptySubmissionResponse(response) {
    return (
        response === null ||

        (
            Boolean(response) &&

            typeof response === "object" &&

            !Array.isArray(response) &&

            Object.prototype.hasOwnProperty.call(
                response,
                "submission"
            ) &&

            response.submission === null
        )
    );
}


// =========================================================
// READ CONFIRMED REDUX WORKSPACE
// =========================================================

function readConfirmedSubmission(store, slug) {
    const state = store.getState();

    const workspace =
        selectSubmissionWorkspaceState(state);

    if (
        workspace?.slug !== slug ||
        workspace.status !== SUCCEEDED
    ) {
        throw new Error(
            "Serverdagi ish maydoni holati tasdiqlanmadi."
        );
    }

    const submission =
        selectWorkspaceSubmission(state);

    if (isValidSubmission(submission)) {
        const assignmentSlug =
            submission.assignment?.slug;

        if (
            assignmentSlug &&
            assignmentSlug !== slug
        ) {
            throw new Error(
                "Topshiriq va qoralama manzili mos kelmadi."
            );
        }

        return submission;
    }

    if (isEmptySubmissionResponse(workspace.data)) {
        return null;
    }

    throw new Error(
        "Submission API javobi kutilgan formatda emas."
    );
}


// =========================================================
// NORMALIZE WORKSPACE ERROR
// =========================================================

function normalizeWorkspaceError(error) {
    const rawStatus = error?.status;

    const status =
        rawStatus !== null &&
        rawStatus !== undefined &&
        Number.isInteger(Number(rawStatus))
            ? Number(rawStatus)
            : null;

    const message =
        typeof error === "string"
            ? error
            : typeof error?.message === "string"
                ? error.message
                : "Amalni bajarishda xatolik yuz berdi.";

    return {
        status,

        message,

        code: error?.code ?? null,

        currentRevision:
            error?.currentRevision ?? null,

        isConflict:
            error?.isConflict === true ||
            status === 409,

        isUncertain:
            error?.isAborted === true ||
            error?.isNetworkError === true ||
            status === null ||
            status >= 500 ||
            status === 408,
    };
}


// =========================================================
// LOCAL DRAFT STATE
// =========================================================

function hasUnsavedChanges(state) {
    return (
        isValidSubmission(state.submission) &&

        state.code !== state.submission.draft_code
    );
}


// =========================================================
// ACCEPTED SUBMISSION
// =========================================================

function isAcceptedSubmission(submission) {
    return (
        submission?.is_accepted === true ||

        submission?.status ===
            SUBMISSION_STATUS.ACCEPTED
    );
}


// =========================================================
// REMAINING ATTEMPTS
// =========================================================

function hasRemainingAttempts(submission) {
    if (
        !submission ||
        submission.has_remaining_attempts !== true
    ) {
        return false;
    }

    return (
        submission.remaining_attempts === null ||

        (
            Number.isSafeInteger(
                submission.remaining_attempts
            ) &&

            submission.remaining_attempts > 0
        )
    );
}


// =========================================================
// ASSIGNMENT AVAILABILITY
// =========================================================

function isAssignmentAvailable(assignment) {
    return (
        getAssignmentAvailability(
            assignment,
            Date.now()
        )?.available === true
    );
}


// =========================================================
// MERGE AUTHORITATIVE SERVER STATE
// =========================================================
//
// Cases:
//
// 1. No previous draft:
//    Initialize from server.
//
// 2. Local draft unchanged:
//    Adopt server state.
//
// 3. Server source equals previous saved source:
//    Preserve local edits and update confirmed revision.
//
// 4. Server source equals local source:
//    Local draft is already saved.
//
// 5. Both local and server source changed:
//    Require explicit conflict resolution.
//
// =========================================================

function mergeServerSubmission(current, incoming) {
    const previous = current.submission;

    const dirty = hasUnsavedChanges(current);

    const cleanState = {
        ...current,

        initial: false,

        loaded: true,

        operation: null,

        error: null,

        syncRequired: null,

        remoteSubmission: null,
    };

    // Initial workspace load.

    if (!previous) {
        return {
            ...cleanState,

            submission: incoming,

            code: incoming?.draft_code ?? "",
        };
    }

    // Never silently delete an existing local draft.

    if (!incoming) {
        return {
            ...current,

            initial: false,

            operation: null,

            autosavePaused: true,

            syncRequired: STATUS.UNCERTAIN,

            remoteSubmission: null,

            error: {
                message:
                    "Server avvalgi qoralamani qaytarmadi. Mahalliy kodingiz saqlab turildi.",
            },
        };
    }

    const sameSubmission =
        String(previous.id) === String(incoming.id);

    const sameServerCode =
        previous.draft_code === incoming.draft_code;

    const localMatchesServer =
        current.code === incoming.draft_code;

    // A dirty local draft must never be silently replaced
    // by a different submission or a different server code.

    if (
        dirty &&
        (
            !sameSubmission ||
            (
                !sameServerCode &&
                !localMatchesServer
            )
        )
    ) {
        return {
            ...current,

            initial: false,

            operation: null,

            autosavePaused: true,

            syncRequired: STATUS.CONFLICT,

            remoteSubmission: incoming,

            error: {
                message:
                    "Mahalliy va serverdagi kod bir-biridan farq qiladi. Qaysi variantni saqlashni tanlang.",
            },
        };
    }

    return {
        ...cleanState,

        submission: incoming,

        code:
            dirty
                ? current.code
                : incoming.draft_code,
    };
}


// =========================================================
// EDITOR STATUS DERIVATION
// =========================================================

function getEditorStatus(state, writing) {
    switch (state.operation) {
        case "load":
            return STATUS.LOADING;

        case "refresh":
            return STATUS.REFRESHING;

        case "start":
            return STATUS.STARTING;

        case "save":
            return STATUS.SAVING;

        case "submit":
            return STATUS.SUBMITTING;

        default:
            break;
    }

    if (state.syncRequired) {
        return state.syncRequired;
    }

    if (state.error) {
        return STATUS.ERROR;
    }

    if (state.initial || writing) {
        return STATUS.LOADING;
    }

    if (!state.submission) {
        return STATUS.IDLE;
    }

    if (hasUnsavedChanges(state)) {
        return STATUS.UNSAVED;
    }

    if (
        state.submission.can_edit_draft !== true
    ) {
        return STATUS.READ_ONLY;
    }

    return STATUS.SAVED;
}


// =========================================================
// MAIN WORKSPACE HOOK
// =========================================================
//
// IMPORTANT:
//
// The consuming component must be keyed by:
//
// userId + assignment.slug
//
// This prevents source code from surviving an
// account change or assignment change.
//
// =========================================================

export default function useAssignmentWorkspace({
    assignment,

    userId,

    enabled = true,
}) {
    const dispatch = useDispatch();

    const store = useStore();

    const slug = assignment?.slug;
    const { search } = useLocation();
    const dailyIds = new URLSearchParams(search).getAll("daily_item_id");

    // Parametr yo‘q bo‘lsa undefined, takrorlansa API null qiymatni rad etadi.
    const dailyItemId = dailyIds.length > 1 ? null : dailyIds[0];

    const validWorkspace =
        enabled &&
        isValidAssignmentSlug(slug) &&
        userId !== null &&
        userId !== undefined;


    // =====================================================
    // REDUX STATE
    // =====================================================

    const authenticated = useSelector(
        (state) =>
            matchesAuthenticatedUser(
                state,
                userId
            )
    );

    const writing = useSelector(
        selectSubmissionWriting
    );


    // =====================================================
    // LOCAL STATE AND REFERENCES
    // =====================================================

    const [state, setState] =
        useState(createInitialState);

    const stateRef = useRef(state);

    const sessionRef = useRef(null);

    const [autosaveEnabled, setAutosaveEnabled] =
        useState(true);


    // =====================================================
    // SESSION VALIDATION
    // =====================================================

    const isCurrentSession = useCallback(
        (session) => (
            Boolean(session) &&

            sessionRef.current === session &&

            session.active === true &&

            matchesAuthenticatedUser(
                store.getState(),
                userId
            )
        ),

        [store, userId]
    );


    // =====================================================
    // SYNCHRONOUS LOCAL STATE UPDATE
    // =====================================================
    //
    // The reference prevents double clicks and rapid
    // events from using an outdated render snapshot.
    //
    // =====================================================

    const updateState = useCallback(
        (session, updater) => {
            if (!isCurrentSession(session)) {
                return false;
            }

            const nextState =
                typeof updater === "function"
                    ? updater(stateRef.current)
                    : updater;

            stateRef.current = nextState;

            setState(nextState);

            return true;
        },

        [isCurrentSession]
    );


    // =====================================================
    // OPEN / CLOSE WORKSPACE
    // =====================================================

    useEffect(() => {
        if (!validWorkspace || !authenticated) {
            return undefined;
        }

        const session = {
            active: true,

            busy: false,

            readRequest: null,
        };

        sessionRef.current = session;

        updateState(
            session,
            createInitialState()
        );

        dispatch(
            openSubmissionWorkspace(slug)
        );

        return () => {
            session.active = false;

            // Only abort read requests.
            // Writes may already have committed on the server.

            session.readRequest?.abort();

            if (sessionRef.current === session) {
                sessionRef.current = null;

                const currentState =
                    store.getState();

                const currentWorkspace =
                    selectSubmissionWorkspaceState(
                        currentState
                    );

                if (
                    matchesAuthenticatedUser(
                        currentState,
                        userId
                    ) &&
                    currentWorkspace?.slug === slug
                ) {
                    dispatch(
                        closeSubmissionWorkspace()
                    );
                }
            }
        };

    }, [
        dispatch,
        store,
        slug,
        userId,
        validWorkspace,
        authenticated,
        updateState,
    ]);


    // =====================================================
    // GET ACTIVE SESSION
    // =====================================================

    const getAvailableSession = useCallback(() => {
        const session =
            sessionRef.current;

        if (
            !isCurrentSession(session) ||

            session.busy ||

            selectSubmissionWriting(
                store.getState()
            )
        ) {
            return null;
        }

        const workspace =
            selectSubmissionWorkspaceState(
                store.getState()
            );

        if (workspace?.slug !== slug) {
            return null;
        }

        return session;

    }, [
        isCurrentSession,
        store,
        slug,
    ]);


    // =====================================================
    // FETCH / RECONCILE SERVER WORKSPACE
    // =====================================================

    const fetchWorkspace = useCallback(
        async ({ initial = false } = {}) => {
            const session =
                getAvailableSession();

            if (!session) {
                return false;
            }

            session.busy = true;

            updateState(
                session,

                (current) => ({
                    ...current,

                    initial: false,

                    operation:
                        initial
                            ? "load"
                            : "refresh",

                    error: null,
                })
            );

            try {
                const request =
                    dispatch(
                        fetchAssignmentSubmission(slug)
                    );

                session.readRequest = request;

                await request.unwrap();

                if (!isCurrentSession(session)) {
                    return false;
                }

                const incoming =
                    readConfirmedSubmission(
                        store,
                        slug
                    );

                updateState(
                    session,

                    (current) =>
                        mergeServerSubmission(
                            current,
                            incoming
                        )
                );

                dispatch(
                    clearSubmissionWriteError()
                );

                return (
                    stateRef.current.syncRequired === null
                );

            } catch (error) {
                updateState(
                    session,

                    (current) => ({
                        ...current,

                        initial: false,

                        operation: null,

                        error:
                            normalizeWorkspaceError(error),

                        autosavePaused: true,

                        // Preserve the existing local draft.
                        // Failed GET must not authorize writes.

                        syncRequired:
                            current.syncRequired ||
                            (
                                current.submission
                                    ? STATUS.UNCERTAIN
                                    : null
                            ),
                    })
                );

                return false;

            } finally {
                session.busy = false;

                session.readRequest = null;
            }
        },

        [
            dispatch,
            store,
            slug,
            getAvailableSession,
            isCurrentSession,
            updateState,
        ]
    );


    // =====================================================
    // INITIAL GET REQUEST
    // =====================================================
    //
    // Wait for an existing write operation to finish.
    // This is especially important when navigating between
    // assignments while another draft is being saved.
    //
    // =====================================================

    useEffect(() => {
        if (
            !validWorkspace ||

            !authenticated ||

            !state.initial ||

            writing
        ) {
            return;
        }

        void fetchWorkspace({
            initial: true,
        });

    }, [
        validWorkspace,
        authenticated,
        state.initial,
        writing,
        fetchWorkspace,
    ]);


    // =====================================================
    // EXECUTE MUTATION
    // =====================================================
    //
    // Every write is serialized through a local lock
    // and the existing Redux write lock.
    //
    // Never automatically retry an uncertain write.
    //
    // =====================================================

    const executeMutation = useCallback(
        async (
            session,
            operation,
            thunk,
            applyResponse
        ) => {
            if (
                !isCurrentSession(session) ||

                session.busy ||

                selectSubmissionWriting(
                    store.getState()
                )
            ) {
                return false;
            }

            session.busy = true;

            updateState(
                session,

                (current) => ({
                    ...current,

                    operation,

                    error: null,
                })
            );

            try {
                const payload =
                    await dispatch(thunk).unwrap();

                if (!isCurrentSession(session)) {
                    return false;
                }

                const confirmed =
                    readConfirmedSubmission(
                        store,
                        slug
                    );

                if (!confirmed) {
                    throw new Error(
                        "Server amalni bajarganidan keyin qoralama ma’lumotlari qaytmadi."
                    );
                }

                updateState(
                    session,

                    (current) =>
                        applyResponse(
                            current,
                            confirmed,
                            payload
                        )
                );

                return true;

            } catch (error) {
                const normalized =
                    normalizeWorkspaceError(error);

                updateState(
                    session,

                    (current) => ({
                        ...current,

                        operation: null,

                        error: normalized,

                        autosavePaused: true,

                        syncRequired:
                            normalized.isConflict
                                ? STATUS.CONFLICT
                                : normalized.isUncertain
                                    ? STATUS.UNCERTAIN
                                    : null,

                        remoteSubmission: null,
                    })
                );

                return false;

            } finally {
                session.busy = false;
            }
        },

        [
            dispatch,
            store,
            slug,
            isCurrentSession,
            updateState,
        ]
    );


    // =====================================================
    // START PRIVATE SUBMISSION
    // =====================================================

    const start = useCallback(async () => {
        const session =
            getAvailableSession();

        const current =
            stateRef.current;

        const ownerId =
            assignment?.created_by?.id ??
            assignment?.created_by?.pk ??
            null;

        const isOwner =
            ownerId !== null &&
            String(ownerId) === String(userId);

        if (
            !session ||

            isOwner ||

            !current.loaded ||

            current.submission ||

            current.operation ||

            current.syncRequired ||

            !isAssignmentAvailable(assignment)
        ) {
            return false;
        }

        return executeMutation(
            session,

            "start",

            startAssignmentSubmission(slug),

            (previous, confirmed) => ({
                ...previous,

                loaded: true,

                submission: confirmed,

                code: confirmed.draft_code,

                operation: null,

                error: null,

                syncRequired: null,

                remoteSubmission: null,

                autosavePaused: false,
            })
        );

    }, [
        assignment,
        userId,
        slug,
        getAvailableSession,
        executeMutation,
    ]);


    // =====================================================
    // UPDATE LOCAL SOURCE
    // =====================================================
    //
    // Editing remains possible during a draft save.
    //
    // The source sent to the server is a separate
    // snapshot, so new keystrokes are not overwritten.
    //
    // =====================================================

    const changeCode = useCallback(
        (nextCode) => {
            const session =
                sessionRef.current;

            const current =
                stateRef.current;

            if (
                !isCurrentSession(session) ||

                typeof nextCode !== "string" ||

                current.submission?.can_edit_draft !== true ||

                current.syncRequired ||

                (
                    current.operation !== null &&
                    current.operation !== "save"
                )
            ) {
                return;
            }

            updateState(
                session,

                (previous) => ({
                    ...previous,

                    code: nextCode,
                })
            );
        },

        [
            isCurrentSession,
            updateState,
        ]
    );


    // =====================================================
    // SAVE DRAFT
    // =====================================================

    const saveDraft = useCallback(async () => {
        const session =
            getAvailableSession();

        const current =
            stateRef.current;

        const submission =
            current.submission;

        if (
            !session ||

            !current.loaded ||

            !isValidSubmission(submission) ||

            submission.can_edit_draft !== true ||

            isAcceptedSubmission(submission) ||

            current.operation ||

            current.syncRequired ||

            !hasUnsavedChanges(current) ||

            !isAssignmentAvailable(assignment)
        ) {
            return false;
        }

        // Capture source and revision before the request.

        const sourceSnapshot =
            current.code;

        const revisionSnapshot =
            submission.draft_revision;

        const submissionId =
            String(submission.id);

        return executeMutation(
            session,

            "save",

            saveAssignmentDraft({
                slug,

                draft_code:
                    sourceSnapshot,

                expected_revision:
                    revisionSnapshot,
            }),

            (latest, confirmed) => {

                // A successful response must match
                // the exact draft sent to the server.

                if (
                    String(confirmed.id) !== submissionId ||

                    confirmed.draft_code !== sourceSnapshot ||

                    confirmed.draft_revision <= revisionSnapshot
                ) {
                    throw new Error(
                        "Saqlangan kod yoki revision server javobi bilan mos kelmadi."
                    );
                }

                return {
                    ...latest,

                    submission: confirmed,

                    // Preserve newer local keystrokes.
                    code: latest.code,

                    operation: null,

                    error: null,

                    syncRequired: null,

                    remoteSubmission: null,

                    autosavePaused: false,
                };
            }
        );

    }, [
        assignment,
        slug,
        getAvailableSession,
        executeMutation,
    ]);


    // =====================================================
    // SUBMIT SOLUTION
    // =====================================================
    //
    // Only submit a server-confirmed draft.
    //
    // The caller must request explicit student confirmation
    // before invoking this method.
    //
    // =====================================================

    const submitSolution = useCallback(
        async (studentNote = "") => {
            const session =
                getAvailableSession();

            const current =
                stateRef.current;

            const submission =
                current.submission;

            if (
                !session ||

                !current.loaded ||

                !isValidSubmission(submission) ||

                submission.can_submit !== true ||

                isAcceptedSubmission(submission) ||

                !hasRemainingAttempts(submission) ||

                current.operation ||

                current.error ||

                current.syncRequired ||

                hasUnsavedChanges(current) ||

                !current.code.trim() ||

                typeof studentNote !== "string" ||

                !isAssignmentAvailable(assignment)
            ) {
                return false;
            }

            const submissionId =
                String(submission.id);

            const expectedRevision =
                submission.draft_revision;

            return executeMutation(
                session,

                "submit",

                submitAssignmentSolution({
                    slug,
                    daily_item_id: dailyItemId,

                    expected_revision:
                        expectedRevision,

                    student_note:
                        studentNote,
                }),

                (latest, confirmed) => {

                    if (
                        String(confirmed.id) !== submissionId ||

                        confirmed.draft_revision !== expectedRevision ||

                        confirmed.draft_code !== latest.code
                    ) {
                        throw new Error(
                            "Yuborilgan yechimning server holati tasdiqlanmadi."
                        );
                    }

                    return {
                        ...latest,

                        submission: confirmed,

                        code:
                            confirmed.draft_code,

                        operation: null,

                        error: null,

                        syncRequired: null,

                        remoteSubmission: null,

                        autosavePaused: false,
                    };
                }
            );
        },

        [
            assignment,
            slug,
            dailyItemId,
            getAvailableSession,
            executeMutation,
        ]
    );


    // =====================================================
    // MANUAL SERVER RECONCILIATION
    // =====================================================

    const reconcile = useCallback(
        () => fetchWorkspace({
            initial: false,
        }),

        [fetchWorkspace]
    );


    // =====================================================
    // EXPLICIT CONFLICT RESOLUTION
    // =====================================================
    //
    // strategy:
    //
    // "server":
    //     Use the server source.
    //
    // "local":
    //     Keep local source and adopt confirmed revision.
    //     A separate manual save is still required.
    //
    // =====================================================

    const resolveConflict = useCallback(
        (strategy) => {
            const session =
                getAvailableSession();

            const current =
                stateRef.current;

            const remote =
                current.remoteSubmission;

            if (
                !session ||

                current.syncRequired !== STATUS.CONFLICT ||

                !isValidSubmission(remote) ||

                !["server", "local"].includes(strategy)
            ) {
                return false;
            }

            const keepLocal =
                strategy === "local";

            if (
                keepLocal &&
                (
                    String(remote.id) !==
                        String(current.submission?.id) ||

                    remote.can_edit_draft !== true ||

                    isAcceptedSubmission(remote) ||

                    !isAssignmentAvailable(assignment)
                )
            ) {
                return false;
            }

            updateState(
                session,

                (previous) => ({
                    ...previous,

                    submission: remote,

                    code:
                        keepLocal
                            ? previous.code
                            : remote.draft_code,

                    operation: null,

                    error: null,

                    syncRequired: null,

                    remoteSubmission: null,

                    // Never immediately overwrite the server
                    // after choosing the local version.

                    autosavePaused: keepLocal,
                })
            );

            dispatch(
                clearSubmissionWriteError()
            );

            return true;
        },

        [
            assignment,
            dispatch,
            getAvailableSession,
            updateState,
        ]
    );


    // =====================================================
    // DERIVED WORKSPACE STATE
    // =====================================================

    const active =
        validWorkspace && authenticated;

    const submission =
        active
            ? state.submission
            : null;

    const code =
        active
            ? state.code
            : "";

    const dirty =
        active &&
        hasUnsavedChanges(state);

    const busy =
        Boolean(
            state.operation ||
            writing
        );

    const available =
        active &&
        isAssignmentAvailable(assignment);

    const accepted =
        isAcceptedSubmission(submission);

    const readOnly =
        !active ||

        !submission ||

        submission.can_edit_draft !== true ||

        accepted ||

        Boolean(state.syncRequired) ||

        (
            state.operation !== null &&
            state.operation !== "save"
        ) ||

        (
            writing &&
            state.operation !== "save"
        );

    const canStart =
        active &&
        available &&
        state.loaded &&
        !submission &&
        !busy &&
        !state.syncRequired;

    const canSave =
        active &&
        available &&
        dirty &&
        !readOnly &&
        !busy;

    const canSubmit =
        active &&
        available &&
        Boolean(submission) &&
        submission.can_submit === true &&
        !accepted &&
        hasRemainingAttempts(submission) &&
        !dirty &&
        !busy &&
        !state.syncRequired &&
        !state.error &&
        code.trim().length > 0;

    const status =
        active
            ? getEditorStatus(
                state,
                writing
            )
            : STATUS.IDLE;


    // =====================================================
    // DEBOUNCED AUTOSAVE
    // =====================================================
    //
    // Autosave is cancelled and rescheduled whenever
    // the source changes.
    //
    // After a failed write it remains paused until
    // a successful manual save or explicit recovery.
    //
    // =====================================================

    useEffect(() => {
        if (
            !autosaveEnabled ||

            state.autosavePaused ||

            !canSave ||

            status !== STATUS.UNSAVED
        ) {
            return undefined;
        }

        const timeout = window.setTimeout(
            () => {
                void saveDraft();
            },

            ASSIGNMENT_AUTOSAVE_DELAY
        );

        return () => {
            window.clearTimeout(timeout);
        };

    }, [
        autosaveEnabled,
        state.autosavePaused,
        canSave,
        status,
        code,
        saveDraft,
    ]);


    // =====================================================
    // BROWSER EXIT WARNING
    // =====================================================
    //
    // Warn on reload, tab close, and external navigation.
    //
    // SPA route blocking will be integrated separately.
    //
    // =====================================================

    useEffect(() => {
        if (
            !active ||
            (
                !dirty &&
                !["save", "submit", "start"].includes(
                    state.operation
                ) &&
                !state.syncRequired
            )
        ) {
            return undefined;
        }

        const handleBeforeUnload = (event) => {
            event.preventDefault();

            event.returnValue = "";
        };

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () => {
            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );
        };

    }, [
        active,
        dirty,
        state.operation,
        state.syncRequired,
    ]);


    // =====================================================
    // PUBLIC WORKSPACE INTERFACE
    // =====================================================

    return {
        active,
        dailyItemId,

        loaded:
            active && state.loaded,

        loading:
            active &&
            (
                state.initial ||
                state.operation === "load"
            ),

        busy,

        submission,

        code,

        dirty,

        status,

        readOnly,

        canStart,

        canSave,

        canSubmit,

        revision:
            submission?.draft_revision ?? null,

        savedAt:
            submission?.draft_updated_at ?? null,

        error:
            active ? state.error : null,

        syncRequired:
            active ? state.syncRequired : null,

        remoteSubmission:
            active
                ? state.remoteSubmission
                : null,

        autosaveEnabled,

        autosavePaused:
            state.autosavePaused,

        setAutosaveEnabled,

        changeCode,

        start,

        saveDraft,

        submitSolution,

        reconcile,

        resolveConflict,
    };
}
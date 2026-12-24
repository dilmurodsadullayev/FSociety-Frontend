import {
    createAsyncThunk,
    createSlice,
    isAnyOf,
} from "@reduxjs/toolkit";

import api, {
    getDailyTasksError,
} from "../../services/dailyTasks/mentorDailyTasksApi";

import {
    signUserStart,
    signUserSuccess,
    signUserFailure,
    signUserFailer,
    checkAuthSuccess,
    checkAuthFailure,
    logoutUser,
} from "../auth/Auth";


// =========================================================
// INITIAL STATE
// =========================================================

const slot = () => ({
    data: null,
    status: "idle",
    error: null,
    requestId: null,
});

const initial = (ownerId = null) => ({
    ownerId,

    list: {
        ...slot(),
        params: null,
    },

    detail: {
        ...slot(),
        planId: null,
    },

    mutation: {
        ...slot(),
        operation: null,
        planId: null,
    },
});


// =========================================================
// OWNER
// =========================================================

function owner(payload) {
    const user = payload?.user ?? payload;

    const id = user?.id ?? user?.pk;

    return /^[1-9]\d*$/.test(String(id))
        ? String(id)
        : null;
}


// =========================================================
// UNIVERSAL ASYNC THUNK
// =========================================================

function task(name, run, write = false) {
    return createAsyncThunk(
        "mentorDailyTasks/" + name,

        async (arg, tools) => {
            const {
                signal,
                getState,
                requestId,
                dispatch,
            } = tools;

            try {
                const result = await run(
                    arg,
                    { signal }
                );

                const state =
                    getState().mentorDailyTasks;


                // =========================================
                // MULTIPLE ASSIGNMENT SUPPORT
                // =========================================

                const deferred =
                    name === "addItem" &&
                    arg?.deferRefresh === true;


                // =========================================
                // AUTO REFRESH
                // =========================================

                if (
                    write &&
                    !deferred &&
                    !signal.aborted &&
                    state.mutation.requestId === requestId
                ) {
                    if (state.list.params) {
                        dispatch(
                            fetchMentorPlans(
                                state.list.params
                            )
                        );
                    }

                    const id = state.mutation.planId;

                    if (
                        id &&
                        id === state.detail.planId
                    ) {
                        dispatch(
                            fetchMentorPlan(id)
                        );
                    }
                }

                return result;

            } catch (error) {
                if (signal.aborted) {
                    throw error;
                }

                return tools.rejectWithValue(
                    getDailyTasksError(error)
                );
            }
        },

        {
            condition: (_, { getState }) => {
                const {
                    auth,
                    mentorDailyTasks: state,
                } = getState();

                return (
                    auth?.isLoggedIn === true &&
                    auth.isLoading === false &&
                    !!state?.ownerId &&
                    state.ownerId === owner(auth.user) &&
                    (!write || !state.mutation.requestId)
                );
            },
        }
    );
}


// =========================================================
// FETCH PLANS
// =========================================================

export const fetchMentorPlans = task(
    "list",
    api.getPlans
);


// =========================================================
// FETCH PLAN DETAIL
// =========================================================

export const fetchMentorPlan = task(
    "detail",
    api.getPlan
);


// =========================================================
// CREATE PLAN
// =========================================================

export const createDailyPlan = task(
    "create",
    api.createPlan,
    true
);


// =========================================================
// UPDATE PLAN
// =========================================================

export const updateDailyPlan = task(
    "update",

    ({ planId, data }, opts) =>
        api.updatePlan(
            planId,
            data,
            opts
        ),

    true
);


// =========================================================
// PUBLISH PLAN
// =========================================================

export const publishDailyPlan = task(
    "publish",

    ({ planId }, opts) =>
        api.publishPlan(
            planId,
            opts
        ),

    true
);


// =========================================================
// CANCEL PLAN
// =========================================================

export const cancelDailyPlan = task(
    "cancel",

    ({ planId }, opts) =>
        api.cancelPlan(
            planId,
            opts
        ),

    true
);


// =========================================================
// ADD ASSIGNMENT
// =========================================================

export const addDailyItem = task(
    "addItem",

    ({
        planId,
        assignmentId,
        isBonus,
    }, opts) =>
        api.addItem(
            planId,
            assignmentId,
            isBonus,
            opts
        ),

    true
);


// =========================================================
// UPDATE ASSIGNMENT
// =========================================================

export const updateDailyItem = task(
    "updateItem",

    ({
        planId,
        itemId,
        isBonus,
    }, opts) =>
        api.updateItem(
            planId,
            itemId,
            isBonus,
            opts
        ),

    true
);


// =========================================================
// REMOVE ASSIGNMENT
// =========================================================

export const removeDailyItem = task(
    "removeItem",

    ({ planId, itemId }, opts) =>
        api.removeItem(
            planId,
            itemId,
            opts
        ),

    true
);


// =========================================================
// REORDER ASSIGNMENTS
// =========================================================

export const reorderDailyItems = task(
    "reorder",

    ({ planId, itemIds }, opts) =>
        api.reorderItems(
            planId,
            itemIds,
            opts
        ),

    true
);


// =========================================================
// UNIVERSAL REDUCER BINDING
// =========================================================

function bind(builder, key, thunk) {
    // PENDING

    builder.addCase(
        thunk.pending,

        (state, { meta }) => {
            const part = state[key];

            Object.assign(
                part,
                slot(),
                {
                    status: "loading",
                    requestId: meta.requestId,
                }
            );

            if (key === "list") {
                const {
                    page = 1,
                    page_size = 6,
                } = meta.arg ?? {};

                part.params = {
                    page,
                    page_size,
                };

            } else if (key === "detail") {
                part.planId = String(
                    meta.arg
                ).trim();

            } else {
                part.operation =
                    thunk.typePrefix.split("/")[1];

                part.planId =
                    meta.arg?.planId == null
                        ? null
                        : String(
                            meta.arg.planId
                        ).trim();
            }
        }
    );


    // FULFILLED

    builder.addCase(
        thunk.fulfilled,

        (state, { meta, payload }) => {
            const part = state[key];

            if (part.requestId !== meta.requestId) {
                return;
            }

            Object.assign(part, {
                status: "succeeded",
                requestId: null,
                data: payload,
            });
        }
    );


    // REJECTED

    builder.addCase(
        thunk.rejected,

        (state, { meta, payload, error }) => {
            const part = state[key];

            if (part.requestId !== meta.requestId) {
                return;
            }

            part.requestId = null;

            if (
                meta.aborted ||
                payload?.isAborted
            ) {
                part.status =
                    key === "mutation"
                        ? "uncertain"
                        : "idle";

                return;
            }

            part.status =
                key === "mutation" &&
                payload?.isNetworkError
                    ? "uncertain"
                    : "failed";

            part.error = payload ?? {
                message: error.message,
            };
        }
    );
}


// =========================================================
// SLICE
// =========================================================

const slice = createSlice({
    name: "mentorDailyTasks",

    initialState: initial(),

    reducers: {
        clearMentorPlan(state) {
            state.detail = initial().detail;
        },

        clearMentorMutation(state) {
            if (!state.mutation.requestId) {
                state.mutation =
                    initial().mutation;
            }
        },
    },

    extraReducers(builder) {
        bind(
            builder,
            "list",
            fetchMentorPlans
        );

        bind(
            builder,
            "detail",
            fetchMentorPlan
        );

        for (const thunk of [
            createDailyPlan,
            updateDailyPlan,
            publishDailyPlan,
            cancelDailyPlan,
            addDailyItem,
            updateDailyItem,
            removeDailyItem,
            reorderDailyItems,
        ]) {
            bind(
                builder,
                "mutation",
                thunk
            );
        }


        // AUTH SUCCESS

        builder.addCase(
            signUserSuccess,

            (_, action) =>
                initial(owner(action.payload))
        );

        builder.addCase(
            checkAuthSuccess,

            (state, action) => {
                const next = owner(action.payload);

                if (
                    !next ||
                    state.ownerId !== next
                ) {
                    return initial(next);
                }
            }
        );


        // AUTH RESET

        builder.addMatcher(
            isAnyOf(
                signUserStart,
                signUserFailure,
                signUserFailer,
                checkAuthFailure,
                logoutUser
            ),

            () => initial()
        );
    },
});


// =========================================================
// ACTIONS
// =========================================================

export const {
    clearMentorPlan,
    clearMentorMutation,
} = slice.actions;


// =========================================================
// SELECTORS
// =========================================================

export const selectMentorPlans = (state) =>
    state.mentorDailyTasks.list;

export const selectMentorPlan = (state) =>
    state.mentorDailyTasks.detail;

export const selectMentorMutation = (state) =>
    state.mentorDailyTasks.mutation;


// =========================================================
// EXPORT
// =========================================================

export default slice.reducer;
// src/features/dailyTasks/studentDailyTasksSlice.test.js

import {
    configureStore,
} from "@reduxjs/toolkit";

import api from "../../services/api";

import auth, {

    checkAuthSuccess,

    checkAuthFailure,

    signUserSuccess,

    logoutUser,

} from "../auth/Auth";

import assignmentSubmissions, {

    submitAssignmentSolution as submit,

} from "../assignments/assignmentSubmissionsSlice";

import reducer, * as daily
    from "./studentDailyTasksSlice";


// =========================================================
// MOCK AXIOS
// =========================================================

jest.mock("../../services/api", () => ({

    __esModule: true,

    default: {

        get: jest.fn(),

    },

}));


// =========================================================
// TEST STORE
// =========================================================

let store;


const state = () =>
    store.getState().studentDailyTasks;


const dispatch = action =>
    store.dispatch(action);


// =========================================================
// SETUP
// =========================================================

beforeEach(() => {

    api.get.mockReset();

    store = configureStore({

        reducer: {

            auth,

            assignmentSubmissions,

            studentDailyTasks: reducer,

        },

        middleware: defaults =>
            defaults().concat(
                daily.dailyProgressMiddleware
            ),

    });

    dispatch(
        signUserSuccess({
            id: 1,
        })
    );

});


// =========================================================
// INDEPENDENT REQUEST STATES
// =========================================================

test(
    "Home va Today mustaqil ishlaydi",

    async () => {

        api.get
            .mockResolvedValueOnce({
                data: [],
            })
            .mockRejectedValueOnce({
                response: {
                    status: 403,
                },
            });

        await Promise.all([

            dispatch(
                daily.fetchDailyHome()
            ),

            dispatch(
                daily.fetchDailyToday()
            ),

        ]);

        expect(
            state().home
        ).toMatchObject({

            status: "succeeded",

            data: [],

            error: null,

        });

        expect(
            state().today.error.isForbidden
        ).toBe(true);

    }
);


// =========================================================
// HISTORY PAGINATION
// =========================================================

test(
    "Tarix sahifasi va natijalari",

    async () => {

        const data = {

            count: 13,

            results: [
                {
                    plan_id: 9,
                },
            ],

            next: null,

            previous: "/prev",

        };

        api.get.mockResolvedValueOnce({
            data,
        });

        await dispatch(

            daily.fetchDailyHistory({

                page: 2,

                page_size: 12,

            })

        );

        expect(
            state().history
        ).toMatchObject({

            page: 2,

            page_size: 12,

            data,

        });

        expect(
            api.get
        ).toHaveBeenCalledWith(

            "/daily-tasks/history/",

            expect.objectContaining({

                params: {

                    page: 2,

                    page_size: 12,

                },

            })

        );

    }
);


// =========================================================
// STALE RESPONSE PROTECTION
// =========================================================

test(
    "Kechikkan javob yangi rejani almashtirmaydi",

    async () => {

        let finish;

        api.get.mockReturnValueOnce(

            new Promise(resolve => {

                finish = resolve;

            })

        ).mockResolvedValueOnce({

            data: {
                plan_id: 2,
            },

        });

        const first = dispatch(
            daily.fetchDailyPlan(1)
        );

        await dispatch(
            daily.fetchDailyPlan(2)
        );

        finish({

            data: {
                plan_id: 1,
            },

        });

        await first;

        expect(
            state().detail.data.plan_id
        ).toBe(2);

    }
);


// =========================================================
// REQUEST CANCELLATION
// =========================================================

test(
    "Bekor qilingan so‘rov xato ko‘rsatmaydi",

    async () => {

        api.get.mockImplementationOnce(

            (_, { signal }) =>

                new Promise((resolve, reject) => {

                    signal.addEventListener(

                        "abort",

                        () => reject(
                            new Error("abort")
                        )

                    );

                })

        );

        const job = dispatch(
            daily.fetchDailyHome()
        );

        expect(
            state().home.status
        ).toBe("loading");

        job.abort();

        await job;

        expect(
            api.get.mock.calls[0][1]
                .signal.aborted
        ).toBe(true);

        expect(
            state().home
        ).toMatchObject({

            status: "idle",

            error: null,

        });

    }
);


// =========================================================
// AUTHENTICATION STATE ISOLATION
// =========================================================

test.each([

    logoutUser(),

    checkAuthFailure(),

    checkAuthSuccess({
        id: 2,
    }),

])(
    "Hisob almashganda eski ma’lumot o‘chadi — $type",

    action => {

        const {

            pending,

            fulfilled,

        } = daily.fetchDailyToday;

        dispatch(
            pending("old")
        );

        dispatch(

            fulfilled(
                [
                    {
                        plan_id: 3,
                    },
                ],
                "old"
            )

        );

        dispatch(
            pending("late")
        );

        dispatch(action);

        dispatch(

            fulfilled(
                [
                    {
                        plan_id: 4,
                    },
                ],
                "late"
            )

        );

        expect(
            state().today.data
        ).toBeNull();

    }
);


// =========================================================
// LOGOUT REQUEST PROTECTION
// =========================================================

test(
    "Logoutdan so‘ng so‘rov yuborilmaydi",

    async () => {

        dispatch(
            logoutUser()
        );

        const action = await dispatch(
            daily.fetchDailyToday()
        );

        expect(
            action.meta.condition
        ).toBe(true);

        expect(
            api.get
        ).not.toHaveBeenCalled();

    }
);


// =========================================================
// SAME ACCOUNT AUTH CHECK
// =========================================================

test(
    "Bir xil hisob tekshirilganda progress saqlanadi",

    async () => {

        api.get.mockResolvedValueOnce({

            data: [
                {
                    percent: 50,
                },
            ],

        });

        await dispatch(
            daily.fetchDailyHome()
        );

        dispatch(

            checkAuthSuccess({

                user: {
                    id: 1,
                },

            })

        );

        expect(
            state().home.data[0].percent
        ).toBe(50);

    }
);


// =========================================================
// CLEAR DETAIL PROTECTION
// =========================================================

test(
    "Yopilgan reja qayta ochilmaydi",

    () => {

        const {

            pending,

            fulfilled,

        } = daily.fetchDailyPlan;

        dispatch(
            pending("a", 7)
        );

        dispatch(
            daily.clearDailyPlan()
        );

        dispatch(

            fulfilled(
                {
                    plan_id: 7,
                },
                "a",
                7
            )

        );

        expect(
            state().detail.planId
        ).toBeNull();

        expect(
            state().detail.data
        ).toBeNull();

    }
);


// =========================================================
// SUBMISSION PROGRESS REFRESH
// =========================================================

test(
    "Faqat joriy submission progressni yangilaydi",

    async () => {

        api.get
            .mockResolvedValueOnce({

                data: [
                    {
                        percent: 0,
                    },
                ],

            })
            .mockResolvedValueOnce({

                data: [
                    {
                        percent: 50,
                    },
                ],

            });

        await dispatch(
            daily.fetchDailyHome()
        );

        const arg = {
            slug: "sum",
        };

        dispatch(
            submit.pending(
                "current",
                arg
            )
        );

        // Ignore an older submission response.

        dispatch(
            submit.fulfilled(
                {},
                "old",
                arg
            )
        );

        expect(
            api.get
        ).toHaveBeenCalledTimes(1);

        // Current submission triggers refresh.

        dispatch(
            submit.fulfilled(
                {
                    created: true,
                },
                "current",
                arg
            )
        );

        await new Promise(
            resolve => setTimeout(resolve, 0)
        );

        expect(
            api.get
        ).toHaveBeenCalledTimes(2);

        expect(
            state().home.data[0].percent
        ).toBe(50);

    }
);
// src/store/dailyTasks.test.js

import store from "./index";

import api from "../services/api";

import {
    signUserSuccess,
    checkAuthSuccess,
    logoutUser,
} from "../features/auth/Auth";

import {
    fetchDailyHome,
} from "../features/dailyTasks/studentDailyTasksSlice";

import {
    fetchMentorPlan,
} from "../features/dailyTasks/mentorDailyTasksSlice";

import {
    startAssignmentSubmission,
    submitAssignmentSolution,
} from "../features/assignments/assignmentSubmissionsSlice";


// =========================================================
// MOCK NOTIFICATION MIDDLEWARE
// =========================================================

jest.mock(
    "../middleware/notificationMiddleware",
    () => () => next => action => next(action)
);


// =========================================================
// MOCK HTTP API
// =========================================================

jest.mock("../services/api", () => ({
    __esModule: true,

    default: {
        get: jest.fn(),
        request: jest.fn(),
    },
}));


// =========================================================
// STORE
// =========================================================

const {
    dispatch,
    getState,
} = store;


// =========================================================
// TEST INITIALIZATION
// =========================================================

beforeEach(() => {

    jest.resetAllMocks();

    dispatch(logoutUser());

    dispatch(
        signUserSuccess({
            id: 1,
        })
    );
});


// =========================================================
// STORE REGISTRATION
// =========================================================

test(
    "Store ikkala modulni joriy hisobga bog‘laydi",
    () => {

        expect(
            getState().studentDailyTasks.ownerId
        ).toBe("1");

        expect(
            getState().mentorDailyTasks.ownerId
        ).toBe("1");
    }
);


// =========================================================
// PRIVATE STATE INVALIDATION
// =========================================================

test.each([

    logoutUser(),

    checkAuthSuccess({
        id: 2,
    }),

])(
    "$type eski ma’lumotlarni tozalaydi",

    async action => {

        api.get.mockResolvedValueOnce({
            data: [
                {
                    percent: 50,
                },
            ],
        });

        api.request.mockResolvedValueOnce({
            status: 200,

            data: {
                plan_id: 7,
            },
        });

        await dispatch(
            fetchDailyHome()
        ).unwrap();

        await dispatch(
            fetchMentorPlan(7)
        ).unwrap();

        dispatch(action);

        expect(
            getState().studentDailyTasks.home.data
        ).toBeNull();

        expect(
            getState().mentorDailyTasks.detail.data
        ).toBeNull();
    }
);


// =========================================================
// DAILY PROGRESS MIDDLEWARE
// =========================================================

test.each([

    [
        "start",
        startAssignmentSubmission,
    ],

    [
        "submit",
        submitAssignmentSolution,
    ],

])(
    "%s faqat joriy so‘rov uchun progressni bir marta yangilaydi",

    async (_, task) => {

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
            fetchDailyHome()
        ).unwrap();

        const arg = {
            slug: "sum",
        };

        dispatch(
            task.pending(
                "current",
                arg
            )
        );

        dispatch(
            task.fulfilled(
                {},
                "old",
                arg
            )
        );

        expect(
            api.get
        ).toHaveBeenCalledTimes(1);

        dispatch(
            task.fulfilled(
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
            getState()
                .studentDailyTasks
                .home
                .data[0]
                .percent
        ).toBe(50);
    }
);


// =========================================================
// PREVENT UNNECESSARY REQUESTS
// =========================================================

test(
    "Ochilgan sahifa bo‘lmasa ortiqcha so‘rov ketmaydi",

    () => {

        const arg = {
            slug: "sum",
        };

        dispatch(
            submitAssignmentSolution.pending(
                "a",
                arg
            )
        );

        dispatch(
            submitAssignmentSolution.fulfilled(
                {},
                "a",
                arg
            )
        );

        expect(
            api.get
        ).not.toHaveBeenCalled();
    }
);
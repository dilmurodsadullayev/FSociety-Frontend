import React from "react";

import {
    act,
    renderHook,
    waitFor,
} from "@testing-library/react";

import { Provider } from "react-redux";

import {
    configureStore,
} from "@reduxjs/toolkit";

import auth, {
    signUserSuccess,
} from "../../features/auth/Auth";

import assignmentSubmissions
    from "../../features/assignments/assignmentSubmissionsSlice";

import studentDailyTasks, {
    dailyProgressMiddleware,
    fetchDailyHome,
} from "../../features/dailyTasks/studentDailyTasksSlice";

import api from "../../services/api";

import useAssignmentWorkspace
    from "./useAssignmentWorkspace";


// =========================================================
// ROUTER MOCK
// =========================================================

let mockSearch;

jest.mock(
    "react-router-dom",
    () => ({
        useLocation: () => ({
            search: mockSearch,
        }),
    }),
    {
        virtual: true,
    }
);


// =========================================================
// API MOCK
// =========================================================

jest.mock("../../services/api", () => ({
    __esModule: true,

    default: {
        get: jest.fn(),
        post: jest.fn(),
    },
}));


// =========================================================
// FIXTURES
// =========================================================

const assignment = {
    id: 10,

    slug: "python-sum",

    status: "published",

    is_accepting_submissions: true,
};


const draft = {
    id: 20,

    assignment,

    status: "draft",

    draft_code: "print(42)",

    draft_revision: 2,

    can_edit_draft: true,

    can_submit: true,

    has_remaining_attempts: true,

    remaining_attempts: 3,
};


const path =
    "/assignments/python-sum/submission/submit/";


// =========================================================
// WORKSPACE SETUP
// =========================================================

async function setup(search, home = false) {

    mockSearch = search;

    const store = configureStore({
        reducer: {
            auth,
            assignmentSubmissions,
            studentDailyTasks,
        },

        middleware: defaults =>
            defaults().concat(
                dailyProgressMiddleware
            ),
    });


    store.dispatch(
        signUserSuccess({
            id: 1,
        })
    );


    api.get
        .mockReset()
        .mockResolvedValue({
            data: draft,
        });


    api.post
        .mockReset()
        .mockResolvedValue({
            data: {
                submission: {
                    ...draft,

                    status: "submitted",

                    can_submit: false,
                },

                attempt: {
                    id: 30,
                    submission: 20,
                },

                created: true,
            },
        });


    if (home) {

        api.get.mockResolvedValueOnce({
            data: [],
        });

        await store.dispatch(
            fetchDailyHome()
        ).unwrap();
    }


    const { result, rerender } = renderHook(
        () =>
            useAssignmentWorkspace({
                assignment,

                userId: 1,
            }),

        {
            wrapper: ({ children }) => (
                <Provider store={store}>
                    {children}
                </Provider>
            ),
        }
    );


    await waitFor(() =>
        expect(
            result.current.canSubmit
        ).toBe(true)
    );


    return {
        result,
        rerender,
        store,
    };
}


// =========================================================
// SUBMIT HELPER
// =========================================================

async function submit(result) {

    let success;

    await act(async () => {

        success =
            await result.current.submitSolution(
                "Tayyor"
            );
    });

    return success;
}


// =========================================================
// ORDINARY AND DAILY SUBMISSION
// =========================================================

test.each([
    [
        "",
        "",
    ],

    [
        "?tab=code",
        "",
    ],

    [
        "?tab=code&daily_item_id=17",
        "?daily_item_id=17",
    ],

    [
        "?daily_item_id=9223372036854775807",
        "?daily_item_id=9223372036854775807",
    ],

])(
    "Yechim manzili %s",

    async (search, suffix) => {

        const { result } =
            await setup(search);


        expect(
            await submit(result)
        ).toBe(true);


        expect(
            api.post
        ).toHaveBeenCalledTimes(1);


        expect(
            api.post
        ).toHaveBeenCalledWith(
            path + suffix,

            {
                expected_revision: 2,

                student_note: "Tayyor",
            },

            {
                signal: expect.anything(),
            }
        );
    }
);


// =========================================================
// INVALID DAILY ITEM ID
// =========================================================

test.each([
    "",
    "0",
    "-1",
    "abc",
    "9223372036854775808",
    "7&daily_item_id=8",

])(
    "Yaroqsiz ID bilan so‘rov ketmaydi (%s)",

    async id => {

        const { result } =
            await setup(
                "?daily_item_id=" + id
            );


        expect(
            await submit(result)
        ).toBe(false);


        expect(
            api.post
        ).not.toHaveBeenCalled();
    }
);


// =========================================================
// DAILY ITEM ID CHANGE
// =========================================================

test(
    "Manzil o‘zgarsa, yangi ID yuboriladi",

    async () => {

        const {
            result,
            rerender,
        } = await setup(
            "?daily_item_id=7"
        );


        mockSearch = "?daily_item_id=8";

        rerender();


        expect(
            result.current.dailyItemId
        ).toBe("8");


        expect(
            await submit(result)
        ).toBe(true);


        expect(
            api.post.mock.calls[0][0]
        ).toBe(
            path + "?daily_item_id=8"
        );
    }
);


// =========================================================
// BACKEND REJECTION
// =========================================================

test(
    "Server rad etsa, qayta yuborilmaydi va progress yangilanmaydi",

    async () => {

        const { result } =
            await setup(
                "?daily_item_id=7",
                true
            );


        api.get.mockClear();


        api.post.mockRejectedValueOnce({
            response: {
                status: 400,

                data: {
                    daily_item_id: [
                        "Reja yopilgan.",
                    ],
                },
            },
        });


        expect(
            await submit(result)
        ).toBe(false);


        expect(
            api.post
        ).toHaveBeenCalledTimes(1);


        expect(
            api.get
        ).not.toHaveBeenCalled();
    }
);


// =========================================================
// DAILY HOME PROGRESS REFRESH
// =========================================================

test(
    "Yuborilgach, bosh sahifadagi reja bir marta yangilanadi",

    async () => {

        const {
            result,
            store,
        } = await setup(
            "?daily_item_id=7",
            true
        );


        const plans = [
            {
                id: 1,

                waiting: 1,

                required_done: 0,
            },
        ];


        api.get
            .mockClear()
            .mockResolvedValueOnce({
                data: plans,
            });


        expect(
            await submit(result)
        ).toBe(true);


        await waitFor(() =>
            expect(
                store.getState()
                    .studentDailyTasks
                    .home
                    .data
            ).toEqual(plans)
        );


        expect(
            api.get
        ).toHaveBeenCalledTimes(1);


        expect(
            api.get.mock.calls[0][0]
        ).toBe(
            "/daily-tasks/home/"
        );
    }
);
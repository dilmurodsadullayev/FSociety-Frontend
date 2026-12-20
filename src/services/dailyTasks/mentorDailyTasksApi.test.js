// src/services/dailyTasks/mentorDailyTasksApi.test.js

import api from "../api";

import service, {
    getDailyTasksError,
} from "./mentorDailyTasksApi";


// =========================================================
// MOCK AXIOS CLIENT
// =========================================================

jest.mock("../api", () => ({

    __esModule: true,

    default: {
        request: jest.fn(),
    },

}));


// =========================================================
// TEST CONSTANTS
// =========================================================

const base = "/daily-tasks/mentor/";

const draft = {

    title: "Python",

    date: "2026-12-20",

};


// =========================================================
// RESET MOCKS
// =========================================================

beforeEach(() => {

    api.request.mockReset();

});


// =========================================================
// ALL MENTOR API OPERATIONS
// =========================================================

test.each([

    [
        "getPlans",
        [],
        "get",
        "",
        undefined,
        {
            page: 1,
            page_size: 6,
        },
    ],

    [
        "createPlan",
        [draft],
        "post",
        "",
        draft,
    ],

    [
        "getPlan",
        ["5"],
        "get",
        "5/",
    ],

    [
        "updatePlan",
        [
            5,
            {
                description: "",
            },
        ],
        "patch",
        "5/",
        {
            description: "",
        },
    ],

    [
        "publishPlan",
        [5],
        "post",
        "5/publish/",
        {},
    ],

    [
        "cancelPlan",
        [5],
        "post",
        "5/cancel/",
        {},
    ],

    [
        "addItem",
        [5, "30"],
        "post",
        "5/items/",
        {
            assignment_id: 30,
            is_bonus: false,
        },
    ],

    [
        "updateItem",
        [5, "8", true],
        "patch",
        "5/items/8/",
        {
            is_bonus: true,
        },
    ],

    [
        "removeItem",
        [5, 8],
        "delete",
        "5/items/8/",
    ],

    [
        "reorderItems",
        [
            5,
            ["8", 2],
        ],
        "post",
        "5/reorder/",
        {
            item_ids: [8, 2],
        },
    ],

])(
    "%s",

    async (...row) => {

        const [
            name,
            args,
            method,
            path,
            data,
            params,
        ] = row;

        const result = {
            plan_id: 5,
        };

        const deleted = method === "delete";

        api.request.mockResolvedValueOnce({

            status: deleted
                ? 204
                : 200,

            data: result,

        });

        expect(
            await service[name](...args)
        ).toEqual(
            deleted
                ? null
                : result
        );

        expect(
            api.request
        ).toHaveBeenCalledWith({

            method,

            url: base + path,

            data,

            params,

            signal: undefined,

        });

    }
);


// =========================================================
// SELECTED STUDENTS AND REQUEST CANCELLATION
// =========================================================

test(
    "Tanlangan o‘quvchilar ID lari raqamga o‘tadi",

    async () => {

        const input = {

            ...draft,

            audience: "selected",

            selected_students: ["7", 9],

        };

        const { signal } = new AbortController();

        api.request.mockResolvedValueOnce({

            status: 201,

            data: {
                plan_id: 5,
            },

        });

        await service.createPlan(
            input,
            {
                signal,
            }
        );

        expect(
            api.request
        ).toHaveBeenCalledWith(

            expect.objectContaining({

                data: {

                    ...input,

                    selected_students: [7, 9],

                },

                signal,

            })

        );

        // Original form data must remain unchanged.

        expect(
            input.selected_students
        ).toEqual(
            ["7", 9]
        );

    }
);


// =========================================================
// INVALID REQUEST DATA
// =========================================================

test.each([

    [
        "getPlans",
        {
            page: 0,
        },
    ],

    [
        "getPlans",
        {
            page_size: 25,
        },
    ],

    [
        "getPlan",
        "../mentor",
    ],

    [
        "getPlan",
        "9007199254740993",
    ],

    [
        "createPlan",
        {
            title: "Python",
        },
    ],

    [
        "createPlan",
        {
            ...draft,
            title: " ",
        },
    ],

    [
        "createPlan",
        {
            ...draft,
            audience: "all",
            selected_students: [2],
        },
    ],

    [
        "updatePlan",
        5,
        {},
    ],

    [
        "updatePlan",
        5,
        {
            mentor: 4,
        },
    ],

    [
        "updatePlan",
        5,
        {
            selected_students: [2, "2"],
        },
    ],

    [
        "addItem",
        5,
        0,
    ],

    [
        "updateItem",
        5,
        8,
        "false",
    ],

    [
        "removeItem",
        5,
        -1,
    ],

    [
        "reorderItems",
        5,
        [],
    ],

    [
        "reorderItems",
        5,
        [8, "8"],
    ],

])(
    "%s noto‘g‘ri qiymatni rad etadi — %j",

    async (name, ...args) => {

        await expect(
            service[name](...args)
        ).rejects.toThrow(TypeError);

        expect(
            api.request
        ).not.toHaveBeenCalled();

    }
);


// =========================================================
// BACKEND VALIDATION ERROR
// =========================================================

test(
    "Backend maydon xatolari saqlanadi",

    async () => {

        const data = {

            items: [
                "Kamida bitta asosiy topshiriq kerak.",
            ],

        };

        const error = {

            response: {

                status: 400,

                data,

            },

        };

        api.request.mockRejectedValueOnce(
            error
        );

        await expect(
            service.publishPlan(5)
        ).rejects.toBe(error);

        expect(
            getDailyTasksError(error).details
        ).toEqual(data);

    }
);
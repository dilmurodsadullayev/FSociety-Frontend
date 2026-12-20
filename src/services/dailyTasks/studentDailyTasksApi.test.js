// src/services/dailyTasks/studentDailyTasksApi.test.js

import api from "../api";

import service, {
    getDailyTasksError,
} from "./studentDailyTasksApi";


// =========================================================
// FSOCIETY — STUDENT DAILY TASKS API TESTS
// =========================================================


// =========================================================
// MOCK AXIOS CLIENT
// =========================================================

jest.mock("../api", () => ({

    __esModule: true,

    default: {
        get: jest.fn(),
    },

}));


// =========================================================
// RESET MOCKS
// =========================================================

beforeEach(() => {

    api.get.mockReset();

});


// =========================================================
// TODAY'S DAILY TASKS
// =========================================================

test(
    "Bugungi bir nechta reja va items saqlanadi",

    async () => {

        const data = [

            {
                plan_id: 1,
                items: [],
            },

            {
                plan_id: 2,
                items: [],
            },

        ];

        api.get.mockResolvedValueOnce({
            data,
        });

        const { signal } = new AbortController();

        expect(
            await service.getToday({
                signal,
            })
        ).toEqual(data);

        expect(
            api.get
        ).toHaveBeenCalledWith(
            "/daily-tasks/today/",
            {
                params: {},
                signal,
            }
        );

    }
);


// =========================================================
// HOME PAGE
// =========================================================

test(
    "Bosh sahifa bo‘sh ro‘yxatni qabul qiladi",

    async () => {

        api.get.mockResolvedValueOnce({
            data: [],
        });

        expect(
            await service.getHome()
        ).toEqual([]);

        expect(
            api.get
        ).toHaveBeenCalledWith(
            "/daily-tasks/home/",
            expect.any(Object)
        );

    }
);


// =========================================================
// DAILY PLAN DETAIL
// =========================================================

test(
    "Reja ID URL parametridan olinadi",

    async () => {

        const data = {
            plan_id: 12,
            percent: 100,
            next_item: null,
            items: [],
        };

        api.get.mockResolvedValueOnce({
            data,
        });

        expect(
            await service.getPlan("12")
        ).toEqual(data);

        expect(
            api.get
        ).toHaveBeenCalledWith(
            "/daily-tasks/12/",
            expect.any(Object)
        );

    }
);


// =========================================================
// DAILY TASKS HISTORY
// =========================================================

test(
    "Tarix sahifalash ma’lumotlarini saqlaydi",

    async () => {

        const data = {
            count: 0,
            next: null,
            previous: null,
            results: [],
        };

        api.get.mockResolvedValue({
            data,
        });

        expect(
            await service.getHistory()
        ).toEqual(data);

        expect(
            api.get
        ).toHaveBeenCalledWith(
            "/daily-tasks/history/",
            {
                params: {
                    page: 1,
                    page_size: 6,
                },
                signal: undefined,
            }
        );

        const { signal } = new AbortController();

        await service.getHistory(
            {
                page: "2",
                page_size: 24,
                user_id: 9,
            },
            {
                signal,
            }
        );

        expect(
            api.get
        ).toHaveBeenLastCalledWith(
            "/daily-tasks/history/",
            {
                params: {
                    page: 2,
                    page_size: 24,
                },
                signal,
            }
        );

    }
);


// =========================================================
// INVALID DAILY PLAN IDS
// =========================================================

test.each([

    0,

    -1,

    1.5,

    null,

    true,

    "../mentor",

    "9007199254740993",

])(
    "Noto‘g‘ri ID serverga yuborilmaydi — %p",

    async (id) => {

        await expect(
            service.getPlan(id)
        ).rejects.toThrow(TypeError);

        expect(
            api.get
        ).not.toHaveBeenCalled();

    }
);


// =========================================================
// INVALID PAGINATION
// =========================================================

test.each([

    {
        page: 0,
    },

    {
        page_size: 25,
    },

    {
        page_size: "abc",
    },

])(
    "Noto‘g‘ri sahifalash rad etiladi — %p",

    async (params) => {

        await expect(
            service.getHistory(params)
        ).rejects.toThrow(TypeError);

        expect(
            api.get
        ).not.toHaveBeenCalled();

    }
);


// =========================================================
// HTTP ERROR HANDLING
// =========================================================

test.each([
    401,
    403,
    404,
    500,
])(
    "HTTP %i xatosi saqlanadi",

    async (status) => {

        const error = {

            response: {

                status,

                data: {
                    detail: "Xato",
                },

            },

        };

        api.get.mockRejectedValueOnce(
            error
        );

        await expect(
            service.getPlan(3)
        ).rejects.toBe(error);

        expect(
            getDailyTasksError(error)
        ).toMatchObject({
            status,
            message: "Xato",
        });

    }
);


// =========================================================
// REQUEST CANCELLATION
// =========================================================

test(
    "Bekor qilingan so‘rov ajratiladi",

    async () => {

        const error = {
            code: "ERR_CANCELED",
        };

        api.get.mockRejectedValueOnce(
            error
        );

        await expect(
            service.getToday()
        ).rejects.toBe(error);

        expect(
            getDailyTasksError(error).isAborted
        ).toBe(true);

    }
);
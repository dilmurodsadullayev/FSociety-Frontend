import api from "../api";

import AssignmentService from "./assignmentsApi";


// =========================================================
// API MOCK
// =========================================================

jest.mock("../api", () => ({
    __esModule: true,

    default: {
        post: jest.fn(),
    },
}));


// =========================================================
// TEST CONSTANTS
// =========================================================

const path =
    "/assignments/python-sum/submission/submit/";

const body = {
    expected_revision: 2,

    student_note: "Tayyor",
};


// =========================================================
// TEST SETUP
// =========================================================

beforeEach(() => {

    api.post
        .mockReset()
        .mockResolvedValue({
            data: {
                created: true,
            },
        });

});


// =========================================================
// TEST 1 — REGULAR ASSIGNMENT
// =========================================================

test(
    "Oddiy topshiriqda URL o‘zgarmaydi",
    async () => {

        await AssignmentService.submitSolution(
            "python-sum",
            body
        );

        expect(
            api.post
        ).toHaveBeenCalledWith(
            path,

            body,

            {
                signal: undefined,
            }
        );

    }
);


// =========================================================
// TEST 2–5 — VALID DAILY ITEM IDS
// =========================================================

test.each([
    15,
    "15",
    "007",
    "9223372036854775807",
])(
    "Reja bandi %s faqat URL orqali yuboriladi",
    async id => {

        const { signal } =
            new AbortController();


        // Submit daily assignment

        const result =
            await AssignmentService.submitSolution(
                "python-sum",

                {
                    ...body,

                    daily_item_id: 999,

                    score: 100,
                },

                {
                    signal,

                    daily_item_id: id,
                }
            );


        // Validate request URL and body

        expect(
            api.post
        ).toHaveBeenCalledWith(
            path + "?daily_item_id=" + id,

            body,

            {
                signal,
            }
        );


        // Validate response

        expect(
            result
        ).toEqual({
            created: true,
        });

    }
);


// =========================================================
// TEST 6–17 — INVALID DAILY ITEM IDS
// =========================================================

test.each([
    null,

    false,

    0,

    "000",

    -1,

    "1.2",

    "",

    " 7",

    "7&daily_item_id=8",

    "9223372036854775808",

    Number.MAX_SAFE_INTEGER + 1,

    [["7", "8"]],
])(
    "Noto‘g‘ri ID bilan POST bloklanadi — %p",
    id => {

        expect(() =>
            AssignmentService.submitSolution(
                "python-sum",

                body,

                {
                    daily_item_id: id,
                }
            )
        ).toThrow(TypeError);


        // Invalid ID must not reach the server

        expect(
            api.post
        ).not.toHaveBeenCalled();

    }
);


// =========================================================
// TEST 18 — NO AUTOMATIC FALLBACK
// =========================================================

test(
    "Reja rad etilsa, oddiy submit qayta yuborilmaydi",
    async () => {

        const error = {
            response: {
                status: 409,
            },
        };


        // Backend rejects daily submission

        api.post.mockRejectedValueOnce(
            error
        );


        // Error must reach the caller

        await expect(
            AssignmentService.submitSolution(
                "python-sum",

                body,

                {
                    daily_item_id: "15",
                }
            )
        ).rejects.toBe(error);


        // Prevent duplicate submission

        expect(
            api.post
        ).toHaveBeenCalledTimes(1);

    }
);
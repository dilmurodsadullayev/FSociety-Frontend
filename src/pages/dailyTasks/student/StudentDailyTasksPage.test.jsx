import React from "react";

import {
    act,
    fireEvent,
    render,
    screen,
} from "@testing-library/react";

import "@testing-library/jest-dom";

import {
    configureStore,
} from "@reduxjs/toolkit";

import {
    Provider,
} from "react-redux";

import auth, {
    signUserSuccess,
} from "../../../features/auth/Auth";

import studentDailyTasks
    from "../../../features/dailyTasks/studentDailyTasksSlice";

import api from "../../../services/api";

import StudentDailyTasksPage
    from "./StudentDailyTasksPage";


// =========================================================
// API MOCK
// =========================================================

jest.mock("../../../services/api", () => ({
    __esModule: true,

    default: {
        get: jest.fn(),
    },
}));


// =========================================================
// WINTER MODE MOCK
// =========================================================

jest.mock(
    "../../../features/newYear/context/NewYearContext",
    () => ({
        useNewYear: () => ({
            settings: {
                winterBackgroundEnabled: true,
            },
        }),
    })
);


// =========================================================
// REACT ROUTER MOCK
// =========================================================

jest.mock(
    "react-router-dom",
    () => ({
        Link: ({ to, ...props }) => (
            <a href={to} {...props} />
        ),
    }),
    {
        virtual: true,
    }
);


// =========================================================
// FRAMER MOTION MOCK
// =========================================================

jest.mock("framer-motion", () => ({
    motion: {
        article: ({ children }) => (
            <article>{children}</article>
        ),
    },

    useReducedMotion: () => true,
}));


// =========================================================
// HISTORY FIXTURE
// =========================================================

const row = {
    plan_id: 7,
    title: "Lug‘at",
    date: "2026-12-19",
    mentor: "mentor",
};


// =========================================================
// DAILY PLAN FIXTURE
// =========================================================

const plan = {
    ...row,

    required_total: 1,
    required_done: 0,

    percent: 0,
    bonus_total: 0,

    items: [
        {
            item_id: 8,
            slug: "dict",
            title: "Kontaktlar",
            position: 1,
            is_bonus: false,
            can_work: false,
            status: "not_started",
        },
    ],
};


// =========================================================
// TEST HELPERS
// =========================================================

const reply = data =>
    api.get.mockResolvedValueOnce({
        data,
    });

const click = name =>
    fireEvent.click(
        screen.getByRole(
            "button",
            { name }
        )
    );


// =========================================================
// CREATE REDUX STORE AND RENDER PAGE
// =========================================================

function start() {
    const store = configureStore({
        reducer: {
            auth,
            studentDailyTasks,
        },
    });

    store.dispatch(
        signUserSuccess({
            id: 1,
        })
    );

    render(
        <Provider store={store}>
            <StudentDailyTasksPage />
        </Provider>
    );

    return store;
}


// =========================================================
// RESET MOCKS
// =========================================================

beforeEach(() => api.get.mockReset());


// =========================================================
// TEST 1 — LOADING AND EMPTY STATE
// =========================================================

test(
    "Yuklanishdan keyin bo‘sh reja katalogga yo‘naltiradi",
    async () => {
        reply([]);

        start();

        expect(
            screen.getByRole("status")
        ).toBeInTheDocument();

        expect(
            await screen.findByRole("link")
        ).toHaveAttribute(
            "href",
            "/assignments"
        );

        expect(
            api.get
        ).toHaveBeenCalledTimes(1);
    }
);


// =========================================================
// TEST 2 — ERROR AND RETRY
// =========================================================

test(
    "Xatodan keyin qayta urinish ishlaydi",
    async () => {
        api.get.mockRejectedValueOnce(
            new Error("Offline")
        );

        reply([plan]);

        start();

        await screen.findByRole("alert");

        click("Qayta urinish");

        await screen.findByText(row.title);

        expect(
            screen.queryByRole("alert")
        ).toBeNull();
    }
);


// =========================================================
// TEST 3 — REFRESH AND ACCOUNT ISOLATION
// =========================================================

test(
    "Yangilashda karta qoladi, akkaunt almashganda eski javob yashiriladi",
    async () => {
        let finish;

        reply([plan]);

        api.get.mockReturnValueOnce(
            new Promise(resolve => {
                finish = resolve;
            })
        );

        reply([]);

        const store = start();

        await screen.findByText(row.title);

        click("Yangilash");

        expect(
            screen.getByText(row.title)
        ).toBeInTheDocument();

        act(() => {
            store.dispatch(
                signUserSuccess({
                    id: 2,
                })
            );
        });

        await screen.findByText(
            "Mustaqil mashq tanlash"
        );

        await act(async () => {
            finish({
                data: [plan],
            });
        });

        expect(
            screen.queryByText(row.title)
        ).toBeNull();
    }
);


// =========================================================
// TEST 4 — HISTORY, DETAIL AND PAGINATION
// =========================================================

test(
    "Tarix tafsiloti talab bo‘yicha ochiladi va sahifa almashganda yopiladi",
    async () => {
        reply([]);

        reply({
            count: 7,
            next: "/next",
            results: [row],
        });

        reply(plan);

        reply({
            count: 7,
            next: null,
            results: [
                {
                    ...row,
                    plan_id: 2,
                    title: "Sikl",
                },
            ],
        });

        reply([]);

        start();

        await screen.findByRole("link");

        click("Tarix");

        await screen.findByText(row.title);

        expect(
            api.get
        ).toHaveBeenCalledTimes(2);

        click(/Natijalarni ko‘rish/);

        expect(
            await screen.findByRole("link")
        ).toHaveAttribute(
            "href",
            "/assignments/dict"
        );

        expect(
            api.get.mock.calls[2][0]
        ).toBe(
            "/daily-tasks/7/"
        );

        click("Keyingi");

        await screen.findByText("Sikl");

        expect(
            api.get.mock.calls[3][1].params
        ).toEqual({
            page: 2,
            page_size: 6,
        });

        expect(
            screen.queryByRole("article")
        ).toBeNull();

        expect(
            screen.getByRole("button", {
                name: "Keyingi",
            })
        ).toBeDisabled();

        click("Bugun");

        await screen.findByText(
            "Mustaqil mashq tanlash"
        );
    }
);


// =========================================================
// TEST 5 — HISTORY ERROR AND EMPTY STATE
// =========================================================

test(
    "Tarix xatosidan keyin bo‘sh ro‘yxat ochiladi",
    async () => {
        reply([]);

        api.get.mockRejectedValueOnce(
            new Error("Offline")
        );

        reply({
            count: 0,
            results: [],
            next: null,
        });

        start();

        await screen.findByRole("link");

        click("Tarix");

        await screen.findByRole("alert");

        click("Qayta urinish");

        await screen.findByText(
            "Hozircha rejalar yo‘q."
        );
    }
);
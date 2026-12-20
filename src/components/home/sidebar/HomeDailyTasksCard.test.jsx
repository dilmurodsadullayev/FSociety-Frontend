import React from "react";

import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react";

import "@testing-library/jest-dom";

import { Provider } from "react-redux";

import {
    configureStore,
} from "@reduxjs/toolkit";

import api from "../../../services/api";

import auth, {
    signUserSuccess,
} from "../../../features/auth/Auth";

import studentDailyTasks, {
    fetchDailyHome,
} from "../../../features/dailyTasks/studentDailyTasksSlice";

import HomeDailyTasksCard from "./HomeDailyTasksCard";


// =========================================================
// WINTER MODE MOCK
// =========================================================

let mockWinter = true;

jest.mock(
    "../../../features/newYear/context/NewYearContext",
    () => ({
        useNewYear: () => ({
            settings: {
                winterBackgroundEnabled: mockWinter,
            },
        }),
    })
);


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
// REACT ROUTER MOCK
// =========================================================

jest.mock(
    "react-router-dom",
    () => ({
        Link: ({
            to,
            children,
            ...props
        }) => (
            <a href={to} {...props}>
                {children}
            </a>
        ),
    }),
    {
        virtual: true,
    }
);


// =========================================================
// LUCIDE REACT MOCK
// =========================================================

jest.mock("lucide-react", () => ({
    ...jest.requireActual("lucide-react"),

    Snowflake: () => (
        <span data-testid="winter-icon" />
    ),

    CalendarDays: () => (
        <span data-testid="calendar-icon" />
    ),
}));


// =========================================================
// FRAMER MOTION MOCK
// =========================================================

jest.mock("framer-motion", () => ({
    motion: {
        section: ({ children }) => (
            <section>
                {children}
            </section>
        ),
    },

    useReducedMotion: () => true,
}));


// =========================================================
// DAILY PLAN FIXTURE
// =========================================================

const plan = {
    plan_id: 3,

    title: "Python",

    mentor: "mentor",

    date: "2026-12-20",

    required_total: 3,

    required_done: 2,

    percent: 66,

    bonus_total: 1,

    bonus_done: 0,

    counts: {
        accepted: 2,
        changes_requested: 1,
    },

    next_item: {
        item_id: 5,

        slug: "sum",

        title: "Sum",

        can_work: true,

        status: "changes_requested",

        deadline: "2026-12-20T22:30:00+05:00",
    },
};


// =========================================================
// RENDER HELPER
// =========================================================

function start(
    login = true,
    dual = false,
) {
    const store = configureStore({
        reducer: {
            auth,
            studentDailyTasks,
        },
    });

    if (login) {
        store.dispatch(
            signUserSuccess({
                id: 1,
            })
        );
    }

    const view = render(
        <React.StrictMode>

            <Provider store={store}>

                <HomeDailyTasksCard />

                {dual && (
                    <HomeDailyTasksCard />
                )}

            </Provider>

        </React.StrictMode>
    );

    return {
        ...view,
        store,
    };
}


// =========================================================
// TEST SETUP
// =========================================================

beforeEach(() => {
    api.get.mockReset();

    jest.useFakeTimers();

    jest.setSystemTime(
        new Date("2026-12-20T21:25:00+05:00")
    );
});


// =========================================================
// TEST CLEANUP
// =========================================================

afterEach(() => {
    jest.useRealTimers();
});


// =========================================================
// TEST 1 — GUEST USER
// =========================================================

test(
    "Mehmon uchun so‘rov yuborilmaydi",
    () => {

        expect(
            start(false).container
        ).toBeEmptyDOMElement();

        expect(
            api.get
        ).not.toHaveBeenCalled();

    }
);


// =========================================================
// TEST 2 — SKELETON AND EMPTY STATE
// =========================================================

test(
    "Bo‘sh javobdan keyin skeleton yo‘qoladi",
    async () => {

        api.get.mockResolvedValue({
            data: [],
        });

        const view = start();

        expect(
            screen.getByRole("status")
        ).toBeInTheDocument();

        await waitFor(() =>
            expect(
                view.container
            ).toBeEmptyDOMElement()
        );

    }
);


// =========================================================
// TEST 3–4 — WINTER MODE AND TASK LINKS
// =========================================================

test.each([
    true,
    false,
])(
    "Qishki rejim %s va tuzatish havolasi",
    async winter => {

        mockWinter = winter;

        api.get.mockResolvedValue({
            data: [plan],
        });

        start();

        await screen.findByText("Python");


        // Winter icon

        expect(
            screen.getByTestId(
                winter
                    ? "winter-icon"
                    : "calendar-icon"
            )
        ).toBeInTheDocument();


        // Progress bar

        expect(
            screen.getByRole("progressbar")
        ).toHaveAttribute(
            "aria-valuenow",
            "66"
        );


        // Assignment link

        expect(
            screen.getByRole("link", {
                name: /Tuzatish/,
            })
        ).toHaveAttribute(
            "href",
            "/assignments/sum?daily_item_id=5"
        );


        // Daily tasks link

        expect(
            screen.getByRole("link", {
                name: "Barcha rejalar",
            })
        ).toHaveAttribute(
            "href",
            "/daily-tasks"
        );

    }
);


// =========================================================
// TEST 5 — PENDING REVIEW
// =========================================================

test(
    "Tekshiruvdagi topshiriqqa boshlash tugmasi chiqmaydi",
    async () => {

        api.get.mockResolvedValue({
            data: [
                {
                    ...plan,

                    next_item: null,

                    counts: {
                        under_review: 1,
                    },
                },
            ],
        });

        start();

        await screen.findByText(
            "Tekshiruvda · 1"
        );

        expect(
            screen.getAllByRole("link")
        ).toHaveLength(1);

    }
);


// =========================================================
// TEST 6 — ERROR AND RETRY
// =========================================================

test(
    "Xatodan keyin qayta yuklash",
    async () => {

        api.get
            .mockRejectedValueOnce(
                new Error("Offline")
            )
            .mockResolvedValueOnce({
                data: [plan],
            });

        start();

        fireEvent.click(
            await screen.findByRole("button")
        );

        await screen.findByText("Python");

        expect(
            api.get
        ).toHaveBeenCalledTimes(2);

    }
);


// =========================================================
// TEST 7 — ACCOUNT ISOLATION
// =========================================================

test(
    "Yangilashda karta qoladi, akkaunt almashganda yashiriladi",
    async () => {

        api.get
            .mockResolvedValueOnce({
                data: [plan],
            })
            .mockReturnValueOnce(
                new Promise(() => {})
            )
            .mockResolvedValueOnce({
                data: [],
            });

        const {
            store,
            container,
        } = start();

        await screen.findByText("Python");


        // Refresh current user data

        act(() => {
            store.dispatch(
                fetchDailyHome()
            );
        });

        expect(
            screen.getByText("Python")
        ).toBeInTheDocument();


        // Switch account

        act(() => {
            store.dispatch(
                signUserSuccess({
                    id: 2,
                })
            );
        });


        // Previous account data must disappear

        await waitFor(() =>
            expect(
                container
            ).toBeEmptyDOMElement()
        );

    }
);


// =========================================================
// TEST 8–9 — DEADLINE AND MIDNIGHT REFRESH
// =========================================================

test.each([
    "22:30",
    "00:00",
])(
    "Ikki karta uchun bitta yangilash — %s",
    async time => {

        const midnight = time === "00:00";

        const clock = midnight
            ? "23:59:59"
            : "22:29:59";


        // Set current time

        jest.setSystemTime(
            new Date(
                "2026-12-20T" +
                clock +
                "+05:00"
            )
        );


        // Prepare next assignment

        const next = {
            ...plan.next_item,
            status: "not_started",
        };

        if (midnight) {
            next.deadline = null;
        }


        // First request and refresh response

        api.get
            .mockResolvedValueOnce({
                data: [
                    {
                        ...plan,

                        counts: {},

                        next_item: next,
                    },
                ],
            })
            .mockResolvedValueOnce({
                data: [],
            });


        // Render mobile and desktop cards

        const { container } = start(
            true,
            true
        );


        // Wait for both cards

        expect(
            await screen.findAllByText(
                /Yana bitta/
            )
        ).toHaveLength(2);


        // Only one initial API request

        expect(
            api.get
        ).toHaveBeenCalledTimes(1);


        // Advance timer by one second

        await act(async () => {
            jest.advanceTimersByTime(1000);
        });


        // Only one additional refresh request

        expect(
            api.get
        ).toHaveBeenCalledTimes(2);


        // Empty response hides both cards

        expect(
            container
        ).toBeEmptyDOMElement();

    }
);
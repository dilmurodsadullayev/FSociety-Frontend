import React from "react";

import {
    act,
    fireEvent,
    render,
    screen,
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

import HomeDailyTasksCard
    from "./HomeDailyTasksCard";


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


jest.mock("../../../services/api", () => ({
    __esModule: true,

    default: {
        get: jest.fn(),
        request: jest.fn(),
    },
}));


jest.mock(
    "react-router-dom",
    () => ({
        Link: ({ to, children, ...props }) => (
            <a href={to} {...props}>
                {children}
            </a>
        ),
    }),
    {
        virtual: true,
    }
);


jest.mock("lucide-react", () => ({
    ...jest.requireActual("lucide-react"),

    Snowflake: () => (
        <span data-testid="winter-icon" />
    ),

    CalendarDays: () => (
        <span data-testid="calendar-icon" />
    ),
}));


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


function start(
    login = true,
    dual = false,
    user = {}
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
                ...user,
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


beforeEach(() => {

    api.get.mockReset();

    api.request.mockReset();

    jest.useFakeTimers();

    jest.setSystemTime(
        new Date("2026-12-20T21:25:00+05:00")
    );
});


afterEach(() => {
    jest.useRealTimers();
});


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


test(
    "Topshiriq bo‘lmasa empty state ko‘rinadi",

    async () => {

        api.get.mockResolvedValue({
            data: [],
        });

        start();

        expect(
            screen.getByRole("status")
        ).toBeInTheDocument();

        await screen.findByText(
            "Bugun topshiriq yo‘q"
        );
    }
);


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

        expect(
            screen.getByTestId(
                winter
                    ? "winter-icon"
                    : "calendar-icon"
            )
        ).toBeInTheDocument();


        expect(
            screen.getByRole("progressbar")
        ).toHaveAttribute(
            "aria-valuenow",
            "66"
        );


        expect(
            screen.getByRole("link", {
                name: /Tuzatish/,
            })
        ).toHaveAttribute(
            "href",
            "/assignments/sum?daily_item_id=5"
        );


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


test(
    "Akkaunt almashganda eski reja yo‘qoladi",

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


        const { store } = start();

        await screen.findByText("Python");


        act(() => {
            store.dispatch(fetchDailyHome());
        });


        expect(
            screen.getByText("Python")
        ).toBeInTheDocument();


        act(() => {

            store.dispatch(
                signUserSuccess({
                    id: 2,
                })
            );
        });


        await screen.findByText(
            "Bugun topshiriq yo‘q"
        );


        expect(
            screen.queryByText("Python")
        ).not.toBeInTheDocument();
    }
);


test.each([
    "22:30",
    "00:00",
])(
    "Ikki karta uchun bitta yangilash — %s",

    async time => {

        const midnight =
            time === "00:00";

        const clock = midnight
            ? "23:59:59"
            : "22:29:59";


        jest.setSystemTime(
            new Date(
                "2026-12-20T" +
                clock +
                "+05:00"
            )
        );


        const next = {
            ...plan.next_item,

            status: "not_started",
        };


        if (midnight) {
            next.deadline = null;
        }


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


        start(true, true);


        expect(
            await screen.findAllByText("Python")
        ).toHaveLength(2);


        expect(
            api.get
        ).toHaveBeenCalledTimes(1);


        await act(async () => {
            jest.advanceTimersByTime(1000);
        });


        expect(
            api.get
        ).toHaveBeenCalledTimes(2);


        expect(
            screen.getAllByText(
                "Bugun topshiriq yo‘q"
            )
        ).toHaveLength(2);
    }
);


test(
    "Mentor o‘z rejasini boshqaradi",

    async () => {

        api.request.mockResolvedValue({
            data: {
                count: 1,

                results: [
                    {
                        ...plan,

                        status: "active",
                    },
                ],
            },
        });


        start(true, false, {
            is_superuser: true,
        });


        await screen.findByText("Python");


        expect(
            screen.getByRole("link", {
                name: "Rejalarni boshqarish",
            })
        ).toHaveAttribute(
            "href",
            "/assignments/mentor/daily-tasks"
        );


        expect(
            api.get
        ).not.toHaveBeenCalled();
    }
);


test(
    "Rejasi yo‘q mentor reja yaratishi mumkin",

    async () => {

        api.request.mockResolvedValue({
            data: {
                count: 0,

                results: [],
            },
        });


        start(true, false, {
            is_superuser: true,
        });


        await screen.findByText(
            "Reja yaratish"
        );
    }
);


test(
    "Staff o‘quvchi bo‘lib qoladi",

    async () => {

        api.get.mockResolvedValue({
            data: [],
        });


        start(true, false, {
            is_staff: true,
        });


        await screen.findByText(
            "Bugun topshiriq yo‘q"
        );


        expect(
            api.request
        ).not.toHaveBeenCalled();
    }
);


test(
    "Rejalarni almashtirish",

    async () => {

        api.get.mockResolvedValue({
            data: [
                plan,

                {
                    ...plan,

                    title: "React",

                    plan_id: 8,
                },
            ],
        });


        start();

        await screen.findByText("Python");


        fireEvent.click(
            screen.getByRole("button", {
                name: "Keyingi reja",
            })
        );


        expect(
            screen.getByText("React")
        ).toBeInTheDocument();


        fireEvent.click(
            screen.getByRole("button", {
                name: "Oldingi reja",
            })
        );


        expect(
            screen.getByText("Python")
        ).toBeInTheDocument();
    }
);
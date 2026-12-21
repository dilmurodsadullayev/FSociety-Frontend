// src/features/dailyTasks/dailyRealtime.test.js

import {
    configureStore,
} from "@reduxjs/toolkit";

import {
    waitFor,
} from "@testing-library/react";

import api from "../../services/api";

import auth, {
    signUserSuccess,
    logoutUser,
} from "../auth/Auth";

import notifications, {
    addNotification,
    setNotifications,
} from "../notificationSlice";

import studentDailyTasks, {
    dailyProgressMiddleware,
    fetchDailyHome,
    fetchDailyToday,
    fetchDailyPlan,
} from "./studentDailyTasksSlice";


// =========================================================
// API MOCK
// =========================================================

jest.mock("../../services/api", () => ({
    __esModule: true,

    default: {
        get: jest.fn(),
    },
}));


// =========================================================
// FIXTURES
// =========================================================

const notice = {
    id: 53,

    content_type: "task",

    recipient: {
        id: 1,
    },

    metadata: {
        event: "daily_plan_published",

        plan_id: 12,
    },
};


const plans = [
    {
        plan_id: 12,
    },
];


// =========================================================
// STORE HELPERS
// =========================================================

let store;


const send = (extra = {}) =>
    store.dispatch(
        addNotification({
            ...notice,

            ...extra,
        })
    );


const state = () =>
    store.getState().studentDailyTasks;


// =========================================================
// SETUP
// =========================================================

beforeEach(() => {

    api.get
        .mockReset()
        .mockResolvedValue({
            data: [],
        });


    store = configureStore({

        reducer: {
            auth,
            notifications,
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
});


// =========================================================
// REAL-TIME REFRESH
// =========================================================

test(
    "Yangi reja Home va Bugunni bir martadan yangilaydi",

    async () => {

        await store.dispatch(
            fetchDailyHome()
        );

        await store.dispatch(
            fetchDailyToday()
        );

        await store.dispatch(
            fetchDailyPlan(5)
        );


        api.get
            .mockClear()
            .mockResolvedValue({
                data: plans,
            });


        send();

        send();

        send({
            id: 54,

            metadata: {
                ...notice.metadata,

                plan_id: "12",
            },
        });


        await waitFor(() =>
            expect(
                state().today.data
            ).toEqual(plans)
        );


        expect(
            state().home.data
        ).toEqual(plans);


        expect(
            api.get.mock.calls.map(
                ([url]) => url
            )
        ).toEqual([
            "/daily-tasks/home/",
            "/daily-tasks/today/",
        ]);
    }
);


// =========================================================
// UNUSED SECTIONS
// =========================================================

test(
    "Ochilmagan bo‘limlar uchun so‘rov ketmaydi",

    () => {

        send();


        expect(
            api.get
        ).not.toHaveBeenCalled();


        expect(
            store.getState()
                .notifications
                .totalUnreadCount
        ).toBe(1);
    }
);


// =========================================================
// DIFFERENT DAILY PLANS
// =========================================================

test(
    "Boshqa reja ham yangilanishga sabab bo‘ladi",

    async () => {

        await store.dispatch(
            fetchDailyHome()
        );


        api.get.mockClear();


        send();


        send({
            id: 55,

            metadata: {
                ...notice.metadata,

                plan_id: 13,
            },
        });


        expect(
            api.get
        ).toHaveBeenCalledTimes(2);
    }
);


// =========================================================
// INVALID NOTIFICATIONS
// =========================================================

test(
    "Eski ro‘yxat, boshqa xabar va yaroqsiz ID tashlab ketiladi",

    async () => {

        await store.dispatch(
            fetchDailyToday()
        );


        api.get.mockClear();


        store.dispatch(
            setNotifications([
                notice,
            ])
        );


        send({
            content_type: "info",
        });


        send({
            metadata: {
                event: "assignment_published",

                plan_id: 12,
            },
        });


        send({
            metadata: {
                ...notice.metadata,

                plan_id: 0,
            },
        });


        send({
            recipient: {
                id: 2,
            },
        });


        expect(
            api.get
        ).not.toHaveBeenCalled();
    }
);


// =========================================================
// ACCOUNT ISOLATION
// =========================================================

test(
    "Hisob almashsa, avvalgi reja yangi hisobni bloklamaydi",

    async () => {

        await store.dispatch(
            fetchDailyHome()
        );


        send();


        store.dispatch(
            logoutUser()
        );


        store.dispatch(
            signUserSuccess({
                id: 2,
            })
        );


        await store.dispatch(
            fetchDailyHome()
        );


        api.get.mockClear();


        // Oldingi foydalanuvchi xabari.

        send();


        expect(
            api.get
        ).not.toHaveBeenCalled();


        // Yangi foydalanuvchi xabari.

        send({
            id: 59,

            recipient: {
                id: 2,
            },
        });


        expect(
            api.get
        ).toHaveBeenCalledTimes(1);
    }
);


// =========================================================
// STALE RESPONSE PROTECTION
// =========================================================

test(
    "Avvalgi sekin javob yangi natijani almashtirmaydi",

    async () => {

        let finish;


        api.get
            .mockReturnValueOnce(
                new Promise(resolve => {
                    finish = resolve;
                })
            )
            .mockResolvedValueOnce({
                data: plans,
            });


        const old = store.dispatch(
            fetchDailyToday()
        );


        send();


        await waitFor(() =>
            expect(
                state().today.data
            ).toEqual(plans)
        );


        finish({
            data: [],
        });


        await old;


        expect(
            state().today.data
        ).toEqual(plans);
    }
);
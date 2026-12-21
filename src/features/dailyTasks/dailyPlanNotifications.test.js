// src/features/dailyTasks/dailyPlanNotifications.test.js

import reducer, {
    addNotification,
    setNotifications,
} from "../notificationSlice";

import {
    getAssignmentNotificationUrl,
} from "../../utils/assignments/assignmentNotificationLinks";

import {
    getNotificationUrl as pageUrl,
} from "../../utils/notificationUtils";

import {
    getNotificationUrl as dropdownUrl,
} from "../../components/notifications/dropdown/notificationUtils";


// =========================================================
// CONFIG MOCK
// =========================================================

jest.mock("../../services/config", () => ({
    BACKEND_URL: "https://api.example.com",
}));


// =========================================================
// DAILY PLAN NOTIFICATION FIXTURE
// =========================================================

const notice = {
    id: 53,

    content_type: "task",

    object_id: 12,

    message:
        "Bugungi reja «Python» e’lon qilindi.",

    is_read: false,

    metadata: {
        event: "daily_plan_published",

        plan_id: 12,

        date: "2026-12-21",

        required_total: 2,

        bonus_total: 1,
    },
};


// =========================================================
// DAILY PLAN NAVIGATION
// =========================================================

test.each([
    [
        "Sahifa",
        pageUrl,
    ],

    [
        "Menyu",
        dropdownUrl,
    ],

])(
    "%s kunlik reja havolasini ochadi",

    (_, getUrl) => {

        expect(
            getUrl(notice)
        ).toBe("/daily-tasks");


        // Metadata ichidagi tashqi URL
        // yo‘naltirishga ta’sir qilmasligi kerak.

        expect(
            getUrl({
                ...notice,

                metadata: {
                    ...notice.metadata,

                    url: "https://example.org",

                    plan_id: "../mentor",
                },
            })
        ).toBe("/daily-tasks");
    }
);


// =========================================================
// INVALID CONTENT TYPE
// =========================================================

test(
    "Boshqa turdagi xabar kunlik rejaga olib bormaydi",

    () => {

        expect(
            getAssignmentNotificationUrl({
                ...notice,

                content_type: "info",
            })
        ).toBeNull();
    }
);


// =========================================================
// MISSING EVENT
// =========================================================

test(
    "Faqat plan_id mavjudligi yetarli emas",

    () => {

        expect(
            getAssignmentNotificationUrl({
                ...notice,

                metadata: {
                    plan_id: 12,
                },
            })
        ).toBeNull();
    }
);


// =========================================================
// DUPLICATE NOTIFICATION PREVENTION
// =========================================================

test(
    "API va WebSocket orqali kelgan bir xil xabar bir marta sanaladi",

    () => {

        let state = reducer(
            undefined,

            setNotifications([
                notice,
            ])
        );


        // Bir xil notification WebSocket orqali keldi.

        state = reducer(
            state,

            addNotification({
                ...notice,

                id: "53",
            })
        );


        // Takroriy WebSocket xabari.

        state = reducer(
            state,

            addNotification(notice)
        );


        expect(
            state.notifications
        ).toHaveLength(1);


        expect(
            state.totalUnreadCount
        ).toBe(1);


        expect(
            dropdownUrl(
                state.notifications[0]
            )
        ).toBe("/daily-tasks");
    }
);


// =========================================================
// MULTIPLE DAILY PLANS
// =========================================================

test(
    "Ikkita alohida reja xabari saqlanadi",

    () => {

        const state = reducer(
            undefined,

            addNotification(notice)
        );


        const next = reducer(
            state,

            addNotification({
                ...notice,

                id: 54,

                object_id: 13,

                metadata: {
                    ...notice.metadata,

                    plan_id: 13,
                },
            })
        );


        expect(
            next.notifications
        ).toHaveLength(2);


        expect(
            next.totalUnreadCount
        ).toBe(2);
    }
);
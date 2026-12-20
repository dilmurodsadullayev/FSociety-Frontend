import {
    taskTiming,
} from "./useDailyHomeClock";


// =========================================================
// TEST FIXTURES
// =========================================================

const now = Date.parse(
    "2026-12-20T21:25:00+05:00"
);

const plan = {
    date: "2026-12-20",

    next_item: {
        deadline: "2026-12-20T22:30:00+05:00",
    },
};

const end = Date.parse(
    plan.next_item.deadline
);


// =========================================================
// TEST 1 — HOURS AND MINUTES
// =========================================================

test(
    "Soat va daqiqa to‘g‘ri hisoblanadi",
    () => {
        expect(
            taskTiming(plan, now)
        ).toEqual({
            expired: false,

            urgent: false,

            label: "Muddatgacha 1 soat 5 daqiqa",
        });
    }
);


// =========================================================
// TEST 2–4 — ASIA/TASHKENT MIDNIGHT
// =========================================================

test.each([
    null,
    "invalid",
    "2026-12-21T05:00:00+05:00",
])(
    "Kun yakuni Toshkent vaqti bilan hisoblanadi — %s",
    deadline => {

        const data = {
            ...plan,

            next_item: {
                deadline,
            },
        };

        expect(
            taskTiming(data, now).label
        ).toBe(
            "Kun yakunigacha 2 soat 35 daqiqa"
        );

        expect(
            taskTiming(
                data,
                Date.parse(
                    "2026-12-20T19:00:00Z"
                )
            ).expired
        ).toBe(true);
    }
);


// =========================================================
// TEST 5 — URGENT DEADLINE
// =========================================================

test(
    "Ogohlantirish oxirgi 30 daqiqada boshlanadi",
    () => {

        expect(
            taskTiming(
                plan,
                end - 1800001
            ).urgent
        ).toBe(false);

        expect(
            taskTiming(
                plan,
                end - 1800000
            ).urgent
        ).toBe(true);
    }
);


// =========================================================
// TEST 6 — LESS THAN ONE MINUTE
// =========================================================

test(
    "Oxirgi soniyalarda nol daqiqa chiqmaydi",
    () => {

        expect(
            taskTiming(
                plan,
                end - 1
            ).label
        ).toBe(
            "Muddatgacha 1 daqiqadan kam"
        );
    }
);


// =========================================================
// TEST 7 — EXPIRED DEADLINE
// =========================================================

test(
    "Muddat tugagan paytda topshiriq yopiladi",
    () => {

        expect(
            taskTiming(
                plan,
                end
            )
        ).toEqual({
            expired: true,
        });
    }
);
import React from "react";

import {
    render,
    screen,
} from "@testing-library/react";

import "@testing-library/jest-dom";

import StudentDailyProgress
    from "./StudentDailyProgress";


// =========================================================
// DAILY PLAN FIXTURE
// =========================================================

const plan = {
    title: "Python",

    required_total: 4,
    required_done: 1,

    percent: 25,

    bonus_total: 2,
    bonus_done: 0,

    is_complete: false,

    items: [
        {
            status: "accepted",
        },
        {
            status: "submitted",
        },
        {
            status: "under_review",
        },
        {
            status: "changes_requested",
        },
        {
            status: "submitted",
            is_bonus: true,
        },
        {
            status: "changes_requested",
            is_bonus: true,
        },
    ],
};


// =========================================================
// TEST 1 — REQUIRED AND BONUS ISOLATION
// =========================================================

test(
    "Bonuslar asosiy statistika va foizga kirmaydi",
    () => {
        render(
            <StudentDailyProgress plan={plan} />
        );

        expect(
            screen.getByRole("progressbar")
        ).toHaveAttribute(
            "aria-valuenow",
            "25"
        );

        expect(
            screen
                .getAllByRole("definition")
                .map(node => node.textContent)
        ).toEqual([
            "1",
            "2",
            "1",
        ]);

        expect(
            screen.getByText("Bonus · 0/2")
        ).toBeInTheDocument();

        expect(
            screen.queryByRole("status")
        ).toBeNull();
    }
);


// =========================================================
// TEST 2 — COMPLETED REQUIRED TASKS
// =========================================================

test(
    "Asosiy reja tugasa, bonuslar qolganida ham tabrik chiqadi",
    () => {
        const done = {
            ...plan,

            required_done: 4,

            percent: 100,

            is_complete: true,

            items: plan.items.map(
                item => item.is_bonus
                    ? item
                    : {
                        status: "accepted",
                    }
            ),
        };

        render(
            <StudentDailyProgress plan={done} />
        );

        expect(
            screen.getByRole("status")
        ).toHaveTextContent(
            "Barakalla"
        );

        expect(
            screen.getByRole("progressbar")
        ).toHaveAttribute(
            "aria-valuenow",
            "100"
        );
    }
);


// =========================================================
// TEST 3 — BONUS ONLY PLAN
// =========================================================

test(
    "Faqat bonusli rejada foiz va tabrik chiqmaydi",
    () => {
        const bonus = {
            ...plan,

            required_total: 0,
            required_done: 0,

            percent: 0,

            items: plan.items.filter(
                item => item.is_bonus
            ),
        };

        render(
            <StudentDailyProgress plan={bonus} />
        );

        expect(
            screen.queryByRole("progressbar")
        ).toBeNull();

        expect(
            screen.queryByRole("status")
        ).toBeNull();

        expect(
            screen.getByText("Bonus · 0/2")
        ).toBeInTheDocument();
    }
);
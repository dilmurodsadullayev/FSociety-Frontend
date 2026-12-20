// src/services/dailyTasks/dailyTasks.live.test.js


// =========================================================
// FSOCIETY — DAILY TASKS LIVE INTEGRATION TEST
// =========================================================
//
// This test is started by Django LiveServerTestCase.
//
// Real HTTP requests are sent to a temporary local
// Django test server.
//
// =========================================================


const live = process.env.DAILY_FIXTURE
    ? test
    : test.skip;


live(
    "Daily Tasks — React va Django",

    async () => {

        // =================================================
        // LOAD TEST DATA
        // =================================================

        const {
            student,
            ids,
            date,
        } = JSON.parse(
            process.env.DAILY_FIXTURE
        );

        const origin = window.location.origin;

        // =================================================
        // VERIFY LOCAL TEST SERVER
        // =================================================

        expect(
            window.location.hostname
        ).toBe(
            "127.0.0.1"
        );

        expect(
            process.env.REACT_APP_API_URL
        ).toBe(
            origin + "/api"
        );

        // =================================================
        // LOAD REAL API SERVICES
        // =================================================

        const api = require(
            "../api"
        ).default;

        const mentor = require(
            "./mentorDailyTasksApi"
        ).default;

        const learner = require(
            "./studentDailyTasksApi"
        ).default;

        // =================================================
        // AUTHENTICATION HELPER
        // =================================================

        const login = username =>
            api.post(
                "/users/login/",
                {
                    username,
                    password: "TestOnly-103!",
                }
            );

        const denied = status => ({
            response: {
                status,
            },
        });

        // =================================================
        // 01. MENTOR LOGIN
        // =================================================

        await login(
            "daily_mentor"
        );

        // =================================================
        // 02. CSRF PROTECTION
        // =================================================

        const raw = require("axios");

        await expect(

            raw.post(
                "/api/daily-tasks/mentor/",
                {},
                {
                    xsrfCookieName: null,
                }
            )

        ).rejects.toMatchObject(
            denied(403)
        );

        // =================================================
        // 03. CREATE DAILY PLAN
        // =================================================

        const draft = await mentor.createPlan({

            title: "Python",

            date,

            audience: "selected",

            selected_students: [
                student,
            ],

        });

        const p = draft.plan_id;

        expect(
            draft.status
        ).toBe(
            "draft"
        );

        // =================================================
        // 04. MENTOR DAILY PLAN LIST
        // =================================================

        expect(
            (await mentor.getPlans())
                .results[0]
                .plan_id
        ).toBe(p);

        // =================================================
        // 05. EMPTY PLAN MUST NOT BE PUBLISHED
        // =================================================

        await expect(
            mentor.publishPlan(p)
        ).rejects.toMatchObject(
            denied(400)
        );

        // =================================================
        // 06. UPDATE DAILY PLAN
        // =================================================

        await mentor.updatePlan(
            p,
            {
                title: "Functions",
            }
        );

        // =================================================
        // 07. ADD ASSIGNMENTS
        // =================================================

        const a = await mentor.addItem(
            p,
            ids[0]
        );

        const b = await mentor.addItem(
            p,
            ids[1]
        );

        const c = await mentor.addItem(
            p,
            ids[2]
        );

        // =================================================
        // 08. MARK BONUS ASSIGNMENT
        // =================================================

        await mentor.updateItem(
            p,
            b.item_id,
            true
        );

        // =================================================
        // 09. REMOVE ASSIGNMENT
        // =================================================

        expect(

            await mentor.removeItem(
                p,
                c.item_id
            )

        ).toBeNull();

        // =================================================
        // 10. REORDER ASSIGNMENTS
        // =================================================

        const order = [
            b.item_id,
            a.item_id,
        ];

        const rows = await mentor.reorderItems(
            p,
            order
        );

        expect(
            rows.map(
                row => row.item_id
            )
        ).toEqual(order);

        // =================================================
        // 11. MENTOR PLAN DETAIL
        // =================================================

        expect(

            (await mentor.getPlan(p))
                .items[0]
                .is_bonus

        ).toBe(true);

        // =================================================
        // 12. PUBLISH DAILY PLAN
        // =================================================

        expect(
            (await mentor.publishPlan(p)).status
        ).toBe(
            "active"
        );

        // =================================================
        // 13. STUDENT LOGIN
        // =================================================

        await login(
            "daily_student"
        );

        // =================================================
        // 14. STUDENT CANNOT ACCESS MENTOR API
        // =================================================

        await expect(
            mentor.getPlans()
        ).rejects.toMatchObject(
            denied(403)
        );

        // =================================================
        // 15. HOME PAGE PROGRESS
        // =================================================

        const [home] = await learner.getHome();

        expect(home).toMatchObject({

            plan_id: p,

            title: "Functions",

            required_total: 1,

            bonus_total: 1,

            percent: 0,

            next_item: {
                item_id: a.item_id,
            },

        });

        // Home response must remain compact.

        expect(
            home
        ).not.toHaveProperty(
            "items"
        );

        // =================================================
        // 16. STUDENT DAILY PLAN DETAIL
        // =================================================

        const detail = await learner.getPlan(p);

        expect(

            detail.items.map(
                row => row.item_id
            )

        ).toEqual(order);

        // =================================================
        // 17. TODAY'S DAILY TASKS
        // =================================================

        expect(
            await learner.getToday()
        ).toEqual([
            detail,
        ]);

        // =================================================
        // 18. DAILY PLAN HISTORY
        // =================================================

        expect(

            (await learner.getHistory())
                .results[0]
                .plan_id

        ).toBe(p);

        // =================================================
        // 19. OTHER STUDENT LOGIN
        // =================================================

        await login(
            "daily_other"
        );

        expect(
            await learner.getHome()
        ).toEqual([]);

        expect(
            (await learner.getHistory()).count
        ).toBe(0);

        expect(
            await learner.getToday()
        ).toEqual([]);

        await expect(
            learner.getPlan(p)
        ).rejects.toMatchObject(
            denied(404)
        );

        // =================================================
        // 20. CANCEL DAILY PLAN
        // =================================================

        await login(
            "daily_mentor"
        );

        expect(

            (await mentor.cancelPlan(p))
                .status

        ).toBe(
            "cancelled"
        );

        // =================================================
        // 21. CANCELLED PLAN DISAPPEARS
        // =================================================

        await login(
            "daily_student"
        );

        expect(
            await learner.getHome()
        ).toEqual([]);

    },

    30000
);
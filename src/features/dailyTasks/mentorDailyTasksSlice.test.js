import { configureStore } from "@reduxjs/toolkit";
import api from "../../services/api";

import auth, {
    signUserSuccess,
    logoutUser,
    checkAuthSuccess,
} from "../auth/Auth";

import reducer, * as daily from "./mentorDailyTasksSlice";

jest.mock("../../services/api", () => ({
    __esModule: true,
    default: {
        request: jest.fn(),
    },
}));

let store;

const state = () => store.getState().mentorDailyTasks;

const dispatch = action => store.dispatch(action);

const reply = data =>
    api.request.mockResolvedValueOnce({
        data,
        status: 200,
    });

const planId = 5;

const draft = {
    title: "Python",
    date: "2026-12-20",
};

beforeEach(() => {
    api.request.mockReset();

    store = configureStore({
        reducer: {
            auth,
            mentorDailyTasks: reducer,
        },
    });

    dispatch(signUserSuccess({ id: 1 }));
});

// ============================================================
// PLAN AND ITEM OPERATIONS
// ============================================================

test.each([
    [
        "createDailyPlan",
        draft,
        "post",
        "",
    ],
    [
        "updateDailyPlan",
        { planId, data: draft },
        "patch",
        "5/",
    ],
    [
        "publishDailyPlan",
        { planId },
        "post",
        "5/publish/",
    ],
    [
        "cancelDailyPlan",
        { planId },
        "post",
        "5/cancel/",
    ],
    [
        "addDailyItem",
        { planId, assignmentId: 4 },
        "post",
        "5/items/",
    ],
    [
        "updateDailyItem",
        { planId, itemId: 7, isBonus: true },
        "patch",
        "5/items/7/",
    ],
    [
        "removeDailyItem",
        { planId, itemId: 7 },
        "delete",
        "5/items/7/",
    ],
    [
        "reorderDailyItems",
        { planId, itemIds: [7, 8] },
        "post",
        "5/reorder/",
    ],
])("%s", async (name, arg, method, path) => {
    api.request.mockResolvedValueOnce({
        status: method === "delete" ? 204 : 200,
        data: {},
    });

    await dispatch(daily[name](arg)).unwrap();

    expect(api.request).toHaveBeenCalledWith(
        expect.objectContaining({
            method,
            url: "/daily-tasks/mentor/" + path,
        })
    );

    expect(state().mutation.status).toBe("succeeded");

    expect(state().mutation.data).toEqual(
        method === "delete" ? null : {}
    );
});

// ============================================================
// AUTOMATIC REFRESH
// ============================================================

test("O‘chirishdan keyin sahifa va ochiq reja yangilanadi", async () => {
    const params = {
        page: 2,
        page_size: 12,
    };

    reply({ results: [] });

    await dispatch(daily.fetchMentorPlans(params));

    reply({
        plan_id: 5,
        items: [{ item_id: 7 }],
    });

    await dispatch(daily.fetchMentorPlan(5));

    api.request.mockResolvedValueOnce({
        status: 204,
    });

    reply({
        results: [{ plan_id: 5 }],
    });

    reply({
        plan_id: 5,
        items: [],
    });

    await dispatch(
        daily.removeDailyItem({
            planId,
            itemId: 7,
        })
    ).unwrap();

    await new Promise(resolve => setTimeout(resolve, 0));

    expect(api.request.mock.calls[3][0].params).toEqual(params);

    expect(state().detail.data.items).toEqual([]);

    expect(state().list.data.results[0].plan_id).toBe(5);
});

// ============================================================
// STALE RESPONSE PROTECTION
// ============================================================

test("Eski javob yangi rejani almashtirmaydi", () => {
    const read = daily.fetchMentorPlan;

    dispatch(read.pending("a", 5));

    dispatch(read.pending("b", 6));

    dispatch(read.fulfilled({ plan_id: 6 }, "b", 6));

    dispatch(read.fulfilled({ plan_id: 5 }, "a", 5));

    expect(state().detail.data.plan_id).toBe(6);
});

// ============================================================
// CONCURRENT MUTATION PROTECTION
// ============================================================

test("Saqlash vaqtida boshqa rejaga o‘tish", async () => {
    reply({ plan_id: 5 });

    await dispatch(daily.fetchMentorPlan(5));

    let finish;

    api.request.mockReturnValueOnce(
        new Promise(resolve => {
            finish = resolve;
        })
    );

    const save = dispatch(
        daily.publishDailyPlan({ planId })
    );

    dispatch(daily.clearMentorMutation());

    const blocked = await dispatch(
        daily.cancelDailyPlan({ planId })
    );

    expect(blocked.meta.condition).toBe(true);

    reply({ plan_id: 6 });

    await dispatch(daily.fetchMentorPlan(6));

    finish({
        data: {
            plan_id: 5,
            status: "active",
        },
    });

    await save;

    expect(state().detail.data.plan_id).toBe(6);

    expect(api.request).toHaveBeenCalledTimes(3);
});

// ============================================================
// AUTHENTICATION
// ============================================================

test("Logout so‘rovlarni to‘xtatadi", async () => {
    dispatch(logoutUser());

    const result = await dispatch(
        daily.fetchMentorPlans()
    );

    expect(result.meta.condition).toBe(true);

    expect(api.request).not.toHaveBeenCalled();
});

test("Hisob o‘zgarganda eski javob tashlanadi", () => {
    dispatch(
        daily.fetchMentorPlan.pending("a", 5)
    );

    dispatch(
        checkAuthSuccess({
            user: { id: 2 },
        })
    );

    dispatch(
        daily.fetchMentorPlan.fulfilled(
            { plan_id: 5 },
            "a",
            5
        )
    );

    expect(state().ownerId).toBe("2");

    expect(state().detail.data).toBeNull();
});

// ============================================================
// BACKEND VALIDATION
// ============================================================

test("Backend maydon xatosi saqlanadi", async () => {
    const data = {
        items: ["Asosiy topshiriq kerak."],
    };

    api.request.mockRejectedValueOnce({
        response: {
            status: 400,
            data,
        },
    });

    await dispatch(
        daily.publishDailyPlan({ planId })
    );

    expect(state().mutation.error.details).toEqual(data);

    expect(state().mutation.status).toBe("failed");
});

// ============================================================
// ABORTED REQUEST
// ============================================================

test("Yozish bekor qilinsa natija noma’lum", async () => {
    api.request.mockReturnValueOnce(
        new Promise(() => {})
    );

    const save = dispatch(
        daily.createDailyPlan(draft)
    );

    save.abort();

    await save;

    expect(state().mutation.status).toBe("uncertain");

    expect(
        api.request.mock.calls[0][0].signal.aborted
    ).toBe(true);
});
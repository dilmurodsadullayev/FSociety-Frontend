// src/services/dailyTasks/mentorDailyTasksApi.js

import api from "../api";

import {
    normalizeAssignmentResourceId,
} from "../assignments/assignmentsApi";

export {
    getAssignmentError as getDailyTasksError,
} from "../assignments/assignmentsApi";


// =========================================================
// FSOCIETY — MENTOR DAILY TASKS API
// =========================================================
//
// Features:
//
// - Daily plan catalog
// - Daily plan creation
// - Daily plan editing
// - Publishing and cancellation
// - Assignment management
// - Bonus assignment management
// - Assignment reordering
// - Pagination
// - Request cancellation
// - Input validation
// - Shared API error handling
//
// =========================================================


// =========================================================
// CONSTANTS
// =========================================================

const BASE = "/daily-tasks/mentor/";

const FIELDS = [
    "title",
    "description",
    "date",
    "audience",
    "selected_students",
];


// =========================================================
// POSITIVE RESOURCE ID VALIDATION
// =========================================================

function id(
    value,
    label = "ID"
) {

    const n = Number(
        normalizeAssignmentResourceId(
            value,
            label
        )
    );

    if (!Number.isSafeInteger(n)) {

        throw new TypeError(
            label + " juda katta."
        );

    }

    return n;
}


// =========================================================
// UNIQUE RESOURCE IDS
// =========================================================

function ids(values) {

    if (!Array.isArray(values)) {

        throw new TypeError(
            "ID ro‘yxatini yuboring."
        );

    }

    const result = Array.from(
        values,
        value => id(value)
    );

    if (
        new Set(result).size !== result.length
    ) {

        throw new TypeError(
            "ID takrorlangan."
        );

    }

    return result;
}


// =========================================================
// BONUS FLAG VALIDATION
// =========================================================

function bonus(value) {

    if (typeof value !== "boolean") {

        throw new TypeError(
            "is_bonus true yoki false bo‘lsin."
        );

    }

    return value;
}


// =========================================================
// DAILY PLAN PAYLOAD VALIDATION
// =========================================================

function planData(
    input,
    partial = false
) {

    // -----------------------------------------------------
    // VALIDATE INPUT OBJECT
    // -----------------------------------------------------

    if (
        !input ||
        typeof input !== "object" ||
        Array.isArray(input)
    ) {

        throw new TypeError(
            "Reja ma’lumotlarini obyekt shaklida yuboring."
        );

    }

    // Preserve original input.

    const data = {
        ...input,
    };

    const keys = Object.keys(data);

    // -----------------------------------------------------
    // ALLOWED FIELDS
    // -----------------------------------------------------

    if (
        !keys.length ||
        keys.some(
            key =>
                !FIELDS.includes(key) ||
                data[key] === undefined
        )
    ) {

        throw new TypeError(
            "Reja maydonlarini tekshiring."
        );

    }

    // -----------------------------------------------------
    // TITLE
    // -----------------------------------------------------

    if (
        !partial ||
        keys.includes("title")
    ) {

        if (
            typeof data.title !== "string" ||
            !data.title.trim()
        ) {

            throw new TypeError(
                "Reja nomini kiriting."
            );

        }

        data.title = data.title.trim();

    }

    // -----------------------------------------------------
    // DATE
    // -----------------------------------------------------

    if (
        !partial ||
        keys.includes("date")
    ) {

        if (
            typeof data.date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data.date)
        ) {

            throw new TypeError(
                "Sana YYYY-MM-DD shaklida bo‘lsin."
            );

        }

    }

    // -----------------------------------------------------
    // AUDIENCE
    // -----------------------------------------------------

    if (
        keys.includes("audience") &&
        !["all", "selected"].includes(data.audience)
    ) {

        throw new TypeError(
            "Auditoriyani tekshiring."
        );

    }

    // -----------------------------------------------------
    // SELECTED STUDENTS
    // -----------------------------------------------------

    if (keys.includes("selected_students")) {

        data.selected_students = ids(
            data.selected_students
        );

        if (
            data.audience === "all" &&
            data.selected_students.length
        ) {

            throw new TypeError(
                "Umumiy reja uchun o‘quvchi tanlanmaydi."
            );

        }

    }

    return data;
}


// =========================================================
// RESOURCE PATHS
// =========================================================

const plan = value =>
    id(value, "Reja ID") + "/";


const item = (p, i) =>
    plan(p) +
    "items/" +
    id(i, "Band ID") +
    "/";


// =========================================================
// SHARED HTTP REQUEST
// =========================================================

async function request(
    method,
    path,
    data,
    { signal } = {},
    params
) {

    const response = await api.request({
        method,
        url: BASE + path,
        data,
        params,
        signal,
    });

    // DELETE returns HTTP 204 No Content.

    return response.status === 204
        ? null
        : response.data;
}


// =========================================================
// MENTOR DAILY TASKS API
// =========================================================

const MentorDailyTasksApi = {

    // =====================================================
    // 01. MENTOR DAILY PLAN LIST
    // =====================================================
    //
    // GET /api/daily-tasks/mentor/
    //
    // =====================================================

    async getPlans(
        {
            page = 1,
            page_size = 6,
        } = {},
        options
    ) {

        const size = id(
            page_size,
            "Sahifa hajmi"
        );

        if (size > 24) {

            throw new TypeError(
                "Sahifada ko‘pi bilan 24 ta reja bo‘ladi."
            );

        }

        return request(
            "get",
            "",
            undefined,
            options,
            {
                page: id(
                    page,
                    "Sahifa"
                ),
                page_size: size,
            }
        );

    },


    // =====================================================
    // 02. CREATE DAILY PLAN
    // =====================================================
    //
    // POST /api/daily-tasks/mentor/
    //
    // =====================================================

    async createPlan(
        data,
        options
    ) {

        return request(
            "post",
            "",
            planData(data),
            options
        );

    },


    // =====================================================
    // 03. DAILY PLAN DETAIL
    // =====================================================
    //
    // GET /api/daily-tasks/mentor/<plan_id>/
    //
    // =====================================================

    async getPlan(
        planId,
        options
    ) {

        return request(
            "get",
            plan(planId),
            undefined,
            options
        );

    },


    // =====================================================
    // 04. UPDATE DAILY PLAN
    // =====================================================
    //
    // PATCH /api/daily-tasks/mentor/<plan_id>/
    //
    // =====================================================

    async updatePlan(
        planId,
        data,
        options
    ) {

        return request(
            "patch",
            plan(planId),
            planData(data, true),
            options
        );

    },


    // =====================================================
    // 05. PUBLISH DAILY PLAN
    // =====================================================
    //
    // POST /api/daily-tasks/mentor/<plan_id>/publish/
    //
    // =====================================================

    async publishPlan(
        planId,
        options
    ) {

        return request(
            "post",
            plan(planId) + "publish/",
            {},
            options
        );

    },


    // =====================================================
    // 06. CANCEL DAILY PLAN
    // =====================================================
    //
    // POST /api/daily-tasks/mentor/<plan_id>/cancel/
    //
    // =====================================================

    async cancelPlan(
        planId,
        options
    ) {

        return request(
            "post",
            plan(planId) + "cancel/",
            {},
            options
        );

    },


    // =====================================================
    // 07. ADD EXISTING ASSIGNMENT
    // =====================================================
    //
    // POST /api/daily-tasks/mentor/<plan_id>/items/
    //
    // =====================================================

    async addItem(
        planId,
        assignmentId,
        isBonus = false,
        options
    ) {

        return request(
            "post",
            plan(planId) + "items/",
            {
                assignment_id: id(
                    assignmentId,
                    "Topshiriq ID"
                ),

                is_bonus: bonus(isBonus),
            },
            options
        );

    },


    // =====================================================
    // 08. UPDATE ASSIGNMENT BONUS STATUS
    // =====================================================
    //
    // PATCH /api/daily-tasks/mentor/<plan_id>/items/<item_id>/
    //
    // =====================================================

    async updateItem(
        planId,
        itemId,
        isBonus,
        options
    ) {

        return request(
            "patch",
            item(
                planId,
                itemId
            ),
            {
                is_bonus: bonus(isBonus),
            },
            options
        );

    },


    // =====================================================
    // 09. REMOVE ASSIGNMENT FROM DAILY PLAN
    // =====================================================
    //
    // DELETE /api/daily-tasks/mentor/<plan_id>/items/<item_id>/
    //
    // =====================================================

    async removeItem(
        planId,
        itemId,
        options
    ) {

        return request(
            "delete",
            item(
                planId,
                itemId
            ),
            undefined,
            options
        );

    },


    // =====================================================
    // 10. REORDER DAILY PLAN ASSIGNMENTS
    // =====================================================
    //
    // POST /api/daily-tasks/mentor/<plan_id>/reorder/
    //
    // =====================================================

    async reorderItems(
        planId,
        itemIds,
        options
    ) {

        const order = ids(itemIds);

        if (!order.length) {

            throw new TypeError(
                "Reja bandlarini yuboring."
            );

        }

        return request(
            "post",
            plan(planId) + "reorder/",
            {
                item_ids: order,
            },
            options
        );

    },

};


export default MentorDailyTasksApi;
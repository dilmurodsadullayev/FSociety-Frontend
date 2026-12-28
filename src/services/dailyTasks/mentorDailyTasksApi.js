// src/services/dailyTasks/mentorDailyTasksApi.js

import api from "../api";

import {
    normalizeAssignmentResourceId,
} from "../assignments/assignmentsApi";

export {
    getAssignmentError as getDailyTasksError,
} from "../assignments/assignmentsApi";


// ============================================================
// FSOCIETY — MENTOR DAILY TASKS API
// ============================================================
//
// Features:
//
// - Daily plan catalog
// - Server-side pagination
// - Plan search
// - Status filtering
// - Date filtering
// - Planner statistics
// - Calendar statistics
// - Daily plan creation
// - Daily plan editing
// - Publishing and cancellation
// - Assignment management
// - Bonus assignment management
// - Assignment reordering
// - Request cancellation
// - Input validation
// - Shared API error handling
//
// Authentication and CSRF protection are handled
// by the existing FSociety Axios client.
//
// ============================================================


// ============================================================
// CONSTANTS
// ============================================================

const BASE = "/daily-tasks/mentor/";

const DEFAULT_PAGE_SIZE = 6;

const MAX_PAGE_SIZE = 24;

const MAX_SEARCH_LENGTH = 200;


// ============================================================
// ALLOWED PLAN FIELDS
// ============================================================

const FIELDS = [

    "title",

    "description",

    "date",

    "audience",

    "selected_students",

];


// ============================================================
// ALLOWED STATUS FILTERS
// ============================================================
//
// published:
//
// Virtual filter containing:
//
// - scheduled
// - active
//
// published is not a database plan status.
//
// ============================================================

const ALLOWED_STATUS_FILTERS = new Set([

    "draft",

    "scheduled",

    "active",

    "published",

    "completed",

    "cancelled",

]);


// ============================================================
// POSITIVE RESOURCE ID VALIDATION
// ============================================================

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

    if (
        !Number.isSafeInteger(n) ||
        n < 1
    ) {

        throw new TypeError(
            label + " noto‘g‘ri yoki juda katta."
        );
    }

    return n;
}


// ============================================================
// UNIQUE RESOURCE IDS
// ============================================================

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
        new Set(result).size !==
        result.length
    ) {

        throw new TypeError(
            "ID takrorlangan."
        );
    }

    return result;
}


// ============================================================
// BONUS FLAG VALIDATION
// ============================================================

function bonus(value) {

    if (typeof value !== "boolean") {

        throw new TypeError(
            "is_bonus true yoki false bo‘lsin."
        );
    }

    return value;
}


// ============================================================
// LEAP YEAR VALIDATION
// ============================================================

function isLeapYear(year) {

    return (
        year % 400 === 0 ||

        (
            year % 4 === 0 &&
            year % 100 !== 0
        )
    );
}


// ============================================================
// NUMBER OF DAYS IN MONTH
// ============================================================

function daysInMonth(
    year,

    month
) {

    const days = [

        31,

        isLeapYear(year) ? 29 : 28,

        31,

        30,

        31,

        30,

        31,

        31,

        30,

        31,

        30,

        31,

    ];

    return days[month - 1];
}


// ============================================================
// DATE VALIDATION
// ============================================================
//
// Expected:
//
// YYYY-MM-DD
//
// Validates actual calendar dates.
//
// Example:
//
// 2026-02-30 is rejected.
//
// ============================================================

function normalizeDate(
    value,

    label = "Sana"
) {

    if (
        typeof value !== "string" ||

        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {

        throw new TypeError(
            `${label} YYYY-MM-DD shaklida bo‘lsin.`
        );
    }

    const [
        year,

        month,

        day,
    ] = value
        .split("-")
        .map(Number);

    if (
        year < 1 ||
        year > 9999 ||

        month < 1 ||
        month > 12 ||

        day < 1
    ) {

        throw new TypeError(
            `${label} noto‘g‘ri.`
        );
    }

    if (
        day > daysInMonth(
            year,

            month
        )
    ) {

        throw new TypeError(
            `${label} mavjud emas.`
        );
    }

    return value;
}


// ============================================================
// MONTH VALIDATION
// ============================================================
//
// Expected:
//
// YYYY-MM
//
// Used by planner calendar statistics.
//
// ============================================================

export function normalizeMentorPlannerMonth(
    value
) {

    if (
        typeof value !== "string" ||

        !/^\d{4}-\d{2}$/.test(value)
    ) {

        throw new TypeError(
            "Oy YYYY-MM shaklida bo‘lsin."
        );
    }

    const [
        year,

        month,
    ] = value
        .split("-")
        .map(Number);

    if (
        year < 1 ||
        year > 9999 ||

        month < 1 ||
        month > 12
    ) {

        throw new TypeError(
            "Kalendar oyini tekshiring."
        );
    }

    return value;
}


// ============================================================
// SEARCH NORMALIZATION
// ============================================================

function normalizeSearch(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";
    }

    if (typeof value !== "string") {

        throw new TypeError(
            "Qidiruv matn shaklida bo‘lsin."
        );
    }

    const search =
        value.trim();

    if (
        search.length >
        MAX_SEARCH_LENGTH
    ) {

        throw new TypeError(
            `Qidiruv ${MAX_SEARCH_LENGTH} belgidan oshmasligi kerak.`
        );
    }

    return search;
}


// ============================================================
// STATUS FILTER NORMALIZATION
// ============================================================

function normalizeStatusFilter(value) {

    if (
        value === undefined ||
        value === null ||
        value === "" ||
        value === "all"
    ) {

        return null;
    }

    if (
        typeof value !== "string" ||

        !ALLOWED_STATUS_FILTERS.has(value)
    ) {

        throw new TypeError(
            "Reja holati filtrini tekshiring."
        );
    }

    return value;
}


// ============================================================
// LIST QUERY NORMALIZATION
// ============================================================
//
// This helper is shared with the planner page
// and Redux request handling.
//
// Empty filters are omitted.
//
// Existing pagination-only requests remain valid.
//
// ============================================================

export function normalizeMentorPlanListParams({

    page = 1,

    page_size = DEFAULT_PAGE_SIZE,

    search = "",

    status = null,

    date = null,

} = {}) {

    // ========================================================
    // PAGE SIZE
    // ========================================================

    const size = id(

        page_size,

        "Sahifa hajmi"
    );

    if (size > MAX_PAGE_SIZE) {

        throw new TypeError(
            `Sahifada ko‘pi bilan ${MAX_PAGE_SIZE} ta reja bo‘ladi.`
        );
    }


    // ========================================================
    // BASE PARAMETERS
    // ========================================================

    const params = {

        page: id(
            page,

            "Sahifa"
        ),

        page_size: size,

    };


    // ========================================================
    // SEARCH
    // ========================================================

    const normalizedSearch =
        normalizeSearch(search);

    if (normalizedSearch) {

        params.search =
            normalizedSearch;
    }


    // ========================================================
    // STATUS
    // ========================================================

    const normalizedStatus =
        normalizeStatusFilter(
            status
        );

    if (normalizedStatus) {

        params.status =
            normalizedStatus;
    }


    // ========================================================
    // EXACT DATE
    // ========================================================

    if (
        date !== null &&
        date !== undefined &&
        date !== ""
    ) {

        params.date =
            normalizeDate(date);
    }


    return params;
}


// ============================================================
// DAILY PLAN PAYLOAD VALIDATION
// ============================================================

function planData(

    input,

    partial = false

) {

    // ========================================================
    // VALIDATE INPUT OBJECT
    // ========================================================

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

    const keys =
        Object.keys(data);


    // ========================================================
    // ALLOWED FIELDS
    // ========================================================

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


    // ========================================================
    // TITLE
    // ========================================================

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

        data.title =
            data.title.trim();
    }


    // ========================================================
    // DATE
    // ========================================================

    if (
        !partial ||

        keys.includes("date")
    ) {

        data.date =
            normalizeDate(
                data.date
            );
    }


    // ========================================================
    // AUDIENCE
    // ========================================================

    if (
        keys.includes("audience") &&

        !["all", "selected"].includes(
            data.audience
        )
    ) {

        throw new TypeError(
            "Auditoriyani tekshiring."
        );
    }


    // ========================================================
    // SELECTED STUDENTS
    // ========================================================

    if (
        keys.includes("selected_students")
    ) {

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


// ============================================================
// RESOURCE PATHS
// ============================================================

const plan = value =>

    id(

        value,

        "Reja ID"

    ) + "/";


// ============================================================
// PLAN ITEM PATH
// ============================================================

const item = (
    p,

    i
) =>

    plan(p) +

    "items/" +

    id(
        i,

        "Band ID"
    ) +

    "/";


// ============================================================
// SHARED HTTP REQUEST
// ============================================================

async function request(

    method,

    path,

    data,

    { signal } = {},

    params

) {

    const response =
        await api.request({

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


// ============================================================
// MENTOR DAILY TASKS API
// ============================================================

const MentorDailyTasksApi = {

    // ========================================================
    // 01. MENTOR DAILY PLAN LIST
    // ========================================================
    //
    // GET /api/daily-tasks/mentor/
    //
    // Supported query parameters:
    //
    // page
    // page_size
    // search
    // status
    // date
    //
    // The backend must implement the new filters.
    //
    // ========================================================

    async getPlans(

        input = {},

        options

    ) {

        const params =
            normalizeMentorPlanListParams(
                input
            );

        return request(

            "get",

            "",

            undefined,

            options,

            params
        );
    },


    // ========================================================
    // 02. PLANNER SUMMARY
    // ========================================================
    //
    // NEW ENDPOINT
    //
    // GET /api/daily-tasks/mentor/planner-summary/
    //     ?month=2026-12
    //
    // Returns:
    //
    // - Global mentor plan statistics
    // - Selected month calendar counts
    //
    // Statistics must not be limited to the current
    // paginated list.
    //
    // Requires the new backend endpoint.
    //
    // ========================================================

    async getPlannerSummary(

        {
            month,
        } = {},

        options

    ) {

        const params = {

            month:
                normalizeMentorPlannerMonth(
                    month
                ),

        };

        return request(

            "get",

            "planner-summary/",

            undefined,

            options,

            params
        );
    },


    // ========================================================
    // 03. CREATE DAILY PLAN
    // ========================================================
    //
    // POST /api/daily-tasks/mentor/
    //
    // ========================================================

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


    // ========================================================
    // 04. DAILY PLAN DETAIL
    // ========================================================
    //
    // GET /api/daily-tasks/mentor/<plan_id>/
    //
    // ========================================================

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


    // ========================================================
    // 05. UPDATE DAILY PLAN
    // ========================================================
    //
    // PATCH /api/daily-tasks/mentor/<plan_id>/
    //
    // ========================================================

    async updatePlan(

        planId,

        data,

        options

    ) {

        return request(

            "patch",

            plan(planId),

            planData(
                data,

                true
            ),

            options
        );
    },


    // ========================================================
    // 06. PUBLISH DAILY PLAN
    // ========================================================
    //
    // POST /api/daily-tasks/mentor/<plan_id>/publish/
    //
    // ========================================================

    async publishPlan(

        planId,

        options

    ) {

        return request(

            "post",

            plan(planId) +
                "publish/",

            {},

            options
        );
    },


    // ========================================================
    // 07. CANCEL DAILY PLAN
    // ========================================================
    //
    // POST /api/daily-tasks/mentor/<plan_id>/cancel/
    //
    // ========================================================

    async cancelPlan(

        planId,

        options

    ) {

        return request(

            "post",

            plan(planId) +
                "cancel/",

            {},

            options
        );
    },


    // ========================================================
    // 08. ADD EXISTING ASSIGNMENT
    // ========================================================
    //
    // POST /api/daily-tasks/mentor/<plan_id>/items/
    //
    // ========================================================

    async addItem(

        planId,

        assignmentId,

        isBonus = false,

        options

    ) {

        return request(

            "post",

            plan(planId) +
                "items/",

            {

                assignment_id: id(

                    assignmentId,

                    "Topshiriq ID"
                ),

                is_bonus:
                    bonus(isBonus),

            },

            options
        );
    },


    // ========================================================
    // 09. UPDATE ASSIGNMENT BONUS STATUS
    // ========================================================
    //
    // PATCH
    // /api/daily-tasks/mentor/<plan_id>/items/<item_id>/
    //
    // ========================================================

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

                is_bonus:
                    bonus(isBonus),

            },

            options
        );
    },


    // ========================================================
    // 10. REMOVE ASSIGNMENT FROM DAILY PLAN
    // ========================================================
    //
    // DELETE
    // /api/daily-tasks/mentor/<plan_id>/items/<item_id>/
    //
    // ========================================================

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


    // ========================================================
    // 11. REORDER DAILY PLAN ASSIGNMENTS
    // ========================================================
    //
    // POST /api/daily-tasks/mentor/<plan_id>/reorder/
    //
    // ========================================================

    async reorderItems(

        planId,

        itemIds,

        options

    ) {

        const order =
            ids(itemIds);


        if (!order.length) {

            throw new TypeError(
                "Reja bandlarini yuboring."
            );
        }


        return request(

            "post",

            plan(planId) +
                "reorder/",

            {

                item_ids: order,

            },

            options
        );
    },

};


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default MentorDailyTasksApi;
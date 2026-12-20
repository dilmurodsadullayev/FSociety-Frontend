// src/services/dailyTasks/studentDailyTasksApi.js

import api from "../api";

import {
    normalizeAssignmentResourceId,
} from "../assignments/assignmentsApi";

export {
    getAssignmentError as getDailyTasksError,
} from "../assignments/assignmentsApi";


// =========================================================
// FSOCIETY — STUDENT DAILY TASKS API
// =========================================================
//
// Features:
//
// - Today's daily plans
// - Home page progress summary
// - Daily plan details
// - Daily plan history
// - Pagination
// - Request cancellation
// - Resource ID validation
// - Shared API error handling
//
// Authentication, CSRF and JWT refresh are handled
// by the existing FSociety Axios client.
//
// =========================================================


// =========================================================
// CONSTANTS
// =========================================================

const BASE = "/daily-tasks/";


// =========================================================
// GENERIC GET REQUEST
// =========================================================

async function get(
    path,
    params,
    { signal } = {}
) {

    const response = await api.get(
        BASE + path,
        {
            params,
            signal,
        }
    );

    return response.data;
}


// =========================================================
// POSITIVE INTEGER VALIDATION
// =========================================================

function positiveInt(
    value,
    label,
    max = Number.MAX_SAFE_INTEGER
) {

    const number = Number(
        normalizeAssignmentResourceId(
            value,
            label
        )
    );

    if (
        !Number.isSafeInteger(number) ||
        number > max
    ) {

        throw new TypeError(
            `${label} uchun eng katta qiymat ${max}.`
        );

    }

    return number;
}


// =========================================================
// STUDENT DAILY TASKS SERVICE
// =========================================================

const StudentDailyTasksApi = {

    // =====================================================
    // 01. TODAY'S DAILY TASKS
    // =====================================================
    //
    // GET /api/daily-tasks/today/
    //
    // Returns an array of today's available daily plans,
    // including individual assignments and progress.
    //
    // =====================================================

    getToday(options) {

        return get(
            "today/",
            {},
            options
        );

    },


    // =====================================================
    // 02. HOME PAGE PROGRESS SUMMARY
    // =====================================================
    //
    // GET /api/daily-tasks/home/
    //
    // Returns compact daily plan summaries.
    //
    // =====================================================

    getHome(options) {

        return get(
            "home/",
            {},
            options
        );

    },


    // =====================================================
    // 03. DAILY PLAN DETAIL
    // =====================================================
    //
    // GET /api/daily-tasks/<plan_id>/
    //
    // =====================================================

    async getPlan(
        planId,
        options
    ) {

        const id = positiveInt(
            planId,
            "Reja ID"
        );

        return get(
            `${id}/`,
            {},
            options
        );

    },


    // =====================================================
    // 04. DAILY PLAN HISTORY
    // =====================================================
    //
    // GET /api/daily-tasks/history/
    //
    // Default page size: 6
    // Maximum page size: 24
    //
    // =====================================================

    async getHistory(
        {
            page = 1,
            page_size = 6,
        } = {},
        options
    ) {

        const params = {

            page: positiveInt(
                page,
                "Sahifa"
            ),

            page_size: positiveInt(
                page_size,
                "Sahifa hajmi",
                24
            ),

        };

        return get(
            "history/",
            params,
            options
        );

    },

};


export default StudentDailyTasksApi;
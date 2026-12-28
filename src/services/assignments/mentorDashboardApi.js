// src/services/assignments/mentorDashboardApi.js

import api from "../api";

import {
    ASSIGNMENT_STATUS,
    SUBMISSION_STATUS,
    normalizeAssignmentResourceId,
} from "./assignmentsApi";


// =========================================================
// FSOCIETY — MENTOR DASHBOARD API
// =========================================================
//
// Responsibilities:
//
// - Mentor dashboard overview
// - Assignment statistics
// - Student statistics
// - Submission statistics
// - FCoin reward statistics
// - Activity chart
// - Pending review queue
// - Student progress matrix
// - Independent pagination
// - Search and filtering
// - Request cancellation
// - Response validation
//
// Existing Axios authentication and CSRF handling
// are reused.
//
// =========================================================


// =========================================================
// API ENDPOINTS
// =========================================================

const BASE_PATH = "/assignments/mentor/dashboard/";

const OVERVIEW_PATH = `${BASE_PATH}overview/`;

const MATRIX_PATH = `${BASE_PATH}matrix/`;


// =========================================================
// REQUEST DEFAULTS
// =========================================================

export const DASHBOARD_OVERVIEW_DEFAULTS =
    Object.freeze({

        days: 7,

    });


export const DASHBOARD_MATRIX_DEFAULTS =
    Object.freeze({

        assignment_page: 1,

        assignment_page_size: 5,

        student_page: 1,

        student_page_size: 20,

        assignment_search: "",

        student_search: "",

        assignment_status: "all",

    });


// =========================================================
// DASHBOARD MATRIX STATUSES
// =========================================================

export const MATRIX_CELL_STATUS = Object.freeze({

    NOT_ASSIGNED: "not_assigned",

    NOT_SUBMITTED: "not_submitted",

    SUBMITTED: SUBMISSION_STATUS.SUBMITTED,

    UNDER_REVIEW: SUBMISSION_STATUS.UNDER_REVIEW,

    CHANGES_REQUESTED:
        SUBMISSION_STATUS.CHANGES_REQUESTED,

    ACCEPTED: SUBMISSION_STATUS.ACCEPTED,

});


// =========================================================
// MATRIX ASSIGNMENT FILTERS
// =========================================================

export const MATRIX_ASSIGNMENT_STATUS =
    Object.freeze({

        ALL: "all",

        PUBLISHED: ASSIGNMENT_STATUS.PUBLISHED,

        CLOSED: ASSIGNMENT_STATUS.CLOSED,

    });


// =========================================================
// AVAILABLE ACTIVITY PERIODS
// =========================================================

export const DASHBOARD_ACTIVITY_PERIODS =
    Object.freeze([

        {
            value: 7,

            label: "Oxirgi 7 kun",
        },

        {
            value: 14,

            label: "Oxirgi 14 kun",
        },

        {
            value: 30,

            label: "Oxirgi 30 kun",
        },

    ]);


// =========================================================
// REQUEST LIMITS
// =========================================================

export const DASHBOARD_LIMITS = Object.freeze({

    MIN_ACTIVITY_DAYS: 1,

    MAX_ACTIVITY_DAYS: 30,

    MAX_ASSIGNMENT_PAGE_SIZE: 12,

    MAX_STUDENT_PAGE_SIZE: 50,

    MAX_PAGE: 1000000,

    MAX_SEARCH_LENGTH: 150,

});


// =========================================================
// OBJECT VALIDATION
// =========================================================

const isRecord = (value) => (

    value !== null &&

    typeof value === "object" &&

    !Array.isArray(value)

);


// =========================================================
// NORMALIZE PARAMETER OBJECT
// =========================================================

const normalizeParamsObject = (
    params
) => {

    if (params === undefined) {

        return {};

    }

    if (!isRecord(params)) {

        throw new TypeError(

            "Dashboard parametrlari noto‘g‘ri."

        );

    }

    return params;

};


// =========================================================
// INTEGER PARAMETER VALIDATION
// =========================================================

const normalizeInteger = (
    value,
    {
        fieldName,

        defaultValue,

        min = 1,

        max = Number.MAX_SAFE_INTEGER,
    }
) => {

    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {

        return defaultValue;

    }

    let normalized = value;

    if (typeof normalized === "string") {

        const trimmed = normalized.trim();

        if (!/^\d+$/.test(trimmed)) {

            throw new TypeError(

                `${fieldName} butun son bo‘lishi kerak.`

            );

        }

        normalized = Number(trimmed);

    }

    if (
        !Number.isSafeInteger(normalized) ||

        normalized < min ||

        normalized > max
    ) {

        throw new TypeError(

            `${fieldName} ${min} dan ${max} gacha bo‘lishi kerak.`

        );

    }

    return normalized;

};


// =========================================================
// SEARCH NORMALIZATION
// =========================================================

const normalizeSearch = (
    value,
    fieldName
) => {

    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {

        return "";

    }

    if (typeof value !== "string") {

        throw new TypeError(

            `${fieldName} matn bo‘lishi kerak.`

        );

    }

    const normalized = value.trim();

    if (
        normalized.length >
        DASHBOARD_LIMITS.MAX_SEARCH_LENGTH
    ) {

        throw new TypeError(

            `${fieldName} 150 ta belgidan oshmasligi kerak.`

        );

    }

    return normalized;

};


// =========================================================
// OPTIONAL RESOURCE ID
// =========================================================

const normalizeOptionalResourceId = (
    value,
    fieldName
) => {

    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {

        return null;

    }

    const normalized =
        normalizeAssignmentResourceId(

            value,

            fieldName

        );

    const maxId = "9223372036854775807";

    if (

        normalized.length > maxId.length ||

        (
            normalized.length === maxId.length &&

            normalized > maxId
        )

    ) {

        throw new TypeError(

            `${fieldName} ruxsat etilgan qiymatdan katta.`

        );

    }

    return normalized;

};


// =========================================================
// ASSIGNMENT STATUS NORMALIZATION
// =========================================================

const normalizeAssignmentStatus = (
    value
) => {

    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {

        return MATRIX_ASSIGNMENT_STATUS.ALL;

    }

    const allowedStatuses = Object.values(

        MATRIX_ASSIGNMENT_STATUS

    );

    if (!allowedStatuses.includes(value)) {

        throw new TypeError(

            "Topshiriq holati noto‘g‘ri."

        );

    }

    return value;

};


// =========================================================
// NORMALIZE OVERVIEW PARAMETERS
// =========================================================

export const normalizeDashboardOverviewParams = (
    params = {}
) => {

    const source = normalizeParamsObject(

        params

    );

    return {

        days: normalizeInteger(

            source.days,

            {
                fieldName: "Kunlar soni",

                defaultValue:
                    DASHBOARD_OVERVIEW_DEFAULTS.days,

                min:
                    DASHBOARD_LIMITS.MIN_ACTIVITY_DAYS,

                max:
                    DASHBOARD_LIMITS.MAX_ACTIVITY_DAYS,
            }

        ),

    };

};


// =========================================================
// NORMALIZE MATRIX PARAMETERS
// =========================================================

export const normalizeDashboardMatrixParams = (
    params = {}
) => {

    const source = normalizeParamsObject(

        params

    );

    // =====================================================
    // Assignment pagination
    // =====================================================

    const assignmentPage = normalizeInteger(

        source.assignment_page,

        {
            fieldName: "Topshiriqlar sahifasi",

            defaultValue:
                DASHBOARD_MATRIX_DEFAULTS.assignment_page,

            max:
                DASHBOARD_LIMITS.MAX_PAGE,
        }

    );

    const assignmentPageSize = normalizeInteger(

        source.assignment_page_size,

        {
            fieldName: "Topshiriqlar soni",

            defaultValue:
                DASHBOARD_MATRIX_DEFAULTS.assignment_page_size,

            max:
                DASHBOARD_LIMITS.MAX_ASSIGNMENT_PAGE_SIZE,
        }

    );

    // =====================================================
    // Student pagination
    // =====================================================

    const studentPage = normalizeInteger(

        source.student_page,

        {
            fieldName: "O‘quvchilar sahifasi",

            defaultValue:
                DASHBOARD_MATRIX_DEFAULTS.student_page,

            max:
                DASHBOARD_LIMITS.MAX_PAGE,
        }

    );

    const studentPageSize = normalizeInteger(

        source.student_page_size,

        {
            fieldName: "O‘quvchilar soni",

            defaultValue:
                DASHBOARD_MATRIX_DEFAULTS.student_page_size,

            max:
                DASHBOARD_LIMITS.MAX_STUDENT_PAGE_SIZE,
        }

    );

    // =====================================================
    // Search
    // =====================================================

    const assignmentSearch = normalizeSearch(

        source.assignment_search,

        "Topshiriq qidiruvi"

    );

    const studentSearch = normalizeSearch(

        source.student_search,

        "O‘quvchi qidiruvi"

    );

    // =====================================================
    // Filters
    // =====================================================

    const assignmentStatus =
        normalizeAssignmentStatus(

            source.assignment_status

        );

    const topic = normalizeOptionalResourceId(

        source.topic,

        "Mavzu ID"

    );

    const language = normalizeOptionalResourceId(

        source.language,

        "Dasturlash tili ID"

    );

    // =====================================================
    // Final parameters
    // =====================================================

    const normalized = {

        assignment_page: assignmentPage,

        assignment_page_size: assignmentPageSize,

        student_page: studentPage,

        student_page_size: studentPageSize,

        assignment_search: assignmentSearch,

        student_search: studentSearch,

        assignment_status: assignmentStatus,

    };

    if (topic !== null) {

        normalized.topic = topic;

    }

    if (language !== null) {

        normalized.language = language;

    }

    return normalized;

};


// =========================================================
// OVERVIEW RESPONSE VALIDATION
// =========================================================

const validateOverviewResponse = (
    data
) => {

    if (

        !isRecord(data) ||

        !isRecord(data.assignments) ||

        !isRecord(data.students) ||

        !isRecord(data.submissions) ||

        !isRecord(data.rewards) ||

        !isRecord(data.activity) ||

        !Array.isArray(data.activity.results) ||

        !Array.isArray(data.review_queue)

    ) {

        throw new TypeError(

            "Dashboard statistikasi formati noto‘g‘ri."

        );

    }

    return data;

};


// =========================================================
// PAGINATION RESPONSE VALIDATION
// =========================================================

const isValidPagination = (
    pagination
) => (

    isRecord(pagination) &&

    Number.isSafeInteger(pagination.count) &&

    pagination.count >= 0 &&

    Number.isSafeInteger(pagination.page) &&

    pagination.page >= 1 &&

    Number.isSafeInteger(pagination.page_size) &&

    pagination.page_size >= 1 &&

    Number.isSafeInteger(pagination.total_pages) &&

    pagination.total_pages >= 1 &&

    typeof pagination.has_next === "boolean" &&

    typeof pagination.has_previous === "boolean"

);


// =========================================================
// MATRIX RESPONSE VALIDATION
// =========================================================

const validateMatrixResponse = (
    data
) => {

    if (

        !isRecord(data) ||

        !Array.isArray(data.assignments) ||

        !Array.isArray(data.students) ||

        !isValidPagination(
            data.assignment_pagination
        ) ||

        !isValidPagination(
            data.student_pagination
        )

    ) {

        throw new TypeError(

            "O‘quvchilar natijalari formati noto‘g‘ri."

        );

    }

    // =====================================================
    // Validate student rows
    // =====================================================

    const hasInvalidStudentRow =

        data.students.some(

            (row) => (

                !isRecord(row) ||

                !isRecord(row.student) ||

                !Array.isArray(row.cells) ||

                !isRecord(row.statistics)

            )

        );

    if (hasInvalidStudentRow) {

        throw new TypeError(

            "Matritsa qatorlari formati noto‘g‘ri."

        );

    }

    return data;

};


// =========================================================
// HTTP GET
// =========================================================

const get = async (
    path,
    params,
    {
        signal,
    } = {}
) => {

    const response = await api.get(

        path,

        {
            params,

            signal,
        }

    );

    return response.data;

};


// =========================================================
// MENTOR DASHBOARD SERVICE
// =========================================================

const MentorDashboardService = {

    // =====================================================
    // GET DASHBOARD OVERVIEW
    // =====================================================

    async getOverview(
        params = {},
        options = {}
    ) {

        const normalizedParams =
            normalizeDashboardOverviewParams(

                params

            );

        const data = await get(

            OVERVIEW_PATH,

            normalizedParams,

            options

        );

        return validateOverviewResponse(

            data

        );

    },


    // =====================================================
    // GET STUDENT PROGRESS MATRIX
    // =====================================================

    async getMatrix(
        params = {},
        options = {}
    ) {

        const normalizedParams =
            normalizeDashboardMatrixParams(

                params

            );

        const data = await get(

            MATRIX_PATH,

            normalizedParams,

            options

        );

        return validateMatrixResponse(

            data

        );

    },

};


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default MentorDashboardService;
// src/services/user.js

import axios from "./api";


// =========================================================
// FSOCIETY — USER SERVICE
// =========================================================
//
// Features:
//
// - Users listing
// - Server-side pagination
// - Search
// - Rating leaderboard
// - FCoin leaderboard
// - Assignment leaderboard
// - Newest users
// - Legacy ordering compatibility
// - Monthly birthday users
// - Current month API
// - Upcoming-only filtering
// - Include current user by default
// - Optional current user exclusion
// - Current user birthday priority
// - Birthday status fields support
// - Safe query parameters
// - Request cancellation support
// - Backend error handling
// - Cookie authentication support
//
// Existing method names and return shapes
// are preserved.
//
// =========================================================


// =========================================================
// CONSTANTS
// =========================================================

const DEFAULT_PAGE = 1;

const DEFAULT_PAGE_SIZE = 10;

const MAX_USERS_PAGE_SIZE = 30;

const DEFAULT_BIRTHDAY_LIMIT = 5;

const MAX_BIRTHDAY_LIMIT = 30;


// =========================================================
// USER ORDERING
// =========================================================
//
// Canonical ordering values supported by
// the FSociety users backend.
//
// =========================================================

export const USER_ORDERING = Object.freeze({

    RATING_DESC: "rating_desc",

    RATING_ASC: "rating_asc",

    COIN_DESC: "coin_desc",

    COIN_ASC: "coin_asc",

    ASSIGNMENTS_DESC: "assignments_desc",

    ASSIGNMENTS_ASC: "assignments_asc",

    NEWEST: "newest",

});


// =========================================================
// LEGACY ORDERING ALIASES
// =========================================================
//
// Existing frontend filters continue working:
//
// Reyting -> rating_desc
// Faol    -> coin_desc
// Yangi   -> newest
//
// =========================================================

const USER_ORDERING_ALIASES = Object.freeze({

    // =====================================================
    // RATING
    // =====================================================

    reyting: USER_ORDERING.RATING_DESC,

    rating: USER_ORDERING.RATING_DESC,

    rating_desc: USER_ORDERING.RATING_DESC,

    rating_asc: USER_ORDERING.RATING_ASC,

    // =====================================================
    // FCOIN
    // =====================================================

    faol: USER_ORDERING.COIN_DESC,

    coin: USER_ORDERING.COIN_DESC,

    coins: USER_ORDERING.COIN_DESC,

    fcoin: USER_ORDERING.COIN_DESC,

    coin_desc: USER_ORDERING.COIN_DESC,

    coin_asc: USER_ORDERING.COIN_ASC,

    // =====================================================
    // ASSIGNMENTS
    // =====================================================

    topshiriqlar: USER_ORDERING.ASSIGNMENTS_DESC,

    assignments: USER_ORDERING.ASSIGNMENTS_DESC,

    assignments_desc: USER_ORDERING.ASSIGNMENTS_DESC,

    assignments_asc: USER_ORDERING.ASSIGNMENTS_ASC,

    // =====================================================
    // NEWEST USERS
    // =====================================================

    yangi: USER_ORDERING.NEWEST,

    new: USER_ORDERING.NEWEST,

    newest: USER_ORDERING.NEWEST,

});


// =========================================================
// NORMALIZE USER ORDERING
// =========================================================

export const normalizeUserOrdering = (

    ordering

) => {

    // =====================================================
    // INVALID ORDERING
    // =====================================================

    if (typeof ordering !== "string") {

        return USER_ORDERING.RATING_DESC;

    }

    // =====================================================
    // NORMALIZE STRING
    // =====================================================

    const value = ordering

        .trim()

        .toLowerCase();

    // =====================================================
    // LEGACY / CANONICAL ORDERING
    // =====================================================

    if (

        Object.prototype.hasOwnProperty.call(

            USER_ORDERING_ALIASES,

            value

        )

    ) {

        return USER_ORDERING_ALIASES[value];

    }

    // =====================================================
    // DEFAULT ORDERING
    // =====================================================

    return USER_ORDERING.RATING_DESC;

};


// =========================================================
// INTEGER HELPER
// =========================================================

const positiveInteger = (

    value,

    fallback,

    maximum = null

) => {

    const number = Number(

        value

    );

    if (

        !Number.isSafeInteger(number) ||

        number < 1

    ) {

        return fallback;

    }

    if (

        maximum !== null &&

        number > maximum

    ) {

        return maximum;

    }

    return number;

};


// =========================================================
// ERROR MESSAGE HELPER
// =========================================================

const getErrorMessage = (

    error,

    fallback = "Kutilmagan xatolik yuz berdi."

) => {

    const data = error?.response?.data;

    // =====================================================
    // STRING RESPONSE
    // =====================================================

    if (

        typeof data === "string" &&

        data.trim()

    ) {

        return data.trim();

    }

    // =====================================================
    // OBJECT RESPONSE
    // =====================================================

    if (

        data &&

        typeof data === "object"

    ) {

        // =================================================
        // DRF DETAIL
        // =================================================

        if (

            typeof data.detail === "string" &&

            data.detail.trim()

        ) {

            return data.detail.trim();

        }

        // =================================================
        // BACKEND MESSAGE
        // =================================================

        if (

            typeof data.msg === "string" &&

            data.msg.trim()

        ) {

            return data.msg.trim();

        }

        if (

            typeof data.message === "string" &&

            data.message.trim()

        ) {

            return data.message.trim();

        }

        // =================================================
        // DRF FIELD VALIDATION
        // =================================================

        for (

            const value of Object.values(data)

        ) {

            if (

                typeof value === "string" &&

                value.trim()

            ) {

                return value.trim();

            }

            if (

                Array.isArray(value) &&

                typeof value[0] === "string" &&

                value[0].trim()

            ) {

                return value[0].trim();

            }

        }

    }

    // =====================================================
    // ORIGINAL ERROR MESSAGE
    // =====================================================

    if (

        typeof error?.message === "string" &&

        error.message.trim()

    ) {

        return error.message.trim();

    }

    return fallback;

};


// =========================================================
// REQUEST CANCELLATION HELPER
// =========================================================

const isCanceledRequest = (

    error

) => {

    return (

        error?.code === "ERR_CANCELED" ||

        error?.name === "CanceledError" ||

        error?.name === "AbortError"

    );

};


// =========================================================
// MONTHLY BIRTHDAY RESPONSE VALIDATION
// =========================================================

const normalizeBirthdayResponse = (

    data

) => {

    // =====================================================
    // BACKWARD-COMPATIBLE ARRAY
    // =====================================================

    if (Array.isArray(data)) {

        return {

            today: null,

            month: null,

            count: data.length,

            limit: data.length,

            results: data,

        };

    }

    // =====================================================
    // CURRENT BACKEND RESPONSE
    // =====================================================

    if (

        !data ||

        typeof data !== "object" ||

        !Array.isArray(data.results)

    ) {

        throw new Error(

            "Tug‘ilgan kunlar serveridan noto‘g‘ri ma’lumot keldi."

        );

    }

    // =====================================================
    // NORMALIZE METADATA
    // =====================================================

    const count = Number(

        data.count

    );

    const limit = Number(

        data.limit

    );

    const month = Number(

        data.month

    );

    // =====================================================
    // NORMALIZED RESPONSE
    // =====================================================

    return {

        // =================================================
        // RESPONSE METADATA
        // =================================================

        today:

            typeof data.today === "string"

                ? data.today

                : null,

        month:

            Number.isInteger(month) &&

            month >= 1 &&

            month <= 12

                ? month

                : null,

        count:

            data.count !== null &&

            data.count !== undefined &&

            Number.isSafeInteger(count) &&

            count >= 0

                ? count

                : data.results.length,

        limit:

            data.limit !== null &&

            data.limit !== undefined &&

            Number.isSafeInteger(limit) &&

            limit >= 0

                ? limit

                : data.results.length,

        // =================================================
        // USER DATA
        // =================================================
        //
        // No client-side field removal or mutation.
        //
        // Existing fields:
        //
        // - id
        // - username
        // - first_name
        // - last_name
        // - full_name
        // - image_url
        // - skill_level
        // - coins
        // - total_rating
        // - birthday
        // - birthday_day
        // - days_left
        // - birthday_label
        // - turning_age (if provided by backend)
        //
        // Birthday status fields:
        //
        // - is_me
        // - is_birthday_today
        // - is_upcoming
        // - is_past
        //
        // Backend ordering remains unchanged.
        //
        // =================================================

        results: data.results,

    };

};


// =========================================================
// USER SERVICE
// =========================================================

const UserService = {

    // =====================================================
    // GET USERS
    // =====================================================
    //
    // GET /api/users/
    //
    // Supported ordering:
    //
    // - rating_desc
    // - rating_asc
    // - coin_desc
    // - coin_asc
    // - assignments_desc
    // - assignments_asc
    // - newest
    //
    // Existing positional arguments remain supported.
    //
    // An optional fifth argument enables
    // request cancellation.
    //
    // =====================================================

    async getUsers(

        page = DEFAULT_PAGE,

        pageSize = DEFAULT_PAGE_SIZE,

        search = "",

        ordering = USER_ORDERING.RATING_DESC,

        options = {}

    ) {

        try {

            // =============================================
            // QUERY PARAMETERS
            // =============================================

            const params = new URLSearchParams();

            // =============================================
            // PAGINATION
            // =============================================

            const safePage = positiveInteger(

                page,

                DEFAULT_PAGE

            );

            const safePageSize = positiveInteger(

                pageSize,

                DEFAULT_PAGE_SIZE,

                MAX_USERS_PAGE_SIZE

            );

            params.set(

                "page",

                String(safePage)

            );

            params.set(

                "page_size",

                String(safePageSize)

            );

            // =============================================
            // ORDERING
            // =============================================

            const safeOrdering = normalizeUserOrdering(

                ordering

            );

            params.set(

                "ordering",

                safeOrdering

            );

            // =============================================
            // SEARCH
            // =============================================

            const safeSearch =

                typeof search === "string"

                    ? search.trim()

                    : "";

            if (safeSearch) {

                params.set(

                    "search",

                    safeSearch

                );

            }

            // =============================================
            // HTTP CONFIGURATION
            // =============================================

            const config = {

                withCredentials: true,

            };

            // =============================================
            // OPTIONAL REQUEST CANCELLATION
            // =============================================

            if (options?.signal) {

                config.signal = options.signal;

            }

            // =============================================
            // HTTP REQUEST
            // =============================================

            const { data } = await axios.get(

                `/users/?${params.toString()}`,

                config

            );

            // =============================================
            // RESPONSE
            // =============================================
            //
            // Preserve the complete backend response.
            //
            // Including:
            //
            // - count
            // - next
            // - previous
            // - results
            // - completed_assignments_count
            // - assignment_statistics
            //
            // Sorting is performed on the backend
            // before pagination.
            //
            // =============================================

            return data;

        } catch (error) {

            // =============================================
            // REQUEST CANCELLATION
            // =============================================

            if (isCanceledRequest(error)) {

                throw error;

            }

            // =============================================
            // NORMALIZE ERROR
            // =============================================

            throw new Error(

                getErrorMessage(

                    error,

                    "Foydalanuvchilarni olishda xato yuz berdi."

                )

            );

        }

    },


    // =====================================================
    // GET MONTHLY BIRTHDAY USERS
    // =====================================================
    //
    // GET /api/users/birthdays/month/
    //
    // Default example:
    //
    // getMonthlyBirthdayUsers({
    //     limit: 5,
    //     upcomingOnly: false,
    //     excludeMe: false,
    // })
    //
    // Rules:
    //
    // - Current month only
    // - Active users only (backend)
    // - Include authenticated user by default
    // - Current user receives ordering priority
    // - Birthday ordering is performed by backend
    // - Optional upcoming-only filter
    // - Optional current user exclusion
    // - Maximum limit is 30
    // - Response count preserved
    // - Birthday status fields preserved
    // - AbortController support
    // - Cookie authentication support
    //
    // =====================================================

    async getMonthlyBirthdayUsers({

        limit = DEFAULT_BIRTHDAY_LIMIT,

        upcomingOnly = false,

        excludeMe = false,

        signal,

    } = {}) {

        try {

            // =============================================
            // QUERY PARAMETERS
            // =============================================

            const params = new URLSearchParams();

            // =============================================
            // NORMALIZE LIMIT
            // =============================================

            const safeLimit = positiveInteger(

                limit,

                DEFAULT_BIRTHDAY_LIMIT,

                MAX_BIRTHDAY_LIMIT

            );

            params.set(

                "limit",

                String(safeLimit)

            );

            // =============================================
            // UPCOMING ONLY
            // =============================================
            //
            // upcoming_only = 0
            //
            // Show all birthdays in the current month.
            //
            // - Today
            // - Upcoming
            // - Already passed
            //
            // upcoming_only = 1
            //
            // Show today and upcoming birthdays only.
            //
            // =============================================

            params.set(

                "upcoming_only",

                upcomingOnly === true

                    ? "1"

                    : "0"

            );

            // =============================================
            // INCLUDE / EXCLUDE CURRENT USER
            // =============================================
            //
            // exclude_me = 0 (default)
            //
            // Include the authenticated user's birthday
            // when eligible.
            //
            // The backend prioritizes the current user
            // before applying the result limit.
            //
            // exclude_me = 1
            //
            // Explicitly exclude the authenticated user.
            //
            // =============================================

            params.set(

                "exclude_me",

                excludeMe === true

                    ? "1"

                    : "0"

            );

            // =============================================
            // HTTP CONFIGURATION
            // =============================================

            const config = {

                withCredentials: true,

            };

            // =============================================
            // ABORT CONTROLLER
            // =============================================

            if (signal) {

                config.signal = signal;

            }

            // =============================================
            // HTTP REQUEST
            // =============================================

            const { data } = await axios.get(

                `/users/birthdays/month/?${params.toString()}`,

                config

            );

            // =============================================
            // VALIDATE RESPONSE
            // =============================================
            //
            // Preserve all user fields.
            //
            // Do not filter the authenticated user.
            //
            // Do not change backend ordering.
            //
            // =============================================

            return normalizeBirthdayResponse(

                data

            );

        } catch (error) {

            // =============================================
            // REQUEST CANCELLATION
            // =============================================

            if (isCanceledRequest(error)) {

                throw error;

            }

            // =============================================
            // NORMALIZE ERROR
            // =============================================

            throw new Error(

                getErrorMessage(

                    error,

                    "Tug‘ilgan kunlarni olishda xato yuz berdi."

                )

            );

        }

    },

};


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default UserService;
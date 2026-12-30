// src/components/users/usersHelpers.js

import {

    USER_ORDERING,

} from "../../services/user";


// =========================================================
// FSOCIETY — USERS DIRECTORY CONFIGURATION
// =========================================================
//
// Desktop: 4 columns × 2 rows
//
// Page size: 8 users
//
// Backend pagination must use the same page size.
//
// =========================================================

export const USERS_PER_PAGE = 8;


// =========================================================
// DEFAULT USER FILTER
// =========================================================

export const DEFAULT_USER_FILTER = "Reyting";


// =========================================================
// USER FILTER OPTIONS
// =========================================================
//
// value:
//     Existing frontend filter identifier.
//
// label:
//     Visible toolbar label.
//
// ordering:
//     Canonical backend ordering value.
//
// =========================================================

export const USER_FILTER_OPTIONS = Object.freeze([

    // =====================================================
    // RATING LEADERBOARD
    // =====================================================

    Object.freeze({

        value: "Reyting",

        label: "Reyting",

        ordering: USER_ORDERING.RATING_DESC,

    }),

    // =====================================================
    // FCOIN LEADERBOARD
    // =====================================================
    //
    // Keep Faol as the internal legacy identifier.
    //
    // Display FCoin in the updated toolbar.
    //
    // =====================================================

    Object.freeze({

        value: "Faol",

        label: "FCoin",

        ordering: USER_ORDERING.COIN_DESC,

    }),

    // =====================================================
    // ASSIGNMENT LEADERBOARD
    // =====================================================

    Object.freeze({

        value: "Topshiriqlar",

        label: "Topshiriqlar",

        ordering: USER_ORDERING.ASSIGNMENTS_DESC,

    }),

    // =====================================================
    // NEWEST USERS
    // =====================================================

    Object.freeze({

        value: "Yangi",

        label: "Yangi",

        ordering: USER_ORDERING.NEWEST,

    }),

]);


// =========================================================
// AVAILABLE USER FILTERS
// =========================================================
//
// Preserve the existing USER_FILTERS export.
//
// Components using USER_FILTERS continue
// receiving an array of filter identifiers.
//
// =========================================================

export const USER_FILTERS = Object.freeze(

    USER_FILTER_OPTIONS.map(

        (option) => option.value

    )

);


// =========================================================
// NORMALIZE USER FILTER
// =========================================================
//
// Supports:
//
// - Existing filter identifiers
// - Visible toolbar labels
// - Canonical backend ordering values
//
// Examples:
//
// Reyting          -> Reyting
// rating_desc      -> Reyting
// Faol             -> Faol
// FCoin            -> Faol
// coin_desc        -> Faol
// Topshiriqlar     -> Topshiriqlar
// assignments_desc -> Topshiriqlar
// newest           -> Yangi
//
// Unknown values return null.
//
// =========================================================

export const normalizeUserFilter = (

    value

) => {

    if (typeof value !== "string") {

        return null;

    }

    // =====================================================
    // NORMALIZE INPUT
    // =====================================================

    const normalizedValue = value

        .trim()

        .toLowerCase();

    if (!normalizedValue) {

        return null;

    }

    // =====================================================
    // FIND MATCHING FILTER
    // =====================================================

    const matchedOption = USER_FILTER_OPTIONS.find(

        (option) => (

            option.value.toLowerCase() === normalizedValue ||

            option.label.toLowerCase() === normalizedValue ||

            option.ordering.toLowerCase() === normalizedValue

        )

    );

    return matchedOption?.value ?? null;

};


// =========================================================
// GET USER FILTER OPTION
// =========================================================

export const getUserFilterOption = (

    value

) => {

    const normalizedFilter = normalizeUserFilter(

        value

    );

    if (normalizedFilter === null) {

        return null;

    }

    return USER_FILTER_OPTIONS.find(

        (option) => (

            option.value === normalizedFilter

        )

    ) ?? null;

};


// =========================================================
// GET USER FILTER ORDERING
// =========================================================

export const getUserFilterOrdering = (

    value

) => {

    return (

        getUserFilterOption(value)?.ordering ??

        USER_ORDERING.RATING_DESC

    );

};


// =========================================================
// GET USER FILTER LABEL
// =========================================================

export const getUserFilterLabel = (

    value

) => {

    return (

        getUserFilterOption(value)?.label ??

        DEFAULT_USER_FILTER

    );

};


// =========================================================
// NORMALIZE NON-NEGATIVE INTEGER
// =========================================================

const normalizeNonNegativeInteger = (

    value,

    fallback = 0

) => {

    if (

        value === null ||

        value === undefined ||

        (

            typeof value !== "number" &&

            typeof value !== "string"

        ) ||

        (

            typeof value === "string" &&

            !value.trim()

        )

    ) {

        return fallback;

    }

    const number = Number(value);

    if (

        !Number.isFinite(number) ||

        number < 0

    ) {

        return fallback;

    }

    const integer = Math.floor(

        number

    );

    return Number.isSafeInteger(integer)

        ? integer

        : fallback;

};


// =========================================================
// NORMALIZE POSITIVE INTEGER
// =========================================================

const normalizePositiveInteger = (

    value,

    fallback = 1

) => {

    const number = normalizeNonNegativeInteger(

        value,

        fallback

    );

    return number > 0

        ? number

        : fallback;

};


// =========================================================
// NORMALIZE USERS API RESPONSE
// =========================================================
//
// Supported formats:
//
// 1. Standard DRF pagination
// 2. Axios response wrapper
// 3. Legacy array response
// 4. Nested users response
//
// Preserve existing user objects without mutation.
//
// Assignment statistics and all other backend
// fields remain available to UserCard.
//
// =========================================================

export const normalizeUsersResponse = (

    response

) => {

    const root =

        response?.data ??

        response;


    // =====================================================
    // LEGACY ARRAY RESPONSE
    // =====================================================

    if (Array.isArray(root)) {

        const count = normalizeNonNegativeInteger(

            response?.count ??

            response?.total_count ??

            response?.total ??

            root.length,

            root.length

        );

        return {

            users: root,

            count,

            next: response?.next ?? null,

            previous: response?.previous ?? null,

        };

    }


    // =====================================================
    // USERS DATA
    // =====================================================

    const possibleUsers =

        root?.results ??

        root?.users ??

        root?.data?.results ??

        root?.data?.users ??

        root?.data ??

        [];


    const users = Array.isArray(possibleUsers)

        ? possibleUsers

        : [];


    // =====================================================
    // TOTAL COUNT
    // =====================================================

    const rawCount =

        root?.count ??

        root?.total_count ??

        root?.total ??

        root?.data?.count ??

        root?.data?.total_count ??

        root?.data?.total ??

        response?.count ??

        response?.total_count ??

        response?.total ??

        users.length;


    const count = normalizeNonNegativeInteger(

        rawCount,

        users.length

    );


    // =====================================================
    // PAGINATION METADATA
    // =====================================================

    const next =

        root?.next ??

        root?.data?.next ??

        response?.next ??

        null;


    const previous =

        root?.previous ??

        root?.data?.previous ??

        response?.previous ??

        null;


    // =====================================================
    // NORMALIZED RESPONSE
    // =====================================================

    return {

        users,

        count,

        next,

        previous,

    };

};


// =========================================================
// SAFE ERROR MESSAGE
// =========================================================

const normalizeErrorMessage = (

    value

) => {

    if (typeof value !== "string") {

        return "";

    }

    const message = value.trim();

    if (

        !message ||

        /<html|<!doctype/i.test(message)

    ) {

        return "";

    }

    return message;

};


// =========================================================
// REQUEST CANCELLATION
// =========================================================

export const isUsersRequestCanceled = (

    error

) => {

    return (

        error?.code === "ERR_CANCELED" ||

        error?.name === "CanceledError" ||

        error?.name === "AbortError"

    );

};


// =========================================================
// GET USERS ERROR MESSAGE
// =========================================================

export const getUsersErrorMessage = (

    error,

    fallback =

        "Foydalanuvchilarni yuklab bo‘lmadi."

) => {

    const data =

        error?.serverData ??

        error?.response?.data;


    const candidates = [

        typeof error === "string"

            ? error

            : "",

        typeof data === "string"

            ? data

            : "",

        data?.detail,

        data?.message,

        data?.msg,

        data?.error,

        data?.non_field_errors,

        error?.message,

    ];


    for (const candidate of candidates) {

        // ================================================
        // STRING ERROR
        // ================================================

        const message = normalizeErrorMessage(

            candidate

        );

        if (message) {

            return message;

        }


        // ================================================
        // ARRAY ERROR
        // ================================================

        if (Array.isArray(candidate)) {

            const messages = candidate

                .map(normalizeErrorMessage)

                .filter(Boolean);

            if (messages.length) {

                return messages.join(", ");

            }

        }

    }

    return fallback;

};


// =========================================================
// GET TOTAL USER PAGES
// =========================================================
//
// Examples:
//
// 0 users  -> 1 page
// 8 users  -> 1 page
// 9 users  -> 2 pages
// 16 users -> 2 pages
// 17 users -> 3 pages
//
// =========================================================

export const getTotalUserPages = (

    count

) => {

    const total = normalizeNonNegativeInteger(

        count,

        0

    );

    return Math.max(

        1,

        Math.ceil(

            total / USERS_PER_PAGE

        )

    );

};


// =========================================================
// GET USER PAGE NUMBERS
// =========================================================
//
// Pagination examples:
//
// [1, 2, 3, 4]
//
// [1, 2, 3, 4, 5, "…", 20]
//
// [1, "…", 9, 10, 11, "…", 20]
//
// =========================================================

export const getUserPageNumbers = (

    currentPage,

    totalPages

) => {

    // =====================================================
    // NORMALIZE PAGINATION VALUES
    // =====================================================

    const safeTotalPages =

        normalizePositiveInteger(

            totalPages,

            1

        );


    const safeCurrentPage = Math.min(

        normalizePositiveInteger(

            currentPage,

            1

        ),

        safeTotalPages

    );


    // =====================================================
    // SINGLE PAGE
    // =====================================================

    if (safeTotalPages <= 1) {

        return [];

    }


    // =====================================================
    // SMALL PAGE RANGE
    // =====================================================

    if (safeTotalPages <= 7) {

        return Array.from(

            {

                length: safeTotalPages,

            },

            (_, index) => index + 1

        );

    }


    // =====================================================
    // FIRST PAGES
    // =====================================================

    if (safeCurrentPage <= 4) {

        return [

            1,

            2,

            3,

            4,

            5,

            "…",

            safeTotalPages,

        ];

    }


    // =====================================================
    // LAST PAGES
    // =====================================================

    if (

        safeCurrentPage >=

        safeTotalPages - 3

    ) {

        return [

            1,

            "…",

            safeTotalPages - 4,

            safeTotalPages - 3,

            safeTotalPages - 2,

            safeTotalPages - 1,

            safeTotalPages,

        ];

    }


    // =====================================================
    // MIDDLE PAGES
    // =====================================================

    return [

        1,

        "…",

        safeCurrentPage - 1,

        safeCurrentPage,

        safeCurrentPage + 1,

        "…",

        safeTotalPages,

    ];

};


// =========================================================
// MAKE USERS QUERY KEY
// =========================================================
//
// Preserve the existing query key format.
//
// Used by useUsersDirectory for request management
// and stale response protection.
//
// =========================================================

export const makeUsersQueryKey = (

    page,

    search,

    filter

) =>

    JSON.stringify([

        page,

        String(search ?? "").trim(),

        filter,

    ]);
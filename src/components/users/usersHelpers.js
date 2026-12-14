
// src/components/users/usersHelpers.js


// =========================================================
// FSOCIETY — USERS DIRECTORY CONFIGURATION
// =========================================================
//
// Desktop: 4 columns × 2 rows
// Page size: 8 users
//
// Backend pagination must use the same page size.
//
// =========================================================

export const USERS_PER_PAGE = 8;

export const USER_FILTERS = Object.freeze([
    "Reyting",
    "Yangi",
    "Faol",
]);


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

    return (
        Number.isFinite(number) &&
        number >= 0
    )
        ? Math.floor(number)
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
// =========================================================

export const normalizeUsersResponse = (response) => {

    const root =
        response?.data ??
        response;


    // =====================================================
    // LEGACY ARRAY RESPONSE
    // =====================================================

    if (Array.isArray(root)) {

        return {
            users: root,
            count: root.length,
            next: null,
            previous: null,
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

        null;


    const previous =

        root?.previous ??

        root?.data?.previous ??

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

const normalizeErrorMessage = (value) => {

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

export const getTotalUserPages = (count) => {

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
// [1, 2, 3, 4, 5, "...", 20]
//
// [1, "...", 9, 10, 11, "...", 20]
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
// Used by useUsersDirectory for request management.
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

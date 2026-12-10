// src/utils/fcoin/fcoinUtils.js

// =========================================================
// FCOIN CONFIGURATION
// =========================================================

export const FCOIN_DEFAULT_PAGE = 1;
export const FCOIN_DEFAULT_PAGE_SIZE = 10;
export const FCOIN_DEFAULT_FILTER = "all";

export const FCOIN_PAGE_SIZES = Object.freeze([
    10,
    15,
    25,
    50,
]);

export const FCOIN_FILTERS = Object.freeze([
    "all",
    "earn",
    "spend",
]);

export const FCOIN_WALLET_STATUS = Object.freeze({
    IDLE: "idle",
    LOADING: "loading",
    SUCCESS: "success",
    ERROR: "error",
});

// =========================================================
// GENERAL VALIDATION
// =========================================================

export const isRecord = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

export const isPositiveInteger = (value) =>
    Number.isSafeInteger(value) && value > 0;

export const isNonNegativeInteger = (value) =>
    Number.isSafeInteger(value) && value >= 0;

export const isValidFCoinFilter = (value) =>
    FCOIN_FILTERS.includes(value);

export const isValidFCoinPageSize = (value) =>
    FCOIN_PAGE_SIZES.includes(value);

// =========================================================
// FILTER / PAGINATION NORMALIZATION
// =========================================================

export const normalizeFCoinFilter = (value) =>
    isValidFCoinFilter(value)
        ? value
        : FCOIN_DEFAULT_FILTER;

export const normalizeFCoinPageSize = (value) =>
    isValidFCoinPageSize(value)
        ? value
        : FCOIN_DEFAULT_PAGE_SIZE;

export const normalizeFCoinPage = (value) =>
    isPositiveInteger(value)
        ? value
        : FCOIN_DEFAULT_PAGE;

// =========================================================
// SAFE INTEGER NORMALIZATION
//
// BigInt() is intentionally not used.
// Large integer strings retain their original precision.
// =========================================================

export function normalizeFCoinAmount(value) {
    let raw;

    if (typeof value === "number") {
        if (!Number.isSafeInteger(value)) {
            return null;
        }

        raw = String(value);
    } else if (
        typeof value === "string" ||
        typeof value === "bigint"
    ) {
        raw = String(value).trim();
    } else {
        return null;
    }

    raw = raw.replace(/^−/, "-");

    if (!/^[+-]?\d+$/.test(raw)) {
        return null;
    }

    const digits = raw
        .replace(/^[+-]/, "")
        .replace(/^0+(?=\d)/, "");

    const negative =
        raw.startsWith("-") && digits !== "0";

    return {
        digits,
        negative,
        zero: digits === "0",
    };
}

// =========================================================
// FULL FCOIN NUMBER FORMATTER
// =========================================================

export function formatFCoinAmount(
    value,
    fallback = "—"
) {
    const amount = normalizeFCoinAmount(value);

    if (!amount) {
        return fallback;
    }

    const formatted = amount.digits.replace(
        /\B(?=(\d{3})+(?!\d))/g,
        "\u00a0"
    );

    return amount.negative
        ? `−${formatted}`
        : formatted;
}

// =========================================================
// SIGNED TRANSACTION FORMATTER
// =========================================================

export function formatSignedFCoinAmount(
    value,
    fallback = "—"
) {
    const amount = normalizeFCoinAmount(value);

    if (!amount) {
        return fallback;
    }

    const formatted = formatFCoinAmount(value);

    if (amount.zero || amount.negative) {
        return formatted;
    }

    return `+${formatted}`;
}

// =========================================================
// TRANSACTION DIRECTION
// =========================================================

export function getFCoinDirection(value) {
    const amount = normalizeFCoinAmount(value);

    if (!amount) {
        return null;
    }

    if (amount.zero) {
        return "neutral";
    }

    return amount.negative
        ? "spend"
        : "earn";
}

// =========================================================
// UZBEK DATE FORMATTER
// =========================================================

const MONTHS = Object.freeze([
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
]);

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

export function formatFCoinDate(value) {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return null;
    }

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return null;
    }

    const parts = {};

    for (const part of DATE_FORMATTER.formatToParts(date)) {
        parts[part.type] = part.value;
    }

    const month = MONTHS[Number(parts.month) - 1];

    if (!month) {
        return null;
    }

    return {
        label:
            `${Number(parts.day)}-${month}, ` +
            `${parts.year}-yil, ` +
            `${parts.hour}:${parts.minute}`,

        iso: date.toISOString(),
    };
}

// =========================================================
// AUTHENTICATED WALLET OWNER
//
// Never identify a wallet using only a display name.
// =========================================================

export function getFCoinOwnerKey(auth) {
    if (
        auth?.isLoggedIn !== true ||
        !isRecord(auth.user)
    ) {
        return null;
    }

    const id = auth.user.id;

    if (isPositiveInteger(id)) {
        return `user:${id}`;
    }

    if (
        typeof id === "string" &&
        /^[1-9]\d*$/.test(id)
    ) {
        return `user:${id}`;
    }

    return null;
}

// =========================================================
// USERNAME
// =========================================================

export function normalizeFCoinUsername(value) {
    return typeof value === "string"
        ? value.trim().replace(/^@+/, "")
        : "";
}

// =========================================================
// DEFAULT WALLET QUERY
// =========================================================

export function createFCoinQuery(ownerKey = null) {
    return {
        ownerKey,
        filter: FCOIN_DEFAULT_FILTER,
        page: FCOIN_DEFAULT_PAGE,
        pageSize: FCOIN_DEFAULT_PAGE_SIZE,
        revision: 0,
    };
}

// =========================================================
// QUERY COMPARISON
// =========================================================

export function isSameFCoinQuery(first, second) {
    return Boolean(
        first &&
        second &&
        first.ownerKey === second.ownerKey &&
        first.filter === second.filter &&
        first.page === second.page &&
        first.pageSize === second.pageSize &&
        first.revision === second.revision
    );
}

// =========================================================
// REQUEST KEY
//
// Separates users, filters, pages and refresh requests.
// =========================================================

export function createFCoinRequestKey({
    ownerKey,
    filter,
    page,
    pageSize,
    revision,
    authBalance,
}) {
    return JSON.stringify([
        ownerKey,
        filter,
        page,
        pageSize,
        revision,
        authBalance,
    ]);
}

// =========================================================
// TRANSACTION ID VALIDATION
// =========================================================

export function getFCoinTransactionId(item) {
    if (!isRecord(item)) {
        return null;
    }

    if (isPositiveInteger(item.id)) {
        return String(item.id);
    }

    if (
        typeof item.id === "string" &&
        /^[1-9]\d*$/.test(item.id)
    ) {
        return item.id;
    }

    return null;
}

// =========================================================
// TRANSACTION LIST VALIDATION
// =========================================================

export function isValidFCoinTransactionList(items) {
    if (!Array.isArray(items)) {
        return false;
    }

    const ids = new Set();

    for (const item of items) {
        const id = getFCoinTransactionId(item);

        if (!id || ids.has(id)) {
            return false;
        }

        ids.add(id);
    }

    return true;
}

// =========================================================
// API CONTRACT ERROR
// =========================================================

export function createFCoinContractError(
    message = "FCoin API javobi noto‘g‘ri."
) {
    const error = new Error(message);

    error.name = "FCoinContractError";
    error.code = "COIN_INVALID_RESPONSE";

    return error;
}

// =========================================================
// PAGINATED API RESPONSE VALIDATION
// =========================================================

export function validateFCoinWalletResponse(
    response,
    {
        filter = FCOIN_DEFAULT_FILTER,
        page = FCOIN_DEFAULT_PAGE,
        pageSize = FCOIN_DEFAULT_PAGE_SIZE,
    } = {}
) {
    if (
        !isRecord(response) ||
        !isValidFCoinTransactionList(response.results) ||
        !isNonNegativeInteger(response.count) ||
        !isPositiveInteger(response.page) ||
        !isPositiveInteger(response.page_size) ||
        !isNonNegativeInteger(response.total_pages)
    ) {
        throw createFCoinContractError();
    }

    if (
        response.page !== page ||
        response.page_size !== pageSize
    ) {
        throw createFCoinContractError(
            "Server so‘ralgan sahifa parametrlariga mos javob qaytarmadi."
        );
    }

    const {
        count,
        total_pages: totalPages,
        results,
    } = response;

    if (
        results.length > pageSize ||
        results.length > count
    ) {
        throw createFCoinContractError(
            "Tranzaksiyalar soni pagination qiymatlariga mos emas."
        );
    }

    const expectedPages = Math.ceil(
        count / pageSize
    );

    // Django can return one empty page when count is zero.
    // Some legacy responses return zero total pages.

    if (count === 0) {
        if (
            results.length !== 0 ||
            page !== 1 ||
            ![0, 1].includes(totalPages)
        ) {
            throw createFCoinContractError(
                "Bo‘sh tranzaksiyalar javobi noto‘g‘ri."
            );
        }
    } else {
        if (
            totalPages !== expectedPages ||
            page > totalPages
        ) {
            throw createFCoinContractError(
                "Server pagination ma’lumotlari noto‘g‘ri."
            );
        }

        const offset = (page - 1) * pageSize;

        const maximumResults = Math.min(
            pageSize,
            count - offset
        );

        if (results.length > maximumResults) {
            throw createFCoinContractError(
                "Sahifadagi tranzaksiyalar soni noto‘g‘ri."
            );
        }
    }

    // Legacy backend may omit the filter confirmation
    // only when loading all transactions.

    if (filter === FCOIN_DEFAULT_FILTER) {
        if (
            response.direction !== null &&
            response.direction !== undefined &&
            response.direction !== filter
        ) {
            throw createFCoinContractError(
                "Server noto‘g‘ri tranzaksiya filtrini qaytardi."
            );
        }
    } else {
        if (response.direction !== filter) {
            throw createFCoinContractError(
                "Server tanlangan filtrni tasdiqlamadi."
            );
        }

        const validDirection = results.every(
            (item) =>
                getFCoinDirection(item.amount) === filter
        );

        if (!validDirection) {
            throw createFCoinContractError(
                "Tranzaksiyalar tanlangan filtrga mos emas."
            );
        }
    }

    return response;
}

// =========================================================
// FILTER CAPABILITY
// =========================================================

export const supportsFCoinDirectionFiltering = (
    response
) => isValidFCoinFilter(response?.direction);

// =========================================================
// HTTP ERROR STATUS
// =========================================================

export function getFCoinHttpStatus(error) {
    const raw =
        error?.response?.status ??
        error?.status ??
        error?.statusCode;

    if (
        typeof raw !== "number" &&
        typeof raw !== "string"
    ) {
        return null;
    }

    const status = Number(raw);

    return (
        Number.isInteger(status) &&
        status >= 400 &&
        status <= 599
    )
        ? status
        : null;
}

// =========================================================
// SAFE ERROR OBJECT
//
// Avoid retaining raw Axios requests, response headers,
// authentication data or other technical internals.
// =========================================================

export function normalizeFCoinError(error) {
    return {
        status: getFCoinHttpStatus(error),

        code:
            typeof error?.code === "string"
                ? error.code
                : null,

        isNetworkError:
            error?.code === "ERR_NETWORK" ||
            error?.code === "ECONNABORTED" ||
            error?.code === "ETIMEDOUT",
    };
}

// =========================================================
// AUTHENTICATION ERROR
// =========================================================

export function createFCoinAuthError() {
    return {
        status: 401,
        code: "COIN_AUTH_REQUIRED",
        isNetworkError: false,
    };
}
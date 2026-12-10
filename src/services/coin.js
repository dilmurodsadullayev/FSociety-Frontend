// src/services/coin.js

import axios from "./api";

// =========================================================
// CONSTANTS
// =========================================================

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 15;
const MAX_PAGE_SIZE = 100;

// =========================================================
// HISTORY DIRECTION
// =========================================================

export const COIN_HISTORY_DIRECTION = Object.freeze({
    ALL: "all",
    EARN: "earn",
    SPEND: "spend",
});

const VALID_DIRECTIONS = Object.freeze(
    Object.values(COIN_HISTORY_DIRECTION)
);

// =========================================================
// SAFE NUMBER
// =========================================================

const safeNumber = (value, fallback = 0) => {
    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return fallback;
    }

    if (
        typeof value === "string" &&
        !value.trim()
    ) {
        return fallback;
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? number
        : fallback;
};

// =========================================================
// SAFE POSITIVE INTEGER
// =========================================================

const safePositiveInteger = (value, fallback = 1) => {
    const number = Math.trunc(
        safeNumber(value, fallback)
    );

    return Number.isSafeInteger(number) && number >= 1
        ? number
        : fallback;
};

// =========================================================
// SAFE NON-NEGATIVE INTEGER
// =========================================================

const safeNonNegativeInteger = (value, fallback = 0) => {
    const number = safeNumber(value, fallback);

    return Number.isSafeInteger(number) && number >= 0
        ? number
        : fallback;
};

// =========================================================
// PAGE SIZE
// =========================================================

const normalizePageSize = (value) => {
    const pageSize = safePositiveInteger(
        value,
        DEFAULT_PAGE_SIZE
    );

    return Math.min(
        pageSize,
        MAX_PAGE_SIZE
    );
};

// =========================================================
// SAFE ARRAY
// =========================================================

const normalizeArray = (value) =>
    Array.isArray(value) ? value : [];

// =========================================================
// SAFE STRING
// =========================================================

const safeString = (value, fallback = "") => {
    if (value === null || value === undefined) {
        return fallback;
    }

    return String(value);
};

// =========================================================
// SAFE OBJECT
// =========================================================

const safeObject = (value) => {
    if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
    ) {
        return value;
    }

    return {};
};

// =========================================================
// SAFE INTEGER AMOUNT
//
// Preserve large integer strings without BigInt().
// Invalid values are not converted to zero.
// =========================================================

const normalizeIntegerAmount = (value) => {
    if (typeof value === "number") {
        return Number.isSafeInteger(value)
            ? value
            : null;
    }

    if (typeof value !== "string") {
        return null;
    }

    const raw = value.trim();

    if (!/^[+-]?\d+$/.test(raw)) {
        return null;
    }

    const negative = raw.startsWith("-");

    const digits = raw
        .replace(/^[+-]/, "")
        .replace(/^0+(?=\d)/, "");

    const normalized =
        negative && digits !== "0"
            ? `-${digits}`
            : digits;

    const number = Number(normalized);

    return Number.isSafeInteger(number)
        ? number
        : normalized;
};

// =========================================================
// ABSOLUTE AMOUNT
// =========================================================

const getAbsoluteAmount = (value) => {
    const normalized = normalizeIntegerAmount(value);

    if (normalized === null) {
        return null;
    }

    if (typeof normalized === "number") {
        return Math.abs(normalized);
    }

    return normalized.replace(/^-/, "");
};

// =========================================================
// AMOUNT SIGN
//
// -1   -> negative
//  0   -> zero
//  1   -> positive
// null -> invalid amount
// =========================================================

const getAmountSign = (value) => {
    const normalized = normalizeIntegerAmount(value);

    if (normalized === null) {
        return null;
    }

    if (normalized === 0 || normalized === "0") {
        return 0;
    }

    return String(normalized).startsWith("-")
        ? -1
        : 1;
};

// =========================================================
// WALLET BALANCE
// =========================================================

export const normalizeCoinBalance = (value) =>
    normalizeIntegerAmount(value);

// =========================================================
// HISTORY FILTER VALIDATION
// =========================================================

export const isValidCoinHistoryDirection = (value) =>
    VALID_DIRECTIONS.includes(value);

export const normalizeCoinHistoryDirection = (value) => {
    const normalized =
        typeof value === "string"
            ? value.trim().toLowerCase()
            : "";

    return isValidCoinHistoryDirection(normalized)
        ? normalized
        : COIN_HISTORY_DIRECTION.ALL;
};

// =========================================================
// SERVER DIRECTION
//
// null means that the old backend did not confirm
// its server-side direction filter.
// =========================================================

const normalizeServerDirection = (value) => {
    if (typeof value !== "string") {
        return null;
    }

    const normalized = value.trim().toLowerCase();

    return isValidCoinHistoryDirection(normalized)
        ? normalized
        : null;
};

// =========================================================
// LEGACY TRANSACTION DIRECTION
//
// Keep earned/spent compatibility with old components.
// =========================================================

const normalizeDirection = (value, amount) => {
    const direction = safeString(value)
        .trim()
        .toLowerCase();

    const sign = getAmountSign(amount);

    // Actual signed amount has priority.

    if (sign === -1) {
        return "spent";
    }

    if (sign === 1) {
        return "earned";
    }

    // Preserve backend and legacy direction values.

    if (
        direction === "earned" ||
        direction === "earn" ||
        direction === "income" ||
        direction === "credit"
    ) {
        return "earned";
    }

    if (
        direction === "spent" ||
        direction === "spend" ||
        direction === "expense" ||
        direction === "debit"
    ) {
        return "spent";
    }

    if (direction === "neutral" || sign === 0) {
        return "neutral";
    }

    return "neutral";
};

// =========================================================
// DISPLAY AMOUNT
// =========================================================

const normalizeDisplayAmount = (
    value,
    amount,
    direction
) => {
    const provided = safeString(value).trim();

    if (provided) {
        return provided;
    }

    const absoluteAmount = getAbsoluteAmount(amount);

    if (absoluteAmount === null) {
        return "—";
    }

    if (
        absoluteAmount === 0 ||
        absoluteAmount === "0"
    ) {
        return "0";
    }

    if (direction === "spent") {
        return `-${absoluteAmount}`;
    }

    if (direction === "earned") {
        return `+${absoluteAmount}`;
    }

    return String(absoluteAmount);
};

// =========================================================
// NORMALIZE SINGLE COIN ITEM
// =========================================================

export const normalizeCoinItem = (item) => {
    const source = safeObject(item);

    // Actual signed amount.

    const amount = normalizeIntegerAmount(
        source.amount
    );

    // Absolute amount with safe fallback.

    const absoluteAmount =
        getAbsoluteAmount(source.absolute_amount) ??
        getAbsoluteAmount(amount);

    const direction = normalizeDirection(
        source.direction,
        amount
    );

    return {
        ...source,

        // =================================================
        // CORE TRANSACTION DATA
        // =================================================

        id: source.id ?? null,

        amount,

        absolute_amount: absoluteAmount,

        display_amount: normalizeDisplayAmount(
            source.display_amount,
            amount,
            direction
        ),

        direction,

        // =================================================
        // STATUS
        // =================================================

        status: safeString(source.status),

        status_label: safeString(
            source.status_label,
            "FCoin"
        ),

        // =================================================
        // USER-FRIENDLY INFORMATION
        // =================================================

        title: safeString(
            source.title,
            "FCoin tranzaksiya"
        ),

        description: safeString(
            source.description
        ),

        // =================================================
        // STRUCTURED DATA
        // =================================================

        target: safeObject(source.target),

        metadata: safeObject(source.metadata),

        // =================================================
        // AUDIT DATA
        // =================================================

        event_key: source.event_key ?? null,

        reason: safeString(source.reason),

        // =================================================
        // DATE
        // =================================================

        created_at: source.created_at ?? null,
    };
};

// =========================================================
// NORMALIZE PAGINATED RESPONSE
// =========================================================

export const normalizeCoinHistoryResponse = (
    data,
    {
        requestedPage = DEFAULT_PAGE,
        requestedPageSize = DEFAULT_PAGE_SIZE,
    } = {}
) => {
    // =====================================================
    // LEGACY ARRAY SUPPORT
    // =====================================================

    if (Array.isArray(data)) {
        const results = data.map(
            normalizeCoinItem
        );

        return {
            balance: null,

            direction: null,

            count: results.length,

            page: 1,

            page_size: normalizePageSize(
                requestedPageSize
            ),

            total_pages: results.length ? 1 : 0,

            next: null,

            previous: null,

            results,
        };
    }

    // =====================================================
    // STANDARD PAGINATED RESPONSE
    // =====================================================

    const response = safeObject(data);

    const results = normalizeArray(
        response.results
    ).map(normalizeCoinItem);

    const page = safePositiveInteger(
        response.page,
        safePositiveInteger(
            requestedPage,
            DEFAULT_PAGE
        )
    );

    const pageSize = normalizePageSize(
        response.page_size ?? requestedPageSize
    );

    const count = safeNonNegativeInteger(
        response.count,
        results.length
    );

    const calculatedTotalPages =
        count > 0
            ? Math.ceil(count / pageSize)
            : 0;

    const totalPages = safeNonNegativeInteger(
        response.total_pages,
        calculatedTotalPages
    );

    return {
        // Wallet balance

        balance: normalizeCoinBalance(
            response.balance
        ),

        // Confirmed server filter

        direction: normalizeServerDirection(
            response.direction
        ),

        // Pagination metadata

        count,

        page,

        page_size: pageSize,

        total_pages: totalPages,

        next: response.next ?? null,

        previous: response.previous ?? null,

        // Normalized transactions

        results,
    };
};

// =========================================================
// CANCELED REQUEST
// =========================================================

export const isCoinRequestCanceled = (error) => (
    error?.code === "ERR_CANCELED" ||
    error?.name === "CanceledError" ||
    error?.name === "AbortError"
);

// =========================================================
// API ERROR
// =========================================================

const createCoinApiError = (code, message) => {
    const error = new Error(message);

    error.name = "CoinApiError";
    error.code = code;

    return error;
};

// =========================================================
// VALIDATE RESPONSE FORMAT
// =========================================================

function validateCoinHistoryResponse(
    data,
    requestedDirection
) {
    const isAll =
        requestedDirection === COIN_HISTORY_DIRECTION.ALL;

    // Legacy arrays are only supported for unfiltered requests.

    if (Array.isArray(data)) {
        if (!isAll) {
            throw createCoinApiError(
                "COIN_DIRECTION_UNSUPPORTED",
                "Server tranzaksiya filtrini qo‘llab-quvvatlamaydi."
            );
        }

        return;
    }

    if (
        !data ||
        typeof data !== "object" ||
        !Array.isArray(data.results)
    ) {
        throw createCoinApiError(
            "COIN_INVALID_RESPONSE",
            "FCoin tranzaksiyalari formati noto‘g‘ri."
        );
    }

    const serverDirection =
        normalizeServerDirection(data.direction);

    // The old backend may omit direction for unfiltered requests.

    if (isAll) {
        if (
            serverDirection !== null &&
            serverDirection !== COIN_HISTORY_DIRECTION.ALL
        ) {
            throw createCoinApiError(
                "COIN_DIRECTION_MISMATCH",
                "Server noto‘g‘ri tranzaksiya turini qaytardi."
            );
        }

        return;
    }

    // Filtered requests require explicit server confirmation.

    if (serverDirection !== requestedDirection) {
        throw createCoinApiError(
            "COIN_DIRECTION_UNSUPPORTED",
            "Server tanlangan tranzaksiya filtrini tasdiqlamadi."
        );
    }

    // Verify transaction signs against the selected filter.

    const expectedSign =
        requestedDirection === COIN_HISTORY_DIRECTION.EARN
            ? 1
            : -1;

    const validResults = data.results.every(
        (item) => getAmountSign(item?.amount) === expectedSign
    );

    if (!validResults) {
        throw createCoinApiError(
            "COIN_DIRECTION_MISMATCH",
            "Server tanlangan filtrga mos bo‘lmagan tranzaksiyalarni qaytardi."
        );
    }
}

// =========================================================
// ERROR MESSAGE
// =========================================================

export const getCoinErrorMessage = (
    error,
    fallback = "FCoin tarixini yuklashda xatolik yuz berdi."
) => {
    if (isCoinRequestCanceled(error)) {
        return "";
    }

    const data = error?.response?.data;

    if (
        typeof data === "string" &&
        data.trim()
    ) {
        return data.trim();
    }

    if (data?.detail) {
        return String(data.detail);
    }

    if (data?.message) {
        return String(data.message);
    }

    if (data?.error) {
        return String(data.error);
    }

    if (data && typeof data === "object") {
        const firstValue = Object.values(data)[0];

        if (
            Array.isArray(firstValue) &&
            firstValue.length > 0
        ) {
            return String(firstValue[0]);
        }

        if (typeof firstValue === "string") {
            return firstValue;
        }
    }

    if (error?.message) {
        return String(error.message);
    }

    return fallback;
};

// =========================================================
// BUILD HISTORY REQUEST PARAMETERS
// =========================================================

export function buildCoinHistoryParams(
    page = DEFAULT_PAGE,
    pageSize = DEFAULT_PAGE_SIZE,
    direction = COIN_HISTORY_DIRECTION.ALL
) {
    if (!isValidCoinHistoryDirection(direction)) {
        throw createCoinApiError(
            "COIN_INVALID_DIRECTION",
            "FCoin tranzaksiya turi noto‘g‘ri."
        );
    }

    const params = {
        page: safePositiveInteger(
            page,
            DEFAULT_PAGE
        ),

        page_size: normalizePageSize(
            pageSize
        ),
    };

    // Keep original request format for all transactions.

    if (direction !== COIN_HISTORY_DIRECTION.ALL) {
        params.direction = direction;
    }

    return params;
}

// =========================================================
// COIN SERVICE
// =========================================================

const CoinService = {
    // =====================================================
    // GET PRIVATE COIN HISTORY
    //
    // GET /api/coins/
    //
    // Supports:
    // - page
    // - page_size
    // - direction
    // - AbortController signal
    // =====================================================

    async getCoins(
        page = DEFAULT_PAGE,
        pageSize = DEFAULT_PAGE_SIZE,
        {
            signal = undefined,
            direction = COIN_HISTORY_DIRECTION.ALL,
        } = {}
    ) {
        const params = buildCoinHistoryParams(
            page,
            pageSize,
            direction
        );

        try {
            const { data } = await axios.get(
                "/coins/",
                {
                    params,
                    signal,
                    withCredentials: true,
                }
            );

            // Validate the response before normalization.

            validateCoinHistoryResponse(
                data,
                direction
            );

            return normalizeCoinHistoryResponse(
                data,
                {
                    requestedPage: params.page,

                    requestedPageSize:
                        params.page_size,
                }
            );

        } catch (error) {
            // Canceled requests are not application errors.

            if (!isCoinRequestCanceled(error)) {
                console.error(
                    "FCoin tarixini olishda xato:",
                    {
                        status:
                            error?.response?.status ??
                            null,

                        code:
                            error?.code ??
                            null,
                    }
                );
            }

            throw error;
        }
    },
};

// =========================================================
// CONSTANT EXPORTS
// =========================================================

export {
    DEFAULT_PAGE,
    DEFAULT_PAGE_SIZE,
    MAX_PAGE_SIZE,
};

// =========================================================
// DEFAULT EXPORT
// =========================================================

export default CoinService;

// src/services/dailyLoginCoin.js

import axios from "./api";

import {
    normalizeDailyLoginUserId,
} from "../utils/dailyLoginCoin";


// =========================================================
// DAILY LOGIN CONFIGURATION
// =========================================================

const DAILY_LOGIN_ENDPOINT = "/coins/daily-login/";

const REQUEST_TIMEOUT_MS = 15000;

export const DAILY_LOGIN_ACCOUNT_CHANGED =
    "DAILY_LOGIN_ACCOUNT_CHANGED";


// =========================================================
// REQUEST CANCELLATION
// =========================================================

export const isDailyLoginRequestCanceled = (error) => {

    return (
        error?.code === "ERR_CANCELED" ||
        error?.name === "CanceledError" ||
        error?.name === "AbortError"
    );
};


// =========================================================
// ACCOUNT CHANGED ERROR
// =========================================================

export const createDailyLoginAccountChangedError = () => {

    const error = new Error(
        "Autentifikatsiya akkaunti o‘zgargan."
    );

    error.code = DAILY_LOGIN_ACCOUNT_CHANGED;

    return error;
};


export const isDailyLoginAccountChanged = (error) => {

    return (
        error?.code === DAILY_LOGIN_ACCOUNT_CHANGED ||
        (
            error?.response?.status === 409 &&
            error?.response?.data?.code === "account_changed"
        )
    );
};


// =========================================================
// INTEGER VALIDATION
// =========================================================

const isNonNegativeInteger = (value) => {

    return (
        Number.isSafeInteger(value) &&
        value >= 0
    );
};


// =========================================================
// USER ID VALIDATION
// =========================================================

const normalizeExpectedUserId = (value) => {

    if (
        typeof value === "number" &&
        !Number.isSafeInteger(value)
    ) {
        return null;
    }

    const normalized = normalizeDailyLoginUserId(
        value
    );

    if (
        !normalized ||
        normalized.length > 19
    ) {
        return null;
    }

    return normalized;
};


// =========================================================
// ISO DATE VALIDATION
// =========================================================

const isValidISODate = (value) => {

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const timestamp = Date.parse(
        `${value}T00:00:00Z`
    );

    if (!Number.isFinite(timestamp)) {
        return false;
    }

    return (
        new Date(timestamp)
            .toISOString()
            .slice(0, 10) === value
    );
};


// =========================================================
// SERVER RESPONSE VALIDATION
// =========================================================

export const normalizeDailyLoginResponse = (
    data,
    expectedUserId = null
) => {

    // =====================================================
    // RESPONSE OBJECT
    // =====================================================

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        throw new Error(
            "Kunlik F Coin javobi noto‘g‘ri."
        );
    }


    // =====================================================
    // RESPONSE OWNER VALIDATION
    // =====================================================

    const responseUserId = normalizeExpectedUserId(
        data.user_id
    );

    if (!responseUserId) {
        throw new Error(
            "Kunlik bonus egasi tasdiqlanmadi."
        );
    }

    if (expectedUserId !== null) {

        const normalizedExpectedId =
            normalizeExpectedUserId(expectedUserId);

        if (
            !normalizedExpectedId ||
            responseUserId !== normalizedExpectedId
        ) {
            throw createDailyLoginAccountChangedError();
        }
    }


    // =====================================================
    // REWARD STATUS
    // =====================================================

    if (
        typeof data.awarded !== "boolean" ||
        data.claimed !== true
    ) {
        throw new Error(
            "Kunlik bonus holati tasdiqlanmadi."
        );
    }


    // =====================================================
    // AMOUNT AND BALANCE
    // =====================================================

    if (
        !isNonNegativeInteger(data.amount) ||
        !isNonNegativeInteger(data.balance) ||
        !Number.isSafeInteger(data.daily_reward) ||
        data.daily_reward <= 0
    ) {
        throw new Error(
            "Kunlik F Coin qiymatlari noto‘g‘ri."
        );
    }


    // =====================================================
    // REWARD CONSISTENCY
    // =====================================================

    if (
        data.awarded &&
        data.amount !== data.daily_reward
    ) {
        throw new Error(
            "Kunlik bonus miqdori noto‘g‘ri."
        );
    }

    if (
        !data.awarded &&
        data.amount !== 0
    ) {
        throw new Error(
            "Takroriy bonus javobi noto‘g‘ri."
        );
    }


    // =====================================================
    // SERVER DATE
    // =====================================================

    if (!isValidISODate(data.date)) {
        throw new Error(
            "Kunlik bonus sanasi noto‘g‘ri."
        );
    }


    // =====================================================
    // NEXT ELIGIBLE TIME
    // =====================================================

    const nextEligibleAt = data.next_eligible_at;

    if (
        typeof nextEligibleAt !== "string" ||
        !/(Z|[+-]\d{2}:\d{2})$/.test(nextEligibleAt)
    ) {
        throw new Error(
            "Keyingi bonus vaqti noto‘g‘ri."
        );
    }

    const nextEligibleTimestamp = Date.parse(
        nextEligibleAt
    );

    if (!Number.isFinite(nextEligibleTimestamp)) {
        throw new Error(
            "Keyingi bonus vaqtini aniqlab bo‘lmadi."
        );
    }


    // =====================================================
    // NORMALIZED RESPONSE
    // =====================================================

    return {

        user_id: responseUserId,

        awarded: data.awarded,

        claimed: true,

        amount: data.amount,

        daily_reward: data.daily_reward,

        balance: data.balance,

        date: data.date,

        next_eligible_at: nextEligibleAt,

        next_eligible_timestamp:
            nextEligibleTimestamp,

        message:
            typeof data.message === "string"
                ? data.message
                : "",
    };
};


// =========================================================
// DAILY LOGIN COIN SERVICE
// =========================================================

const DailyLoginCoinService = {

    // =====================================================
    // CLAIM DAILY LOGIN
    // =====================================================
    //
    // POST /api/coins/daily-login/
    //
    // expected_user_id is not a reward recipient selector.
    //
    // Backend always uses request.user.
    // =====================================================

    async claimDailyLogin({
        expectedUserId,
        signal = undefined,
    } = {}) {

        const normalizedUserId =
            normalizeExpectedUserId(expectedUserId);

        if (!normalizedUserId) {
            throw new Error(
                "Kunlik bonus uchun foydalanuvchi ID mavjud emas."
            );
        }

        const { data } = await axios.post(

            DAILY_LOGIN_ENDPOINT,

            {
                expected_user_id: normalizedUserId,
            },

            {
                signal,

                timeout: REQUEST_TIMEOUT_MS,

                withCredentials: true,
            }
        );

        return normalizeDailyLoginResponse(
            data,
            normalizedUserId
        );
    },
};


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default DailyLoginCoinService;

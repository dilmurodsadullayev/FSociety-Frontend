// src/services/auth.js

import axios from "./api";

// =========================================================
// FSOCIETY — AUTH SERVICE
// =========================================================
//
// Features:
//
// - Username / Password Login
// - User Registration
// - Google OAuth
// - GitHub OAuth
// - Logout
// - JWT Cookie Refresh
// - Current Authenticated User
// - User Profile
// - AbortController Support
// - Normalized HTTP Errors
// - DRF Field Validation Errors
// - Safe Legacy Auth Storage Cleanup
//
// Redux authentication is managed separately by:
//
// src/features/auth/Auth.js
//
// =========================================================


// =========================================================
// CONSTANTS
// =========================================================

const DEFAULT_ERROR =
    "Kutilmagan xatolik yuz berdi.";

const NETWORK_ERROR =
    "Server bilan bog‘lanib bo‘lmadi. " +
    "Internet aloqangizni tekshiring.";

const TIMEOUT_ERROR =
    "Server javobi kechikmoqda. " +
    "Birozdan keyin qayta urinib ko‘ring.";

const AUTH_STORAGE_KEYS = [
    "user",
    "isLoggedIn",
    "access",
    "refresh",
    "access_token",
    "refresh_token",
    "token",
];


// =========================================================
// GENERAL HELPERS
// =========================================================

const isObject = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

const isFilledString = (value) =>
    typeof value === "string" &&
    value.trim().length > 0;


// =========================================================
// EXTRACT ERROR MESSAGE
// =========================================================

const extractMessage = (
    value,
    depth = 0
) => {
    if (
        depth > 5 ||
        value == null
    ) {
        return "";
    }

    // =====================================================
    // STRING ERROR
    // =====================================================

    if (typeof value === "string") {
        return value.trim();
    }

    // =====================================================
    // ARRAY ERRORS
    // =====================================================

    if (Array.isArray(value)) {
        for (const item of value) {
            const result = extractMessage(
                item,
                depth + 1
            );

            if (result) {
                return result;
            }
        }

        return "";
    }

    // =====================================================
    // OBJECT VALIDATION
    // =====================================================

    if (!isObject(value)) {
        return "";
    }

    // =====================================================
    // COMMON DJANGO / DRF ERRORS
    // =====================================================

    for (const key of [
        "detail",
        "message",
        "msg",
        "error",
        "non_field_errors",
        "__all__",
    ]) {
        if (value[key] == null) {
            continue;
        }

        const result = extractMessage(
            value[key],
            depth + 1
        );

        if (result) {
            return result;
        }
    }

    // =====================================================
    // FIELD VALIDATION ERRORS
    // =====================================================

    for (const key of [
        "errors",
        "field_errors",
        "validation_errors",
        "username",
        "email",
        "password",
        "password1",
        "password2",
        "confirm_password",
    ]) {
        if (value[key] == null) {
            continue;
        }

        const result = extractMessage(
            value[key],
            depth + 1
        );

        if (result) {
            return result;
        }
    }

    return "";
};


// =========================================================
// GET RAW SERVER DATA
// =========================================================

const getServerData = (error) =>
    error?.serverData ??
    error?.response?.data ??
    error?.originalError?.response?.data ??
    null;


// =========================================================
// GET HTTP STATUS
// =========================================================

const getHttpStatus = (error) =>
    error?.status ??
    error?.response?.status ??
    error?.originalError?.status ??
    error?.originalError?.response?.status ??
    null;


// =========================================================
// GET ERROR CODE
// =========================================================

const getErrorCode = (error) =>
    error?.code ??
    error?.originalError?.code ??
    null;


// =========================================================
// CANCELED REQUEST
// =========================================================

export const isAuthRequestCanceled = (error) => (
    getErrorCode(error) === "ERR_CANCELED" ||

    error?.name === "CanceledError" ||

    error?.name === "AbortError" ||

    error?.originalError?.name === "CanceledError" ||

    error?.originalError?.name === "AbortError"
);


// =========================================================
// HTTP ERROR MESSAGE
// =========================================================

const getHttpErrorMessage = (
    status,
    fallback
) => {
    // =====================================================
    // RATE LIMIT
    // =====================================================

    if (status === 429) {
        return (
            "Juda ko‘p urinish amalga oshirildi. " +
            "Birozdan keyin qayta urinib ko‘ring."
        );
    }

    // =====================================================
    // TEMPORARY SERVER ERRORS
    // =====================================================

    if (
        status === 502 ||
        status === 503 ||
        status === 504
    ) {
        return (
            "Server vaqtincha ishlamayapti. " +
            "Keyinroq qayta urinib ko‘ring."
        );
    }

    // =====================================================
    // INTERNAL SERVER ERROR
    // =====================================================

    if (
        typeof status === "number" &&
        status >= 500
    ) {
        return (
            "Serverda ichki xatolik yuz berdi. " +
            "Keyinroq qayta urinib ko‘ring."
        );
    }

    return fallback;
};


// =========================================================
// USER FRIENDLY AUTH ERROR
// =========================================================

export const getAuthErrorMessage = (
    error,
    fallback = DEFAULT_ERROR
) => {
    if (!error) {
        return fallback;
    }

    const code = getErrorCode(error);

    // =====================================================
    // REQUEST CANCELED
    // =====================================================

    if (isAuthRequestCanceled(error)) {
        return "So‘rov bekor qilindi.";
    }

    // =====================================================
    // NETWORK ERROR
    // =====================================================

    if (
        code === "ERR_NETWORK" ||

        error?.message === "Network Error" ||

        error?.originalError?.message === "Network Error"
    ) {
        return NETWORK_ERROR;
    }

    // =====================================================
    // TIMEOUT
    // =====================================================

    if (
        code === "ECONNABORTED" ||
        code === "ETIMEDOUT"
    ) {
        return TIMEOUT_ERROR;
    }

    // =====================================================
    // BACKEND RESPONSE
    // =====================================================

    const data = getServerData(error);

    const status = getHttpStatus(error);

    // Preserve Django / DRF validation messages.

    const serverMessage = extractMessage(data);

    if (serverMessage) {
        return serverMessage;
    }

    // =====================================================
    // HTTP STATUS MESSAGE
    // =====================================================

    const statusMessage = getHttpErrorMessage(
        status,
        ""
    );

    if (statusMessage) {
        return statusMessage;
    }

    // =====================================================
    // ORIGINAL ERROR MESSAGE
    // =====================================================

    const errorMessage = error?.message;

    if (
        isFilledString(errorMessage) &&

        !/^Request failed with status code \d+$/i.test(
            errorMessage.trim()
        )
    ) {
        return errorMessage.trim();
    }

    return fallback;
};


// =========================================================
// EXTRACT DRF FIELD ERRORS
//
// Supports:
//
// {
//     errors: {
//         username: ["Already exists"]
//     }
// }
//
// Also supports direct DRF validation:
//
// {
//     username: ["Already exists"]
// }
//
// =========================================================

const extractFieldErrors = (data) => {
    if (!isObject(data)) {
        return {};
    }

    // =====================================================
    // NESTED FIELD ERRORS
    // =====================================================

    const nested =
        data.errors ??
        data.field_errors ??
        data.validation_errors;

    if (isObject(nested)) {
        return nested;
    }

    // =====================================================
    // DIRECT FIELD ERRORS
    // =====================================================

    const result = {};

    for (const key of [
        "username",
        "email",
        "password",
        "password1",
        "password2",
        "confirm_password",
        "non_field_errors",
    ]) {
        if (data[key] !== undefined) {
            result[key] = data[key];
        }
    }

    return result;
};


// =========================================================
// CREATE NORMALIZED AUTH SERVICE ERROR
//
// Preserve compatibility with:
//
// - Login
// - Register
// - registerErrorParser
// - SocialCallback
// - App authentication bootstrap
//
// Error properties:
//
// error.message
// error.status
// error.code
// error.serverData
// error.fieldErrors
// error.response
// error.originalError
//
// =========================================================

export const createAuthServiceError = (
    error,
    fallback = DEFAULT_ERROR
) => {
    // =====================================================
    // ALREADY NORMALIZED
    // =====================================================

    if (
        error?.name === "AuthServiceError"
    ) {
        return error;
    }

    // =====================================================
    // BACKEND DATA
    // =====================================================

    const serverData = getServerData(error);

    // =====================================================
    // CREATE ERROR
    // =====================================================

    const serviceError = new Error(
        getAuthErrorMessage(
            error,
            fallback
        )
    );

    serviceError.name = "AuthServiceError";

    // =====================================================
    // HTTP STATUS
    // =====================================================

    serviceError.status = getHttpStatus(error);

    // =====================================================
    // ERROR CODE
    // =====================================================

    serviceError.code =
        getErrorCode(error) ??
        (
            isAuthRequestCanceled(error)
                ? "ERR_CANCELED"
                : null
        );

    // =====================================================
    // RAW SERVER DATA
    // =====================================================

    serviceError.serverData = serverData;

    // =====================================================
    // FIELD VALIDATION
    // =====================================================

    serviceError.fieldErrors =
        extractFieldErrors(serverData);

    // =====================================================
    // AXIOS COMPATIBILITY
    // =====================================================

    serviceError.response =
        error?.response ??
        error?.originalError?.response ??
        null;

    // =====================================================
    // ORIGINAL ERROR
    // =====================================================

    serviceError.originalError = error;

    return serviceError;
};


// =========================================================
// CLEAR LEGACY AUTH STORAGE
//
// JWT cookies remain managed by Django.
//
// Do not clear all browser storage.
//
// Preserve:
//
// - Theme settings
// - Winter settings
// - Music preferences
// - User preferences
//
// =========================================================

const clearLegacyAuthStorage = () => {
    if (typeof window === "undefined") {
        return;
    }

    const storageNames = [
        "localStorage",
        "sessionStorage",
    ];

    for (const storageName of storageNames) {
        try {
            const storage = window[storageName];

            if (!storage) {
                continue;
            }

            for (const key of AUTH_STORAGE_KEYS) {
                try {
                    storage.removeItem(key);

                } catch {
                    // Continue cleaning remaining keys.
                }
            }

        } catch {
            // Browser storage may be unavailable.
            //
            // Storage errors must not replace
            // the original authentication error.
        }
    }
};


// =========================================================
// AUTH SERVICE
//
// IMPORTANT:
//
// This is an API service object.
//
// This is NOT a Redux reducer.
//
// Default export must remain AuthService.
//
// =========================================================

const AuthService = {

    // =====================================================
    // USER LOGIN
    //
    // POST /api/users/login/
    //
    // Existing usage:
    //
    // AuthService.userLogin({
    //     username,
    //     password
    // })
    //
    // =====================================================

    async userLogin({
        username,
        password,
    }) {
        try {
            const { data } = await axios.post(
                "/users/login/",
                {
                    username,
                    password,
                }
            );

            return data;

        } catch (error) {
            throw createAuthServiceError(
                error,
                "Login qilishda xatolik yuz berdi."
            );
        }
    },


    // =====================================================
    // USER REGISTER
    //
    // POST /api/users/register/
    //
    // =====================================================

    async userRegister({
        username,
        email,
        password,
        password2,
    }) {
        try {
            const { data } = await axios.post(
                "/users/register/",
                {
                    username,
                    email,
                    password,
                    password2,
                }
            );

            return data;

        } catch (error) {
            // Preserve all backend validation data.
            //
            // Never log passwords or registration
            // request payloads.

            throw createAuthServiceError(
                error,
                "Ro‘yxatdan o‘tishda xatolik yuz berdi."
            );
        }
    },


    // =====================================================
    // GOOGLE / GITHUB SOCIAL LOGIN
    //
    // POST /api/users/auth/google/
    // POST /api/users/auth/github/
    //
    // =====================================================

    async socialLogin(
        provider,
        code
    ) {
        // =================================================
        // VALIDATE PROVIDER
        // =================================================

        const safeProvider =
            typeof provider === "string"
                ? provider.trim().toLowerCase()
                : "";

        if (
            !["google", "github"].includes(
                safeProvider
            )
        ) {
            throw new Error(
                "Noto‘g‘ri social login provider."
            );
        }

        // =================================================
        // VALIDATE AUTHORIZATION CODE
        // =================================================

        if (!isFilledString(code)) {
            throw new Error(
                "OAuth tasdiqlash kodi topilmadi."
            );
        }

        // =================================================
        // SOCIAL LOGIN REQUEST
        // =================================================

        try {
            const { data } = await axios.post(
                `/users/auth/${safeProvider}/`,
                {
                    code,
                }
            );

            return data;

        } catch (error) {
            throw createAuthServiceError(
                error,
                `${safeProvider} orqali kirishda xatolik yuz berdi.`
            );
        }
    },


    // =====================================================
    // USER LOGOUT
    //
    // POST /api/users/logout/
    //
    // =====================================================

    async userLogout() {
        try {
            const { data } = await axios.post(
                "/users/logout/",
                {}
            );

            return data;

        } catch (error) {
            throw createAuthServiceError(
                error,
                "Tizimdan chiqishda xatolik yuz berdi."
            );

        } finally {
            // Clear only legacy authentication keys.
            //
            // HttpOnly cookies remain managed by Django.
            //
            // Redux logoutUser must still be
            // dispatched by the caller.

            clearLegacyAuthStorage();
        }
    },


    // =====================================================
    // JWT TOKEN REFRESH
    //
    // POST /api/users/token/refresh/
    //
    // =====================================================

    async refreshToken() {
        try {
            const { data } = await axios.post(
                "/users/token/refresh/",
                {}
            );

            return data;

        } catch (error) {
            throw createAuthServiceError(
                error,
                "Tokenni yangilashda xatolik yuz berdi."
            );
        }
    },


    // =====================================================
    // GET CURRENT AUTHENTICATED USER
    //
    // GET /api/users/user/
    //
    // Returns:
    //
    // - User ID
    // - Username
    // - Profile information
    // - FCoin balance
    // - Existing user data
    //
    // Optional AbortController support:
    //
    // AuthService.getUser({
    //     signal: controller.signal
    // })
    //
    // Existing AuthService.getUser() calls remain valid.
    //
    // =====================================================

    async getUser(options = {}) {
        const signal = options?.signal;

        try {
            const { data } = await axios.get(
                "/users/user/",
                signal ? { signal } : undefined
            );

            return data;

        } catch (error) {
            // A 401 response can be normal for a
            // visitor without an authenticated session.
            //
            // Authentication state remains managed
            // by App.js and Redux.

            throw createAuthServiceError(
                error,
                "Foydalanuvchi ma’lumotlarini olishda xatolik yuz berdi."
            );
        }
    },


    // =====================================================
    // GET USER PROFILE
    //
    // GET /api/users/:username/profile/
    //
    // Without username:
    //
    // GET /api/users/user/
    //
    // =====================================================

    async getProfile(
        username = null
    ) {
        try {
            // =============================================
            // ANOTHER USER'S PROFILE
            // =============================================

            if (
                username !== null &&
                username !== undefined &&
                String(username).trim() !== ""
            ) {
                const safeUsername =
                    encodeURIComponent(
                        String(username).trim()
                    );

                const { data } = await axios.get(
                    `/users/${safeUsername}/profile/`
                );

                return data;
            }

            // =============================================
            // CURRENT USER PROFILE
            // =============================================

            const { data } = await axios.get(
                "/users/user/"
            );

            return data;

        } catch (error) {
            throw createAuthServiceError(
                error,
                "Profil ma’lumotlarini olishda xatolik yuz berdi."
            );
        }
    },
};


// =========================================================
// DEFAULT EXPORT
//
// Login imports this object:
//
// import AuthService from "../../../services/auth";
//
// Do not replace it with authSlice.reducer.
//
// =========================================================

export default AuthService;
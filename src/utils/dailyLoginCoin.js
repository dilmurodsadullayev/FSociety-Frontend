
// src/utils/dailyLoginCoin.js


// =========================================================
// DAILY LOGIN CACHE CONFIGURATION
// =========================================================

const CACHE_VERSION = 1;

const CACHE_PREFIX = (
    "fsociety:daily-login:v1:"
);

const ONE_HOUR_MS = (
    60 * 60 * 1000
);

// Noto‘g‘ri cache qiymati bonusni
// uzoq muddat bloklab qo‘ymasligi kerak.

const MAX_CACHE_DURATION_MS = (
    26 * ONE_HOUR_MS
);


// =========================================================
// IN-MEMORY CACHE
// =========================================================

const memoryCache = new Map();


// =========================================================
// USER ID NORMALIZATION
// =========================================================

export const normalizeDailyLoginUserId = (
    userId
) => {

    if (
        userId === null
        ||
        userId === undefined
    ) {
        return null;
    }

    if (
        typeof userId !== "string"
        &&
        typeof userId !== "number"
    ) {
        return null;
    }

    const normalized = String(
        userId
    ).trim();

    if (
        !/^[1-9]\d*$/.test(normalized)
    ) {
        return null;
    }

    return normalized;
};


// =========================================================
// STORAGE KEY
// =========================================================

export const getDailyLoginCacheKey = (
    userId
) => {

    const normalizedId = (
        normalizeDailyLoginUserId(
            userId
        )
    );

    if (!normalizedId) {
        return null;
    }

    return (
        `${CACHE_PREFIX}${normalizedId}`
    );
};


// =========================================================
// SAFE LOCAL STORAGE
// =========================================================
//
// Browser localStorage:
// - mavjud bo‘lmasligi mumkin;
// - private mode'da bloklanishi mumkin;
// - quota error chiqarishi mumkin.
//
// Bunday holatda sayt ishlashda davom etadi.
//
// =========================================================

const getStorage = () => {

    try {

        if (
            typeof window === "undefined"
        ) {
            return null;
        }

        return window.localStorage;

    } catch {

        return null;
    }
};


// =========================================================
// CACHE VALIDATION
// =========================================================

const isValidCache = (
    cache,
    now = Date.now()
) => {

    if (
        !cache
        ||
        typeof cache !== "object"
        ||
        cache.version !== CACHE_VERSION
    ) {
        return false;
    }


    // =====================================================
    // TIMESTAMP VALIDATION
    // =====================================================

    const {
        checkedAt,
        nextEligibleAt,
    } = cache;

    if (
        !Number.isFinite(checkedAt)
        ||
        !Number.isFinite(nextEligibleAt)
    ) {
        return false;
    }


    // =====================================================
    // CLOCK CHANGE PROTECTION
    // =====================================================

    if (checkedAt > now) {
        return false;
    }


    // =====================================================
    // EXPIRED CACHE
    // =====================================================

    if (nextEligibleAt <= now) {
        return false;
    }


    // =====================================================
    // MAXIMUM CACHE DURATION
    // =====================================================

    if (
        nextEligibleAt <= checkedAt
        ||
        nextEligibleAt - checkedAt
            > MAX_CACHE_DURATION_MS
        ||
        now - checkedAt
            > MAX_CACHE_DURATION_MS
    ) {
        return false;
    }

    return true;
};


// =========================================================
// CLEAR USER CACHE
// =========================================================

export const clearDailyLoginCache = (
    userId
) => {

    const key = getDailyLoginCacheKey(
        userId
    );

    if (!key) {
        return;
    }

    memoryCache.delete(key);

    try {

        getStorage()?.removeItem(key);

    } catch {

        // Storage xatosi sayt ishini
        // to‘xtatmasligi kerak.
    }
};


// =========================================================
// READ DAILY LOGIN CACHE
// =========================================================

export const getDailyLoginCache = (
    userId
) => {

    const key = getDailyLoginCacheKey(
        userId
    );

    if (!key) {
        return null;
    }

    const now = Date.now();


    // =====================================================
    // MEMORY CACHE FIRST
    // =====================================================

    const cachedMemory = (
        memoryCache.get(key)
    );

    if (
        isValidCache(
            cachedMemory,
            now
        )
    ) {
        return {
            ...cachedMemory,
        };
    }

    memoryCache.delete(key);


    // =====================================================
    // LOCAL STORAGE FALLBACK
    // =====================================================

    try {

        const stored = (
            getStorage()?.getItem(key)
        );

        if (!stored) {
            return null;
        }

        const parsed = JSON.parse(
            stored
        );


        // =============================================
        // INVALID / EXPIRED CACHE
        // =============================================

        if (
            !isValidCache(
                parsed,
                now
            )
        ) {

            clearDailyLoginCache(
                userId
            );

            return null;
        }


        // =============================================
        // RESTORE MEMORY CACHE
        // =============================================

        memoryCache.set(
            key,
            parsed
        );

        return {
            ...parsed,
        };

    } catch {

        clearDailyLoginCache(
            userId
        );

        return null;
    }
};


// =========================================================
// SHOULD CHECK DAILY LOGIN
// =========================================================

export const shouldCheckDailyLogin = (
    userId
) => {

    if (
        !normalizeDailyLoginUserId(
            userId
        )
    ) {
        return false;
    }

    return (
        getDailyLoginCache(
            userId
        ) === null
    );
};


// =========================================================
// SAVE SUCCESSFUL SERVER RESPONSE
// =========================================================
//
// Cache faqat backend bonus holatini
// muvaffaqiyatli tasdiqlagandan keyin yoziladi.
//
// API error:
//     Cache yozilmaydi.
//
// awarded=true:
//     Cache yoziladi.
//
// awarded=false, claimed=true:
//     Cache yoziladi.
//
// =========================================================

export const saveDailyLoginCache = (
    userId,
    response
) => {

    const key = getDailyLoginCacheKey(
        userId
    );

    if (
        !key
        ||
        response?.claimed !== true
    ) {
        return false;
    }


    // =====================================================
    // SERVER NEXT ELIGIBLE TIME
    // =====================================================

    const nextEligibleAt = Date.parse(
        response.next_eligible_at
    );

    const checkedAt = Date.now();

    const cache = {

        version:
            CACHE_VERSION,

        checkedAt,

        nextEligibleAt,
    };


    // =====================================================
    // INVALID SERVER TIME
    // =====================================================

    if (
        !isValidCache(
            cache,
            checkedAt
        )
    ) {
        return false;
    }


    // =====================================================
    // REMOVE EXPIRED MEMORY ENTRIES
    // =====================================================

    for (
        const [cachedKey, cachedValue]
        of memoryCache
    ) {

        if (
            !isValidCache(
                cachedValue,
                checkedAt
            )
        ) {
            memoryCache.delete(
                cachedKey
            );
        }
    }


    // =====================================================
    // SAVE MEMORY CACHE
    // =====================================================

    memoryCache.set(
        key,
        cache
    );


    // =====================================================
    // PERSIST LOCAL STORAGE
    // =====================================================

    try {

        getStorage()?.setItem(
            key,
            JSON.stringify(cache)
        );

    } catch {

        // Memory cache mavjud bo‘lgani uchun
        // joriy sahifada optimizatsiya saqlanadi.
    }

    return true;
};


// =========================================================
// NEXT ELIGIBLE TIMESTAMP
// =========================================================

export const getDailyLoginNextEligibleAt = (
    userId
) => {

    const cache = getDailyLoginCache(
        userId
    );

    return (
        cache?.nextEligibleAt
        ??
        null
    );
};

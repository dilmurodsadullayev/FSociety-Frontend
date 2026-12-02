
import axios from "./api";

// =========================================================
// FSOCIETY — USER SERVICE
// =========================================================
//
// Location:
// src/services/user.js
//
// Features:
//
// - Users listing
// - Pagination
// - Search
// - Ordering
// - Monthly birthday users
// - Current month API
// - Upcoming-only filtering
// - Exclude current user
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

const DEFAULT_BIRTHDAY_LIMIT = 5;
const MAX_BIRTHDAY_LIMIT = 30;

// =========================================================
// INTEGER HELPER
// =========================================================

const positiveInteger = (
  value,
  fallback,
  maximum = null
) => {
  const number = Number(value);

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

  if (typeof data === "string" && data.trim()) {
    return data.trim();
  }

  if (
    data &&
    typeof data === "object"
  ) {
    // ===============================================
    // DRF DETAIL
    // ===============================================

    if (
      typeof data.detail === "string" &&
      data.detail.trim()
    ) {
      return data.detail.trim();
    }

    // ===============================================
    // BACKEND MESSAGE
    // ===============================================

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

    // ===============================================
    // DRF FIELD VALIDATION
    // ===============================================

    for (const value of Object.values(data)) {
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

  if (
    typeof error?.message === "string" &&
    error.message.trim()
  ) {
    return error.message.trim();
  }

  return fallback;
};

// =========================================================
// MONTHLY BIRTHDAY RESPONSE VALIDATION
// =========================================================

const normalizeBirthdayResponse = (data) => {
  // ===============================================
  // BACKWARD-COMPATIBLE ARRAY
  // ===============================================

  if (Array.isArray(data)) {
    return {
      today: null,
      month: null,
      count: data.length,
      limit: data.length,
      results: data,
    };
  }

  // ===============================================
  // CURRENT BACKEND RESPONSE
  // ===============================================

  if (
    !data ||
    typeof data !== "object" ||
    !Array.isArray(data.results)
  ) {
    throw new Error(
      "Tug‘ilgan kunlar serveridan noto‘g‘ri ma’lumot keldi."
    );
  }

  const count = Number(data.count);
  const limit = Number(data.limit);
  const month = Number(data.month);

  return {
    // =============================================
    // RESPONSE METADATA
    // =============================================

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
      Number.isSafeInteger(count) &&
      count >= 0
        ? count
        : data.results.length,

    limit:
      Number.isSafeInteger(limit) &&
      limit >= 0
        ? limit
        : data.results.length,

    // =============================================
    // USER DATA
    // =============================================
    //
    // No client-side mutation or field removal.
    //
    // The backend returns:
    //
    // - id
    // - username
    // - first_name
    // - last_name
    // - image_url
    // - birthday
    // - days_left
    // - turning_age
    //
    // =============================================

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
  // Existing pagination/search API preserved.
  //
  // =====================================================

  async getUsers(
    page = DEFAULT_PAGE,
    pageSize = DEFAULT_PAGE_SIZE,
    search = "",
    ordering = "Reyting"
  ) {
    try {
      const params = new URLSearchParams();

      // ===============================================
      // PAGINATION
      // ===============================================

      const safePage = positiveInteger(
        page,
        DEFAULT_PAGE
      );

      const safePageSize = positiveInteger(
        pageSize,
        DEFAULT_PAGE_SIZE
      );

      params.set(
        "page",
        String(safePage)
      );

      params.set(
        "page_size",
        String(safePageSize)
      );

      // ===============================================
      // ORDERING
      // ===============================================

      params.set(
        "ordering",
        typeof ordering === "string" &&
        ordering.trim()
          ? ordering.trim()
          : "Reyting"
      );

      // ===============================================
      // SEARCH
      // ===============================================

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

      // ===============================================
      // REQUEST
      // ===============================================

      const { data } = await axios.get(
        `/users/?${params.toString()}`,
        {
          withCredentials: true,
        }
      );

      return data;
    } catch (error) {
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
  // Example:
  //
  // getMonthlyBirthdayUsers({
  //   limit: 5,
  //   upcomingOnly: false,
  //   excludeMe: true,
  // })
  //
  // Rules:
  //
  // - Current month only
  // - Active users only (backend)
  // - Birthdays ordered by backend
  // - Optional upcoming-only filter
  // - Optional exclusion of logged-in user
  // - Total count preserved
  //
  // =====================================================

  async getMonthlyBirthdayUsers({
    limit = DEFAULT_BIRTHDAY_LIMIT,
    upcomingOnly = false,
    excludeMe = true,
    signal,
  } = {}) {
    try {
      // ===============================================
      // QUERY PARAMETERS
      // ===============================================

      const params = new URLSearchParams();

      const safeLimit = positiveInteger(
        limit,
        DEFAULT_BIRTHDAY_LIMIT,
        MAX_BIRTHDAY_LIMIT
      );

      params.set(
        "limit",
        String(safeLimit)
      );

      // ===============================================
      // UPCOMING ONLY
      // ===============================================

      if (upcomingOnly === true) {
        params.set(
          "upcoming_only",
          "1"
        );
      }

      // ===============================================
      // EXCLUDE CURRENT USER
      // ===============================================

      if (excludeMe === true) {
        params.set(
          "exclude_me",
          "1"
        );
      }

      // ===============================================
      // HTTP REQUEST
      // ===============================================

      const config = {
        withCredentials: true,
      };

      if (signal) {
        config.signal = signal;
      }

      const { data } = await axios.get(
        `/users/birthdays/month/?${params.toString()}`,
        config
      );

      // ===============================================
      // VALIDATE RESPONSE
      // ===============================================

      return normalizeBirthdayResponse(
        data
      );
    } catch (error) {
      // Axios cancellation should remain identifiable
      // to callers using AbortController.

      if (
        error?.code === "ERR_CANCELED" ||
        error?.name === "CanceledError" ||
        error?.name === "AbortError"
      ) {
        throw error;
      }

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
// EXPORT
// =========================================================

export default UserService;

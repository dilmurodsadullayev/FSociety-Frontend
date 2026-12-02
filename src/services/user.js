// src/services/user.js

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

  if (
    typeof data === "string" &&
    data.trim()
  ) {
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

const isCanceledRequest = (error) => {
  return (
    error?.code === "ERR_CANCELED" ||

    error?.name === "CanceledError" ||

    error?.name === "AbortError"
  );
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

  // ===============================================
  // NORMALIZE METADATA
  // ===============================================

  const count = Number(
    data.count
  );

  const limit = Number(
    data.limit
  );

  const month = Number(
    data.month
  );

  // ===============================================
  // NORMALIZED RESPONSE
  // ===============================================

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

    // =============================================
    // USER DATA
    // =============================================
    //
    // No client-side mutation or field removal.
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
    // New birthday fields:
    //
    // - is_me
    // - is_birthday_today
    // - is_upcoming
    // - is_past
    //
    // Backend ordering is preserved.
    //
    // The authenticated user's own birthday
    // is prioritized by the backend.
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
      const params =
        new URLSearchParams();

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
      // HTTP REQUEST
      // ===============================================

      const { data } = await axios.get(
        `/users/?${params.toString()}`,

        {
          withCredentials: true,
        }
      );

      // ===============================================
      // RESPONSE
      // ===============================================

      return data;
    } catch (error) {
      // ===============================================
      // REQUEST CANCELLATION
      // ===============================================

      if (isCanceledRequest(error)) {
        throw error;
      }

      // ===============================================
      // NORMALIZE ERROR
      // ===============================================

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
  //   limit: 5,
  //   upcomingOnly: false,
  //   excludeMe: false,
  // })
  //
  // Rules:
  //
  // - Current month only
  // - Active users only (backend)
  // - Include authenticated user by default
  // - Current user receives backend ordering priority
  // - Birthdays ordered by backend
  // - Optional upcoming-only filter
  // - Optional exclusion of logged-in user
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
      // ===============================================
      // QUERY PARAMETERS
      // ===============================================

      const params =
        new URLSearchParams();

      // ===============================================
      // NORMALIZE LIMIT
      // ===============================================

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
      //
      // upcoming_only = 0
      //
      // Show all birthdays in the current month:
      //
      // - Today
      // - Upcoming
      // - Already passed
      //
      // upcoming_only = 1
      //
      // Show today and upcoming birthdays only.
      //
      // ===============================================

      params.set(
        "upcoming_only",

        upcomingOnly === true
          ? "1"
          : "0"
      );

      // ===============================================
      // INCLUDE / EXCLUDE CURRENT USER
      // ===============================================
      //
      // exclude_me = 0 (default)
      //
      // The authenticated user's own birthday
      // is included when eligible.
      //
      // The backend prioritizes the current user
      // before applying the result limit.
      //
      // exclude_me = 1
      //
      // Explicitly exclude the authenticated user.
      //
      // ===============================================

      params.set(
        "exclude_me",

        excludeMe === true
          ? "1"
          : "0"
      );

      // ===============================================
      // HTTP CONFIGURATION
      // ===============================================

      const config = {
        withCredentials: true,
      };

      // ===============================================
      // ABORT CONTROLLER
      // ===============================================

      if (signal) {
        config.signal = signal;
      }

      // ===============================================
      // HTTP REQUEST
      // ===============================================

      const { data } = await axios.get(
        `/users/birthdays/month/?${params.toString()}`,

        config
      );

      // ===============================================
      // VALIDATE RESPONSE
      // ===============================================
      //
      // Preserve all user fields, including
      // the newly added birthday status fields.
      //
      // Do not filter out the authenticated user.
      //
      // Do not change backend ordering.
      //
      // ===============================================

      return normalizeBirthdayResponse(
        data
      );
    } catch (error) {
      // ===============================================
      // REQUEST CANCELLATION
      // ===============================================
      //
      // Axios cancellation must remain identifiable
      // to callers using AbortController.
      //
      // Do not convert cancellation to a normal error.
      //
      // ===============================================

      if (isCanceledRequest(error)) {
        throw error;
      }

      // ===============================================
      // NORMALIZE ERROR
      // ===============================================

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
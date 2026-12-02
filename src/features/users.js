
import { createSlice } from "@reduxjs/toolkit";

// =========================================================
// FSOCIETY — USER REDUX SLICE
// =========================================================
//
// Location:
// src/features/users.js
//
// Features:
//
// - Users list and pagination
// - Existing users actions preserved
// - Monthly birthday users
// - Backend birthday response integration
// - Initial loading / refresh distinction
// - Preserve existing data during refresh
// - Error handling
// - Safe response normalization
// - No unnecessary Redux state resets
//
// Birthday API:
//
// GET /api/users/birthdays/month/
//
// Response:
//
// {
//   today: "2026-12-02",
//   month: 12,
//   count: 3,
//   limit: 5,
//   results: [
//     {
//       id,
//       username,
//       first_name,
//       last_name,
//       image_url,
//       birthday,
//       days_left,
//       turning_age
//     }
//   ]
// }
//
// =========================================================

// =========================================================
// HELPERS
// =========================================================

const toNonNegativeInteger = (
  value,
  fallback = 0
) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return fallback;
  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number < 0
  ) {
    return fallback;
  }

  return number;
};

const normalizeError = (
  value,
  fallback
) => {
  if (
    typeof value === "string" &&
    value.trim()
  ) {
    return value.trim();
  }

  if (
    value &&
    typeof value.message === "string" &&
    value.message.trim()
  ) {
    return value.message.trim();
  }

  return fallback;
};

const normalizeBirthdayPayload = (payload) => {
  if (Array.isArray(payload)) {
    return {
      results: payload,
      count: payload.length,
      today: null,
      month: null,
      limit: payload.length,
    };
  }

  const data =
    payload &&
    typeof payload === "object"
      ? payload
      : {};

  const results = Array.isArray(data.results)
    ? data.results
    : [];

  const count = Math.max(
    results.length,
    toNonNegativeInteger(
      data.count,
      results.length
    )
  );

  const month = toNonNegativeInteger(
    data.month,
    0
  );

  const limit = toNonNegativeInteger(
    data.limit,
    results.length
  );

  return {
    results,
    count,

    today:
      typeof data.today === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(data.today)
        ? data.today
        : null,

    month:
      month >= 1 && month <= 12
        ? month
        : null,

    limit,
  };
};

// =========================================================
// INITIAL STATE
// =========================================================

const initialState = {
  // =====================================================
  // USERS LIST
  // =====================================================

  isLoading: false,

  users: [],
  count: 0,
  next: null,
  previous: null,

  languages: [],
  userDetail: null,

  error: null,

  // =====================================================
  // MONTHLY BIRTHDAY USERS
  // =====================================================

  birthdayUsersLoading: false,

  // False until the first request succeeds or fails.
  // Helps distinguish "not loaded" from "empty result".

  birthdayUsersLoaded: false,

  birthdayUsers: [],

  // Total matching users before API limit.
  birthdayUsersCount: 0,

  birthdayUsersToday: null,
  birthdayUsersMonth: null,
  birthdayUsersLimit: 0,

  birthdayUsersError: null,
};

// =========================================================
// USER SLICE
// =========================================================

export const UserSlice = createSlice({
  name: "user",

  initialState,

  reducers: {
    // ===================================================
    // USERS LIST — START
    // ===================================================

    getUserStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },

    // ===================================================
    // USERS LIST — SUCCESS
    // ===================================================

    getUserSuccess: (state, action) => {
      state.isLoading = false;
      state.error = null;

      const payload = action.payload;

      // ===============================================
      // PAGINATED RESPONSE
      // ===============================================

      if (
        payload &&
        !Array.isArray(payload) &&
        Array.isArray(payload.results)
      ) {
        state.users = payload.results;

        state.count =
          toNonNegativeInteger(
            payload.count,
            payload.results.length
          );

        state.next = payload.next || null;

        state.previous =
          payload.previous || null;

        return;
      }

      // ===============================================
      // SIMPLE ARRAY RESPONSE
      // ===============================================

      if (Array.isArray(payload)) {
        state.users = payload;

        state.count = payload.length;

        state.next = null;
        state.previous = null;

        return;
      }

      // ===============================================
      // INVALID / EMPTY RESPONSE
      // ===============================================

      state.users = [];
      state.count = 0;
      state.next = null;
      state.previous = null;
    },

    // ===================================================
    // USERS LIST — FAILURE
    // ===================================================

    getUserFailure: (state, action) => {
      state.isLoading = false;

      state.error = normalizeError(
        action.payload,
        "Foydalanuvchilarni olishda xatolik yuz berdi."
      );

      // Preserve the existing behavior for the
      // general users listing.

      state.users = [];
      state.count = 0;
      state.next = null;
      state.previous = null;
    },

    // ===================================================
    // MONTHLY BIRTHDAY USERS — START
    // ===================================================
    //
    // Important:
    //
    // Do not clear existing birthday users when
    // a refresh starts.
    //
    // This avoids:
    //
    // - Flickering
    // - Empty card flashing
    // - Community Tree jumping upward
    // - Existing user rows disappearing
    //
    // On the first request, birthdayUsersLoaded is
    // still false, allowing the sidebar to render
    // its loading skeleton.
    //
    // ===================================================

    getBirthdayUsersStart: (state) => {
      state.birthdayUsersLoading = true;

      state.birthdayUsersError = null;
    },

    // ===================================================
    // MONTHLY BIRTHDAY USERS — SUCCESS
    // ===================================================

    getBirthdayUsersSuccess: (state, action) => {
      const payload = normalizeBirthdayPayload(
        action.payload
      );

      state.birthdayUsersLoading = false;
      state.birthdayUsersLoaded = true;

      state.birthdayUsersError = null;

      // Preserve the backend's complete, compact
      // birthday objects.
      //
      // Fields:
      //
      // id
      // username
      // first_name
      // last_name
      // image_url
      // birthday
      // days_left
      // turning_age
      //
      // Display formatting belongs to frontend utils.

      state.birthdayUsers = payload.results;

      // Total matching users, not the limited
      // results array length.

      state.birthdayUsersCount = payload.count;

      state.birthdayUsersToday = payload.today;

      state.birthdayUsersMonth = payload.month;

      state.birthdayUsersLimit = payload.limit;
    },

    // ===================================================
    // MONTHLY BIRTHDAY USERS — FAILURE
    // ===================================================
    //
    // Preserve previously loaded birthday users.
    //
    // If the initial request fails:
    // - birthdayUsers remains empty
    // - birthdayUsersLoaded becomes true
    // - birthdayUsersError contains the error
    //
    // If refresh fails:
    // - Existing users remain on screen
    // - Error state is available for a retry
    //
    // ===================================================

    getBirthdayUsersFailure: (state, action) => {
      state.birthdayUsersLoading = false;

      state.birthdayUsersLoaded = true;

      state.birthdayUsersError = normalizeError(
        action.payload,
        "Tug‘ilgan kunlarni olishda xatolik yuz berdi."
      );
    },

    // ===================================================
    // CLEAR ERRORS
    // ===================================================

    clearUserErrors: (state) => {
      state.error = null;

      state.birthdayUsersError = null;
    },
  },
});

// =========================================================
// EXPORT ACTIONS
// =========================================================

export const {
  getUserStart,
  getUserFailure,
  getUserSuccess,

  getBirthdayUsersStart,
  getBirthdayUsersSuccess,
  getBirthdayUsersFailure,

  clearUserErrors,
} = UserSlice.actions;

// =========================================================
// EXPORT REDUCER
// =========================================================

export default UserSlice.reducer;

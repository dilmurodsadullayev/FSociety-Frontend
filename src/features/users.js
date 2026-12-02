// src/features/users.js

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
// - Current authenticated user support
// - Backend birthday ordering preserved
// - Birthday status fields preserved
// - Signed birthday days support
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
//       full_name,
//       image_url,
//       birthday,
//       birthday_day,
//       days_left,
//       birthday_label,
//       turning_age,
//       is_me,
//       is_birthday_today,
//       is_upcoming,
//       is_past
//     }
//   ]
// }
//
// =========================================================

// =========================================================
// HELPERS — NON-NEGATIVE INTEGER
// =========================================================

const toNonNegativeInteger = (
  value,
  fallback = 0
) => {
  if (
    value === null ||
    value === undefined ||
    typeof value === "boolean" ||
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
    !Number.isSafeInteger(number) ||
    number < 0
  ) {
    return fallback;
  }

  return number;
};

// =========================================================
// HELPERS — NORMALIZE ERROR
// =========================================================

const normalizeError = (
  value,
  fallback = "Kutilmagan xatolik yuz berdi."
) => {
  // =====================================================
  // STRING ERROR
  // =====================================================

  if (
    typeof value === "string" &&
    value.trim()
  ) {
    return value.trim();
  }

  // =====================================================
  // DRF RESPONSE DETAIL
  // =====================================================

  const detail =
    value?.response?.data?.detail ??
    value?.detail;

  if (
    typeof detail === "string" &&
    detail.trim()
  ) {
    return detail.trim();
  }

  // =====================================================
  // BACKEND RESPONSE MESSAGE
  // =====================================================

  const responseMessage =
    value?.response?.data?.message;

  if (
    typeof responseMessage === "string" &&
    responseMessage.trim()
  ) {
    return responseMessage.trim();
  }

  // =====================================================
  // ERROR OBJECT MESSAGE
  // =====================================================

  if (
    typeof value?.message === "string" &&
    value.message.trim()
  ) {
    return value.message.trim();
  }

  // =====================================================
  // FALLBACK
  // =====================================================

  return fallback;
};

// =========================================================
// HELPERS — SAFE BIRTHDAY USERS
// =========================================================
//
// Rules:
//
// - Remove invalid values only.
// - Preserve all valid user objects.
// - Preserve backend ordering.
// - Preserve current authenticated user.
// - Do not remove is_me.
// - Do not modify days_left.
// - Do not calculate age in Redux.
// - Do not mutate backend user objects.
//
// =========================================================

const normalizeBirthdayUsers = (
  users
) => {
  if (!Array.isArray(users)) {
    return [];
  }

  return users.filter(
    (user) =>
      user !== null &&
      typeof user === "object" &&
      !Array.isArray(user)
  );
};

// =========================================================
// HELPERS — NORMALIZE BIRTHDAY DATE
// =========================================================

const normalizeBirthdayToday = (
  value
) => {
  if (typeof value !== "string") {
    return null;
  }

  const date = value.trim();

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return null;
  }

  return date;
};

// =========================================================
// HELPERS — NORMALIZE BIRTHDAY MONTH
// =========================================================

const normalizeBirthdayMonth = (
  value
) => {
  const month = toNonNegativeInteger(
    value,
    0
  );

  if (
    month < 1 ||
    month > 12
  ) {
    return null;
  }

  return month;
};

// =========================================================
// HELPERS — NORMALIZE BIRTHDAY PAYLOAD
// =========================================================

const normalizeBirthdayPayload = (
  payload
) => {
  // =====================================================
  // BACKWARD-COMPATIBLE ARRAY RESPONSE
  // =====================================================

  if (Array.isArray(payload)) {
    const results =
      normalizeBirthdayUsers(
        payload
      );

    return {
      results,

      count: results.length,

      today: null,

      month: null,

      limit: results.length,
    };
  }

  // =====================================================
  // CURRENT BACKEND RESPONSE
  // =====================================================

  const data =
    payload &&
    typeof payload === "object"
      ? payload
      : {};

  // =====================================================
  // BIRTHDAY USERS
  // =====================================================

  const results =
    normalizeBirthdayUsers(
      data.results
    );

  // =====================================================
  // RESULT COUNT
  // =====================================================
  //
  // Preserve the count supplied by the API.
  //
  // The current backend returns the number of
  // users in the limited result set.
  //
  // Never allow count to be smaller than the
  // number of valid returned users.
  //
  // =====================================================

  const count = Math.max(
    results.length,

    toNonNegativeInteger(
      data.count,

      results.length
    )
  );

  // =====================================================
  // RESPONSE LIMIT
  // =====================================================

  const limit = toNonNegativeInteger(
    data.limit,

    results.length
  );

  // =====================================================
  // NORMALIZED RESPONSE
  // =====================================================

  return {
    results,

    count,

    today:
      normalizeBirthdayToday(
        data.today
      ),

    month:
      normalizeBirthdayMonth(
        data.month
      ),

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

  // =====================================================
  // BIRTHDAY LOADED STATE
  // =====================================================
  //
  // False until the first request succeeds or fails.
  //
  // Used to distinguish:
  //
  // - Not loaded
  // - Initial loading
  // - Successfully loaded
  // - Empty response
  // - Failed request
  //
  // =====================================================

  birthdayUsersLoaded: false,

  // =====================================================
  // BIRTHDAY USERS DATA
  // =====================================================

  birthdayUsers: [],

  birthdayUsersCount: 0,

  // =====================================================
  // BIRTHDAY RESPONSE METADATA
  // =====================================================

  birthdayUsersToday: null,

  birthdayUsersMonth: null,

  birthdayUsersLimit: 0,

  // =====================================================
  // BIRTHDAY ERROR
  // =====================================================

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
        state.users =
          payload.results;

        state.count =
          toNonNegativeInteger(
            payload.count,

            payload.results.length
          );

        state.next =
          payload.next || null;

        state.previous =
          payload.previous || null;

        return;
      }

      // ===============================================
      // SIMPLE ARRAY RESPONSE
      // ===============================================

      if (Array.isArray(payload)) {
        state.users = payload;

        state.count =
          payload.length;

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

      // ===============================================
      // PRESERVE EXISTING USERS LIST BEHAVIOR
      // ===============================================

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
    // Do not clear previously loaded birthday users
    // when a refresh starts.
    //
    // This prevents:
    //
    // - Flickering
    // - Empty card flashing
    // - Community Tree jumping upward
    // - Existing birthday rows disappearing
    //
    // On the first request, birthdayUsersLoaded
    // remains false so HomeSidebar can display
    // the independent loading skeleton.
    //
    // ===================================================

    getBirthdayUsersStart: (state) => {
      state.birthdayUsersLoading = true;

      state.birthdayUsersError = null;
    },

    // ===================================================
    // MONTHLY BIRTHDAY USERS — SUCCESS
    // ===================================================

    getBirthdayUsersSuccess: (
      state,
      action
    ) => {
      // ===============================================
      // NORMALIZE RESPONSE
      // ===============================================

      const payload =
        normalizeBirthdayPayload(
          action.payload
        );

      // ===============================================
      // LOADING STATE
      // ===============================================

      state.birthdayUsersLoading = false;

      state.birthdayUsersLoaded = true;

      // ===============================================
      // CLEAR PREVIOUS ERROR
      // ===============================================

      state.birthdayUsersError = null;

      // ===============================================
      // STORE BIRTHDAY USERS
      // ===============================================
      //
      // Preserve complete backend user objects.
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
      // - turning_age (optional)
      //
      // New fields:
      //
      // - is_me
      // - is_birthday_today
      // - is_upcoming
      // - is_past
      //
      // Do not exclude the authenticated user.
      //
      // Do not sort the results again.
      //
      // Do not change signed days_left values.
      //
      // Display formatting belongs to
      // BirthdayUsersCard and frontend utils.
      //
      // ===============================================

      state.birthdayUsers =
        payload.results;

      // ===============================================
      // STORE RESULT COUNT
      // ===============================================

      state.birthdayUsersCount =
        payload.count;

      // ===============================================
      // STORE SERVER DATE
      // ===============================================

      state.birthdayUsersToday =
        payload.today;

      // ===============================================
      // STORE SERVER MONTH
      // ===============================================

      state.birthdayUsersMonth =
        payload.month;

      // ===============================================
      // STORE REQUEST LIMIT
      // ===============================================

      state.birthdayUsersLimit =
        payload.limit;
    },

    // ===================================================
    // MONTHLY BIRTHDAY USERS — FAILURE
    // ===================================================
    //
    // Preserve previously loaded birthday users.
    //
    // Initial failure:
    //
    // - birthdayUsers remains empty
    // - birthdayUsersLoaded becomes true
    // - birthdayUsersLoading becomes false
    // - birthdayUsersError contains the error
    //
    // Refresh failure:
    //
    // - Existing users remain available
    // - Error state is preserved
    //
    // ===================================================

    getBirthdayUsersFailure: (
      state,
      action
    ) => {
      // ===============================================
      // FINISH LOADING
      // ===============================================

      state.birthdayUsersLoading = false;

      state.birthdayUsersLoaded = true;

      // ===============================================
      // STORE ERROR MESSAGE
      // ===============================================

      state.birthdayUsersError =
        normalizeError(
          action.payload,

          "Tug‘ilgan kunlarni olishda xatolik yuz berdi."
        );

      // ===============================================
      // PRESERVE EXISTING BIRTHDAY DATA
      // ===============================================
      //
      // Do not reset:
      //
      // - birthdayUsers
      // - birthdayUsersCount
      // - birthdayUsersToday
      // - birthdayUsersMonth
      // - birthdayUsersLimit
      //
      // ===============================================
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
  // =====================================================
  // USERS
  // =====================================================

  getUserStart,

  getUserFailure,

  getUserSuccess,

  // =====================================================
  // MONTHLY BIRTHDAY USERS
  // =====================================================

  getBirthdayUsersStart,

  getBirthdayUsersSuccess,

  getBirthdayUsersFailure,

  // =====================================================
  // ERRORS
  // =====================================================

  clearUserErrors,
} = UserSlice.actions;

// =========================================================
// EXPORT REDUCER
// =========================================================

export default UserSlice.reducer;
// src/components/home/sidebar/BirthdayUsersCard.jsx

import React, {
  memo,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  Cake,
} from "lucide-react";

// =========================================================
// USER IMAGE
// =========================================================

import {
  getUserAvatarUrl,
} from "../../../utils/imageUtils";

// =========================================================
// USER NAME UTILS
// =========================================================

import {
  getUserDisplayName,
  getUserUsername,
} from "../../../utils/userDisplayName";

// =========================================================
// BIRTHDAY UTILS
// =========================================================

import {
  getBirthdaySummary,
} from "../../../utils/birthdayUtils";

// =========================================================
// AVATAR FRAME
// =========================================================

import PublicFramedAvatar from "../../ui/PublicFramedAvatar";

// =========================================================
// BIRTHDAY STATES
// =========================================================

import {
  BirthdayLoadingState,
  BirthdayErrorState,
} from "./BirthdayStates";

// =========================================================
// FSOCIETY — COMPACT BIRTHDAY USERS CARD
// =========================================================
//
// Location:
// src/components/home/sidebar/BirthdayUsersCard.jsx
//
// Architecture:
//
// BirthdayUsersCard
// ├── Compact Header
// ├── Birthday User Row
// │   ├── PublicFramedAvatar
// │   ├── Full Name / Username
// │   ├── Birthday Date
// │   ├── Turning Age
// │   └── Birthday Status
// ├── Loading State
// ├── Error State
// └── Compact Empty State
//
// Backend fields:
//
// - id
// - username
// - first_name
// - last_name
// - full_name
// - image_url
// - birthday
// - birthday_day
// - days_left
// - birthday_label
// - turning_age (optional)
// - is_me
// - is_birthday_today
// - is_upcoming
// - is_past
//
// Features:
//
// - Existing compact card design
// - Include current authenticated user
// - Preserve backend ordering
// - Full name or username
// - Real user avatar
// - Equipped profile frame
// - Birthday date (12-may)
// - Signed birthday days
// - Today / tomorrow / upcoming / past
// - Turning age
// - Clickable profile
// - Backend-calculated data priority
// - Frontend utils fallback
// - Existing loading / error handlers
// - Dark / Light mode
// - Responsive design
//
// No additional countdown or special self card.
//
// =========================================================

// =========================================================
// CONFIGURATION
// =========================================================

const BIRTHDAY_TIMEZONE = "Asia/Tashkent";

const EMPTY_USERS = [];

// =========================================================
// HELPERS — SAFE INTEGER
// =========================================================
//
// allowNegative:
//
// false — Age and non-negative values
// true  — Birthday days including past birthdays
//
// =========================================================

const getSafeInteger = (
  value,
  allowNegative = false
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
    return null;
  }

  const number = Number(value);

  if (!Number.isSafeInteger(number)) {
    return null;
  }

  if (
    !allowNegative &&
    number < 0
  ) {
    return null;
  }

  return number;
};

// =========================================================
// HELPERS — CURRENT YEAR
// =========================================================
//
// Match the backend's Asia/Tashkent timezone.
//
// =========================================================

const getCurrentBirthdayYear = () => {
  try {
    const year = new Intl.DateTimeFormat(
      "en-US",
      {
        year: "numeric",

        timeZone: BIRTHDAY_TIMEZONE,
      }
    ).format(
      new Date()
    );

    return Number(year);
  } catch {
    return new Date().getFullYear();
  }
};

// =========================================================
// HELPERS — BIRTH YEAR
// =========================================================
//
// Backend birthday format:
//
// YYYY-MM-DD
//
// Example:
//
// 2004-12-07
//
// =========================================================

const getBirthYear = (birthday) => {
  if (typeof birthday !== "string") {
    return null;
  }

  const match = birthday
    .trim()
    .match(/^(\d{4})-\d{2}-\d{2}$/);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);

  if (
    !Number.isSafeInteger(year) ||
    year < 1
  ) {
    return null;
  }

  return year;
};

// =========================================================
// DAYS LEFT
// =========================================================
//
// Backend values:
//
//  0 — Today
//  1 — Tomorrow
// >1 — Upcoming birthday
// <0 — Birthday already passed
//
// =========================================================

const getDaysLeft = (
  user,
  summary
) => {
  // =====================================================
  // BACKEND IS THE MAIN SOURCE
  // =====================================================

  const backendDays = getSafeInteger(
    user?.days_left,

    true
  );

  if (backendDays !== null) {
    return backendDays;
  }

  // =====================================================
  // BACKEND BIRTHDAY STATUS
  // =====================================================

  if (
    user?.is_birthday_today === true
  ) {
    return 0;
  }

  // =====================================================
  // FRONTEND UTILS FALLBACK
  // =====================================================

  return getSafeInteger(
    summary?.daysRemaining,

    true
  );
};

// =========================================================
// TURNING AGE
// =========================================================

const getBirthdayAge = (
  user,
  summary
) => {
  // =====================================================
  // BACKEND TURNING AGE
  // =====================================================

  const backendAge = getSafeInteger(
    user?.turning_age
  );

  if (backendAge !== null) {
    return backendAge;
  }

  // =====================================================
  // CURRENT YEAR BIRTHDAY AGE
  // =====================================================
  //
  // Monthly birthday users always belong to
  // the current calendar month.
  //
  // Use the current year's birthday age instead
  // of calculating the next year's birthday age
  // when the birthday has already passed.
  //
  // =====================================================

  const birthYear = getBirthYear(
    user?.birthday
  );

  if (birthYear !== null) {
    const currentYear =
      getCurrentBirthdayYear();

    const age =
      currentYear - birthYear;

    const safeAge = getSafeInteger(
      age
    );

    if (safeAge !== null) {
      return safeAge;
    }

    return null;
  }

  // =====================================================
  // FRONTEND UTILS FALLBACK
  // =====================================================

  return getSafeInteger(
    summary?.turningAge
  );
};

// =========================================================
// FORMAT DAYS
// =========================================================

const getDaysLabel = (days) => {
  if (
    days === null ||
    days === undefined ||
    !Number.isSafeInteger(days)
  ) {
    return "—";
  }

  // =====================================================
  // BIRTHDAY TODAY
  // =====================================================

  if (days === 0) {
    return "Bugun!";
  }

  // =====================================================
  // BIRTHDAY TOMORROW
  // =====================================================

  if (days === 1) {
    return "Ertaga";
  }

  // =====================================================
  // PAST BIRTHDAY
  // =====================================================

  if (days < 0) {
    return `${Math.abs(days)} kun oldin`;
  }

  // =====================================================
  // UPCOMING BIRTHDAY
  // =====================================================

  return `${days} kun`;
};

// =========================================================
// FORMAT DAYS TOOLTIP
// =========================================================

const getDaysTooltip = (days) => {
  if (
    days === null ||
    days === undefined ||
    !Number.isSafeInteger(days)
  ) {
    return "Tug‘ilgan kun holati noma’lum";
  }

  if (days === 0) {
    return "Tug‘ilgan kuni bugun";
  }

  if (days === 1) {
    return "Tug‘ilgan kuni ertaga";
  }

  if (days < 0) {
    return (
      `Tug‘ilgan kuni ` +
      `${Math.abs(days)} kun oldin bo‘lgan`
    );
  }

  return `${days} kun qoldi`;
};

// =========================================================
// FORMAT AGE
// =========================================================

const getAgeLabel = (
  age,
  daysLeft
) => {
  if (
    age === null ||
    age === undefined ||
    !Number.isSafeInteger(age) ||
    age < 0
  ) {
    return null;
  }

  // =====================================================
  // UNKNOWN BIRTHDAY STATUS
  // =====================================================

  if (
    daysLeft === null ||
    daysLeft === undefined ||
    !Number.isSafeInteger(daysLeft)
  ) {
    return null;
  }

  // =====================================================
  // TODAY OR PAST BIRTHDAY
  // =====================================================

  if (daysLeft <= 0) {
    return `${age} yoshga to‘ldi`;
  }

  // =====================================================
  // UPCOMING BIRTHDAY
  // =====================================================

  return `${age} yoshga to‘ladi`;
};

// =========================================================
// BIRTHDAY STATUS CLASSES
// =========================================================
//
// Existing color scheme preserved.
//
// =========================================================

const getDaysBadgeClass = (days) => {
  // =====================================================
  // BIRTHDAY TODAY
  // =====================================================

  if (days === 0) {
    return `
      border-pink-400/30
      bg-pink-500/10
      text-pink-700

      dark:border-pink-400/25
      dark:bg-pink-400/10
      dark:text-pink-300
    `;
  }

  // =====================================================
  // BIRTHDAY TOMORROW
  // =====================================================

  if (days === 1) {
    return `
      border-amber-400/30
      bg-amber-500/10
      text-amber-700

      dark:border-amber-400/25
      dark:bg-amber-400/10
      dark:text-amber-300
    `;
  }

  // =====================================================
  // OTHER BIRTHDAYS
  // =====================================================
  //
  // Preserve the original cyan badge design.
  //
  // =====================================================

  return `
    border-cyan-400/20
    bg-cyan-500/[0.07]
    text-cyan-700

    dark:border-cyan-400/20
    dark:bg-cyan-400/[0.07]
    dark:text-cyan-300
  `;
};

// =========================================================
// COMPACT BIRTHDAY USER ROW
// =========================================================

const CompactBirthdayUser = memo(
  function CompactBirthdayUser({
    user,
  }) {
    // ===================================================
    // USER INFORMATION
    // ===================================================

    const username =
      getUserUsername(user);

    const displayName =
      getUserDisplayName(user);

    // ===================================================
    // AVATAR
    // ===================================================
    //
    // Backend image_url has priority.
    //
    // Keep compatibility with existing user.image.
    //
    // ===================================================

    const avatarUrl =
      (
        typeof user?.image_url === "string" &&
        user.image_url.trim()
      )
        ? user.image_url.trim()
        : getUserAvatarUrl(user);

    // ===================================================
    // BIRTHDAY INFORMATION
    // ===================================================

    const summary =
      getBirthdaySummary(user);

    // Birthday date format:
    //
    // "12-may"

    const birthdayDate =
      summary?.dateLabel || "—";

    // ===================================================
    // BIRTHDAY DAYS
    // ===================================================

    const daysLeft =
      getDaysLeft(
        user,
        summary
      );

    // ===================================================
    // TURNING AGE
    // ===================================================

    const turningAge =
      getBirthdayAge(
        user,
        summary
      );

    // ===================================================
    // DISPLAY LABELS
    // ===================================================

    const daysLabel =
      getDaysLabel(
        daysLeft
      );

    const daysTooltip =
      getDaysTooltip(
        daysLeft
      );

    const ageLabel =
      getAgeLabel(
        turningAge,

        daysLeft
      );

    // ===================================================
    // PROFILE URL
    // ===================================================

    const profileUrl = username
      ? `/${encodeURIComponent(username)}/profile`
      : "/users";

    // ===================================================
    // PROFILE TITLE
    // ===================================================

    const profileTitle = username
      ? `${displayName} — @${username}`
      : displayName;

    // ===================================================
    // ACCESSIBILITY LABEL
    // ===================================================

    const accessibilityLabel = [
      displayName,

      birthdayDate,

      ageLabel || "yoshi ko‘rsatilmagan",

      daysTooltip,
    ].join(", ");

    // ===================================================
    // RENDER
    // ===================================================

    return (
      <Link
        to={profileUrl}

        title={profileTitle}

        aria-label={
          accessibilityLabel
        }

        className="
          group/birthday

          flex w-full min-w-0
          items-center gap-2.5

          rounded-xl border
          border-slate-200/70

          bg-white/70

          px-2.5 py-2.5

          transition-[background-color,border-color]
          duration-200

          hover:border-cyan-400/40
          hover:bg-cyan-50/70

          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-cyan-500

          dark:border-white/[0.08]
          dark:bg-white/[0.025]

          dark:hover:border-cyan-400/25
          dark:hover:bg-white/[0.05]

          motion-reduce:transition-none
        "
      >
        {/* =====================================
            AVATAR + EQUIPPED FRAME
        ===================================== */}

        <span
          className="
            relative

            flex h-12 w-12
            shrink-0

            items-center justify-center
          "
        >
          <PublicFramedAvatar
            username={username}

            avatarUrl={avatarUrl}

            displayName={displayName}

            className="h-10 w-10"

            plainClassName="rounded-full"

            showFrame={Boolean(username)}

            loading="lazy"
          />
        </span>

        {/* =====================================
            USER INFORMATION
        ===================================== */}

        <div
          className="
            min-w-0 flex-1
          "
        >
          {/* ===================================
              FULL NAME / USERNAME
          =================================== */}

          <p
            title={displayName}

            className="
              truncate

              text-[12px]
              font-bold
              leading-[17px]

              text-slate-900

              transition-colors
              duration-150

              group-hover/birthday:text-cyan-700

              dark:text-white
              dark:group-hover/birthday:text-cyan-300
            "
          >
            {displayName}
          </p>

          {/* ===================================
              BIRTHDAY DATE
          =================================== */}

          <p
            className="
              mt-0.5

              truncate

              text-[11px]
              font-medium
              leading-[16px]

              text-slate-500
              dark:text-slate-400
            "
          >
            {birthdayDate}
          </p>

          {/* ===================================
              TURNING AGE
          =================================== */}

          {ageLabel && (
            <p
              title={ageLabel}

              className="
                mt-0.5

                text-[10px]
                font-semibold
                leading-[15px]

                text-slate-500
                dark:text-slate-400
              "
            >
              {ageLabel}
            </p>
          )}
        </div>

        {/* =====================================
            BIRTHDAY STATUS
        ===================================== */}

        <span
          title={daysTooltip}

          className={`
            inline-flex
            shrink-0

            items-center
            justify-center

            rounded-lg border

            px-2 py-1.5

            text-[10px]
            font-bold
            tabular-nums
            whitespace-nowrap

            ${getDaysBadgeClass(daysLeft)}
          `}
        >
          {daysLabel}
        </span>
      </Link>
    );
  }
);

// =========================================================
// COMPACT EMPTY STATE
// =========================================================

const CompactBirthdayEmpty = memo(
  function CompactBirthdayEmpty() {
    return (
      <div
        className="
          flex min-h-[88px]

          flex-col
          items-center
          justify-center

          rounded-xl border
          border-dashed
          border-slate-200

          bg-slate-50/50

          px-3 py-4
          text-center

          dark:border-white/10
          dark:bg-white/[0.025]
        "
      >
        <Cake
          size={20}

          strokeWidth={1.8}

          className="
            mb-2

            text-pink-500
            dark:text-pink-300
          "

          aria-hidden="true"
        />

        <p
          className="
            text-[12px]
            font-semibold

            text-slate-700
            dark:text-slate-300
          "
        >
          Bu oy tug‘ilgan kun yo‘q
        </p>
      </div>
    );
  }
);

// =========================================================
// MAIN BIRTHDAY USERS CARD
// =========================================================

function BirthdayUsersCard({
  users = EMPTY_USERS,

  loading = false,

  error = null,

  onRetry,
}) {
  // =====================================================
  // SAFE USER DATA
  // =====================================================
  //
  // Remove invalid objects only.
  //
  // Never exclude the current authenticated user.
  //
  // Preserve backend ordering.
  //
  // The backend places the current user's birthday
  // first when it belongs to the current month.
  //
  // =====================================================

  const safeUsers = Array.isArray(users)
    ? users.filter(
        (user) =>
          user &&
          typeof user === "object" &&
          !Array.isArray(user)
      )
    : EMPTY_USERS;

  // =====================================================
  // DISPLAY STATES
  // =====================================================

  const hasUsers =
    safeUsers.length > 0;

  // =====================================================
  // LOADING STATE
  // =====================================================
  //
  // Preserve existing users while a refresh
  // is running.
  //
  // =====================================================

  const showLoading =
    loading &&
    !hasUsers;

  // =====================================================
  // ERROR STATE
  // =====================================================
  //
  // Show the error only when no user data exists.
  //
  // =====================================================

  const showError =
    Boolean(error) &&
    !hasUsers &&
    !loading;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <section
      data-testid="birthday-users-card"

      aria-label="Tug‘ilgan kuni yaqin foydalanuvchilar"

      aria-busy={showLoading}

      className="
        w-full min-w-0

        overflow-hidden
        rounded-2xl

        border border-[#dce5f0]

        bg-[#f9fbff]

        shadow-[0_8px_24px_rgba(30,41,59,0.05)]

        dark:border-white/10
        dark:bg-[#0d1117]

        dark:shadow-[0_8px_24px_rgba(0,0,0,0.15)]
      "
    >
      {/* =====================================
          COMPACT HEADER
      ===================================== */}

      <div
        className="
          flex items-center
          justify-between

          gap-3

          border-b
          border-[#e1e8f2]

          px-3.5 py-3

          dark:border-white/10
        "
      >
        <h3
          className="
            min-w-0

            text-[13px]
            font-bold

            text-slate-900
            dark:text-white
          "
        >
          Tug‘ilgan kuni yaqinlar
        </h3>

        <Cake
          size={17}

          strokeWidth={2}

          className="
            shrink-0

            text-pink-500
            dark:text-pink-300
          "

          aria-hidden="true"
        />
      </div>

      {/* =====================================
          BODY
      ===================================== */}

      <div
        className="
          min-w-0
          p-2.5
        "
      >
        {/* ===================================
            LOADING STATE
        =================================== */}

        {showLoading ? (
          <BirthdayLoadingState />

        ) : showError ? (
          /* =================================
              ERROR + RETRY
          ================================= */

          <BirthdayErrorState
            error={error}

            onRetry={onRetry}
          />

        ) : hasUsers ? (
          /* =================================
              BIRTHDAY USER LIST
          ================================= */
          /*
            Render all valid birthday users.

            The current authenticated user uses
            the exact same compact row component.

            No special design.
            No special animation.
            No countdown.
            No frontend sorting.
          */

          <div
            className="
              min-w-0
              space-y-2
            "
          >
            {safeUsers.map(
              (user, index) => (
                <CompactBirthdayUser
                  key={
                    user.id ??
                    user.username ??
                    index
                  }

                  user={user}
                />
              )
            )}
          </div>

        ) : (
          /* =================================
              EMPTY STATE
          ================================= */

          <CompactBirthdayEmpty />
        )}
      </div>
    </section>
  );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(
  BirthdayUsersCard
);
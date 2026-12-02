
﻿// =========================================================
// FSOCIETY — USER DISPLAY NAME UTILITIES
// =========================================================
//
// Location:
// src/utils/userDisplayName.js
//
// Priority:
//
// 1. First name + Last name
// 2. Full name
// 3. Available first/last name
// 4. @username
// 5. Foydalanuvchi
//
// =========================================================

const cleanText = (value) => {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/\s+/g, " ");
};

// =========================================================
// USERNAME
// =========================================================

export function getUserUsername(user) {
  if (!user || typeof user !== "object") {
    return "";
  }

  const username = cleanText(user.username);

  return username.replace(/^@+/, "");
}

// =========================================================
// FULL NAME
// =========================================================

export function getUserFullName(user) {
  if (!user || typeof user !== "object") {
    return "";
  }

  const firstName = cleanText(
    user.first_name ??
    user.firstName ??
    user.name
  );

  const lastName = cleanText(
    user.last_name ??
    user.lastName ??
    user.surname ??
    user.family_name
  );

  if (firstName && lastName) {
    return `${firstName} ${lastName}`;
  }

  const fullName = cleanText(
    user.full_name ??
    user.fullName ??
    user.display_name
  );

  if (fullName) {
    return fullName;
  }

  return [firstName, lastName]
    .filter(Boolean)
    .join(" ");
}

// =========================================================
// DISPLAY NAME
// =========================================================

export function getUserDisplayName(user) {
  const fullName = getUserFullName(user);

  if (fullName) {
    return fullName;
  }

  const username = getUserUsername(user);

  if (username) {
    return `@${username}`;
  }

  return "Foydalanuvchi";
}

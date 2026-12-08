
// src/utils/authReturnPath.js

// =========================================================
// FSOCIETY — SMART AUTH RETURN PATH
// =========================================================

const STORAGE_KEY = "fsociety:auth-return:v1";

const MAX_AGE = 30 * 60 * 1000;

const SLUG = /^[a-zA-Z0-9_-]{1,180}$/;

const ID = /^[1-9][0-9]{0,18}$/;

const MAX_ID = "9223372036854775807";

// =========================================================
// RESOURCE VALIDATION
// =========================================================

const validSlug = (value) =>
    SLUG.test(value) &&
    value.toLowerCase() !== "mentor";

const validId = (value) =>
    ID.test(value) &&
    (
        value.length < 19 ||
        value <= MAX_ID
    );

// =========================================================
// SAFE RETURN PATH
// =========================================================

export function normalizeAuthReturnPath(value) {
    if (
        typeof value !== "string" ||
        value.length > 256 ||
        !/^\/[a-zA-Z0-9_/-]+$/.test(value) ||
        value.trim() !== value
    ) {
        return null;
    }

    const path = value.endsWith("/")
        ? value.slice(0, -1)
        : value;

    const parts = path.split("/").slice(1);

    if (parts[0] !== "assignments") {
        return null;
    }

    // Assignments catalog.

    if (parts.length === 1) {
        return path;
    }

    // =====================================================
    // MENTOR ROUTES
    // =====================================================

    if (parts[1] === "mentor") {
        // Mentor Control Center.

        if (parts.length === 2) {
            return path;
        }

        // Create assignment and submissions queue.

        if (
            parts.length === 3 &&
            ["create", "submissions"].includes(parts[2])
        ) {
            return path;
        }

        // Mentor submission review and assignment edit.

        if (
            parts.length === 4 &&
            (
                (
                    parts[2] === "submissions" &&
                    validId(parts[3])
                ) ||
                (
                    validSlug(parts[2]) &&
                    parts[3] === "edit"
                )
            )
        ) {
            return path;
        }

        return null;
    }

    // =====================================================
    // STUDENT ROUTES
    // =====================================================

    if (
        validSlug(parts[1]) &&
        (
            parts.length === 2 ||
            (
                parts.length === 3 &&
                parts[2] === "workspace"
            )
        )
    ) {
        return path;
    }

    return null;
}

// =========================================================
// READ NEXT QUERY PARAMETER
// =========================================================

export function getAuthReturnPath(search) {
    if (typeof search !== "string") {
        return null;
    }

    const values = new URLSearchParams(search)
        .getAll("next");

    // Reject ambiguous duplicate next parameters.

    return values.length === 1
        ? normalizeAuthReturnPath(values[0])
        : null;
}

// =========================================================
// BUILD LOGIN OR REGISTER URL
// =========================================================

export function buildAuthPageUrl(page, returnPath) {
    const authPage = page === "/register"
        ? "/register"
        : "/login";

    const path = normalizeAuthReturnPath(returnPath);

    if (!path) {
        return authPage;
    }

    const params = new URLSearchParams({
        next: path,
    });

    return `${authPage}?${params}`;
}

// =========================================================
// CLEAR OAUTH RETURN PATH
// =========================================================

export function clearOAuthReturnPath() {
    try {
        window.sessionStorage.removeItem(
            STORAGE_KEY
        );
    } catch {
        // Storage unavailable.
    }
}

// =========================================================
// SAVE OAUTH RETURN PATH
// =========================================================

export function saveOAuthReturnPath(value) {
    // Remove any previous OAuth destination.

    clearOAuthReturnPath();

    const path = normalizeAuthReturnPath(value);

    if (!path) {
        return false;
    }

    try {
        window.sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                path,
                createdAt: Date.now(),
            })
        );

        return true;

    } catch {
        return false;
    }
}

// =========================================================
// READ OAUTH RETURN PATH
// =========================================================

export function readOAuthReturnPath() {
    try {
        const raw = window.sessionStorage.getItem(
            STORAGE_KEY
        );

        if (!raw) {
            return null;
        }

        const record = JSON.parse(raw);

        const age = Date.now() - record?.createdAt;

        const path = normalizeAuthReturnPath(
            record?.path
        );

        if (
            !path ||
            !Number.isSafeInteger(record?.createdAt) ||
            age < 0 ||
            age >= MAX_AGE
        ) {
            clearOAuthReturnPath();

            return null;
        }

        return path;

    } catch {
        clearOAuthReturnPath();

        return null;
    }
}

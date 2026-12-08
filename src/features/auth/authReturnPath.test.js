
// src/features/auth/authReturnPath.test.js

import {
    normalizeAuthReturnPath,
    getAuthReturnPath,
    buildAuthPageUrl,
    saveOAuthReturnPath,
    readOAuthReturnPath,
    clearOAuthReturnPath,
} from "../../utils/authReturnPath";

// =========================================================
// FSOCIETY — AUTH RETURN PATH TESTS
// =========================================================

const ASSIGNMENT_PATH =
    "/assignments/python-mini-bankomat-123abc";

const MENTOR_PATH =
    "/assignments/mentor/submissions/15";

const STORAGE_KEY =
    "fsociety:auth-return:v1";

beforeEach(() => {
    clearOAuthReturnPath();
});

afterEach(() => {
    clearOAuthReturnPath();

    jest.restoreAllMocks();
});

// =========================================================
// VALID ROUTES
// =========================================================

describe("Safe auth return paths", () => {
    test.each([
        "/assignments",
        ASSIGNMENT_PATH,
        `${ASSIGNMENT_PATH}/workspace`,
        "/assignments/mentor",
        "/assignments/mentor/create",
        "/assignments/mentor/submissions",
        MENTOR_PATH,
        "/assignments/mentor/python-test/edit",
    ])("accepts internal route %s", (path) => {
        expect(
            normalizeAuthReturnPath(path)
        ).toBe(path);
    });

    test("normalizes trailing slash", () => {
        expect(
            normalizeAuthReturnPath(
                `${ASSIGNMENT_PATH}/`
            )
        ).toBe(ASSIGNMENT_PATH);
    });
});

// =========================================================
// OPEN REDIRECT PROTECTION
// =========================================================

describe("Unsafe auth return paths", () => {
    test.each([
        null,
        undefined,
        true,
        123,
        [],
        {},
        "",
        "/",
        "/login",
        "/register",
        "/callback/google",
        "https://evil.example.com",
        "//evil.example.com",
        "javascript:alert(1)",
        "/\\evil.example.com",
        "/assignments/../login",
        "/assignments/%2Fadmin",
        "/assignments/python\n",
        "/assignments//",
        "/assignments/MENTOR",
        "/assignments/mentor/submissions/0",
        "/assignments/mentor/submissions/-1",
        "/assignments/mentor/submissions/01",
        "/assignments/mentor/submissions/15/extra",
        "/assignments/mentor/submissions/9223372036854775808",
        "/assignments/python?redirect=evil",
        "/assignments/python#fragment",
        `/assignments/${"a".repeat(181)}`,
    ])("rejects unsafe path %p", (path) => {
        expect(
            normalizeAuthReturnPath(path)
        ).toBeNull();
    });
});

// =========================================================
// LOGIN AND REGISTER LINKS
// =========================================================

describe("Auth page URL builder", () => {
    test("preserves assignment path through login URL", () => {
        const url = buildAuthPageUrl(
            "/login",
            ASSIGNMENT_PATH
        );

        expect(url).toBe(
            `/login?next=${encodeURIComponent(ASSIGNMENT_PATH)}`
        );

        expect(
            getAuthReturnPath(
                url.split("?")[1]
            )
        ).toBe(ASSIGNMENT_PATH);
    });

    test("preserves return path during registration", () => {
        const url = buildAuthPageUrl(
            "/register",
            ASSIGNMENT_PATH
        );

        expect(url).toBe(
            `/register?next=${encodeURIComponent(ASSIGNMENT_PATH)}`
        );
    });

    test("preserves mentor review destination", () => {
        const url = buildAuthPageUrl(
            "/login",
            MENTOR_PATH
        );

        expect(
            getAuthReturnPath(
                url.split("?")[1]
            )
        ).toBe(MENTOR_PATH);
    });

    test("ordinary login has no next parameter", () => {
        expect(
            buildAuthPageUrl("/login", null)
        ).toBe("/login");
    });

    test("ordinary registration has no next parameter", () => {
        expect(
            buildAuthPageUrl("/register", null)
        ).toBe("/register");
    });

    test("rejects external destination", () => {
        expect(
            buildAuthPageUrl(
                "/login",
                "https://evil.example.com"
            )
        ).toBe("/login");
    });

    test("rejects arbitrary auth page", () => {
        expect(
            buildAuthPageUrl(
                "https://evil.example.com",
                null
            )
        ).toBe("/login");
    });

    test("rejects duplicate next parameters", () => {
        expect(
            getAuthReturnPath(
                "?next=%2Fassignments&next=%2Fassignments%2Fpython"
            )
        ).toBeNull();
    });

    test("missing next parameter returns null", () => {
        expect(
            getAuthReturnPath("?page=1")
        ).toBeNull();
    });

    test("encoded external destination is rejected", () => {
        expect(
            getAuthReturnPath(
                "?next=https%3A%2F%2Fevil.example.com"
            )
        ).toBeNull();
    });
});

// =========================================================
// OAUTH STORAGE
// =========================================================

describe("OAuth return path storage", () => {
    test("stores and restores assignment destination", () => {
        expect(
            saveOAuthReturnPath(ASSIGNMENT_PATH)
        ).toBe(true);

        expect(
            readOAuthReturnPath()
        ).toBe(ASSIGNMENT_PATH);
    });

    test("stores mentor review destination", () => {
        saveOAuthReturnPath(MENTOR_PATH);

        expect(
            readOAuthReturnPath()
        ).toBe(MENTOR_PATH);
    });

    test("clears completed OAuth destination", () => {
        saveOAuthReturnPath(ASSIGNMENT_PATH);

        clearOAuthReturnPath();

        expect(
            readOAuthReturnPath()
        ).toBeNull();
    });

    test("new OAuth request replaces old destination", () => {
        saveOAuthReturnPath(ASSIGNMENT_PATH);

        saveOAuthReturnPath(MENTOR_PATH);

        expect(
            readOAuthReturnPath()
        ).toBe(MENTOR_PATH);
    });

    test("ordinary OAuth removes stale destination", () => {
        saveOAuthReturnPath(ASSIGNMENT_PATH);

        saveOAuthReturnPath(null);

        expect(
            readOAuthReturnPath()
        ).toBeNull();
    });

    test("external OAuth destination is rejected", () => {
        expect(
            saveOAuthReturnPath(
                "https://evil.example.com"
            )
        ).toBe(false);

        expect(
            readOAuthReturnPath()
        ).toBeNull();
    });

    test("expired OAuth destination is removed", () => {
        const now = Date.now();

        jest.spyOn(Date, "now")
            .mockReturnValue(now);

        saveOAuthReturnPath(ASSIGNMENT_PATH);

        Date.now.mockReturnValue(
            now + 30 * 60 * 1000
        );

        expect(
            readOAuthReturnPath()
        ).toBeNull();

        expect(
            window.sessionStorage.getItem(
                STORAGE_KEY
            )
        ).toBeNull();
    });

    test("rejects timestamps from the future", () => {
        window.sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                path: ASSIGNMENT_PATH,
                createdAt: Date.now() + 60000,
            })
        );

        expect(
            readOAuthReturnPath()
        ).toBeNull();
    });

    test("rejects corrupted storage", () => {
        window.sessionStorage.setItem(
            STORAGE_KEY,
            "{invalid-json"
        );

        expect(
            readOAuthReturnPath()
        ).toBeNull();
    });

    test("validates stored destination again", () => {
        window.sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                path: "//evil.example.com",
                createdAt: Date.now(),
            })
        );

        expect(
            readOAuthReturnPath()
        ).toBeNull();
    });
});

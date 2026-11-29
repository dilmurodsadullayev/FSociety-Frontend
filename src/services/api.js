
import axios from "axios";

import { API_URL } from "./config";

// =========================================================
// FSOCIETY — AXIOS API CLIENT
// =========================================================
//
// Features:
// - Django / DRF API
// - HttpOnly JWT cookie authentication
// - Cross-site CSRF token bootstrap
// - Single-flight CSRF requests
// - Automatic CSRF headers
// - FormData compatibility
// - Automatic JWT refresh
// - Single-flight JWT refresh
// - Concurrent 401 handling
// - Retry original request once
// - Safe logout notifications
// - OAuth / Login / Register exclusions
// - No logout for temporary network errors
//
// =========================================================


// =========================================================
// API CONFIGURATION
// =========================================================

const normalizeBaseURL = (url) => {
  if (!url) {
    return "/api";
  }

  const normalized = String(url)
    .trim()
    .replace(/\/+$/, "");

  return normalized || "/api";
};

const BASE_URL = normalizeBaseURL(API_URL);


// =========================================================
// AXIOS OPTIONS
// =========================================================
//
// IMPORTANT:
//
// Django CSRF cookie belongs to the backend
// domain, not the frontend domain.
//
// Therefore Axios cannot reliably read it
// from document.cookie when the domains differ.
//
// We obtain the CSRF token from Django's
// GET /api/csrf/ endpoint instead.
//
// Do not set global Content-Type.
// FormData must retain its multipart boundary.
//
// =========================================================

const AXIOS_OPTIONS = {
  baseURL: BASE_URL,

  withCredentials: true,

  xsrfCookieName: "csrftoken",

  xsrfHeaderName: "X-CSRFToken",

  // CSRF header is added explicitly below.
  // Do not overwrite it using a frontend cookie.
  withXSRFToken: false,
};


// =========================================================
// MAIN API INSTANCE
// =========================================================

const instance = axios.create(
  AXIOS_OPTIONS
);


// =========================================================
// JWT REFRESH CLIENT
// =========================================================
//
// Separate instance prevents recursive
// response interceptor execution.
//
// =========================================================

const refreshClient = axios.create(
  AXIOS_OPTIONS
);


// =========================================================
// CSRF CLIENT
// =========================================================
//
// Separate instance without interceptors.
//
// GET /api/csrf/:
// - Django generates a CSRF token
// - Django sets csrftoken cookie
// - JSON response contains csrfToken
//
// Browser must allow the backend cookie.
// A CSRF header cannot replace the cookie.
//
// =========================================================

const csrfClient = axios.create(
  AXIOS_OPTIONS
);


// =========================================================
// CSRF STATE
// =========================================================

let csrfToken = null;

let csrfPromise = null;


// =========================================================
// CLEAR CSRF TOKEN
// =========================================================

const clearCsrfToken = () => {
  csrfToken = null;
};


// =========================================================
// GET CSRF TOKEN
// =========================================================
//
// Only one CSRF request runs at a time.
//
// Concurrent POST requests reuse the
// same pending CSRF promise.
//
// =========================================================

const getCsrfToken = () => {
  if (csrfToken) {
    return Promise.resolve(csrfToken);
  }

  if (csrfPromise) {
    return csrfPromise;
  }

  csrfPromise = csrfClient
    .get("/csrf/")
    .then(({ data }) => {
      const token = data?.csrfToken;

      if (
        typeof token !== "string" ||
        !token.trim()
      ) {
        throw new Error(
          "Django CSRF endpoint token qaytarmadi."
        );
      }

      csrfToken = token;

      return token;
    })
    .finally(() => {
      csrfPromise = null;
    });

  return csrfPromise;
};


// =========================================================
// UNSAFE HTTP METHODS
// =========================================================
//
// GET, HEAD and OPTIONS do not modify data.
//
// POST, PUT, PATCH and DELETE require
// a valid CSRF token.
//
// =========================================================

const isUnsafeMethod = (method) =>
  ![
    "get",
    "head",
    "options",
    "trace",
  ].includes(
    String(method || "get").toLowerCase()
  );


// =========================================================
// BACKEND REQUEST VALIDATION
// =========================================================
//
// Never attach our CSRF token to an unrelated
// third-party origin.
//
// =========================================================

const isBackendRequest = (config) => {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const expectedOrigin = new URL(
      BASE_URL,
      window.location.origin
    ).origin;

    const requestBaseOrigin = new URL(
      config.baseURL || BASE_URL,
      window.location.origin
    ).origin;

    if (
      requestBaseOrigin !== expectedOrigin
    ) {
      return false;
    }

    const url = String(
      config.url || ""
    );

    if (url.startsWith("//")) {
      return false;
    }

    if (
      /^[a-z][a-z\d+.-]*:\/\//i.test(url)
    ) {
      return (
        new URL(url).origin ===
        expectedOrigin
      );
    }

    return true;
  } catch {
    return false;
  }
};


// =========================================================
// AUTH ENDPOINTS
// =========================================================

const AUTH_ENDPOINTS = [
  "/users/login/",
  "/users/register/",
  "/users/logout/",
  "/users/token/refresh/",
  "/users/auth/google/",
  "/users/auth/github/",
];


// =========================================================
// LOGIN SUCCESS ENDPOINTS
// =========================================================

const AUTH_SUCCESS_ENDPOINTS = [
  "/users/login/",
  "/users/register/",
  "/users/auth/google/",
  "/users/auth/github/",
];


// =========================================================
// GET REQUEST PATH
// =========================================================
//
// Supports:
// /users/login/
// /api/users/login/
// https://backend.example/api/users/login/
//
// =========================================================

const getRequestPath = (url = "") => {
  try {
    const parsed = new URL(
      String(url || ""),
      "http://fsociety.local"
    );

    const path = parsed.pathname;

    return path.endsWith("/")
      ? path
      : `${path}/`;
  } catch {
    const path = String(url || "")
      .split("?")[0]
      .split("#")[0];

    return path.endsWith("/")
      ? path
      : `${path}/`;
  }
};


// =========================================================
// MATCH ENDPOINT
// =========================================================

const matchesEndpoint = (
  url,
  endpoints
) => {
  const path = getRequestPath(url);

  return endpoints.some(
    (endpoint) =>
      path.endsWith(endpoint)
  );
};


// =========================================================
// AUTH ENDPOINT CHECK
// =========================================================

const isAuthEndpoint = (url) =>
  matchesEndpoint(
    url,
    AUTH_ENDPOINTS
  );


// =========================================================
// AUTH SUCCESS CHECK
// =========================================================

const isAuthSuccessEndpoint = (url) =>
  matchesEndpoint(
    url,
    AUTH_SUCCESS_ENDPOINTS
  );


// =========================================================
// JWT REFRESH STATE
// =========================================================
//
// refreshPromise:
// Prevent multiple concurrent refresh calls.
//
// authRevision:
// Detect stale 401 responses.
//
// sessionInvalidated:
// Avoid repeated refresh attempts after
// confirmed session expiration.
//
// =========================================================

let refreshPromise = null;

let authRevision = 0;

let sessionInvalidated = false;


// =========================================================
// PREPARE REQUEST
// =========================================================
//
// Called before a request is sent.
//
// 1. Preserve auth revision.
// 2. Skip CSRF for safe methods.
// 3. Verify request origin.
// 4. Obtain CSRF token.
// 5. Add X-CSRFToken header.
//
// =========================================================

const prepareRequest = async (config) => {
  // ================================================
  // AUTH REVISION
  // ================================================

  if (
    config._authRevision === undefined
  ) {
    config._authRevision = authRevision;
  }

  // ================================================
  // SAFE REQUEST
  // ================================================

  if (!isUnsafeMethod(config.method)) {
    return config;
  }

  // ================================================
  // BACKEND ORIGIN
  // ================================================

  if (!isBackendRequest(config)) {
    return config;
  }

  // ================================================
  // CSRF TOKEN
  // ================================================

  const token = await getCsrfToken();

  // ================================================
  // ATTACH HEADER
  // ================================================

  if (!config.headers) {
    config.headers = {};
  }

  if (
    typeof config.headers.set ===
    "function"
  ) {
    config.headers.set(
      "X-CSRFToken",
      token
    );
  } else {
    config.headers["X-CSRFToken"] =
      token;
  }

  return config;
};


// =========================================================
// AUTH STORAGE CLEANUP
// =========================================================
//
// Do not clear unrelated application storage.
//
// =========================================================

const clearLegacyAuthStorage = () => {
  if (
    typeof window === "undefined"
  ) {
    return;
  }

  const authKeys = [
    "user",
    "isLoggedIn",
    "access",
    "refresh",
    "access_token",
    "refresh_token",
    "token",
  ];

  const storages = [
    window.localStorage,
    window.sessionStorage,
  ];

  for (const storage of storages) {
    try {
      for (const key of authKeys) {
        storage.removeItem(key);
      }
    } catch {
      // Browser storage may be blocked.
    }
  }
};


// =========================================================
// NOTIFY SESSION EXPIRED
// =========================================================
//
// App.js listens for "auth:logout".
//
// Redux and WebSocket cleanup are handled
// by the application's existing listeners.
//
// =========================================================

const notifySessionExpired = () => {
  if (sessionInvalidated) {
    return;
  }

  sessionInvalidated = true;

  ++authRevision;

  clearLegacyAuthStorage();

  clearCsrfToken();

  if (
    typeof window !== "undefined"
  ) {
    window.dispatchEvent(
      new Event("auth:logout")
    );
  }
};


// =========================================================
// REFRESH FAILURE CLASSIFICATION
// =========================================================
//
// Only confirmed invalid sessions trigger
// application logout.
//
// Network errors and 5xx responses must
// not invalidate the current session.
//
// HTTP 403 can indicate a CSRF failure;
// do not interpret it as session expiration.
//
// =========================================================

const isInvalidRefreshSession = (
  error
) => {
  const status =
    error?.response?.status;

  return (
    status === 400 ||
    status === 401
  );
};


// =========================================================
// REFRESH JWT SESSION
// =========================================================
//
// Only one refresh request at a time.
//
// The refresh client uses the same
// CSRF preparation interceptor.
//
// =========================================================

const refreshSession = () => {
  if (sessionInvalidated) {
    return Promise.reject(
      new Error(
        "Autentifikatsiya sessiyasi tugagan."
      )
    );
  }

  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = refreshClient
    .post(
      "/users/token/refresh/",
      {}
    )
    .then((response) => {
      ++authRevision;

      sessionInvalidated = false;

      return response;
    })
    .catch((error) => {
      if (
        isInvalidRefreshSession(error)
      ) {
        notifySessionExpired();
      }

      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};


// =========================================================
// MAIN REQUEST INTERCEPTOR
// =========================================================
//
// Applies to:
// - POST
// - PUT
// - PATCH
// - DELETE
//
// Does not modify request payloads
// or multipart Content-Type.
//
// =========================================================

instance.interceptors.request.use(
  prepareRequest,

  (error) =>
    Promise.reject(error)
);


// =========================================================
// REFRESH REQUEST INTERCEPTOR
// =========================================================
//
// JWT refresh also uses a POST request.
//
// =========================================================

refreshClient.interceptors.request.use(
  prepareRequest,

  (error) =>
    Promise.reject(error)
);


// =========================================================
// MAIN RESPONSE INTERCEPTOR
// =========================================================

instance.interceptors.response.use(
  // =====================================================
  // SUCCESS
  // =====================================================

  (response) => {
    const url =
      response?.config?.url || "";

    // ================================================
    // LOGIN / REGISTER / OAUTH SUCCESS
    // ================================================

    if (
      isAuthSuccessEndpoint(url)
    ) {
      sessionInvalidated = false;

      // Django may rotate the CSRF secret on login.
      // Fetch a fresh token for the next unsafe call.
      clearCsrfToken();

      ++authRevision;
    }

    // ================================================
    // LOGOUT SUCCESS
    // ================================================

    if (
      matchesEndpoint(
        url,
        ["/users/logout/"]
      )
    ) {
      sessionInvalidated = true;

      clearCsrfToken();

      ++authRevision;
    }

    return response;
  },

  // =====================================================
  // ERROR
  // =====================================================

  async (error) => {
    const originalRequest =
      error?.config;

    const status =
      error?.response?.status;

    const url =
      originalRequest?.url || "";

    // ================================================
    // MISSING REQUEST CONFIG
    // ================================================

    if (!originalRequest) {
      return Promise.reject(error);
    }

    // ================================================
    // ONLY HANDLE HTTP 401
    // ================================================

    if (status !== 401) {
      return Promise.reject(error);
    }

    // ================================================
    // SKIP AUTH ENDPOINTS
    // ================================================

    if (
      isAuthEndpoint(url)
    ) {
      return Promise.reject(error);
    }

    // ================================================
    // EXPLICIT OPT-OUT
    // ================================================

    if (
      originalRequest.skipAuthRefresh ===
      true
    ) {
      return Promise.reject(error);
    }

    // ================================================
    // DO NOT RETRY TWICE
    // ================================================

    if (
      originalRequest._retry ===
      true
    ) {
      return Promise.reject(error);
    }

    // ================================================
    // INVALIDATED SESSION
    // ================================================

    if (sessionInvalidated) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // ================================================
    // HANDLE STALE 401
    // ================================================

    const requestRevision =
      originalRequest._authRevision ??
      authRevision;

    if (
      requestRevision < authRevision
    ) {
      return instance(
        originalRequest
      );
    }

    // ================================================
    // REFRESH ACCESS TOKEN
    // ================================================

    try {
      await refreshSession();

      // Axios sends HttpOnly cookies
      // because withCredentials is enabled.

      return instance(
        originalRequest
      );
    } catch (refreshError) {
      // Preserve error information.
      // Do not clear auth on network errors.

      return Promise.reject(
        refreshError
      );
    }
  }
);


// =========================================================
// EXPORT
// =========================================================

export default instance;


 // src/features/communityTree/api/communityTreeApi.js

 // =========================================================
 // FSOCIETY — COMMUNITY TREE API
 // =========================================================
 // Configured Axios instance can be passed as `client`.
 // Without it, same-origin fetch() + cookie/CSRF is used.
 // Never put JWT tokens into localStorage here.
 // =========================================================

 const DEFAULT_PREFIX = "/api/community-tree";

 export class CommunityTreeApiError extends Error {
   constructor(message, status = 0, details = null) {
     super(message);
     this.name = "CommunityTreeApiError";
     this.status = status;
     this.details = details;
   }
 }

 function getErrorMessage(data, fallback = "So‘rovni bajarib bo‘lmadi.") {
   if (typeof data === "string" && data.trim()) return data;
   if (!data || typeof data !== "object") return fallback;

   if (typeof data.detail === "string") return data.detail;
   if (typeof data.message === "string") return data.message;

   const first = Object.values(data).find((value) => value != null);
   if (Array.isArray(first) && first.length) return String(first[0]);
   if (typeof first === "string") return first;
   return fallback;
 }

 function getCsrfToken() {
   if (typeof document === "undefined") return "";
   const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
   if (!match) return "";
   try {
     return decodeURIComponent(match[1]);
   } catch {
     return match[1];
   }
 }

 function toEventPath(prefix, slug, suffix = "") {
   if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(slug || ""))) {
     throw new CommunityTreeApiError("Noto‘g‘ri tadbir identifikatori.", 400);
   }
   const cleanPrefix = String(prefix).replace(/\/+$/, "");
   return `${cleanPrefix}/${encodeURIComponent(slug)}/${suffix}`;
 }

 function appendQuery(path, query = {}) {
   const params = new URLSearchParams();
   for (const [key, value] of Object.entries(query)) {
     if (value !== undefined && value !== null && value !== "") {
       params.set(key, String(value));
     }
   }
   const qs = params.toString();
   return qs ? `${path}?${qs}` : path;
 }

 export function createCommunityTreeApi({
   client = null,
   baseURL = "",
   apiPrefix = DEFAULT_PREFIX,
 } = {}) {
   const base = String(baseURL).replace(/\/+$/, "");

   async function request(path, { method = "GET", body, signal } = {}) {
     if (client && typeof client.request === "function") {
       try {
         const response = await client.request({
           url: path,
           method,
           ...(body !== undefined ? { data: body } : {}),
           signal,
         });
         return response.data;
       } catch (error) {
         if (signal?.aborted || error?.name === "CanceledError") throw error;
         const details = error?.response?.data;
         throw new CommunityTreeApiError(
           getErrorMessage(details, error?.message),
           error?.response?.status || 0,
           details || null
         );
       }
     }

     const headers = { Accept: "application/json" };
     if (body !== undefined) headers["Content-Type"] = "application/json";

     if (method !== "GET" && method !== "HEAD") {
       const csrf = getCsrfToken();
       if (csrf) headers["X-CSRFToken"] = csrf;
     }

     let response;
     try {
       response = await fetch(`${base}${path}`, {
         method,
         headers,
         credentials: "include",
         ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
         signal,
       });
     } catch (error) {
       if (error?.name === "AbortError") throw error;
       throw new CommunityTreeApiError(
         "Server bilan bog‘lanib bo‘lmadi. Internet yoki API manzilini tekshiring."
       );
     }

     const contentType = response.headers.get("content-type") || "";
     let data = null;
     if (contentType.includes("application/json")) {
       try {
         data = await response.json();
       } catch {
         data = null;
       }
     }

     if (!response.ok) {
       throw new CommunityTreeApiError(
         getErrorMessage(data, `Server xatosi (${response.status}).`),
         response.status,
         data
       );
     }

     if (data === null) {
       throw new CommunityTreeApiError(
         "API JSON javob qaytarmadi. Frontend proxy yoki API manzilini tekshiring.",
         response.status
       );
     }

     return data;
   }

   return {
     getTree(slug, { signal } = {}) {
       return request(toEventPath(apiPrefix, slug), { signal });
     },

     listOrnaments(slug, { page = 1, pageSize = 48, signal } = {}) {
       const url = appendQuery(toEventPath(apiPrefix, slug, "ornaments/"), {
         page: Math.max(1, Number(page) || 1),
         page_size: Math.min(60, Math.max(1, Number(pageSize) || 48)),
       });
       return request(url, { signal });
     },

     getMine(slug, { signal } = {}) {
       return request(toEventPath(apiPrefix, slug, "mine/"), { signal });
     },

     createMine(slug, payload, { signal } = {}) {
       return request(toEventPath(apiPrefix, slug, "mine/"), {
         method: "POST",
         body: payload,
         signal,
       });
     },

     updateMine(slug, payload, { signal } = {}) {
       return request(toEventPath(apiPrefix, slug, "mine/"), {
         method: "PATCH",
         body: payload,
         signal,
       });
     },
   };
 }

 export default createCommunityTreeApi;

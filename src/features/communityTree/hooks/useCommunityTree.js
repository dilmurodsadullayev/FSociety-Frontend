
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  createCommunityTreeApi,
} from "../api/communityTreeApi";

// =========================================================
// FSOCIETY — USE COMMUNITY TREE
// =========================================================
//
// Responsibilities:
//
// - Fetch Community Tree data
// - Fetch public ornaments
// - Track pagination
// - Refresh tree and ornaments
// - Create user's ornament
// - Update user's ornament
// - Prevent duplicate submissions
// - Avoid stale responses
// - Handle authentication changes
//
// Backend permissions and moderation
// remain authoritative.
//
// =========================================================

const DEFAULT_PAGE_SIZE = 24;

const EMPTY_PAGE = Object.freeze({
  count: 0,
  results: [],
  next: null,
  previous: null,
});

// =========================================================
// ERROR HELPERS
// =========================================================

export function getCommunityTreeErrorMessage(
  error,
  fallback = "Community Tree ma’lumotlarini yuklab bo‘lmadi."
) {
  const data =
    error?.response?.data ??
    error?.serverData;

  if (
    typeof data === "string" &&
    data.trim()
  ) {
    return data;
  }

  const candidates = [
    data?.detail,
    data?.message,
    data?.error,
    error?.message,
  ];

  for (const candidate of candidates) {
    if (
      typeof candidate === "string" &&
      candidate.trim()
    ) {
      return candidate;
    }

    if (
      Array.isArray(candidate) &&
      candidate.length
    ) {
      return String(candidate[0]);
    }
  }

  if (
    data &&
    typeof data === "object"
  ) {
    const firstValue =
      Object.values(data)[0];

    if (
      Array.isArray(firstValue) &&
      firstValue.length
    ) {
      return String(firstValue[0]);
    }

    if (
      typeof firstValue === "string" &&
      firstValue.trim()
    ) {
      return firstValue;
    }
  }

  return fallback;
}

// =========================================================
// PAGE HELPERS
// =========================================================

function normalizePage(value, fallback = 1) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.max(
    1,
    Math.floor(number)
  );
}

// =========================================================
// MAIN HOOK
// =========================================================

export default function useCommunityTree({
  client,
  apiPrefix = "/community-tree",
  slug,
  authKey = "guest",
  pageSize = DEFAULT_PAGE_SIZE,
}) {
  // =====================================================
  // API
  // =====================================================

  const api = useMemo(
    () =>
      createCommunityTreeApi({
        client,
        apiPrefix,
      }),
    [
      client,
      apiPrefix,
    ]
  );

  // =====================================================
  // STATE
  // =====================================================

  const [
    snapshot,
    setSnapshot,
  ] = useState(null);

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    reloadCount,
    setReloadCount,
  ] = useState(0);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const savingLockRef =
    useRef(false);

  // =====================================================
  // CURRENT RESPONSE
  // =====================================================
  //
  // Ignore a snapshot belonging to another
  // event or authentication identity.
  //
  // This prevents a private ornament from
  // briefly appearing after logout.
  //
  // =====================================================

  const validSnapshot =
    snapshot?.slug === slug &&
    snapshot?.authKey === authKey;

  const treeData =
    validSnapshot
      ? snapshot.detail
      : null;

  const ornamentPage =
    validSnapshot &&
    snapshot.page === page
      ? snapshot.ornaments
      : null;

  // =====================================================
  // DATA HELPERS
  // =====================================================

  const tree =
    treeData?.tree ?? null;

  const stats =
    treeData?.stats ?? null;

  const mine =
    treeData?.my_ornament ?? null;

  const permissions =
    treeData?.permissions ?? {};

  const ornaments = useMemo(
    () =>
      Array.isArray(ornamentPage?.results)
        ? ornamentPage.results
        : EMPTY_PAGE.results,
    [ornamentPage]
  );

  const totalCount = Math.max(
    0,
    Number(ornamentPage?.count) || 0
  );

  const safePageSize =
    normalizePage(
      pageSize,
      DEFAULT_PAGE_SIZE
    );

  const totalPages = Math.max(
    1,
    Math.ceil(
      totalCount / safePageSize
    )
  );

  // =====================================================
  // PAGE CHANGE
  // =====================================================

  const changePage = useCallback(
    (nextPage) => {
      setPage((current) => {
        const target =
          typeof nextPage === "function"
            ? nextPage(current)
            : nextPage;

        return normalizePage(
          target,
          current
        );
      });
    },
    []
  );

  // =====================================================
  // REFRESH
  // =====================================================

  const refresh = useCallback(
    () => {
      setReloadCount(
        (current) => current + 1
      );
    },
    []
  );

  // =====================================================
  // RESET PAGINATION ON EVENT CHANGE
  // =====================================================

  useEffect(() => {
    setPage(1);
  }, [slug]);

  // =====================================================
  // LOAD TREE DATA
  // =====================================================

  useEffect(() => {
    const controller =
      new AbortController();

    setLoading(true);
    setError("");

    const load = async () => {
      try {
        const detail =
          await api.getTree(
            slug,
            {
              signal: controller.signal,
            }
          );

        if (controller.signal.aborted) {
          return;
        }

        let list = EMPTY_PAGE;

        if (
          detail?.tree?.status !== "disabled"
        ) {
          list =
            await api.listOrnaments(
              slug,
              {
                page,
                pageSize: safePageSize,
                signal: controller.signal,
              }
            );
        }

        if (controller.signal.aborted) {
          return;
        }

        setSnapshot({
          slug,
          authKey,
          page,
          detail,
          ornaments: list || EMPTY_PAGE,
        });

        setError("");
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          getCommunityTreeErrorMessage(
            requestError
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      controller.abort();
    };
  }, [
    api,
    slug,
    authKey,
    page,
    safePageSize,
    reloadCount,
  ]);

  // =====================================================
  // SAVE ORNAMENT
  // =====================================================
  //
  // Existing:
  // POST  /mine/
  // PATCH /mine/
  //
  // After an edit, clear stale local data.
  // The server decides whether the updated
  // ornament is approved or pending.
  //
  // =====================================================

  const saveOrnament = useCallback(
    async (payload) => {
      if (savingLockRef.current) {
        return {
          ok: false,
          ignored: true,
        };
      }

      savingLockRef.current = true;
      setSaving(true);

      const editing = Boolean(mine);

      try {
        if (editing) {
          await api.updateMine(
            slug,
            payload
          );
        } else {
          await api.createMine(
            slug,
            payload
          );
        }

        // Do not keep old approved content
        // in local state after editing.

        setSnapshot(null);

        setPage(1);

        refresh();

        return {
          ok: true,
          editing,
        };
      } catch (requestError) {
        return {
          ok: false,
          ignored: false,
          message:
            getCommunityTreeErrorMessage(
              requestError,
              "Bezakni saqlashda xatolik yuz berdi."
            ),
        };
      } finally {
        savingLockRef.current = false;
        setSaving(false);
      }
    },
    [
      api,
      slug,
      mine,
      refresh,
    ]
  );

  // =====================================================
  // RETURN
  // =====================================================

  return {
    treeData,
    tree,
    stats,
    mine,
    permissions,

    ornaments,
    ornamentPage,

    page,
    pageSize: safePageSize,
    totalCount,
    totalPages,

    loading,
    saving,
    error,

    changePage,
    refresh,
    saveOrnament,
  };
}

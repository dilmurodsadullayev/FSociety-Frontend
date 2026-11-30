
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createCommunityTreeApi,
} from "../api/communityTreeApi";

// =========================================================
// FSOCIETY — ALL COMMUNITY TREE ORNAMENTS
// =========================================================
//
// Purpose:
//
// Load all approved ornaments independently
// from the public wish gallery pagination.
//
// Backend decides which ornaments are public.
//
// This hook:
// - Never exposes owner-only information
// - Never requests private wish content
// - Loads pages sequentially
// - Removes duplicate ornament IDs
// - Supports AbortController
// - Handles event changes
// - Supports manual refresh
// - Avoids partial results after API failures
//
// =========================================================

const DEFAULT_PAGE_SIZE = 60;
const MAX_FETCH_PAGES = 200;

// =========================================================
// RESPONSE HELPERS
// =========================================================

function unwrapResponse(response) {
  if (
    response &&
    typeof response === "object" &&
    response.data &&
    typeof response.data === "object" &&
    !Object.prototype.hasOwnProperty.call(
      response,
      "results"
    )
  ) {
    return response.data;
  }

  return response;
}

function normalizePageResponse(response) {
  const payload = unwrapResponse(response);

  if (Array.isArray(payload)) {
    return {
      results: payload,
      next: null,
    };
  }

  if (
    !payload ||
    !Array.isArray(payload.results)
  ) {
    throw new Error(
      "Bezaklar API javobi noto‘g‘ri formatda."
    );
  }

  return {
    results: payload.results,
    next: payload.next || null,
  };
}

function getErrorMessage(error) {
  const data = error?.response?.data;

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
  }

  return (
    "Archadagi bezaklarni yuklab " +
    "bo‘lmadi. Qayta urinib ko‘ring."
  );
}

// =========================================================
// MAIN HOOK
// =========================================================

export default function useAllCommunityTreeOrnaments({
  client,
  apiPrefix = "/community-tree",
  eventSlug,
}) {
  const api = useMemo(
    () =>
      createCommunityTreeApi({
        client,
        apiPrefix,
      }),
    [client, apiPrefix]
  );

  const [reloadKey, setReloadKey] =
    useState(0);

  const [state, setState] = useState({
    eventSlug: null,
    ornaments: [],
    loading: true,
    loaded: false,
    error: "",
  });

  // =====================================================
  // MANUAL REFRESH
  // =====================================================

  const refresh = useCallback(() => {
    setReloadKey(
      (previous) => previous + 1
    );
  }, []);

  // =====================================================
  // LOAD ALL APPROVED ORNAMENTS
  // =====================================================

  useEffect(() => {
    const controller =
      new AbortController();

    if (!eventSlug) {
      setState({
        eventSlug: null,
        ornaments: [],
        loading: false,
        loaded: false,
        error: "",
      });

      return () => {
        controller.abort();
      };
    }

    setState((previous) => ({
      eventSlug,
      ornaments:
        previous.eventSlug === eventSlug
          ? previous.ornaments
          : [],
      loading: true,
      loaded: false,
      error: "",
    }));

    const load = async () => {
      try {
        const collected = [];
        const seenIds = new Set();

        let pageNumber = 1;
        let hasMore = true;

        while (
          hasMore &&
          pageNumber <= MAX_FETCH_PAGES
        ) {
          if (controller.signal.aborted) {
            return;
          }

          const response =
            await api.listOrnaments(
              eventSlug,
              {
                page: pageNumber,
                pageSize:
                  DEFAULT_PAGE_SIZE,
                signal:
                  controller.signal,
              }
            );

          if (controller.signal.aborted) {
            return;
          }

          const {
            results,
            next,
          } = normalizePageResponse(
            response
          );

          // Backend is responsible for
          // filtering approved ornaments
          // and masking private wishes.

          for (const ornament of results) {
            if (
              !ornament ||
              ornament.id === null ||
              ornament.id === undefined
            ) {
              continue;
            }

            const id = String(
              ornament.id
            );

            if (seenIds.has(id)) {
              continue;
            }

            seenIds.add(id);
            collected.push(ornament);
          }

          hasMore = Boolean(next);

          // Empty page with next is an
          // invalid pagination response.
          // Do not loop indefinitely.

          if (
            hasMore &&
            results.length === 0
          ) {
            throw new Error(
              "Bezaklar sahifalanishida " +
              "xatolik aniqlandi."
            );
          }

          pageNumber += 1;
        }

        // Never silently claim that all
        // ornaments were loaded if the
        // request safety limit is reached.

        if (hasMore) {
          throw new Error(
            "Bezaklar soni yuklash " +
            "chegarasidan oshdi. " +
            "Archa API optimallashtirilishi kerak."
          );
        }

        if (controller.signal.aborted) {
          return;
        }

        setState({
          eventSlug,
          ornaments: collected,
          loading: false,
          loaded: true,
          error: "",
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setState({
          eventSlug,
          ornaments: [],
          loading: false,
          loaded: false,
          error: getErrorMessage(
            error
          ),
        });
      }
    };

    void load();

    return () => {
      controller.abort();
    };
  }, [
    api,
    eventSlug,
    reloadKey,
  ]);

  // =====================================================
  // PREVENT STALE EVENT DATA
  // =====================================================

  const sameEvent =
    state.eventSlug === eventSlug;

  return {
    ornaments: sameEvent
      ? state.ornaments
      : [],

    loading:
      !sameEvent ||
      state.loading,

    loaded:
      sameEvent &&
      state.loaded,

    error:
      sameEvent
        ? state.error
        : "",

    refresh,
  };
}

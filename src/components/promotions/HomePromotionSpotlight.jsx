
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  getSidebarPromotionsFailure,
  getSidebarPromotionsStart,
  getSidebarPromotionsSuccess,
  selectPromotionState,
} from "../../features/promotions";

import PromotionService from "../../services/promotion";

import PromotionSpotlightCard from "./spotlight/PromotionSpotlightCard";

import {
  PROMOTION_LIMIT,
  AUTO_ROTATE_DELAY,
  getErrorMessage,
  isCanceledRequest,
} from "./spotlight/spotlightUtils";

// =========================================================
// FSOCIETY — HOME PROMOTION SPOTLIGHT
// =========================================================
//
// - No advertisements: return null
// - No loading skeleton for an empty advertisement
// - Keep existing active promotion carousel
// - Abort old requests on unmount
// - Request timeout protection
// - Previous / Next / Dot navigation
// - Pause on hover and keyboard focus
// - Respect reduced motion
//
// =========================================================

const PROMOTION_REQUEST_TIMEOUT_MS = 12000;

// =========================================================
// COMPONENT
// =========================================================

function HomePromotionSpotlight() {
  const dispatch = useDispatch();

  // =====================================================
  // REDUX
  // =====================================================

  const promotionState = useSelector(
    selectPromotionState
  );

  const sidebarProjects =
    promotionState?.sidebarProjects;

  // =====================================================
  // LOCAL STATE
  // =====================================================

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [isHovered, setIsHovered] =
    useState(false);

  const [isFocused, setIsFocused] =
    useState(false);

  const [hasLoaded, setHasLoaded] =
    useState(false);

  // =====================================================
  // REQUEST REF
  // =====================================================

  const requestRef = useRef(null);

  // =====================================================
  // SAFE PROJECTS
  // =====================================================

  const projects = useMemo(() => {
    return Array.isArray(sidebarProjects)
      ? sidebarProjects.filter(
          (item) =>
            item &&
            typeof item === "object"
        )
      : [];
  }, [sidebarProjects]);

  // =====================================================
  // VALID INDEX
  // =====================================================

  const safeIndex = projects.length
    ? currentIndex % projects.length
    : 0;

  const currentProject =
    projects[safeIndex] ?? null;

  // =====================================================
  // FETCH PROMOTIONS
  // =====================================================

  const loadPromotions = useCallback(async () => {
    // Cancel previous request.

    if (requestRef.current) {
      requestRef.current.controller.abort();

      window.clearTimeout(
        requestRef.current.timeoutId
      );
    }

    const controller =
      new AbortController();

    const request = {
      controller,
      timeoutId: null,
    };

    requestRef.current = request;

    setHasLoaded(false);

    dispatch(
      getSidebarPromotionsStart()
    );

    // ===================================================
    // TIMEOUT
    // ===================================================

    request.timeoutId = window.setTimeout(
      () => {
        if (
          requestRef.current !== request ||
          controller.signal.aborted
        ) {
          return;
        }

        dispatch(
          getSidebarPromotionsFailure(
            "Reklamalarni yuklash vaqti tugadi."
          )
        );

        controller.abort();
      },
      PROMOTION_REQUEST_TIMEOUT_MS
    );

    // ===================================================
    // API REQUEST
    // ===================================================

    try {
      const response =
        await PromotionService.getHomeSidebarProjects({
          limit: PROMOTION_LIMIT,
          signal: controller.signal,
        });

      if (
        controller.signal.aborted ||
        requestRef.current !== request
      ) {
        return;
      }

      dispatch(
        getSidebarPromotionsSuccess(
          response
        )
      );

      setHasLoaded(true);
    } catch (error) {
      if (
        controller.signal.aborted ||
        requestRef.current !== request ||
        isCanceledRequest(error)
      ) {
        return;
      }

      dispatch(
        getSidebarPromotionsFailure(
          getErrorMessage(error)
        )
      );
    } finally {
      window.clearTimeout(
        request.timeoutId
      );

      if (
        requestRef.current === request
      ) {
        requestRef.current = null;
      }
    }
  }, [dispatch]);

  // =====================================================
  // INITIAL LOAD AND CLEANUP
  // =====================================================

  useEffect(() => {
    loadPromotions();

    return () => {
      if (requestRef.current) {
        requestRef.current.controller.abort();

        window.clearTimeout(
          requestRef.current.timeoutId
        );

        requestRef.current = null;
      }
    };
  }, [loadPromotions]);

  // =====================================================
  // INDEX GUARD
  // =====================================================

  useEffect(() => {
    setCurrentIndex((previous) => {
      return projects.length &&
        previous < projects.length
        ? previous
        : 0;
    });
  }, [projects.length]);

  // =====================================================
  // AUTO ROTATION
  // =====================================================

  const isPaused =
    isHovered || isFocused;

  useEffect(() => {
    if (
      projects.length <= 1 ||
      isPaused
    ) {
      return undefined;
    }

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    if (reduceMotion) {
      return undefined;
    }

    const intervalId = window.setInterval(
      () => {
        if (
          document.visibilityState === "hidden"
        ) {
          return;
        }

        setCurrentIndex(
          (previous) =>
            (previous + 1) % projects.length
        );
      },
      AUTO_ROTATE_DELAY
    );

    return () => {
      window.clearInterval(intervalId);
    };
  }, [
    projects.length,
    isPaused,
  ]);

  // =====================================================
  // PREVIOUS SLIDE
  // =====================================================

  const handlePrevious = useCallback(() => {
    if (projects.length <= 1) {
      return;
    }

    setCurrentIndex(
      (previous) =>
        (
          previous -
          1 +
          projects.length
        ) % projects.length
    );
  }, [projects.length]);

  // =====================================================
  // NEXT SLIDE
  // =====================================================

  const handleNext = useCallback(() => {
    if (projects.length <= 1) {
      return;
    }

    setCurrentIndex(
      (previous) =>
        (previous + 1) % projects.length
    );
  }, [projects.length]);

  // =====================================================
  // SELECT SLIDE
  // =====================================================

  const handleSelect = useCallback(
    (index) => {
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= projects.length
      ) {
        return;
      }

      setCurrentIndex(index);
    },
    [projects.length]
  );

  // =====================================================
  // FOCUS HANDLING
  // =====================================================

  const handleFocusCapture = useCallback(
    () => {
      setIsFocused(true);
    },
    []
  );

  const handleBlurCapture = useCallback(
    (event) => {
      if (
        !event.currentTarget.contains(
          event.relatedTarget
        )
      ) {
        setIsFocused(false);
      }
    },
    []
  );

  // =====================================================
  // NO PROMOTION = NO CARD
  // =====================================================
  //
  // Do not show an advertisement skeleton if there
  // is no actual promoted project.
  //
  // The API request and Redux bookkeeping
  // continue normally.
  //
  // =====================================================

  if (
    !hasLoaded ||
    !currentProject
  ) {
    return null;
  }

  // =====================================================
  // EXISTING CAROUSEL
  // =====================================================

  return (
    <PromotionSpotlightCard
      project={currentProject}
      projects={projects}
      currentIndex={safeIndex}
      onPrevious={handlePrevious}
      onNext={handleNext}
      onSelect={handleSelect}
      onMouseEnter={() =>
        setIsHovered(true)
      }
      onMouseLeave={() =>
        setIsHovered(false)
      }
      onFocusCapture={
        handleFocusCapture
      }
      onBlurCapture={
        handleBlurCapture
      }
    />
  );
}

export default HomePromotionSpotlight;

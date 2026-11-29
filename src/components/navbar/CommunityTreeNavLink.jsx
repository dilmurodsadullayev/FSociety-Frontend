
import React, {
  memo,
  useCallback,
} from "react";

import {
  NavLink,
} from "react-router-dom";

import {
  Sparkles,
  TreePine,
} from "lucide-react";

// =========================================================
// FSOCIETY — COMMUNITY TREE NAV LINK
// =========================================================
//
// Location:
// src/components/navbar/CommunityTreeNavLink.jsx
//
// Features:
// - Desktop and mobile navigation
// - Compact Navbar variant
// - React Router active state
// - Light / Dark theme
// - Winter-inspired styling
// - Keyboard accessibility
// - Optional callback to close mobile menu
// - No extra API requests
//
// =========================================================

export const COMMUNITY_TREE_PATH =
  "/community-tree";

// =========================================================
// STYLES
// =========================================================

const COMMON_CLASSES = [
  "group",
  "relative",
  "inline-flex",
  "items-center",
  "gap-2",
  "rounded-xl",
  "border",
  "font-semibold",
  "outline-none",
  "transition-colors",
  "duration-200",
  "focus-visible:ring-2",
  "focus-visible:ring-emerald-500",
  "focus-visible:ring-offset-2",
  "dark:focus-visible:ring-offset-slate-900",
  "motion-reduce:transition-none",
].join(" ");

const VARIANT_CLASSES = {
  desktop: [
    "px-3",
    "py-2",
    "text-sm",
    "whitespace-nowrap",
  ].join(" "),

  mobile: [
    "w-full",
    "px-4",
    "py-3.5",
    "text-sm",
  ].join(" "),

  compact: [
    "px-2.5",
    "py-2",
    "text-xs",
    "whitespace-nowrap",
  ].join(" "),
};

const ACTIVE_CLASSES = [
  "border-emerald-500/40",
  "bg-emerald-500/15",
  "text-emerald-700",
  "shadow-[0_0_18px_rgba(16,185,129,0.08)]",
  "dark:border-emerald-400/30",
  "dark:bg-emerald-400/10",
  "dark:text-emerald-300",
].join(" ");

const INACTIVE_CLASSES = [
  "border-transparent",
  "text-slate-600",
  "hover:border-emerald-500/20",
  "hover:bg-emerald-500/10",
  "hover:text-emerald-700",
  "dark:text-slate-300",
  "dark:hover:border-emerald-400/20",
  "dark:hover:bg-emerald-400/10",
  "dark:hover:text-emerald-300",
].join(" ");

// =========================================================
// COMPONENT
// =========================================================

function CommunityTreeNavLink({
  variant = "desktop",
  onNavigate,
  className = "",
  showLabel = true,
}) {
  const resolvedVariant =
    VARIANT_CLASSES[variant]
      ? variant
      : "desktop";

  const isMobile =
    resolvedVariant === "mobile";

  const handleClick = useCallback(() => {
    if (typeof onNavigate === "function") {
      onNavigate();
    }
  }, [onNavigate]);

  return (
    <NavLink
      to={COMMUNITY_TREE_PATH}
      end
      onClick={handleClick}
      aria-label="Community Tree — Yangi yil archasi"
      className={({ isActive }) =>
        [
          COMMON_CLASSES,
          VARIANT_CLASSES[resolvedVariant],
          isActive
            ? ACTIVE_CLASSES
            : INACTIVE_CLASSES,
          className,
        ]
          .filter(Boolean)
          .join(" ")
      }
    >
      {({ isActive }) => (
        <>
          {/* CHRISTMAS TREE ICON */}

          <span
            className={`
              relative inline-flex
              shrink-0 items-center
              justify-center
              ${
                isActive
                  ? "text-emerald-600 dark:text-emerald-300"
                  : "text-emerald-500 dark:text-emerald-400"
              }
            `}
          >
            <TreePine
              size={
                resolvedVariant === "compact"
                  ? 16
                  : 19
              }
              strokeWidth={2}
              aria-hidden="true"
            />

            {isActive && (
              <span
                className="
                  pointer-events-none
                  absolute -right-1 -top-1
                  h-1.5 w-1.5
                  rounded-full
                  bg-amber-400
                  shadow-[0_0_8px_rgba(250,204,21,.65)]
                "
                aria-hidden="true"
              />
            )}
          </span>

          {/* LABEL */}

          {showLabel && (
            <span
              className={
                isMobile
                  ? "min-w-0 flex-1 text-left"
                  : "whitespace-nowrap"
              }
            >
              Community Tree
            </span>
          )}

          {/* DECORATIVE SPARKLES */}

          {showLabel && (
            <Sparkles
              size={13}
              strokeWidth={1.8}
              className={`
                shrink-0
                ${
                  isActive
                    ? "text-amber-500 dark:text-amber-300"
                    : "text-amber-500/60 dark:text-amber-300/60"
                }
              `}
              aria-hidden="true"
            />
          )}

          {/* MOBILE ACTIVE INDICATOR */}

          {isMobile && isActive && (
            <span
              className="
                ml-auto h-2 w-2
                shrink-0 rounded-full
                bg-emerald-500
                shadow-[0_0_10px_rgba(16,185,129,.45)]
              "
              aria-hidden="true"
            />
          )}
        </>
      )}
    </NavLink>
  );
}

export default memo(
  CommunityTreeNavLink
);

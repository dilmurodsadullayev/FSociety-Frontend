
import React, { memo } from "react";

import { Link } from "react-router-dom";

import { TreePine, Sparkles } from "lucide-react";

import { NAV_LINKS } from "./navConfig";

// =========================================================
// FSOCIETY — RESPONSIVE DESKTOP NAVBAR LINKS
// =========================================================
//
// Location:
// src/components/navbar/NavbarLinks.jsx
//
// Breakpoints:
//
// < 1024px:
// - Navigation handled by MobileNavbarSidebar
//
// 1024px – 1599px:
// - Compact icon navigation
// - Accessible labels via aria-label and title
//
// >= 1600px:
// - Icons + text labels
//
// Community Tree:
// - Green Christmas tree icon only
// - No visible "Community Tree" label
// - No duplicate links created
//
// Features:
// - Original NAV_LINKS preserved
// - Active route indication
// - Light / Dark mode
// - Keyboard accessibility
// - Responsive compact sizing
// - Reduced motion support
//
// =========================================================

const COMMUNITY_TREE_PATH = "/community-tree";

// =========================================================
// HELPERS
// =========================================================

function normalizePath(path) {
  if (
    typeof path !== "string" ||
    !path.trim()
  ) {
    return "/";
  }

  return path.replace(/\/+$/, "") || "/";
}

// =========================================================
// MAIN COMPONENT
// =========================================================

function NavbarLinks({
  isActive,
  className = "",
  onNavigate,
}) {
  return (
    <nav
      aria-label="Asosiy navigatsiya"
      className={`
        hidden lg:flex

        max-w-full min-w-0
        shrink-0

        items-center justify-center

        gap-0.5

        rounded-2xl border
        border-[#ccd7e9]/90

        bg-[#f6f8ff]/80

        p-1

        shadow-[0_4px_16px_rgba(30,41,59,0.04)]

        dark:border-white/[0.08]
        dark:bg-white/[0.025]
        dark:shadow-none

        ${className}
      `}
    >
      {NAV_LINKS.map((link) => {
        const {
          path,
          text,
          Icon,
        } = link;

        // =========================================
        // ROUTE TYPE
        // =========================================

        const isCommunityTree =
          normalizePath(path) ===
          COMMUNITY_TREE_PATH;

        // =========================================
        // ACTIVE ROUTE
        // =========================================

        const active =
          typeof isActive === "function"
            ? Boolean(isActive(path))
            : false;

        // =========================================
        // ICON
        // =========================================

        const LinkIcon = isCommunityTree
          ? TreePine
          : Icon;

        const label = isCommunityTree
          ? "Community Tree — Yangi yil archasi"
          : text;

        // =========================================
        // LINK CLASSES
        // =========================================

        const activeClasses = isCommunityTree
          ? `
            border-emerald-400/50

            bg-emerald-500/[0.14]
            text-emerald-700

            shadow-[inset_0_0_0_1px_rgba(16,185,129,.12)]

            dark:text-emerald-300
          `
          : `
            border-transparent

            bg-indigo-500/[0.11]
            text-indigo-700

            shadow-[inset_0_0_0_1px_rgba(79,70,229,.16)]

            dark:bg-indigo-500/15
            dark:text-indigo-300
          `;

        const inactiveClasses = isCommunityTree
          ? `
            border-emerald-500/20

            bg-emerald-500/[0.065]
            text-emerald-700

            hover:border-emerald-400/50
            hover:bg-emerald-500/[0.13]

            dark:text-emerald-300
          `
          : `
            border-transparent

            text-slate-600

            hover:bg-white
            hover:text-indigo-700

            dark:text-slate-400

            dark:hover:bg-white/[0.07]
            dark:hover:text-indigo-300
          `;

        // =========================================
        // RENDER LINK
        // =========================================

        return (
          <Link
            key={path}
            to={path}
            onClick={onNavigate}
            title={label}
            aria-label={label}
            aria-current={
              active ? "page" : undefined
            }
            className={`
              group/nav relative

              inline-flex
              h-9 shrink-0

              items-center justify-center

              gap-0
              min-[1600px]:gap-2

              whitespace-nowrap

              rounded-xl border

              px-2.5
              min-[1600px]:h-10
              min-[1600px]:px-3

              text-[11px]
              font-bold uppercase
              tracking-[0.07em]

              outline-none

              transition-[background-color,color,border-color,box-shadow]
              duration-200

              focus-visible:ring-2
              focus-visible:ring-indigo-500

              dark:focus-visible:ring-indigo-400

              motion-reduce:transition-none

              ${
                active
                  ? activeClasses
                  : inactiveClasses
              }
            `}
          >
            {/* =================================
                ICON
            ================================= */}

            {LinkIcon && (
              <LinkIcon
                size={
                  isCommunityTree ? 21 : 17
                }
                strokeWidth={
                  isCommunityTree ? 2.3 : 2
                }
                aria-hidden="true"
                className={`
                  shrink-0

                  transition-transform
                  duration-200

                  group-hover/nav:scale-110

                  motion-reduce:transform-none

                  ${
                    isCommunityTree
                      ? "drop-shadow-[0_0_5px_rgba(16,185,129,.3)]"
                      : ""
                  }
                `}
              />
            )}

            {/* =================================
                GOLD SPARKLE FOR TREE
            ================================= */}

            {isCommunityTree && (
              <Sparkles
                size={9}
                strokeWidth={2}
                aria-hidden="true"
                className="
                  absolute
                  -right-0.5 -top-0.5

                  text-amber-500
                  dark:text-amber-300
                "
              />
            )}

            {/* =================================
                NORMAL NAVIGATION LABELS
            ================================= */}

            {!isCommunityTree && (
              <span
                className="
                  hidden
                  min-[1600px]:inline

                  font-semibold
                  leading-none
                "
              >
                {text}
              </span>
            )}

            {/* =================================
                ACTIVE INDICATOR
            ================================= */}

            {active && (
              <span
                aria-hidden="true"
                className={`
                  absolute bottom-[2px]
                  left-1/2

                  h-[2px] w-4
                  -translate-x-1/2

                  rounded-full

                  ${
                    isCommunityTree
                      ? "bg-emerald-500 dark:bg-emerald-300"
                      : "bg-indigo-500 dark:bg-indigo-400"
                  }
                `}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(NavbarLinks);

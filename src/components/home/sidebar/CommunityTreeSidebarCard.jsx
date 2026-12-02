
import React, {
  memo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  ArrowUpRight,
  Snowflake,
  Sparkles,
  Star,
  TreePine,
} from "lucide-react";

// =========================================================
// FSOCIETY — COMMUNITY TREE SIDEBAR CARD
// =========================================================
//
// Location:
//
// src/components/home/sidebar/CommunityTreeSidebarCard.jsx
//
// Features:
//
// - Existing real Christmas tree WebP asset
// - Correct public image path
// - Winter Observatory 2027 theme
// - Natural image blending
// - Soft golden and emerald glow
// - Responsive layout
// - Accessible navigation
// - Image fallback
// - Reduced motion support
// - No unnecessary API requests
//
// =========================================================

// =========================================================
// IMAGE ASSET
// =========================================================
//
// File location:
//
// public/images/community-tree/
// fsociety-community-tree-2027-sidebar.webp
//
// =========================================================

const TREE_IMAGE =
  "/images/community-tree/fsociety-community-tree-2027-sidebar.webp";

// =========================================================
// COMPONENT
// =========================================================

function CommunityTreeSidebarCard({
  className = "",
}) {
  // =====================================================
  // IMAGE STATE
  // =====================================================

  const [
    imageFailed,
    setImageFailed,
  ] = useState(false);

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <Link
      to="/community-tree"
      aria-label="Orzular archasi — Community Tree 2027"
      className={`
        group relative block
        min-w-0 overflow-hidden

        rounded-3xl border
        border-emerald-300/25

        bg-gradient-to-br
        from-[#102f2d]
        via-[#0a2330]
        to-[#0d1729]

        text-white

        shadow-[0_14px_35px_rgba(3,24,34,.20)]

        transition-[transform,border-color,box-shadow]
        duration-200

        hover:-translate-y-0.5
        hover:border-amber-300/55
        hover:shadow-[0_18px_42px_rgba(3,24,34,.30)]

        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-amber-300

        motion-reduce:transform-none
        motion-reduce:transition-none

        ${className}
      `}
    >
      {/* ==========================================
          GOLD TOP BORDER
      ========================================== */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none

          absolute inset-x-0 top-0 z-20
          h-px

          bg-gradient-to-r
          from-transparent
          via-amber-300/80
          to-transparent
        "
      />

      {/* ==========================================
          BACKGROUND ATMOSPHERE
      ========================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0
          overflow-hidden
        "
      >
        {/* EMERALD GLOW */}

        <div
          className="
            absolute -right-12 -top-12

            h-44 w-44
            rounded-full

            bg-emerald-400/10
            blur-3xl
          "
        />

        {/* CYAN GLOW */}

        <div
          className="
            absolute -bottom-16 -left-12

            h-36 w-36
            rounded-full

            bg-cyan-400/10
            blur-3xl
          "
        />

        {/* WARM LIGHT */}

        <div
          className="
            absolute right-5 top-10

            h-24 w-24
            rounded-full

            bg-amber-300/[0.08]
            blur-2xl
          "
        />
      </div>

      {/* ==========================================
          MAIN CONTENT
      ========================================== */}

      <div
        className="
          relative z-10

          flex min-w-0
          items-center gap-1

          px-4 pb-2 pt-4
        "
      >
        {/* ======================================
            LEFT — TEXT
        ====================================== */}

        <div
          className="
            relative z-20

            min-w-0 flex-1
            self-start pt-0.5
          "
        >
          {/* WINTER EDITION */}

          <span
            className="
              inline-flex
              items-center gap-1.5

              font-mono text-[9px]
              font-black uppercase
              tracking-[.11em]

              text-amber-200
            "
          >
            <Sparkles
              size={12}
              aria-hidden="true"
            />

            FSOCIETY · WINTER 2027
          </span>

          {/* TITLE */}

          <h3
            className="
              mt-2

              text-[17px]
              font-black
              leading-6
              tracking-tight

              text-white
            "
          >
            Orzular archasi
          </h3>

          {/* DESCRIPTION */}

          <p
            className="
              mt-2

              text-[11px]
              leading-[1.65]

              text-slate-200/85
            "
          >
            Bezagingizni osing va
            2027-yil uchun o‘z tilagingizni
            qoldiring.
          </p>

          {/* YEAR BADGE */}

          <span
            className="
              mt-3 inline-flex
              items-center gap-1.5

              rounded-full border
              border-amber-300/20

              bg-amber-300/10

              px-2.5 py-1

              text-[10px]
              font-bold
              text-amber-100
            "
          >
            <Star
              size={11}
              fill="currentColor"
              aria-hidden="true"
            />

            2027
          </span>
        </div>

        {/* ======================================
            RIGHT — REALISTIC TREE
        ====================================== */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none

            relative h-[162px]
            w-[112px]
            shrink-0 self-end

            overflow-visible
          "
        >
          {/* GOLDEN GLOW */}

          <div
            className="
              absolute
              inset-x-2 bottom-4

              h-16 rounded-full

              bg-amber-300/15
              blur-2xl
            "
          />

          {/* EMERALD GLOW */}

          <div
            className="
              absolute
              inset-x-4 top-8

              h-24 rounded-full

              bg-emerald-300/10
              blur-2xl
            "
          />

          {/* ====================================
              TREE IMAGE
          ==================================== */}

          {!imageFailed ? (
            <img
              src={TREE_IMAGE}
              alt=""
              width={300}
              height={400}
              loading="lazy"
              decoding="async"
              onError={() => {
                setImageFailed(true);
              }}
              className="
                relative z-10

                h-full w-full
                object-contain

                drop-shadow-[0_0_12px_rgba(251,191,36,.16)]

                transition-transform
                duration-300
                ease-out

                group-hover:scale-[1.06]

                motion-reduce:transform-none
                motion-reduce:transition-none
              "
              style={{
                WebkitMaskImage:
                  "radial-gradient(ellipse 76% 80% at 50% 49%, black 61%, transparent 100%)",

                maskImage:
                  "radial-gradient(ellipse 76% 80% at 50% 49%, black 61%, transparent 100%)",
              }}
            />
          ) : (
            /* ==================================
                FALLBACK TREE
            ================================== */

            <div
              className="
                relative z-10

                flex h-full
                items-center
                justify-center

                text-emerald-300
              "
            >
              <TreePine
                size={84}
                strokeWidth={1.25}
                className="
                  drop-shadow-[0_0_12px_rgba(110,231,183,.25)]
                "
                aria-hidden="true"
              />
            </div>
          )}

          {/* SNOWFLAKE DECORATION */}

          <Snowflake
            size={12}
            aria-hidden="true"
            className="
              absolute bottom-4
              left-0 z-20

              text-cyan-200/80
            "
          />
        </div>
      </div>

      {/* ==========================================
          CARD FOOTER
      ========================================== */}

      <div
        className="
          relative z-20

          flex items-center
          justify-between gap-2

          border-t border-white/10

          px-4 py-3
        "
      >
        {/* COMMUNITY LABEL */}

        <span
          className="
            inline-flex
            min-w-0 items-center
            gap-1.5

            text-[10px]
            font-semibold

            text-emerald-200
          "
        >
          <TreePine
            size={13}
            aria-hidden="true"
          />

          Community Tree
        </span>

        {/* LINK TEXT */}

        <span
          className="
            inline-flex
            shrink-0 items-center
            gap-1

            text-[11px]
            font-extrabold

            text-amber-200

            transition-colors
            group-hover:text-white
          "
        >
          Archani ko‘rish

          <ArrowUpRight
            size={13}
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}

export default memo(
  CommunityTreeSidebarCard
);

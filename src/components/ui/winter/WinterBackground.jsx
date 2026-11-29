
import React, { memo, useState } from "react";

import PageGridBackground from "../PageGridBackground";

// =========================================================
// FSOCIETY — WINTER BACKGROUND CONFIGURATION
// =========================================================

const LIGHT_IMAGE = "/images/winter/winter-light.webp";
const DARK_IMAGE = "/images/winter/winter-dark.webp";

// =========================================================
// FSOCIETY — WINTER BACKGROUND
//
// Responsive background:
// - Mobile: full viewport coverage
// - Tablet: full viewport coverage
// - Desktop: full viewport coverage
// - Preserve image aspect ratio
// - Support light/dark mode
// - Preserve fallback and atmosphere
// =========================================================

const WinterBackground = memo(function WinterBackground({
  enabled = true,
  showMonogram = true,
  showCubes = true,
}) {
  // =======================================================
  // IMAGE LOADING STATES
  // =======================================================

  const [lightLoaded, setLightLoaded] = useState(false);
  const [darkLoaded, setDarkLoaded] = useState(false);

  // =======================================================
  // DEFAULT BACKGROUND
  //
  // Winter mode o'chirilganda eski PageGridBackground
  // ishlashda davom etadi.
  // =======================================================

  if (!enabled) {
    return (
      <PageGridBackground
        showMonogram={showMonogram}
        showCubes={showCubes}
      />
    );
  }

  // =======================================================
  // GLOBAL WINTER BACKGROUND
  // =======================================================

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        select-none
        fixed
        inset-0
        z-0
        isolate
        h-[100dvh]
        w-full
        overflow-hidden
        bg-[#eaf5ff]
        dark:bg-[#061321]
      "
    >
      {/* ================================================
          1. LIGHT MODE FALLBACK

          Rasm yuklanmaganda ko'rinadi.
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          dark:hidden
          bg-[#eaf5ff]
        "
      />

      {/* ================================================
          2. DARK MODE FALLBACK

          Dark mode uchun asosiy fon.
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          hidden
          dark:block
          bg-[#061321]
        "
      />

      {/* ================================================
          3. LIGHT MODE BACKGROUND IMAGE

          - Full viewport coverage
          - Responsive object-cover
          - Centered positioning
          - Smooth loading transition
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          h-full
          w-full
          overflow-hidden
          dark:hidden
        "
      >
        <img
          src={LIGHT_IMAGE}
          alt=""
          loading="eager"
          decoding="async"
          fetchPriority="high"
          draggable={false}
          onLoad={() => setLightLoaded(true)}
          onError={() => setLightLoaded(false)}
          className="
            absolute
            inset-0
            block
            h-full
            w-full
            max-w-none
            object-cover
            object-center
            transition-opacity
            duration-700
            ease-out
          "
          style={{
            opacity: lightLoaded ? 1 : 0,
          }}
        />
      </div>

      {/* ================================================
          4. DARK MODE BACKGROUND IMAGE

          - Full viewport coverage
          - Responsive object-cover
          - Centered positioning
          - Smooth loading transition
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          hidden
          h-full
          w-full
          overflow-hidden
          dark:block
        "
      >
        <img
          src={DARK_IMAGE}
          alt=""
          loading="eager"
          decoding="async"
          fetchPriority="high"
          draggable={false}
          onLoad={() => setDarkLoaded(true)}
          onError={() => setDarkLoaded(false)}
          className="
            absolute
            inset-0
            block
            h-full
            w-full
            max-w-none
            object-cover
            object-center
            transition-opacity
            duration-700
            ease-out
          "
          style={{
            opacity: darkLoaded ? 1 : 0,
          }}
        />
      </div>

      {/* ================================================
          5. LIGHT MODE ATMOSPHERE

          Rasm pastki qismining fon bilan
          yumshoq birlashishini ta'minlaydi.
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          dark:hidden
          bg-gradient-to-b
          from-transparent
          via-transparent
          to-[#eaf5ff]/85
        "
      />

      {/* ================================================
          6. DARK MODE ATMOSPHERE

          Dark mode uchun yumshoq gradient.
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          hidden
          dark:block
          bg-gradient-to-b
          from-transparent
          via-transparent
          to-[#061321]/85
        "
      />

      {/* ================================================
          7. LIGHT MODE DIGITAL GLOW
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          dark:hidden
          bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(30,100,150,0.07)_100%)]
        "
      />

      {/* ================================================
          8. DARK MODE DIGITAL GLOW
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          hidden
          dark:block
          bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.22)_100%)]
        "
      />
    </div>
  );
});

// =========================================================
// EXPORT
// =========================================================

export default WinterBackground;

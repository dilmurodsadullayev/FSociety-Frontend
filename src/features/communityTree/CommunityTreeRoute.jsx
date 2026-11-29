
import React, {
  lazy,
  memo,
  Suspense,
} from "react";

import {
  LoaderCircle,
  TreePine,
} from "lucide-react";

import Navbar from "../../components/Navbar";

import Footer from "../../components/Footer";

// =========================================================
// FSOCIETY — COMMUNITY TREE ROUTE
// =========================================================
//
// Location:
// src/features/communityTree/CommunityTreeRoute.jsx
//
// - Publicly accessible page
// - Uses existing Navbar and Footer
// - Lazy-loads CommunityTreePage
// - Preserves Light / Dark theme
// - Does not force user authentication
// - Creating an ornament still requires login
//
// IMPORTANT:
// Mount this route OUTSIDE any PrivateRoute wrapper.
//
// =========================================================

const CommunityTreePage = lazy(
  () => import("./pages/CommunityTreePage")
);

// =========================================================
// LOADING SCREEN
// =========================================================

function CommunityTreeLoading() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="
        flex min-h-[65vh]
        flex-col items-center
        justify-center
        gap-5 px-4
        bg-slate-50
        text-slate-900
        dark:bg-[#06101d]
        dark:text-white
      "
    >
      <div
        className="
          relative flex h-20 w-20
          items-center justify-center
          rounded-3xl
          border border-emerald-500/20
          bg-emerald-500/10
        "
      >
        <TreePine
          size={38}
          className="
            text-emerald-500
            dark:text-emerald-300
          "
          aria-hidden="true"
        />

        <LoaderCircle
          size={18}
          className="
            absolute -bottom-2 -right-2
            animate-spin
            text-cyan-500
            motion-reduce:animate-none
          "
          aria-hidden="true"
        />
      </div>

      <div className="text-center">
        <h1
          className="
            text-lg font-extrabold
          "
        >
          Community Tree 2027
        </h1>

        <p
          className="
            mt-2 text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          Bayram archasi yuklanmoqda...
        </p>
      </div>
    </main>
  );
}

// =========================================================
// PUBLIC COMMUNITY TREE LAYOUT
// =========================================================

function CommunityTreeRoute({
  isDarkMode = false,
  toggleTheme,
}) {
  return (
    <div
      className={`
        flex min-h-screen
        flex-col
        bg-slate-50
        dark:bg-[#06101d]
        ${isDarkMode ? "dark" : ""}
      `}
    >
      {/* EXISTING NAVBAR */}

      <Navbar
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      />

      {/* LAZY PAGE */}

      <div className="flex-1">
        <Suspense
          fallback={
            <CommunityTreeLoading />
          }
        >
          <CommunityTreePage />
        </Suspense>
      </div>

      {/* EXISTING FOOTER */}

      <Footer />
    </div>
  );
}

export default memo(
  CommunityTreeRoute
);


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
// FSOCIETY — PUBLIC COMMUNITY TREE ROUTE
// =========================================================
//
// This layout is only needed if the route is mounted
// directly, outside an existing AppLayout.
//
// If App.js already wraps CommunityTreePage in AppLayout,
// keep using that route instead of mounting this wrapper.
//
// The form and its modal are owned by CommunityTreeHero.
//
// =========================================================

const CommunityTreePage = lazy(
  () => import("./pages/CommunityTreePage")
);

function CommunityTreeLoading() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="
        flex min-h-[65vh]
        flex-col items-center justify-center
        gap-5 bg-slate-50 px-4 text-slate-900
        dark:bg-[#06101d] dark:text-white
      "
    >
      <div
        className="
          relative flex h-20 w-20
          items-center justify-center rounded-3xl
          border border-emerald-500/20
          bg-emerald-500/10
        "
      >
        <TreePine
          size={38}
          className="text-emerald-500 dark:text-emerald-300"
          aria-hidden="true"
        />

        <LoaderCircle
          size={18}
          className="
            absolute -bottom-2 -right-2
            animate-spin text-cyan-500
            motion-reduce:animate-none
          "
          aria-hidden="true"
        />
      </div>

      <div className="text-center">
        <h1 className="text-lg font-extrabold">
          Community Tree 2027
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Bayram archasi yuklanmoqda...
        </p>
      </div>
    </main>
  );
}

function CommunityTreeRoute({
  isDarkMode = false,
  toggleTheme,
}) {
  return (
    <div
      className={`
        flex min-h-screen flex-col
        bg-slate-50 dark:bg-[#06101d]
        ${isDarkMode ? "dark" : ""}
      `}
    >
      <Navbar
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      />

      <div className="flex-1">
        <Suspense fallback={<CommunityTreeLoading />}>
          <CommunityTreePage />
        </Suspense>
      </div>

      <Footer />
    </div>
  );
}

export default memo(CommunityTreeRoute);

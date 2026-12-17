// src/components/AppLoader.jsx

import React, { memo } from "react";

// =========================================================
// COMPONENTS
// =========================================================

import FSocietySystemLoader from "./loading/FSocietySystemLoader";

// =========================================================
// FSOCIETY — GLOBAL APPLICATION LOADER
// =========================================================
//
// Features:
//
// - Minimal fullscreen loading
// - Geometric logo assembly
// - Typewriter wordmark
// - Cinematic signal glitch
// - Fix Society brand reveal
// - Lightweight CSS animations
// - Dark / Light mode
// - Global snowfall compatibility
// - Responsive layout
//
// The loading lifecycle is controlled by App.js.
//
// =========================================================

function AppLoader() {
    return (
        <div
            className="
                relative

                flex

                min-h-screen
                min-h-[100dvh]

                w-full
                min-w-0

                items-center
                justify-center

                overflow-hidden

                bg-[#f7f9fc]

                text-slate-900

                dark:bg-[#090d13]
                dark:text-white
            "
        >
            <FSocietySystemLoader
                fullscreen={false}
                title="FSociety"
            />
        </div>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(AppLoader);
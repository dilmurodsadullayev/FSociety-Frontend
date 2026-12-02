// src/components/home/main/HomeHeroStat.jsx

import React, { memo } from "react";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./homeStyles";

// =========================================================
// FSOCIETY — HOME HERO STAT
// =========================================================
//
// Location:
// src/components/home/main/HomeHeroStat.jsx
//
// Props:
//
// - Icon
// - label
// - value
// - accentClass
// - title
// - loading
//
// Features:
//
// - Compact statistics card
// - Responsive layout
// - Safe display values
// - Independent value skeleton
// - Full value tooltip
// - Long value wrapping
// - Dark / Light mode
// - Reduced motion support
// - Accessibility support
//
// Reusable for:
//
// - Trending problems
// - FCoin balance
// - Platform status
//
// No Redux.
// No API requests.
//
// =========================================================

// =========================================================
// HELPERS — SAFE DISPLAY VALUE
// =========================================================

const getSafeDisplayValue = (
    value,
    fallback = "—"
) => {
    if (
        typeof value === "number" &&
        Number.isFinite(value)
    ) {
        return String(value);
    }

    if (
        typeof value === "string" &&
        value.trim()
    ) {
        return value.trim();
    }

    return fallback;
};

// =========================================================
// HERO STAT VALUE SKELETON
// =========================================================

const HeroStatSkeleton = memo(
    function HeroStatSkeleton() {
        return (
            <div
                role="status"

                className="
                    mt-1

                    flex
                    h-4

                    min-w-0

                    items-center
                "
            >
                <span className="sr-only">
                    Ma’lumot yuklanmoqda
                </span>

                <div
                    aria-hidden="true"

                    className="
                        h-3
                        w-[72%]
                        max-w-[100px]

                        rounded-md

                        bg-slate-200

                        animate-pulse

                        dark:bg-white/[0.09]

                        motion-reduce:animate-none
                    "
                />
            </div>
        );
    }
);

// =========================================================
// HOME HERO STAT
// =========================================================

function HomeHeroStat({
    Icon,

    label,

    value,

    accentClass = "",

    title,

    loading = false,
}) {
    // =====================================================
    // SAFE LABEL
    // =====================================================

    const safeLabel = getSafeDisplayValue(
        label,
        "Statistika"
    );

    // =====================================================
    // SAFE VALUE
    // =====================================================

    const safeValue = getSafeDisplayValue(
        value
    );

    // =====================================================
    // TOOLTIP
    // =====================================================

    const tooltip = getSafeDisplayValue(
        title,

        `${safeLabel}: ${safeValue}`
    );

    // =====================================================
    // ACCESSIBILITY LABEL
    // =====================================================

    const accessibilityLabel = loading
        ? `${safeLabel}: yuklanmoqda`
        : `${safeLabel}: ${safeValue}`;

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            title={tooltip}

            role="group"

            aria-label={accessibilityLabel}

            aria-busy={Boolean(loading)}

            className={`
                flex

                h-full
                min-h-[65px]

                w-full
                min-w-0

                items-center

                gap-2

                rounded-2xl

                border

                px-2.5
                py-2.5

                transition-colors
                duration-200

                ${homeStyles.surface}

                motion-reduce:transition-none
            `}
        >
            {/* =============================================
                STAT ICON
            ============================================= */}

            {Icon && (
                <div
                    className={`
                        grid

                        h-8
                        w-8

                        shrink-0

                        place-items-center

                        rounded-xl

                        border
                        border-[#e2e8f2]

                        bg-white

                        dark:border-white/[0.08]
                        dark:bg-white/[0.04]

                        ${accentClass}
                    `}
                >
                    <Icon
                        size={15}

                        strokeWidth={2}

                        aria-hidden="true"
                    />
                </div>
            )}

            {/* =============================================
                STAT INFORMATION
            ============================================= */}

            <div
                className="
                    min-w-0
                    flex-1
                "
            >
                {/* =========================================
                    STAT LABEL
                ========================================= */}

                <p
                    title={safeLabel}

                    className={`
                        min-w-0

                        break-words

                        text-[9px]

                        font-black

                        uppercase

                        leading-3.5

                        tracking-[0.08em]

                        ${homeStyles.eyebrow}
                    `}
                >
                    {safeLabel}
                </p>

                {/* =========================================
                    LOADING SKELETON
                ========================================= */}

                {loading ? (
                    <HeroStatSkeleton />

                ) : (
                    /* =====================================
                        STAT VALUE

                        Avoid truncating important values.
                        Allow wrapping in narrow layouts.
                    ===================================== */

                    <p
                        title={safeValue}

                        className="
                            mt-1

                            min-w-0

                            break-words

                            text-[12px]

                            font-black

                            leading-4

                            tabular-nums

                            text-slate-800

                            dark:text-slate-100
                        "
                    >
                        {safeValue}
                    </p>
                )}
            </div>
        </div>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(HomeHeroStat);
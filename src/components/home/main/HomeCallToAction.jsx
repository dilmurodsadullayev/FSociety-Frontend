// src/components/home/main/HomeCallToAction.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    ArrowRight,
    Plus,
    UserRound,
    Users,
} from "lucide-react";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./homeStyles";

// =========================================================
// FSOCIETY — HOME CALL TO ACTION
// =========================================================
//
// Features:
//
// - Compact section layout
// - Updated FSociety headline
// - Updated description
// - Shared Home background
// - Hero-aligned horizontal spacing
// - Responsive layout
// - Authentication-based navigation
// - Dark / Light mode
// - Reduced motion support
// - Accessibility support
//
// Routes:
//
// Guest:
// /register
//
// Authenticated:
// /problem-create
//
// Community:
// /users
//
// Removed:
//
// - NEXT://YOUR_CONTRIBUTION badge
// - Independent section background
// - Decorative background glow
// - Decorative grid
// - Corner glow
// - Excessive padding and margins
//
// No additional API requests.
// No Redux changes.
//
// =========================================================

// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const BUTTON_BASE_CLASS = `
    inline-flex

    min-h-10
    min-w-0

    items-center
    justify-center

    gap-2

    rounded-xl

    px-4
    py-2.5

    text-center

    text-xs
    font-bold

    transition-colors
    duration-200

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-indigo-500

    motion-reduce:transition-none
`;

// =========================================================
// CALL TO ACTION — MAIN COMPONENT
// =========================================================

function HomeCallToAction({
    isLoggedIn = false,
}) {
    // =====================================================
    // AUTHENTICATION-BASED ROUTE
    // =====================================================

    const primaryRoute = isLoggedIn
        ? "/problem-create"
        : "/register";

    // =====================================================
    // PRIMARY BUTTON TEXT
    // =====================================================

    const primaryText = isLoggedIn
        ? "Muammo joylash"
        : "Hamjamiyatga qo‘shiling";

    // =====================================================
    // PRIMARY BUTTON ICON
    // =====================================================

    const PrimaryIcon = isLoggedIn
        ? Plus
        : UserRound;

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-labelledby="home-cta-title"

            className={`
                relative

                w-full
                min-w-0

                overflow-hidden

                border-b

                bg-transparent
                dark:bg-transparent

                px-3.5
                py-4

                sm:px-6
                sm:py-5

                lg:px-7
                lg:py-6

                xl:px-8

                ${homeStyles.divider}
            `}
        >
            {/* =============================================
                MAIN CTA PANEL

                Shared visual language:

                - HomeHero
                - HomeProblemRadar
                - SiteUpdates
                - HomeRewards

                No independent background effects.
            ============================================= */}

            <div
                className={`
                    relative

                    w-full
                    min-w-0

                    overflow-hidden

                    rounded-2xl

                    border

                    p-3.5

                    sm:p-4
                    lg:p-5

                    ${homeStyles.surface}
                `}
            >
                {/* =========================================
                    RESPONSIVE CONTENT LAYOUT

                    Wide container:
                    Content and actions side by side.

                    Narrow container:
                    Actions move below the content.

                    No fixed panel height.
                ========================================= */}

                <div
                    className="
                        flex
                        w-full
                        min-w-0
                        flex-wrap

                        items-center

                        gap-3

                        sm:gap-4
                    "
                >
                    {/* =====================================
                        CTA CONTENT
                    ===================================== */}

                    <div
                        className="
                            min-w-0

                            flex-1

                            basis-[320px]
                        "
                    >
                        {/* =================================
                            SECTION TITLE
                        ================================= */}

                        <h2
                            id="home-cta-title"

                            className={`
                                min-w-0

                                break-words

                                text-xl
                                font-black

                                leading-tight

                                tracking-[-0.035em]

                                sm:text-2xl
                                lg:text-[28px]

                                ${homeStyles.title}
                            `}
                        >
                            Faqat kod yozmang.{" "}

                            <span
                                className="
                                    bg-gradient-to-r

                                    from-indigo-600
                                    via-cyan-600
                                    to-cyan-500

                                    bg-clip-text

                                    text-transparent

                                    dark:from-indigo-300
                                    dark:via-cyan-300
                                    dark:to-cyan-200
                                "
                            >
                                Iz qoldiring.
                            </span>
                        </h2>

                        {/* =================================
                            SECTION DESCRIPTION
                        ================================= */}

                        <p
                            className={`
                                mt-1.5

                                min-w-0
                                max-w-3xl

                                break-words

                                text-xs

                                leading-5

                                sm:text-sm
                                sm:leading-6

                                ${homeStyles.subtitle}
                            `}
                        >
                            Bilimingizni amalda ko‘rsating.
                            Muammolarga yechim toping,
                            tajribangizni ulashing va
                            developerlar bilan birga
                            rivojlaning.
                        </p>
                    </div>

                    {/* =====================================
                        CTA ACTIONS

                        Responsive button layout.

                        Authentication determines only
                        the primary button route and text.

                        No extra authentication requests.
                    ===================================== */}

                    <div
                        className="
                            grid

                            w-full
                            min-w-0

                            gap-2

                            sm:w-auto
                            sm:min-w-[180px]
                            sm:shrink-0
                        "
                    >
                        {/* =================================
                            PRIMARY ACTION

                            Guest:
                            /register

                            Authenticated:
                            /problem-create
                        ================================= */}

                        <Link
                            to={primaryRoute}

                            className={`
                                group/primary

                                ${BUTTON_BASE_CLASS}

                                w-full

                                border
                                border-indigo-400/20

                                bg-gradient-to-r

                                from-indigo-600
                                to-cyan-600

                                text-white

                                shadow-[0_6px_18px_rgba(79,70,229,0.12)]

                                hover:from-indigo-500
                                hover:to-cyan-500

                                focus-visible:ring-offset-2

                                dark:focus-visible:ring-offset-[#070b12]
                            `}
                        >
                            {/* PRIMARY ICON */}

                            <PrimaryIcon
                                size={15}

                                strokeWidth={2.2}

                                aria-hidden="true"

                                className="shrink-0"
                            />

                            {/* PRIMARY LABEL */}

                            <span
                                className="
                                    min-w-0

                                    break-words
                                "
                            >
                                {primaryText}
                            </span>

                            {/* NAVIGATION ARROW */}

                            <ArrowRight
                                size={14}

                                strokeWidth={2}

                                aria-hidden="true"

                                className="
                                    shrink-0

                                    transition-transform
                                    duration-200

                                    group-hover/primary:translate-x-0.5

                                    motion-reduce:transform-none
                                    motion-reduce:transition-none
                                "
                            />
                        </Link>

                        {/* =================================
                            COMMUNITY ACTION
                        ================================= */}

                        <Link
                            to="/users"

                            className={`
                                ${BUTTON_BASE_CLASS}

                                w-full

                                border

                                ${homeStyles.secondaryButton}
                            `}
                        >
                            <Users
                                size={15}

                                strokeWidth={2}

                                aria-hidden="true"

                                className="shrink-0"
                            />

                            <span
                                className="
                                    min-w-0

                                    break-words
                                "
                            >
                                Hamjamiyat
                            </span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* =============================================
                END OF SECTION

                No decorative footer.
                No additional margins.
                No independent background.
            ============================================= */}

        </section>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(HomeCallToAction);
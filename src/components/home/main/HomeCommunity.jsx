// src/components/home/main/HomeCommunity.jsx

import React, { memo } from "react";

// =========================================================
// COMPONENTS
// =========================================================

import CommentSection from "../../CommentSection";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./homeStyles";

// =========================================================
// FSOCIETY — HOME COMMUNITY
// =========================================================
//
// Responsibilities:
//
// - Compact community section
// - Single section heading
// - Gradient title
// - Community description
// - Shared Home background
// - Responsive layout
// - CommentSection integration
// - Dark / Light mode
//
// Removed:
//
// - COMMUNITY://VOICE badge
// - Feedback Loop badge
// - Duplicate community heading
// - Independent section background
// - Decorative glow
// - Excessive vertical spacing
//
// Existing comment functionality remains
// inside CommentSection.
//
// =========================================================

// =========================================================
// COMMUNITY HEADER
// =========================================================

const CommunityHeader = memo(
    function CommunityHeader() {
        return (
            <header
                className="
                    w-full
                    min-w-0

                    mb-3

                    sm:mb-4
                "
            >
                {/* =====================================
                    SECTION TITLE
                ===================================== */}

                <h2
                    id="home-community-title"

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
                    Jamiyat{" "}

                    <span
                        className="
                            bg-gradient-to-r

                            from-cyan-600
                            via-indigo-600
                            to-fuchsia-600

                            bg-clip-text
                            text-transparent

                            dark:from-cyan-300
                            dark:via-indigo-300
                            dark:to-fuchsia-300
                        "
                    >
                        nima deyapti?
                    </span>
                </h2>

                {/* =====================================
                    SECTION DESCRIPTION
                ===================================== */}

                <p
                    className={`
                        mt-1.5

                        min-w-0
                        max-w-3xl

                        text-xs
                        leading-5

                        sm:text-sm
                        sm:leading-6

                        ${homeStyles.subtitle}
                    `}
                >
                    Fikringizni bildiring,
                    tajribangizni ulashing va
                    FSociety rivojiga hissa qo‘shing.
                </p>
            </header>
        );
    }
);

// =========================================================
// HOME COMMUNITY — MAIN COMPONENT
// =========================================================

function HomeCommunity() {
    return (
        <section
            id="community-voice"

            aria-labelledby="home-community-title"

            className="
                relative

                w-full
                min-w-0

                overflow-hidden

                bg-transparent
                dark:bg-transparent

                px-3.5
                py-4

                sm:px-6
                sm:py-5

                lg:px-7
                lg:py-6

                xl:px-8
            "
        >
            {/* =============================================
                SHARED BACKGROUND

                No independent background.

                No decorative glow.

                The section uses Main.jsx's
                shared background.

                Horizontal padding matches:

                - HomeHero
                - SiteUpdates
                - HomeRewards
                - HomeCallToAction
            ============================================= */}

            <div
                className="
                    relative

                    w-full
                    min-w-0
                "
            >
                {/* =========================================
                    SINGLE COMMUNITY HEADER
                ========================================= */}

                <CommunityHeader />

                {/* =========================================
                    COMMENTS MODULE

                    The internal header is disabled because
                    HomeCommunity already provides a title.

                    Existing comment functionality:

                    - Fetch comments
                    - Submit comments
                    - Authenticated / guest composer
                    - Loading skeleton
                    - Error handling
                    - Retry
                    - Comment list
                ========================================= */}

                <CommentSection
                    showHeader={false}

                    compact
                />
            </div>
        </section>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(HomeCommunity);
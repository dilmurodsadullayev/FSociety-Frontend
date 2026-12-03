// src/components/home/main/homeStyles.js

// =========================================================
// FSOCIETY — HOME PAGE SHARED STYLES
// =========================================================
//
// Features:
//
// - Shared Home page design
// - Transparent page background
// - Global WinterBackground compatibility
// - Consistent section spacing
// - Compact section layout
// - Shared card surfaces
// - Shared typography
// - Shared button styles
// - Dark / Light mode
// - Responsive layout
// - Reduced motion support
//
// Keep Tailwind utility classes as literal strings.
//
// =========================================================

export const homeStyles = Object.freeze({

    // =====================================================
    // HOME PAGE
    // =====================================================
    //
    // The background is managed globally by App.jsx.
    //
    // Default mode:
    // PageGridBackground
    //
    // Winter mode:
    // WinterBackground
    //
    // Do not render an independent page background.
    //
    // =====================================================

    page: `
        relative
        isolate

        min-h-screen

        w-full
        min-w-0

        overflow-x-clip

        bg-transparent

        text-slate-900

        dark:bg-transparent
        dark:text-white
    `,

    // =====================================================
    // MAIN CONTENT CARD
    // =====================================================
    //
    // Shared background for:
    //
    // - HomeHero
    // - SiteUpdates
    // - HomeRewards
    // - HomeCallToAction
    // - HomeCommunity
    //
    // All sections inherit this background.
    //
    // =====================================================

    mainCard: `
        relative

        w-full
        min-w-0

        overflow-hidden

        rounded-[26px]

        border
        border-[#d9e2ef]

        bg-white/95

        shadow-[0_18px_70px_rgba(30,41,59,0.08)]

        backdrop-blur-sm

        sm:rounded-[30px]

        dark:border-white/[0.08]

        dark:bg-[#070b12]/95

        dark:shadow-[0_28px_100px_rgba(0,0,0,0.22)]
    `,

    // =====================================================
    // SECTION DIVIDER
    // =====================================================

    divider: `
        border-[#e1e7f1]

        dark:border-white/[0.08]
    `,

    // =====================================================
    // PRIMARY TITLE
    // =====================================================

    title: `
        text-slate-900

        dark:text-white
    `,

    // =====================================================
    // SECTION DESCRIPTION
    // =====================================================

    subtitle: `
        text-slate-600

        dark:text-slate-400
    `,

    // =====================================================
    // SECONDARY LABEL
    // =====================================================

    eyebrow: `
        text-slate-500

        dark:text-slate-400
    `,

    // =====================================================
    // SHARED CARD SURFACE
    // =====================================================
    //
    // Used by:
    //
    // - Hero statistics
    // - Reward cards
    // - Trust indicators
    // - Call to action
    // - Comment composer
    // - Comment cards
    // - Loading skeletons
    //
    // No independent decorative gradient.
    //
    // =====================================================

    surface: `
        border-[#dce4ef]

        bg-[#f8faff]

        dark:border-white/[0.08]

        dark:bg-white/[0.035]
    `,

    // =====================================================
    // SECONDARY BUTTON
    // =====================================================

    secondaryButton: `
        border-[#d8e1ef]

        bg-white/85

        text-slate-700

        hover:border-indigo-400/40

        hover:bg-indigo-50

        hover:text-indigo-700

        dark:border-white/[0.10]

        dark:bg-white/[0.04]

        dark:text-slate-200

        dark:hover:border-indigo-400/30

        dark:hover:bg-indigo-400/[0.08]

        dark:hover:text-white

        motion-reduce:transition-none
    `,

    // =====================================================
    // SHARED COMPACT SECTION PADDING
    // =====================================================
    //
    // Mobile:
    // Horizontal: 14px
    // Vertical: 16px
    //
    // Tablet:
    // Horizontal: 24px
    // Vertical: 20px
    //
    // Desktop:
    // Horizontal: 28px
    // Vertical: 24px
    //
    // Large desktop:
    // Horizontal: 32px
    // Vertical: 24px
    //
    // Reusable for:
    //
    // - SiteUpdates
    // - HomeRewards
    // - HomeCallToAction
    // - HomeCommunity
    //
    // HomeHero keeps its own vertical spacing.
    //
    // =====================================================

    sectionPadding: `
        px-3.5
        py-4

        sm:px-6
        sm:py-5

        lg:px-7
        lg:py-6

        xl:px-8
    `,

    // =====================================================
    // SHARED BADGE
    // =====================================================
    //
    // Preserved for compatibility with existing
    // and future Home components.
    //
    // Compact spacing replaces the old large badge.
    //
    // =====================================================

    badge: `
        inline-flex

        min-w-0
        max-w-full

        items-center

        gap-1.5

        rounded-full

        border

        px-2.5
        py-1

        font-mono

        text-[9px]
        font-bold

        uppercase

        leading-4
        tracking-[0.08em]
    `,
});

// =========================================================
// EXPORT
// =========================================================

export default homeStyles;
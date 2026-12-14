
// src/components/problem-card/ProblemCardStack.jsx

import React, {
    memo,
    useMemo,
} from "react";

import {
    Code2,
    Tags,
} from "lucide-react";

import {
    PROBLEM_CARD_LIMITS,
} from "./problemCardConfig";

import {
    normalizeStack,
    normalizeHexColor,
    withAlpha,
} from "./problemCardHelpers";


// =========================================================
// CONSTANTS
// =========================================================

const EMPTY_STACK = Object.freeze([]);

const STACK_BADGE_CLASS = `
    inline-flex min-h-6 max-w-full min-w-0

    items-center justify-center gap-1

    rounded-md border

    px-1.5 py-0.5

    text-[10px] font-semibold
    leading-4

    tabular-nums
`;


// =========================================================
// STACK CATEGORY CONFIGURATION
// =========================================================

const STACK_TYPES = Object.freeze({
    language: {
        Icon: Code2,

        label: "Dasturlash tillari",

        shortLabel: "Til",

        singularLabel: "dasturlash tili",

        emptyLabel: "Til belgilanmagan",

        iconClass: `
            text-cyan-600
            dark:text-cyan-400
        `,
    },

    technology: {
        Icon: Tags,

        label: "Texnologiyalar",

        shortLabel: "Tag",

        singularLabel: "texnologiya",

        emptyLabel: "Tag yo‘q",

        iconClass: `
            text-violet-600
            dark:text-violet-400
        `,
    },
});


// =========================================================
// COLORED STACK BADGE
// =========================================================

const StackBadge = memo(({
    item,
}) => {

    // =====================================================
    // SAFE DATA
    // =====================================================

    const name =
        typeof item?.name === "string"
            ? item.name.trim()
            : "";

    const color = normalizeHexColor(
        item?.color
    );

    if (!name) {
        return null;
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <span
            title={name}

            style={{
                borderColor: withAlpha(
                    color,
                    "40"
                ),
            }}

            className={`
                ${STACK_BADGE_CLASS}

                bg-slate-50/90

                text-slate-700

                transition-colors duration-150

                group-hover:bg-white

                dark:bg-white/[0.035]
                dark:text-slate-200

                dark:group-hover:bg-white/[0.055]

                motion-reduce:transition-none
            `}
        >
            {/* STACK COLOR */}

            <span
                aria-hidden="true"

                style={{
                    backgroundColor: color,
                }}

                className="
                    h-1.5 w-1.5

                    shrink-0 rounded-full
                "
            />


            {/* STACK NAME */}

            <span
                className="
                    min-w-0 truncate
                "
            >
                {name}
            </span>

        </span>
    );
});

StackBadge.displayName = "StackBadge";


// =========================================================
// ADDITIONAL STACK ITEMS
// =========================================================

const MoreBadge = memo(({
    items = EMPTY_STACK,
    type = "language",
}) => {

    if (
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return null;
    }

    const config =
        STACK_TYPES[type] ??
        STACK_TYPES.language;

    const names = items
        .map((item) => item?.name)
        .filter(Boolean)
        .join(", ");

    const label =
        `${items.length} ta qo‘shimcha ${config.singularLabel}`;

    return (
        <span
            title={names || label}

            className={`
                ${STACK_BADGE_CLASS}

                shrink-0

                border-indigo-200/80

                bg-indigo-50

                font-mono font-bold

                text-indigo-700

                dark:border-indigo-400/15
                dark:bg-indigo-400/[0.07]
                dark:text-indigo-300
            `}
        >
            <span aria-hidden="true">
                +{items.length}
            </span>

            <span className="sr-only">
                {label}

                {names ? `: ${names}` : ""}
            </span>

        </span>
    );
});

MoreBadge.displayName = "MoreBadge";


// =========================================================
// EMPTY STACK LABEL
// =========================================================

const EmptyStackLabel = memo(({
    type = "language",
}) => {

    const config =
        STACK_TYPES[type] ??
        STACK_TYPES.language;

    return (
        <span
            className="
                inline-flex min-h-6 max-w-full

                items-center

                rounded-md

                border border-dashed
                border-slate-200

                px-1.5 py-0.5

                text-[10px] font-medium
                leading-4

                text-slate-400

                dark:border-white/[0.07]
                dark:text-slate-500
            "
        >
            {config.emptyLabel}
        </span>
    );
});

EmptyStackLabel.displayName =
    "EmptyStackLabel";


// =========================================================
// STACK CATEGORY LABEL
// =========================================================

const StackCategoryLabel = memo(({
    config,
    count,
}) => {

    const Icon = config.Icon;

    return (
        <div
            title={`${config.label}: ${count} ta`}

            className="
                flex min-h-6 min-w-0

                items-center gap-1

                font-mono text-[9px]

                font-bold uppercase

                tracking-wider

                text-slate-500

                dark:text-slate-400
            "
        >
            <Icon
                size={12}
                strokeWidth={1.9}
                aria-hidden="true"

                className={`
                    shrink-0
                    ${config.iconClass}
                `}
            />

            <span className="truncate">
                {config.shortLabel}
            </span>

            <span className="sr-only">
                : {count} ta
            </span>

        </div>
    );
});

StackCategoryLabel.displayName =
    "StackCategoryLabel";


// =========================================================
// COMPACT STACK SECTION
// =========================================================

const StackSection = memo(({
    type = "language",
    items = EMPTY_STACK,
    limit = 2,
}) => {

    // =====================================================
    // SAFE DATA
    // =====================================================

    const safeItems = Array.isArray(items)

        ? items

        : EMPTY_STACK;

    const safeLimit =
        Number.isSafeInteger(limit) &&
        limit > 0

            ? limit

            : 2;

    const visibleItems =
        safeItems.slice(0, safeLimit);

    const hiddenItems =
        safeItems.slice(safeLimit);

    const config =
        STACK_TYPES[type] ??
        STACK_TYPES.language;


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label={config.label}

            className="
                grid w-full min-w-0

                grid-cols-[48px_minmax(0,1fr)]

                items-start gap-1.5
            "
        >

            {/* CATEGORY LABEL */}

            <StackCategoryLabel

                config={config}

                count={safeItems.length}
            />


            {/* STACK ITEMS */}

            <div
                className="
                    flex min-h-6 min-w-0

                    flex-wrap items-center

                    gap-1
                "
            >

                {visibleItems.length > 0 ? (
                    <>

                        {visibleItems.map(
                            (item, index) => (
                                <StackBadge
                                    key={
                                        `${type}-${item.id ?? item.name}-${index}`
                                    }

                                    item={item}
                                />
                            )
                        )}


                        {/* HIDDEN ITEM COUNT */}

                        <MoreBadge
                            items={hiddenItems}

                            type={type}
                        />

                    </>
                ) : (

                    <EmptyStackLabel

                        type={type}
                    />

                )}

            </div>
        </section>
    );
});

StackSection.displayName = "StackSection";


// =========================================================
// FSOCIETY — COMPACT PROBLEM CARD STACK
// =========================================================
//
// Preserved:
//
// - Programming languages
// - Technologies
// - Backend and normalized data support
// - Stack colors
// - Configured item limits
// - Additional item count (+N)
// - Empty stack states
// - Light / Dark Mode
//
// Improved:
//
// - Compact inline category labels
// - Reduced badge sizes
// - Removed repeated icons
// - Reduced vertical spacing
// - Responsive wrapping
//
// =========================================================

const ProblemCardStack = ({
    languages = EMPTY_STACK,

    technologies = EMPTY_STACK,
}) => {

    // =====================================================
    // NORMALIZE INPUT DATA
    // =====================================================

    const normalizedLanguages = useMemo(

        () => normalizeStack(languages),

        [languages]
    );

    const normalizedTechnologies = useMemo(

        () => normalizeStack(technologies),

        [technologies]
    );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                mb-2

                flex w-full min-w-0

                flex-col gap-1.5

                border-t border-slate-100

                pt-2

                dark:border-white/[0.06]
            "
        >

            {/* PROGRAMMING LANGUAGES */}

            <StackSection
                type="language"

                items={normalizedLanguages}

                limit={
                    PROBLEM_CARD_LIMITS.languages
                }
            />


            {/* TECHNOLOGIES */}

            <StackSection
                type="technology"

                items={normalizedTechnologies}

                limit={
                    PROBLEM_CARD_LIMITS.technologies
                }
            />

        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemCardStack);

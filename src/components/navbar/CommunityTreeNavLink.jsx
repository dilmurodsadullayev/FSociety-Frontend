// src/components/navbar/CommunityTreeNavLink.jsx

import React, {
    memo,
    useId,
} from "react";

import {
    Link,
    useLocation,
} from "react-router-dom";

import {
    TreePine,
} from "lucide-react";


// =========================================================
// FSOCIETY — COMMUNITY TREE NAVBAR BUTTON
// =========================================================

const COMMUNITY_TREE_PATH =
    "/community-tree";


// =========================================================
// COMPONENT
// =========================================================

function CommunityTreeNavLink({

    isActive,

    onNavigate,

    className = "",

}) {

    const location = useLocation();

    const tooltipId = useId();


    // =====================================================
    // ACTIVE ROUTE
    // =====================================================

    const active =

        typeof isActive === "function"

            ? isActive(COMMUNITY_TREE_PATH)

            : (

                location.pathname === COMMUNITY_TREE_PATH ||

                location.pathname.startsWith(
                    `${COMMUNITY_TREE_PATH}/`
                )

            );


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div
            className="
                group/tree

                relative inline-flex

                shrink-0

                items-center justify-center
            "
        >

            {/* =============================================
                TREE BUTTON
            ============================================== */}

            <Link

                to={COMMUNITY_TREE_PATH}

                onClick={onNavigate}

                aria-label="Yangi yil archasi"

                aria-describedby={tooltipId}

                aria-current={
                    active
                        ? "page"
                        : undefined
                }

                className={`
                    relative

                    inline-flex h-10 w-10
                    shrink-0

                    items-center justify-center

                    rounded-xl border

                    transition-all duration-200

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-emerald-400

                    motion-reduce:transition-none

                    ${
                        active

                            ? `
                                border-emerald-400/50
                                bg-emerald-100
                                text-emerald-700

                                shadow-lg
                                shadow-emerald-500/10

                                dark:border-emerald-400/40
                                dark:bg-emerald-400/15
                                dark:text-emerald-300
                            `

                            : `
                                border-emerald-200
                                bg-emerald-50
                                text-emerald-600

                                hover:border-emerald-400/50
                                hover:bg-emerald-100

                                hover:shadow-lg
                                hover:shadow-emerald-500/10

                                dark:border-emerald-400/15
                                dark:bg-emerald-400/[0.07]
                                dark:text-emerald-400

                                dark:hover:border-emerald-400/35
                                dark:hover:bg-emerald-400/15
                                dark:hover:text-emerald-300
                            `
                    }

                    ${className}
                `}

            >

                {/* TREE ICON */}

                <TreePine

                    size={21}

                    strokeWidth={2.2}

                    aria-hidden="true"

                    className="
                        transition-transform
                        duration-300

                        group-hover/tree:scale-110

                        motion-reduce:transform-none
                        motion-reduce:transition-none

                        drop-shadow-[0_0_5px_rgba(16,185,129,0.25)]
                    "

                />


                {/* ACTIVE INDICATOR */}

                {active && (

                    <span
                        aria-hidden="true"
                        className="
                            pointer-events-none

                            absolute bottom-0.5

                            h-0.5 w-3

                            rounded-full

                            bg-emerald-500
                            dark:bg-emerald-300
                        "
                    />

                )}

            </Link>


            {/* =============================================
                CUSTOM TOOLTIP
            ============================================== */}

            <div

                id={tooltipId}

                role="tooltip"

                className="
                    pointer-events-none

                    absolute left-1/2 top-full
                    z-[100]

                    mt-3

                    -translate-x-1/2
                    translate-y-1

                    whitespace-nowrap

                    rounded-xl border

                    border-slate-200
                    bg-white

                    px-3.5 py-2.5

                    text-center

                    shadow-xl

                    invisible opacity-0

                    transition-all duration-200

                    group-hover/tree:visible
                    group-hover/tree:translate-y-0
                    group-hover/tree:opacity-100

                    group-focus-within/tree:visible
                    group-focus-within/tree:translate-y-0
                    group-focus-within/tree:opacity-100

                    dark:border-white/10
                    dark:bg-[#111827]

                    motion-reduce:transition-none
                "

            >

                {/* TOOLTIP ARROW */}

                <span
                    aria-hidden="true"
                    className="
                        absolute -top-[5px]
                        left-1/2

                        h-2.5 w-2.5

                        -translate-x-1/2
                        rotate-45

                        border-l border-t

                        border-slate-200
                        bg-white

                        dark:border-white/10
                        dark:bg-[#111827]
                    "
                />


                {/* TOOLTIP TITLE */}

                <div
                    className="
                        relative

                        text-xs font-semibold

                        text-emerald-700
                        dark:text-emerald-300
                    "
                >

                    Yangi yil archasi

                </div>


                {/* TOOLTIP DESCRIPTION */}

                <div
                    className="
                        mt-1

                        text-[10px]

                        text-slate-500
                        dark:text-slate-400
                    "
                >

                    Hamjamiyat archasiga o‘tish

                </div>

            </div>

        </div>

    );

}


// =========================================================
// EXPORT
// =========================================================

export default memo(CommunityTreeNavLink);
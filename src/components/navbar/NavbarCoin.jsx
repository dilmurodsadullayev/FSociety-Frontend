// src/components/navbar/NavbarCoin.jsx

import React, { memo, useMemo } from "react";

import { NavLink } from "react-router-dom";

import FCoinIcon from "../../assests/coin/fcoin.png";

import {
    formatCompactNumber,
    formatFullNumber,
} from "../../utils/formatCompactNumber";

// =========================================================
// FSOCIETY — NAVBAR FCOIN WALLET
//
// Features:
// - Unified FCoin wallet navigation
// - Compact FCoin balance
// - Full balance tooltip
// - Existing FCoin image
// - Active route indication
// - Responsive design
// - Light / Dark Mode
// - Reduced motion support
// - Accessible balance information
//
// Backend balance values are never modified.
// =========================================================


// =========================================================
// SHARED FCOIN WALLET ROUTE
// =========================================================

export const FCOIN_WALLET_PATH = "/fcoin";


// =========================================================
// SHARED BASE CLASSES
// =========================================================

const COIN_LINK_CLASSES = `
    group/fcoin relative

    inline-flex h-9 min-w-0 shrink-0
    items-center justify-center

    gap-1.5
    overflow-hidden whitespace-nowrap

    rounded-full border

    bg-gradient-to-r
    from-amber-50
    to-orange-50/90

    py-1 pl-1 pr-2.5

    shadow-[0_3px_12px_rgba(180,83,9,0.06)]

    transition-[border-color,background-color,box-shadow]
    duration-200

    hover:shadow-[0_5px_18px_rgba(180,83,9,0.10)]

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-amber-500
    focus-visible:ring-offset-2

    dark:from-amber-400/[0.06]
    dark:to-orange-400/[0.03]

    dark:shadow-none
    dark:focus-visible:ring-offset-[#080c12]

    sm:h-10

    motion-reduce:transition-none
`;


// =========================================================
// ACTIVE FCOIN LINK
// =========================================================

const ACTIVE_COIN_CLASSES = `
    border-amber-500/70

    ring-1 ring-inset
    ring-amber-500/15

    from-amber-100
    to-orange-50

    dark:border-amber-400/60
    dark:from-amber-400/[0.14]
    dark:to-orange-400/[0.08]

    dark:ring-amber-400/15
`;


// =========================================================
// INACTIVE FCOIN LINK
// =========================================================

const INACTIVE_COIN_CLASSES = `
    border-amber-400/30

    hover:border-amber-400/60

    dark:border-amber-400/20
    dark:hover:border-amber-400/40
`;


// =========================================================
// MAIN NAVBAR FCOIN COMPONENT
// =========================================================

function NavbarCoin({
    coins = 0,
    className = "",
    onNavigate,
}) {
    // =====================================================
    // BALANCE FORMATTING
    //
    // Preserve the existing compact formatter.
    //
    // 2706553 -> 2.7M
    //
    // Full balance remains available through tooltip
    // and accessible text.
    // =====================================================

    const {
        compactBalance,
        fullBalance,
    } = useMemo(
        () => ({
            compactBalance: formatCompactNumber(coins),
            fullBalance: formatFullNumber(coins),
        }),
        [coins]
    );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <NavLink
            to={FCOIN_WALLET_PATH}

            end

            onClick={onNavigate}

            aria-label={
                `FCoin hamyoni. Balans: ${fullBalance} FCoin`
            }

            title={`${fullBalance} FCoin — Hamyonni ochish`}

            className={({ isActive }) => `
                ${COIN_LINK_CLASSES}

                ${isActive
                    ? ACTIVE_COIN_CLASSES
                    : INACTIVE_COIN_CLASSES}

                ${className}
            `}
        >
            {({ isActive }) => (
                <>
                    {/* =====================================
                        HOVER LIGHT
                    ===================================== */}

                    <span
                        aria-hidden="true"

                        className={`
                            pointer-events-none
                            absolute inset-0

                            bg-amber-400/[0.05]

                            transition-opacity
                            duration-200

                            group-hover/fcoin:opacity-100

                            motion-reduce:transition-none

                            ${isActive
                                ? "opacity-100"
                                : "opacity-0"}
                        `}
                    />


                    {/* =====================================
                        ORIGINAL FCOIN ICON
                    ===================================== */}

                    <span
                        aria-hidden="true"

                        className="
                            relative z-10

                            grid h-7 w-7 shrink-0
                            place-items-center

                            rounded-full border

                            border-amber-400/30
                            bg-amber-400/[0.12]

                            transition-transform
                            duration-200

                            group-hover/fcoin:scale-105
                            group-hover/fcoin:rotate-[8deg]

                            dark:border-amber-400/20
                            dark:bg-amber-400/[0.07]

                            sm:h-8 sm:w-8

                            motion-reduce:transform-none
                            motion-reduce:transition-none
                        "
                    >
                        <img
                            src={FCoinIcon}
                            alt=""

                            draggable={false}
                            decoding="async"

                            width={26}
                            height={26}

                            className="
                                h-5 w-5
                                select-none object-contain

                                sm:h-6 sm:w-6
                            "
                        />
                    </span>


                    {/* =====================================
                        COMPACT BALANCE
                    ===================================== */}

                    <span
                        aria-hidden="true"

                        className="
                            relative z-10 min-w-0

                            font-mono
                            text-[12px]
                            font-extrabold

                            leading-none
                            tracking-tight
                            tabular-nums

                            text-amber-800

                            transition-colors
                            duration-200

                            group-hover/fcoin:text-amber-700

                            dark:text-amber-300
                            dark:group-hover/fcoin:text-amber-200

                            sm:text-[13px]

                            motion-reduce:transition-none
                        "
                    >
                        {compactBalance}
                    </span>


                    {/* =====================================
                        ACTIVE WALLET INDICATOR
                    ===================================== */}

                    {isActive && (
                        <span
                            aria-hidden="true"

                            className="
                                pointer-events-none
                                absolute bottom-[2px]
                                left-1/2

                                h-[2px] w-4
                                -translate-x-1/2

                                rounded-full

                                bg-amber-500
                                dark:bg-amber-300
                            "
                        />
                    )}


                    {/* =====================================
                        FULL BALANCE — SCREEN READERS
                    ===================================== */}

                    <span className="sr-only">
                        To‘liq balans: {fullBalance} FCoin
                    </span>
                </>
            )}
        </NavLink>
    );
}


// =========================================================
// EXPORT
// =========================================================

export default memo(NavbarCoin);
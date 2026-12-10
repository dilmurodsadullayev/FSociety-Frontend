// src/components/fcoin/wallet/FCoinWalletHeader.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";
import {
    ArrowUpRight,
    Coins,
    RefreshCw,
    ShoppingBag,
} from "lucide-react";

const FRAME_SHOP_ROUTE = "/frames/shop";

// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    relative isolate w-full min-w-0
    overflow-hidden rounded-xl border
    border-slate-200/90
    bg-white/95 shadow-sm

    dark:border-white/[0.08]
    dark:bg-[#141c28]/95
`;

const BUTTON_CLASS = `
    inline-flex min-h-[40px] min-w-0
    items-center justify-center gap-2
    rounded-lg border px-3 py-2
    text-xs font-semibold

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-amber-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    transition-colors
    motion-reduce:transition-none
`;

const SHOP_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border-amber-200
    bg-amber-50 text-amber-800

    hover:border-amber-300
    hover:bg-amber-100

    dark:border-amber-400/20
    dark:bg-amber-400/10
    dark:text-amber-300
    dark:hover:bg-amber-400/15
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border-slate-200
    bg-slate-50 text-slate-600

    hover:border-amber-300
    hover:text-amber-700

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:border-amber-400/25
    dark:hover:text-amber-300
`;

// =========================================================
// HEADER DECORATIONS
// =========================================================

const HeaderDecorations = memo(function HeaderDecorations() {
    return (
        <div
            aria-hidden="true"
            className="
                pointer-events-none absolute
                inset-0 -z-10 overflow-hidden
            "
        >
            {/* Golden accent */}

            <div
                className="
                    absolute inset-x-0 top-0
                    h-[2px] bg-gradient-to-r
                    from-amber-500
                    via-yellow-400/35
                    to-transparent
                "
            />

            {/* Ambient glow */}

            <div
                className="
                    absolute -right-12 -top-20
                    h-48 w-48 rounded-full
                    bg-amber-400/10 blur-3xl
                    dark:bg-amber-400/[0.06]
                "
            />
        </div>
    );
});

// =========================================================
// HEADER IDENTITY
// =========================================================

const WalletIdentity = memo(function WalletIdentity() {
    return (
        <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
                className="
                    flex h-11 w-11 shrink-0
                    items-center justify-center
                    rounded-xl border

                    border-amber-200
                    bg-amber-100/70
                    text-amber-700

                    dark:border-amber-400/15
                    dark:bg-amber-400/10
                    dark:text-amber-300

                    sm:h-12 sm:w-12
                "
            >
                <Coins
                    size={25}
                    strokeWidth={1.7}
                    aria-hidden="true"
                />
            </div>

            <div className="min-w-0 flex-1">
                <p
                    className="
                        break-words font-mono
                        text-[9px] font-bold
                        tracking-wider
                        text-amber-700

                        sm:text-[10px]
                        dark:text-amber-400
                    "
                >
                    FSOCIETY / ECONOMY CENTER
                </p>

                <h1
                    className="
                        mt-0.5 break-words
                        text-2xl font-black
                        leading-tight tracking-tight

                        text-slate-900
                        dark:text-slate-100

                        sm:text-3xl
                    "
                >
                    F
                    <span className="text-amber-600 dark:text-amber-400">
                        Coin
                    </span>
                </h1>

                <p
                    className="
                        mt-0.5 break-words
                        text-[11px] leading-relaxed

                        text-slate-500
                        dark:text-slate-400

                        sm:text-xs
                    "
                >
                    Hamyon, tranzaksiyalar va mukofotlar markazi.
                </p>
            </div>
        </div>
    );
});

// =========================================================
// REFRESH ACTION
// =========================================================

const RefreshAction = memo(function RefreshAction({
    loading,
    disabled,
    onRefresh,
}) {
    if (typeof onRefresh !== "function") {
        return null;
    }

    return (
        <button
            type="button"
            title="FCoin ma’lumotlarini yangilash"
            aria-label="FCoin ma’lumotlarini yangilash"
            aria-busy={loading}
            disabled={disabled || loading}
            onClick={onRefresh}
            className={`
                ${SECONDARY_BUTTON_CLASS}
                flex-1 sm:flex-none
            `}
        >
            <RefreshCw
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
                className={`
                    shrink-0
                    ${loading ? "motion-safe:animate-spin" : ""}
                `}
            />

            <span className="min-w-0 break-words">
                {loading ? "Yangilanmoqda" : "Yangilash"}
            </span>
        </button>
    );
});

// =========================================================
// FRAME SHOP ACTION
// =========================================================

const FrameShopAction = memo(function FrameShopAction() {
    return (
        <Link
            to={FRAME_SHOP_ROUTE}
            className={`
                ${SHOP_BUTTON_CLASS}
                flex-1 sm:flex-none
            `}
        >
            <ShoppingBag
                size={16}
                strokeWidth={1.8}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                Do‘kon
            </span>

            <ArrowUpRight
                size={13}
                strokeWidth={1.8}
                className="shrink-0"
                aria-hidden="true"
            />
        </Link>
    );
});

// =========================================================
// MAIN FCOIN WALLET HEADER
// =========================================================

function FCoinWalletHeader({
    loading = false,
    disabled = false,
    onRefresh,
    className = "",
}) {
    return (
        <header className={`${PANEL_CLASS} ${className}`}>
            <HeaderDecorations />

            <div
                className="
                    flex min-w-0 flex-col
                    gap-3 p-3

                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                    sm:p-4
                "
            >
                <WalletIdentity />

                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-center gap-2
                        sm:shrink-0
                    "
                >
                    <RefreshAction
                        loading={loading}
                        disabled={disabled}
                        onRefresh={onRefresh}
                    />

                    <FrameShopAction />
                </div>
            </div>
        </header>
    );
}

export default memo(FCoinWalletHeader);
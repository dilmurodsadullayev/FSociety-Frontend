// src/components/fcoin/wallet/FCoinBalanceCard.jsx

import React, { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";

import {
    AlertCircle,
    ShieldCheck,
    Wallet,
} from "lucide-react";

import FCoinImage from "../../../assests/coin/fcoin.png";

// =========================================================
// WALLET CONFIGURATION
// =========================================================

const COIN_ANIMATION = {
    y: [0, -5, 0],
    rotateY: [0, 8, 0],
};

const COIN_TRANSITION = {
    duration: 4,
    repeat: Infinity,
    ease: "easeInOut",
};

const CARD_CLASS = `
    relative isolate w-full min-w-0
    overflow-hidden rounded-xl border
    border-amber-200/90

    bg-gradient-to-br
    from-amber-50 via-white to-orange-50/60
    shadow-sm

    dark:border-amber-400/15
    dark:from-[#2a251d]
    dark:via-[#1c2129]
    dark:to-[#141c28]
`;

// =========================================================
// SAFE BALANCE FORMATTER
// =========================================================

const formatBalance = (value) => {
    let raw;

    if (typeof value === "number") {
        if (!Number.isSafeInteger(value)) {
            return null;
        }

        raw = String(value);

    } else if (
        typeof value === "string" ||
        typeof value === "bigint"
    ) {
        raw = String(value).trim();

    } else {
        return null;
    }

    if (!/^-?\d+$/.test(raw)) {
        return null;
    }

    const negative = raw.startsWith("-");

    const digits = raw
        .replace(/^-/, "")
        .replace(/^0+(?=\d)/, "");

    const formatted = digits.replace(
        /\B(?=(\d{3})+(?!\d))/g,
        "\u00a0"
    );

    const sign =
        negative && digits !== "0"
            ? "-"
            : "";

    return `${sign}${formatted}`;
};

const normalizeUsername = (value) =>
    typeof value === "string"
        ? value.trim().replace(/^@+/, "")
        : "";

// =========================================================
// WALLET BACKGROUND DECORATIONS
// =========================================================

const WalletDecorations = memo(function WalletDecorations() {
    return (
        <div
            aria-hidden="true"
            className="
                pointer-events-none absolute
                inset-0 -z-10 overflow-hidden
            "
        >
            {/* Top golden accent */}

            <div
                className="
                    absolute inset-x-0 top-0
                    h-[2px] bg-gradient-to-r
                    from-amber-500
                    via-yellow-400/50
                    to-transparent
                "
            />

            {/* Ambient glow */}

            <div
                className="
                    absolute -right-12 -top-16
                    h-48 w-48 rounded-full
                    bg-amber-400/15 blur-3xl
                    dark:bg-amber-400/10
                "
            />

            {/* Decorative rings */}

            <div
                className="
                    absolute -bottom-20 -right-12
                    h-52 w-52 rounded-full
                    border border-amber-500/[0.08]
                "
            />

            <div
                className="
                    absolute -bottom-12 -right-5
                    h-40 w-40 rounded-full
                    border border-amber-500/[0.06]
                "
            />
        </div>
    );
});

// =========================================================
// ANIMATED FCOIN IMAGE
// =========================================================

const WalletCoinImage = memo(function WalletCoinImage() {
    const reducedMotion = Boolean(useReducedMotion());

    return (
        <div
            aria-hidden="true"
            className="
                pointer-events-none relative
                flex h-[76px] w-[76px] shrink-0
                items-center justify-center

                sm:h-24 sm:w-24
                lg:h-28 lg:w-28
            "
        >
            {/* Golden glow */}

            <div
                className="
                    absolute inset-3 rounded-full
                    bg-amber-400/25 blur-xl
                    dark:bg-amber-400/20
                "
            />

            {/* Outer ring */}

            <div
                className="
                    absolute inset-0 rounded-full
                    border border-amber-500/10
                    dark:border-amber-400/10
                "
            />

            {/* Inner ring */}

            <div
                className="
                    absolute inset-2 rounded-full
                    border border-amber-500/20
                    dark:border-amber-400/15
                "
            />

            {/* Original FCoin asset */}

            <motion.img
                src={FCoinImage}
                alt=""
                decoding="async"
                draggable={false}
                initial={false}
                animate={
                    reducedMotion
                        ? { y: 0, rotateY: 0 }
                        : COIN_ANIMATION
                }
                transition={
                    reducedMotion
                        ? { duration: 0 }
                        : COIN_TRANSITION
                }
                className="
                    relative z-10
                    h-[76%] w-[76%]
                    select-none object-contain
                    drop-shadow-[0_0_14px_rgba(250,204,21,0.25)]
                "
            />
        </div>
    );
});

// =========================================================
// BALANCE SKELETON
// =========================================================

const BalanceSkeleton = memo(function BalanceSkeleton() {
    return (
        <div
            role="status"
            aria-label="FCoin balansi yuklanmoqda"
            className="mt-2 space-y-2"
        >
            <div
                aria-hidden="true"
                className="
                    h-9 w-44 max-w-full
                    rounded-lg bg-amber-500/10
                    motion-safe:animate-pulse
                    dark:bg-amber-400/10
                "
            />

            <div
                aria-hidden="true"
                className="
                    h-2.5 w-24 max-w-full
                    rounded bg-slate-200/80
                    motion-safe:animate-pulse
                    dark:bg-white/[0.06]
                "
            />
        </div>
    );
});

// =========================================================
// BALANCE VALUE
// =========================================================

const BalanceValue = memo(function BalanceValue({
    formattedBalance,
    loading,
}) {
    if (loading && formattedBalance === null) {
        return <BalanceSkeleton />;
    }

    return (
        <div
            aria-live="polite"
            aria-atomic="true"
            className="
                mt-2 flex min-w-0 flex-wrap
                items-baseline gap-x-2 gap-y-0.5
            "
        >
            <span
                className="
                    min-w-0 break-words
                    [overflow-wrap:anywhere]

                    text-[clamp(1.55rem,3vw,2.6rem)]
                    font-black leading-tight
                    tracking-tight tabular-nums

                    text-slate-900
                    dark:text-amber-300
                "
            >
                {formattedBalance ?? "—"}
            </span>

            <span
                className="
                    shrink-0 text-xs font-bold
                    text-amber-700
                    dark:text-amber-400
                    sm:text-sm
                "
            >
                FCoin
            </span>
        </div>
    );
});

// =========================================================
// WALLET OWNER
// =========================================================

const WalletOwner = memo(function WalletOwner({
    username,
}) {
    const normalizedUsername =
        normalizeUsername(username);

    return (
        <div className="mt-2 min-w-0">
            {normalizedUsername && (
                <p
                    title={`@${normalizedUsername}`}
                    className="
                        truncate text-xs font-semibold
                        text-slate-700
                        dark:text-slate-300
                    "
                >
                    @{normalizedUsername}
                </p>
            )}

            <p
                className="
                    mt-0.5 break-words
                    text-[11px] leading-relaxed
                    text-slate-500
                    dark:text-slate-400
                "
            >
                FSociety ichidagi shaxsiy hamyoningiz.
            </p>
        </div>
    );
});

// =========================================================
// WALLET STATUS
// =========================================================

const WalletStatus = memo(function WalletStatus({
    loading,
    stale,
    hasBalance,
}) {
    const unavailable = !hasBalance;

    const statusText = loading
        ? "Yangilanmoqda..."
        : stale && hasBalance
            ? "Oxirgi ma’lum balans"
            : unavailable
                ? "Balans mavjud emas"
                : "Shaxsiy hamyon";

    return (
        <footer
            className="
                flex min-w-0 flex-wrap
                items-center justify-between
                gap-x-3 gap-y-1.5

                border-t border-amber-500/10
                px-3 py-2.5

                dark:border-amber-400/10
                sm:px-4
            "
        >
            <div
                className="
                    inline-flex min-w-0
                    items-center gap-1.5
                "
            >
                {loading ? (
                    <span
                        aria-hidden="true"
                        className="
                            h-1.5 w-1.5 shrink-0
                            rounded-full bg-amber-500
                            motion-safe:animate-pulse
                        "
                    />
                ) : stale || unavailable ? (
                    <AlertCircle
                        size={14}
                        strokeWidth={1.8}
                        className="
                            shrink-0 text-amber-600
                            dark:text-amber-400
                        "
                        aria-hidden="true"
                    />
                ) : (
                    <ShieldCheck
                        size={14}
                        strokeWidth={1.8}
                        className="
                            shrink-0 text-emerald-600
                            dark:text-emerald-400
                        "
                        aria-hidden="true"
                    />
                )}

                <span
                    role="status"
                    className="
                        break-words text-[10px]
                        font-semibold
                        text-slate-600
                        dark:text-slate-300
                    "
                >
                    {statusText}
                </span>
            </div>

            <span
                className="
                    font-mono text-[10px]
                    font-semibold tracking-wide
                    text-amber-700
                    dark:text-amber-400
                "
            >
                FIXCOIN ECONOMY
            </span>
        </footer>
    );
});

// =========================================================
// MAIN FCOIN BALANCE CARD
// =========================================================

function FCoinBalanceCard({
    balance = null,
    username = "",
    loading = false,
    stale = false,
    className = "",
}) {
    const formattedBalance = formatBalance(balance);

    const hasBalance = formattedBalance !== null;

    return (
        <article
            aria-label="FCoin balansingiz"
            aria-busy={loading}
            className={`
                ${CARD_CLASS}
                flex h-full flex-col
                ${className}
            `}
        >
            <WalletDecorations />

            {/* Main wallet content */}

            <div
                className="
                    flex min-w-0 flex-1
                    items-center justify-between
                    gap-2 p-3
                    sm:gap-4 sm:p-4
                "
            >
                <div className="min-w-0 flex-1">
                    <div
                        className="
                            flex min-w-0 items-center
                            gap-1.5
                            font-mono text-[10px]
                            font-bold tracking-wider
                            text-amber-700
                            dark:text-amber-400
                        "
                    >
                        <Wallet
                            size={14}
                            strokeWidth={1.8}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        JORIY BALANS
                    </div>

                    <BalanceValue
                        formattedBalance={formattedBalance}
                        loading={loading}
                    />

                    <WalletOwner username={username} />
                </div>

                <WalletCoinImage />
            </div>

            {/* Wallet footer */}

            <WalletStatus
                loading={loading}
                stale={stale}
                hasBalance={hasBalance}
            />
        </article>
    );
}

export default memo(FCoinBalanceCard);
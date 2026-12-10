// src/components/FCoin.jsx

import React, {
    memo,
    useCallback,
    useRef,
} from "react";

import { useReducedMotion } from "framer-motion";

// =========================================================
// FCOIN WALLET
// =========================================================

import FCoinWalletHeader
    from "./fcoin/wallet/FCoinWalletHeader";

import FCoinWalletOverview
    from "./fcoin/wallet/FCoinWalletOverview";

// =========================================================
// FCOIN TRANSACTIONS
// =========================================================

import FCoinTransactionPanel
    from "./fcoin/transactions/FCoinTransactionPanel";

// =========================================================
// FCOIN GUIDE
// =========================================================

import FCoinGuidePanel
    from "./fcoin/guide/FCoinGuidePanel";

import FCoinRulesPanel
    from "./fcoin/guide/FCoinRulesPanel";

// =========================================================
// FCOIN EFFECTS
// =========================================================

import FCoinFloatingParticles
    from "./fcoin/effects/FCoinFloatingParticles";

// =========================================================
// FCOIN CONTROLLER
// =========================================================

import useFCoinWallet
    from "../hooks/fcoin/useFCoinWallet";

// =========================================================
// SHARED PAGE STYLES
// =========================================================

const PAGE_CLASS = `
    relative isolate
    w-full min-w-0
    overflow-x-clip
    bg-transparent
    text-slate-900
    dark:bg-transparent
    dark:text-slate-100
`;

const CONTAINER_CLASS = `
    relative z-10
    mx-auto w-full min-w-0
    max-w-[1440px]

    px-3 pt-3 pb-6

    sm:px-4 sm:pt-4 sm:pb-8

    lg:px-5
`;

const CONTENT_GRID_CLASS = `
    grid w-full min-w-0
    grid-cols-1 items-start gap-3

    lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.58fr)]

    xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.55fr)]
`;

// =========================================================
// FCOIN GUIDE SIDEBAR
//
// No sticky positioning.
// Expanded content remains accessible on short screens.
// =========================================================

const FCoinGuideSidebar = memo(
    function FCoinGuideSidebar() {
        return (
            <aside
                aria-label="FCoin qo‘llanmasi va qoidalari"
                className="
                    flex w-full min-w-0
                    flex-col gap-3
                "
            >
                <FCoinGuidePanel
                    defaultTab="earn"
                    initialVisibleCount={6}

                    showAbout
                    defaultAboutExpanded={false}

                    showFeedback
                    defaultFeedbackExpanded={false}
                />

                <FCoinRulesPanel
                    showRoadmap
                />
            </aside>
        );
    }
);

// =========================================================
// FCOIN ECONOMY CENTER
//
// One unified page:
//
// - Current wallet balance
// - Standard rewards
// - Quick access actions
// - Private transaction history
// - Server-side direction filtering
// - Pagination
// - Feedback rewards
// - Economy guide
// - Economy rules and roadmap
// - Responsive floating FCoin particles
//
// Global Winter Background is managed by App.js.
// =========================================================

function FCoin() {
    const wallet = useFCoinWallet();

    const transactionSectionRef = useRef(null);

    const reducedMotion = useReducedMotion();

    const {
        username,

        balance,
        balanceLoading,
        balanceStale,

        transactions,
        count,

        status,
        error,

        filter,
        pageSize,
        currentPage,
        totalPages,

        canGoPrevious,
        canGoNext,

        isLoading,
        disabled,

        directionFilteringEnabled,

        handleFilterChange,
        handlePageSizeChange,
        handlePageChange,
        handleRefresh,
        handleReset,
    } = wallet;

    // =====================================================
    // TRANSACTION SCROLL
    //
    // Return to the history header after changing pages.
    // Respect the user's reduced motion preference.
    // =====================================================

    const scrollToTransactions = useCallback(() => {
        const element = transactionSectionRef.current;

        if (
            !element ||
            typeof element.scrollIntoView !== "function"
        ) {
            return;
        }

        element.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start",
        });
    }, [reducedMotion]);

    // =====================================================
    // TRANSACTION PAGE CHANGE
    // =====================================================

    const onTransactionPageChange = useCallback(
        (nextPage) => {
            if (
                disabled ||
                isLoading ||
                !Number.isSafeInteger(nextPage) ||
                nextPage < 1 ||
                nextPage === currentPage
            ) {
                return;
            }

            // Allow page-one recovery after an invalid page.

            if (
                nextPage !== 1 &&
                nextPage > totalPages
            ) {
                return;
            }

            handlePageChange(nextPage);

            scrollToTransactions();
        },
        [
            disabled,
            isLoading,
            currentPage,
            totalPages,
            handlePageChange,
            scrollToTransactions,
        ]
    );

    // =====================================================
    // PAGE RENDER
    // =====================================================

    return (
        <div
            id="fcoin-economy"
            className={PAGE_CLASS}
        >
            {/* ==========================================
                DECORATIVE FCOIN PARTICLES

                Global Winter Background remains active.
                No duplicate page background is created.
            ========================================== */}

            <FCoinFloatingParticles />

            {/* ==========================================
                MAIN ECONOMY CONTAINER
            ========================================== */}

            <main className={CONTAINER_CLASS}>
                <div className="flex w-full min-w-0 flex-col gap-3">

                    {/* ==================================
                        WALLET HEADER

                        - Page identity
                        - Refresh action
                        - Frame shop action
                    ================================== */}

                    <FCoinWalletHeader
                        loading={isLoading}
                        disabled={disabled}
                        onRefresh={handleRefresh}
                    />

                    {/* ==================================
                        WALLET OVERVIEW

                        - Current balance
                        - Biggest standard reward
                        - Bug reward
                        - Quick access actions
                    ================================== */}

                    <FCoinWalletOverview
                        balance={balance}
                        username={username}
                        loading={balanceLoading}
                        stale={balanceStale}
                    />

                    {/* ==================================
                        ECONOMY CONTENT GRID

                        Desktop:
                            History | Guide

                        Mobile:
                            History
                            Guide
                    ================================== */}

                    <div className={CONTENT_GRID_CLASS}>

                        {/* ==============================
                            PRIVATE TRANSACTION HISTORY
                        ============================== */}

                        <div
                            id="fcoin-transactions"
                            ref={transactionSectionRef}
                            className="
                                w-full min-w-0
                                scroll-mt-24
                            "
                        >
                            <FCoinTransactionPanel
                                items={transactions}
                                count={count}

                                status={status}
                                error={error}

                                filter={filter}
                                pageSize={pageSize}

                                currentPage={currentPage}
                                totalPages={totalPages}

                                canGoPrevious={
                                    canGoPrevious
                                }

                                canGoNext={canGoNext}

                                disabled={disabled}

                                directionFilteringEnabled={
                                    directionFilteringEnabled
                                }

                                showFooter

                                onFilterChange={
                                    handleFilterChange
                                }

                                onPageSizeChange={
                                    handlePageSizeChange
                                }

                                onPageChange={
                                    onTransactionPageChange
                                }

                                onRefresh={handleRefresh}

                                onReset={handleReset}
                            />
                        </div>

                        {/* ==============================
                            FCOIN GUIDE AND RULES
                        ============================== */}

                        <FCoinGuideSidebar />

                    </div>
                </div>
            </main>
        </div>
    );
}

export default memo(FCoin);
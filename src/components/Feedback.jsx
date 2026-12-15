
// src/components/Feedback.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    AlertCircle,
    UserRound,
    Users,
    Gift,
    HeartHandshake,
} from "lucide-react";


// =========================================================
// SHARED UI
// =========================================================

import DeleteConfirmationModal from "./DeleteConfirmationModal";


// =========================================================
// FEEDBACK SECTIONS
// =========================================================

import FeedbackHero from "./feedback/FeedbackHero";
import FeedbackStatsSection from "./feedback/FeedbackStatsSection";
import FeedbackMySection from "./feedback/FeedbackMySection";
import FeedbackCommunitySection from "./feedback/FeedbackCommunitySection";


// =========================================================
// FEEDBACK MODALS
// =========================================================

import FeedbackCreateModal from "./feedback/FeedbackCreateModal";
import FeedbackEditModal from "./feedback/FeedbackEditModal";


// =========================================================
// CONTROLLER AND HELPERS
// =========================================================

import useFeedbackPage from "./feedback/useFeedbackPage";

import {
    canModifyFeedback,
} from "./feedback/feedbackHelpers";


// =========================================================
// TAB CONFIGURATION
// =========================================================

const FEEDBACK_TABS = Object.freeze([
    {
        value: "my",
        label: "Mening feedbacklarim",
        Icon: UserRound,
    },
    {
        value: "community",
        label: "Hamjamiyat",
        Icon: Users,
    },
]);


// =========================================================
// SHARED DASHBOARD SURFACE
// =========================================================

const SURFACE_CLASS = `
    relative isolate
    w-full min-w-0

    rounded-2xl
    border border-slate-200/90

    bg-white/95

    shadow-[0_4px_20px_rgba(15,23,42,0.04)]
    backdrop-blur-xl

    dark:border-white/[0.09]
    dark:bg-[#0e1625]/95
    dark:shadow-[0_6px_24px_rgba(0,0,0,0.14)]
`;


// =========================================================
// GLOBAL ERROR
// =========================================================

const FeedbackError = memo(({ message }) => {
    const reduceMotion = useReducedMotion();

    const errorText =
        typeof message === "string"
            ? message.trim()
            : typeof message?.message === "string"
                ? message.message.trim()
                : "";

    return (
        <AnimatePresence initial={false}>
            {errorText && (
                <motion.div
                    key="feedback-global-error"

                    initial={
                        reduceMotion
                            ? false
                            : {
                                opacity: 0,
                                y: -4,
                            }
                    }

                    animate={{
                        opacity: 1,
                        y: 0,
                    }}

                    exit={{
                        opacity: 0,
                        y: -4,
                    }}

                    transition={{
                        duration: reduceMotion ? 0 : 0.18,
                    }}

                    role="alert"

                    className="
                        flex w-full min-w-0
                        items-start gap-2.5

                        rounded-xl
                        border border-rose-200

                        bg-rose-50/95

                        px-3 py-3

                        text-xs font-medium
                        leading-relaxed

                        text-rose-700

                        dark:border-rose-400/20
                        dark:bg-[#261925]/95
                        dark:text-rose-300
                    "
                >
                    <AlertCircle
                        size={17}
                        strokeWidth={1.9}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0"
                    />

                    <span
                        className="
                            min-w-0 flex-1
                            whitespace-pre-wrap
                            break-words
                            [overflow-wrap:anywhere]
                        "
                    >
                        {errorText}
                    </span>
                </motion.div>
            )}
        </AnimatePresence>
    );
});

FeedbackError.displayName = "FeedbackError";


// =========================================================
// TAB BUTTON
// =========================================================

const FeedbackTabButton = memo(({
    item,
    active = false,
    onChange,
}) => {
    const Icon = item.Icon;

    return (
        <button
            type="button"

            aria-pressed={active}

            onClick={() => {
                if (
                    !active &&
                    typeof onChange === "function"
                ) {
                    onChange(item.value);
                }
            }}

            className={`
                relative isolate

                flex min-h-11 min-w-0 flex-1

                items-center justify-center

                gap-1.5 rounded-xl border

                px-2 py-2

                text-xs font-bold

                leading-tight

                transition-colors duration-200

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-indigo-500

                sm:gap-2 sm:px-3
                sm:text-[13px]

                motion-reduce:transition-none

                ${
                    active
                        ? `
                            border-indigo-200
                            bg-indigo-50
                            text-indigo-700

                            dark:border-indigo-400/25
                            dark:bg-indigo-400/[0.12]
                            dark:text-indigo-200
                        `
                        : `
                            border-transparent
                            bg-transparent
                            text-slate-500

                            hover:bg-slate-100
                            hover:text-indigo-700

                            dark:text-slate-400
                            dark:hover:bg-white/[0.045]
                            dark:hover:text-slate-200
                        `
                }
            `}
        >
            <Icon
                size={16}
                strokeWidth={1.9}
                aria-hidden="true"
                className="shrink-0"
            />

            <span
                className="
                    min-w-0
                    break-words
                    text-center
                "
            >
                {item.label}
            </span>

            {active && (
                <span
                    aria-hidden="true"

                    className="
                        pointer-events-none
                        absolute inset-x-5 bottom-0
                        h-[2px] rounded-full

                        bg-gradient-to-r

                        from-indigo-500
                        via-violet-500
                        to-cyan-400
                    "
                />
            )}
        </button>
    );
});

FeedbackTabButton.displayName =
    "FeedbackTabButton";


// =========================================================
// FEEDBACK TABS
// =========================================================

const FeedbackTabs = memo(({
    activeTab = "my",
    onTabChange,
}) => (
    <div
        role="group"
        aria-label="Feedback bo‘limlari"

        className={`
            ${SURFACE_CLASS}

            flex items-stretch gap-1.5

            p-1.5
        `}
    >
        {FEEDBACK_TABS.map((item) => (
            <FeedbackTabButton
                key={item.value}
                item={item}
                active={activeTab === item.value}
                onChange={onTabChange}
            />
        ))}
    </div>
));

FeedbackTabs.displayName = "FeedbackTabs";


// =========================================================
// GUEST INFORMATION
//
// Guests must not see private statistics.
// Reward information remains publicly visible.
// =========================================================

const GuestFeedbackNotice = memo(() => (
    <section
        aria-label="Feedback mukofotlari"

        className={`
            ${SURFACE_CLASS}

            p-3.5 sm:p-4
        `}
    >
        <div
            className="
                grid min-w-0 grid-cols-1

                gap-3

                sm:grid-cols-2 sm:gap-4
            "
        >
            {/* REWARD INFORMATION */}

            <div
                className="
                    flex min-w-0 items-start gap-2.5
                "
            >
                <span
                    className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center

                        rounded-xl

                        bg-amber-50
                        text-amber-600

                        dark:bg-amber-400/[0.09]
                        dark:text-amber-300
                    "
                >
                    <Gift
                        size={20}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </span>

                <div className="min-w-0">
                    <h2
                        className="
                            text-sm font-black
                            text-slate-900
                            dark:text-white
                        "
                    >
                        Fikringiz mukofotga aylansin!
                    </h2>

                    <p
                        className="
                            mt-1 text-xs
                            leading-relaxed
                            text-slate-600
                            dark:text-slate-400
                        "
                    >
                        Foydali feedbacklar uchun amaldagi
                        qoidalarga muvofiq FCoin mukofoti
                        olishingiz mumkin.
                    </p>
                </div>
            </div>


            {/* THANK YOU INFORMATION */}

            <div
                className="
                    flex min-w-0 items-start gap-2.5

                    border-t border-slate-200
                    pt-3

                    sm:border-l sm:border-t-0
                    sm:pl-4 sm:pt-0

                    dark:border-white/[0.07]
                "
            >
                <span
                    className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center

                        rounded-xl

                        bg-indigo-50
                        text-indigo-600

                        dark:bg-indigo-400/[0.09]
                        dark:text-indigo-300
                    "
                >
                    <HeartHandshake
                        size={20}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </span>

                <div className="min-w-0">
                    <h2
                        className="
                            text-sm font-black
                            text-slate-900
                            dark:text-white
                        "
                    >
                        Oldindan rahmat!
                    </h2>

                    <p
                        className="
                            mt-1 text-xs
                            leading-relaxed
                            text-slate-600
                            dark:text-slate-400
                        "
                    >
                        FSociety rivojiga qo‘shayotgan
                        hissangiz uchun tashakkur!
                    </p>

                    <p
                        className="
                            mt-1 font-mono text-[10px]
                            font-bold
                            text-indigo-600
                            dark:text-cyan-300
                        "
                    >
                        — FSociety Team
                    </p>
                </div>
            </div>
        </div>
    </section>
));

GuestFeedbackNotice.displayName =
    "GuestFeedbackNotice";


// =========================================================
// FSOCIETY — FEEDBACK DASHBOARD V2
//
// - Compact command center header
// - 1280px maximum content width
// - 320px desktop sidebar
// - Mobile-first feedback content
// - My / Community tabs
// - Independent skeleton loading
// - Existing CRUD operations
// - FCoin rewards and thank you messages
// - Successful submission modal
// - Global Winter Background
// - Light / Dark Mode
//
// No direct API requests.
// Existing controller remains unchanged.
// =========================================================

const Feedback = () => {

    // =====================================================
    // PAGE CONTROLLER
    // =====================================================

    const {
        // Authentication
        isLoggedIn,

        // Public feedbacks
        publicFeedbacks,
        publicCount,
        publicPagination,
        isPublicLoading,
        hasPublicLoaded,
        handlePublicPageChange,

        // My feedbacks
        myFeedbacks,
        myPagination,
        isMyLoading,
        hasMyLoaded,
        handleMyPageChange,

        // Statistics
        stats,
        isStatsLoading,
        hasStatsLoaded,

        // Status filter
        activeStatus,
        statusFilters,
        setActiveStatus,

        // Create
        isCreateModalOpen,
        handleOpenCreate,
        handleCloseCreate,
        handleCreated,

        // Edit
        editingFeedback,
        isEditModalOpen,
        isUpdating,
        updatingId,
        handleOpenEdit,
        handleCloseEdit,
        handleUpdateFeedback,

        // Delete
        isDeleting,
        deletingId,
        handleDeleteFeedback,

        // Loading / refresh / errors
        isRefreshing,
        isInitialLoading,
        isMyInitialLoading,
        isStatsInitialLoading,
        error,
        handleRefresh,

    } = useFeedbackPage();


    // =====================================================
    // LOCAL UI STATE
    // =====================================================

    const [activeTab, setActiveTab] =
        useState("my");

    const [deleteTarget, setDeleteTarget] =
        useState(null);

    // Keeps the success screen visible even if the
    // existing onCreated callback closes the modal.

    const [
        keepCreateModalOpen,
        setKeepCreateModalOpen,
    ] = useState(false);

    const deleteLockRef = useRef(false);


    // =====================================================
    // NORMALIZED DATA
    // =====================================================

    const loggedIn = Boolean(isLoggedIn);

    const publicItems = Array.isArray(publicFeedbacks)
        ? publicFeedbacks
        : [];

    const myItems = Array.isArray(myFeedbacks)
        ? myFeedbacks
        : [];


    // =====================================================
    // ACTIVE TAB
    //
    // Guests can only access community feedbacks.
    // =====================================================

    const visibleTab = loggedIn
        ? activeTab
        : "community";

    const showMyFeedbacks =
        loggedIn && visibleTab === "my";

    const showCommunityFeedbacks =
        visibleTab === "community";


    // =====================================================
    // INDEPENDENT LOADING STATES
    //
    // Keep the Hero visible.
    // Do not replace the whole page during refresh.
    // =====================================================

    const publicInitialLoading =
        !hasPublicLoaded &&
        publicItems.length === 0 &&
        Boolean(
            isInitialLoading ||
            isPublicLoading
        );

    const myInitialLoading =
        loggedIn &&
        !hasMyLoaded &&
        myItems.length === 0 &&
        Boolean(
            isMyInitialLoading ||
            isMyLoading
        );

    const statsInitialLoading =
        loggedIn &&
        !hasStatsLoaded &&
        Boolean(
            isStatsInitialLoading ||
            isStatsLoading
        );


    // =====================================================
    // GLOBAL MUTATION STATE
    // =====================================================

    const isMutating = Boolean(
        isUpdating || isDeleting
    );


    // =====================================================
    // MODAL STATES
    // =====================================================

    const createModalVisible =
        loggedIn &&
        Boolean(
            isCreateModalOpen ||
            keepCreateModalOpen
        );

    const isDeleteModalOpen =
        loggedIn &&
        Boolean(deleteTarget);

    const deleteTargetTitle =
        String(
            deleteTarget?.title ?? ""
        ).trim() || "Feedback";


    // =====================================================
    // AUTH CHANGE
    //
    // Remove private UI state after logout.
    // =====================================================

    useEffect(() => {
        if (!loggedIn) {
            setDeleteTarget(null);

            setKeepCreateModalOpen(false);

            setActiveTab("my");
        }
    }, [loggedIn]);


    // =====================================================
    // TAB CHANGE
    // =====================================================

    const handleTabChange = useCallback(
        (nextTab) => {
            if (!loggedIn) {
                return;
            }

            const validTab = FEEDBACK_TABS.some(
                (item) => item.value === nextTab
            );

            if (!validTab) {
                return;
            }

            setActiveTab(nextTab);
        },
        [loggedIn]
    );


    // =====================================================
    // CREATE MODAL CLOSE
    // =====================================================

    const handleCloseCreateModal = useCallback(() => {
        setKeepCreateModalOpen(false);

        if (
            typeof handleCloseCreate === "function"
        ) {
            handleCloseCreate();
        }
    }, [handleCloseCreate]);


    // =====================================================
    // SUCCESSFUL FEEDBACK CREATION
    //
    // Refresh existing data using the controller.
    // Do not close the thank you screen prematurely.
    // =====================================================

    const handleFeedbackCreated = useCallback(
        (createdFeedback) => {
            if (!loggedIn) {
                return;
            }

            setKeepCreateModalOpen(true);

            // Show the user's list after creation.
            setActiveTab("my");

            // Existing controller handles API refresh.
            if (typeof handleCreated === "function") {
                return handleCreated(createdFeedback);
            }
        },
        [loggedIn, handleCreated]
    );


    // =====================================================
    // OPEN DELETE CONFIRMATION
    // =====================================================

    const handleOpenDeleteModal = useCallback(
        (feedback) => {
            if (
                !loggedIn ||
                !feedback ||
                typeof feedback !== "object" ||
                feedback.id == null ||
                isMutating ||
                deleteLockRef.current
            ) {
                return;
            }

            // Preserve backend-permission-aware helper.
            if (!canModifyFeedback(feedback)) {
                return;
            }

            setDeleteTarget(feedback);
        },
        [loggedIn, isMutating]
    );


    // =====================================================
    // CLOSE DELETE CONFIRMATION
    // =====================================================

    const handleCloseDeleteModal = useCallback(() => {
        if (
            isDeleting ||
            deleteLockRef.current
        ) {
            return;
        }

        setDeleteTarget(null);
    }, [isDeleting]);


    // =====================================================
    // CONFIRM DELETE
    //
    // Send a request only after confirmation.
    // Prevent duplicate requests synchronously.
    // =====================================================

    const handleConfirmDelete = useCallback(
        async () => {
            if (
                !loggedIn ||
                !deleteTarget ||
                isMutating ||
                deleteLockRef.current ||
                typeof handleDeleteFeedback !== "function"
            ) {
                return false;
            }

            deleteLockRef.current = true;

            try {
                const success =
                    await handleDeleteFeedback(
                        deleteTarget
                    );

                if (success === true) {
                    setDeleteTarget(null);

                    return true;
                }

                // Keep confirmation open if deletion fails.
                return false;

            } catch (deleteError) {
                console.error(
                    "Feedback deletion failed:",
                    deleteError
                );

                return false;

            } finally {
                deleteLockRef.current = false;
            }
        },
        [
            loggedIn,
            deleteTarget,
            isMutating,
            handleDeleteFeedback,
        ]
    );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <>
            <main
                aria-busy={Boolean(isRefreshing)}

                className="
                    relative isolate z-10

                    min-h-screen
                    w-full min-w-0

                    overflow-x-clip

                    bg-transparent

                    px-3 pt-3 pb-8

                    font-sans
                    text-slate-900

                    sm:px-4 sm:pt-4 sm:pb-10

                    lg:px-6 lg:pt-5

                    2xl:px-8

                    dark:bg-transparent
                    dark:text-slate-100
                "

                style={{
                    background: "transparent",
                    backgroundColor: "transparent",
                    backgroundImage: "none",
                }}
            >
                {/* ======================================== */}
                {/* MAIN CONTENT CONTAINER                   */}
                {/* ======================================== */}

                <div
                    className="
                        relative mx-auto

                        flex w-full min-w-0

                        max-w-7xl

                        flex-col gap-3

                        lg:gap-4
                    "
                >
                    {/* COMPACT HERO */}

                    <FeedbackHero
                        isRefreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        onCreate={handleOpenCreate}
                    />


                    {/* GLOBAL ERROR */}

                    <FeedbackError
                        message={error}
                    />


                    {/* GUEST REWARD AND THANK YOU INFO */}

                    {!loggedIn && (
                        <GuestFeedbackNotice />
                    )}


                    {/* ==================================== */}
                    {/* DASHBOARD LAYOUT                     */}
                    {/* ==================================== */}

                    <div
                        className={`
                            grid w-full min-w-0

                            grid-cols-1

                            items-start gap-3

                            lg:gap-4

                            ${
                                loggedIn
                                    ? `
                                        lg:grid-cols-[320px_minmax(0,1fr)]
                                    `
                                    : ""
                            }
                        `}
                    >
                        {/* ================================ */}
                        {/* MAIN FEEDBACK CONTENT            */}
                        {/* ================================ */}

                        <div
                            className={`
                                flex w-full min-w-0

                                flex-col gap-3

                                ${
                                    loggedIn
                                        ? `
                                            lg:col-start-2
                                            lg:row-start-1
                                        `
                                        : ""
                                }
                            `}
                        >
                            {/* AUTHENTICATED USER TABS */}

                            {loggedIn && (
                                <FeedbackTabs
                                    activeTab={visibleTab}

                                    onTabChange={
                                        handleTabChange
                                    }
                                />
                            )}


                            {/* ============================ */}
                            {/* MY FEEDBACKS                 */}
                            {/* ============================ */}

                            {showMyFeedbacks && (
                                <FeedbackMySection

                                    myFeedbacks={myItems}

                                    myPagination={
                                        myPagination
                                    }

                                    isMyLoading={
                                        isMyLoading
                                    }

                                    isMyInitialLoading={
                                        myInitialLoading
                                    }

                                    activeStatus={
                                        activeStatus
                                    }

                                    statusFilters={
                                        statusFilters
                                    }

                                    onStatusChange={
                                        setActiveStatus
                                    }

                                    isUpdating={
                                        isUpdating
                                    }

                                    updatingId={
                                        updatingId
                                    }

                                    isDeleting={
                                        isDeleting
                                    }

                                    deletingId={
                                        deletingId
                                    }

                                    onEdit={
                                        handleOpenEdit
                                    }

                                    onDelete={
                                        handleOpenDeleteModal
                                    }

                                    onPageChange={
                                        handleMyPageChange
                                    }

                                    onCreate={
                                        handleOpenCreate
                                    }
                                />
                            )}


                            {/* ============================ */}
                            {/* COMMUNITY FEEDBACKS          */}
                            {/* ============================ */}

                            {showCommunityFeedbacks && (
                                <FeedbackCommunitySection

                                    publicFeedbacks={
                                        publicItems
                                    }

                                    publicCount={
                                        publicCount
                                    }

                                    publicPagination={
                                        publicPagination
                                    }

                                    isPublicLoading={
                                        isPublicLoading
                                    }

                                    isInitialLoading={
                                        publicInitialLoading
                                    }

                                    onRetry={
                                        handleRefresh
                                    }

                                    onPageChange={
                                        handlePublicPageChange
                                    }
                                />
                            )}
                        </div>


                        {/* ================================ */}
                        {/* PERSONAL STATISTICS SIDEBAR      */}
                        {/*                                  */}
                        {/* Desktop: left side               */}
                        {/* Mobile: below the feedback list  */}
                        {/* ================================ */}

                        {loggedIn && (
                            <aside
                                aria-label="Feedback statistikasi va mukofotlar"

                                className="
                                    w-full min-w-0

                                    lg:col-start-1
                                    lg:row-start-1
                                "
                            >
                                <FeedbackStatsSection

                                    stats={stats}

                                    isLoading={
                                        statsInitialLoading
                                    }
                                />
                            </aside>
                        )}
                    </div>
                </div>
            </main>


            {/* ============================================ */}
            {/* CREATE MODAL                                 */}
            {/*                                              */}
            {/* Success screen remains open until dismissed. */}
            {/* ============================================ */}

            <FeedbackCreateModal

                isOpen={
                    createModalVisible
                }

                onClose={
                    handleCloseCreateModal
                }

                onCreated={
                    handleFeedbackCreated
                }
            />


            {/* ============================================ */}
            {/* EDIT MODAL                                   */}
            {/* ============================================ */}

            <FeedbackEditModal

                isOpen={
                    loggedIn &&
                    Boolean(isEditModalOpen)
                }

                feedback={
                    editingFeedback
                }

                isSubmitting={
                    isUpdating
                }

                onClose={
                    handleCloseEdit
                }

                onSubmit={
                    handleUpdateFeedback
                }
            />


            {/* ============================================ */}
            {/* DELETE CONFIRMATION MODAL                    */}
            {/* ============================================ */}

            {loggedIn && (
                <DeleteConfirmationModal

                    isOpen={
                        isDeleteModalOpen
                    }

                    onClose={
                        handleCloseDeleteModal
                    }

                    onConfirm={
                        handleConfirmDelete
                    }

                    itemTitle={
                        deleteTargetTitle
                    }

                    isProcessing={
                        isDeleting
                    }
                />
            )}
        </>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default Feedback;

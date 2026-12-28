import React, {
    memo,
} from "react";

import {
    AlertCircle,
    CalendarDays,
    ClipboardList,
    FileText,
    RefreshCw,
    Users,
    X,
} from "lucide-react";


// ============================================================
// EXISTING DAILY TASK COMPONENTS
// ============================================================

import DailyPlanActions
    from "./DailyPlanActions";

import DailyPlanItems
    from "./DailyPlanItems";

import DailyAssignmentPicker
    from "./DailyAssignmentPicker";


// ============================================================
// PLANNER HELPERS AND COMPONENTS
// ============================================================

import {
    DAILY_PLANNER_STATUS,

    formatDailyPlannerCount,
} from "./DailyPlannerStats";

import {
    DAILY_PLANNER_DETAILS_ID,

    DailyPlannerStatusBadge,

    getDailyPlannerPlanId,

    normalizeDailyPlannerPlanId,

    formatDailyPlannerPlanDate,

    getDailyPlannerAudienceLabel,
} from "./DailyPlannerTable";


// ============================================================
// FSOCIETY — DAILY PLANNER DETAILS
// ============================================================
//
// Responsibilities:
//
// - Conditional plan details
// - Selected plan identity
// - Plan status
// - Plan statistics
// - Plan description
// - Existing lifecycle actions
// - Existing assignment management
// - Draft assignment picker
// - Independent loading and error states
// - Stale detail protection
// - Responsive layout
// - Dark / light mode
//
// No API requests are performed directly here.
//
// Existing Redux mutation components remain
// responsible for all business operations.
//
// ============================================================


// ============================================================
// PANEL STYLES
// ============================================================

const PANEL_CLASS = `
    min-w-0

    overflow-hidden

    rounded-2xl
    border
    border-slate-200

    bg-white/95

    shadow-sm

    dark:border-slate-700/70
    dark:bg-[#101a2b]/95
`;


// ============================================================
// INNER PANEL
// ============================================================

const INNER_PANEL_CLASS = `
    min-w-0

    rounded-xl
    border
    border-slate-200

    bg-slate-50/80

    dark:border-slate-800
    dark:bg-slate-950/30
`;


// ============================================================
// SAFE ARRAY
// ============================================================

const EMPTY_ARRAY =
    Object.freeze([]);


// ============================================================
// REQUEST STATUS
// ============================================================

const REQUEST_STATUS = Object.freeze({

    IDLE:
        "idle",

    LOADING:
        "loading",

    SUCCEEDED:
        "succeeded",

    FAILED:
        "failed",

});


// ============================================================
// GET PLAN TITLE
// ============================================================

const getPlanTitle = (plan) => {

    if (
        typeof plan?.title === "string" &&
        plan.title.trim()
    ) {

        return plan.title.trim();
    }

    return "Reja ma’lumotlari";
};


// ============================================================
// DETAIL RESPONSE VALIDATION
// ============================================================
//
// The old selected plan response must never
// be rendered for a different selected plan.
//
// ============================================================

const getMatchingPlan = (
    detail,

    selectedPlanId
) => {

    if (
        !detail?.data ||
        !selectedPlanId
    ) {

        return null;
    }

    const planId =
        getDailyPlannerPlanId(
            detail.data
        );

    if (
        planId !== selectedPlanId
    ) {

        return null;
    }

    return detail.data;
};


// ============================================================
// VALIDATE DETAIL PAYLOAD
// ============================================================
//
// Existing plan actions and assignment management
// expect the detail response, not a list summary.
//
// ============================================================

const hasValidDetailPayload = (
    plan
) => {

    return (
        Boolean(plan) &&

        Array.isArray(
            plan.items
        ) &&

        Array.isArray(
            plan.selected_students
        )
    );
};


// ============================================================
// DETAILS HEADER
// ============================================================

const DailyPlannerDetailsHeader = memo(
    function DailyPlannerDetailsHeader({
        plan,

        loading = false,

        disabled = false,

        onClose,
    }) {

        return (
            <header
                className="
                    flex
                    min-w-0

                    flex-wrap
                    items-center

                    gap-3

                    border-b
                    border-slate-200

                    px-3
                    py-3

                    dark:border-slate-800

                    sm:px-4
                "
            >

                {/* =========================================
                    PLAN ICON
                ========================================= */}

                <div
                    className="
                        flex

                        h-10
                        w-10

                        shrink-0

                        items-center
                        justify-center

                        rounded-xl
                        border
                        border-cyan-500/15

                        bg-cyan-500/10

                        text-cyan-700

                        dark:text-cyan-400
                    "
                >

                    <CalendarDays
                        size={21}

                        strokeWidth={1.8}

                        aria-hidden="true"
                    />

                </div>


                {/* =========================================
                    PLAN IDENTITY
                ========================================= */}

                <div
                    className="
                        min-w-0
                        flex-1
                    "
                >

                    <h2
                        className="
                            break-words

                            text-sm
                            font-bold

                            text-slate-900

                            dark:text-white

                            sm:text-base
                        "
                    >

                        {
                            getPlanTitle(plan)
                        }

                    </h2>


                    {plan?.date && (

                        <p
                            className="
                                mt-1

                                text-xs

                                text-slate-500

                                dark:text-slate-400
                            "
                        >

                            {
                                formatDailyPlannerPlanDate(
                                    plan.date
                                )
                            }

                        </p>

                    )}

                </div>


                {/* =========================================
                    PLAN STATUS
                ========================================= */}

                {plan?.status && (

                    <DailyPlannerStatusBadge
                        status={plan.status}

                        showIcon
                    />

                )}


                {/* REQUEST STATE */}

                {loading && (

                    <RefreshCw
                        size={15}

                        aria-label="Reja yangilanmoqda"

                        className="
                            shrink-0

                            text-cyan-500

                            motion-safe:animate-spin
                        "
                    />

                )}


                {/* =========================================
                    CLOSE PANEL
                ========================================= */}

                {typeof onClose === "function" && (

                    <button
                        type="button"

                        disabled={disabled}

                        aria-label="Reja panelini yopish"

                        title="Yopish"

                        onClick={() =>
                            onClose()
                        }

                        className="
                            inline-flex

                            h-8
                            w-8

                            shrink-0

                            items-center
                            justify-center

                            rounded-lg

                            text-slate-400

                            transition-colors

                            hover:bg-slate-100
                            hover:text-slate-900

                            disabled:cursor-not-allowed
                            disabled:opacity-50

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500

                            dark:hover:bg-slate-800
                            dark:hover:text-white
                        "
                    >

                        <X size={18} />

                    </button>

                )}

            </header>
        );
    }
);


// ============================================================
// SUMMARY ITEM
// ============================================================

const DailyPlannerSummaryItem = memo(
    function DailyPlannerSummaryItem({
        Icon,

        label,

        value,

        color = "",
    }) {

        return (
            <div
                className={`
                    ${INNER_PANEL_CLASS}

                    flex
                    min-w-0

                    items-center
                    gap-3

                    p-3
                `}
            >

                <div
                    className={`
                        flex

                        h-9
                        w-9

                        shrink-0

                        items-center
                        justify-center

                        rounded-lg

                        ${color}
                    `}
                >

                    <Icon
                        size={18}

                        strokeWidth={1.8}

                        aria-hidden="true"
                    />

                </div>


                <div
                    className="
                        min-w-0

                        flex-1
                    "
                >

                    <p
                        className="
                            text-[11px]
                            font-medium

                            text-slate-500

                            dark:text-slate-400
                        "
                    >

                        {label}

                    </p>

                    <p
                        className="
                            mt-1

                            break-words

                            text-sm
                            font-bold

                            text-slate-800

                            dark:text-slate-100
                        "
                    >

                        {value}

                    </p>

                </div>

            </div>
        );
    }
);


// ============================================================
// PLAN SUMMARY
// ============================================================

const DailyPlannerDetailsSummary = memo(
    function DailyPlannerDetailsSummary({
        plan,
    }) {

        const items =
            Array.isArray(plan.items)

                ? plan.items

                : EMPTY_ARRAY;

        const students =
            Array.isArray(
                plan.selected_students
            )

                ? plan.selected_students

                : EMPTY_ARRAY;


        const audienceLabel =
            plan.audience === "selected"

                ? (
                    formatDailyPlannerCount(
                        students.length
                    ) + " nafar o‘quvchi"
                )

                : getDailyPlannerAudienceLabel(
                    plan.audience
                );


        return (
            <div
                className="
                    grid
                    min-w-0

                    grid-cols-1
                    gap-2

                    min-[420px]:grid-cols-2
                "
            >

                {/* TOTAL ASSIGNMENTS */}

                <DailyPlannerSummaryItem
                    Icon={ClipboardList}

                    label="Topshiriqlar"

                    value={
                        `${formatDailyPlannerCount(items.length)} ta`
                    }

                    color="
                        bg-cyan-500/10

                        text-cyan-700

                        dark:text-cyan-400
                    "
                />


                {/* TARGET AUDIENCE */}

                <DailyPlannerSummaryItem
                    Icon={Users}

                    label="Auditoriya"

                    value={audienceLabel}

                    color="
                        bg-violet-500/10

                        text-violet-700

                        dark:text-violet-400
                    "
                />

            </div>
        );
    }
);


// ============================================================
// PLAN DESCRIPTION
// ============================================================

const DailyPlannerDescription = memo(
    function DailyPlannerDescription({
        description,
    }) {

        if (
            typeof description !== "string" ||
            !description.trim()
        ) {
            return null;
        }


        return (
            <section
                className={`
                    ${INNER_PANEL_CLASS}

                    space-y-2

                    p-3
                `}
            >

                <h3
                    className="
                        flex

                        items-center
                        gap-1.5

                        text-xs
                        font-bold

                        text-slate-700

                        dark:text-slate-200
                    "
                >

                    <FileText
                        size={14}

                        aria-hidden="true"

                        className="
                            text-slate-400
                        "
                    />

                    Reja tavsifi

                </h3>


                <p
                    className="
                        whitespace-pre-wrap
                        break-words

                        text-xs
                        leading-relaxed

                        text-slate-600

                        dark:text-slate-300
                    "
                >

                    {description}

                </p>

            </section>
        );
    }
);


// ============================================================
// DETAILS LOADING SKELETON
// ============================================================

export const DailyPlannerDetailsSkeleton = memo(
    function DailyPlannerDetailsSkeleton() {

        return (
            <div
                role="status"

                aria-busy="true"

                className="
                    min-w-0
                    space-y-3

                    p-3

                    sm:p-4
                "
            >

                <span className="sr-only">

                    Reja ma’lumotlari yuklanmoqda.

                </span>


                {/* SUMMARY SKELETON */}

                <div
                    aria-hidden="true"

                    className="
                        grid

                        grid-cols-1
                        gap-2

                        min-[420px]:grid-cols-2
                    "
                >

                    {Array.from(
                        { length: 2 },

                        (_, index) => (

                            <div
                                key={index}

                                className={`
                                    ${INNER_PANEL_CLASS}

                                    flex

                                    items-center
                                    gap-3

                                    p-3
                                `}
                            >

                                <div
                                    className="
                                        h-9
                                        w-9

                                        shrink-0

                                        rounded-lg

                                        bg-slate-200

                                        motion-safe:animate-pulse

                                        dark:bg-slate-700/60
                                    "
                                />

                                <div
                                    className="
                                        min-w-0

                                        flex-1

                                        space-y-2
                                    "
                                >

                                    <div
                                        className="
                                            h-2.5
                                            w-20

                                            rounded

                                            bg-slate-200

                                            motion-safe:animate-pulse

                                            dark:bg-slate-700/60
                                        "
                                    />

                                    <div
                                        className="
                                            h-4
                                            w-3/4

                                            rounded

                                            bg-slate-200

                                            motion-safe:animate-pulse

                                            dark:bg-slate-700/60
                                        "
                                    />

                                </div>

                            </div>

                        )
                    )}

                </div>


                {/* DESCRIPTION SKELETON */}

                <div
                    aria-hidden="true"

                    className={`
                        ${INNER_PANEL_CLASS}

                        space-y-2

                        p-3
                    `}
                >

                    <div
                        className="
                            h-3
                            w-24

                            rounded

                            bg-slate-200

                            motion-safe:animate-pulse

                            dark:bg-slate-700/60
                        "
                    />

                    <div
                        className="
                            h-2.5
                            w-full

                            rounded

                            bg-slate-200

                            motion-safe:animate-pulse

                            dark:bg-slate-700/60
                        "
                    />

                    <div
                        className="
                            h-2.5
                            w-3/4

                            rounded

                            bg-slate-200

                            motion-safe:animate-pulse

                            dark:bg-slate-700/60
                        "
                    />

                </div>


                {/* ASSIGNMENT SKELETON */}

                {Array.from(
                    { length: 3 },

                    (_, index) => (

                        <div
                            key={index}

                            aria-hidden="true"

                            className={`
                                ${INNER_PANEL_CLASS}

                                flex

                                items-center
                                gap-3

                                p-3
                            `}
                        >

                            <div
                                className="
                                    h-9
                                    w-9

                                    shrink-0

                                    rounded-lg

                                    bg-slate-200

                                    motion-safe:animate-pulse

                                    dark:bg-slate-700/60
                                "
                            />

                            <div
                                className="
                                    min-w-0

                                    flex-1

                                    space-y-2
                                "
                            >

                                <div
                                    className="
                                        h-3
                                        w-4/5

                                        rounded

                                        bg-slate-200

                                        motion-safe:animate-pulse

                                        dark:bg-slate-700/60
                                    "
                                />

                                <div
                                    className="
                                        h-2.5
                                        w-20

                                        rounded

                                        bg-slate-200

                                        motion-safe:animate-pulse

                                        dark:bg-slate-700/60
                                    "
                                />

                            </div>

                        </div>

                    )
                )}

            </div>
        );
    }
);


// ============================================================
// DETAIL ERROR
// ============================================================

const DailyPlannerDetailsError = memo(
    function DailyPlannerDetailsError({
        error,

        loading = false,

        onRetry,
    }) {

        const message =

            typeof error === "string"

                ? error

                : error?.message ||
                    "Reja ma’lumotlarini yuklab bo‘lmadi.";


        return (
            <div
                role="alert"

                className="
                    flex

                    flex-col
                    items-center

                    gap-3

                    px-4
                    py-8

                    text-center
                "
            >

                <div
                    className="
                        flex

                        h-11
                        w-11

                        items-center
                        justify-center

                        rounded-xl

                        bg-rose-500/10

                        text-rose-600

                        dark:text-rose-400
                    "
                >

                    <AlertCircle
                        size={23}

                        aria-hidden="true"
                    />

                </div>


                <p
                    className="
                        break-words

                        text-sm

                        text-slate-600

                        dark:text-slate-300
                    "
                >

                    {message}

                </p>


                {typeof onRetry === "function" && (

                    <button
                        type="button"

                        disabled={loading}

                        onClick={() =>
                            onRetry()
                        }

                        className="
                            inline-flex

                            items-center
                            gap-2

                            rounded-lg
                            border
                            border-cyan-500/20

                            bg-cyan-500/5

                            px-3
                            py-2

                            text-xs
                            font-semibold

                            text-cyan-700

                            hover:bg-cyan-500/10

                            disabled:opacity-50

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500

                            dark:text-cyan-300
                        "
                    >

                        <RefreshCw
                            size={14}

                            className={
                                loading

                                    ? "motion-safe:animate-spin"

                                    : ""
                            }
                        />

                        Qayta urinish

                    </button>

                )}

            </div>
        );
    }
);


// ============================================================
// PLAN DETAIL CONTENT
// ============================================================
//
// IMPORTANT:
//
// Existing DailyPlanActions, DailyPlanItems
// and DailyAssignmentPicker are reused.
//
// Do not duplicate business logic here.
//
// ============================================================

const DailyPlannerDetailsContent = memo(
    function DailyPlannerDetailsContent({
        plan,
    }) {

        const planId =
            getDailyPlannerPlanId(plan);

        const isDraft =
            plan.status ===
            DAILY_PLANNER_STATUS.DRAFT;


        return (
            <div
                className="
                    min-w-0

                    p-3

                    sm:p-4
                "
            >

                <DailyPlanActions
                    key={planId}

                    plan={plan}
                >

                    <div
                        className="
                            min-w-0

                            space-y-3
                        "
                    >

                        {/* =================================
                            PLAN SUMMARY
                        ================================= */}

                        <DailyPlannerDetailsSummary
                            plan={plan}
                        />


                        {/* =================================
                            PLAN DESCRIPTION
                        ================================= */}

                        <DailyPlannerDescription
                            description={
                                plan.description
                            }
                        />


                        {/* =================================
                            EXISTING PLAN ASSIGNMENTS
                        ================================= */}

                        <DailyPlanItems
                            plan={plan}
                        />


                        {/* =================================
                            ADD ASSIGNMENTS
                        ================================= */}

                        {isDraft && (

                            <DailyAssignmentPicker
                                plan={plan}
                            />

                        )}

                    </div>

                </DailyPlanActions>

            </div>
        );
    }
);


// ============================================================
// MAIN DAILY PLANNER DETAILS
// ============================================================
//
// Props:
//
// selectedPlanId:
//     Currently selected plan ID.
//
// selectedPlan:
//     Optional list summary of selected plan.
//
// detail:
//     Existing Redux mentor detail request state.
//
// onClose:
//     Clears selected plan.
//
// onRetry:
//     Reloads selected plan.
//
// disabled:
//     Prevents closing during an active mutation.
//
// ============================================================

function DailyPlannerDetails({
    selectedPlanId = null,

    selectedPlan = null,

    detail = null,

    disabled = false,

    onClose,

    onRetry,

    className = "",
}) {

    // ========================================================
    // NORMALIZE SELECTION
    // ========================================================

    const planId =
        normalizeDailyPlannerPlanId(
            selectedPlanId
        );


    // ========================================================
    // NO SELECTION — NO PANEL
    // ========================================================

    if (!planId) {

        return null;
    }


    // ========================================================
    // CURRENT DETAIL REQUEST
    // ========================================================

    const requestPlanId =
        normalizeDailyPlannerPlanId(
            detail?.planId
        );

    const isCurrentRequest =
        requestPlanId === planId;


    // ========================================================
    // PREVENT STALE DETAILS
    // ========================================================

    const plan =
        getMatchingPlan(
            detail,

            planId
        );


    // ========================================================
    // OPTIONAL LIST SUMMARY
    // ========================================================

    const safeSelectedPlan =

        getDailyPlannerPlanId(
            selectedPlan
        ) === planId

            ? selectedPlan

            : null;


    // ========================================================
    // REQUEST STATUS
    // ========================================================

    const requestStatus =

        isCurrentRequest

            ? detail?.status

            : REQUEST_STATUS.IDLE;


    const isFailed =

        requestStatus ===
        REQUEST_STATUS.FAILED;


    const isRefreshing =

        requestStatus ===
            REQUEST_STATUS.LOADING &&

        Boolean(plan);


    const isLoading = (

        requestStatus ===
            REQUEST_STATUS.LOADING ||

        (
            requestStatus ===
                REQUEST_STATUS.IDLE &&

            !plan
        )
    );


    // ========================================================
    // VALIDATE RESPONSE
    // ========================================================

    const validPlan =
        hasValidDetailPayload(plan);


    // ========================================================
    // RETRY SELECTED PLAN
    // ========================================================

    const handleRetry = () => {

        if (
            disabled ||

            typeof onRetry !==
                "function"
        ) {
            return;
        }

        onRetry(planId);
    };

    const retryAction =

        typeof onRetry === "function" &&
        !disabled

            ? handleRetry

            : undefined;


    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            id={
                DAILY_PLANNER_DETAILS_ID
            }

            aria-label="Tanlangan kunlik reja"

            aria-busy={
                isLoading || isRefreshing
            }

            className={`
                ${PANEL_CLASS}

                ${className}
            `}
        >

            {/* ============================================
                DETAILS HEADER
            ============================================ */}

            <DailyPlannerDetailsHeader
                plan={
                    plan ??
                    safeSelectedPlan
                }

                loading={
                    isLoading ||
                    isRefreshing
                }

                disabled={disabled}

                onClose={onClose}
            />


            {/* ============================================
                REQUEST ERROR
            ============================================ */}

            {isFailed ? (

                <DailyPlannerDetailsError
                    error={
                        detail?.error
                    }

                    loading={isLoading}

                    onRetry={
                        retryAction
                    }
                />


            /* ============================================
                INITIAL LOADING
            ============================================ */

            ) : isLoading && !validPlan ? (

                <DailyPlannerDetailsSkeleton />


            /* ============================================
                VALID DETAIL RESPONSE
            ============================================ */

            ) : validPlan ? (

                <DailyPlannerDetailsContent
                    key={planId}

                    plan={plan}
                />


            /* ============================================
                INVALID DETAIL RESPONSE
            ============================================ */

            ) : (

                <DailyPlannerDetailsError
                    error={
                        "Reja ma’lumotlari to‘liq yuklanmadi."
                    }

                    onRetry={
                        retryAction
                    }
                />

            )}

        </section>
    );
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default memo(
    DailyPlannerDetails
);

// src/components/feedback/FeedbackCard.jsx

import React, { memo, useState } from "react";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    Clock3,
    Coins,
    ExternalLink,
    Image as ImageIcon,
    ImageOff,
    Loader2,
    MessageSquareText,
    Pencil,
    ShieldCheck,
    Trash2,
} from "lucide-react";


// =========================================================
// UTILITIES
// =========================================================

import formatPrettyDate from "../../utils/formatPrettyDate";
import timeAgo from "../../utils/timeAgo";


// =========================================================
// CONFIGURATION AND HELPERS
// =========================================================

import {
    getFeedbackTypeConfig,
} from "./feedbackConfig";

import {
    canModifyFeedback,
    getFeedbackRewardAmount,
    getFeedbackScreenshot,
    getFeedbackStatusConfig,
    getFeedbackUsername,
    isFeedbackRewarded,
} from "./feedbackHelpers";


// =========================================================
// SHARED BADGE STYLE
// =========================================================

const BADGE_CLASS = `
    inline-flex min-h-6 max-w-full min-w-0
    items-center gap-1.5

    rounded-md border

    px-2 py-0.5

    font-display text-[10px]
    font-bold leading-4

    tracking-wide
`;


// =========================================================
// STATUS ACCENT COLORS
// =========================================================

const STATUS_ACCENTS = Object.freeze({
    pending: `
        from-amber-500
        via-orange-400/60
        to-transparent
    `,

    in_progress: `
        from-indigo-500
        via-blue-400/60
        to-transparent
    `,

    approved: `
        from-emerald-500
        via-cyan-400/60
        to-transparent
    `,

    rejected: `
        from-rose-500
        via-red-400/60
        to-transparent
    `,
});

const DEFAULT_ACCENT = `
    from-indigo-500
    via-cyan-400/60
    to-transparent
`;


// =========================================================
// SHARED ACTION STYLE
// =========================================================

const ACTION_CLASS = `
    inline-flex min-h-9 min-w-0

    flex-1 items-center justify-center gap-1.5

    rounded-lg border

    px-2.5 py-1.5

    text-[11px] font-bold

    transition-colors duration-200

    focus-visible:outline-none
    focus-visible:ring-2

    disabled:cursor-not-allowed
    disabled:opacity-40

    sm:flex-none

    motion-reduce:transition-none
`;


// =========================================================
// FEEDBACK TYPE BADGE
// =========================================================

const TypeBadge = memo(({ type }) => {
    const config = getFeedbackTypeConfig(type);
    const Icon = config.Icon;

    return (
        <span
            className={`
                ${BADGE_CLASS}
                uppercase
                ${config.activeClass}
            `}
        >
            <Icon
                size={12}
                strokeWidth={1.9}
                aria-hidden="true"
                className="shrink-0"
            />

            <span className="min-w-0 break-words">
                {config.label}
            </span>
        </span>
    );
});

TypeBadge.displayName = "TypeBadge";


// =========================================================
// FEEDBACK STATUS BADGE
// =========================================================

const StatusBadge = memo(({ status }) => {
    const config = getFeedbackStatusConfig(status);
    const Icon = config.Icon;

    return (
        <span
            title={config.description}

            className={`
                ${BADGE_CLASS}
                uppercase
                ${config.className}
            `}
        >
            <Icon
                size={12}
                strokeWidth={1.9}
                aria-hidden="true"
                className="shrink-0"
            />

            <span className="min-w-0 break-words">
                {config.label}
            </span>
        </span>
    );
});

StatusBadge.displayName = "StatusBadge";


// =========================================================
// FCOIN REWARD BADGE
//
// Only actual API rewards are displayed.
// =========================================================

const RewardBadge = memo(({ amount }) => {
    const numericAmount = Number(amount);

    if (
        !Number.isFinite(numericAmount) ||
        numericAmount <= 0
    ) {
        return null;
    }

    const formattedAmount =
        numericAmount.toLocaleString("uz-UZ");

    return (
        <span
            title={`Berilgan mukofot: ${formattedAmount} FCoin`}

            className={`
                ${BADGE_CLASS}

                border-amber-200

                bg-amber-50

                tabular-nums

                text-amber-800

                dark:border-amber-400/20

                dark:bg-amber-400/[0.09]

                dark:text-amber-300
            `}
        >
            <Coins
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"
                className="shrink-0"
            />

            <span className="min-w-0 break-words">
                +{formattedAmount} FCoin
            </span>
        </span>
    );
});

RewardBadge.displayName = "RewardBadge";


// =========================================================
// FEEDBACK DATE
// =========================================================

const FeedbackDate = memo(({
    createdAt,
    relativeDate,
    fullDate,
}) => {
    if (!createdAt) {
        return null;
    }

    return (
        <time
            dateTime={String(createdAt)}
            title={fullDate || undefined}

            className="
                inline-flex max-w-full min-w-0

                items-center gap-1.5

                text-[11px] font-medium

                text-slate-500

                dark:text-slate-400
            "
        >
            <Clock3
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"

                className="
                    shrink-0

                    text-indigo-500

                    dark:text-indigo-400
                "
            />

            <span className="min-w-0 break-words">
                {relativeDate || fullDate}
            </span>
        </time>
    );
});

FeedbackDate.displayName = "FeedbackDate";


// =========================================================
// BROKEN SCREENSHOT FALLBACK
// =========================================================

const BrokenScreenshot = memo(() => (
    <div
        role="status"

        className="
            flex w-full min-w-0

            items-start gap-2.5

            rounded-xl

            border border-dashed border-slate-300

            bg-slate-50

            p-3

            dark:border-white/[0.10]

            dark:bg-white/[0.025]
        "
    >
        <div
            className="
                flex h-9 w-9 shrink-0

                items-center justify-center

                rounded-lg

                bg-slate-200

                text-slate-500

                dark:bg-white/[0.06]

                dark:text-slate-400
            "
        >
            <ImageOff
                size={18}
                aria-hidden="true"
            />
        </div>

        <div className="min-w-0">
            <p
                className="
                    text-xs font-bold

                    text-slate-800

                    dark:text-slate-200
                "
            >
                Skrinshotni ko‘rsatib bo‘lmadi
            </p>

            <p
                className="
                    mt-1

                    text-[11px] leading-relaxed

                    text-slate-500

                    dark:text-slate-400
                "
            >
                Rasm o‘chirilgan yoki unga kirish
                imkoni bo‘lmasligi mumkin.
            </p>
        </div>
    </div>
));

BrokenScreenshot.displayName = "BrokenScreenshot";


// =========================================================
// FEEDBACK SCREENSHOT
// =========================================================

const FeedbackScreenshot = memo(({
    screenshot,
    title,
}) => {
    const [
        failedScreenshot,
        setFailedScreenshot,
    ] = useState("");

    if (!screenshot) {
        return null;
    }

    const isBroken =
        failedScreenshot === screenshot;

    if (isBroken) {
        return <BrokenScreenshot />;
    }

    return (
        <a
            href={screenshot}
            target="_blank"
            rel="noopener noreferrer"

            aria-label={`${title} skrinshotini yangi oynada ochish`}

            className="
                group/image

                block w-full min-w-0

                overflow-hidden

                rounded-xl

                border border-slate-200

                bg-slate-50

                transition-colors

                hover:border-indigo-400/50

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-indigo-500

                dark:border-white/[0.08]

                dark:bg-[#090f1b]

                dark:hover:border-cyan-400/30

                motion-reduce:transition-none
            "
        >
            {/* IMAGE PREVIEW */}

            <div
                className="
                    flex w-full min-w-0

                    items-center justify-center

                    overflow-hidden

                    bg-slate-100/80

                    px-2 py-2

                    dark:bg-[#090f1b]
                "
            >
                <img
                    src={screenshot}
                    alt={`${title} skrinshoti`}

                    loading="lazy"
                    decoding="async"

                    onError={() => {
                        setFailedScreenshot(screenshot);
                    }}

                    className="
                        block

                        max-h-[180px]
                        max-w-full

                        rounded-md

                        object-contain

                        sm:max-h-[220px]
                    "
                />
            </div>

            {/* IMAGE FOOTER */}

            <div
                className="
                    flex min-w-0

                    items-center justify-between gap-2

                    border-t border-slate-200

                    bg-white

                    px-3 py-2

                    dark:border-white/[0.07]

                    dark:bg-white/[0.025]
                "
            >
                <div
                    className="
                        flex min-w-0

                        items-center gap-1.5
                    "
                >
                    <ImageIcon
                        size={14}
                        aria-hidden="true"

                        className="
                            shrink-0

                            text-indigo-600

                            dark:text-cyan-400
                        "
                    />

                    <span
                        className="
                            min-w-0 break-words

                            text-[11px] font-semibold

                            text-slate-600

                            group-hover/image:text-indigo-700

                            dark:text-slate-300

                            dark:group-hover/image:text-cyan-300
                        "
                    >
                        Skrinshotni to‘liq ko‘rish
                    </span>
                </div>

                <ExternalLink
                    size={13}
                    aria-hidden="true"

                    className="
                        shrink-0

                        text-slate-400

                        dark:text-slate-500
                    "
                />
            </div>
        </a>
    );
});

FeedbackScreenshot.displayName = "FeedbackScreenshot";


// =========================================================
// ADMIN RESPONSE
// =========================================================

const FeedbackAdminResponse = memo(({
    comment,
}) => {
    if (!comment || !comment.trim()) {
        return null;
    }

    return (
        <section
            aria-label="Admin javobi"

            className="
                relative isolate

                min-w-0 overflow-hidden

                rounded-xl

                border border-indigo-200/80

                bg-indigo-50/80

                p-3

                dark:border-indigo-400/15

                dark:bg-indigo-400/[0.055]
            "
        >
            {/* LEFT ACCENT */}

            <span
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute inset-y-0 left-0

                    w-[2px]

                    bg-gradient-to-b

                    from-indigo-500
                    to-cyan-400
                "
            />

            {/* ADMIN LABEL */}

            <div
                className="
                    flex min-w-0

                    items-center gap-1.5

                    font-mono text-[10px]

                    font-bold uppercase

                    tracking-wider

                    text-indigo-700

                    dark:text-indigo-300
                "
            >
                <ShieldCheck
                    size={15}
                    strokeWidth={1.9}
                    aria-hidden="true"
                    className="shrink-0"
                />

                Admin javobi
            </div>

            {/* FULL ADMIN MESSAGE */}

            <p
                className="
                    mt-2 min-w-0

                    whitespace-pre-wrap

                    break-words
                    [overflow-wrap:anywhere]

                    text-xs font-medium

                    leading-relaxed

                    text-slate-700

                    sm:text-[13px]

                    dark:text-slate-200
                "
            >
                {comment}
            </p>
        </section>
    );
});

FeedbackAdminResponse.displayName =
    "FeedbackAdminResponse";


// =========================================================
// PROCESSING INDICATOR
// =========================================================

const ProcessingBar = memo(({
    reduceMotion = false,
}) => (
    <div
        aria-hidden="true"

        className="
            pointer-events-none

            absolute inset-x-0 top-0 z-20

            h-[3px] overflow-hidden

            bg-indigo-100

            dark:bg-indigo-400/[0.10]
        "
    >
        {reduceMotion ? (
            <div
                className="
                    h-full w-full

                    bg-indigo-500/60

                    dark:bg-cyan-400/60
                "
            />
        ) : (
            <motion.div
                initial={{
                    x: "-100%",
                }}

                animate={{
                    x: "350%",
                }}

                transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "linear",
                }}

                className="
                    h-full w-1/3

                    bg-gradient-to-r

                    from-transparent
                    via-indigo-500
                    to-transparent

                    dark:via-cyan-400
                "
            />
        )}
    </div>
));

ProcessingBar.displayName = "ProcessingBar";


// =========================================================
// EDIT BUTTON
// =========================================================

const EditFeedbackButton = memo(({
    title,
    loading = false,
    disabled = false,
    onClick,
}) => (
    <button
        type="button"

        onClick={onClick}
        disabled={disabled || loading}

        aria-busy={loading}

        aria-label={`${title} feedbackini tahrirlash`}

        className={`
            ${ACTION_CLASS}

            border-cyan-200

            bg-cyan-50

            text-cyan-800

            hover:border-cyan-300
            hover:bg-cyan-100

            focus-visible:ring-cyan-500

            dark:border-cyan-400/20

            dark:bg-cyan-400/[0.065]

            dark:text-cyan-300

            dark:hover:border-cyan-400/35

            dark:hover:bg-cyan-400/[0.12]
        `}
    >
        {loading ? (
            <Loader2
                size={14}
                aria-hidden="true"

                className="
                    shrink-0 animate-spin

                    motion-reduce:animate-none
                "
            />
        ) : (
            <Pencil
                size={13}
                aria-hidden="true"
                className="shrink-0"
            />
        )}

        <span>
            {loading ? "Saqlanmoqda..." : "Tahrirlash"}
        </span>
    </button>
));

EditFeedbackButton.displayName = "EditFeedbackButton";


// =========================================================
// DELETE BUTTON
// =========================================================

const DeleteFeedbackButton = memo(({
    title,
    loading = false,
    disabled = false,
    onClick,
}) => (
    <button
        type="button"

        onClick={onClick}
        disabled={disabled || loading}

        aria-busy={loading}

        aria-label={`${title} feedbackini o‘chirish`}

        className={`
            ${ACTION_CLASS}

            border-rose-200

            bg-rose-50

            text-rose-700

            hover:border-rose-300
            hover:bg-rose-100

            focus-visible:ring-rose-500

            dark:border-rose-400/20

            dark:bg-rose-400/[0.065]

            dark:text-rose-300

            dark:hover:border-rose-400/35

            dark:hover:bg-rose-400/[0.12]
        `}
    >
        {loading ? (
            <Loader2
                size={14}
                aria-hidden="true"

                className="
                    shrink-0 animate-spin

                    motion-reduce:animate-none
                "
            />
        ) : (
            <Trash2
                size={13}
                aria-hidden="true"
                className="shrink-0"
            />
        )}

        <span>
            {loading ? "O‘chirilmoqda..." : "O‘chirish"}
        </span>
    </button>
));

DeleteFeedbackButton.displayName = "DeleteFeedbackButton";


// =========================================================
// FEEDBACK CARD FOOTER
// =========================================================

const FeedbackFooter = memo(({
    username,
    fullDate,
    title,

    canEdit = false,
    canDelete = false,

    isUpdating = false,
    isDeleting = false,

    busy = false,

    onEdit,
    onDelete,
}) => {
    const showUsername =
        Boolean(username) &&
        username !== "unknown";

    // Keep the active mutation indicator visible even
    // if the permission changes during the request.

    const showEdit = canEdit || isUpdating;
    const showDelete = canDelete || isDeleting;

    const hasActions = showEdit || showDelete;

    return (
        <footer
            className="
                flex w-full min-w-0

                flex-wrap items-center

                justify-between gap-2.5

                border-t border-slate-200

                pt-3

                dark:border-white/[0.07]
            "
        >
            {/* AUTHOR INFORMATION */}

            <div
                className="
                    flex min-w-0 flex-1

                    items-center gap-2
                "
            >
                <span
                    aria-hidden="true"

                    className="
                        flex h-8 w-8 shrink-0

                        items-center justify-center

                        rounded-lg

                        bg-indigo-50

                        text-indigo-600

                        dark:bg-indigo-400/[0.08]

                        dark:text-indigo-300
                    "
                >
                    <MessageSquareText
                        size={15}
                        strokeWidth={1.9}
                    />
                </span>

                <div className="min-w-0">
                    <p
                        title={
                            showUsername
                                ? `@${username}`
                                : undefined
                        }

                        className="
                            truncate

                            text-[11px] font-bold

                            text-indigo-700

                            dark:text-indigo-300
                        "
                    >
                        {showUsername
                            ? `@${username}`
                            : "Foydalanuvchi"}
                    </p>

                    {fullDate && (
                        <p
                            className="
                                mt-0.5

                                break-words

                                text-[10px]

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            {fullDate}
                        </p>
                    )}
                </div>
            </div>

            {/* EDIT / DELETE ACTIONS */}

            {hasActions && (
                <div
                    role="group"
                    aria-label="Feedback amallari"

                    className="
                        flex min-w-0

                        flex-wrap items-center

                        gap-1.5
                    "
                >
                    {showEdit && (
                        <EditFeedbackButton
                            title={title}

                            loading={isUpdating}

                            disabled={busy || !canEdit}

                            onClick={onEdit}
                        />
                    )}

                    {showDelete && (
                        <DeleteFeedbackButton
                            title={title}

                            loading={isDeleting}

                            disabled={busy || !canDelete}

                            onClick={onDelete}
                        />
                    )}
                </div>
            )}
        </footer>
    );
});

FeedbackFooter.displayName = "FeedbackFooter";


// =========================================================
// FSOCIETY — COMPACT FEEDBACK CARD
//
// Preserved:
// - Feedback type and status
// - Actual FCoin rewards
// - Complete feedback message
// - Screenshot and fallback
// - Admin response
// - Author and dates
// - Backend permission checks
// - Edit and delete callbacks
// - Mutation loading
// - Reduced motion
// - Light / Dark Mode
//
// No Redux.
// No direct API requests.
// =========================================================

const FeedbackCard = ({
    feedback,

    showStatus = true,

    onEdit,
    onDelete,

    isUpdating = false,
    isDeleting = false,

    actionsDisabled = false,
}) => {

    // =====================================================
    // REDUCED MOTION
    // =====================================================

    const shouldReduceMotion =
        useReducedMotion();


    // =====================================================
    // DATA GUARD
    // =====================================================

    if (
        !feedback ||
        typeof feedback !== "object" ||
        Array.isArray(feedback)
    ) {
        return null;
    }


    // =====================================================
    // NORMALIZED DATA
    // =====================================================

    const screenshot =
        getFeedbackScreenshot(feedback);

    const username =
        getFeedbackUsername(feedback);

    const rewarded =
        isFeedbackRewarded(feedback);

    const rewardAmount =
        getFeedbackRewardAmount(feedback);

    const editable =
        canModifyFeedback(feedback);


    // =====================================================
    // TEXT VALUES
    // =====================================================

    const title =
        String(
            feedback.title ?? "Feedback"
        ).trim() || "Feedback";

    const message =
        typeof feedback.message === "string"
            ? feedback.message
            : "";

    const adminComment =
        typeof feedback.admin_comment === "string"
            ? feedback.admin_comment
            : "";


    // =====================================================
    // DATE VALUES
    // =====================================================

    const createdAt =
        feedback.created_at || null;

    const relativeDate = createdAt
        ? timeAgo(createdAt)
        : "";

    const fullDate = createdAt
        ? formatPrettyDate(createdAt)
        : "";


    // =====================================================
    // PERMISSIONS AND BUSY STATE
    // =====================================================

    const updating = Boolean(isUpdating);

    const deleting = Boolean(isDeleting);

    const processing =
        updating || deleting;

    const busy = Boolean(
        processing || actionsDisabled
    );

    const canEdit =
        editable &&
        typeof onEdit === "function";

    const canDelete =
        editable &&
        typeof onDelete === "function";


    // =====================================================
    // STATUS ACCENT
    // =====================================================

    const normalizedStatus =
        typeof feedback.status === "string"
            ? feedback.status.trim().toLowerCase()
            : "";

    const accentClass =
        STATUS_ACCENTS[normalizedStatus] ??
        DEFAULT_ACCENT;


    // =====================================================
    // ACTION HANDLERS
    // =====================================================

    const handleEdit = () => {
        if (!canEdit || busy) {
            return;
        }

        onEdit(feedback);
    };

    const handleDelete = () => {
        if (!canDelete || busy) {
            return;
        }

        // Confirmation remains in the parent page.
        onDelete(feedback);
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <motion.article
            layout={!shouldReduceMotion}

            initial={
                shouldReduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 6,
                    }
            }

            animate={{
                opacity: 1,
                y: 0,
            }}

            exit={
                shouldReduceMotion
                    ? undefined
                    : {
                        opacity: 0,
                        y: -4,
                        scale: 0.99,
                    }
            }

            whileHover={
                shouldReduceMotion || busy
                    ? undefined
                    : { y: -1 }
            }

            transition={{
                duration: shouldReduceMotion
                    ? 0
                    : 0.18,
            }}

            aria-busy={processing}

            className="
                group/feedback

                relative isolate

                flex h-full w-full min-w-0

                flex-col

                overflow-hidden

                rounded-2xl

                border border-slate-200/90

                bg-white/[0.97]

                font-sans

                shadow-[0_4px_20px_rgba(15,23,42,0.04)]

                backdrop-blur-xl

                transition-colors duration-200

                hover:border-indigo-300/80

                dark:border-white/[0.09]

                dark:bg-[#0e1625]/95

                dark:shadow-[0_6px_24px_rgba(0,0,0,0.14)]

                dark:hover:border-cyan-400/20

                motion-reduce:transition-none
            "
        >
            {/* ============================================ */}
            {/* STATUS ACCENT                                */}
            {/* ============================================ */}

            <div
                aria-hidden="true"

                className={`
                    pointer-events-none

                    absolute inset-x-0 top-0 z-10

                    h-[2px]

                    bg-gradient-to-r

                    ${accentClass}
                `}
            />


            {/* ============================================ */}
            {/* DECORATIVE GLOW                              */}
            {/* ============================================ */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute -right-16 -top-20

                    h-36 w-36 rounded-full

                    bg-indigo-500/[0.035]

                    blur-[55px]

                    dark:bg-indigo-400/[0.055]
                "
            />


            {/* ============================================ */}
            {/* MUTATION LOADING                             */}
            {/* ============================================ */}

            {processing && (
                <ProcessingBar
                    reduceMotion={Boolean(shouldReduceMotion)}
                />
            )}


            {/* ============================================ */}
            {/* CARD CONTENT                                 */}
            {/* ============================================ */}

            <div
                className="
                    relative z-10

                    flex min-w-0 flex-1

                    flex-col gap-3

                    p-3.5

                    sm:p-4
                "
            >
                {/* ======================================== */}
                {/* BADGES AND DATE                          */}
                {/* ======================================== */}

                <header
                    className="
                        flex min-w-0

                        flex-wrap items-start

                        justify-between gap-2
                    "
                >
                    <div
                        className="
                            flex min-w-0 flex-1

                            flex-wrap items-center

                            gap-1.5
                        "
                    >
                        <TypeBadge
                            type={feedback.feedback_type}
                        />

                        {showStatus && (
                            <StatusBadge
                                status={feedback.status}
                            />
                        )}

                        {rewarded &&
                            rewardAmount > 0 && (
                                <RewardBadge
                                    amount={rewardAmount}
                                />
                            )}
                    </div>

                    <FeedbackDate
                        createdAt={createdAt}

                        relativeDate={relativeDate}

                        fullDate={fullDate}
                    />
                </header>


                {/* ======================================== */}
                {/* TITLE AND MESSAGE                        */}
                {/* ======================================== */}

                <div className="min-w-0">
                    <h3
                        className="
                            min-w-0

                            break-words
                            [overflow-wrap:anywhere]

                            font-display

                            text-base font-black

                            leading-snug tracking-tight

                            text-slate-900

                            sm:text-[17px]

                            dark:text-white
                        "
                    >
                        {title}
                    </h3>

                    {message.trim() && (
                        <p
                            className="
                                mt-2 min-w-0

                                whitespace-pre-wrap

                                break-words
                                [overflow-wrap:anywhere]

                                text-[13px] font-medium

                                leading-relaxed

                                text-slate-700

                                dark:text-slate-300
                            "
                        >
                            {message}
                        </p>
                    )}
                </div>


                {/* ======================================== */}
                {/* SCREENSHOT                               */}
                {/* ======================================== */}

                <FeedbackScreenshot
                    screenshot={screenshot}

                    title={title}
                />


                {/* ======================================== */}
                {/* ADMIN RESPONSE                           */}
                {/* ======================================== */}

                <FeedbackAdminResponse
                    comment={adminComment}
                />


                {/* ======================================== */}
                {/* FOOTER                                   */}
                {/* ======================================== */}

                <div className="mt-auto min-w-0">
                    <FeedbackFooter
                        username={username}

                        fullDate={fullDate}

                        title={title}

                        canEdit={canEdit}

                        canDelete={canDelete}

                        isUpdating={updating}

                        isDeleting={deleting}

                        busy={busy}

                        onEdit={handleEdit}

                        onDelete={handleDelete}
                    />
                </div>
            </div>
        </motion.article>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackCard);

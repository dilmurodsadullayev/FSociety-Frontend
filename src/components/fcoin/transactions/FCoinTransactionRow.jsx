// src/components/fcoin/transactions/FCoinTransactionRow.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    ArrowDownLeft,
    ArrowLeftRight,
    ArrowUpRight,
    BadgeCheck,
    Bug,
    CalendarDays,
    CheckCircle2,
    Coins,
    Crown,
    Gift,
    GraduationCap,
    Heart,
    Lightbulb,
    Megaphone,
    MessageCircle,
    MessageSquareText,
    Rocket,
    RotateCcw,
    Route,
    ShieldCheck,
    ShoppingBag,
    Star,
    TerminalSquare,
    WalletCards,
} from "lucide-react";

import FCoinImage from "../../../assests/coin/fcoin.png";
import timeAgo from "../../../utils/timeAgo";

import {
    FCOIN_DIRECTION,
    FCOIN_TONES,
} from "../fcoinConfig";

// =========================================================
// SHARED STYLES
// =========================================================

const ROW_CLASS = `
    group relative w-full min-w-0
    flex items-start gap-2.5
    px-3 py-2.5 sm:px-4
    transition-colors duration-150
    hover:bg-slate-50/80
    dark:hover:bg-white/[0.025]
    motion-reduce:transition-none
`;

const MUTED_CLASS = `
    text-slate-500 dark:text-slate-400
`;

const FOCUS_CLASS = `
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-amber-500
    focus-visible:ring-offset-1
    dark:focus-visible:ring-offset-[#141c28]
`;

// =========================================================
// TRANSACTION SOURCES
// =========================================================

const SOURCE_CONFIG = Object.freeze({
    // Problems

    problem_upload: {
        Icon: TerminalSquare,
        title: "Muammo joylandi",
        tone: "indigo",
    },
    problem_response: {
        Icon: MessageSquareText,
        title: "Muammoga yechim yozildi",
        tone: "cyan",
    },
    problem_response_star: {
        Icon: Star,
        title: "Yechimga star olindi",
        tone: "amber",
    },
    problem_response_answer: {
        Icon: Star,
        title: "Yechimga star olindi",
        tone: "amber",
    },
    problem_solved: {
        Icon: CheckCircle2,
        title: "Muammo hal qilindi",
        tone: "emerald",
    },
    best_solution: {
        Icon: Crown,
        title: "Eng yaxshi yechim",
        tone: "emerald",
    },
    fast_solution: {
        Icon: Coins,
        title: "Muammo mukofoti",
        tone: "amber",
    },
    problem_bounty: {
        Icon: Coins,
        title: "Muammo mukofoti",
        tone: "amber",
    },
    problem_bounty_reserve: {
        Icon: ShieldCheck,
        title: "Mukofot uchun FCoin ajratildi",
        tone: "amber",
    },
    problem_bounty_refund: {
        Icon: RotateCcw,
        title: "Muammo mukofoti qaytarildi",
        tone: "emerald",
    },
    problem_bounty_payout: {
        Icon: Gift,
        title: "Muammo mukofoti olindi",
        tone: "emerald",
    },

    // Projects

    project_upload: {
        Icon: Rocket,
        title: "Loyiha joylandi",
        tone: "blue",
    },
    project_star: {
        Icon: Star,
        title: "Loyiha uchun star mukofoti",
        tone: "amber",
    },
    project_star_giver: {
        Icon: Star,
        title: "Loyihaga star berildi",
        tone: "amber",
    },
    project_star_owner: {
        Icon: Star,
        title: "Loyihaga star olindi",
        tone: "amber",
    },

    // Posts and comments

    post_upload: {
        Icon: MessageSquareText,
        title: "Yangi post joylandi",
        tone: "purple",
    },
    post_like: {
        Icon: Heart,
        title: "Postga like olindi",
        tone: "pink",
    },
    post_comment: {
        Icon: MessageCircle,
        title: "Postga izoh yozildi",
        tone: "cyan",
    },
    comment: {
        Icon: MessageCircle,
        title: "Izoh yozildi",
        tone: "cyan",
    },
    comment_admin_like: {
        Icon: ShieldCheck,
        title: "Admin izohni baholadi",
        tone: "indigo",
    },

    // Roadmap

    roadmap_like: {
        Icon: Route,
        title: "Roadmapga like olindi",
        tone: "pink",
    },

    // Feedback

    feedback_approved: {
        Icon: CheckCircle2,
        title: "Feedback tasdiqlandi",
        tone: "emerald",
    },
    feedback_bug: {
        Icon: Bug,
        title: "Bug report tasdiqlandi",
        tone: "rose",
    },
    bug_approved: {
        Icon: Bug,
        title: "Bug report tasdiqlandi",
        tone: "rose",
    },
    feedback_suggestion: {
        Icon: Lightbulb,
        title: "Taklif tasdiqlandi",
        tone: "amber",
    },
    feedback_praise: {
        Icon: Heart,
        title: "Ijobiy fikr tasdiqlandi",
        tone: "emerald",
    },
    feedback_other: {
        Icon: MessageSquareText,
        title: "Feedback mukofoti",
        tone: "indigo",
    },

    // Activity

    daily_login: {
        Icon: CalendarDays,
        title: "Kunlik faollik",
        tone: "blue",
    },

    // Assignments

    assignment_completed: {
        Icon: GraduationCap,
        title: "Topshiriq tasdiqlandi",
        tone: "purple",
    },

    // Seasonal events

    seasonal_gift: {
        Icon: Gift,
        title: "Bayram sovg‘asi olindi",
        tone: "emerald",
    },

    // Profile frames

    profile_frame_purchase: {
        Icon: BadgeCheck,
        title: "Profil ramkasi xarid qilindi",
        tone: "purple",
    },

    // Promotion

    promotion_purchase: {
        Icon: Megaphone,
        title: "Loyiha reklamasi xarid qilindi",
        tone: "blue",
    },

    // Administration

    admin_coin_grant: {
        Icon: Gift,
        title: "Admin tomonidan FCoin berildi",
        tone: "amber",
    },

    // General

    earned: {
        Icon: Coins,
        title: "FCoin olindi",
        tone: "emerald",
    },
    spent: {
        Icon: ShoppingBag,
        title: "FCoin sarflandi",
        tone: "rose",
    },
    other: {
        Icon: WalletCards,
        title: "FCoin tranzaksiyasi",
        tone: "neutral",
    },
});

// =========================================================
// TRANSACTION DIRECTIONS
// =========================================================

const DIRECTION_CONFIG = Object.freeze({
    [FCOIN_DIRECTION.EARN]: {
        label: "Kirim",
        Icon: ArrowDownLeft,
        color: "text-emerald-600 dark:text-emerald-400",
        accent: "bg-emerald-500",
    },
    [FCOIN_DIRECTION.SPEND]: {
        label: "Chiqim",
        Icon: ArrowUpRight,
        color: "text-rose-600 dark:text-rose-400",
        accent: "bg-rose-500",
    },
    [FCOIN_DIRECTION.NEUTRAL]: {
        label: "Neytral",
        Icon: ArrowLeftRight,
        color: "text-slate-600 dark:text-slate-400",
        accent: "bg-slate-400",
    },
});

const UNKNOWN_DIRECTION = Object.freeze({
    label: "Aniqlanmagan",
    Icon: ArrowLeftRight,
    color: "text-slate-500 dark:text-slate-400",
    accent: "bg-slate-400",
});

// =========================================================
// SAFE DATA HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const getObject = (value) =>
    value &&
    typeof value === "object" &&
    !Array.isArray(value)
        ? value
        : {};

const getConfig = (source) =>
    Object.prototype.hasOwnProperty.call(
        SOURCE_CONFIG,
        source
    )
        ? SOURCE_CONFIG[source]
        : null;

// =========================================================
// SAFE INTEGER NORMALIZATION
//
// No BigInt() dependency.
// Preserve large integer strings without precision loss.
// =========================================================

function normalizeInteger(value) {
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

    raw = raw.replace(/^−/, "-");

    if (!/^[+-]?\d+$/.test(raw)) {
        return null;
    }

    const negative = raw.startsWith("-");

    const digits = raw
        .replace(/^[+-]/, "")
        .replace(/^0+(?=\d)/, "");

    return {
        digits,
        negative: negative && digits !== "0",
        zero: digits === "0",
    };
}

// =========================================================
// FULL AMOUNT FORMATTER
// =========================================================

const groupDigits = (digits) =>
    digits.replace(
        /\B(?=(\d{3})+(?!\d))/g,
        "\u00a0"
    );

function normalizeDirection(value) {
    const direction = getText(value).toLowerCase();

    if (["earn", "earned", "income", "credit"].includes(direction)) {
        return FCOIN_DIRECTION.EARN;
    }

    if (["spend", "spent", "expense", "debit"].includes(direction)) {
        return FCOIN_DIRECTION.SPEND;
    }

    if (direction === FCOIN_DIRECTION.NEUTRAL) {
        return FCOIN_DIRECTION.NEUTRAL;
    }

    return null;
}

// =========================================================
// SIGNED TRANSACTION AMOUNT
//
// Priority:
// 1. Actual signed amount
// 2. Backend display_amount
// 3. absolute_amount + direction
// =========================================================

export function getTransactionAmount(item) {
    let amount = normalizeInteger(item?.amount);

    if (!amount) {
        amount = normalizeInteger(item?.display_amount);
    }

    if (!amount) {
        const absolute = normalizeInteger(
            item?.absolute_amount
        );

        const direction = normalizeDirection(
            item?.direction
        );

        if (
            absolute &&
            !absolute.negative &&
            (
                absolute.zero ||
                direction === FCOIN_DIRECTION.EARN ||
                direction === FCOIN_DIRECTION.SPEND
            )
        ) {
            amount = {
                ...absolute,
                negative:
                    !absolute.zero &&
                    direction === FCOIN_DIRECTION.SPEND,
            };
        }
    }

    if (!amount) {
        return {
            direction: null,
            display: "—",
        };
    }

    const direction = amount.zero
        ? FCOIN_DIRECTION.NEUTRAL
        : amount.negative
            ? FCOIN_DIRECTION.SPEND
            : FCOIN_DIRECTION.EARN;

    const sign = amount.zero
        ? ""
        : amount.negative
            ? "−"
            : "+";

    return {
        direction,
        display: `${sign}${groupDigits(amount.digits)}`,
    };
}

// =========================================================
// UZBEK DATE FORMATTER
// =========================================================

const MONTHS = Object.freeze([
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
]);

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

export function formatTransactionDate(value) {
    if (typeof value !== "string" || !value.trim()) {
        return null;
    }

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return null;
    }

    const parts = Object.fromEntries(
        DATE_FORMATTER.formatToParts(date).map(
            ({ type, value }) => [type, value]
        )
    );

    const month = MONTHS[Number(parts.month) - 1];

    if (!month) {
        return null;
    }

    return {
        label:
            `${Number(parts.day)}-${month}, ` +
            `${parts.year}-yil, ` +
            `${parts.hour}:${parts.minute}`,

        iso: date.toISOString(),
    };
}

// =========================================================
// SOURCE RESOLUTION
//
// Profile frames use metadata.operation.
// Other services generally use metadata.source.
// =========================================================

function resolveTransactionSource(item) {
    const metadata = getObject(item?.metadata);

    const candidates = [
        metadata.operation,
        metadata.source,
        item?.status,
    ];

    for (const value of candidates) {
        const source = getText(value).toLowerCase();

        if (getConfig(source)) {
            return source;
        }
    }

    return "other";
}

// =========================================================
// TRANSACTION TITLE
// =========================================================

function getTransactionTitle(item, source) {
    const config = getConfig(source);

    if (
        config &&
        !["other", "earned", "spent"].includes(source)
    ) {
        return config.title;
    }

    return (
        getText(item?.title) ||
        getText(item?.status_label) ||
        config?.title ||
        "FCoin tranzaksiyasi"
    );
}

// =========================================================
// USER-FACING DESCRIPTION
//
// Never display raw reason or event_key.
// Only public-facing descriptions and selected metadata.
// =========================================================

function getTransactionDescription(item, source, direction) {
    const metadata = getObject(item?.metadata);

    switch (source) {
        case "assignment_completed":
            return "Mentor tasdiqlagan topshiriq uchun mukofot.";

        case "profile_frame_purchase":
            return getText(metadata.frame_name)
                ? `Ramka: ${getText(metadata.frame_name)}`
                : "Profil uchun maxsus ramka xarid qilindi.";

        case "seasonal_gift":
            return getText(metadata.reward_name)
                ? `Sovg‘a: ${getText(metadata.reward_name)}`
                : "Mavsumiy tadbir uchun FCoin mukofoti.";

        case "project_star_giver":
            return "Loyihani qo‘llab-quvvatlaganingiz uchun mukofot.";

        case "project_star_owner":
            return "Loyihangiz boshqa foydalanuvchidan star oldi.";

        case "promotion_purchase":
            return (
                getText(metadata.target_title) ||
                getText(metadata.project_name) ||
                "Loyihani reklama qilish uchun FCoin sarflandi."
            );

        default:
            break;
    }

    const description = getText(item?.description);

    if (description) {
        return description;
    }

    if (direction === FCOIN_DIRECTION.EARN) {
        return "FCoin balansingizga qo‘shildi.";
    }

    if (direction === FCOIN_DIRECTION.SPEND) {
        return "FCoin balansingizdan sarflandi.";
    }

    return "FCoin hisobingizdagi tranzaksiya.";
}

// =========================================================
// TRANSACTION TARGET
// =========================================================

function getTransactionTarget(item) {
    const target = getObject(item?.target);
    const metadata = getObject(item?.metadata);

    const candidates = [
        target.title,
        target.name,
        target.label,
        metadata.target_title,
        metadata.project_name,
        metadata.project_title,
        metadata.problem_title,
        metadata.post_title,
        metadata.feedback_title,
        metadata.roadmap_title,
        metadata.assignment_title,
    ];

    return candidates
        .map(getText)
        .find(Boolean) || "";
}

// =========================================================
// SAFE TARGET ROUTE
//
// Only use verified frontend route contracts.
// No arbitrary or external URL navigation.
// =========================================================

function getTransactionTargetRoute(item) {
    const target = getObject(item?.target);
    const url = getText(target.url);

    if (/^\/problem\/[1-9]\d*\/detail\/?$/.test(url)) {
        return url;
    }

    return null;
}

// =========================================================
// TRANSACTION ICON
// =========================================================

const TransactionIcon = memo(function TransactionIcon({
    Icon,
    tone,
    directionConfig,
}) {
    return (
        <div className="relative shrink-0">
            <span
                aria-hidden="true"
                className={`
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-xl border
                    ${FCOIN_TONES[tone] || FCOIN_TONES.neutral}
                `}
            >
                <Icon
                    size={19}
                    strokeWidth={1.8}
                />
            </span>

            <span
                aria-hidden="true"
                className={`
                    absolute -bottom-0.5 -right-0.5
                    h-2.5 w-2.5 rounded-full
                    border-2 border-white
                    dark:border-[#141c28]
                    ${directionConfig.accent}
                `}
            />
        </div>
    );
});

// =========================================================
// TRANSACTION TITLE AND DESCRIPTION
// =========================================================

const TransactionContent = memo(function TransactionContent({
    title,
    description,
    targetTitle,
    targetRoute,
    itemDate,
}) {
    const showTarget =
        Boolean(targetTitle) &&
        targetTitle !== title &&
        !description.includes(targetTitle);

    return (
        <div className="min-w-0 flex-1">
            <h3
                className="
                    break-words [overflow-wrap:anywhere]
                    text-xs font-bold leading-snug
                    text-slate-900 dark:text-slate-100
                    sm:text-sm
                "
            >
                {title}
            </h3>

            <p
                className={`
                    mt-0.5 break-words
                    [overflow-wrap:anywhere]
                    text-[11px] leading-relaxed
                    ${MUTED_CLASS}
                `}
            >
                {description}
            </p>

            {showTarget && (
                <p
                    className="
                        mt-0.5 break-words
                        [overflow-wrap:anywhere]
                        text-[11px] font-medium
                        text-slate-700 dark:text-slate-300
                    "
                >
                    {targetTitle}
                </p>
            )}

            <div
                className="
                    mt-1 flex min-w-0 flex-wrap
                    items-center gap-x-2 gap-y-1
                "
            >
                {itemDate ? (
                    <time
                        dateTime={itemDate.iso}
                        title={timeAgo(itemDate.iso)}
                        className="
                            break-words text-[10px]
                            tabular-nums text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {itemDate.label}
                    </time>
                ) : (
                    <span className={`text-[10px] ${MUTED_CLASS}`}>
                        Sana mavjud emas
                    </span>
                )}

                {targetRoute && (
                    <Link
                        to={targetRoute}
                        className={`
                            inline-flex min-w-0
                            items-center gap-0.5 rounded
                            text-[10px] font-semibold
                            text-amber-700 hover:text-amber-900
                            dark:text-amber-400
                            dark:hover:text-amber-300
                            ${FOCUS_CLASS}
                        `}
                    >
                        Batafsil

                        <ArrowUpRight
                            size={12}
                            className="shrink-0"
                            aria-hidden="true"
                        />
                    </Link>
                )}
            </div>
        </div>
    );
});

// =========================================================
// TRANSACTION AMOUNT
// =========================================================

const TransactionAmount = memo(function TransactionAmount({
    display,
    config,
}) {
    const DirectionIcon = config.Icon;

    return (
        <div
            className="
                flex min-w-0 max-w-[45%]
                shrink-0 flex-col items-end
                gap-1 text-right
                sm:max-w-[40%]
            "
        >
            <div
                className={`
                    flex min-w-0 max-w-full
                    items-center justify-end gap-1
                    ${config.color}
                `}
            >
                <img
                    src={FCoinImage}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    decoding="async"
                    className="
                        h-4 w-4 shrink-0
                        select-none object-contain
                    "
                />

                <span
                    aria-label={`${display} FCoin`}
                    className="
                        min-w-0 break-words
                        [overflow-wrap:anywhere]
                        text-sm font-black
                        leading-tight tabular-nums
                        sm:text-base
                    "
                >
                    {display}
                </span>
            </div>

            <span
                className={`
                    inline-flex min-w-0
                    items-center gap-0.5
                    text-[10px] font-medium
                    ${config.color}
                `}
            >
                <DirectionIcon
                    size={12}
                    strokeWidth={1.8}
                    className="shrink-0"
                    aria-hidden="true"
                />

                {config.label}
            </span>
        </div>
    );
});

// =========================================================
// MAIN FCOIN TRANSACTION ROW
// =========================================================

function FCoinTransactionRow({
    item,
    className = "",
}) {
    if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item)
    ) {
        return null;
    }

    const source = resolveTransactionSource(item);

    const sourceConfig =
        getConfig(source) || SOURCE_CONFIG.other;

    const amount = getTransactionAmount(item);

    const directionConfig =
        DIRECTION_CONFIG[amount.direction] ||
        UNKNOWN_DIRECTION;

    const title = getTransactionTitle(item, source);

    const description = getTransactionDescription(
        item,
        source,
        amount.direction
    );

    const targetTitle = getTransactionTarget(item);
    const targetRoute = getTransactionTargetRoute(item);
    const itemDate = formatTransactionDate(item.created_at);

    return (
        <article
            aria-label={`${title}: ${amount.display} FCoin`}
            className={`${ROW_CLASS} ${className}`}
        >
            <TransactionIcon
                Icon={sourceConfig.Icon}
                tone={sourceConfig.tone}
                directionConfig={directionConfig}
            />

            <TransactionContent
                title={title}
                description={description}
                targetTitle={targetTitle}
                targetRoute={targetRoute}
                itemDate={itemDate}
            />

            <TransactionAmount
                display={amount.display}
                config={directionConfig}
            />
        </article>
    );
}

export default memo(FCoinTransactionRow);
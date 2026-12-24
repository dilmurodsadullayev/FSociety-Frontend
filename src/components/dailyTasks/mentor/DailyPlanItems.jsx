import React, {
    useRef,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    ArrowUp,
    ArrowDown,
    Trash2,
    Clock,
    Star,
    Loader2,
} from "lucide-react";

import { siteToast } from "../../ui/AuthToast";

import MentorActionConfirmation
    from "../../ui/MentorActionConfirmation";

import {
    updateDailyItem,
    removeDailyItem,
    reorderDailyItems,
    fetchMentorPlan,
    clearMentorMutation,
    selectMentorMutation,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const btn = `
    inline-flex

    min-h-11
    min-w-11

    items-center
    justify-center
    gap-2

    rounded-xl

    border
    border-slate-300

    bg-white

    px-2

    text-xs
    font-semibold

    transition-colors

    enabled:hover:border-indigo-500
    enabled:hover:bg-indigo-500/10

    focus-visible:ring-2
    focus-visible:ring-indigo-500

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:border-white/15
    dark:bg-slate-800
`;


// =========================================================
// SUCCESS MESSAGES
// =========================================================

const messages = {
    updateItem: "Topshiriq turi yangilandi.",

    reorder: "Yangi tartib saqlandi.",

    removeItem: "Topshiriq rejadan olib tashlandi.",
};


// =========================================================
// REMOVE CONFIRMATION CONFIG
// =========================================================

const removeConfig = {
    caption: "FSOCIETY / KUNLIK REJA",

    itemLabel: "TOPSHIRIQ",

    confirmTitle:
        "Topshiriqni rejadan chiqarasizmi?",

    description:
        "Topshiriq faqat shu rejadan chiqariladi. " +
        "U katalogda qoladi.",

    icon: Trash2,

    iconClass: `
        bg-rose-500/10

        text-rose-700
        dark:text-rose-300
    `,

    accentClass: "bg-rose-500",

    buttonClass: `
        bg-rose-700
        text-white

        hover:bg-rose-800
    `,

    buttonLabel: "Ha, chiqarish",

    cancelLabel: "Ortga",
};


// =========================================================
// UZBEK MONTHS
// =========================================================

const months = [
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
];


// =========================================================
// TASHKENT TIME FORMATTER
// =========================================================

const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",

    year: "numeric",

    month: "numeric",

    day: "numeric",

    hour: "2-digit",

    minute: "2-digit",

    hourCycle: "h23",
});


// =========================================================
// ASSIGNMENT DEADLINE
// =========================================================

function Deadline({ value }) {
    const time = value
        ? Date.parse(value)
        : NaN;

    // =====================================================
    // INVALID OR EMPTY DEADLINE
    // =====================================================

    if (!Number.isFinite(time)) {
        return (
            <span>
                {value
                    ? "Muddat noaniq"
                    : "Muddat belgilanmagan"
                }
            </span>
        );
    }

    // =====================================================
    // DATE PARTS
    // =====================================================

    const parts = Object.fromEntries(
        clock
            .formatToParts(time)
            .map((part) => [
                part.type,
                part.value,
            ])
    );

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <time
            dateTime={value}
            title="Toshkent vaqti"
        >
            Muddat ·{" "}
            {Number(parts.day)}-
            {months[Number(parts.month) - 1]}{" "}
            {parts.year},{" "}
            {parts.hour}:{parts.minute}
        </time>
    );
}


// =========================================================
// DAILY PLAN ITEMS
// =========================================================

export default function DailyPlanItems({ plan }) {
    const dispatch = useDispatch();

    // =====================================================
    // REDUX
    // =====================================================

    const mutation = useSelector(
        selectMentorMutation
    );

    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [confirmId, setConfirmId] = useState(null);

    const [pending, setPending] = useState(null);

    const [error, setError] = useState("");

    // =====================================================
    // DOUBLE REQUEST PROTECTION
    // =====================================================

    const lock = useRef(false);

    // =====================================================
    // PLAN INFORMATION
    // =====================================================

    const {
        plan_id: planId,
        items,
    } = plan;

    const draft = plan.status === "draft";

    // =====================================================
    // SELECTED REMOVE TARGET
    // =====================================================

    const target =
        draft &&
        items.find(
            (item) => item.item_id === confirmId
        );

    // =====================================================
    // MUTATION STATE
    // =====================================================

    const own =
        draft &&
        mutation.planId === String(planId) &&
        !!messages[mutation.operation];

    const uncertain =
        own &&
        mutation.status === "uncertain";

    const busy =
        mutation.status === "loading" ||
        pending !== null;

    const locked = busy || uncertain;

    // =====================================================
    // APPLY CHANGE
    // =====================================================

    async function apply(
        operation,
        id,
        action
    ) {
        if (
            !draft ||
            locked ||
            lock.current
        ) {
            return;
        }

        lock.current = true;

        setPending(id);

        setError("");

        try {
            const result = await dispatch(action);

            // =============================================
            // SUCCESS
            // =============================================

            if (
                result.meta.requestStatus === "fulfilled"
            ) {
                setConfirmId(null);

                siteToast.success(
                    messages[operation]
                );

            } else if (!result.meta.condition) {
                // =========================================
                // NETWORK / UNKNOWN RESULT
                // =========================================

                const unknown =
                    result.meta.aborted ||
                    result.payload?.isAborted ||
                    result.payload?.isNetworkError;

                const text = unknown
                    ? "Rejani qayta yuklab tekshiring."

                    : result.payload?.message ||
                      "O‘zgarish saqlanmadi.";

                if (unknown) {
                    setConfirmId(null);
                }

                setError(text);

                siteToast.error(text);
            }

        } finally {
            lock.current = false;

            setPending(null);
        }
    }

    // =====================================================
    // REORDER ASSIGNMENTS
    // =====================================================

    function move(index, step) {
        const next = index + step;

        // =================================================
        // BOUNDARY PROTECTION
        // =================================================

        if (
            next < 0 ||
            next >= items.length
        ) {
            return;
        }

        // =================================================
        // CURRENT ITEM ORDER
        // =================================================

        const itemIds = items.map(
            (item) => item.item_id
        );

        // =================================================
        // SWAP ITEMS
        // =================================================

        [
            itemIds[index],
            itemIds[next],
        ] = [
            itemIds[next],
            itemIds[index],
        ];

        // =================================================
        // SAVE NEW ORDER
        // =================================================

        return apply(
            "reorder",

            items[index].item_id,

            reorderDailyItems({
                planId,
                itemIds,
            })
        );
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                min-w-0
                space-y-2

                [overflow-wrap:anywhere]
            "
        >
            {/* ========================================= */}
            {/* ERROR STATE                               */}
            {/* ========================================= */}

            {own &&
                mutation.status === "failed" &&
                !target && (
                    <p
                        role="alert"
                        className="
                            rounded-xl

                            bg-rose-500/10

                            p-3

                            text-rose-800
                            dark:text-rose-300
                        "
                    >
                        {error ||
                            mutation.error?.message ||
                            "O‘zgarish saqlanmadi."}
                    </p>
                )}

            {/* ========================================= */}
            {/* UNCERTAIN REQUEST                         */}
            {/* ========================================= */}

            {uncertain && (
                <div
                    role="alert"
                    className="
                        flex
                        flex-wrap
                        items-center
                        justify-between
                        gap-2

                        rounded-xl

                        bg-amber-500/10

                        p-3
                    "
                >
                    Natijani tasdiqlay olmadik.

                    <button
                        type="button"
                        className={btn}
                        onClick={() => {
                            dispatch(
                                clearMentorMutation()
                            );

                            dispatch(
                                fetchMentorPlan(planId)
                            );
                        }}
                    >
                        Rejani qayta yuklash
                    </button>
                </div>
            )}

            {/* ========================================= */}
            {/* ASSIGNMENT LIST                           */}
            {/* ========================================= */}

            <ol className="space-y-2">
                {items.map((item, index) => {
                    const {
                        item_id: itemId,
                        title,
                        is_bonus: bonus,
                    } = item;

                    return (
                        <li
                            key={itemId}
                            aria-busy={pending === itemId}
                            className="
                                grid
                                min-w-0
                                grid-cols-1
                                items-center
                                gap-3

                                rounded-xl

                                border
                                border-slate-200

                                bg-white

                                p-3

                                dark:border-white/10
                                dark:bg-[#152136]

                                md:grid-cols-[minmax(0,1fr)_auto]
                            "
                        >
                            {/* ========================= */}
                            {/* ASSIGNMENT INFORMATION    */}
                            {/* ========================= */}

                            <div
                                className="
                                    flex
                                    min-w-0
                                    items-start
                                    gap-2.5
                                "
                            >
                                {/* POSITION / LOADING */}

                                <span
                                    className="
                                        grid

                                        h-9
                                        min-w-9
                                        shrink-0

                                        place-items-center

                                        rounded-lg

                                        bg-indigo-500/10

                                        px-1

                                        font-mono
                                        text-sm
                                        font-bold

                                        text-indigo-700
                                        dark:text-indigo-300
                                    "
                                >
                                    {pending === itemId ? (
                                        <Loader2
                                            size={16}
                                            className="
                                                motion-safe:animate-spin
                                            "
                                        />
                                    ) : (
                                        item.position
                                    )}
                                </span>

                                {/* TITLE AND METADATA */}

                                <div
                                    className="
                                        min-w-0
                                        space-y-1.5
                                    "
                                >
                                    {/* TITLE */}

                                    <h3
                                        className="
                                            text-sm
                                            font-semibold

                                            text-slate-900
                                            dark:text-slate-100
                                        "
                                    >
                                        {title}
                                    </h3>

                                    {/* METADATA */}

                                    <div
                                        className="
                                            flex
                                            flex-wrap
                                            items-center
                                            gap-2

                                            text-xs
                                        "
                                    >
                                        {/* ASSIGNMENT TYPE */}

                                        <span
                                            className={`
                                                inline-flex
                                                items-center
                                                gap-1

                                                rounded-md

                                                px-2
                                                py-1

                                                font-semibold

                                                ${
                                                    bonus
                                                        ? `
                                                            bg-amber-500/10
                                                            text-amber-800
                                                            dark:text-amber-300
                                                        `
                                                        : `
                                                            bg-cyan-500/10
                                                            text-cyan-800
                                                            dark:text-cyan-300
                                                        `
                                                }
                                            `}
                                        >
                                            {bonus && (
                                                <Star size={12} />
                                            )}

                                            {bonus
                                                ? "Bonus"
                                                : "Asosiy"
                                            }
                                        </span>

                                        {/* DEADLINE */}

                                        <span
                                            className="
                                                flex
                                                min-w-0
                                                items-center
                                                gap-1.5

                                                text-slate-600
                                                dark:text-slate-300
                                            "
                                        >
                                            <Clock
                                                size={14}
                                                className="shrink-0"
                                            />

                                            <Deadline
                                                value={item.deadline}
                                            />
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* ========================= */}
                            {/* DRAFT ACTIONS             */}
                            {/* ========================= */}

                            {draft && (
                                <div
                                    className="
                                        flex
                                        flex-wrap
                                        items-center
                                        gap-1.5

                                        border-t
                                        border-slate-400/20

                                        pt-2

                                        md:border-0
                                        md:pt-0
                                    "
                                >
                                    {/* ================= */}
                                    {/* CHANGE TYPE       */}
                                    {/* ================= */}

                                    <button
                                        type="button"
                                        className={`
                                            ${btn}

                                            grow
                                            md:grow-0
                                        `}
                                        disabled={locked}
                                        onClick={() =>
                                            apply(
                                                "updateItem",

                                                itemId,

                                                updateDailyItem({
                                                    planId,
                                                    itemId,
                                                    isBonus: !bonus,
                                                })
                                            )
                                        }
                                    >
                                        {bonus
                                            ? "Asosiy qilish"
                                            : "Bonus qilish"
                                        }
                                    </button>

                                    {/* ================= */}
                                    {/* MOVE UP           */}
                                    {/* ================= */}

                                    <button
                                        type="button"
                                        className={btn}
                                        disabled={
                                            locked ||
                                            index === 0
                                        }
                                        aria-label={
                                            title + " — yuqoriga"
                                        }
                                        title="Yuqoriga"
                                        onClick={() =>
                                            move(index, -1)
                                        }
                                    >
                                        <ArrowUp size={17} />
                                    </button>

                                    {/* ================= */}
                                    {/* MOVE DOWN         */}
                                    {/* ================= */}

                                    <button
                                        type="button"
                                        className={btn}
                                        disabled={
                                            locked ||
                                            index === items.length - 1
                                        }
                                        aria-label={
                                            title + " — pastga"
                                        }
                                        title="Pastga"
                                        onClick={() =>
                                            move(index, 1)
                                        }
                                    >
                                        <ArrowDown size={17} />
                                    </button>

                                    {/* ================= */}
                                    {/* REMOVE ASSIGNMENT */}
                                    {/* ================= */}

                                    <button
                                        type="button"
                                        className={`
                                            ${btn}

                                            text-rose-700
                                            dark:text-rose-300
                                        `}
                                        aria-haspopup="dialog"
                                        aria-label={
                                            title +
                                            " — rejadan chiqarish"
                                        }
                                        title="Rejadan chiqarish"
                                        disabled={locked}
                                        onClick={() => {
                                            setError("");

                                            setConfirmId(itemId);
                                        }}
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            )}
                        </li>
                    );
                })}
            </ol>

            {/* ========================================= */}
            {/* UNIVERSAL REMOVE CONFIRMATION MODAL       */}
            {/* ========================================= */}

            {target && !uncertain && (
                <MentorActionConfirmation
                    config={removeConfig}

                    itemTitle={target.title}

                    pending={busy}

                    error={error}

                    details={
                        <div
                            className="
                                mt-2
                                space-y-1

                                text-xs

                                text-slate-600
                                dark:text-slate-300
                            "
                        >
                            {/* PLAN TITLE */}

                            <p>
                                Reja · {plan.title}
                            </p>

                            {/* ASSIGNMENT TYPE */}

                            <p>
                                {target.is_bonus
                                    ? "Bonus"
                                    : "Asosiy"
                                }{" "}
                                topshiriq
                            </p>

                            {/* ASSIGNMENT DEADLINE */}

                            <Deadline
                                value={target.deadline}
                            />
                        </div>
                    }

                    onCancel={() => {
                        if (
                            !lock.current &&
                            !busy
                        ) {
                            setConfirmId(null);
                        }
                    }}

                    onConfirm={() =>
                        apply(
                            "removeItem",

                            target.item_id,

                            removeDailyItem({
                                planId,

                                itemId: target.item_id,
                            })
                        )
                    }
                />
            )}
        </div>
    );
}
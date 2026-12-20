import React, {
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
} from "lucide-react";

import {
    updateDailyItem,
    removeDailyItem,
    reorderDailyItems,
    fetchMentorPlan,
    clearMentorMutation,
    selectMentorMutation,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// BUTTON STYLES
// =========================================================

const btn = `
    rounded-lg
    border
    border-slate-400/40
    p-2
    text-sm
    hover:border-cyan-500
    disabled:opacity-30
`;


// =========================================================
// SUCCESS MESSAGES
// =========================================================

const messages = {

    updateItem:
        "Topshiriq turi yangilandi.",

    reorder:
        "Yangi tartib saqlandi.",

    removeItem:
        "Topshiriq rejadan olib tashlandi.",
};


// =========================================================
// DAILY PLAN ITEMS
// =========================================================

export default function DailyPlanItems({
    plan,
}) {

    const dispatch = useDispatch();

    const mutation = useSelector(
        selectMentorMutation
    );


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [confirm, setConfirm] = useState(null);


    // =====================================================
    // PLAN DATA
    // =====================================================

    const {
        plan_id: planId,
        items,
    } = plan;

    const draft =
        plan.status === "draft";


    // =====================================================
    // MUTATION STATE
    // =====================================================

    const message =
        draft &&
        mutation.planId === String(planId) &&
        messages[mutation.operation];

    const uncertain =
        message &&
        mutation.status === "uncertain";

    const busy =
        mutation.status === "loading";

    const locked =
        busy ||
        !!uncertain ||
        confirm !== null;


    // =====================================================
    // REORDER ASSIGNMENTS
    // =====================================================

    function move(index, offset) {

        const next = index + offset;

        if (
            locked ||
            next < 0 ||
            next >= items.length
        ) {
            return;
        }


        // Create a new array.
        // Never mutate Redux state directly.

        const itemIds = items.map(
            item => item.item_id
        );


        // Swap positions.

        [
            itemIds[index],
            itemIds[next],
        ] = [
            itemIds[next],
            itemIds[index],
        ];


        // Send the complete order.

        dispatch(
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

        <div className="space-y-3">

            {/* ========================================= */}
            {/* SUCCESS MESSAGE                           */}
            {/* ========================================= */}

            {message &&
                mutation.status === "succeeded" && (

                <p role="status">
                    {message}
                </p>

            )}


            {/* ========================================= */}
            {/* ERROR MESSAGE                             */}
            {/* ========================================= */}

            {message &&
                mutation.status === "failed" && (

                <p role="alert">

                    {mutation.error?.message ||
                        "O‘zgarish saqlanmadi."}

                </p>

            )}


            {/* ========================================= */}
            {/* UNCERTAIN REQUEST                         */}
            {/* ========================================= */}

            {uncertain && (

                <p role="alert">

                    Natijani tasdiqlay olmadik.{" "}

                    <button
                        type="button"
                        className="underline"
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

                </p>

            )}


            {/* ========================================= */}
            {/* REQUIRED ASSIGNMENT WARNING               */}
            {/* ========================================= */}

            {draft &&
                items.length > 0 &&
                items.every(item => item.is_bonus) && (

                <p
                    className="
                        text-amber-700
                        dark:text-amber-300
                    "
                >
                    E’lon qilish uchun kamida bitta
                    asosiy topshiriq kerak.
                </p>

            )}


            {/* ========================================= */}
            {/* ASSIGNMENT ITEMS                          */}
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
                            className="
                                space-y-3
                                rounded-xl
                                bg-slate-100
                                p-3
                                dark:bg-white/5
                            "
                        >

                            {/* ========================= */}
                            {/* ASSIGNMENT INFORMATION    */}
                            {/* ========================= */}

                            <div
                                className="
                                    flex
                                    items-center
                                    gap-3
                                "
                            >

                                {/* POSITION */}

                                <span className="font-mono">
                                    {item.position}.
                                </span>


                                {/* TITLE */}

                                <span
                                    className="
                                        min-w-0
                                        flex-1
                                        break-words
                                    "
                                >
                                    {title}
                                </span>


                                {/* BONUS / REQUIRED */}

                                <span
                                    className={
                                        bonus

                                            ? "text-amber-700 dark:text-amber-300"

                                            : "text-cyan-700 dark:text-cyan-300"
                                    }
                                >

                                    {bonus
                                        ? "Bonus"
                                        : "Asosiy"}

                                </span>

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
                                        gap-2
                                    "
                                >

                                    {/* BONUS TOGGLE */}

                                    <button
                                        type="button"
                                        className={btn}
                                        disabled={locked}
                                        onClick={() =>
                                            dispatch(
                                                updateDailyItem({

                                                    planId,

                                                    itemId,

                                                    isBonus:
                                                        !bonus,
                                                })
                                            )
                                        }
                                    >

                                        {bonus
                                            ? "Asosiy qilish"
                                            : "Bonus qilish"}

                                    </button>


                                    {/* MOVE UP */}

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
                                        onClick={() =>
                                            move(index, -1)
                                        }
                                    >

                                        <ArrowUp size={18} />

                                    </button>


                                    {/* MOVE DOWN */}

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
                                        onClick={() =>
                                            move(index, 1)
                                        }
                                    >

                                        <ArrowDown size={18} />

                                    </button>


                                    {/* REMOVE ITEM */}

                                    <button
                                        type="button"
                                        className={
                                            btn +
                                            " ml-auto text-rose-600 dark:text-rose-300"
                                        }
                                        aria-label={
                                            title +
                                            " — rejadan chiqarish"
                                        }
                                        disabled={locked}
                                        onClick={() =>
                                            setConfirm(itemId)
                                        }
                                    >

                                        <Trash2 size={18} />

                                    </button>

                                </div>

                            )}


                            {/* ========================= */}
                            {/* REMOVE CONFIRMATION       */}
                            {/* ========================= */}

                            {draft &&
                                confirm === itemId && (

                                <div
                                    className="
                                        space-y-2
                                        text-sm
                                    "
                                >

                                    <p className="break-words">

                                        «{title}»ni rejadan
                                        chiqaramizmi?
                                        Topshiriq katalogda qoladi.

                                    </p>


                                    {/* CANCEL */}

                                    <button
                                        type="button"
                                        className={btn}
                                        onClick={() =>
                                            setConfirm(null)
                                        }
                                    >
                                        Bekor qilish
                                    </button>


                                    {/* CONFIRM REMOVE */}

                                    <button
                                        type="button"
                                        className={
                                            btn + " ml-2"
                                        }
                                        disabled={
                                            busy ||
                                            !!uncertain
                                        }
                                        onClick={() => {

                                            setConfirm(null);

                                            dispatch(
                                                removeDailyItem({

                                                    planId,

                                                    itemId,
                                                })
                                            );
                                        }}
                                    >
                                        Ha, chiqarish
                                    </button>

                                </div>

                            )}

                        </li>
                    );
                })}

            </ol>

        </div>
    );
}
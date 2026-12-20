import React, {
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import DailyStudentPicker from "./DailyStudentPicker";

import {
    updateDailyPlan,
    publishDailyPlan,
    cancelDailyPlan,
    selectMentorMutation,
    clearMentorMutation,
    fetchMentorPlan,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// STYLES
// =========================================================

const btn = `
    rounded-xl
    border
    border-slate-400/40
    px-3
    py-2
    text-sm
    font-semibold
    disabled:opacity-40
`;

const field = `
    mt-1
    block
    w-full
    rounded-xl
    border
    border-slate-400
    bg-white
    p-3
    dark:bg-slate-950
    dark:[color-scheme:dark]
`;


// =========================================================
// SUCCESS MESSAGES
// =========================================================

const messages = {

    update:
        "Reja saqlandi.",

    publish:
        "Reja e’lon qilindi.",

    cancel:
        "Reja bekor qilindi.",
};


// =========================================================
// CURRENT DATE — ASIA/TASHKENT
// =========================================================

function today() {

    return new Intl.DateTimeFormat(
        "sv-SE",
        {
            timeZone: "Asia/Tashkent",

            year: "numeric",

            month: "2-digit",

            day: "2-digit",
        }
    ).format(new Date());
}


// =========================================================
// DAILY PLAN EDITOR
// =========================================================

function Editor({
    plan,
    busy,
    close,
}) {

    const dispatch = useDispatch();


    // =====================================================
    // FORM STATE
    // =====================================================

    const [title, setTitle] = useState(
        plan.title
    );

    const [audience, setAudience] = useState(
        plan.audience
    );

    const [students, setStudents] = useState(
        () =>
            (plan.selected_students ?? []).map(
                id => ({
                    id: Number(id),
                    username: "ID: " + id,
                })
            )
    );


    // =====================================================
    // SAVE PLAN
    // =====================================================

    function save(event) {

        event.preventDefault();

        if (
            !title.trim() ||
            busy
        ) {
            return;
        }

        const form = new FormData(
            event.currentTarget
        );

        dispatch(
            updateDailyPlan({

                planId:
                    plan.plan_id,

                data: {

                    title:
                        title.trim(),

                    date:
                        form.get("date"),

                    description:
                        form.get("description").trim(),

                    audience,

                    selected_students:
                        audience === "all"

                            ? []

                            : students.map(
                                student => student.id
                            ),
                },
            })
        );
    }


    // =====================================================
    // EDIT FORM
    // =====================================================

    return (

        <form onSubmit={save}>

            <fieldset
                disabled={busy}
                className="
                    min-w-0
                    space-y-3
                "
            >

                <legend className="font-bold">
                    Rejani tahrirlash
                </legend>


                {/* TITLE */}

                <label className="block">

                    Reja nomi

                    <input
                        required
                        maxLength={180}
                        className={field}
                        value={title}
                        onChange={event =>
                            setTitle(
                                event.target.value
                            )
                        }
                    />

                </label>


                {/* DATE */}

                <label className="block">

                    Sana

                    <input
                        className={field}
                        type="date"
                        name="date"
                        required
                        min={today()}
                        defaultValue={plan.date}
                    />

                </label>


                {/* DESCRIPTION */}

                <label className="block">

                    Izoh

                    <textarea
                        className={field}
                        name="description"
                        rows={3}
                        defaultValue={
                            plan.description || ""
                        }
                    />

                </label>


                {/* AUDIENCE */}

                <label className="block">

                    Kimlar uchun?

                    <select
                        className={field}
                        value={audience}
                        onChange={event =>
                            setAudience(
                                event.target.value
                            )
                        }
                    >

                        <option value="selected">
                            Tanlangan o‘quvchilar
                        </option>

                        <option value="all">
                            Barcha o‘quvchilar
                        </option>

                    </select>

                </label>


                {/* STUDENT PICKER */}

                {audience === "selected" ? (

                    <DailyStudentPicker
                        selected={students}
                        onChange={setStudents}
                    />

                ) : (

                    <p>
                        Saqlasangiz, individual tanlov
                        tozalanadi.
                    </p>

                )}


                {/* SAVE BUTTON */}

                <button
                    className={btn}
                    type="submit"
                    disabled={!title.trim()}
                >
                    Saqlash
                </button>


                {/* CLOSE BUTTON */}

                <button
                    className={btn + " ml-2"}
                    type="button"
                    onClick={close}
                >
                    Saqlamasdan yopish
                </button>

            </fieldset>

        </form>
    );
}


// =========================================================
// DAILY PLAN ACTIONS
// =========================================================

export default function DailyPlanActions({
    plan,
    children,
}) {

    const dispatch = useDispatch();

    const mutation = useSelector(
        selectMentorMutation
    );


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [mode, setMode] = useState("");


    // =====================================================
    // PLAN INFORMATION
    // =====================================================

    const {
        plan_id: planId,
        status,
        items,
    } = plan;

    const draft =
        status === "draft";

    const busy =
        mutation.status === "loading";

    const message =
        mutation.planId === String(planId) &&
        messages[mutation.operation];

    const count =
        plan.selected_students?.length || 0;

    const main =
        items.filter(
            item => !item.is_bonus
        ).length;

    const publishing =
        mode === "publish";


    // =====================================================
    // BACKEND VALIDATION ERRORS
    // =====================================================

    const error = mutation.error;

    const details = Object.values(
        error?.details || {}
    )
        .flat()
        .filter(
            value => typeof value === "string"
        );


    // =====================================================
    // PUBLISH VALIDATION
    // =====================================================

    const missing =

        plan.date < today()

            ? "Reja sanasini yangilang."

            : !main

                ? "Kamida bitta asosiy topshiriq qo‘shing."

                : plan.audience === "selected" && !count

                    ? "O‘quvchilarni tanlang."

                    : "";


    // =====================================================
    // CHANGE ACTION MODE
    // =====================================================

    function change(next) {

        if (message) {

            dispatch(
                clearMentorMutation()
            );
        }

        setMode(next);
    }


    // =====================================================
    // UNCERTAIN MUTATION
    // =====================================================

    if (
        message &&
        mutation.status === "uncertain"
    ) {

        return (

            <div role="alert">

                Natija noma’lum.
                Serverdagi holatni tekshiring.{" "}

                <button
                    type="button"
                    className={btn}
                    onClick={() => {

                        change("");

                        dispatch(
                            fetchMentorPlan(planId)
                        );
                    }}
                >
                    Rejani qayta yuklash
                </button>

            </div>
        );
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="space-y-3">

            {/* SUCCESS MESSAGE */}

            {message &&
                mutation.status === "succeeded" && (

                <p role="status">
                    {message}
                </p>

            )}


            {/* ERROR MESSAGE */}

            {message &&
                mutation.status === "failed" && (

                <p
                    role="alert"
                    className="
                        text-rose-700
                        dark:text-rose-300
                    "
                >

                    {details.join(" ") ||
                        error?.message ||
                        "Amal bajarilmadi."}

                </p>

            )}


            {/* LOADING */}

            {message && busy && (

                <p role="status">
                    Saqlanmoqda…
                </p>

            )}


            {/* ========================================= */}
            {/* DEFAULT PLAN VIEW                         */}
            {/* ========================================= */}

            {!mode && (

                <>

                    {children}


                    {/* PUBLISH WARNING */}

                    {draft && missing && (

                        <p className="text-sm">
                            {missing}
                        </p>

                    )}


                    {/* ACTION BUTTONS */}

                    <div
                        className="
                            flex
                            flex-wrap
                            gap-2
                        "
                    >

                        {/* EDIT */}

                        {draft && (

                            <button
                                className={btn}
                                disabled={busy}
                                onClick={() =>
                                    change("edit")
                                }
                            >
                                Tahrirlash
                            </button>

                        )}


                        {/* PUBLISH */}

                        {draft && (

                            <button
                                className={
                                    btn +
                                    " bg-cyan-700 text-white"
                                }
                                disabled={
                                    busy ||
                                    !!missing
                                }
                                onClick={() =>
                                    change("publish")
                                }
                            >
                                E’lon qilish
                            </button>

                        )}


                        {/* CANCEL */}

                        {[
                            "draft",
                            "active",
                            "scheduled",
                        ].includes(status) && (

                            <button
                                className={
                                    btn +
                                    " text-rose-700 dark:text-rose-300"
                                }
                                disabled={busy}
                                onClick={() =>
                                    change("cancel")
                                }
                            >
                                Rejani bekor qilish
                            </button>

                        )}

                    </div>

                </>

            )}


            {/* ========================================= */}
            {/* EDIT MODE                                 */}
            {/* ========================================= */}

            {mode === "edit" && (

                <Editor
                    plan={plan}
                    busy={busy}
                    close={() =>
                        change("")
                    }
                />

            )}


            {/* ========================================= */}
            {/* PUBLISH / CANCEL CONFIRMATION             */}
            {/* ========================================= */}

            {(publishing || mode === "cancel") && (

                <div
                    className="
                        space-y-3
                        rounded-xl
                        border
                        border-slate-400/40
                        p-4
                    "
                >

                    {/* PLAN INFORMATION */}

                    <strong className="break-words">

                        «{plan.title}»
                        {" · "}
                        {plan.date}

                    </strong>


                    {/* PLAN SUMMARY */}

                    <p>

                        {plan.audience === "all"

                            ? "Barcha o‘quvchilar"

                            : count + " nafar o‘quvchi"}

                        {" · "}

                        {main} ta asosiy,{" "}

                        {items.length - main} ta bonus

                    </p>


                    {/* CONFIRMATION MESSAGE */}

                    <p>

                        {publishing

                            ? "E’lon qilingach, rejani tahrirlab bo‘lmaydi. Tasdiqlaysizmi?"

                            : "Bekor qilingach, o‘quvchilar rejani ko‘rmaydi. Tasdiqlaysizmi?"}

                    </p>


                    {/* BACK BUTTON */}

                    <button
                        className={btn}
                        disabled={busy}
                        onClick={() =>
                            change("")
                        }
                    >
                        Ortga
                    </button>


                    {/* CONFIRM BUTTON */}

                    <button
                        className={btn + " ml-2"}
                        disabled={
                            busy ||
                            (
                                publishing &&
                                !!missing
                            )
                        }
                        onClick={() =>
                            dispatch(

                                publishing

                                    ? publishDailyPlan({
                                        planId,
                                    })

                                    : cancelDailyPlan({
                                        planId,
                                    })
                            )
                        }
                    >

                        {publishing

                            ? "Ha, e’lon qilish"

                            : "Ha, bekor qilish"}

                    </button>

                </div>

            )}

        </div>
    );
}
import React, {
    useEffect,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import api
    from "../../../services/assignments/assignmentsApi";

import {
    addDailyItem,
    fetchMentorPlan,
    selectMentorMutation,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// BUTTON STYLES
// =========================================================

const btn = `
    rounded-xl
    border
    border-cyan-500/40
    px-3
    py-2
    text-sm
    font-semibold
    disabled:opacity-60
`;


// =========================================================
// ASSIGNMENT AVAILABILITY
// =========================================================

function reason(task, plan) {

    // Already added

    if (
        plan.items.some(
            item =>
                String(item.assignment_id) ===
                String(task.id)
        )
    ) {
        return "Qo‘shilgan";
    }


    // Daily plan start time — Asia/Tashkent

    const start = Date.parse(
        plan.date + "T00:00:00+05:00"
    );


    // Deadline validation

    if (
        task.is_expired ||

        (
            task.deadline &&

            Date.parse(task.deadline) <=
                Math.max(Date.now(), start)
        )
    ) {
        return "Muddat mos emas";
    }


    // Audience compatibility

    if (
        plan.audience === "all" &&
        task.audience !== "all"
    ) {
        return "Hammaga ochiq emas";
    }

    return "";
}


// =========================================================
// DAILY ASSIGNMENT PICKER
// =========================================================

export default function DailyAssignmentPicker({
    plan,
}) {

    const dispatch = useDispatch();

    const mutation = useSelector(
        selectMentorMutation
    );

    const owner = useSelector(
        state => state.mentorDailyTasks.ownerId
    );


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [open, setOpen] = useState(false);

    const [query, setQuery] = useState("");

    const [page, setPage] = useState(1);

    const [retry, setRetry] = useState(0);

    const [result, setResult] = useState(null);


    // =====================================================
    // SEARCH STATE
    // =====================================================

    const search = query.trim();

    const key = JSON.stringify([
        owner,
        page,
        search,
        retry,
    ]);

    const data =
        result?.key === key
            ? result
            : null;


    // =====================================================
    // MUTATION STATE
    // =====================================================

    const planId = plan.plan_id;

    const relevant =
        mutation.operation === "addItem" &&
        mutation.planId === String(planId);

    const unsure =
        relevant &&
        mutation.status === "uncertain";

    const busy =
        mutation.status === "loading";


    // =====================================================
    // FETCH MENTOR ASSIGNMENTS
    // =====================================================

    useEffect(() => {

        if (!open || !owner) {
            return;
        }

        const controller = new AbortController();

        const { signal } = controller;

        const timer = setTimeout(async () => {

            try {

                const response =
                    await api.getAssignments(
                        {
                            scope: "mentor",

                            status: "published",

                            page,

                            page_size: 6,

                            ...(search
                                ? { search }
                                : {}),
                        },
                        {
                            signal,
                        }
                    );

                if (signal.aborted) {
                    return;
                }


                // =========================================
                // NORMALIZE RESPONSE
                // =========================================

                const rows =
                    Array.isArray(response)
                        ? response
                        : response.results;


                // =========================================
                // FILTER OWNED ASSIGNMENTS
                // =========================================

                const tasks = rows.filter(task =>

                    task.status === "published" &&

                    String(
                        task.created_by?.id ??
                        task.created_by?.pk ??
                        task.created_by_id ??
                        task.created_by
                    ) === owner
                );


                // =========================================
                // SAVE RESULTS
                // =========================================

                setResult({
                    key,
                    tasks,
                    next: Boolean(response.next),
                });

            } catch {

                if (!signal.aborted) {

                    setResult({
                        key,
                        failed: true,
                    });
                }
            }

        }, search ? 350 : 0);


        // =================================================
        // CLEANUP
        // =================================================

        return () => {

            clearTimeout(timer);

            controller.abort();
        };

    }, [
        open,
        owner,
        key,
        page,
        search,
    ]);


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <section
            className="
                space-y-3
                rounded-xl
                border
                border-cyan-500/30
                p-4
                text-sm
            "
        >

            {/* ========================================= */}
            {/* SUCCESS MESSAGE                           */}
            {/* ========================================= */}

            {relevant &&
                mutation.status === "succeeded" && (

                <p role="status">

                    «{mutation.data?.title}»
                    rejaga qo‘shildi.

                </p>

            )}


            {/* ========================================= */}
            {/* ERROR MESSAGE                             */}
            {/* ========================================= */}

            {relevant &&
                mutation.status === "failed" && (

                <p role="alert">

                    {mutation.error?.message ||
                        "Topshiriq qo‘shilmadi."}

                </p>

            )}


            {/* ========================================= */}
            {/* UNCERTAIN REQUEST                         */}
            {/* ========================================= */}

            {unsure && (

                <p role="alert">

                    Natija noma’lum.
                    Qayta qo‘shishdan oldin
                    ro‘yxatni tekshiring.{" "}

                    <button
                        type="button"
                        className="underline"
                        onClick={() =>
                            dispatch(
                                fetchMentorPlan(planId)
                            )
                        }
                    >
                        Rejani yangilash
                    </button>

                </p>

            )}


            {/* ========================================= */}
            {/* OPEN ASSIGNMENT PICKER                    */}
            {/* ========================================= */}

            <button
                type="button"
                className={btn}
                aria-expanded={open}
                onClick={() => {

                    setResult(null);

                    setOpen(!open);
                }}
            >

                {open
                    ? "Qidiruvni yopish"
                    : "+ Topshiriq qo‘shish"}

            </button>


            {/* ========================================= */}
            {/* ASSIGNMENT SEARCH                         */}
            {/* ========================================= */}

            {open && (

                <>

                    <input
                        type="search"
                        aria-label="Topshiriq qidirish"
                        placeholder="Topshiriq nomini yozing"
                        className="
                            w-full
                            rounded-xl
                            border
                            border-slate-400
                            bg-transparent
                            p-3
                        "
                        value={query}
                        onChange={event => {

                            setQuery(event.target.value);

                            setPage(1);
                        }}
                    />


                    {/* ================================= */}
                    {/* LOADING                           */}
                    {/* ================================= */}

                    {!data && (

                        <p role="status">
                            Qidirilmoqda…
                        </p>

                    )}


                    {/* ================================= */}
                    {/* ERROR STATE                       */}
                    {/* ================================= */}

                    {data?.failed && (

                        <p role="alert">

                            Ro‘yxat yuklanmadi.{" "}

                            <button
                                type="button"
                                className="underline"
                                onClick={() =>
                                    setRetry(
                                        previous => previous + 1
                                    )
                                }
                            >
                                Qayta urinish
                            </button>

                        </p>

                    )}


                    {/* ================================= */}
                    {/* EMPTY STATE                       */}
                    {/* ================================= */}

                    {data?.tasks?.length === 0 && (

                        <p>
                            Mos e’lon qilingan
                            topshiriq topilmadi.
                        </p>

                    )}


                    {/* ================================= */}
                    {/* ASSIGNMENT LIST                   */}
                    {/* ================================= */}

                    {data?.tasks?.map(task => {

                        const why = reason(
                            task,
                            plan
                        );

                        return (

                            <div
                                key={task.id}
                                className="
                                    flex
                                    flex-wrap
                                    items-center
                                    justify-between
                                    gap-3
                                    rounded-xl
                                    bg-slate-500/10
                                    p-3
                                "
                            >

                                {/* ASSIGNMENT INFORMATION */}

                                <div
                                    className="
                                        min-w-0
                                        break-words
                                    "
                                >

                                    <strong>
                                        {task.title}
                                    </strong>

                                    <p>
                                        {task.difficulty_display}
                                        {" · "}
                                        {task.audience_display}
                                    </p>

                                </div>


                                {/* ADD ASSIGNMENT */}

                                <button
                                    type="button"
                                    className={btn}
                                    disabled={
                                        busy ||
                                        !!why
                                    }
                                    onClick={() =>
                                        dispatch(
                                            addDailyItem({

                                                planId,

                                                assignmentId:
                                                    task.id,

                                                isBonus: false,
                                            })
                                        )
                                    }
                                >

                                    {why ||
                                        (
                                            busy
                                                ? "Kuting…"
                                                : "Qo‘shish"
                                        )
                                    }

                                </button>

                            </div>
                        );
                    })}


                    {/* ================================= */}
                    {/* PAGINATION                        */}
                    {/* ================================= */}

                    {(page > 1 || data?.next) && (

                        <div
                            className="
                                flex
                                items-center
                                justify-between
                            "
                        >

                            <button
                                type="button"
                                disabled={page === 1}
                                onClick={() =>
                                    setPage(page - 1)
                                }
                            >
                                Oldingi
                            </button>


                            <span>
                                {page}
                            </span>


                            <button
                                type="button"
                                disabled={!data?.next}
                                onClick={() =>
                                    setPage(page + 1)
                                }
                            >
                                Keyingi
                            </button>

                        </div>

                    )}

                </>

            )}

        </section>
    );
}
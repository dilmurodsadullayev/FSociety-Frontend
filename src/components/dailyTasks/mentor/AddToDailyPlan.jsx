import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    CalendarDays,
} from "lucide-react";

import api
    from "../../../services/dailyTasks/mentorDailyTasksApi";

import {
    addDailyItem,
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
    disabled:opacity-50
`;


// =========================================================
// ASSIGNMENT VALIDATION
// =========================================================

function reason(plan, task) {

    // Only draft plans can be edited.

    if (plan.status !== "draft") {
        return "Reja endi qoralama emas.";
    }


    // Prevent duplicate assignments.

    if (
        plan.items.some(
            item =>
                String(item.assignment_id) ===
                String(task.id)
        )
    ) {
        return "Topshiriq allaqachon qo‘shilgan.";
    }


    // Deadline compatibility.

    const start = Date.parse(
        plan.date + "T00:00:00+05:00"
    );

    if (
        task.deadline &&
        Date.parse(task.deadline) <=
            Math.max(start, Date.now())
    ) {
        return "Muddat mos emas.";
    }


    // Audience compatibility.

    if (
        plan.audience === "all" &&
        task.audience !== "all"
    ) {
        return "Topshiriq hammaga ochiq emas.";
    }

    return "";
}


// =========================================================
// DAILY PLAN PICKER MODAL
// =========================================================

function Picker({
    task,
    close,
}) {

    const ref = useRef(null);

    const dispatch = useDispatch();

    const busy =
        useSelector(
            selectMentorMutation
        ).status === "loading";


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [page, setPage] = useState(1);

    const [id, setId] = useState(null);

    const [retry, setRetry] = useState(0);

    const [data, setData] = useState(null);

    const [notice, setNotice] = useState("");

    const [saved, setSaved] = useState(false);


    // =====================================================
    // OPEN NATIVE DIALOG
    // =====================================================

    useEffect(() => {

        const dialog = ref.current;

        dialog.showModal();

        return () => {
            dialog.close();
        };

    }, []);


    // =====================================================
    // FETCH DAILY PLANS OR PLAN DETAIL
    // =====================================================

    useEffect(() => {

        const controller = new AbortController();

        const { signal } = controller;

        const job = id

            ? api.getPlan(
                id,
                { signal }
            )

            : api.getPlans(
                {
                    page,
                    page_size: 12,
                },
                {
                    signal,
                }
            );

        job.then(value => {

            if (!signal.aborted) {
                setData(value);
            }

        }).catch(() => {

            if (!signal.aborted) {

                setData({
                    failed: true,
                });
            }
        });

        return () => {
            controller.abort();
        };

    }, [
        page,
        id,
        retry,
    ]);


    // =====================================================
    // LOAD PLAN
    // =====================================================

    function load(
        nextId,
        nextPage = page
    ) {

        setData(null);

        setNotice("");

        setSaved(false);

        setId(nextId);

        setPage(nextPage);

        setRetry(
            previous => previous + 1
        );
    }


    // =====================================================
    // ADD ASSIGNMENT TO DAILY PLAN
    // =====================================================

    async function add() {

        if (
            busy ||
            saved ||
            notice ||
            reason(data, task)
        ) {
            return;
        }

        const action = await dispatch(

            addDailyItem({

                planId: id,

                assignmentId: task.id,

                isBonus: false,
            })
        );

        if (
            addDailyItem.fulfilled.match(action)
        ) {

            setSaved(true);

        } else {

            setNotice(
                action.payload?.message ||
                "Natijani tasdiqlay olmadik."
            );
        }
    }


    // =====================================================
    // FILTER DRAFT PLANS
    // =====================================================

    const drafts = data?.results?.filter(
        plan => plan.status === "draft"
    );

    const blocked =
        id && data?.items

            ? reason(data, task)

            : "";


    // =====================================================
    // RENDER MODAL
    // =====================================================

    return (

        <dialog
            ref={ref}

            aria-label="Kunlik rejaga qo‘shish"

            onKeyDown={event =>
                event.stopPropagation()
            }

            onCancel={event => {

                event.preventDefault();

                if (!busy) {
                    close();
                }
            }}

            className="
                m-auto
                max-h-[85vh]
                w-[92vw]
                max-w-lg

                space-y-4

                overflow-y-auto
                rounded-2xl

                bg-white
                p-5

                text-sm
                text-slate-900

                shadow-xl

                backdrop:bg-slate-950/70

                dark:bg-slate-900
                dark:text-white
            "
        >

            {/* ========================================= */}
            {/* MODAL HEADER                              */}
            {/* ========================================= */}

            <div
                className="
                    flex
                    items-center
                    justify-between
                    gap-3
                "
            >

                <h2
                    className="
                        text-lg
                        font-bold
                    "
                >
                    Qoralama tanlash
                </h2>

                <button
                    type="button"
                    disabled={busy}
                    onClick={close}
                >
                    Yopish
                </button>

            </div>


            {/* CURRENT ASSIGNMENT */}

            <p
                className="
                    break-words
                    font-semibold
                "
            >
                {task.title}
            </p>


            {/* ========================================= */}
            {/* LOADING                                   */}
            {/* ========================================= */}

            {!data && (

                <p role="status">
                    Yuklanmoqda…
                </p>

            )}


            {/* ========================================= */}
            {/* ERROR STATE                               */}
            {/* ========================================= */}

            {data?.failed && (

                <p role="alert">

                    Ma’lumot yuklanmadi.{" "}

                    <button
                        type="button"
                        className="underline"
                        onClick={() =>
                            load(id)
                        }
                    >
                        Qayta urinish
                    </button>

                </p>

            )}


            {/* ========================================= */}
            {/* DRAFT PLANS                               */}
            {/* ========================================= */}

            {drafts && (

                <>

                    {/* EMPTY STATE */}

                    {!drafts.length && (

                        <p>
                            Bu sahifada qoralama yo‘q.
                        </p>

                    )}


                    {/* PLAN LIST */}

                    {drafts.map(plan => (

                        <button
                            type="button"
                            key={plan.plan_id}

                            className={
                                btn +
                                " block w-full break-words text-left"
                            }

                            onClick={() =>
                                load(plan.plan_id)
                            }
                        >

                            {plan.title}

                            {" · "}

                            {plan.date}

                        </button>

                    ))}


                    {/* PAGINATION */}

                    {(page > 1 || data.next) && (

                        <div
                            className="
                                flex
                                justify-between
                            "
                        >

                            <button
                                type="button"
                                disabled={page === 1}
                                onClick={() =>
                                    load(
                                        null,
                                        page - 1
                                    )
                                }
                            >
                                Oldingi
                            </button>

                            <span>
                                {page}
                            </span>

                            <button
                                type="button"
                                disabled={!data.next}
                                onClick={() =>
                                    load(
                                        null,
                                        page + 1
                                    )
                                }
                            >
                                Keyingi
                            </button>

                        </div>

                    )}


                    {/* OPEN MENTOR DAILY TASKS */}

                    <a
                        className="
                            block
                            underline
                        "
                        target="_blank"
                        rel="noreferrer"
                        href="/assignments/mentor/daily-tasks"
                    >
                        Kunlik rejalarni yangi oynada ochish
                    </a>

                </>

            )}


            {/* ========================================= */}
            {/* BACK TO PLAN LIST                         */}
            {/* ========================================= */}

            {id && (

                <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                        load(null)
                    }
                >
                    ← Ro‘yxatga qaytish
                </button>

            )}


            {/* ========================================= */}
            {/* SELECTED PLAN DETAIL                      */}
            {/* ========================================= */}

            {id && data?.items && (

                <div
                    className="
                        space-y-3
                        rounded-xl
                        bg-slate-500/10
                        p-4
                    "
                >

                    <strong className="break-words">

                        {data.title}

                        {" · "}

                        {data.date}

                    </strong>


                    {/* AUDIENCE */}

                    <p>

                        {data.audience === "all"

                            ? "Barcha o‘quvchilar"

                            : "Tanlangan o‘quvchilar"}

                    </p>


                    {/* SUCCESS / ERROR / ACTION */}

                    {saved ? (

                        <p role="status">
                            Asosiy topshiriq sifatida qo‘shildi.
                        </p>

                    ) : notice ? (

                        <p role="alert">

                            {notice}{" "}

                            <button
                                type="button"
                                className="underline"
                                onClick={() =>
                                    load(id)
                                }
                            >
                                Rejani tekshirish
                            </button>

                        </p>

                    ) : blocked ? (

                        <p role="status">
                            {blocked}
                        </p>

                    ) : (

                        <button
                            type="button"

                            className={
                                btn +
                                " bg-cyan-700 text-white"
                            }

                            disabled={busy}

                            onClick={add}
                        >

                            {busy

                                ? "Saqlanmoqda…"

                                : "Asosiy topshiriq sifatida qo‘shish"}

                        </button>

                    )}

                </div>

            )}

        </dialog>
    );
}


// =========================================================
// ADD TO DAILY PLAN BUTTON
// =========================================================

export default function AddToDailyPlan({
    assignment,
}) {

    const [open, setOpen] = useState(false);


    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const {
        user,
        isLoggedIn,
        isLoading,
    } = useSelector(
        state => state.auth
    );

    const owner = useSelector(
        state => state.mentorDailyTasks.ownerId
    );


    // =====================================================
    // ASSIGNMENT OWNER
    // =====================================================

    const author =
        assignment.created_by?.id ??
        assignment.created_by?.pk ??
        assignment.created_by_id ??
        assignment.created_by;


    // =====================================================
    // PERMISSION CHECK
    // =====================================================

    if (
        !owner ||

        !isLoggedIn ||

        isLoading ||

        !user?.is_superuser ||

        user.is_active === false ||

        owner !== String(
            user.id ?? user.pk
        ) ||

        owner !== String(author) ||

        assignment.status !== "published" ||

        assignment.is_expired ||

        !assignment.id
    ) {
        return null;
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <>

            <button
                type="button"

                aria-haspopup="dialog"

                className={
                    btn +
                    " inline-flex items-center gap-2"
                }

                onClick={() =>
                    setOpen(true)
                }
            >

                <CalendarDays
                    size={16}
                    aria-hidden="true"
                />

                Kunlik rejaga qo‘shish

            </button>


            {/* DAILY PLAN MODAL */}

            {open && (

                <Picker
                    task={assignment}
                    close={() =>
                        setOpen(false)
                    }
                />

            )}

        </>

    );
}
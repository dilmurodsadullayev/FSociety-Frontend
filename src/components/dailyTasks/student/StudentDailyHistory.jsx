import React, {
    useEffect,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    clearDailyPlan,
    fetchDailyHistory,
    fetchDailyPlan,
    selectDailyHistory,
    selectDailyPlan,
} from "../../../features/dailyTasks/studentDailyTasksSlice";

import StudentDailyPlan from "./StudentDailyPlan";


// =========================================================
// SHARED STYLES
// =========================================================

const button = `
    rounded-xl
    border
    border-slate-400/50
    px-4 py-2
    text-sm
    hover:border-teal-500
    disabled:opacity-40
`;

const panel = `
    rounded-2xl
    border
    border-slate-200
    bg-white
    p-4
    dark:border-white/10
    dark:bg-slate-900
`;


// =========================================================
// SELECTED PLAN DETAIL
// =========================================================

function PlanDetail({ id }) {
    const dispatch = useDispatch();

    const {
        status,
        data,
        planId,
    } = useSelector(selectDailyPlan);

    const [retry, setRetry] = useState(0);


    // =====================================================
    // FETCH SELECTED PLAN
    // =====================================================

    useEffect(() => {
        const job = dispatch(
            fetchDailyPlan(id)
        );

        return () => {
            job.abort();

            dispatch(clearDailyPlan());
        };

    }, [
        dispatch,
        id,
        retry,
    ]);


    // =====================================================
    // LOADING STATE
    // =====================================================

    if (
        planId !== String(id) ||
        status === "loading" ||
        status === "idle"
    ) {
        return (
            <p role="status">
                Reja yuklanmoqda…
            </p>
        );
    }


    // =====================================================
    // ERROR STATE
    // =====================================================

    if (
        status === "failed" ||
        data?.plan_id !== id ||
        !Array.isArray(data?.items)
    ) {
        return (
            <div role="alert">

                Rejani ochib bo‘lmadi.{" "}

                <button
                    className={button}
                    onClick={() => setRetry(n => n + 1)}
                >
                    Qayta urinish
                </button>

            </div>
        );
    }


    // =====================================================
    // PLAN CONTENT
    // =====================================================

    return (
        <StudentDailyPlan plan={data} />
    );
}


// =========================================================
// STUDENT DAILY HISTORY
// =========================================================

export default function StudentDailyHistory() {

    const dispatch = useDispatch();


    // =====================================================
    // REDUX STATE
    // =====================================================

    const {
        status,
        data,
        page: loadedPage,
    } = useSelector(selectDailyHistory);


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [page, setPage] = useState(1);

    const [open, setOpen] = useState(null);

    const [retry, setRetry] = useState(0);


    // =====================================================
    // FETCH HISTORY
    // =====================================================

    useEffect(() => {
        const job = dispatch(
            fetchDailyHistory({
                page,
                page_size: 6,
            })
        );

        return () => job.abort();

    }, [
        dispatch,
        page,
        retry,
    ]);


    // =====================================================
    // CHANGE PAGE
    // =====================================================

    function go(number) {
        setOpen(null);

        setPage(number);
    }


    // =====================================================
    // LOADING STATE
    // =====================================================

    if (
        page !== loadedPage ||
        status === "idle" ||
        status === "loading"
    ) {
        return (
            <p
                role="status"
                className={panel}
            >
                Rejalar tarixi yuklanmoqda…
            </p>
        );
    }


    // =====================================================
    // ERROR STATE
    // =====================================================

    if (
        status === "failed" ||
        !Array.isArray(data?.results)
    ) {
        return (
            <div
                role="alert"
                className={panel + " space-y-3"}
            >

                <p>
                    Rejalar tarixini yuklab bo‘lmadi.
                </p>

                <button
                    className={button}
                    onClick={() => setRetry(n => n + 1)}
                >
                    Qayta urinish
                </button>

                {page > 1 && (
                    <button
                        className={button}
                        onClick={() => go(1)}
                    >
                        Birinchi sahifa
                    </button>
                )}

            </div>
        );
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            className="space-y-3"
            aria-label="Rejalar tarixi"
        >

            {/* HISTORY HEADER */}

            <h2 className="font-bold">
                Jami rejalar · {data.count}
            </h2>


            {/* EMPTY STATE */}

            {!data.results.length && (
                <p className={panel}>
                    Hozircha rejalar yo‘q.
                </p>
            )}


            {/* HISTORY LIST */}

            {data.results.map(({
                plan_id: id,
                title,
                date,
                mentor,
            }) => (
                <div
                    key={id}
                    className="space-y-2"
                >

                    {/* HISTORY CARD */}

                    <button
                        type="button"
                        aria-expanded={open === id}
                        onClick={() =>
                            setOpen(
                                open === id
                                    ? null
                                    : id
                            )
                        }
                        className={
                            panel +
                            ` flex w-full
                              flex-wrap
                              items-center
                              justify-between
                              gap-3
                              text-left
                              hover:border-teal-500`
                        }
                    >

                        {/* PLAN INFORMATION */}

                        <span
                            className="
                                min-w-0
                                flex-1
                                basis-48
                                break-words
                            "
                        >
                            <strong className="block">
                                {title}
                            </strong>

                            <time dateTime={date}>
                                {date}
                            </time>

                            {" "}· @{mentor}

                        </span>


                        {/* ACTION */}

                        <span
                            className="
                                font-semibold
                                text-teal-700
                                dark:text-teal-300
                            "
                        >
                            {open === id
                                ? "Yopish"
                                : "Natijalarni ko‘rish"}
                        </span>

                    </button>


                    {/* SELECTED PLAN DETAIL */}

                    {open === id && (
                        <PlanDetail id={id} />
                    )}

                </div>
            ))}


            {/* PAGINATION */}

            {(page > 1 || data.next) && (
                <nav
                    aria-label="Tarix sahifalari"
                    className="
                        flex flex-wrap
                        items-center
                        justify-between
                        gap-2
                    "
                >

                    {/* PREVIOUS PAGE */}

                    <button
                        className={button}
                        disabled={page === 1}
                        onClick={() => go(page - 1)}
                    >
                        Oldingi
                    </button>


                    {/* CURRENT PAGE */}

                    <span>
                        {page}-sahifa
                    </span>


                    {/* NEXT PAGE */}

                    <button
                        className={button}
                        disabled={!data.next}
                        onClick={() => go(page + 1)}
                    >
                        Keyingi
                    </button>

                </nav>
            )}

        </section>
    );
}
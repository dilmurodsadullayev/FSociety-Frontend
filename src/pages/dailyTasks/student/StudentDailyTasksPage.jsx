import React, {
    useEffect,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    CalendarDays,
    History,
    RefreshCw,
    Snowflake,
    Terminal,
} from "lucide-react";

import {
    useNewYear,
} from "../../../features/newYear/context/NewYearContext";

import {
    fetchDailyToday,
    selectDailyToday,
} from "../../../features/dailyTasks/studentDailyTasksSlice";

import StudentDailyHistory from "../../../components/dailyTasks/student/StudentDailyHistory";

import StudentDailyPlan from "../../../components/dailyTasks/student/StudentDailyPlan";

import {
    StudentDailySkeleton,
    StudentDailyEmpty,
    StudentDailyError,
} from "../../../components/dailyTasks/student/StudentDailyStates";


// =========================================================
// STUDENT DAILY TASKS PAGE
// =========================================================

export default function StudentDailyTasksPage() {

    const dispatch = useDispatch();


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [history, setHistory] = useState(false);


    // =====================================================
    // WINTER MODE
    // =====================================================

    const { settings } = useNewYear();

    const winter =
        settings?.winterBackgroundEnabled ?? true;

    const Mark = winter
        ? Snowflake
        : Terminal;


    // =====================================================
    // CURRENT OWNER
    // =====================================================

    const owner = useSelector(
        state => state.studentDailyTasks.ownerId
    );


    // =====================================================
    // AUTHENTICATION CHECK
    // =====================================================

    const ready = useSelector(
        ({ auth }) =>
            auth.isLoggedIn === true &&
            auth.isLoading === false &&
            !!owner &&
            String(
                auth.user?.id ?? auth.user?.pk
            ) === owner
    );


    // =====================================================
    // REDUX STATE
    // =====================================================

    const {
        data,
        status,
        error,
    } = useSelector(selectDailyToday);


    // =====================================================
    // LOADING STATE
    // =====================================================

    const loading =
        !ready ||
        status === "idle" ||
        status === "loading";


    // =====================================================
    // ERROR STATE
    // =====================================================

    const failed =
        ready &&
        (
            status === "failed" ||
            (
                status === "succeeded" &&
                !Array.isArray(data)
            )
        );


    // =====================================================
    // VALID PLANS
    // =====================================================

    const plans =
        ready && Array.isArray(data)
            ? data
            : [];


    // =====================================================
    // REFRESH TODAY
    // =====================================================

    const refresh = () =>
        dispatch(fetchDailyToday());


    // =====================================================
    // FETCH TODAY'S TASKS
    // =====================================================

    useEffect(() => {
        if (!ready || history) return;

        const request = dispatch(
            fetchDailyToday()
        );

        return () => request.abort();

    }, [
        dispatch,
        owner,
        ready,
        history,
    ]);


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <main
            className="
                mx-auto
                w-full
                min-w-0
                max-w-4xl
                space-y-5
                px-3 py-5
                text-slate-900
                dark:text-slate-100
                sm:px-6
            "
        >

            {/* PAGE HEADER */}

            <header
                className="
                    overflow-hidden
                    rounded-3xl
                    border
                    border-slate-200
                    bg-white/95
                    shadow-sm
                    backdrop-blur
                    dark:border-white/10
                    dark:bg-[#0d141e]/95
                "
            >

                {/* TOP GRADIENT */}

                <div
                    className={
                        "h-1 bg-gradient-to-r " +
                        (
                            winter
                                ? "from-cyan-400 via-sky-500 to-indigo-500"
                                : "from-teal-500 via-emerald-400 to-cyan-500"
                        )
                    }
                />


                {/* HEADER CONTENT */}

                <div className="space-y-4 p-4 sm:p-6">

                    {/* FSOCIETY BRAND */}

                    <div
                        className="
                            flex items-center gap-2
                            font-mono
                            text-xs
                            font-bold
                            tracking-widest
                            text-cyan-800
                            dark:text-cyan-300
                        "
                    >
                        <Mark
                            size={17}
                            aria-hidden="true"
                        />

                        FSOCIETY / REJALAR
                    </div>


                    {/* PAGE TITLE */}

                    <h1
                        className="
                            text-2xl
                            font-bold
                            tracking-tight
                            sm:text-3xl
                        "
                    >
                        {history
                            ? "Rejalar tarixi"
                            : "Bugungi topshiriqlar"}
                    </h1>


                    {/* PAGE DESCRIPTION */}

                    <p
                        className="
                            text-sm
                            text-slate-600
                            dark:text-slate-300
                        "
                    >
                        {history
                            ? "Natijalarni ko‘rish uchun bugungi yoki avvalgi rejani oching."
                            : "Foiz mentor qabul qilgan asosiy yechimlar bo‘yicha hisoblanadi. Bonuslar alohida sanaladi."}
                    </p>


                    {/* NAVIGATION */}

                    <div
                        className="
                            flex flex-wrap
                            items-center
                            gap-2
                        "
                    >

                        {/* TODAY AND HISTORY */}

                        <div
                            role="group"
                            aria-label="Rejalar"
                            className="
                                grid
                                flex-1
                                grid-cols-2
                                rounded-2xl
                                bg-slate-100
                                p-1
                                dark:bg-slate-800
                                sm:max-w-xs
                            "
                        >
                            {[
                                [false, "Bugun", CalendarDays],
                                [true, "Tarix", History],
                            ].map(([
                                past,
                                label,
                                Icon,
                            ]) => (

                                <button
                                    key={label}
                                    type="button"
                                    aria-pressed={history === past}

                                    onClick={() => setHistory(past)}

                                    className={
                                        `flex
                                        min-h-11
                                        items-center
                                        justify-center
                                        gap-1
                                        rounded-xl
                                        px-2
                                        text-sm
                                        font-semibold
                                        focus-visible:ring-2
                                        focus-visible:ring-cyan-500 ` +
                                        (
                                            history === past
                                                ? "bg-white text-teal-800 shadow-sm dark:bg-slate-950 dark:text-cyan-300"
                                                : ""
                                        )
                                    }
                                >
                                    <Icon
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    {label}
                                </button>

                            ))}
                        </div>


                        {/* REFRESH BUTTON */}

                        {!history && !failed && (
                            <button
                                type="button"
                                disabled={loading}
                                onClick={refresh}

                                aria-label={
                                    loading
                                        ? "Yuklanmoqda"
                                        : "Yangilash"
                                }

                                className="
                                    ml-auto
                                    inline-flex
                                    min-h-11
                                    min-w-11
                                    items-center
                                    justify-center
                                    gap-2
                                    rounded-xl
                                    border
                                    border-slate-400/50
                                    px-3
                                    text-sm
                                    disabled:opacity-60
                                "
                            >

                                <RefreshCw
                                    size={16}
                                    aria-hidden="true"

                                    className={
                                        loading
                                            ? "motion-safe:animate-spin"
                                            : ""
                                    }
                                />

                                <span className="hidden sm:inline">
                                    {loading
                                        ? "Yuklanmoqda…"
                                        : "Yangilash"}
                                </span>

                            </button>
                        )}

                    </div>

                </div>

            </header>


            {/* PAGE CONTENT */}

            {!ready ? (

                // AUTHENTICATION LOADING

                <StudentDailySkeleton />

            ) : history ? (

                // HISTORY PAGE

                <StudentDailyHistory key={owner} />

            ) : failed ? (

                // ERROR STATE

                <StudentDailyError
                    error={error}
                    onRetry={refresh}
                />

            ) : plans.length > 0 ? (

                // TODAY'S PLANS

                plans.map(plan => (
                    <StudentDailyPlan
                        key={plan.plan_id}
                        plan={plan}
                    />
                ))

            ) : loading ? (

                // LOADING SKELETON

                <StudentDailySkeleton />

            ) : (

                // EMPTY STATE

                <StudentDailyEmpty />

            )}

        </main>
    );
}
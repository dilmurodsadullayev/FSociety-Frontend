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

import StudentDailyHistory
    from "../../../components/dailyTasks/student/StudentDailyHistory";

import StudentDailyPlan
    from "../../../components/dailyTasks/student/StudentDailyPlan";

import {
    StudentDailySkeleton,
    StudentDailyEmpty,
    StudentDailyError,
} from "../../../components/dailyTasks/student/StudentDailyStates";


// =========================================================
// TAB SWITCH SKELETON DURATION
// =========================================================

const SWITCH_MS = 220;


// =========================================================
// STUDENT DAILY TASKS PAGE
// =========================================================

export default function StudentDailyTasksPage() {
    const dispatch = useDispatch();

    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [selection, select] = useState(null);

    const [history, setHistory] = useState(false);

    const [switching, setSwitching] = useState(false);

    const [todayOwner, setTodayOwner] = useState(null);

    // =====================================================
    // CHANGE TAB
    // =====================================================

    function changeTab(past) {
        if (past === history) {
            return;
        }

        setSwitching(true);

        setTodayOwner(null);

        setHistory(past);
    }

    // =====================================================
    // TAB TRANSITION LOADING
    // =====================================================

    useEffect(() => {
        if (!switching) return;

        const timer = setTimeout(
            () => setSwitching(false),

            SWITCH_MS
        );

        return () => clearTimeout(timer);

    }, [switching, history]);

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
    // CURRENT STUDENT
    // =====================================================

    const owner = useSelector(
        (state) => state.studentDailyTasks.ownerId
    );

    // =====================================================
    // AUTHENTICATION READY
    // =====================================================

    const ready = useSelector(
        ({ auth }) =>
            auth.isLoggedIn === true &&

            auth.isLoading === false &&

            !!owner &&

            String(
                auth.user?.id ??
                auth.user?.pk
            ) === owner
    );

    // =====================================================
    // REDUX DAILY TASKS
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

    const enteringToday =
        !history &&
        (
            switching ||
            todayOwner !== owner
        );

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
    // AVAILABLE PLANS
    // =====================================================

    const plans =
        ready && Array.isArray(data)
            ? data
            : [];

    // =====================================================
    // REFRESH DAILY TASKS
    // =====================================================

    const refresh = () => {
        dispatch(fetchDailyToday());
    };

    // =====================================================
    // FETCH TODAY PLANS
    // =====================================================

    useEffect(() => {
        if (!ready || history) {
            return;
        }

        const request = dispatch(
            fetchDailyToday()
        );

        let active = true;

        request.then(() => {
            if (active) {
                setTodayOwner(owner);
            }
        });

        return () => {
            active = false;

            request.abort();
        };

    }, [
        dispatch,
        owner,
        ready,
        history,
    ]);

    // =====================================================
    // SELECTED PLAN
    // =====================================================

    const plan =
        plans.find(
            (item) =>
                selection?.owner === owner &&
                item.plan_id === selection.id
        ) ||

        plans[0];

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <main
            className="
                mx-auto

                w-full
                max-w-6xl

                space-y-4

                px-3
                py-5

                text-slate-900
                dark:text-slate-100

                sm:px-6
            "
        >
            {/* ========================================= */}
            {/* PAGE HEADER                               */}
            {/* ========================================= */}

            <header
                className="
                    rounded-2xl

                    border
                    border-indigo-200

                    bg-gradient-to-r
                    from-white
                    via-sky-50
                    to-indigo-50

                    p-4

                    shadow-sm

                    dark:border-white/10

                    dark:from-[#101b2d]
                    dark:via-[#101d30]
                    dark:to-[#191831]

                    sm:px-6
                    sm:py-5
                "
            >
                <div
                    className="
                        flex
                        flex-col
                        gap-3

                        md:flex-row
                        md:items-center
                        md:justify-between
                    "
                >
                    {/* ================================= */}
                    {/* HEADER INFORMATION                */}
                    {/* ================================= */}

                    <div
                        className="
                            flex
                            items-center
                            gap-3
                        "
                    >
                        {/* WINTER / NORMAL ICON */}

                        <Mark
                            size={52}
                            aria-hidden="true"
                            className="
                                shrink-0

                                rounded-xl

                                border
                                border-indigo-300/40

                                bg-indigo-500/10

                                p-2.5

                                text-indigo-700
                                dark:text-indigo-300
                            "
                        />

                        {/* TITLE */}

                        <div>
                            <p
                                className="
                                    font-mono

                                    text-xs
                                    font-bold

                                    tracking-widest

                                    text-cyan-800
                                    dark:text-cyan-300
                                "
                            >
                                FSOCIETY://REJALAR
                            </p>

                            <h1
                                className="
                                    text-xl
                                    font-bold
                                    tracking-tight

                                    sm:text-[26px]
                                    sm:leading-8
                                "
                            >
                                {history
                                    ? "Rejalar"
                                    : "Bugungi"
                                }{" "}

                                <span
                                    className="
                                        bg-gradient-to-r

                                        from-indigo-700
                                        to-cyan-700

                                        bg-clip-text

                                        text-transparent

                                        dark:from-violet-300
                                        dark:to-cyan-300
                                    "
                                >
                                    {history
                                        ? "tarixi"
                                        : "topshiriqlar"
                                    }
                                </span>
                            </h1>
                        </div>
                    </div>

                    {/* ================================= */}
                    {/* HEADER ACTIONS                    */}
                    {/* ================================= */}

                    <div
                        className="
                            flex
                            items-center
                            gap-2
                        "
                    >
                        {/* TODAY / HISTORY TABS */}

                        <div
                            role="group"
                            aria-label="Rejalar"
                            className="
                                grid
                                flex-1
                                grid-cols-2

                                rounded-xl

                                border
                                border-slate-200

                                bg-white/80

                                p-1

                                dark:border-white/10
                                dark:bg-slate-950/60
                            "
                        >
                            {[
                                [
                                    false,
                                    "Bugun",
                                    CalendarDays,
                                ],

                                [
                                    true,
                                    "Tarix",
                                    History,
                                ],
                            ].map(
                                ([past, label, Icon]) => (
                                    <button
                                        key={label}
                                        type="button"
                                        aria-pressed={
                                            history === past
                                        }
                                        onClick={() =>
                                            changeTab(past)
                                        }
                                        className={`
                                            flex

                                            min-h-11

                                            items-center
                                            justify-center
                                            gap-1.5

                                            rounded-lg

                                            px-2

                                            text-sm
                                            font-semibold

                                            focus-visible:ring-2
                                            focus-visible:ring-cyan-500

                                            sm:px-4

                                            ${
                                                history === past
                                                    ? `
                                                        bg-gradient-to-r
                                                        from-indigo-700
                                                        to-violet-700

                                                        text-white
                                                        shadow-sm
                                                    `
                                                    : `
                                                        text-slate-700

                                                        hover:bg-indigo-50

                                                        dark:text-slate-300
                                                        dark:hover:bg-white/10
                                                    `
                                            }
                                        `}
                                    >
                                        <Icon
                                            size={16}
                                            aria-hidden="true"
                                        />

                                        {label}
                                    </button>
                                )
                            )}
                        </div>

                        {/* ============================= */}
                        {/* REFRESH BUTTON                */}
                        {/* ============================= */}

                        {!history &&
                            (enteringToday || !failed) && (
                                <button
                                    type="button"
                                    disabled={
                                        loading ||
                                        enteringToday
                                    }
                                    onClick={refresh}
                                    title="Yangilash"
                                    aria-label={
                                        loading || enteringToday
                                            ? "Yuklanmoqda"
                                            : "Yangilash"
                                    }
                                    className="
                                        grid

                                        h-11
                                        w-11

                                        shrink-0

                                        place-items-center

                                        rounded-xl

                                        border
                                        border-indigo-300/40

                                        bg-indigo-500/10

                                        text-indigo-700

                                        hover:bg-indigo-500/20

                                        focus-visible:ring-2

                                        disabled:opacity-50

                                        dark:text-indigo-200
                                    "
                                >
                                    <RefreshCw
                                        size={17}
                                        aria-hidden="true"
                                        className={
                                            loading || enteringToday
                                                ? "motion-safe:animate-spin"
                                                : ""
                                        }
                                    />
                                </button>
                            )}
                    </div>
                </div>

                {/* ===================================== */}
                {/* MULTIPLE DAILY PLANS                  */}
                {/* ===================================== */}

                {!history &&
                    !enteringToday &&
                    !failed &&
                    plans.length > 1 && (
                        <label
                            className="
                                mt-3

                                flex
                                flex-col
                                gap-2

                                border-t
                                border-slate-400/20

                                pt-3

                                text-sm

                                sm:flex-row
                                sm:items-center
                            "
                        >
                            <span className="font-semibold">
                                Rejalar · {plans.length}
                            </span>

                            <select
                                value={plan.plan_id}
                                onChange={(event) =>
                                    select({
                                        owner,

                                        id: plans[
                                            event.target.selectedIndex
                                        ].plan_id,
                                    })
                                }
                                className="
                                    min-h-11
                                    min-w-0

                                    rounded-xl

                                    border
                                    border-slate-400/30

                                    bg-white

                                    px-3

                                    dark:bg-slate-900

                                    sm:flex-1
                                "
                            >
                                {plans.map((item) => (
                                    <option
                                        key={item.plan_id}
                                        value={item.plan_id}
                                    >
                                        {item.title}

                                        {item.mentor
                                            ? ` · @${item.mentor}`
                                            : ""
                                        }
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}
            </header>

            {/* ========================================= */}
            {/* PAGE CONTENT                              */}
            {/* ========================================= */}

            {!ready ? (
                <StudentDailySkeleton
                    history={history}
                />

            ) : history ? (
                <StudentDailyHistory
                    key={owner}
                    switching={switching}
                />

            ) : enteringToday ? (
                <StudentDailySkeleton />

            ) : failed ? (
                <StudentDailyError
                    error={error}
                    onRetry={refresh}
                />

            ) : plan ? (
                <StudentDailyPlan
                    key={plan.plan_id}
                    plan={plan}
                />

            ) : loading ? (
                <StudentDailySkeleton />

            ) : (
                <StudentDailyEmpty />
            )}
        </main>
    );
}
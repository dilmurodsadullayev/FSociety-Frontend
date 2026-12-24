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
    Plus,
    Search,
    X,
    Check,
    Loader2,
} from "lucide-react";

import { siteToast } from "../../ui/AuthToast";

import api from "../../../services/assignments/assignmentsApi";

import {
    addDailyItem,
    clearMentorMutation,
    fetchMentorPlan,
    fetchMentorPlans,
    selectMentorMutation,
    selectMentorPlans,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const btn = `
    inline-flex

    min-h-11
    min-w-0

    items-center
    justify-center
    gap-2

    rounded-xl

    border
    border-slate-400/30

    px-3

    text-sm
    font-semibold

    focus-visible:ring-2
    focus-visible:ring-indigo-500

    hover:border-indigo-500

    disabled:opacity-50
`;

const primary = `
    ${btn}

    bg-gradient-to-r
    from-indigo-600
    to-violet-700

    text-white
`;


// =========================================================
// NORMALIZE ASSIGNMENT ID
// =========================================================

const id = (task) => String(task.id);


// =========================================================
// ASSIGNMENT ELIGIBILITY
// =========================================================

function reason(task, plan, saved) {
    // =====================================================
    // ALREADY ADDED
    // =====================================================

    if (
        saved.has(id(task)) ||
        plan.items.some(
            (item) =>
                String(item.assignment_id) === id(task)
        )
    ) {
        return "Qo‘shilgan";
    }

    // =====================================================
    // PLAN START DATE
    // =====================================================

    const start = Date.parse(
        plan.date + "T00:00:00+05:00"
    );

    // =====================================================
    // DEADLINE VALIDATION
    // =====================================================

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

    // =====================================================
    // AUDIENCE VALIDATION
    // =====================================================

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

export default function DailyAssignmentPicker({ plan }) {
    const [open, setOpen] = useState(false);

    const owner = useSelector(
        (state) => state.mentorDailyTasks.ownerId
    );

    const mutation = useSelector(
        selectMentorMutation
    );

    const trigger = useRef(null);

    // =====================================================
    // PERMISSIONS
    // =====================================================

    if (
        !owner ||
        plan.status !== "draft"
    ) {
        return null;
    }

    return (
        <>
            {/* ========================================= */}
            {/* OPEN PICKER BUTTON                        */}
            {/* ========================================= */}

            <button
                ref={trigger}
                type="button"
                aria-haspopup="dialog"
                disabled={
                    mutation.status === "loading"
                }
                className={`
                    ${btn}

                    w-full

                    border-dashed

                    bg-cyan-500/5

                    text-cyan-800
                    dark:text-cyan-200
                `}
                onClick={() => setOpen(true)}
            >
                <Plus size={17} />

                Topshiriq qo‘shish
            </button>

            {/* ========================================= */}
            {/* ASSIGNMENT PICKER MODAL                   */}
            {/* ========================================= */}

            {open && (
                <PickerModal
                    key={`${owner}-${plan.plan_id}`}
                    plan={plan}
                    owner={owner}
                    trigger={trigger}
                    close={() => setOpen(false)}
                />
            )}
        </>
    );
}


// =========================================================
// PICKER MODAL
// =========================================================

function PickerModal({
    plan,
    owner,
    trigger,
    close,
}) {
    const dispatch = useDispatch();

    // =====================================================
    // REDUX LIST PARAMETERS
    // =====================================================

    const params = useSelector(
        selectMentorPlans
    ).params;

    // =====================================================
    // SEARCH STATE
    // =====================================================

    const [query, setQuery] = useState("");

    const [page, setPage] = useState(1);

    const [retry, setRetry] = useState(0);

    const [result, setResult] = useState(null);

    // =====================================================
    // SELECTION STATE
    // =====================================================

    const [picked, setPicked] = useState([]);

    const [saved, setSaved] = useState(
        new Set()
    );

    const [review, setReview] = useState(false);

    // =====================================================
    // REQUEST STATE
    // =====================================================

    const [progress, setProgress] = useState("");

    const [error, setError] = useState("");

    const [unknown, setUnknown] = useState(false);

    // =====================================================
    // REFS
    // =====================================================

    const active = useRef(false);

    const lock = useRef(false);

    const dialog = useRef(null);

    const input = useRef(null);

    // =====================================================
    // SEARCH PARAMETERS
    // =====================================================

    const search = query.trim();

    const key = JSON.stringify([
        search,
        page,
        retry,
    ]);

    const data =
        result?.key === key
            ? result
            : null;

    // =====================================================
    // UI STATE
    // =====================================================

    const busy = !!progress;

    const disabled = busy || unknown;

    const tasks = review
        ? picked
        : data?.tasks || [];

    // =====================================================
    // SELECTED ITEMS MAP
    // =====================================================

    const selected = new Map(
        picked.map((task) => [
            id(task),
            task,
        ])
    );

    // =====================================================
    // ELIGIBLE ASSIGNMENTS
    // =====================================================

    const eligible = tasks.filter(
        (task) => !reason(task, plan, saved)
    );

    // =====================================================
    // SELECT ALL STATE
    // =====================================================

    const all =
        eligible.length > 0 &&
        eligible.every(
            (task) => selected.has(id(task))
        );

    // =====================================================
    // BONUS COUNT
    // =====================================================

    const bonuses = picked.filter(
        (task) => task.bonus
    ).length;

    // =====================================================
    // MODAL LIFECYCLE
    // =====================================================

    useEffect(() => {
        active.current = true;

        const button = trigger.current;

        const element = dialog.current;

        const overflow =
            document.body.style.overflow;

        element.showModal();

        document.body.style.overflow = "hidden";

        input.current.focus();

        return () => {
            active.current = false;

            document.body.style.overflow = overflow;

            if (element.open) {
                element.close();
            }

            if (button?.isConnected) {
                button.focus({
                    preventScroll: true,
                });
            }
        };
    }, [trigger]);

    // =====================================================
    // FETCH ASSIGNMENTS
    // =====================================================

    useEffect(() => {
        if (review) return;

        const controller = new AbortController();

        const { signal } = controller;

        // =================================================
        // DEBOUNCED SEARCH
        // =================================================

        const timer = setTimeout(
            async () => {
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

                    if (signal.aborted) return;

                    // =====================================
                    // NORMALIZE RESPONSE
                    // =====================================

                    const rows = Array.isArray(response)
                        ? response
                        : response.results;

                    // =====================================
                    // MENTOR OWNERSHIP FILTER
                    // =====================================

                    const tasks = rows.filter(
                        (task) =>
                            task.status === "published" &&
                            String(
                                task.created_by?.id ??
                                task.created_by?.pk ??
                                task.created_by_id ??
                                task.created_by
                            ) === String(owner)
                    );

                    setResult({
                        key,

                        tasks,

                        next: !!response.next,
                    });

                } catch {
                    if (!signal.aborted) {
                        setResult({
                            key,

                            failed: true,
                        });
                    }
                }
            },

            search ? 350 : 0
        );

        return () => {
            clearTimeout(timer);

            controller.abort();
        };

    }, [
        owner,
        key,
        page,
        search,
        review,
    ]);

    // =====================================================
    // CLOSE AND REFRESH
    // =====================================================

    function finish(
        refresh = saved.size > 0 || unknown
    ) {
        if (lock.current) return;

        close();

        if (refresh) {
            dispatch(
                clearMentorMutation()
            );

            dispatch(
                fetchMentorPlan(plan.plan_id)
            );

            if (params) {
                dispatch(
                    fetchMentorPlans(params)
                );
            }
        }
    }

    // =====================================================
    // SINGLE AND MULTIPLE SELECTION
    // =====================================================

    function toggle(rows, checked) {
        setError("");

        setPicked((previous) => {
            const map = new Map(
                previous.map((task) => [
                    id(task),
                    task,
                ])
            );

            for (const task of rows) {
                // =========================================
                // REMOVE SELECTION
                // =========================================

                if (!checked) {
                    map.delete(id(task));

                } else if (!map.has(id(task))) {
                    // =====================================
                    // ADD NEW SELECTION
                    // =====================================

                    map.set(id(task), {
                        ...task,

                        bonus: false,
                    });
                }
            }

            return [...map.values()];
        });
    }

    // =====================================================
    // SUBMIT SELECTED ASSIGNMENTS
    // =====================================================

    async function submit() {
        if (
            lock.current ||
            !picked.length ||
            unknown
        ) {
            return;
        }

        lock.current = true;

        dialog.current.focus();

        setError("");

        const done = new Set(saved);

        // =================================================
        // SEQUENTIAL REQUESTS
        // =================================================

        for (
            const [index, task] of picked.entries()
        ) {
            setProgress(
                `${index + 1} / ${picked.length}`
            );

            let problem = reason(
                task,
                plan,
                done
            );

            // =============================================
            // ADD ASSIGNMENT
            // =============================================

            if (!problem) {
                const response = await dispatch(
                    addDailyItem({
                        planId: plan.plan_id,

                        assignmentId: task.id,

                        isBonus: task.bonus,

                        deferRefresh: true,
                    })
                );

                if (!active.current) return;

                // =========================================
                // REQUEST FAILED
                // =========================================

                if (
                    !addDailyItem.fulfilled.match(
                        response
                    )
                ) {
                    const uncertain = !!(
                        response.payload?.isNetworkError ||
                        response.payload?.isAborted ||
                        response.meta.aborted
                    );

                    setUnknown(uncertain);

                    problem = uncertain
                        ? "Natija noma’lum. Rejani yangilab tekshiring."

                        : response.payload?.message ||
                          "Qo‘shilmadi. Qayta urinib ko‘ring.";
                }
            }

            // =============================================
            // HANDLE PARTIAL FAILURE
            // =============================================

            if (problem) {
                const message =
                    `«${task.title}» — ${problem}`;

                setError(message);

                siteToast.error(message);

                setReview(true);

                setProgress("");

                lock.current = false;

                return;
            }

            // =============================================
            // MARK SUCCESSFULLY ADDED
            // =============================================

            done.add(id(task));

            setSaved(
                new Set(done)
            );

            // =============================================
            // REMOVE SAVED TASK FROM SELECTION
            // =============================================

            setPicked((previous) =>
                previous.filter(
                    (item) => id(item) !== id(task)
                )
            );
        }

        // =================================================
        // ALL ASSIGNMENTS ADDED
        // =================================================

        lock.current = false;

        siteToast.success(
            `${done.size} ta topshiriq rejaga qo‘shildi.`
        );

        finish(true);
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <dialog
            ref={dialog}
            aria-label="Topshiriqlarni tanlash"
            aria-busy={busy}
            onCancel={(event) => {
                event.preventDefault();

                finish();
            }}
            className="
                fixed
                inset-0

                m-auto

                w-[calc(100%_-_1.5rem)]
                max-w-3xl

                max-h-[92vh]
                supports-[height:100dvh]:max-h-[92dvh]

                overflow-auto

                rounded-2xl

                border
                border-slate-200

                bg-white
                p-0

                text-sm
                text-slate-900

                shadow-2xl

                backdrop:bg-slate-950/70
                backdrop:backdrop-blur-sm

                dark:border-white/10
                dark:bg-[#101b2d]
                dark:text-slate-100

                [overflow-wrap:anywhere]
            "
        >
            {/* ========================================= */}
            {/* MODAL CONTAINER                           */}
            {/* ========================================= */}

            <div
                className="
                    flex
                    max-h-[inherit]
                    flex-col
                "
            >
                {/* ===================================== */}
                {/* SCROLLABLE CONTENT                    */}
                {/* ===================================== */}

                <div
                    className="
                        min-h-16

                        overflow-y-auto
                        overscroll-contain
                    "
                >
                    {/* ================================= */}
                    {/* MODAL HEADER                      */}
                    {/* ================================= */}

                    <header
                        className="
                            flex
                            items-center
                            gap-3

                            border-b
                            border-slate-400/20

                            bg-gradient-to-r
                            from-indigo-500/10
                            to-cyan-500/5

                            p-3
                            sm:p-5
                        "
                    >
                        <div className="min-w-0 flex-1">
                            <p
                                className="
                                    text-xs
                                    font-medium

                                    text-cyan-800
                                    dark:text-cyan-300
                                "
                            >
                                {plan.title}
                            </p>

                            <h2 className="text-lg font-bold">
                                Topshiriqlarni tanlash
                            </h2>
                        </div>

                        {/* CLOSE BUTTON */}

                        <button
                            type="button"
                            aria-label="Yopish"
                            className={`
                                ${btn}
                                shrink-0
                            `}
                            disabled={busy}
                            onClick={() => finish()}
                        >
                            <X size={18} />
                        </button>
                    </header>

                    {/* ================================= */}
                    {/* MODAL BODY                        */}
                    {/* ================================= */}

                    <div
                        className="
                            space-y-3

                            p-3
                            sm:p-5
                        "
                    >
                        {/* ============================= */}
                        {/* SEARCH AND REVIEW             */}
                        {/* ============================= */}

                        <div
                            className="
                                grid
                                gap-2

                                sm:flex
                            "
                        >
                            {!review && (
                                <label
                                    className="
                                        flex
                                        min-w-0
                                        flex-1

                                        items-center
                                        gap-2

                                        rounded-xl

                                        border
                                        border-slate-400/40

                                        px-3

                                        focus-within:ring-2
                                        focus-within:ring-indigo-400
                                    "
                                >
                                    <Search size={17} />

                                    <input
                                        ref={input}
                                        type="search"
                                        aria-label="Topshiriq qidirish"
                                        placeholder="Topshiriq nomi…"
                                        className="
                                            min-h-11
                                            w-full
                                            min-w-0

                                            bg-transparent

                                            text-base
                                            outline-none

                                            sm:text-sm
                                        "
                                        disabled={disabled}
                                        value={query}
                                        onChange={(event) => {
                                            setQuery(
                                                event.target.value
                                            );

                                            setPage(1);
                                        }}
                                    />
                                </label>
                            )}

                            {/* REVIEW BUTTON */}

                            <button
                                type="button"
                                className={`
                                    ${btn}

                                    bg-indigo-500/10

                                    text-indigo-800
                                    dark:text-indigo-200
                                `}
                                disabled={disabled}
                                onClick={() =>
                                    setReview(!review)
                                }
                            >
                                {review
                                    ? "Katalogga qaytish"
                                    : `Tanlanganlar (${picked.length})`
                                }
                            </button>
                        </div>

                        {/* ============================= */}
                        {/* SKELETON LOADING              */}
                        {/* ============================= */}

                        {!review && !data && (
                            <div
                                role="status"
                                className="
                                    grid
                                    gap-2

                                    sm:grid-cols-2
                                "
                            >
                                <span className="sr-only">
                                    Qidirilmoqda…
                                </span>

                                {[1, 2, 3, 4, 5, 6].map(
                                    (number) => (
                                        <div
                                            key={number}
                                            className="
                                                space-y-3

                                                rounded-xl

                                                border
                                                border-slate-400/20

                                                p-4

                                                motion-safe:animate-pulse
                                            "
                                        >
                                            <div
                                                className="
                                                    h-4
                                                    w-3/4

                                                    rounded
                                                    bg-slate-400/20
                                                "
                                            />

                                            <div
                                                className="
                                                    h-3
                                                    w-1/2

                                                    rounded
                                                    bg-slate-400/15
                                                "
                                            />
                                        </div>
                                    )
                                )}
                            </div>
                        )}

                        {/* ============================= */}
                        {/* FETCH ERROR                   */}
                        {/* ============================= */}

                        {!review && data?.failed && (
                            <p role="alert">
                                Ro‘yxat yuklanmadi.{" "}

                                <button
                                    type="button"
                                    className={btn}
                                    disabled={disabled}
                                    onClick={() =>
                                        setRetry(
                                            (value) => value + 1
                                        )
                                    }
                                >
                                    Qayta urinish
                                </button>
                            </p>
                        )}

                        {/* ============================= */}
                        {/* EMPTY STATE                   */}
                        {/* ============================= */}

                        {!tasks.length &&
                            (review || data?.tasks) && (
                                <p>
                                    {review
                                        ? "Hech narsa tanlanmagan."
                                        : "Mos topshiriq topilmadi."
                                    }
                                </p>
                            )}

                        {/* ============================= */}
                        {/* SELECT ALL                    */}
                        {/* ============================= */}

                        {!review &&
                            eligible.length > 0 && (
                                <label
                                    className="
                                        flex
                                        min-h-11

                                        cursor-pointer

                                        items-center
                                        gap-2

                                        text-sm
                                        font-semibold
                                    "
                                >
                                    <input
                                        type="checkbox"
                                        className="
                                            h-5
                                            w-5

                                            accent-indigo-600
                                        "
                                        checked={all}
                                        disabled={disabled}
                                        onChange={(event) =>
                                            toggle(
                                                eligible,
                                                event.target.checked
                                            )
                                        }
                                    />

                                    Shu sahifadagi barcha mos
                                    topshiriqlar ({eligible.length})
                                </label>
                            )}

                        {/* ============================= */}
                        {/* CLEAR SELECTION               */}
                        {/* ============================= */}

                        {review &&
                            picked.length > 0 && (
                                <button
                                    type="button"
                                    disabled={disabled}
                                    className={btn}
                                    onClick={() =>
                                        toggle(picked, false)
                                    }
                                >
                                    Tanlovni tozalash
                                </button>
                            )}

                        {/* ============================= */}
                        {/* ASSIGNMENT CARDS              */}
                        {/* ============================= */}

                        <div
                            className="
                                grid
                                items-start
                                gap-2

                                sm:grid-cols-2
                            "
                        >
                            {tasks.map((task) => {
                                const choice = selected.get(
                                    id(task)
                                );

                                const why = reason(
                                    task,
                                    plan,
                                    saved
                                );

                                return (
                                    <div
                                        key={task.id}
                                        className={`
                                            min-w-0

                                            rounded-xl
                                            border

                                            p-3

                                            ${
                                                choice
                                                    ? `
                                                        border-indigo-500
                                                        bg-indigo-500/10
                                                    `
                                                    : `
                                                        border-slate-400/30
                                                    `
                                            }
                                        `}
                                    >
                                        {/* ================= */}
                                        {/* TASK SELECTION    */}
                                        {/* ================= */}

                                        <label
                                            className="
                                                flex
                                                min-h-11

                                                cursor-pointer

                                                items-start
                                                gap-3
                                            "
                                        >
                                            <input
                                                type="checkbox"
                                                className="
                                                    mt-0.5

                                                    h-5
                                                    w-5

                                                    shrink-0

                                                    accent-indigo-600
                                                "
                                                checked={!!choice}
                                                disabled={
                                                    disabled ||
                                                    (!!why && !choice)
                                                }
                                                onChange={(event) =>
                                                    toggle(
                                                        [task],
                                                        event.target.checked
                                                    )
                                                }
                                            />

                                            {/* TASK INFORMATION */}

                                            <span className="min-w-0">
                                                <strong className="block">
                                                    {task.title}
                                                </strong>

                                                <span
                                                    className="
                                                        text-xs

                                                        text-slate-600
                                                        dark:text-slate-300
                                                    "
                                                >
                                                    {[
                                                        task.difficulty_display,
                                                        task.audience_display,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(" · ")}
                                                </span>

                                                {/* DISABLED REASON */}

                                                {why && (
                                                    <span
                                                        className="
                                                            block

                                                            text-xs

                                                            text-amber-800
                                                            dark:text-amber-300
                                                        "
                                                    >
                                                        {why}
                                                    </span>
                                                )}
                                            </span>
                                        </label>

                                        {/* ================= */}
                                        {/* MAIN / BONUS      */}
                                        {/* ================= */}

                                        {choice && (
                                            <div
                                                role="group"
                                                aria-label={task.title}
                                                className="
                                                    mt-2

                                                    grid
                                                    grid-cols-2
                                                    gap-1

                                                    rounded-xl

                                                    bg-slate-400/10

                                                    p-1
                                                "
                                            >
                                                {[false, true].map(
                                                    (bonus) => (
                                                        <button
                                                            type="button"
                                                            key={String(bonus)}
                                                            disabled={disabled}
                                                            aria-pressed={
                                                                choice.bonus === bonus
                                                            }
                                                            className={`
                                                                min-h-11

                                                                rounded-lg

                                                                font-semibold

                                                                ${
                                                                    choice.bonus !== bonus
                                                                        ? ""

                                                                        : bonus
                                                                            ? "bg-amber-300 text-slate-950"

                                                                            : "bg-indigo-600 text-white"
                                                                }
                                                            `}
                                                            onClick={() =>
                                                                setPicked(
                                                                    (previous) =>
                                                                        previous.map(
                                                                            (item) =>
                                                                                id(item) === id(task)
                                                                                    ? {
                                                                                        ...item,
                                                                                        bonus,
                                                                                    }
                                                                                    : item
                                                                        )
                                                                )
                                                            }
                                                        >
                                                            {bonus
                                                                ? "Bonus"
                                                                : "Asosiy"
                                                            }
                                                        </button>
                                                    )
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* ============================= */}
                        {/* PAGINATION                    */}
                        {/* ============================= */}

                        {!review &&
                            (page > 1 || data?.next) && (
                                <nav
                                    aria-label="Topshiriqlar sahifalari"
                                    className="
                                        flex
                                        flex-wrap

                                        items-center
                                        justify-between
                                        gap-1
                                    "
                                >
                                    <button
                                        type="button"
                                        className={btn}
                                        disabled={
                                            disabled ||
                                            page === 1
                                        }
                                        onClick={() =>
                                            setPage(page - 1)
                                        }
                                    >
                                        Oldingi
                                    </button>

                                    <span>{page}</span>

                                    <button
                                        type="button"
                                        className={btn}
                                        disabled={
                                            disabled ||
                                            !data?.next
                                        }
                                        onClick={() =>
                                            setPage(page + 1)
                                        }
                                    >
                                        Keyingi
                                    </button>
                                </nav>
                            )}
                    </div>
                </div>

                {/* ===================================== */}
                {/* MODAL FOOTER                          */}
                {/* ===================================== */}

                <footer
                    className="
                        max-h-[45vh]
                        shrink-0

                        overflow-auto

                        border-t
                        border-slate-400/20

                        bg-slate-50
                        dark:bg-[#0c1526]

                        p-3
                        sm:p-4
                    "
                >
                    {/* ERROR MESSAGE */}

                    {error && (
                        <p
                            role="alert"
                            className="
                                mb-2

                                text-rose-700
                                dark:text-rose-300
                            "
                        >
                            {error}
                        </p>
                    )}

                    {/* FOOTER CONTENT */}

                    <div
                        className="
                            flex
                            flex-wrap

                            items-center
                            justify-between
                            gap-2
                        "
                    >
                        {/* SELECTION SUMMARY */}

                        <p role="status">
                            {saved.size > 0 &&
                                `${saved.size} ta qo‘shildi · `
                            }

                            {picked.length - bonuses} ta asosiy

                            {" · "}

                            {bonuses} ta bonus
                        </p>

                        {/* ============================= */}
                        {/* UNKNOWN REQUEST               */}
                        {/* ============================= */}

                        {unknown ? (
                            <button
                                type="button"
                                className={btn}
                                onClick={() => finish(true)}
                            >
                                Rejani yangilash
                            </button>
                        ) : (
                            <button
                                type="button"
                                className={`
                                    ${primary}

                                    w-full
                                    sm:w-auto
                                `}
                                disabled={
                                    busy ||
                                    !picked.length
                                }
                                onClick={submit}
                            >
                                {busy ? (
                                    <>
                                        <Loader2
                                            size={17}
                                            className="
                                                motion-safe:animate-spin
                                            "
                                        />

                                        {progress}
                                    </>
                                ) : (
                                    <>
                                        <Check size={17} />

                                        Rejaga qo‘shish ({picked.length})
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </footer>
            </div>
        </dialog>
    );
}
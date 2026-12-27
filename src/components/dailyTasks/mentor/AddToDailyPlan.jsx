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
    CalendarPlus,
    ChevronLeft,
    ChevronRight,
    ArrowUpRight,
    ClipboardList,
    BookOpen,
    Users,
    Check,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
    Loader2,
    X,
} from "lucide-react";

import api from "../../../services/dailyTasks/mentorDailyTasksApi";

import {
    addDailyItem,
    selectMentorMutation,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// CONFIGURATION
// =========================================================

const PAGE_SIZE = 12;


// =========================================================
// SHARED STYLES
// =========================================================

const btn = `
    inline-flex min-h-10
    items-center justify-center gap-2

    rounded-lg border
    border-slate-200

    px-3 py-2

    text-xs font-semibold

    transition-colors duration-200

    outline-none

    hover:border-amber-400
    hover:text-amber-600

    focus-visible:ring-2
    focus-visible:ring-amber-400/50

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:border-white/10
    dark:hover:text-amber-300

    motion-reduce:transition-none
`;

const primary = `
    ${btn}

    border-transparent

    bg-gradient-to-r
    from-indigo-600
    to-violet-700

    text-white

    hover:border-transparent
    hover:text-white
    hover:brightness-110
`;


// =========================================================
// DATE FORMATTER
// =========================================================

function formatDate(value) {
    if (!value) {
        return "Sana belgilanmagan";
    }

    const date = new Date(
        `${value}T00:00:00+05:00`
    );

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat("uz-UZ", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Tashkent",
    }).format(date);
}


// =========================================================
// ASSIGNMENT VALIDATION
// =========================================================

function reason(plan, task) {
    if (!plan || !Array.isArray(plan.items)) {
        return "Reja ma’lumotlari mavjud emas.";
    }

    // Only draft plans can be edited.

    if (plan.status !== "draft") {
        return "Reja endi qoralama emas.";
    }

    // Prevent duplicate assignments.

    if (
        plan.items.some(
            (item) =>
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
        task.is_expired ||
        (
            task.deadline &&
            Date.parse(task.deadline) <=
                Math.max(start, Date.now())
        )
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
// PAGINATION ITEMS
// =========================================================

function getPaginationItems(page, totalPages) {
    const pages = new Set([
        1,
        totalPages,
    ]);

    for (
        let number = Math.max(1, page - 1);
        number <= Math.min(totalPages, page + 1);
        number += 1
    ) {
        pages.add(number);
    }

    if (page <= 3) {
        for (
            let number = 1;
            number <= Math.min(4, totalPages);
            number += 1
        ) {
            pages.add(number);
        }
    }

    if (page >= totalPages - 2) {
        for (
            let number = Math.max(1, totalPages - 3);
            number <= totalPages;
            number += 1
        ) {
            pages.add(number);
        }
    }

    const sorted = [...pages].sort(
        (a, b) => a - b
    );

    const result = [];

    sorted.forEach((number, index) => {
        const previous = sorted[index - 1];

        if (
            index > 0 &&
            number - previous > 1
        ) {
            if (number - previous === 2) {
                result.push(previous + 1);
            } else {
                result.push(
                    `ellipsis-${previous}-${number}`
                );
            }
        }

        result.push(number);
    });

    return result;
}


// =========================================================
// PAGINATION COMPONENT
// =========================================================

function PlanPagination({
    page,
    totalPages,
    hasNext,
    disabled,
    onChange,
}) {
    if (
        totalPages <= 1 &&
        page === 1 &&
        !hasNext
    ) {
        return null;
    }

    const pages = getPaginationItems(
        page,
        totalPages
    );

    const pageButton = `
        grid h-9 min-w-9
        shrink-0 place-items-center

        rounded-lg border
        px-2

        text-xs font-semibold

        transition-colors duration-200

        outline-none

        focus-visible:ring-2
        focus-visible:ring-amber-400/50

        disabled:cursor-not-allowed
        disabled:opacity-30
    `;

    const inactive = `
        border-slate-200
        bg-white
        text-slate-600

        hover:border-amber-400
        hover:bg-amber-400/10
        hover:text-amber-600

        dark:border-white/10
        dark:bg-white/[0.025]
        dark:text-slate-300

        dark:hover:border-amber-400/60
        dark:hover:text-amber-300
    `;

    const active = `
        border-amber-400
        bg-amber-400
        text-slate-950

        shadow-sm
        shadow-amber-400/20
    `;

    return (
        <div
            className="
                space-y-2

                border-t
                border-slate-200

                pt-3

                dark:border-white/[0.07]
            "
        >
            <nav
                aria-label="Kunlik rejalar sahifalari"
                className="
                    flex flex-wrap
                    items-center justify-center
                    gap-1.5
                "
            >
                <button
                    type="button"
                    aria-label="Oldingi sahifa"
                    disabled={
                        disabled ||
                        page <= 1
                    }
                    onClick={() =>
                        onChange(page - 1)
                    }
                    className={`
                        ${pageButton}
                        ${inactive}
                    `}
                >
                    <ChevronLeft size={17} />
                </button>

                {pages.map((number) => {
                    if (
                        typeof number !== "number"
                    ) {
                        return (
                            <span
                                key={number}
                                className="
                                    px-1
                                    text-xs
                                    text-slate-400
                                "
                            >
                                ...
                            </span>
                        );
                    }

                    const current =
                        page === number;

                    return (
                        <button
                            key={number}
                            type="button"
                            aria-label={`${number}-sahifa`}
                            aria-current={
                                current
                                    ? "page"
                                    : undefined
                            }
                            disabled={disabled}
                            onClick={() =>
                                onChange(number)
                            }
                            className={`
                                ${pageButton}

                                ${
                                    current
                                        ? active
                                        : inactive
                                }
                            `}
                        >
                            {number}
                        </button>
                    );
                })}

                <button
                    type="button"
                    aria-label="Keyingi sahifa"
                    disabled={
                        disabled ||
                        !hasNext
                    }
                    onClick={() =>
                        onChange(page + 1)
                    }
                    className={`
                        ${pageButton}
                        ${inactive}
                    `}
                >
                    <ChevronRight size={17} />
                </button>
            </nav>

            <p
                className="
                    text-center
                    text-[11px]
                    tabular-nums

                    text-slate-500
                    dark:text-slate-400
                "
            >
                {page} / {totalPages} sahifa
            </p>
        </div>
    );
}


// =========================================================
// SKELETON
// =========================================================

function PlanSkeleton({
    detail = false,
}) {
    return (
        <div
            role="status"
            className="space-y-2"
        >
            <span className="sr-only">
                Kunlik rejalar yuklanmoqda...
            </span>

            {Array.from(
                { length: detail ? 1 : 4 },
                (_, index) => (
                    <div
                        key={index}
                        className="
                            flex items-center gap-3

                            rounded-xl border
                            border-slate-200

                            p-3

                            dark:border-white/[0.08]

                            motion-safe:animate-pulse
                        "
                    >
                        <div
                            className="
                                h-10 w-10 shrink-0

                                rounded-lg

                                bg-slate-200
                                dark:bg-white/10
                            "
                        />

                        <div className="flex-1 space-y-2">
                            <div
                                className="
                                    h-3.5 w-3/4
                                    rounded

                                    bg-slate-200
                                    dark:bg-white/10
                                "
                            />

                            <div
                                className="
                                    h-3 w-1/2
                                    rounded

                                    bg-slate-100
                                    dark:bg-white/[0.06]
                                "
                            />
                        </div>
                    </div>
                )
            )}
        </div>
    );
}


// =========================================================
// DAILY PLAN CARD
// =========================================================

function DailyPlanCard({
    plan,
    disabled,
    onClick,
}) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className="
                group

                flex w-full min-w-0
                items-center gap-3

                rounded-xl border
                border-slate-200

                bg-white

                p-3

                text-left

                outline-none

                transition-colors duration-200

                hover:border-amber-400/70
                hover:bg-amber-400/[0.035]

                focus-visible:ring-2
                focus-visible:ring-amber-400/50

                disabled:opacity-40

                dark:border-white/[0.09]
                dark:bg-white/[0.015]

                dark:hover:border-amber-400/50

                motion-reduce:transition-none
            "
        >
            <span
                className="
                    grid h-10 w-10
                    shrink-0 place-items-center

                    rounded-lg border
                    border-indigo-500/15

                    bg-indigo-500/10

                    text-indigo-600

                    transition-colors

                    group-hover:border-amber-400/25
                    group-hover:bg-amber-400/10
                    group-hover:text-amber-600

                    dark:text-indigo-300
                    dark:group-hover:text-amber-300
                "
            >
                <CalendarDays size={19} />
            </span>

            <span className="min-w-0 flex-1">
                <strong
                    className="
                        block break-words

                        text-sm font-semibold

                        text-slate-800
                        dark:text-slate-100
                    "
                >
                    {plan.title}
                </strong>

                <span
                    className="
                        mt-1 flex flex-wrap
                        items-center gap-x-2 gap-y-1

                        text-[11px]

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    <span>
                        {formatDate(plan.date)}
                    </span>

                    <span
                        className="
                            rounded-md

                            bg-amber-400/10

                            px-1.5 py-0.5

                            text-[10px] font-medium

                            text-amber-700
                            dark:text-amber-300
                        "
                    >
                        Qoralama
                    </span>
                </span>
            </span>

            <ChevronRight
                size={17}
                className="
                    shrink-0

                    text-slate-400

                    transition-colors

                    group-hover:text-amber-500
                "
            />
        </button>
    );
}


// =========================================================
// DAILY PLAN PICKER MODAL
// =========================================================

function Picker({
    task,
    close,
    trigger,
}) {
    const ref = useRef(null);

    const active = useRef(false);

    const lock = useRef(false);

    const dispatch = useDispatch();

    const mutation = useSelector(
        selectMentorMutation
    );

    const busy =
        mutation.status === "loading";


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [page, setPage] = useState(1);

    const [id, setId] = useState(null);

    const [retry, setRetry] = useState(0);

    const [data, setData] = useState(null);

    const [notice, setNotice] = useState("");

    const [saved, setSaved] = useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const disabled = busy || submitting;


    // =====================================================
    // OPEN NATIVE DIALOG
    // =====================================================

    useEffect(() => {
        active.current = true;

        const dialog = ref.current;

        const button = trigger.current;

        const overflow =
            document.body.style.overflow;

        dialog.showModal();

        document.body.style.overflow = "hidden";

        return () => {
            active.current = false;

            document.body.style.overflow =
                overflow;

            if (dialog.open) {
                dialog.close();
            }

            if (button?.isConnected) {
                button.focus({
                    preventScroll: true,
                });
            }
        };
    }, [trigger]);


    // =====================================================
    // FETCH DAILY PLANS OR PLAN DETAIL
    // =====================================================

    useEffect(() => {
        const controller = new AbortController();

        const { signal } = controller;

        async function fetchData() {
            try {
                const response = id !== null

                    ? await api.getPlan(
                        id,
                        { signal }
                    )

                    : await api.getPlans(
                        {
                            page,
                            page_size: PAGE_SIZE,
                        },
                        {
                            signal,
                        }
                    );

                if (signal.aborted) return;

                if (id !== null) {
                    if (
                        !response ||
                        !Array.isArray(response.items)
                    ) {
                        throw new Error(
                            "Reja formati noto‘g‘ri."
                        );
                    }

                    setData(response);

                    return;
                }

                const rows = Array.isArray(response)
                    ? response
                    : response?.results;

                if (!Array.isArray(rows)) {
                    throw new Error(
                        "Rejalar formati noto‘g‘ri."
                    );
                }

                const rawCount =
                    response?.count;

                const count =
                    rawCount !== null &&
                    rawCount !== undefined &&
                    Number.isFinite(Number(rawCount)) &&
                    Number(rawCount) >= 0

                        ? Number(rawCount)

                        : null;

                const hasNext =
                    Boolean(response?.next);

                const totalPages =
                    count !== null

                        ? Math.max(
                            1,
                            Math.ceil(
                                count / PAGE_SIZE
                            )
                        )

                        : page + (hasNext ? 1 : 0);

                if (
                    count !== null &&
                    page > totalPages
                ) {
                    setPage(totalPages);

                    return;
                }

                setData({
                    results: rows,

                    count,

                    next: hasNext,

                    totalPages,
                });

            } catch {
                if (!signal.aborted) {
                    setData({
                        failed: true,
                    });
                }
            }
        }

        fetchData();

        return () => {
            controller.abort();
        };

    }, [
        page,
        id,
        retry,
    ]);


    // =====================================================
    // CLOSE MODAL
    // =====================================================

    function finish() {
        if (
            lock.current ||
            disabled
        ) {
            return;
        }

        close();
    }


    // =====================================================
    // LOAD PLAN
    // =====================================================

    function load(
        nextId,
        nextPage = page
    ) {
        if (
            lock.current ||
            disabled
        ) {
            return;
        }

        setData(null);

        setNotice("");

        setSaved(false);

        setId(nextId);

        setPage(
            Math.max(1, nextPage)
        );

        setRetry(
            (previous) => previous + 1
        );
    }


    // =====================================================
    // ADD ASSIGNMENT TO DAILY PLAN
    // =====================================================

    async function add() {
        if (
            lock.current ||
            disabled ||
            saved ||
            notice ||
            id === null ||
            reason(data, task)
        ) {
            return;
        }

        lock.current = true;

        setSubmitting(true);

        try {
            const action = await dispatch(
                addDailyItem({
                    planId: id,

                    assignmentId: task.id,

                    isBonus: false,
                })
            );

            if (!active.current) return;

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

        } catch {
            if (active.current) {
                setNotice(
                    "Natija noma’lum. Rejani tekshiring."
                );
            }

        } finally {
            lock.current = false;

            if (active.current) {
                setSubmitting(false);
            }
        }
    }


    // =====================================================
    // FILTER DRAFT PLANS
    // =====================================================

    const drafts =
        id === null &&
        Array.isArray(data?.results)

            ? data.results.filter(
                (plan) =>
                    plan.status === "draft"
            )

            : null;

    const blocked =
        id !== null &&
        Array.isArray(data?.items)

            ? reason(data, task)

            : "";

    const detail =
        id !== null &&
        Array.isArray(data?.items);


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <dialog
            ref={ref}
            tabIndex={-1}
            aria-label="Kunlik rejaga qo‘shish"
            aria-busy={disabled}
            onKeyDown={(event) =>
                event.stopPropagation()
            }
            onCancel={(event) => {
                event.preventDefault();

                finish();
            }}
            className="
                fixed inset-0
                m-auto

                w-[calc(100%_-_1.5rem)]
                max-w-lg

                max-h-[90vh]
                supports-[height:100dvh]:max-h-[90dvh]

                overflow-hidden

                rounded-2xl border
                border-slate-200

                bg-white p-0

                text-sm
                text-slate-900

                shadow-2xl

                !outline-none

                backdrop:bg-slate-950/70
                backdrop:backdrop-blur-sm

                dark:border-white/10
                dark:bg-[#101927]
                dark:text-slate-100
            "
        >
            <div
                className="
                    flex max-h-[inherit]
                    min-h-0 flex-col
                "
            >
                {/* =========================================
                    HEADER
                ========================================= */}

                <header
                    className="
                        flex shrink-0
                        items-center gap-3

                        border-b
                        border-slate-200

                        bg-gradient-to-r
                        from-indigo-500/[0.06]
                        to-cyan-500/[0.025]

                        px-4 py-3.5

                        dark:border-white/[0.08]
                        dark:from-indigo-500/[0.08]
                        dark:to-cyan-500/[0.035]
                    "
                >
                    <div
                        className="
                            grid h-11 w-11
                            shrink-0 place-items-center

                            rounded-xl border
                            border-indigo-500/15

                            bg-indigo-500/10

                            text-indigo-600
                            dark:text-indigo-300
                        "
                    >
                        <CalendarPlus size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p
                            className="
                                text-[11px] font-medium

                                text-cyan-700
                                dark:text-cyan-300
                            "
                        >
                            Kunlik topshiriqlar
                        </p>

                        <h2
                            className="
                                text-base font-bold
                                tracking-tight

                                sm:text-lg
                            "
                        >
                            {id !== null
                                ? "Rejani tasdiqlash"
                                : "Kunlik rejani tanlash"}
                        </h2>

                        <p
                            className="
                                mt-0.5

                                text-[11px]

                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            Topshiriqni mavjud rejaga qo‘shing
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Yopish"
                        disabled={disabled}
                        onClick={finish}
                        className="
                            grid h-9 w-9
                            shrink-0 place-items-center

                            rounded-lg

                            text-slate-500

                            hover:bg-slate-200/70
                            hover:text-slate-900

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-amber-400

                            disabled:opacity-40

                            dark:text-slate-400
                            dark:hover:bg-white/10
                            dark:hover:text-white
                        "
                    >
                        <X size={19} />
                    </button>
                </header>


                {/* =========================================
                    SCROLLABLE BODY
                ========================================= */}

                <div
                    className="
                        min-h-0 flex-1

                        overflow-y-auto
                        overscroll-contain

                        space-y-3

                        p-3 sm:p-4
                    "
                >
                    {/* CURRENT ASSIGNMENT */}

                    <div
                        className="
                            flex items-start gap-2.5

                            rounded-xl border
                            border-amber-400/20

                            bg-amber-400/[0.045]

                            p-3
                        "
                    >
                        <BookOpen
                            size={18}
                            className="
                                mt-0.5 shrink-0
                                text-amber-500
                            "
                        />

                        <div className="min-w-0">
                            <p
                                className="
                                    text-[10px] font-medium

                                    text-amber-700
                                    dark:text-amber-300
                                "
                            >
                                Tanlangan topshiriq
                            </p>

                            <p
                                className="
                                    mt-0.5 break-words

                                    text-sm font-semibold
                                "
                            >
                                {task.title}
                            </p>
                        </div>
                    </div>


                    {/* BACK BUTTON */}

                    {id !== null && (
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => load(null)}
                            className={btn}
                        >
                            <ChevronLeft size={16} />

                            Ro‘yxatga qaytish
                        </button>
                    )}


                    {/* LOADING */}

                    {!data && (
                        <PlanSkeleton
                            detail={id !== null}
                        />
                    )}


                    {/* FETCH ERROR */}

                    {data?.failed && (
                        <div
                            role="alert"
                            className="
                                flex flex-col
                                items-center gap-2

                                rounded-xl border
                                border-rose-500/20

                                bg-rose-500/[0.04]

                                p-5 text-center
                            "
                        >
                            <AlertCircle
                                size={25}
                                className="text-rose-500"
                            />

                            <p className="font-semibold">
                                Ma’lumot yuklanmadi
                            </p>

                            <p
                                className="
                                    text-xs
                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                Qayta urinib ko‘ring.
                            </p>

                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() => load(id)}
                                className={btn}
                            >
                                <RefreshCw size={14} />

                                Qayta urinish
                            </button>
                        </div>
                    )}


                    {/* =====================================
                        DRAFT PLAN LIST
                    ===================================== */}

                    {drafts !== null && (
                        <>
                            <div
                                className="
                                    flex items-center
                                    justify-between gap-2
                                "
                            >
                                <p
                                    className="
                                        text-xs font-semibold

                                        text-slate-700
                                        dark:text-slate-300
                                    "
                                >
                                    Mavjud qoralamalar
                                </p>

                                <span
                                    className="
                                        text-[11px]

                                        text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    Shu sahifada {drafts.length} ta
                                </span>
                            </div>


                            {/* EMPTY STATE */}

                            {!drafts.length && (
                                <div
                                    className="
                                        flex flex-col
                                        items-center gap-2

                                        rounded-xl border
                                        border-dashed
                                        border-slate-300

                                        px-4 py-7

                                        text-center

                                        dark:border-white/10
                                    "
                                >
                                    <div
                                        className="
                                            grid h-12 w-12
                                            place-items-center

                                            rounded-xl

                                            bg-slate-100
                                            text-slate-400

                                            dark:bg-white/5
                                        "
                                    >
                                        <CalendarDays size={24} />
                                    </div>

                                    <p className="font-semibold">
                                        Qoralama topilmadi
                                    </p>

                                    <p
                                        className="
                                            text-xs

                                            text-slate-500
                                            dark:text-slate-400
                                        "
                                    >
                                        Bu sahifada tahrirlash
                                        mumkin bo‘lgan reja yo‘q.
                                    </p>
                                </div>
                            )}


                            {/* PLAN CARDS */}

                            <div className="space-y-2">
                                {drafts.map((plan) => (
                                    <DailyPlanCard
                                        key={plan.plan_id}
                                        plan={plan}
                                        disabled={disabled}
                                        onClick={() =>
                                            load(plan.plan_id)
                                        }
                                    />
                                ))}
                            </div>


                            {/* PAGINATION */}

                            <PlanPagination
                                page={page}
                                totalPages={
                                    data.totalPages
                                }
                                hasNext={
                                    data.next
                                }
                                disabled={disabled}
                                onChange={(nextPage) => {
                                    if (
                                        nextPage !== page &&
                                        nextPage >= 1 &&
                                        nextPage <= data.totalPages
                                    ) {
                                        load(
                                            null,
                                            nextPage
                                        );
                                    }
                                }}
                            />
                        </>
                    )}


                    {/* =====================================
                        SELECTED PLAN DETAIL
                    ===================================== */}

                    {detail && (
                        <div
                            className="
                                space-y-3

                                rounded-xl border
                                border-slate-200

                                bg-slate-50

                                p-3

                                dark:border-white/[0.08]
                                dark:bg-white/[0.025]
                            "
                        >
                            <div
                                className="
                                    flex items-start gap-3
                                "
                            >
                                <div
                                    className="
                                        grid h-11 w-11
                                        shrink-0 place-items-center

                                        rounded-xl

                                        bg-indigo-500/10

                                        text-indigo-600
                                        dark:text-indigo-300
                                    "
                                >
                                    <ClipboardList size={21} />
                                </div>

                                <div className="min-w-0">
                                    <h3
                                        className="
                                            break-words
                                            font-bold
                                        "
                                    >
                                        {data.title}
                                    </h3>

                                    <p
                                        className="
                                            mt-1

                                            text-xs

                                            text-slate-500
                                            dark:text-slate-400
                                        "
                                    >
                                        {formatDate(data.date)}
                                    </p>
                                </div>
                            </div>


                            {/* PLAN INFORMATION */}

                            <div
                                className="
                                    grid grid-cols-2 gap-2
                                "
                            >
                                <div
                                    className="
                                        rounded-lg border
                                        border-slate-200

                                        bg-white p-2.5

                                        dark:border-white/[0.07]
                                        dark:bg-black/10
                                    "
                                >
                                    <div
                                        className="
                                            flex items-center gap-1.5

                                            text-[10px]

                                            text-slate-500
                                            dark:text-slate-400
                                        "
                                    >
                                        <Users size={13} />

                                        O‘quvchilar
                                    </div>

                                    <p
                                        className="
                                            mt-1

                                            text-xs font-semibold
                                        "
                                    >
                                        {data.audience === "all"
                                            ? "Barcha o‘quvchilar"
                                            : "Tanlangan o‘quvchilar"}
                                    </p>
                                </div>

                                <div
                                    className="
                                        rounded-lg border
                                        border-slate-200

                                        bg-white p-2.5

                                        dark:border-white/[0.07]
                                        dark:bg-black/10
                                    "
                                >
                                    <div
                                        className="
                                            flex items-center gap-1.5

                                            text-[10px]

                                            text-slate-500
                                            dark:text-slate-400
                                        "
                                    >
                                        <BookOpen size={13} />

                                        Topshiriqlar
                                    </div>

                                    <p
                                        className="
                                            mt-1

                                            text-xs font-semibold
                                        "
                                    >
                                        {data.items.length +
                                            (saved ? 1 : 0)} ta
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}


                    {/* =====================================
                        SUCCESS STATE
                    ===================================== */}

                    {saved && (
                        <div
                            role="status"
                            className="
                                flex flex-col
                                items-center gap-2

                                rounded-xl border
                                border-emerald-500/20

                                bg-emerald-500/[0.06]

                                px-4 py-6

                                text-center
                            "
                        >
                            <div
                                className="
                                    grid h-12 w-12
                                    place-items-center

                                    rounded-full

                                    bg-emerald-500/10
                                    text-emerald-500
                                "
                            >
                                <CheckCircle2
                                    size={28}
                                    className="
                                        motion-safe:animate-[pulse_0.6s_ease-in-out_2]
                                    "
                                />
                            </div>

                            <p
                                className="
                                    font-semibold

                                    text-emerald-700
                                    dark:text-emerald-300
                                "
                            >
                                Muvaffaqiyatli qo‘shildi!
                            </p>

                            <p
                                className="
                                    text-xs

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                Topshiriq kunlik rejaga
                                asosiy topshiriq sifatida qo‘shildi.
                            </p>
                        </div>
                    )}


                    {/* =====================================
                        REQUEST ERROR
                    ===================================== */}

                    {!saved && notice && (
                        <div
                            role="alert"
                            className="
                                flex items-start gap-2

                                rounded-xl border
                                border-rose-500/20

                                bg-rose-500/[0.06]

                                p-3
                            "
                        >
                            <AlertCircle
                                size={18}
                                className="
                                    shrink-0
                                    text-rose-500
                                "
                            />

                            <div className="min-w-0">
                                <p
                                    className="
                                        text-xs

                                        text-rose-700
                                        dark:text-rose-300
                                    "
                                >
                                    {notice}
                                </p>

                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={() =>
                                        load(id)
                                    }
                                    className="
                                        mt-2

                                        inline-flex
                                        items-center gap-1

                                        text-xs font-semibold

                                        text-rose-600
                                        hover:underline

                                        dark:text-rose-300
                                    "
                                >
                                    <RefreshCw size={13} />

                                    Rejani tekshirish
                                </button>
                            </div>
                        </div>
                    )}


                    {/* =====================================
                        BLOCKED STATE
                    ===================================== */}

                    {!saved &&
                        !notice &&
                        blocked && (
                            <div
                                role="status"
                                className="
                                    flex items-start gap-2

                                    rounded-xl border
                                    border-amber-400/25

                                    bg-amber-400/[0.06]

                                    p-3

                                    text-xs

                                    text-amber-800
                                    dark:text-amber-300
                                "
                            >
                                <AlertCircle
                                    size={17}
                                    className="shrink-0"
                                />

                                <span>{blocked}</span>
                            </div>
                        )}
                </div>


                {/* =========================================
                    MODAL FOOTER
                ========================================= */}

                <footer
                    className="
                        shrink-0

                        border-t
                        border-slate-200

                        bg-slate-50

                        p-3 sm:p-4

                        dark:border-white/[0.08]
                        dark:bg-[#0b1220]
                    "
                >
                    {saved ? (
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={finish}
                            className={`
                                ${primary}
                                w-full
                            `}
                        >
                            <Check size={17} />

                            Tayyor
                        </button>

                    ) : detail ? (
                        <button
                            type="button"
                            disabled={
                                disabled ||
                                Boolean(blocked) ||
                                Boolean(notice)
                            }
                            onClick={add}
                            className={`
                                ${primary}
                                w-full
                            `}
                        >
                            {disabled ? (
                                <>
                                    <Loader2
                                        size={17}
                                        className="
                                            motion-safe:animate-spin
                                        "
                                    />

                                    Saqlanmoqda...
                                </>
                            ) : (
                                <>
                                    <Check size={17} />

                                    Asosiy topshiriq sifatida qo‘shish
                                </>
                            )}
                        </button>

                    ) : (
                        <a
                            href="/assignments/mentor/daily-tasks"
                            target="_blank"
                            rel="noreferrer"
                            className={`
                                ${btn}

                                w-full

                                text-slate-600
                                dark:text-slate-300
                            `}
                        >
                            <CalendarDays size={16} />

                            Kunlik rejalarni boshqarish

                            <ArrowUpRight size={14} />
                        </a>
                    )}
                </footer>
            </div>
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

    const trigger = useRef(null);


    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const {
        user,
        isLoggedIn,
        isLoading,
    } = useSelector(
        (state) => state.auth
    );

    const owner = useSelector(
        (state) =>
            state.mentorDailyTasks.ownerId
    );


    // =====================================================
    // ASSIGNMENT OWNER
    // =====================================================

    const author =
        assignment?.created_by?.id ??
        assignment?.created_by?.pk ??
        assignment?.created_by_id ??
        assignment?.created_by;


    // =====================================================
    // PERMISSION CHECK
    // =====================================================

    if (
        !assignment ||

        !owner ||

        !isLoggedIn ||

        isLoading ||

        !user?.is_superuser ||

        user.is_active === false ||

        String(owner) !== String(
            user.id ?? user.pk
        ) ||

        String(owner) !== String(author) ||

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
                ref={trigger}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() =>
                    setOpen(true)
                }
                className={`
                    ${btn}

                    border-cyan-500/30

                    bg-cyan-500/[0.05]

                    text-cyan-700
                    dark:text-cyan-300
                `}
            >
                <CalendarPlus
                    size={16}
                    aria-hidden="true"
                />

                Kunlik rejaga qo‘shish
            </button>

            {open && (
                <Picker
                    task={assignment}
                    trigger={trigger}
                    close={() =>
                        setOpen(false)
                    }
                />
            )}
        </>
    );
}
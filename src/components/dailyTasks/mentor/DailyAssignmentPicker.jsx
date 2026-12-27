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
    BookOpen,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    ListChecks,
    RefreshCw,
    AlertCircle,
    Gift,
    Layers,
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
// CONFIGURATION
// =========================================================

const PAGE_SIZE = 6;

const SEARCH_DELAY = 350;


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const btn = `
    inline-flex min-h-10 min-w-0
    items-center justify-center gap-2
    rounded-lg border
    border-slate-200
    px-3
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

    hover:text-white
    hover:border-transparent
    hover:brightness-110
`;


// =========================================================
// NORMALIZE ASSIGNMENT ID
// =========================================================

const id = (task) => String(task.id);


// =========================================================
// NORMALIZE TOPICS
// =========================================================

function normalizeTopics(response) {
    const rows = Array.isArray(response)
        ? response
        : response?.results;

    if (!Array.isArray(rows)) {
        return [];
    }

    const seen = new Set();

    return rows.reduce((items, item) => {
        const topicId = item?.id ?? item?.pk;

        const name = item?.name;

        if (
            topicId === null ||
            topicId === undefined ||
            !/^[1-9]\d*$/.test(String(topicId)) ||
            typeof name !== "string" ||
            !name.trim()
        ) {
            return items;
        }

        const value = String(topicId);

        if (seen.has(value)) {
            return items;
        }

        seen.add(value);

        items.push({
            value,
            label: name.trim(),
        });

        return items;
    }, []);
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
// ASSIGNMENT ELIGIBILITY
// =========================================================

function reason(task, plan, saved) {
    // Already added

    if (
        saved.has(id(task)) ||
        (plan.items || []).some(
            (item) =>
                String(item.assignment_id) === id(task)
        )
    ) {
        return "Qo‘shilgan";
    }

    // Plan start date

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

    // Audience validation

    if (
        plan.audience === "all" &&
        task.audience !== "all"
    ) {
        return "Hammaga ochiq emas";
    }

    return "";
}


// =========================================================
// ASSIGNMENT SKELETON
// =========================================================

function AssignmentPickerSkeleton() {
    return (
        <div
            role="status"
            className="
                grid gap-2
                sm:grid-cols-2
            "
        >
            <span className="sr-only">
                Topshiriqlar yuklanmoqda...
            </span>

            {Array.from(
                { length: PAGE_SIZE },
                (_, index) => (
                    <div
                        key={index}
                        className="
                            flex min-h-[82px]
                            items-start gap-3

                            rounded-xl border
                            border-slate-200

                            p-3

                            dark:border-white/[0.08]
                            dark:bg-white/[0.015]

                            motion-safe:animate-pulse
                        "
                    >
                        <div
                            className="
                                mt-0.5
                                h-5 w-5 shrink-0

                                rounded-md
                                bg-slate-200
                                dark:bg-white/10
                            "
                        />

                        <div className="flex-1 space-y-2.5">
                            <div
                                className="
                                    h-3.5 w-3/4
                                    rounded-md

                                    bg-slate-200
                                    dark:bg-white/10
                                "
                            />

                            <div
                                className="
                                    h-3 w-1/2
                                    rounded-md

                                    bg-slate-100
                                    dark:bg-white/[0.06]
                                "
                            />

                            <div
                                className="
                                    h-2.5 w-1/3
                                    rounded-md

                                    bg-slate-100
                                    dark:bg-white/[0.04]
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
// PAGINATION COMPONENT
// =========================================================

function PickerPagination({
    page,
    totalPages,
    hasNext,
    disabled,
    onChange,
}) {
    if (totalPages <= 1 && page === 1 && !hasNext) {
        return null;
    }

    const pages = getPaginationItems(
        page,
        totalPages
    );

    const pageButton = `
        inline-flex h-9 min-w-9
        shrink-0 items-center justify-center

        rounded-lg border
        px-2

        text-xs font-semibold

        outline-none
        transition-colors duration-200

        focus-visible:ring-2
        focus-visible:ring-amber-400/50

        disabled:cursor-not-allowed
        disabled:opacity-30

        motion-reduce:transition-none
    `;

    const inactive = `
        border-slate-200
        bg-white
        text-slate-600

        hover:border-amber-400
        hover:bg-amber-400/10
        hover:text-amber-600

        dark:border-white/[0.08]
        dark:bg-white/[0.025]
        dark:text-slate-300

        dark:hover:border-amber-400/60
        dark:hover:bg-amber-400/10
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
                flex flex-col items-center gap-2.5

                border-t
                border-slate-200/80

                pt-3

                dark:border-white/[0.07]
            "
        >
            <nav
                aria-label="Topshiriqlar sahifalari"
                className="
                    flex flex-wrap
                    items-center justify-center
                    gap-1.5
                "
            >
                {/* Previous page */}

                <button
                    type="button"
                    aria-label="Oldingi sahifa"
                    title="Oldingi sahifa"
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
                    <ChevronLeft
                        size={17}
                        aria-hidden="true"
                    />
                </button>

                {/* Page numbers */}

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

                {/* Next page */}

                <button
                    type="button"
                    aria-label="Keyingi sahifa"
                    title="Keyingi sahifa"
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
                    <ChevronRight
                        size={17}
                        aria-hidden="true"
                    />
                </button>
            </nav>

            <p
                className="
                    text-[11px]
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
// TOPIC FILTER
// =========================================================

function TopicFilter({
    topic,
    topics,
    loading,
    error,
    disabled,
    onChange,
    onRetry,
}) {
    return (
        <div
            className="
                flex flex-wrap
                items-center gap-2
            "
        >
            <div
                className="
                    relative
                    min-w-0 flex-1
                "
            >
                <BookOpen
                    size={16}
                    aria-hidden="true"
                    className="
                        pointer-events-none

                        absolute left-3 top-1/2
                        -translate-y-1/2

                        text-slate-400
                    "
                />

                <select
                    aria-label="Mavzu bo‘yicha saralash"
                    value={topic}
                    disabled={
                        disabled ||
                        loading ||
                        error
                    }
                    onChange={(event) =>
                        onChange(event.target.value)
                    }
                    className="
                        h-10 w-full min-w-0

                        appearance-none
                        rounded-lg border

                        border-slate-200
                        bg-slate-50

                        pl-9 pr-9

                        text-xs font-medium
                        text-slate-700

                        !outline-none
                        !ring-0

                        transition-colors duration-200

                        hover:border-amber-400/70
                        focus:border-amber-400

                        disabled:cursor-not-allowed
                        disabled:opacity-50

                        dark:border-white/10
                        dark:bg-[#0b1220]
                        dark:text-slate-200
                        dark:[color-scheme:dark]

                        dark:focus:border-amber-400/70

                        motion-reduce:transition-none
                    "
                >
                    <option value="">
                        {loading
                            ? "Mavzular yuklanmoqda..."
                            : error
                                ? "Mavzular yuklanmadi"
                                : "Barcha mavzular"}
                    </option>

                    {topic &&
                        !topics.some(
                            (item) =>
                                item.value === topic
                        ) && (
                            <option value={topic}>
                                Tanlangan mavzu
                            </option>
                        )}

                    {topics.map((item) => (
                        <option
                            key={item.value}
                            value={item.value}
                        >
                            {item.label}
                        </option>
                    ))}
                </select>

                {loading ? (
                    <Loader2
                        size={15}
                        aria-hidden="true"
                        className="
                            pointer-events-none

                            absolute right-3 top-1/2
                            -translate-y-1/2

                            text-amber-500

                            motion-safe:animate-spin
                        "
                    />
                ) : (
                    <ChevronDown
                        size={15}
                        aria-hidden="true"
                        className="
                            pointer-events-none

                            absolute right-3 top-1/2
                            -translate-y-1/2

                            text-slate-400
                        "
                    />
                )}
            </div>

            {/* Clear topic */}

            {topic && (
                <button
                    type="button"
                    aria-label="Mavzu filtrini tozalash"
                    title="Filtrni tozalash"
                    disabled={disabled}
                    onClick={() => onChange("")}
                    className={`
                        ${btn}
                        h-10 w-10
                        shrink-0 !px-0
                    `}
                >
                    <X size={16} />
                </button>
            )}

            {/* Retry topics */}

            {error && (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={onRetry}
                    className={`
                        ${btn}
                        text-amber-600
                        dark:text-amber-300
                    `}
                >
                    <RefreshCw size={14} />

                    Qayta yuklash
                </button>
            )}
        </div>
    );
}


// =========================================================
// DAILY ASSIGNMENT PICKER
// =========================================================

export default function DailyAssignmentPicker({
    plan,
}) {
    const [open, setOpen] = useState(false);

    const owner = useSelector(
        (state) =>
            state.mentorDailyTasks.ownerId
    );

    const mutation = useSelector(
        selectMentorMutation
    );

    const trigger = useRef(null);

    // Permissions

    if (
        !owner ||
        plan.status !== "draft"
    ) {
        return null;
    }

    return (
        <>
            <button
                ref={trigger}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={open}
                disabled={
                    mutation.status === "loading"
                }
                className={`
                    ${btn}

                    min-h-11 w-full
                    border-dashed

                    bg-cyan-500/5

                    text-sm
                    text-cyan-800

                    dark:text-cyan-200
                `}
                onClick={() => setOpen(true)}
            >
                <Plus size={17} />

                Topshiriq qo‘shish
            </button>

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

    // Redux list parameters

    const params = useSelector(
        selectMentorPlans
    ).params;


    // =====================================================
    // SEARCH AND FILTER STATE
    // =====================================================

    const [query, setQuery] = useState("");

    const [topic, setTopic] = useState("");

    const [page, setPage] = useState(1);

    const [retry, setRetry] = useState(0);

    const [result, setResult] = useState(null);


    // =====================================================
    // TOPICS STATE
    // =====================================================

    const [topics, setTopics] = useState([]);

    const [topicsLoading, setTopicsLoading] =
        useState(true);

    const [topicsError, setTopicsError] =
        useState(false);

    const [topicsRetry, setTopicsRetry] =
        useState(0);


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

    const selectAllRef = useRef(null);


    // =====================================================
    // SEARCH PARAMETERS
    // =====================================================

    const search = query.trim();

    const key = JSON.stringify([
        search,
        topic,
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

    const loading = !review && !data;

    const tasks = review
        ? picked
        : data?.tasks || [];

    const hasFilters = Boolean(
        search || topic
    );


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

    const selectedOnPage = eligible.filter(
        (task) => selected.has(id(task))
    ).length;


    // =====================================================
    // SELECT ALL STATE
    // =====================================================

    const all =
        eligible.length > 0 &&
        selectedOnPage === eligible.length;

    const partiallySelected =
        selectedOnPage > 0 &&
        selectedOnPage < eligible.length;

    useEffect(() => {
        if (selectAllRef.current) {
            selectAllRef.current.indeterminate =
                partiallySelected;
        }
    }, [partiallySelected, review, loading]);


    // =====================================================
    // BONUS COUNT
    // =====================================================

    const bonuses = picked.filter(
        (task) => task.bonus
    ).length;

    const mainCount = picked.length - bonuses;


    // =====================================================
    // SELECTED TOPIC LABEL
    // =====================================================

    const selectedTopic = topics.find(
        (item) => item.value === topic
    );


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

        input.current?.focus({
            preventScroll: true,
        });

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
    // FETCH TOPICS
    // =====================================================

    useEffect(() => {
        const controller = new AbortController();

        const { signal } = controller;

        async function loadTopics() {
            setTopicsLoading(true);

            setTopicsError(false);

            try {
                let currentPage = 1;

                let allTopics = [];

                let hasNext = true;

                while (hasNext && !signal.aborted) {
                    const response =
                        await api.getTopics(
                            {
                                page: currentPage,
                            },
                            {
                                signal,
                            }
                        );

                    if (signal.aborted) return;

                    const rows = Array.isArray(response)
                        ? response
                        : response?.results;

                    if (!Array.isArray(rows)) {
                        throw new Error(
                            "Mavzular formati noto‘g‘ri."
                        );
                    }

                    allTopics = [
                        ...allTopics,
                        ...rows,
                    ];

                    hasNext =
                        !Array.isArray(response) &&
                        Boolean(response?.next) &&
                        rows.length > 0;

                    currentPage += 1;
                }

                if (!signal.aborted) {
                    setTopics(
                        normalizeTopics(allTopics)
                    );
                }
            } catch {
                if (!signal.aborted) {
                    setTopicsError(true);
                }
            } finally {
                if (!signal.aborted) {
                    setTopicsLoading(false);
                }
            }
        }

        loadTopics();

        return () => {
            controller.abort();
        };
    }, [topicsRetry]);


    // =====================================================
    // FETCH ASSIGNMENTS
    // =====================================================

    useEffect(() => {
        if (review) return;

        const controller = new AbortController();

        const { signal } = controller;

        const timer = setTimeout(
            async () => {
                try {
                    const response =
                        await api.getAssignments(
                            {
                                scope: "mentor",

                                status: "published",

                                page,

                                page_size: PAGE_SIZE,

                                ...(search
                                    ? { search }
                                    : {}),

                                ...(topic
                                    ? { topic }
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
                        : response?.results;

                    if (!Array.isArray(rows)) {
                        throw new Error(
                            "Topshiriqlar formati noto‘g‘ri."
                        );
                    }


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


                    // =====================================
                    // PAGINATION
                    // =====================================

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


                    // =====================================
                    // CORRECT INVALID PAGE
                    // =====================================

                    if (
                        count !== null &&
                        page > totalPages
                    ) {
                        setPage(totalPages);

                        return;
                    }


                    // =====================================
                    // SAVE RESULT
                    // =====================================

                    setResult({
                        key,

                        tasks,

                        count,

                        next: hasNext,

                        totalPages,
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

            search ? SEARCH_DELAY : 0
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
        topic,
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
    // SEARCH CHANGE
    // =====================================================

    function handleSearch(value) {
        setQuery(value);

        setPage(1);
    }


    // =====================================================
    // TOPIC CHANGE
    // =====================================================

    function handleTopic(value) {
        setTopic(value);

        setPage(1);
    }


    // =====================================================
    // RESET FILTERS
    // =====================================================

    function resetFilters() {
        setQuery("");

        setTopic("");

        setPage(1);
    }


    // =====================================================
    // CHANGE PAGE
    // =====================================================

    function handlePageChange(value) {
        if (
            disabled ||
            loading ||
            value < 1 ||
            value === page
        ) {
            return;
        }

        if (
            data?.totalPages &&
            value > data.totalPages
        ) {
            return;
        }

        setPage(value);
    }


    // =====================================================
    // SINGLE AND MULTIPLE SELECTION
    // =====================================================

    function toggle(rows, checked) {
        if (disabled) return;

        setError("");

        setPicked((previous) => {
            const map = new Map(
                previous.map((task) => [
                    id(task),
                    task,
                ])
            );

            for (const task of rows) {
                if (!checked) {
                    map.delete(id(task));

                } else if (
                    !map.has(id(task)) &&
                    !reason(task, plan, saved)
                ) {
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
    // CHANGE ASSIGNMENT TYPE
    // =====================================================

    function changeBonus(task, bonus) {
        if (disabled) return;

        setPicked((previous) =>
            previous.map((item) =>
                id(item) === id(task)
                    ? {
                        ...item,
                        bonus,
                    }
                    : item
            )
        );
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

        dialog.current?.focus();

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
                        response.meta?.aborted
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
                    (item) =>
                        id(item) !== id(task)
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
            tabIndex={-1}
            aria-label="Topshiriqlarni tanlash"
            aria-busy={busy}
            onCancel={(event) => {
                event.preventDefault();

                finish();
            }}
            className="
                fixed inset-0
                m-auto

                w-[calc(100%_-_1.5rem)]
                max-w-3xl

                max-h-[92vh]
                supports-[height:100dvh]:max-h-[92dvh]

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

                [overflow-wrap:anywhere]
            "
        >
            <div
                className="
                    flex max-h-[inherit]
                    min-h-0 flex-col
                "
            >
                {/* =========================================
                    MODAL HEADER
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

                        sm:px-5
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
                        <ClipboardList size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p
                            className="
                                truncate
                                text-[11px] font-medium

                                text-cyan-700
                                dark:text-cyan-300
                            "
                        >
                            {plan.title}
                        </p>

                        <h2
                            className="
                                text-base font-bold
                                tracking-tight

                                sm:text-lg
                            "
                        >
                            Topshiriqlarni tanlash
                        </h2>

                        <p
                            className="
                                mt-0.5

                                text-[11px]
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            Kunlik rejangizni shakllantiring
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Yopish"
                        title="Yopish"
                        disabled={busy}
                        onClick={() => finish()}
                        className="
                            grid h-9 w-9
                            shrink-0 place-items-center

                            rounded-lg

                            text-slate-500

                            transition-colors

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
                    SCROLLABLE MODAL BODY
                ========================================= */}

                <div
                    className="
                        min-h-0 flex-1

                        overflow-y-auto
                        overscroll-contain

                        space-y-3

                        p-3
                        sm:p-4
                    "
                >
                    {/* =====================================
                        SEARCH AND REVIEW
                    ===================================== */}

                    <div
                        className="
                            flex flex-col gap-2
                            sm:flex-row
                        "
                    >
                        {!review && (
                            <label
                                className="
                                    flex h-10 min-w-0
                                    flex-1 items-center gap-2

                                    rounded-lg border
                                    border-slate-200

                                    bg-slate-50
                                    px-3

                                    text-slate-400

                                    transition-colors

                                    focus-within:border-amber-400

                                    dark:border-white/10
                                    dark:bg-[#0b1220]
                                    dark:focus-within:border-amber-400/70
                                "
                            >
                                <Search
                                    size={17}
                                    className="shrink-0"
                                />

                                <input
                                    ref={input}
                                    type="search"
                                    aria-label="Topshiriq qidirish"
                                    placeholder="Topshiriq nomi..."
                                    value={query}
                                    disabled={disabled}
                                    onChange={(event) =>
                                        handleSearch(
                                            event.target.value
                                        )
                                    }
                                    className="
                                        h-full w-full min-w-0

                                        appearance-none

                                        !border-0
                                        !bg-transparent
                                        !p-0

                                        text-base
                                        text-slate-800

                                        !outline-none
                                        !ring-0
                                        !shadow-none

                                        focus:!border-0
                                        focus:!outline-none
                                        focus:!ring-0
                                        focus:!shadow-none

                                        placeholder:text-slate-400

                                        dark:text-slate-200

                                        sm:text-xs

                                        [&::-webkit-search-cancel-button]:hidden
                                    "
                                />

                                {query && (
                                    <button
                                        type="button"
                                        aria-label="Qidiruvni tozalash"
                                        disabled={disabled}
                                        onClick={() =>
                                            handleSearch("")
                                        }
                                        className="
                                            shrink-0 rounded-md p-1

                                            hover:bg-slate-200
                                            hover:text-slate-700

                                            dark:hover:bg-white/10
                                            dark:hover:text-white
                                        "
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </label>
                        )}

                        <button
                            type="button"
                            disabled={disabled}
                            aria-pressed={review}
                            onClick={() =>
                                setReview((value) => !value)
                            }
                            className={`
                                ${btn}

                                shrink-0

                                ${
                                    review
                                        ? `
                                            border-amber-400/50
                                            bg-amber-400/10

                                            text-amber-700
                                            dark:text-amber-300
                                        `
                                        : `
                                            bg-indigo-500/[0.06]

                                            text-indigo-700
                                            dark:text-indigo-200
                                        `
                                }
                            `}
                        >
                            {review ? (
                                <>
                                    <ChevronLeft size={16} />

                                    Katalogga qaytish
                                </>
                            ) : (
                                <>
                                    <ListChecks size={16} />

                                    Tanlanganlar

                                    <span
                                        className={`
                                            grid h-5 min-w-5
                                            place-items-center

                                            rounded-md px-1

                                            text-[10px] font-bold

                                            ${
                                                picked.length
                                                    ? "bg-amber-400 text-slate-950"
                                                    : `
                                                        bg-slate-200
                                                        text-slate-600

                                                        dark:bg-white/10
                                                        dark:text-slate-300
                                                    `
                                            }
                                        `}
                                    >
                                        {picked.length}
                                    </span>
                                </>
                            )}
                        </button>
                    </div>


                    {/* =====================================
                        TOPIC FILTER
                    ===================================== */}

                    {!review && (
                        <TopicFilter
                            topic={topic}
                            topics={topics}
                            loading={topicsLoading}
                            error={topicsError}
                            disabled={disabled}
                            onChange={handleTopic}
                            onRetry={() =>
                                setTopicsRetry(
                                    (value) => value + 1
                                )
                            }
                        />
                    )}


                    {/* =====================================
                        ACTIVE FILTERS
                    ===================================== */}

                    {!review && hasFilters && (
                        <div
                            className="
                                flex flex-wrap
                                items-center gap-1.5
                            "
                        >
                            {topic && (
                                <span
                                    className="
                                        inline-flex max-w-full
                                        items-center gap-1.5

                                        rounded-md border
                                        border-amber-400/25

                                        bg-amber-400/[0.08]

                                        px-2 py-1

                                        text-[11px] font-medium

                                        text-amber-700
                                        dark:text-amber-300
                                    "
                                >
                                    <BookOpen
                                        size={12}
                                        className="shrink-0"
                                    />

                                    <span className="truncate">
                                        {selectedTopic?.label ||
                                            "Tanlangan mavzu"}
                                    </span>

                                    <button
                                        type="button"
                                        aria-label="Mavzuni olib tashlash"
                                        disabled={disabled}
                                        onClick={() =>
                                            handleTopic("")
                                        }
                                        className="
                                            shrink-0 rounded p-0.5

                                            hover:bg-amber-400/20
                                        "
                                    >
                                        <X size={12} />
                                    </button>
                                </span>
                            )}

                            {search && (
                                <span
                                    className="
                                        inline-flex max-w-full
                                        items-center gap-1.5

                                        rounded-md border
                                        border-slate-200

                                        bg-slate-100

                                        px-2 py-1

                                        text-[11px]
                                        text-slate-600

                                        dark:border-white/10
                                        dark:bg-white/5
                                        dark:text-slate-300
                                    "
                                >
                                    <Search
                                        size={12}
                                        className="shrink-0"
                                    />

                                    <span className="truncate">
                                        {search}
                                    </span>

                                    <button
                                        type="button"
                                        aria-label="Qidiruv filtrini olib tashlash"
                                        disabled={disabled}
                                        onClick={() =>
                                            handleSearch("")
                                        }
                                        className="
                                            shrink-0 rounded p-0.5

                                            hover:bg-slate-200
                                            dark:hover:bg-white/10
                                        "
                                    >
                                        <X size={12} />
                                    </button>
                                </span>
                            )}

                            <button
                                type="button"
                                disabled={disabled}
                                onClick={resetFilters}
                                className="
                                    ml-auto

                                    text-[11px] font-medium

                                    text-slate-500

                                    hover:text-amber-600

                                    dark:text-slate-400
                                    dark:hover:text-amber-300

                                    disabled:opacity-40
                                "
                            >
                                Filtrlarni tozalash
                            </button>
                        </div>
                    )}


                    {/* =====================================
                        SELECT ALL AND RESULT COUNT
                    ===================================== */}

                    {!review &&
                        data &&
                        !data.failed && (
                            <div
                                className="
                                    flex flex-wrap
                                    items-center
                                    justify-between gap-2

                                    border-y
                                    border-slate-200/80

                                    py-2

                                    dark:border-white/[0.07]
                                "
                            >
                                {eligible.length > 0 ? (
                                    <label
                                        className="
                                            flex min-h-7
                                            cursor-pointer

                                            items-center gap-2

                                            text-xs font-medium
                                            text-slate-700

                                            dark:text-slate-300
                                        "
                                    >
                                        <input
                                            ref={selectAllRef}
                                            type="checkbox"
                                            checked={all}
                                            disabled={disabled}
                                            onChange={(event) =>
                                                toggle(
                                                    eligible,
                                                    event.target.checked
                                                )
                                            }
                                            className="
                                                h-4 w-4 shrink-0

                                                cursor-pointer
                                                accent-amber-400
                                            "
                                        />

                                        Shu sahifadagi barchasi
                                        ({eligible.length})
                                    </label>
                                ) : (
                                    <span
                                        className="
                                            text-xs
                                            text-slate-500
                                        "
                                    >
                                        Tanlash uchun mos topshiriq yo‘q
                                    </span>
                                )}

                                <span
                                    className="
                                        text-[11px]
                                        tabular-nums

                                        text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    {data.count !== null
                                        ? `${data.count} ta natija`
                                        : `${tasks.length} ta topshiriq`}
                                </span>
                            </div>
                        )}


                    {/* =====================================
                        REVIEW TOOLBAR
                    ===================================== */}

                    {review && picked.length > 0 && (
                        <div
                            className="
                                flex flex-wrap
                                items-center
                                justify-between gap-2

                                rounded-lg border
                                border-amber-400/20

                                bg-amber-400/[0.05]

                                px-3 py-2
                            "
                        >
                            <div
                                className="
                                    flex items-center gap-2

                                    text-xs font-medium

                                    text-amber-700
                                    dark:text-amber-300
                                "
                            >
                                <ListChecks size={16} />

                                {picked.length} ta tanlangan
                            </div>

                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() =>
                                    toggle(picked, false)
                                }
                                className="
                                    flex items-center gap-1

                                    rounded-md px-2 py-1

                                    text-[11px] font-medium

                                    text-rose-600

                                    hover:bg-rose-500/10

                                    dark:text-rose-300

                                    disabled:opacity-40
                                "
                            >
                                <X size={13} />

                                Tanlovni tozalash
                            </button>
                        </div>
                    )}


                    {/* =====================================
                        SKELETON LOADING
                    ===================================== */}

                    {loading && (
                        <AssignmentPickerSkeleton />
                    )}


                    {/* =====================================
                        FETCH ERROR
                    ===================================== */}

                    {!review && data?.failed && (
                        <div
                            role="alert"
                            className="
                                flex flex-col
                                items-center gap-2

                                rounded-xl border
                                border-rose-500/20

                                bg-rose-500/[0.04]

                                px-4 py-6

                                text-center
                            "
                        >
                            <AlertCircle
                                size={24}
                                className="text-rose-500"
                            />

                            <p className="font-semibold">
                                Topshiriqlar yuklanmadi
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
                                onClick={() =>
                                    setRetry(
                                        (value) => value + 1
                                    )
                                }
                                className={btn}
                            >
                                <RefreshCw size={14} />

                                Qayta urinish
                            </button>
                        </div>
                    )}


                    {/* =====================================
                        EMPTY STATE
                    ===================================== */}

                    {!tasks.length &&
                        (review || data?.tasks) && (
                            <div
                                className="
                                    flex flex-col
                                    items-center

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
                                        mb-3

                                        grid h-12 w-12
                                        place-items-center

                                        rounded-xl

                                        bg-slate-100
                                        text-slate-400

                                        dark:bg-white/5
                                    "
                                >
                                    {review ? (
                                        <ListChecks size={23} />
                                    ) : (
                                        <Search size={23} />
                                    )}
                                </div>

                                <p className="font-semibold">
                                    {review
                                        ? "Topshiriq tanlanmagan"
                                        : "Topshiriq topilmadi"}
                                </p>

                                <p
                                    className="
                                        mt-1

                                        text-xs
                                        text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    {review
                                        ? "Katalogdan kerakli topshiriqlarni tanlang."
                                        : "Boshqa mavzu yoki qidiruv so‘zini sinab ko‘ring."}
                                </p>

                                {review ? (
                                    <button
                                        type="button"
                                        disabled={disabled}
                                        onClick={() =>
                                            setReview(false)
                                        }
                                        className={`
                                            ${btn}
                                            mt-3
                                        `}
                                    >
                                        <ChevronLeft size={15} />

                                        Katalogga qaytish
                                    </button>
                                ) : hasFilters ? (
                                    <button
                                        type="button"
                                        disabled={disabled}
                                        onClick={resetFilters}
                                        className={`
                                            ${btn}
                                            mt-3
                                        `}
                                    >
                                        <RefreshCw size={14} />

                                        Filtrlarni tozalash
                                    </button>
                                ) : null}
                            </div>
                        )}


                    {/* =====================================
                        ASSIGNMENT CARDS
                    ===================================== */}

                    <div
                        className="
                            grid items-start gap-2

                            sm:grid-cols-2
                        "
                    >
                        {tasks.map((task) => {
                            const choice =
                                selected.get(id(task));

                            const why = reason(
                                task,
                                plan,
                                saved
                            );

                            const unavailable =
                                Boolean(why) &&
                                !choice;

                            const topicName =
                                task.topic?.name ||
                                task.topic_name ||
                                task.topic_display ||
                                "";

                            const difficultyClass =
                                task.difficulty === "easy"
                                    ? `
                                        bg-emerald-500/10
                                        text-emerald-700
                                        dark:text-emerald-300
                                    `
                                    : task.difficulty === "medium"
                                        ? `
                                            bg-amber-500/10
                                            text-amber-700
                                            dark:text-amber-300
                                        `
                                        : task.difficulty === "hard"
                                            ? `
                                                bg-rose-500/10
                                                text-rose-700
                                                dark:text-rose-300
                                            `
                                            : `
                                                bg-slate-400/10
                                                text-slate-600
                                                dark:text-slate-300
                                            `;

                            return (
                                <div
                                    key={task.id}
                                    className={`
                                        min-w-0

                                        rounded-xl border

                                        transition-colors
                                        duration-200

                                        motion-reduce:transition-none

                                        ${
                                            choice
                                                ? `
                                                    border-amber-400/80
                                                    bg-amber-400/[0.055]

                                                    dark:border-amber-400/60
                                                `
                                                : unavailable
                                                    ? `
                                                        border-slate-200

                                                        bg-slate-100/50
                                                        opacity-65

                                                        dark:border-white/[0.06]
                                                        dark:bg-white/[0.015]
                                                    `
                                                    : `
                                                        border-slate-200

                                                        bg-white

                                                        hover:border-amber-400/50
                                                        hover:bg-amber-400/[0.025]

                                                        dark:border-white/[0.09]
                                                        dark:bg-white/[0.015]

                                                        dark:hover:border-amber-400/40
                                                    `
                                        }
                                    `}
                                >
                                    {/* Task selection */}

                                    <label
                                        className={`
                                            flex min-h-[82px]
                                            items-start gap-2.5

                                            p-3

                                            ${
                                                unavailable ||
                                                disabled
                                                    ? "cursor-not-allowed"
                                                    : "cursor-pointer"
                                            }
                                        `}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={!!choice}
                                            disabled={
                                                disabled ||
                                                unavailable
                                            }
                                            onChange={(event) =>
                                                toggle(
                                                    [task],
                                                    event.target.checked
                                                )
                                            }
                                            className="
                                                mt-0.5
                                                h-[18px] w-[18px]

                                                shrink-0

                                                accent-amber-400

                                                disabled:cursor-not-allowed
                                            "
                                        />

                                        <span className="min-w-0 flex-1">
                                            <span
                                                className="
                                                    flex
                                                    items-start
                                                    justify-between gap-2
                                                "
                                            >
                                                <strong
                                                    className="
                                                        block

                                                        text-xs font-semibold
                                                        leading-relaxed

                                                        text-slate-800
                                                        dark:text-slate-100
                                                    "
                                                >
                                                    {task.title}
                                                </strong>

                                                {choice && (
                                                    <Check
                                                        size={15}
                                                        className="
                                                            shrink-0
                                                            text-amber-500
                                                        "
                                                    />
                                                )}
                                            </span>

                                            {topicName && (
                                                <span
                                                    className="
                                                        mt-1

                                                        flex items-center
                                                        gap-1

                                                        text-[10px]
                                                        text-slate-500

                                                        dark:text-slate-400
                                                    "
                                                >
                                                    <BookOpen
                                                        size={11}
                                                        className="shrink-0"
                                                    />

                                                    <span className="truncate">
                                                        {topicName}
                                                    </span>
                                                </span>
                                            )}

                                            <span
                                                className="
                                                    mt-1.5

                                                    flex flex-wrap
                                                    items-center gap-1.5
                                                "
                                            >
                                                {task.difficulty_display && (
                                                    <span
                                                        className={`
                                                            rounded-md
                                                            px-1.5 py-0.5

                                                            text-[10px]
                                                            font-medium

                                                            ${difficultyClass}
                                                        `}
                                                    >
                                                        {task.difficulty_display}
                                                    </span>
                                                )}

                                                {task.audience_display && (
                                                    <span
                                                        className="
                                                            text-[10px]

                                                            text-slate-500
                                                            dark:text-slate-400
                                                        "
                                                    >
                                                        {task.audience_display}
                                                    </span>
                                                )}
                                            </span>

                                            {why && (
                                                <span
                                                    className="
                                                        mt-1.5

                                                        flex items-center
                                                        gap-1

                                                        text-[10px]
                                                        font-medium

                                                        text-amber-700
                                                        dark:text-amber-300
                                                    "
                                                >
                                                    <AlertCircle
                                                        size={12}
                                                        className="shrink-0"
                                                    />

                                                    {why}
                                                </span>
                                            )}
                                        </span>
                                    </label>


                                    {/* =================================
                                        MAIN / BONUS
                                    ================================= */}

                                    {choice && (
                                        <div
                                            role="group"
                                            aria-label={`${task.title} turi`}
                                            className="
                                                mx-3 mb-3

                                                grid grid-cols-2 gap-1

                                                rounded-lg

                                                bg-slate-200/60

                                                p-1

                                                dark:bg-black/20
                                            "
                                        >
                                            <button
                                                type="button"
                                                disabled={disabled}
                                                aria-pressed={
                                                    !choice.bonus
                                                }
                                                onClick={() =>
                                                    changeBonus(
                                                        task,
                                                        false
                                                    )
                                                }
                                                className={`
                                                    flex min-h-8
                                                    items-center
                                                    justify-center gap-1.5

                                                    rounded-md

                                                    text-[11px]
                                                    font-semibold

                                                    transition-colors

                                                    disabled:opacity-50

                                                    ${
                                                        !choice.bonus
                                                            ? `
                                                                bg-indigo-600
                                                                text-white
                                                            `
                                                            : `
                                                                text-slate-500
                                                                hover:text-indigo-600

                                                                dark:text-slate-400
                                                                dark:hover:text-indigo-300
                                                            `
                                                    }
                                                `}
                                            >
                                                <Layers size={13} />

                                                Asosiy
                                            </button>

                                            <button
                                                type="button"
                                                disabled={disabled}
                                                aria-pressed={
                                                    choice.bonus
                                                }
                                                onClick={() =>
                                                    changeBonus(
                                                        task,
                                                        true
                                                    )
                                                }
                                                className={`
                                                    flex min-h-8
                                                    items-center
                                                    justify-center gap-1.5

                                                    rounded-md

                                                    text-[11px]
                                                    font-semibold

                                                    transition-colors

                                                    disabled:opacity-50

                                                    ${
                                                        choice.bonus
                                                            ? `
                                                                bg-amber-400
                                                                text-slate-950
                                                            `
                                                            : `
                                                                text-slate-500
                                                                hover:text-amber-600

                                                                dark:text-slate-400
                                                                dark:hover:text-amber-300
                                                            `
                                                    }
                                                `}
                                            >
                                                <Gift size={13} />

                                                Bonus
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>


                    {/* =====================================
                        PAGINATION
                    ===================================== */}

                    {!review &&
                        data &&
                        !data.failed && (
                            <PickerPagination
                                page={page}
                                totalPages={
                                    data.totalPages
                                }
                                hasNext={
                                    data.next
                                }
                                disabled={
                                    disabled || loading
                                }
                                onChange={
                                    handlePageChange
                                }
                            />
                        )}
                </div>


                {/* =========================================
                    MODAL FOOTER
                ========================================= */}

                <footer
                    className="
                        max-h-[45vh]
                        shrink-0

                        overflow-auto

                        border-t
                        border-slate-200

                        bg-slate-50

                        px-3 py-3

                        dark:border-white/[0.08]
                        dark:bg-[#0b1220]

                        sm:px-4
                    "
                >
                    {/* Error message */}

                    {error && (
                        <div
                            role="alert"
                            className="
                                mb-3

                                flex items-start gap-2

                                rounded-lg border
                                border-rose-500/20

                                bg-rose-500/[0.06]

                                p-2.5

                                text-xs

                                text-rose-700
                                dark:text-rose-300
                            "
                        >
                            <AlertCircle
                                size={16}
                                className="shrink-0"
                            />

                            <span>{error}</span>
                        </div>
                    )}

                    <div
                        className="
                            flex flex-wrap
                            items-center
                            justify-between gap-3
                        "
                    >
                        {/* Selection summary */}

                        <div
                            role="status"
                            className="min-w-0"
                        >
                            <div
                                className="
                                    flex flex-wrap
                                    items-center gap-2
                                "
                            >
                                <span
                                    className="
                                        text-xs font-semibold
                                        text-slate-800

                                        dark:text-slate-200
                                    "
                                >
                                    {picked.length} ta tanlangan
                                </span>

                                {saved.size > 0 && (
                                    <span
                                        className="
                                            text-[11px]

                                            text-emerald-600
                                            dark:text-emerald-300
                                        "
                                    >
                                        {saved.size} ta qo‘shildi
                                    </span>
                                )}
                            </div>

                            <div
                                className="
                                    mt-1

                                    flex flex-wrap
                                    items-center gap-2

                                    text-[11px]

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                <span
                                    className="
                                        inline-flex
                                        items-center gap-1
                                    "
                                >
                                    <span
                                        className="
                                            h-1.5 w-1.5
                                            rounded-full
                                            bg-indigo-500
                                        "
                                    />

                                    {mainCount} ta asosiy
                                </span>

                                <span
                                    className="
                                        inline-flex
                                        items-center gap-1
                                    "
                                >
                                    <span
                                        className="
                                            h-1.5 w-1.5
                                            rounded-full
                                            bg-amber-400
                                        "
                                    />

                                    {bonuses} ta bonus
                                </span>
                            </div>
                        </div>


                        {/* =================================
                            UNKNOWN REQUEST
                        ================================= */}

                        {unknown ? (
                            <button
                                type="button"
                                className={`
                                    ${btn}
                                    w-full sm:w-auto
                                `}
                                onClick={() =>
                                    finish(true)
                                }
                            >
                                <RefreshCw size={15} />

                                Rejani yangilash
                            </button>
                        ) : (
                            <button
                                type="button"
                                className={`
                                    ${primary}

                                    min-h-10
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

                                        Saqlanmoqda ({progress})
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
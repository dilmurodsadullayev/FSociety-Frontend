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
    Pencil,
    Send,
    Rocket,
    Ban,
    Save,
    X,
    Loader2,
} from "lucide-react";

import { siteToast } from "../../ui/AuthToast";

import MentorActionConfirmation
    from "../../ui/MentorActionConfirmation";

import DailyStudentPicker
    from "./DailyStudentPicker";

import {
    updateDailyPlan,
    publishDailyPlan,
    cancelDailyPlan,
    selectMentorMutation,
    clearMentorMutation,
    fetchMentorPlan,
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
    py-2

    text-sm
    font-semibold

    focus-visible:ring-2
    focus-visible:ring-indigo-500

    [&_svg]:shrink-0

    hover:border-indigo-400

    disabled:opacity-50
`;

const primary = `
    ${btn}

    bg-gradient-to-r
    from-indigo-600
    to-violet-700

    text-white
`;

const danger = `
    ${btn}

    bg-rose-500/10

    text-rose-800
    dark:text-rose-300
`;


// =========================================================
// FORM FIELD STYLES
// =========================================================

const field = `
    mt-1

    block

    w-full
    min-w-0

    rounded-xl

    border
    border-slate-400/40

    bg-slate-50

    p-3

    focus:ring-2
    focus:ring-indigo-400

    dark:bg-slate-950
    dark:[color-scheme:dark]
`;


// =========================================================
// PUBLISH CONFIRMATION CONFIG
// =========================================================

const publishConfig = {
    caption: "FSOCIETY / MENTOR",

    itemLabel: "KUNLIK REJA",

    confirmTitle: "Rejani e’lon qilasizmi?",

    description:
        "E’lon qilingach, rejani tahrirlab bo‘lmaydi. " +
        "Sana va o‘quvchilarni tekshiring.",

    icon: Rocket,

    iconClass: `
        bg-emerald-500/10

        text-emerald-700
        dark:text-emerald-400
    `,

    accentClass: "bg-emerald-500",

    buttonClass: `
        bg-emerald-700
        text-white

        hover:bg-emerald-800
    `,

    buttonLabel: "Ha, e’lon qilish",

    cancelLabel: "Ortga",
};


// =========================================================
// CANCEL CONFIRMATION CONFIG
// =========================================================

const cancelConfig = {
    ...publishConfig,

    confirmTitle: "Rejani bekor qilasizmi?",

    description:
        "Bekor qilingach, o‘quvchilar bu rejani ko‘rmaydi.",

    icon: Ban,

    iconClass: `
        bg-rose-500/10

        text-rose-700
        dark:text-rose-300
    `,

    accentClass: "bg-rose-500",

    buttonClass: `
        bg-rose-700
        text-white

        hover:bg-rose-800
    `,

    buttonLabel: "Ha, bekor qilish",
};


// =========================================================
// SUCCESS MESSAGES
// =========================================================

const success = {
    edit: "Reja saqlandi.",

    publish: "Reja e’lon qilindi.",

    cancel: "Reja bekor qilindi.",
};


// =========================================================
// UZBEK MONTHS
// =========================================================

const months = [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
];


// =========================================================
// CURRENT DATE — ASIA / TASHKENT
// =========================================================

function today() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Tashkent",

        year: "numeric",

        month: "2-digit",

        day: "2-digit",
    }).formatToParts(new Date());

    return ["year", "month", "day"]
        .map(
            (key) =>
                parts.find(
                    (part) => part.type === key
                ).value
        )
        .join("-");
}


// =========================================================
// EDIT PLAN MODAL
// =========================================================

function EditModal({
    busy,
    close,
    submit,
    error,
    children,
}) {
    const ref = useRef(null);

    // =====================================================
    // MODAL LIFECYCLE
    // =====================================================

    useEffect(() => {
        const element = ref.current;

        const previous = document.activeElement;

        const overflow =
            document.body.style.overflow;

        element.showModal();

        document.body.style.overflow = "hidden";

        element
            .querySelector("input[name=title]")
            ?.focus({
                preventScroll: true,
            });

        return () => {
            if (element.open) {
                element.close();
            }

            document.body.style.overflow = overflow;

            if (previous?.isConnected) {
                previous.focus({
                    preventScroll: true,
                });
            }
        };
    }, []);

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <dialog
            ref={ref}
            aria-label="Rejani tahrirlash"
            aria-busy={busy}
            onCancel={(event) => {
                event.preventDefault();

                close();
            }}
            className="
                fixed
                inset-0

                m-auto

                max-h-[92vh]
                supports-[height:100dvh]:max-h-[92dvh]

                w-[calc(100%_-_1.5rem)]
                max-w-2xl

                overflow-auto
                overscroll-contain

                rounded-2xl

                border
                border-slate-200

                bg-white
                p-0

                text-sm
                text-slate-900

                shadow-2xl

                [overflow-wrap:anywhere]

                backdrop:bg-slate-950/70
                backdrop:backdrop-blur-sm

                dark:border-white/10
                dark:bg-[#141c28]
                dark:text-slate-100
            "
        >
            <form
                onSubmit={submit}
                className="
                    flex

                    max-h-[inherit]
                    min-w-0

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
                    {/* HEADER                            */}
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
                            sm:p-4
                        "
                    >
                        <Pencil
                            size={20}
                            className="
                                shrink-0

                                text-indigo-600
                                dark:text-indigo-300
                            "
                        />

                        <h2
                            className="
                                min-w-0
                                flex-1

                                text-base
                                font-bold

                                sm:text-lg
                            "
                        >
                            Rejani tahrirlash
                        </h2>

                        <button
                            type="button"
                            aria-label="Yopish"
                            disabled={busy}
                            className={btn}
                            onClick={close}
                        >
                            <X size={18} />
                        </button>
                    </header>

                    {/* ================================= */}
                    {/* FORM BODY                         */}
                    {/* ================================= */}

                    <fieldset
                        disabled={busy}
                        className="
                            min-w-0
                            space-y-4

                            p-3
                            sm:p-5
                        "
                    >
                        {children}
                    </fieldset>
                </div>

                {/* ===================================== */}
                {/* MODAL FOOTER                          */}
                {/* ===================================== */}

                <footer
                    className="
                        shrink-0

                        border-t
                        border-slate-400/20

                        bg-slate-50

                        p-3

                        dark:bg-[#101720]
                    "
                >
                    {/* ERROR */}

                    {error && (
                        <p
                            role="alert"
                            className="
                                mb-2

                                max-h-[16vh]

                                overflow-auto

                                text-rose-700
                                dark:text-rose-300
                            "
                        >
                            {error}
                        </p>
                    )}

                    {/* ACTION BUTTONS */}

                    <div
                        className="
                            grid
                            gap-2

                            min-[460px]:grid-cols-2
                        "
                    >
                        <button
                            type="button"
                            className={btn}
                            disabled={busy}
                            onClick={close}
                        >
                            Saqlamasdan yopish
                        </button>

                        <button
                            type="submit"
                            disabled={busy}
                            className={primary}
                        >
                            {busy ? (
                                <>
                                    <Loader2
                                        size={16}
                                        className="
                                            motion-safe:animate-spin
                                        "
                                    />

                                    Kuting…
                                </>
                            ) : (
                                <>
                                    <Save size={16} />

                                    O‘zgarishlarni saqlash
                                </>
                            )}
                        </button>
                    </div>
                </footer>
            </form>
        </dialog>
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

    // =====================================================
    // REDUX
    // =====================================================

    const mutation = useSelector(
        selectMentorMutation
    );

    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [mode, setMode] = useState("");

    const [students, setStudents] = useState([]);

    const [audience, setAudience] = useState(
        plan.audience
    );

    const [error, setError] = useState("");

    // =====================================================
    // DOUBLE REQUEST PROTECTION
    // =====================================================

    const lock = useRef(false);

    // =====================================================
    // PLAN DATA
    // =====================================================

    const {
        plan_id: planId,

        items,

        status,
    } = plan;

    // =====================================================
    // PLAN STATES
    // =====================================================

    const draft = status === "draft";

    const busy =
        mutation.status === "loading";

    const edit = mode === "edit";

    const publish = mode === "publish";

    const canCancel =
        draft ||
        ["active", "scheduled"].includes(status);

    // =====================================================
    // SELECTED STUDENT COUNT
    // =====================================================

    const count =
        plan.selected_students?.length || 0;

    // =====================================================
    // MAIN ASSIGNMENT COUNT
    // =====================================================

    const main = items.filter(
        (item) => !item.is_bonus
    ).length;

    // =====================================================
    // DATE
    // =====================================================

    const [
        year,
        month,
        day,
    ] = plan.date.split("-");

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
    // OPEN MODAL
    // =====================================================

    function open(next) {
        const profiles = new Map(
            (plan.student_profiles || []).map(
                (user) => [
                    String(user.id),

                    user,
                ]
            )
        );

        setStudents(
            (plan.selected_students || []).map(
                (id) => ({
                    ...profiles.get(String(id)),

                    id: Number(id),
                })
            )
        );

        setAudience(plan.audience);

        setError("");

        setMode(next);
    }

    // =====================================================
    // CLOSE MODAL
    // =====================================================

    function close() {
        if (
            !lock.current &&
            !busy
        ) {
            setMode("");
        }
    }

    // =====================================================
    // UPDATE DAILY PLAN
    // =====================================================

    async function submit(event) {
        event.preventDefault();

        if (
            busy ||
            lock.current ||
            !edit ||
            !draft
        ) {
            return;
        }

        const form = new FormData(
            event.currentTarget
        );

        const title = String(
            form.get("title") || ""
        ).trim();

        // =================================================
        // TITLE VALIDATION
        // =================================================

        if (!title) {
            setError(
                "Reja nomini kiriting."
            );

            event.currentTarget.elements
                .namedItem("title")
                .focus();

            return;
        }

        // =================================================
        // UPDATE PAYLOAD
        // =================================================

        const action = updateDailyPlan({
            planId,

            data: {
                title,

                date: form.get("date"),

                description: form
                    .get("description")
                    .trim(),

                audience,

                selected_students:
                    audience === "all"
                        ? []
                        : students.map(
                            (student) => student.id
                        ),
            },
        });

        return run(action);
    }

    // =====================================================
    // EXECUTE MUTATION
    // =====================================================

    async function run(action) {
        if (
            busy ||
            lock.current
        ) {
            return;
        }

        lock.current = true;

        setError("");

        try {
            const result = await dispatch(action);

            // =============================================
            // SUCCESS
            // =============================================

            if (
                result.meta.requestStatus === "fulfilled"
            ) {
                siteToast.success(
                    success[mode]
                );

                setMode("");

            } else {
                // =========================================
                // UNKNOWN REQUEST RESULT
                // =========================================

                const uncertain =
                    result.meta.aborted ||

                    result.payload?.isNetworkError ||

                    result.payload?.isAborted;

                // =========================================
                // BACKEND VALIDATION ERROR
                // =========================================

                const detail = Object.values(
                    result.payload?.details || {}
                )
                    .flat()
                    .find(
                        (value) =>
                            typeof value === "string"
                    );

                const text = uncertain
                    ? "Natija noma’lum. Rejani yangilab tekshiring."

                    : detail ||
                      result.payload?.message ||
                      "Amal bajarilmadi.";

                setError(text);

                siteToast.error(text);
            }

        } finally {
            lock.current = false;
        }
    }

    // =====================================================
    // UNKNOWN REQUEST STATE
    // =====================================================

    if (
        mutation.planId === String(planId) &&

        mutation.status === "uncertain" &&

        [
            "update",
            "publish",
            "cancel",
        ].includes(mutation.operation)
    ) {
        return (
            <div role="alert">
                Natija noma’lum.{" "}

                <button
                    type="button"
                    className={btn}
                    onClick={() => {
                        setMode("");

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
            </div>
        );
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="space-y-3">
            {/* ========================================= */}
            {/* PLAN CONTENT                              */}
            {/* ========================================= */}

            {children}

            {/* ========================================= */}
            {/* PUBLISH VALIDATION MESSAGE                */}
            {/* ========================================= */}

            {draft && missing && (
                <p
                    className="
                        rounded-xl

                        bg-amber-500/10

                        p-3

                        text-amber-900
                        dark:text-amber-200
                    "
                >
                    {missing}
                </p>
            )}

            {/* ========================================= */}
            {/* ACTION BUTTONS                            */}
            {/* ========================================= */}

            {canCancel && (
                <div
                    className="
                        flex
                        flex-wrap
                        gap-2

                        border-t
                        border-slate-400/20

                        pt-3

                        [&>button]:grow
                        sm:[&>button]:grow-0
                    "
                >
                    {/* EDIT PLAN */}

                    {draft && (
                        <button
                            type="button"
                            className={btn}
                            disabled={busy}
                            onClick={() => open("edit")}
                        >
                            <Pencil size={16} />

                            Tahrirlash
                        </button>
                    )}

                    {/* PUBLISH PLAN */}

                    {draft && (
                        <button
                            type="button"
                            className={primary}
                            disabled={
                                busy || !!missing
                            }
                            onClick={() => open("publish")}
                        >
                            <Send size={16} />

                            E’lon qilish
                        </button>
                    )}

                    {/* CANCEL PLAN */}

                    <button
                        type="button"
                        className={`
                            ${danger}
                            sm:ml-auto
                        `}
                        disabled={busy}
                        onClick={() => open("cancel")}
                    >
                        <Ban size={16} />

                        Rejani bekor qilish
                    </button>
                </div>
            )}

            {/* ========================================= */}
            {/* UNIVERSAL CONFIRMATION MODAL              */}
            {/* ========================================= */}

            {(publish || mode === "cancel") && (
                <MentorActionConfirmation
                    config={
                        publish
                            ? publishConfig
                            : cancelConfig
                    }

                    itemTitle={plan.title}

                    pending={busy}

                    disabled={
                        publish
                            ? !draft || !!missing
                            : !canCancel
                    }

                    error={
                        error || (publish && missing)
                    }

                    onCancel={close}

                    onConfirm={() => {
                        // =================================
                        // PUBLISH PLAN
                        // =================================

                        if (publish) {
                            if (draft && !missing) {
                                return run(
                                    publishDailyPlan({
                                        planId,
                                    })
                                );
                            }

                        } else if (canCancel) {
                            // =============================
                            // CANCEL PLAN
                            // =============================

                            return run(
                                cancelDailyPlan({
                                    planId,
                                })
                            );
                        }
                    }}

                    details={
                        <div
                            className="
                                mt-2
                                space-y-1

                                text-xs

                                text-slate-600
                                dark:text-slate-300
                            "
                        >
                            {/* DATE */}

                            <p>
                                {Number(day)}-
                                {months[Number(month) - 1]}{" "}
                                {year}
                            </p>

                            {/* AUDIENCE */}

                            <p>
                                {plan.audience === "all"
                                    ? "Barcha o‘quvchilar"

                                    : `${count} nafar o‘quvchi`
                                }
                            </p>

                            {/* ASSIGNMENTS */}

                            <p>
                                {main} ta asosiy

                                {" · "}

                                {items.length - main} ta bonus
                            </p>
                        </div>
                    }
                />
            )}

            {/* ========================================= */}
            {/* EDIT PLAN MODAL                           */}
            {/* ========================================= */}

            {edit && draft && (
                <EditModal
                    busy={busy}
                    close={close}
                    submit={submit}
                    error={error}
                >
                    {/* ================================= */}
                    {/* TITLE AND DATE                    */}
                    {/* ================================= */}

                    <div
                        className="
                            grid
                            gap-3

                            sm:grid-cols-[minmax(0,1fr)_12rem]
                        "
                    >
                        {/* TITLE */}

                        <label className="min-w-0">
                            Reja nomi

                            <input
                                name="title"
                                className={field}
                                required
                                maxLength={180}
                                defaultValue={plan.title}
                            />
                        </label>

                        {/* DATE */}

                        <label className="min-w-0">
                            Sana

                            <input
                                name="date"
                                className={field}
                                required
                                type="date"
                                defaultValue={plan.date}
                                min={today()}
                            />
                        </label>
                    </div>

                    {/* ================================= */}
                    {/* DESCRIPTION                       */}
                    {/* ================================= */}

                    <label className="block">
                        Izoh

                        <textarea
                            name="description"
                            rows={2}
                            className={field}
                            defaultValue={
                                plan.description || ""
                            }
                        />
                    </label>

                    {/* ================================= */}
                    {/* AUDIENCE SELECTION                */}
                    {/* ================================= */}

                    <fieldset
                        className="
                            grid
                            min-w-0
                            gap-2

                            sm:grid-cols-2
                        "
                    >
                        <legend
                            className="
                                mb-2
                                font-semibold
                            "
                        >
                            Kimlar uchun?
                        </legend>

                        {["selected", "all"].map(
                            (value) => (
                                <label
                                    key={value}
                                    className={`
                                        flex
                                        cursor-pointer

                                        items-center
                                        gap-2

                                        rounded-xl

                                        border

                                        p-3

                                        ${
                                            audience === value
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
                                    <input
                                        type="radio"
                                        name="audience"
                                        checked={
                                            audience === value
                                        }
                                        onChange={() =>
                                            setAudience(value)
                                        }
                                        className="
                                            accent-indigo-600
                                        "
                                    />

                                    {value === "all"
                                        ? "Barcha o‘quvchilar"
                                        : "Tanlangan o‘quvchilar"
                                    }
                                </label>
                            )
                        )}
                    </fieldset>

                    {/* ================================= */}
                    {/* STUDENT PICKER                    */}
                    {/* ================================= */}

                    {audience === "selected" ? (
                        <DailyStudentPicker
                            selected={students}
                            onChange={setStudents}
                        />

                    ) : (
                        students.length > 0 && (
                            <p>
                                Saqlasangiz, individual
                                tanlov tozalanadi.
                            </p>
                        )
                    )}
                </EditModal>
            )}
        </div>
    );
}
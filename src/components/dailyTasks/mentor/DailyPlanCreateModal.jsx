import React, {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    CalendarPlus,
    Loader2,
    Save,
    Users,
    UserCheck,
    X,
} from "lucide-react";

import { siteToast } from "../../ui/AuthToast";

import DailyStudentPicker from "./DailyStudentPicker";


// =========================================================
// SHARED FORM FIELD STYLES
// =========================================================

const field = `
    mt-1

    block

    min-h-11
    w-full
    min-w-0
    max-w-full

    rounded-xl

    border
    border-slate-300

    bg-slate-50

    px-3
    py-2

    text-base
    font-normal

    focus:border-indigo-500
    focus:ring-2
    focus:ring-indigo-500/20

    dark:border-white/15
    dark:bg-slate-950/50
    dark:[color-scheme:dark]

    sm:text-sm
`;


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const button = `
    inline-flex

    min-h-11
    min-w-0

    items-center
    justify-center
    gap-2

    rounded-xl

    px-3
    py-2

    font-semibold

    focus-visible:ring-2
    focus-visible:ring-indigo-400

    disabled:opacity-50
`;


// =========================================================
// AUDIENCE OPTIONS
// =========================================================

const choices = [
    [
        "selected",
        "Tanlangan o‘quvchilar",
        UserCheck,
    ],

    [
        "all",
        "Barcha o‘quvchilar",
        Users,
    ],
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
// DAILY PLAN CREATE MODAL
// =========================================================

export default function DailyPlanCreateModal({
    saving,
    uncertain,
    error,
    onSave,
    onClose,
}) {
    // =====================================================
    // REFS
    // =====================================================

    const dialog = useRef(null);

    const titleInput = useRef(null);

    // =====================================================
    // ACCESSIBILITY
    // =====================================================

    const heading = useId();

    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [title, setTitle] = useState("");

    const [students, setStudents] = useState([]);

    const [audience, setAudience] = useState(
        "selected"
    );

    const [validation, setValidation] = useState("");

    // =====================================================
    // DERIVED STATE
    // =====================================================

    const selected =
        audience === "selected";

    const minimum = today();

    // =====================================================
    // MODAL LIFECYCLE
    // =====================================================

    useEffect(() => {
        const element = dialog.current;

        const previous = document.activeElement;

        const overflow =
            document.body.style.overflow;

        // =================================================
        // OPEN NATIVE MODAL
        // =================================================

        element.showModal();

        // =================================================
        // LOCK BACKGROUND SCROLL
        // =================================================

        document.body.style.overflow = "hidden";

        // =================================================
        // AUTO FOCUS
        // =================================================

        titleInput.current.focus({
            preventScroll: true,
        });

        // =================================================
        // CLEANUP
        // =================================================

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
    // SUBMIT DAILY PLAN
    // =====================================================

    function submit(event) {
        event.preventDefault();

        // =================================================
        // REQUEST PROTECTION
        // =================================================

        if (
            saving ||
            uncertain
        ) {
            return;
        }

        const form = new FormData(
            event.currentTarget
        );

        const date = form.get("date");

        // =================================================
        // VALIDATION
        // =================================================

        if (
            !title.trim() ||
            !date ||
            date < today()
        ) {
            const missing = !title.trim();

            const message = missing
                ? "Reja nomini kiriting."
                : "Bugungi yoki keyingi sanani tanlang.";

            setValidation(message);

            siteToast.error(message);

            const target = missing
                ? titleInput.current
                : event.currentTarget.elements.namedItem(
                    "date"
                );

            target.focus();

            return;
        }

        setValidation("");

        // =================================================
        // CREATE PAYLOAD
        // =================================================

        onSave({
            title: title.trim(),

            date,

            description: form
                .get("description")
                .trim(),

            audience,

            ...(selected && students.length
                ? {
                    selected_students: students.map(
                        (user) => user.id
                    ),
                }
                : {}),
        });
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <dialog
            ref={dialog}
            aria-labelledby={heading}
            aria-busy={saving}
            onCancel={(event) => {
                event.preventDefault();

                if (!saving) {
                    onClose();
                }
            }}
            onClick={(event) => {
                // =========================================
                // BACKDROP CLICK
                // =========================================

                if (
                    saving ||
                    event.target !== event.currentTarget
                ) {
                    return;
                }

                const rect =
                    event.currentTarget.getBoundingClientRect();

                if (
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom
                ) {
                    onClose();
                }
            }}
            className="
                fixed
                inset-0

                m-auto

                w-[calc(100%_-_1.5rem)]
                max-w-2xl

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
                dark:bg-[#141c28]
                dark:text-slate-100

                [overflow-wrap:anywhere]
            "
        >
            {/* ========================================= */}
            {/* CREATE FORM                               */}
            {/* ========================================= */}

            <form
                noValidate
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
                    {/* MODAL HEADER                      */}
                    {/* ================================= */}

                    <header
                        className="
                            flex
                            items-center
                            gap-2

                            border-b
                            border-slate-400/20

                            bg-gradient-to-r
                            from-indigo-500/10
                            to-cyan-500/5

                            p-3

                            sm:gap-3
                            sm:p-4
                        "
                    >
                        {/* HEADER ICON */}

                        <CalendarPlus
                            size={42}
                            aria-hidden="true"
                            className="
                                shrink-0

                                rounded-xl

                                bg-indigo-500/10

                                p-2.5

                                text-indigo-700
                                dark:text-indigo-300
                            "
                        />

                        {/* HEADER TITLE */}

                        <div className="min-w-0 flex-1">
                            <p
                                className="
                                    font-mono

                                    text-[10px]
                                    tracking-wider

                                    text-cyan-800
                                    dark:text-cyan-300
                                "
                            >
                                FSOCIETY / MENTOR
                            </p>

                            <h2
                                id={heading}
                                className="
                                    text-base
                                    font-bold

                                    sm:text-xl
                                "
                            >
                                Yangi kunlik reja
                            </h2>
                        </div>

                        {/* CLOSE BUTTON */}

                        <button
                            type="button"
                            aria-label="Modalni yopish"
                            disabled={saving}
                            onClick={onClose}
                            className="
                                grid

                                h-11
                                w-11
                                shrink-0

                                place-items-center

                                rounded-xl

                                hover:bg-slate-400/15
                            "
                        >
                            <X size={19} />
                        </button>
                    </header>

                    {/* ================================= */}
                    {/* FORM CONTENT                      */}
                    {/* ================================= */}

                    <fieldset
                        disabled={saving || uncertain}
                        className="
                            min-w-0
                            space-y-4

                            p-3
                            sm:p-5
                        "
                    >
                        {/* ============================= */}
                        {/* TITLE AND DATE                */}
                        {/* ============================= */}

                        <div
                            className="
                                grid
                                grid-cols-1
                                gap-3

                                sm:grid-cols-[minmax(0,1fr)_12rem]
                            "
                        >
                            {/* PLAN TITLE */}

                            <label
                                className="
                                    min-w-0
                                    font-medium
                                "
                            >
                                <span
                                    className="
                                        flex
                                        justify-between
                                        gap-2
                                    "
                                >
                                    Reja nomi

                                    {/* CHARACTER COUNTER */}

                                    <span
                                        aria-hidden="true"
                                        className="
                                            text-xs

                                            text-slate-500
                                            dark:text-slate-400
                                        "
                                    >
                                        {title.length}/180
                                    </span>
                                </span>

                                <input
                                    ref={titleInput}
                                    className={field}
                                    name="title"
                                    required
                                    maxLength={180}
                                    value={title}
                                    onChange={(event) => {
                                        setTitle(
                                            event.target.value
                                        );

                                        setValidation("");
                                    }}
                                    placeholder="Python — funksiyalar"
                                />
                            </label>

                            {/* PLAN DATE */}

                            <label
                                className="
                                    min-w-0
                                    font-medium
                                "
                            >
                                Sana

                                <input
                                    className={field}
                                    name="date"
                                    type="date"
                                    required
                                    defaultValue={minimum}
                                    min={minimum}
                                    onChange={() =>
                                        setValidation("")
                                    }
                                />
                            </label>
                        </div>

                        {/* ============================= */}
                        {/* DESCRIPTION                   */}
                        {/* ============================= */}

                        <label
                            className="
                                block
                                font-medium
                            "
                        >
                            Izoh (ixtiyoriy)

                            <textarea
                                className={field}
                                name="description"
                                rows={2}
                                placeholder="Bugun nimalarni mashq qilamiz?"
                            />
                        </label>

                        {/* ============================= */}
                        {/* AUDIENCE                      */}
                        {/* ============================= */}

                        <fieldset className="min-w-0">
                            <legend
                                className="
                                    mb-2
                                    font-semibold
                                "
                            >
                                Kimlar uchun?
                            </legend>

                            <div
                                className="
                                    grid
                                    grid-cols-1
                                    gap-2

                                    sm:grid-cols-2
                                "
                            >
                                {choices.map(
                                    ([value, label, Icon]) => (
                                        <label
                                            key={value}
                                            className={`
                                                flex

                                                min-h-12
                                                min-w-0

                                                cursor-pointer

                                                items-center
                                                gap-2

                                                rounded-xl

                                                border

                                                px-3
                                                py-2

                                                ${
                                                    audience === value
                                                        ? `
                                                            border-indigo-500
                                                            bg-indigo-50

                                                            dark:bg-indigo-500/15
                                                        `
                                                        : `
                                                            border-slate-300

                                                            dark:border-white/15
                                                        `
                                                }
                                            `}
                                        >
                                            {/* RADIO INPUT */}

                                            <input
                                                type="radio"
                                                name="audience"
                                                value={value}
                                                checked={
                                                    audience === value
                                                }
                                                onChange={() =>
                                                    setAudience(value)
                                                }
                                                className="
                                                    shrink-0
                                                    accent-indigo-600
                                                "
                                            />

                                            {/* AUDIENCE ICON */}

                                            <Icon
                                                size={17}
                                                aria-hidden="true"
                                                className="shrink-0"
                                            />

                                            {label}
                                        </label>
                                    )
                                )}
                            </div>
                        </fieldset>

                        {/* ============================= */}
                        {/* STUDENT PICKER                */}
                        {/* ============================= */}

                        {selected && (
                            <DailyStudentPicker
                                selected={students}
                                onChange={setStudents}
                            />
                        )}

                        {/* ============================= */}
                        {/* AUDIENCE INFORMATION          */}
                        {/* ============================= */}

                        <p
                            className="
                                text-xs
                                leading-5

                                text-slate-600
                                dark:text-slate-300
                            "
                        >
                            {!selected
                                ? "E’lon qilingach, reja barcha o‘quvchilarga ko‘rinadi."

                                : students.length
                                    ? "E’lon qilingach, rejani faqat tanlangan o‘quvchilar ko‘radi."

                                    : "O‘quvchilarni qoralama saqlangandan keyin ham tanlashingiz mumkin."
                            }
                        </p>
                    </fieldset>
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

                        p-3

                        dark:bg-[#101720]

                        sm:p-4
                    "
                >
                    {/* ================================= */}
                    {/* VALIDATION / API ERROR            */}
                    {/* ================================= */}

                    {(validation || error) && (
                        <p
                            role="alert"
                            className="
                                mb-2

                                text-rose-700
                                dark:text-rose-300
                            "
                        >
                            {validation || error}
                        </p>
                    )}

                    {/* ================================= */}
                    {/* ACTION BUTTONS                    */}
                    {/* ================================= */}

                    <div
                        className="
                            grid
                            gap-2

                            min-[420px]:grid-cols-[1fr_1.5fr]
                        "
                    >
                        {/* CLOSE MODAL */}

                        <button
                            type="button"
                            disabled={saving}
                            onClick={onClose}
                            className={`
                                ${button}

                                border
                                border-slate-400/40

                                hover:bg-slate-400/10
                            `}
                        >
                            Yopish
                        </button>

                        {/* SAVE DRAFT */}

                        <button
                            type="submit"
                            disabled={
                                saving || uncertain
                            }
                            className={`
                                ${button}

                                bg-gradient-to-r
                                from-indigo-600
                                to-violet-700

                                text-white
                            `}
                        >
                            {saving ? (
                                <>
                                    <Loader2
                                        size={17}
                                        className="
                                            motion-safe:animate-spin
                                        "
                                    />

                                    Saqlanmoqda…
                                </>
                            ) : (
                                <>
                                    <Save size={17} />

                                    Qoralamani saqlash
                                </>
                            )}
                        </button>
                    </div>
                </footer>
            </form>
        </dialog>
    );
}
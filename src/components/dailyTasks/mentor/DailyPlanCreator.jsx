import DailyStudentPicker from "./DailyStudentPicker";
import React, {
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    Plus,
} from "lucide-react";

import {
    createDailyPlan,
    clearMentorMutation,
    selectMentorMutation,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// STYLES
// =========================================================

const primary = `
    inline-flex
    items-center
    justify-center
    gap-2
    rounded-xl
    bg-gradient-to-r
    from-cyan-700
    to-indigo-600
    px-4
    py-3
    font-semibold
    text-white
    disabled:opacity-50
`;

const field = `
    mt-1
    block
    w-full
    rounded-xl
    border
    border-slate-300
    bg-white
    p-3
    focus:border-cyan-500
    dark:border-white/20
    dark:bg-slate-950
    dark:[color-scheme:dark]
`;


// =========================================================
// CURRENT DATE — ASIA/TASHKENT
// =========================================================

function today() {

    const parts = new Intl.DateTimeFormat(
        "en-CA",
        {
            timeZone: "Asia/Tashkent",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }
    ).formatToParts(new Date());

    const get = type =>
        parts.find(
            part => part.type === type
        ).value;

    return [
        get("year"),
        get("month"),
        get("day"),
    ].join("-");
}


// =========================================================
// DAILY PLAN CREATOR
// =========================================================

export default function DailyPlanCreator() {

    const dispatch = useDispatch();

    const mutation = useSelector(
        selectMentorMutation
    );


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [students, setStudents] = useState([]);
    const [open, setOpen] = useState(false);

    const [title, setTitle] = useState("");

    const [audience, setAudience] = useState(
        "selected"
    );


    // =====================================================
    // MUTATION STATE
    // =====================================================

    const saving =
        mutation.status === "loading";

    const creating =
        mutation.operation === "create";

    const saved =
        creating &&
        mutation.status === "succeeded";

    const uncertain =
        creating &&
        mutation.status === "uncertain";

    const error =
        creating &&
        mutation.error;


    // =====================================================
    // OPEN NEW PLAN FORM
    // =====================================================

    function begin() {

        dispatch(
            clearMentorMutation()
        );

        setTitle("");

        setAudience("selected");

        setStudents([]);
        setOpen(true);
    }


    // =====================================================
    // CREATE DAILY PLAN
    // =====================================================

    function submit(event) {

        event.preventDefault();

        if (
            !title.trim() ||
            saving ||
            uncertain ||
            saved
        ) {
            return;
        }

        const form = new FormData(
            event.currentTarget
        );

        dispatch(
            createDailyPlan({

                title: title.trim(),

                date: form.get("date"),

                description:
                    form.get("description").trim(),

                audience,

            ...(audience === "selected" && students.length
                ? {
                    selected_students: students.map(
                        user => user.id
                    )
                }
                : {}),
        })
        );
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <section
            className="
                rounded-2xl
                border
                border-cyan-500/30
                bg-white
                p-5
                text-sm
                shadow-sm
                dark:bg-slate-900
            "
        >

            {/* ========================================= */}
            {/* SUCCESS MESSAGE                           */}
            {/* ========================================= */}

            {saved && (

                <p
                    role="status"
                    className="
                        mb-3
                        break-words
                        text-emerald-700
                        dark:text-emerald-300
                    "
                >
                    «{mutation.data.title}» qoralama
                    sifatida saqlandi.
                    O‘quvchilarga hali ko‘rinmaydi.
                </p>

            )}


            {/* ========================================= */}
            {/* UNCERTAIN REQUEST                         */}
            {/* ========================================= */}

            {uncertain && (

                <p
                    role="alert"
                    className="
                        mb-3
                        text-amber-700
                        dark:text-amber-300
                    "
                >
                    Saqlanganini tasdiqlay olmadik.
                    Pastdagi “Yangilash” tugmasini bosib,
                    rejalarni tekshiring.
                    Qayta yaratish nusxa hosil qilishi mumkin.
                </p>

            )}


            {/* ========================================= */}
            {/* CREATE BUTTON                             */}
            {/* ========================================= */}

            {!open || saved ? (

                <button
                    type="button"
                    className={primary}
                    disabled={saving}
                    onClick={begin}
                >

                    <Plus size={18} />

                    Yangi reja

                </button>

            ) : (

                <form onSubmit={submit}>

                    <fieldset
                        disabled={saving}
                        className="
                            min-w-0
                            space-y-4
                        "
                    >

                        <legend
                            className="
                                text-lg
                                font-bold
                            "
                        >
                            Yangi kunlik reja
                        </legend>


                        {/* ================================= */}
                        {/* TITLE AND DATE                   */}
                        {/* ================================= */}

                        <div
                            className="
                                grid
                                gap-4
                                sm:grid-cols-3
                            "
                        >

                            <label
                                className="
                                    min-w-0
                                    sm:col-span-2
                                "
                            >

                                Reja nomi

                                <input
                                    className={field}
                                    name="title"
                                    required
                                    maxLength={180}
                                    value={title}
                                    onChange={event =>
                                        setTitle(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Python — if, elif, else"
                                />

                            </label>


                            <label className="min-w-0">

                                Sana

                                <input
                                    className={field}
                                    name="date"
                                    type="date"
                                    required
                                    defaultValue={today()}
                                    min={today()}
                                />

                            </label>

                        </div>


                        {/* ================================= */}
                        {/* DESCRIPTION                      */}
                        {/* ================================= */}

                        <label className="block">

                            Izoh (ixtiyoriy)

                            <textarea
                                className={field}
                                name="description"
                                rows={3}
                            />

                        </label>


                        {/* ================================= */}
                        {/* AUDIENCE                         */}
                        {/* ================================= */}

                        <label className="block">

                            Kimlar uchun?

                            <select
                                className={field}
                                value={audience}
                                onChange={event => {

                                    setStudents([]);

                                    setAudience(
                                        event.target.value
                                    );
                                }
                                }
                            >

                                <option value="selected">
                                    Tanlangan o‘quvchilar
                                </option>

                                <option value="all">
                                    Barcha o‘quvchilar
                                </option>

                            </select>

                        </label>

                        {audience === "selected" && (

                            <DailyStudentPicker
                                selected={students}
                                onChange={setStudents}
                            />

                        )}


                        {/* ================================= */}
                        {/* AUDIENCE INFORMATION             */}
                        {/* ================================= */}

                        <p
                            className="
                                text-slate-600
                                dark:text-slate-300
                            "
                        >

                            {audience === "selected"

                                ? "E’lon qilishdan oldin o‘quvchilarni tanlash kerak."

                                : "E’lon qilingach, reja barcha o‘quvchilarga ko‘rinadi."
                            }

                        </p>


                        {/* ================================= */}
                        {/* VALIDATION ERROR                 */}
                        {/* ================================= */}

                        {error && !uncertain && (

                            <p
                                role="alert"
                                className="
                                    text-rose-700
                                    dark:text-rose-300
                                "
                            >
                                {error.message}
                            </p>

                        )}


                        {/* ================================= */}
                        {/* ACTION BUTTONS                   */}
                        {/* ================================= */}

                        <div
                            className="
                                flex
                                flex-wrap
                                items-center
                                gap-4
                            "
                        >

                            <button
                                className={primary}
                                disabled={
                                    !title.trim() ||
                                    uncertain
                                }
                                type="submit"
                            >

                                {saving
                                    ? "Saqlanmoqda…"
                                    : "Qoralamani saqlash"
                                }

                            </button>


                            <button
                                type="button"
                                onClick={() =>
                                    setOpen(false)
                                }
                            >
                                Yopish
                            </button>

                        </div>

                    </fieldset>

                </form>

            )}

        </section>
    );
}
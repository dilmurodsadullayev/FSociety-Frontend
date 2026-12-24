import React, {
    useRef,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    Plus,
    RefreshCw,
} from "lucide-react";

import { siteToast } from "../../ui/AuthToast";

import {
    createDailyPlan,
    clearMentorMutation,
    selectMentorMutation,
    fetchMentorPlans,
    selectMentorPlans,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";

import DailyPlanCreateModal from "./DailyPlanCreateModal";


// =========================================================
// NETWORK WARNING
// =========================================================

const warning =
    "Saqlanganini tasdiqlay olmadik. " +
    "Qayta yaratishdan oldin ro‘yxatni tekshiring.";


// =========================================================
// BACKEND VALIDATION FIELDS
// =========================================================

const fields = [
    "title",
    "date",
    "description",
    "audience",
    "selected_students",
    "non_field_errors",
];


// =========================================================
// DAILY PLAN CREATOR
// =========================================================

export default function DailyPlanCreator() {
    const dispatch = useDispatch();

    // =====================================================
    // REDUX
    // =====================================================

    const mutation = useSelector(
        selectMentorMutation
    );

    const list = useSelector(
        selectMentorPlans
    );

    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [open, setOpen] = useState(false);

    const [error, setError] = useState("");

    // =====================================================
    // DOUBLE REQUEST PROTECTION
    // =====================================================

    const lock = useRef(false);

    // =====================================================
    // REQUEST STATUS
    // =====================================================

    const saving =
        mutation.status === "loading";

    const uncertain =
        mutation.operation === "create" &&
        mutation.status === "uncertain";

    // =====================================================
    // CLOSE MODAL
    // =====================================================

    function close() {
        if (
            !lock.current &&
            !saving
        ) {
            setOpen(false);
        }
    }

    // =====================================================
    // OPEN MODAL OR REFRESH UNKNOWN RESULT
    // =====================================================

    async function begin() {
        if (
            lock.current ||
            saving
        ) {
            return;
        }

        // =================================================
        // UNKNOWN REQUEST RESULT
        // =================================================

        if (uncertain) {
            lock.current = true;

            try {
                const result = await dispatch(
                    fetchMentorPlans(
                        list.params || {
                            page: 1,
                        }
                    )
                );

                if (
                    fetchMentorPlans.fulfilled.match(
                        result
                    )
                ) {
                    dispatch(
                        clearMentorMutation()
                    );

                    siteToast.success(
                        "Ro‘yxat yangilandi. Qoralama borligini tekshiring."
                    );

                } else {
                    siteToast.error(
                        "Ro‘yxatni yangilab bo‘lmadi. Qayta urinib ko‘ring."
                    );
                }

            } finally {
                lock.current = false;
            }

            return;
        }

        // =================================================
        // OPEN CREATE MODAL
        // =================================================

        setError("");

        setOpen(true);
    }

    // =====================================================
    // CREATE DAILY PLAN
    // =====================================================

    async function save(payload) {
        if (
            lock.current ||
            saving ||
            uncertain
        ) {
            return;
        }

        lock.current = true;

        setError("");

        try {
            const result = await dispatch(
                createDailyPlan(payload)
            );

            // =============================================
            // SUCCESS
            // =============================================

            if (
                createDailyPlan.fulfilled.match(
                    result
                )
            ) {
                setOpen(false);

                siteToast.success(
                    "Qoralama saqlandi. Rejani ochib, topshiriq qo‘shishingiz mumkin."
                );

                return;
            }

            // =============================================
            // BACKEND VALIDATION ERRORS
            // =============================================

            const data = result.payload;

            const detail = fields
                .map(
                    (key) => data?.details?.[key]
                )
                .flat()
                .find(
                    (value) =>
                        typeof value === "string" &&
                        value.trim()
                );

            // =============================================
            // ERROR MESSAGE
            // =============================================

            const message =
                data?.isNetworkError ||
                data?.isAborted ||
                result.meta.aborted

                    ? warning

                    : detail ||
                      data?.message ||
                      "Rejani saqlab bo‘lmadi. Qayta urinib ko‘ring.";

            setError(message);

            siteToast.error(message);

        } finally {
            lock.current = false;
        }
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                w-full
                min-w-0

                text-sm

                sm:w-auto
                sm:max-w-xs
            "
        >
            {/* ========================================= */}
            {/* CREATE PLAN BUTTON                        */}
            {/* ========================================= */}

            <button
                type="button"
                aria-haspopup={
                    uncertain
                        ? undefined
                        : "dialog"
                }
                disabled={
                    saving ||
                    (
                        uncertain &&
                        list.status === "loading"
                    )
                }
                onClick={begin}
                className="
                    inline-flex

                    min-h-11
                    w-full

                    items-center
                    justify-center
                    gap-2

                    rounded-xl

                    bg-gradient-to-r
                    from-indigo-600
                    to-violet-700

                    px-4
                    py-2

                    font-semibold
                    text-white

                    shadow-md
                    shadow-indigo-950/20

                    hover:brightness-110

                    focus-visible:ring-2
                    focus-visible:ring-indigo-400

                    disabled:opacity-50

                    sm:w-auto
                "
            >
                {uncertain ? (
                    <>
                        <RefreshCw size={17} />

                        Ro‘yxatni yangilash
                    </>
                ) : (
                    <>
                        <Plus size={18} />

                        Yangi reja
                    </>
                )}
            </button>

            {/* ========================================= */}
            {/* UNKNOWN REQUEST WARNING                   */}
            {/* ========================================= */}

            {!open && uncertain && (
                <p
                    role="alert"
                    className="
                        mt-2

                        text-xs

                        text-amber-900
                        dark:text-amber-300
                    "
                >
                    {warning}
                </p>
            )}

            {/* ========================================= */}
            {/* CREATE PLAN MODAL                         */}
            {/* ========================================= */}

            {open && (
                <DailyPlanCreateModal
                    saving={saving}
                    uncertain={uncertain}
                    error={error}
                    onSave={save}
                    onClose={close}
                />
            )}
        </div>
    );
}
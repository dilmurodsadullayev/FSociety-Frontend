import {
    useEffect,
    useState,
} from "react";

import { useStore } from "react-redux";

import {
    fetchDailyHome,
    selectDailyHome,
} from "../../features/dailyTasks/studentDailyTasksSlice";


// =========================================================
// TIME CONSTANTS
// =========================================================

const minute = 60000;

const day = 1440 * minute;

const tashkent = 300 * minute;


// =========================================================
// TASK DEADLINE CALCULATOR
// =========================================================

export function taskTiming(plan, now) {

    // Assignment deadline

    const deadline = Date.parse(
        plan.next_item?.deadline
    );


    // End of the daily plan

    const midnight =
        Date.parse(
            plan.date + "T00:00:00+05:00"
        ) + day;


    // Validate deadline

    const hasDeadline =
        Number.isFinite(deadline);


    // Determine which deadline comes first

    const dayEndsFirst =
        !hasDeadline ||
        midnight < deadline;


    // Effective deadline

    const end = dayEndsFirst
        ? midnight
        : deadline;


    // Invalid date protection

    if (!Number.isFinite(end)) {
        return {
            expired: false,
        };
    }


    // Expired deadline

    if (end <= now) {
        return {
            expired: true,
        };
    }


    // =====================================================
    // REMAINING TIME
    // =====================================================

    const left = end - now;

    const mins = Math.floor(
        left / minute
    );

    const hours = Math.floor(
        mins / 60
    );


    // =====================================================
    // FORMAT DURATION
    // =====================================================

    const duration = mins === 0
        ? "1 daqiqadan kam"
        : [
            hours && hours + " soat",

            mins % 60 &&
                (mins % 60) + " daqiqa",
        ]
            .filter(Boolean)
            .join(" ");


    // =====================================================
    // RETURN TIME INFORMATION
    // =====================================================

    return {
        expired: false,

        urgent: left <= 30 * minute,

        label:
            (
                dayEndsFirst
                    ? "Kun yakunigacha "
                    : "Muddatgacha "
            ) + duration,
    };
}


// =========================================================
// HOME DAILY TASKS CLOCK
// =========================================================

export default function useDailyHomeClock(
    owner,
    data,
) {
    const store = useStore();

    const [now, setNow] = useState(
        Date.now
    );


    // =====================================================
    // CLOCK CONTROLLER
    // =====================================================

    useEffect(() => {

        if (
            !owner ||
            !Array.isArray(data)
        ) {
            return;
        }


        // Current timestamp

        const start = Date.now();


        // Next midnight in Asia/Tashkent

        const midnight =
            (
                Math.floor(
                    (start + tashkent) / day
                ) + 1
            ) * day - tashkent;


        // Earliest refresh boundary

        let boundary = midnight;

        let timer;


        // =================================================
        // FIND NEAREST DEADLINE
        // =================================================

        for (const plan of data) {

            const end = Date.parse(
                plan.next_item?.deadline
            );

            if (
                end > start &&
                end < boundary
            ) {
                boundary = end;
            }
        }


        // =================================================
        // CLOCK TICK
        // =================================================

        function tick() {

            clearTimeout(timer);

            const time = Date.now();

            setNow(time);


            // =============================================
            // DEADLINE OR NEW DAY
            // =============================================

            if (time >= boundary) {

                const state = store.getState();

                const home = selectDailyHome(
                    state
                );


                // Prevent duplicate requests

                if (
                    state.studentDailyTasks.ownerId === owner &&
                    home.data === data &&
                    home.status === "succeeded"
                ) {
                    store.dispatch(
                        fetchDailyHome()
                    );
                }

                return;
            }


            // =============================================
            // SCHEDULE NEXT TICK
            // =============================================

            const delay = data.length
                ? Math.min(
                    30000,
                    boundary - time
                )
                : boundary - time;

            timer = setTimeout(
                tick,
                delay
            );
        }


        // =================================================
        // START CLOCK
        // =================================================

        tick();


        // Refresh when returning to the browser

        window.addEventListener(
            "focus",
            tick
        );


        // =================================================
        // CLEANUP
        // =================================================

        return () => {

            clearTimeout(timer);

            window.removeEventListener(
                "focus",
                tick
            );
        };

    }, [
        owner,
        data,
        store,
    ]);


    return now;
}
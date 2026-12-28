import React, {
    memo,
    useMemo,
} from "react";

import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    X,
} from "lucide-react";


// ============================================================
// FSOCIETY — DAILY PLANNER CALENDAR
// ============================================================
//
// Features:
//
// - Month navigation
// - Monday-first calendar
// - Today indicator
// - Date selection
// - Plan count indicators
// - Calendar filter reset
// - Uzbekistan timezone
// - Leap year support
// - Dark / light mode
// - Responsive layout
//
// The component is controlled by the parent page.
//
// No independent API requests.
//
// ============================================================


// ============================================================
// TIMEZONE
// ============================================================

export const DAILY_PLANNER_TIMEZONE =
    "Asia/Tashkent";


// ============================================================
// MONTH NAMES
// ============================================================

export const DAILY_PLANNER_MONTHS =
    Object.freeze([

        "Yanvar",
        "Fevral",
        "Mart",
        "Aprel",
        "May",
        "Iyun",
        "Iyul",
        "Avgust",
        "Sentabr",
        "Oktabr",
        "Noyabr",
        "Dekabr",

    ]);


// ============================================================
// WEEKDAY NAMES
// ============================================================

const WEEKDAYS = Object.freeze([

    {
        short: "Du",
        full: "Dushanba",
    },

    {
        short: "Se",
        full: "Seshanba",
    },

    {
        short: "Cho",
        full: "Chorshanba",
    },

    {
        short: "Pa",
        full: "Payshanba",
    },

    {
        short: "Ju",
        full: "Juma",
    },

    {
        short: "Sha",
        full: "Shanba",
    },

    {
        short: "Ya",
        full: "Yakshanba",
    },

]);


// ============================================================
// FORMATTERS
// ============================================================

const TODAY_FORMATTER =
    new Intl.DateTimeFormat(
        "en-GB",

        {
            timeZone:
                DAILY_PLANNER_TIMEZONE,

            calendar: "gregory",

            numberingSystem: "latn",

            year: "numeric",

            month: "2-digit",

            day: "2-digit",
        }
    );


const NUMBER_FORMATTER =
    new Intl.NumberFormat("uz-UZ");


// ============================================================
// SHARED STYLES
// ============================================================

const PANEL_CLASS = `
    min-w-0

    rounded-2xl
    border
    border-slate-200

    bg-white/95

    shadow-sm

    dark:border-slate-700/70
    dark:bg-[#101a2b]/95
`;


const NAVIGATION_BUTTON_CLASS = `
    inline-flex

    h-8
    w-8

    shrink-0

    items-center
    justify-center

    rounded-lg
    border
    border-transparent

    text-slate-500

    transition-colors

    hover:border-slate-200
    hover:bg-slate-100
    hover:text-slate-900

    disabled:cursor-not-allowed
    disabled:opacity-40

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    dark:text-slate-400

    dark:hover:border-slate-700
    dark:hover:bg-slate-800
    dark:hover:text-white
`;


// ============================================================
// DATE HELPERS
// ============================================================

const padNumber = (value) =>
    String(value).padStart(2, "0");


// ============================================================
// DAYS IN MONTH
// ============================================================

const getDaysInMonth = (
    year,
    month
) => {

    return new Date(
        Date.UTC(
            year,
            month,
            0
        )
    ).getUTCDate();
};


// ============================================================
// VALIDATE DATE STRING
// ============================================================
//
// Expected format:
//
// YYYY-MM-DD
//
// Date-only values are not converted to local
// browser timestamps.
//
// This prevents timezone-related date shifts.
//
// ============================================================

export const normalizePlannerDate = (value) => {

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return null;
    }

    const [
        year,
        month,
        day,
    ] = value
        .split("-")
        .map(Number);

    if (
        year < 1000 ||
        year > 9999 ||

        month < 1 ||
        month > 12 ||

        day < 1
    ) {
        return null;
    }

    if (
        day > getDaysInMonth(
            year,
            month
        )
    ) {
        return null;
    }

    return value;
};


// ============================================================
// TODAY — ASIA/TASHKENT
// ============================================================

export const getPlannerToday = (
    now = new Date()
) => {

    const parts =
        TODAY_FORMATTER.formatToParts(
            now
        );

    const values = {};

    parts.forEach((part) => {

        if (
            part.type !== "literal"
        ) {

            values[part.type] =
                part.value;
        }
    });

    return (
        `${values.year}-` +
        `${values.month}-` +
        `${values.day}`
    );
};


// ============================================================
// NORMALIZE MONTH
// ============================================================
//
// Expected:
//
// YYYY-MM
//
// ============================================================

export const normalizePlannerMonth = (
    value
) => {

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}$/.test(value)
    ) {
        return null;
    }

    const [
        year,
        month,
    ] = value
        .split("-")
        .map(Number);

    if (
        year < 1000 ||
        year > 9999 ||

        month < 1 ||
        month > 12
    ) {
        return null;
    }

    return value;
};


// ============================================================
// GET MONTH FROM DATE
// ============================================================

export const getPlannerMonth = (
    date = getPlannerToday()
) => {

    const safeDate =
        normalizePlannerDate(date) ??
        getPlannerToday();

    return safeDate.slice(0, 7);
};


// ============================================================
// SHIFT MONTH
// ============================================================

export const shiftPlannerMonth = (
    month,
    offset
) => {

    const normalized =
        normalizePlannerMonth(month);

    if (
        !normalized ||
        !Number.isSafeInteger(offset)
    ) {
        return null;
    }

    const [
        year,
        monthNumber,
    ] = normalized
        .split("-")
        .map(Number);

    const date = new Date(
        Date.UTC(
            year,
            monthNumber - 1 + offset,
            1
        )
    );

    const nextYear =
        date.getUTCFullYear();

    const nextMonth =
        date.getUTCMonth() + 1;

    if (
        !Number.isFinite(nextYear) ||
        nextYear < 1000 ||
        nextYear > 9999
    ) {
        return null;
    }

    return (
        `${nextYear}-` +
        padNumber(nextMonth)
    );
};


// ============================================================
// FORMAT MONTH TITLE
// ============================================================

const formatMonthTitle = (month) => {

    const [
        year,
        monthNumber,
    ] = month
        .split("-")
        .map(Number);

    return (
        `${DAILY_PLANNER_MONTHS[monthNumber - 1]} ` +
        year
    );
};


// ============================================================
// FORMAT FULL DATE
// ============================================================

const formatPlannerDate = (value) => {

    const date =
        normalizePlannerDate(value);

    if (!date) {
        return "";
    }

    const [
        year,
        month,
        day,
    ] = date
        .split("-")
        .map(Number);

    return (
        `${day}-` +

        DAILY_PLANNER_MONTHS[
            month - 1
        ].toLowerCase() +

        `, ${year}-yil`
    );
};


// ============================================================
// BUILD CALENDAR DAYS
// ============================================================
//
// Monday is the first day of week.
//
// Empty placeholders are used outside the
// current month.
//
// ============================================================

export const buildPlannerCalendarDays = (
    month
) => {

    const normalized =
        normalizePlannerMonth(month);

    if (!normalized) {
        return [];
    }

    const [
        year,
        monthNumber,
    ] = normalized
        .split("-")
        .map(Number);


    // ========================================================
    // FIRST DAY OF MONTH
    // ========================================================

    const firstDay = new Date(
        Date.UTC(
            year,
            monthNumber - 1,
            1
        )
    ).getUTCDay();


    // JavaScript:
    // Sunday = 0
    //
    // Calendar:
    // Monday = 0

    const firstDayOffset =
        (firstDay + 6) % 7;


    // ========================================================
    // NUMBER OF DAYS
    // ========================================================

    const daysInMonth =
        getDaysInMonth(
            year,
            monthNumber
        );


    // ========================================================
    // REQUIRED CALENDAR CELLS
    // ========================================================

    const cellCount =
        Math.ceil(
            (
                firstDayOffset +
                daysInMonth
            ) / 7
        ) * 7;


    // ========================================================
    // BUILD CELLS
    // ========================================================

    return Array.from(
        {
            length: cellCount,
        },

        (_, index) => {

            const day =
                index -
                firstDayOffset +
                1;

            if (
                day < 1 ||
                day > daysInMonth
            ) {

                return {

                    key:
                        `empty-${index}`,

                    empty: true,
                };
            }

            const date =
                `${normalized}-${padNumber(day)}`;

            return {

                key: date,

                empty: false,

                date,

                day,
            };
        }
    );
};


// ============================================================
// PLAN COUNT HELPER
// ============================================================
//
// dayCounts is supplied by the parent:
//
// {
//     "2026-12-23": 4,
//     "2026-12-26": 1,
// }
//
// null means that calendar statistics
// have not been loaded.
//
// ============================================================

const getDayPlanCount = (
    dayCounts,
    date
) => {

    if (
        !dayCounts ||

        typeof dayCounts !== "object" ||

        Array.isArray(dayCounts)
    ) {
        return null;
    }

    if (
        !Object.prototype.hasOwnProperty.call(
            dayCounts,
            date
        )
    ) {
        return 0;
    }

    const count =
        dayCounts[date];

    if (
        !Number.isSafeInteger(count) ||
        count < 0
    ) {
        return null;
    }

    return count;
};


// ============================================================
// CALENDAR HEADER
// ============================================================

const CalendarHeader = memo(
    function CalendarHeader({
        month,

        disabled,

        previousMonth,

        nextMonth,

        onMonthChange,
    }) {

        return (
            <header
                className="
                    flex
                    min-w-0

                    items-center
                    justify-between
                    gap-2
                "
            >

                {/* PREVIOUS MONTH */}

                <button
                    type="button"

                    disabled={
                        disabled ||
                        !previousMonth
                    }

                    title="Oldingi oy"

                    aria-label="Oldingi oy"

                    onClick={() =>
                        onMonthChange(
                            previousMonth
                        )
                    }

                    className={
                        NAVIGATION_BUTTON_CLASS
                    }
                >

                    <ChevronLeft
                        size={19}
                        aria-hidden="true"
                    />

                </button>


                {/* CURRENT MONTH */}

                <h2
                    aria-live="polite"

                    className="
                        min-w-0

                        text-center
                        text-sm
                        font-bold

                        text-slate-900

                        dark:text-white

                        sm:text-base
                    "
                >

                    {
                        formatMonthTitle(month)
                    }

                </h2>


                {/* NEXT MONTH */}

                <button
                    type="button"

                    disabled={
                        disabled ||
                        !nextMonth
                    }

                    title="Keyingi oy"

                    aria-label="Keyingi oy"

                    onClick={() =>
                        onMonthChange(
                            nextMonth
                        )
                    }

                    className={
                        NAVIGATION_BUTTON_CLASS
                    }
                >

                    <ChevronRight
                        size={19}
                        aria-hidden="true"
                    />

                </button>

            </header>
        );
    }
);


// ============================================================
// WEEKDAYS
// ============================================================

const CalendarWeekdays = memo(
    function CalendarWeekdays() {

        return (
            <div
                className="
                    grid
                    grid-cols-7

                    gap-1

                    text-center
                "
            >

                {WEEKDAYS.map(
                    (weekday) => (

                        <div
                            key={weekday.short}

                            title={weekday.full}

                            className="
                                py-1

                                text-[11px]
                                font-semibold

                                text-slate-400

                                dark:text-slate-500
                            "
                        >

                            {weekday.short}

                        </div>
                    )
                )}

            </div>
        );
    }
);


// ============================================================
// SINGLE CALENDAR DAY
// ============================================================

const CalendarDay = memo(
    function CalendarDay({
        cell,

        today,

        selectedDate,

        dayCounts,

        disabled,

        onDateChange,
    }) {

        if (cell.empty) {

            return (
                <div
                    aria-hidden="true"

                    className="
                        h-9
                        min-w-0
                    "
                />
            );
        }


        // ====================================================
        // DAY STATE
        // ====================================================

        const isToday =
            cell.date === today;

        const isSelected =
            cell.date === selectedDate;

        const planCount =
            getDayPlanCount(
                dayCounts,
                cell.date
            );

        const hasPlans =
            planCount !== null &&
            planCount > 0;

        const fullDate =
            formatPlannerDate(
                cell.date
            );


        // ====================================================
        // ACCESSIBILITY LABEL
        // ====================================================

        const label = [

            fullDate,

            isToday
                ? "Bugun"
                : null,

            planCount !== null
                ? (
                    NUMBER_FORMATTER.format(
                        planCount
                    ) + " ta reja"
                )
                : null,

        ]
            .filter(Boolean)
            .join(". ");


        // ====================================================
        // SELECTED DAY STYLES
        // ====================================================

        const stateClass =
            isSelected

                ? `
                    border-cyan-500

                    bg-cyan-600

                    font-bold
                    text-white

                    dark:border-cyan-400
                    dark:bg-cyan-500
                    dark:text-slate-950
                `

                : isToday

                    ? `
                        border-cyan-500/40

                        bg-cyan-500/10

                        font-bold
                        text-cyan-700

                        dark:text-cyan-300
                    `

                    : `
                        border-transparent

                        text-slate-700

                        hover:border-slate-200
                        hover:bg-slate-100

                        dark:text-slate-300

                        dark:hover:border-slate-700
                        dark:hover:bg-slate-800
                    `;


        // ====================================================
        // RENDER DAY
        // ====================================================

        return (
            <button
                type="button"

                disabled={disabled}

                title={label}

                aria-label={label}

                aria-pressed={isSelected}

                aria-current={
                    isToday
                        ? "date"
                        : undefined
                }

                onClick={() =>
                    onDateChange(
                        isSelected
                            ? null
                            : cell.date
                    )
                }

                className={`
                    relative

                    flex
                    h-9
                    min-w-0

                    items-center
                    justify-center

                    rounded-lg
                    border

                    text-xs
                    font-medium
                    tabular-nums

                    transition-colors

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-cyan-500

                    disabled:cursor-not-allowed
                    disabled:opacity-50

                    ${stateClass}
                `}
            >

                <span>

                    {cell.day}

                </span>


                {/* PLAN MARKER */}

                {hasPlans && (

                    <span
                        aria-hidden="true"

                        className={`
                            absolute

                            bottom-[3px]
                            left-1/2

                            h-1
                            w-1

                            -translate-x-1/2
                            rounded-full

                            ${
                                isSelected

                                    ? "bg-white dark:bg-slate-950"

                                    : "bg-emerald-500"
                            }
                        `}
                    />

                )}

            </button>
        );
    }
);


// ============================================================
// SELECTED DATE FILTER
// ============================================================

const SelectedDateFilter = memo(
    function SelectedDateFilter({
        selectedDate,

        disabled,

        onClear,
    }) {

        if (!selectedDate) {
            return null;
        }

        return (
            <div
                className="
                    flex
                    min-w-0

                    items-center
                    gap-2

                    rounded-lg
                    border
                    border-cyan-500/20

                    bg-cyan-500/5

                    px-3
                    py-2
                "
            >

                <CalendarDays
                    size={15}

                    aria-hidden="true"

                    className="
                        shrink-0

                        text-cyan-600
                        dark:text-cyan-400
                    "
                />

                <div
                    className="
                        min-w-0
                        flex-1
                    "
                >

                    <p
                        className="
                            text-[10px]

                            text-slate-500
                            dark:text-slate-400
                        "
                    >

                        Tanlangan sana

                    </p>

                    <p
                        className="
                            break-words

                            text-xs
                            font-semibold

                            text-cyan-700
                            dark:text-cyan-300
                        "
                    >

                        {
                            formatPlannerDate(
                                selectedDate
                            )
                        }

                    </p>

                </div>


                <button
                    type="button"

                    disabled={disabled}

                    onClick={onClear}

                    title="Sana filtrini tozalash"

                    aria-label="Sana filtrini tozalash"

                    className="
                        rounded-md
                        p-1

                        text-slate-400

                        hover:bg-cyan-500/10
                        hover:text-cyan-600

                        disabled:opacity-50

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500

                        dark:hover:text-cyan-300
                    "
                >

                    <X size={15} />

                </button>

            </div>
        );
    }
);


// ============================================================
// CALENDAR FOOTER
// ============================================================

const CalendarFooter = memo(
    function CalendarFooter({
        markersLoading,

        markersError,

        dayCounts,

        disabled,

        onToday,
    }) {

        return (
            <div
                className="
                    flex
                    min-w-0

                    flex-wrap
                    items-center
                    justify-between
                    gap-2

                    border-t
                    border-slate-200

                    pt-3

                    dark:border-slate-800
                "
            >

                {/* CALENDAR STATUS */}

                <div
                    role="status"

                    className="
                        flex
                        min-w-0

                        items-center
                        gap-1.5

                        text-[11px]

                        text-slate-500
                        dark:text-slate-400
                    "
                >

                    {markersLoading ? (

                        <>

                            <RefreshCw
                                size={12}

                                className="
                                    shrink-0
                                    motion-safe:animate-spin
                                "
                            />

                            Yuklanmoqda

                        </>

                    ) : markersError ? (

                        <span
                            className="
                                text-amber-700
                                dark:text-amber-400
                            "
                        >

                            Sanalar yuklanmadi

                        </span>

                    ) : dayCounts !== null ? (

                        <>

                            <span
                                aria-hidden="true"

                                className="
                                    h-1.5
                                    w-1.5

                                    shrink-0
                                    rounded-full

                                    bg-emerald-500
                                "
                            />

                            Reja mavjud

                        </>

                    ) : (

                        <span>

                            Sanalarni tanlang

                        </span>
                    )}

                </div>


                {/* TODAY BUTTON */}

                <button
                    type="button"

                    disabled={disabled}

                    onClick={onToday}

                    className="
                        inline-flex
                        shrink-0

                        items-center
                        justify-center

                        rounded-md
                        border
                        border-slate-200

                        px-2.5
                        py-1.5

                        text-[11px]
                        font-semibold

                        text-slate-600

                        transition-colors

                        hover:border-cyan-500/40
                        hover:text-cyan-700

                        disabled:opacity-50

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500

                        dark:border-slate-700
                        dark:text-slate-300

                        dark:hover:text-cyan-400
                    "
                >

                    Bugun

                </button>

            </div>
        );
    }
);


// ============================================================
// MAIN DAILY PLANNER CALENDAR
// ============================================================
//
// Props:
//
// month:
//     YYYY-MM
//
// selectedDate:
//     YYYY-MM-DD or null
//
// dayCounts:
//     Confirmed calendar statistics.
//
// onMonthChange:
//     Changes the visible calendar month.
//
// onDateChange:
//     Applies or clears date filtering.
//
// ============================================================

function DailyPlannerCalendar({
    month,

    selectedDate = null,

    today,

    dayCounts = null,

    markersLoading = false,

    markersError = null,

    disabled = false,

    onMonthChange,

    onDateChange,

    className = "",
}) {

    // ========================================================
    // TODAY
    // ========================================================

    const currentToday =
        normalizePlannerDate(today) ??
        getPlannerToday();


    // ========================================================
    // SAFE MONTH
    // ========================================================

    const currentMonth =
        normalizePlannerMonth(month) ??
        getPlannerMonth(currentToday);


    // ========================================================
    // SAFE SELECTED DATE
    // ========================================================

    const currentSelectedDate =
        normalizePlannerDate(
            selectedDate
        );


    // ========================================================
    // NAVIGATION AVAILABILITY
    // ========================================================

    const navigationDisabled = (
        disabled ||

        typeof onMonthChange !==
            "function"
    );

    const selectionDisabled = (
        disabled ||

        typeof onDateChange !==
            "function"
    );


    // ========================================================
    // PREVIOUS AND NEXT MONTH
    // ========================================================

    const previousMonth =
        shiftPlannerMonth(
            currentMonth,
            -1
        );

    const nextMonth =
        shiftPlannerMonth(
            currentMonth,
            1
        );


    // ========================================================
    // CALENDAR GRID
    // ========================================================

    const cells = useMemo(

        () => buildPlannerCalendarDays(
            currentMonth
        ),

        [currentMonth]
    );


    // ========================================================
    // GO TO TODAY
    // ========================================================

    const handleToday = () => {

        if (navigationDisabled) {
            return;
        }

        onMonthChange(
            getPlannerMonth(
                currentToday
            )
        );
    };


    // ========================================================
    // CLEAR DATE FILTER
    // ========================================================

    const handleClearDate = () => {

        if (selectionDisabled) {
            return;
        }

        onDateChange(null);
    };


    // ========================================================
    // SELECT DATE
    // ========================================================

    const handleDateChange = (date) => {

        if (selectionDisabled) {
            return;
        }

        onDateChange(date);
    };


    // ========================================================
    // VERIFIED CALENDAR MARKERS
    // ========================================================

    const visibleDayCounts = (
        markersLoading ||
        markersError
    )
        ? null
        : dayCounts;


    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            aria-label="Kunlik rejalar kalendari"

            className={`
                ${PANEL_CLASS}

                space-y-3

                p-3

                sm:p-4

                ${className}
            `}
        >

            {/* ============================================
                MONTH NAVIGATION
            ============================================ */}

            <CalendarHeader
                month={currentMonth}

                previousMonth={
                    previousMonth
                }

                nextMonth={
                    nextMonth
                }

                disabled={
                    navigationDisabled
                }

                onMonthChange={
                    onMonthChange
                }
            />


            {/* ============================================
                WEEKDAY LABELS
            ============================================ */}

            <CalendarWeekdays />


            {/* ============================================
                CALENDAR DAYS
            ============================================ */}

            <div
                aria-busy={markersLoading}

                className="
                    grid
                    grid-cols-7

                    gap-1
                "
            >

                {cells.map((cell) => (

                    <CalendarDay
                        key={cell.key}

                        cell={cell}

                        today={
                            currentToday
                        }

                        selectedDate={
                            currentSelectedDate
                        }

                        dayCounts={
                            visibleDayCounts
                        }

                        disabled={
                            selectionDisabled
                        }

                        onDateChange={
                            handleDateChange
                        }
                    />

                ))}

            </div>


            {/* ============================================
                CALENDAR FOOTER
            ============================================ */}

            <CalendarFooter
                markersLoading={
                    markersLoading
                }

                markersError={
                    markersError
                }

                dayCounts={
                    visibleDayCounts
                }

                disabled={
                    navigationDisabled
                }

                onToday={
                    handleToday
                }
            />


            {/* ============================================
                SELECTED DATE FILTER
            ============================================ */}

            <SelectedDateFilter
                selectedDate={
                    currentSelectedDate
                }

                disabled={
                    selectionDisabled
                }

                onClear={
                    handleClearDate
                }
            />

        </section>
    );
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default memo(
    DailyPlannerCalendar
);
import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";


// =========================================================
// BASE BUTTON
// =========================================================

const base = `
    inline-flex

    h-9
    min-w-9

    items-center
    justify-center
    gap-1

    rounded-lg

    border

    px-1

    text-sm
    font-bold

    tabular-nums

    focus-visible:ring-2
    focus-visible:ring-indigo-500

    sm:h-10
    sm:min-w-10
`;


// =========================================================
// NORMAL PAGE BUTTON
// =========================================================

const normal = `
    ${base}

    border-slate-200

    bg-white
    text-slate-700

    enabled:hover:border-amber-400

    disabled:opacity-40

    dark:border-white/10
    dark:bg-slate-800
    dark:text-slate-200
`;


// =========================================================
// CURRENT PAGE — FSOCIETY YELLOW
// =========================================================

const active = `
    ${base}

    border-amber-400

    bg-[#FBBF24]
    text-slate-950

    shadow-sm
    shadow-amber-400/30

    dark:text-slate-950

    disabled:opacity-100
`;


// =========================================================
// GENERATE RESPONSIVE PAGE NUMBERS
// =========================================================

function numbers(
    page,
    last,
    compact
) {
    // =====================================================
    // MOBILE / SMALL MODAL
    // =====================================================

    if (compact && last > 5) {
        // FIRST PAGES

        if (page <= 3) {
            return [
                1,
                2,
                3,
                "...",
                last,
            ];
        }

        // LAST PAGES

        if (page >= last - 2) {
            return [
                1,
                "...",
                last - 2,
                last - 1,
                last,
            ];
        }

        // MIDDLE PAGES

        return [
            1,
            "...",
            page,
            "...",
            last,
        ];
    }

    // =====================================================
    // SMALL PAGE COUNT
    // =====================================================

    if (last <= 7) {
        return Array.from(
            {
                length: last,
            },

            (_, index) => index + 1
        );
    }

    // =====================================================
    // DESKTOP — FIRST PAGES
    // =====================================================

    if (page <= 4) {
        return [
            1,
            2,
            3,
            4,
            5,
            "...",
            last,
        ];
    }

    // =====================================================
    // DESKTOP — LAST PAGES
    // =====================================================

    if (page >= last - 3) {
        return [
            1,
            "...",
            last - 4,
            last - 3,
            last - 2,
            last - 1,
            last,
        ];
    }

    // =====================================================
    // DESKTOP — MIDDLE PAGES
    // =====================================================

    return [
        1,
        "...",
        page - 1,
        page,
        page + 1,
        "...",
        last,
    ];
}


// =========================================================
// UNIVERSAL DAILY TASKS PAGINATION
// =========================================================

export default function DailyPagination({
    page,

    pageSize,

    count,

    next,

    onPage,

    label,

    disabled = false,

    panel = false,
}) {
    // =====================================================
    // TOTAL PAGE COUNT
    // =====================================================

    const known =
        Number.isSafeInteger(count) &&
        count >= 0;

    const last = Math.max(
        page,

        known
            ? Math.ceil(count / pageSize)
            : page + Number(!!next)
    );

    // =====================================================
    // RESPONSIVE CONTAINER
    // =====================================================

    const nav = useRef(null);

    const [width, setWidth] = useState(0);

    const visible = last > 1;

    // =====================================================
    // OBSERVE CONTAINER WIDTH
    // =====================================================

    useEffect(() => {
        if (
            !visible ||
            typeof ResizeObserver === "undefined"
        ) {
            return;
        }

        const observer = new ResizeObserver(
            ([entry]) => {
                setWidth(
                    entry.contentRect.width
                );
            }
        );

        observer.observe(nav.current);

        return () => {
            observer.disconnect();
        };

    }, [visible]);

    // =====================================================
    // HIDE SINGLE PAGE PAGINATION
    // =====================================================

    if (!visible) {
        return null;
    }

    // =====================================================
    // CHANGE PAGE
    // =====================================================

    function go(number) {
        if (
            !disabled &&
            number >= 1 &&
            number <= last &&
            number !== page
        ) {
            onPage(number);
        }
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <nav
            ref={nav}
            aria-label={label}
            aria-busy={disabled}
            className={`
                flex
                min-w-0
                flex-wrap

                items-center
                justify-center
                gap-1

                ${
                    width < 280
                        ? "[&_button]:min-w-[30px]"
                        : ""
                }

                ${
                    panel
                        ? `
                            rounded-2xl

                            border
                            border-slate-200

                            bg-white

                            p-3

                            dark:border-white/10
                            dark:bg-[#101b2d]
                        `
                        : "py-1"
                }
            `}
        >
            {/* ========================================= */}
            {/* PREVIOUS PAGE                             */}
            {/* ========================================= */}

            <button
                type="button"
                className={normal}
                disabled={
                    disabled ||
                    page === 1
                }
                onClick={() => go(page - 1)}
            >
                <ChevronLeft
                    size={16}
                    aria-hidden="true"
                />

                <span
                    className={
                        width >= 550
                            ? "pr-2"
                            : "sr-only"
                    }
                >
                    Oldingi
                </span>
            </button>

            {/* ========================================= */}
            {/* PAGE NUMBERS                              */}
            {/* ========================================= */}

            {numbers(
                page,
                last,
                width < 400
            ).map((number, index) => {
                // =========================================
                // ELLIPSIS
                // =========================================

                if (number === "...") {
                    return (
                        <span
                            key={`gap-${index}`}
                            aria-hidden="true"
                            className="
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            …
                        </span>
                    );
                }

                // =========================================
                // CURRENT PAGE
                // =========================================

                const current =
                    number === page;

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
                        disabled={
                            disabled ||
                            current
                        }
                        onClick={() => go(number)}
                        className={
                            current
                                ? active
                                : normal
                        }
                    >
                        {number}
                    </button>
                );
            })}

            {/* ========================================= */}
            {/* NEXT PAGE                                 */}
            {/* ========================================= */}

            <button
                type="button"
                className={normal}
                disabled={
                    disabled ||
                    page === last
                }
                onClick={() => go(page + 1)}
            >
                <span
                    className={
                        width >= 550
                            ? "pl-2"
                            : "sr-only"
                    }
                >
                    Keyingi
                </span>

                <ChevronRight
                    size={16}
                    aria-hidden="true"
                />
            </button>
        </nav>
    );
}
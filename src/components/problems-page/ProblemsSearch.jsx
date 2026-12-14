
// src/components/problems-page/ProblemsSearch.jsx

import React, {
    memo,
    useRef,
} from "react";

import {
    Loader2,
    Search,
    X,
} from "lucide-react";


// =========================================================
// SEARCH INPUT STYLES
// =========================================================

const SEARCH_INPUT_CLASS = `
    block h-11 w-full min-w-0

    rounded-xl

    border border-slate-200

    bg-slate-50/90

    pl-10

    font-sans text-sm
    font-medium

    text-slate-900

    outline-none

    transition-colors duration-200

    placeholder:text-slate-400

    hover:border-slate-300

    focus:border-cyan-500/60
    focus:bg-white

    focus:ring-2
    focus:ring-cyan-500/15

    dark:border-white/[0.09]

    dark:bg-[#090f1b]

    dark:text-slate-100

    dark:placeholder:text-slate-500

    dark:hover:border-white/[0.15]

    dark:focus:border-cyan-400/40

    dark:focus:bg-[#0b1320]

    dark:focus:ring-cyan-400/10

    [&::-webkit-search-cancel-button]:appearance-none

    motion-reduce:transition-none
`;


// =========================================================
// SEARCH LOADING INDICATOR
// =========================================================

const SearchLoading = memo(() => (

    <span
        role="status"

        className="
            inline-flex h-8 w-7

            shrink-0 items-center
            justify-center

            text-cyan-600

            dark:text-cyan-400
        "
    >
        <Loader2
            size={15}
            strokeWidth={2}

            aria-hidden="true"

            className="
                animate-spin

                motion-reduce:animate-none
            "
        />

        <span className="sr-only">
            Qidiruv natijalari yuklanmoqda
        </span>
    </span>
));

SearchLoading.displayName = "SearchLoading";


// =========================================================
// CLEAR SEARCH BUTTON
// =========================================================

const ClearSearchButton = memo(({
    onClick,
    disabled = false,
}) => (

    <button
        type="button"

        onClick={onClick}

        disabled={disabled}

        aria-label="Qidiruvni tozalash"

        title="Qidiruvni tozalash"

        className="
            inline-flex h-8 w-8

            shrink-0 items-center
            justify-center

            rounded-lg

            text-slate-500

            transition-colors duration-200

            hover:bg-slate-200

            hover:text-slate-900

            focus-visible:outline-none

            focus-visible:ring-2

            focus-visible:ring-cyan-500

            disabled:cursor-not-allowed

            disabled:opacity-40

            dark:text-slate-400

            dark:hover:bg-rose-400/[0.10]

            dark:hover:text-rose-300

            motion-reduce:transition-none
        "
    >
        <X
            size={15}
            strokeWidth={2}

            aria-hidden="true"
        />
    </button>
));

ClearSearchButton.displayName =
    "ClearSearchButton";


// =========================================================
// FSOCIETY — COMPACT PROBLEMS SEARCH
// =========================================================
//
// Preserved:
//
// - Controlled search value
// - Existing callbacks
// - Parent-side debounce
// - Loading indicator
// - Clear search
// - Input focus after clearing
// - Custom placeholder
// - Light / Dark Mode
//
// Improved:
//
// - Compact 44px height
// - Dynamic input padding
// - Cyber focus accent
// - Escape key support
// - Accessible loading state
//
// No direct API requests.
//
// =========================================================

const ProblemsSearch = ({
    value = "",

    onChange,

    onClear,

    isLoading = false,

    placeholder =
        "Muammo, Python, React, Django...",
}) => {

    // =====================================================
    // INPUT REFERENCE
    // =====================================================

    const inputRef = useRef(null);


    // =====================================================
    // NORMALIZED VALUES
    // =====================================================

    const searchValue = String(
        value ?? ""
    );

    const hasValue =
        searchValue.length > 0;

    const loading =
        Boolean(isLoading);

    const canClear =
        typeof onClear === "function" ||
        typeof onChange === "function";


    // =====================================================
    // DYNAMIC INPUT PADDING
    //
    // Both actions: loading + clear
    // Single action: loading or clear
    // No actions: normal padding
    // =====================================================

    const rightPadding =
        loading && hasValue

            ? "pr-20"

            : loading || hasValue

                ? "pr-11"

                : "pr-3";


    // =====================================================
    // SEARCH CHANGE
    // =====================================================

    const handleChange = (event) => {

        if (typeof onChange !== "function") {
            return;
        }

        onChange(event.target.value);
    };


    // =====================================================
    // CLEAR SEARCH
    // =====================================================

    const handleClear = () => {

        if (!canClear) {
            return;
        }

        if (typeof onClear === "function") {

            onClear();

        } else {

            onChange("");
        }

        inputRef.current?.focus();
    };


    // =====================================================
    // KEYBOARD ACTIONS
    // =====================================================

    const handleKeyDown = (event) => {

        if (
            event.key === "Escape" &&
            hasValue &&
            canClear
        ) {

            event.preventDefault();

            handleClear();
        }
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            role="search"

            aria-label="Muammolar bo‘yicha qidiruv"

            aria-busy={loading}

            className="
                group/search relative

                w-full min-w-0 flex-1
            "
        >

            {/* ============================================ */}
            {/* SEARCH ICON                                  */}
            {/* ============================================ */}

            <Search
                size={17}
                strokeWidth={1.9}

                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute left-3 top-1/2

                    z-10

                    -translate-y-1/2

                    text-slate-400

                    transition-colors duration-200

                    group-focus-within/search:text-cyan-600

                    dark:text-slate-500

                    dark:group-focus-within/search:text-cyan-400

                    motion-reduce:transition-none
                "
            />


            {/* ============================================ */}
            {/* SEARCH INPUT                                 */}
            {/* ============================================ */}

            <input
                ref={inputRef}

                type="search"

                value={searchValue}

                onChange={handleChange}

                onKeyDown={handleKeyDown}

                placeholder={placeholder}

                autoComplete="off"

                spellCheck={false}

                aria-label="Muammolarni qidirish"

                className={`
                    ${SEARCH_INPUT_CLASS}

                    ${rightPadding}
                `}
            />


            {/* ============================================ */}
            {/* RIGHT ACTIONS                                */}
            {/* ============================================ */}

            {(loading || hasValue) && (

                <div
                    className="
                        absolute right-1.5 top-1/2

                        z-10

                        flex -translate-y-1/2

                        items-center gap-0.5
                    "
                >

                    {/* SEARCH LOADING */}

                    {loading && (

                        <SearchLoading />
                    )}


                    {/* CLEAR SEARCH */}

                    {hasValue && (

                        <ClearSearchButton

                            onClick={handleClear}

                            disabled={!canClear}
                        />
                    )}

                </div>
            )}


            {/* ============================================ */}
            {/* CYBER FOCUS ACCENT                           */}
            {/* ============================================ */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute inset-x-5 bottom-0

                    h-px

                    origin-center scale-x-0

                    bg-gradient-to-r

                    from-transparent

                    via-cyan-500/70

                    to-transparent

                    transition-transform duration-300

                    group-focus-within/search:scale-x-100

                    motion-reduce:transition-none
                "
            />

        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemsSearch);

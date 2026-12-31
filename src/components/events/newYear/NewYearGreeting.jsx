// src/components/events/newYear/NewYearGreeting.jsx

import React, {
    memo,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    ArrowLeft,
    ArrowRight,
    Heart,
    PartyPopper,
    Sparkles,
    X,
} from "lucide-react";

import {
    NEW_YEAR,
    PREVIOUS_YEAR,
    getGreetingDisplayName,
    getGreetingStorageKey,
    getNewYearGreetings,
} from "./newYearGreetings";


// =========================================================
// SESSION FALLBACK
// =========================================================

const seenGreetings = new Set();


// =========================================================
// ACCENT COLORS
// =========================================================

const ACCENTS = {

    gold: `
        text-amber-700
        dark:text-amber-300
    `,

    cyan: `
        text-cyan-700
        dark:text-cyan-300
    `,

    emerald: `
        text-emerald-700
        dark:text-emerald-300
    `,

    violet: `
        text-violet-700
        dark:text-violet-300
    `,

    rose: `
        text-rose-600
        dark:text-rose-300
    `,

};


// =========================================================
// STORAGE HELPERS
// =========================================================

function hasSeenGreeting(key) {

    if (seenGreetings.has(key)) {

        return true;

    }

    try {

        return localStorage.getItem(key) === "1";

    } catch {

        return false;

    }

}


function markGreetingSeen(key) {

    seenGreetings.add(key);

    try {

        localStorage.setItem(key, "1");

    } catch {

        // Storage may be unavailable.

    }

}


// =========================================================
// ANIMATIONS
// =========================================================

const greetingStyles = `

    .fs-ny-modal {

        max-height: 92vh;
        max-height: 92dvh;

        scrollbar-width: thin;

        scrollbar-color:
            rgba(148,163,184,.25)
            transparent;

        overscroll-behavior: contain;

    }

    .fs-ny-modal::backdrop {

        background: rgba(2,6,23,.75);

        backdrop-filter: blur(9px);

    }

    .fs-ny-modal[open] {

        animation:
            fsNyEnter .32s ease-out both;

    }

    @keyframes fsNyEnter {

        from {

            opacity: 0;

            transform:
                translateY(12px)
                scale(.97);

        }

        to {

            opacity: 1;

            transform:
                translateY(0)
                scale(1);

        }

    }

    @keyframes fsNyNext {

        from {

            opacity: 0;
            transform: translateX(18px);

        }

        to {

            opacity: 1;
            transform: translateX(0);

        }

    }

    @keyframes fsNyPrevious {

        from {

            opacity: 0;
            transform: translateX(-18px);

        }

        to {

            opacity: 1;
            transform: translateX(0);

        }

    }

    .fs-ny-next {

        animation:
            fsNyNext .3s ease-out both;

    }

    .fs-ny-previous {

        animation:
            fsNyPrevious .3s ease-out both;

    }


    /* ===================================================
       GLITCH YEAR
    =================================================== */

    @keyframes fsNyOld {

        0%, 6% {

            opacity: 1;
            transform: translateX(0);

        }

        7% {

            opacity: 1;
            transform: translateX(-3px);
            text-shadow: 4px 0 #22d3ee;

        }

        8% {

            opacity: .6;
            transform: translateX(3px);
            text-shadow: -4px 0 #ec4899;

        }

        9%, 100% {

            opacity: 0;

        }

    }

    @keyframes fsNyNew {

        0%, 6% {

            opacity: 0;

        }

        7% {

            opacity: .6;
            transform: translateX(3px);

        }

        8% {

            opacity: 1;

            transform: translateX(-3px);

            text-shadow:
                4px 0 #22d3ee,
                -4px 0 #ec4899;

        }

        9% {

            transform: translateX(2px);

            text-shadow:
                -3px 0 #22d3ee,
                3px 0 #ec4899;

        }

        11%, 100% {

            opacity: 1;
            transform: translateX(0);
            text-shadow: none;

        }

    }

    @keyframes fsNySlice {

        0%, 6%, 12%, 100% {

            opacity: 0;

        }

        7% {

            opacity: .8;

            clip-path: inset(20% 0 55% 0);

            transform: translateX(7px);

        }

        9% {

            opacity: .9;

            clip-path: inset(65% 0 15% 0);

            transform: translateX(-6px);

        }

        11% {

            opacity: .5;

            clip-path: inset(35% 0 40% 0);

            transform: translateX(4px);

        }

    }

    .fs-ny-old {

        animation:
            fsNyOld 10s linear infinite;

    }

    .fs-ny-new {

        animation:
            fsNyNew 10s linear infinite;

    }

    .fs-ny-slice {

        animation:
            fsNySlice 10s linear infinite;

    }


    /* ===================================================
       DECORATIVE STARS
    =================================================== */

    @keyframes fsNyStar {

        0%, 100% {

            opacity: .18;

            transform:
                translateY(0)
                scale(.8);

        }

        50% {

            opacity: .85;

            transform:
                translateY(-5px)
                scale(1.15);

        }

    }

    .fs-ny-star {

        animation:
            fsNyStar 3s ease-in-out infinite;

    }


    /* ===================================================
       CONFETTI
    =================================================== */

    @keyframes fsNyConfetti {

        0% {

            opacity: 0;

            transform:
                translateY(-15px)
                rotate(0deg);

        }

        10% {

            opacity: 1;

        }

        100% {

            opacity: 0;

            transform:
                translateY(350px)
                rotate(540deg);

        }

    }

    .fs-ny-confetti {

        animation:
            fsNyConfetti 2.8s ease-out both;

    }


    /* ===================================================
       REDUCED MOTION
    =================================================== */

    @media (prefers-reduced-motion: reduce) {

        .fs-ny-modal[open],
        .fs-ny-next,
        .fs-ny-previous,
        .fs-ny-old,
        .fs-ny-new,
        .fs-ny-slice,
        .fs-ny-star,
        .fs-ny-confetti {

            animation: none !important;

        }

        .fs-ny-old,
        .fs-ny-slice,
        .fs-ny-confetti {

            display: none;

        }

    }

`;


// =========================================================
// BACKGROUND STARS
// =========================================================

const BackgroundStars = memo(function BackgroundStars() {

    return (

        <div
            aria-hidden="true"
            className="
                pointer-events-none
                absolute inset-x-0 top-0
                h-32 overflow-hidden
            "
        >

            {Array.from(
                { length: 16 },
                (_, index) => (

                    <span
                        key={index}
                        className="
                            fs-ny-star

                            absolute
                            rounded-full

                            bg-amber-400
                            dark:bg-amber-200
                        "
                        style={{

                            left:
                                `${4 + ((index * 37) % 92)}%`,

                            top:
                                `${10 + ((index * 23) % 80)}%`,

                            width:
                                index % 3 === 0
                                    ? 3
                                    : 2,

                            height:
                                index % 3 === 0
                                    ? 3
                                    : 2,

                            animationDelay:
                                `${index * 0.19}s`,

                        }}
                    />

                )
            )}

        </div>

    );

});


// =========================================================
// CONFETTI
// =========================================================

const Confetti = memo(function Confetti() {

    const colors = [

        "#fbbf24",

        "#22d3ee",

        "#a78bfa",

        "#fb7185",

        "#34d399",

    ];

    return (

        <div
            aria-hidden="true"
            className="
                pointer-events-none

                absolute inset-0
                z-10

                overflow-hidden
            "
        >

            {Array.from(
                { length: 32 },
                (_, index) => (

                    <span

                        key={index}

                        className="
                            fs-ny-confetti

                            absolute top-0

                            h-2 w-1.5
                            rounded-sm
                        "

                        style={{

                            left:
                                `${(index * 37) % 100}%`,

                            backgroundColor:
                                colors[index % colors.length],

                            animationDelay:
                                `${(index % 8) * 0.08}s`,

                            animationDuration:
                                `${2 + (index % 5) * 0.25}s`,

                        }}

                    />

                )
            )}

        </div>

    );

});


// =========================================================
// GLITCH YEAR
// =========================================================

const GlitchYear = memo(function GlitchYear() {

    const year =
        String(NEW_YEAR);

    const previous =
        String(PREVIOUS_YEAR);

    return (

        <div
            className="
                relative flex
                items-center justify-center

                py-1
            "
        >

            {/* GOLDEN GLOW */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none
                    absolute

                    h-16 w-44

                    rounded-full
                    bg-amber-400/15

                    blur-2xl
                "
            />

            <Sparkles
                aria-hidden="true"
                size={20}
                className="
                    fs-ny-star

                    absolute left-[13%]

                    text-amber-500
                    dark:text-amber-300
                "
            />

            <Sparkles
                aria-hidden="true"
                size={16}
                className="
                    fs-ny-star

                    absolute right-[13%]

                    text-cyan-500
                    dark:text-cyan-300
                "
                style={{
                    animationDelay: "1.3s",
                }}
            />

            <span className="sr-only">

                {NEW_YEAR}

            </span>


            <div
                aria-hidden="true"
                className="
                    relative inline-flex

                    items-center

                    text-[58px]
                    font-black
                    leading-none

                    tracking-[-0.055em]

                    tabular-nums

                    sm:text-[72px]
                "
            >

                <span
                    className="
                        bg-gradient-to-b

                        from-amber-400
                        to-orange-500

                        bg-clip-text
                        text-transparent

                        dark:from-amber-100
                        dark:via-yellow-300
                        dark:to-amber-500
                    "
                >

                    {year.slice(0, -1)}

                </span>


                <span
                    className="
                        relative inline-grid
                        place-items-center

                        text-amber-500
                        dark:text-amber-300
                    "
                >

                    <span
                        className="
                            fs-ny-old
                            col-start-1 row-start-1
                        "
                    >

                        {previous.slice(-1)}

                    </span>

                    <span
                        className="
                            fs-ny-new
                            col-start-1 row-start-1
                        "
                    >

                        {year.slice(-1)}

                    </span>

                    <span
                        className="
                            fs-ny-slice

                            col-start-1 row-start-1

                            text-cyan-400
                        "
                    >

                        {year.slice(-1)}

                    </span>

                </span>

            </div>

        </div>

    );

});


// =========================================================
// PROGRESS
// =========================================================

const GreetingProgress = memo(function GreetingProgress({

    current,

    total,

    onChange,

}) {

    return (

        <div
            className="
                flex items-center
                gap-4
            "
        >

            <div
                className="
                    flex flex-1
                    items-center gap-2
                "
            >

                {Array.from(
                    { length: total },
                    (_, index) => (

                        <button

                            key={index}

                            type="button"

                            onClick={() => onChange(index)}

                            aria-label={`${index + 1}-tilak`}

                            aria-current={
                                index === current
                                    ? "step"
                                    : undefined
                            }

                            className="
                                flex h-7 flex-1
                                items-center

                                rounded-md

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-cyan-400
                            "

                        >

                            <span
                                className={`
                                    h-1 w-full

                                    rounded-full

                                    transition-colors
                                    duration-300

                                    ${
                                        index === current

                                            ? `
                                                bg-gradient-to-r
                                                from-cyan-400
                                                to-violet-500
                                            `

                                            : index < current

                                                ? `
                                                    bg-cyan-500
                                                    dark:bg-cyan-400
                                                `

                                                : `
                                                    bg-slate-200
                                                    dark:bg-white/10
                                                `
                                    }
                                `}
                            />

                        </button>

                    )
                )}

            </div>


            <span
                className="
                    shrink-0

                    font-mono
                    text-xs font-semibold

                    text-slate-500
                    dark:text-slate-400
                "
            >

                <span
                    className="
                        text-cyan-700
                        dark:text-cyan-300
                    "
                >

                    {String(current + 1).padStart(2, "0")}

                </span>

                {" / "}

                {String(total).padStart(2, "0")}

            </span>

        </div>

    );

});


// =========================================================
// MAIN COMPONENT
// =========================================================

function NewYearGreeting({

    username = "",

    authReady = true,

    autoOpen = true,

}) {

    const dialogRef = useRef(null);

    const touchStartRef = useRef(null);

    const titleId = useId();

    const descriptionId = useId();


    // =====================================================
    // STATE
    // =====================================================

    const [openFor, setOpenFor] =
        useState(null);

    const [current, setCurrent] =
        useState(0);

    const [direction, setDirection] =
        useState("next");


    // =====================================================
    // USER DATA
    // =====================================================

    const displayName = useMemo(

        () => getGreetingDisplayName(username),

        [username]

    );

    const storageKey = useMemo(

        () =>
            `${getGreetingStorageKey(username)}:letter-v3`,

        [username]

    );

    const greetings = useMemo(

        () => getNewYearGreetings(username),

        [username]

    );


    // =====================================================
    // COMPUTED VALUES
    // =====================================================

    const greeting =
        greetings[current];

    const isFirst =
        current === 0;

    const isLast =
        current === greetings.length - 1;

    const isOpen =

        authReady &&

        openFor === storageKey &&

        Boolean(greeting);


    // =====================================================
    // AUTOMATIC OPEN
    // =====================================================

    useEffect(() => {

        if (

            !authReady ||

            !autoOpen ||

            !greetings.length ||

            hasSeenGreeting(storageKey)

        ) {

            return undefined;

        }

        const timer = window.setTimeout(() => {

            if (!hasSeenGreeting(storageKey)) {

                setDirection("next");

                setCurrent(0);

                setOpenFor(storageKey);

            }

        }, 700);

        return () => {

            window.clearTimeout(timer);

        };

    }, [

        authReady,

        autoOpen,

        storageKey,

        greetings.length,

    ]);


    // =====================================================
    // NATIVE MODAL CONTROLLER
    // =====================================================

    useEffect(() => {

        const dialog =
            dialogRef.current;

        if (!dialog) {

            return;

        }

        if (isOpen && !dialog.open) {

            dialog.showModal();

            dialog.scrollTop = 0;

            markGreetingSeen(storageKey);

        } else if (!isOpen && dialog.open) {

            dialog.close();

        }

    }, [

        isOpen,

        storageKey,

    ]);


    // =====================================================
    // RESET SCROLL
    // =====================================================

    useEffect(() => {

        if (isOpen && dialogRef.current) {

            dialogRef.current.scrollTop = 0;

        }

    }, [

        current,

        isOpen,

    ]);


    // =====================================================
    // OPEN / CLOSE
    // =====================================================

    const openGreeting = () => {

        if (!authReady || !greetings.length) {

            return;

        }

        setDirection("next");

        setCurrent(0);

        setOpenFor(storageKey);

    };


    const closeGreeting = () => {

        setOpenFor(null);

    };


    // =====================================================
    // CHANGE GREETING
    // =====================================================

    const changeGreeting = (index) => {

        if (

            index < 0 ||

            index >= greetings.length ||

            index === current

        ) {

            return;

        }

        setDirection(
            index > current
                ? "next"
                : "previous"
        );

        setCurrent(index);

    };


    const nextGreeting = () => {

        if (isLast) {

            closeGreeting();

            return;

        }

        changeGreeting(current + 1);

    };


    const previousGreeting = () => {

        changeGreeting(current - 1);

    };


    // =====================================================
    // KEYBOARD
    // =====================================================

    const handleKeyDown = (event) => {

        if (

            event.altKey ||

            event.ctrlKey ||

            event.metaKey

        ) {

            return;

        }

        if (

            event.key === "ArrowRight" &&

            !isLast

        ) {

            event.preventDefault();

            nextGreeting();

        }

        if (

            event.key === "ArrowLeft" &&

            !isFirst

        ) {

            event.preventDefault();

            previousGreeting();

        }

    };


    // =====================================================
    // MOBILE SWIPE
    // =====================================================

    const handleTouchStart = (event) => {

        if (event.touches.length !== 1) {

            touchStartRef.current = null;

            return;

        }

        const touch = event.touches[0];

        touchStartRef.current = {

            x: touch.clientX,

            y: touch.clientY,

        };

    };


    const handleTouchEnd = (event) => {

        const start =
            touchStartRef.current;

        const touch =
            event.changedTouches[0];

        touchStartRef.current = null;

        if (!start || !touch) {

            return;

        }

        const deltaX =
            touch.clientX - start.x;

        const deltaY =
            touch.clientY - start.y;

        if (

            Math.abs(deltaX) < 50 ||

            Math.abs(deltaY) >= Math.abs(deltaX)

        ) {

            return;

        }

        if (deltaX < 0 && !isLast) {

            nextGreeting();

        }

        if (deltaX > 0 && !isFirst) {

            previousGreeting();

        }

    };


    // =====================================================
    // EMPTY COLLECTION PROTECTION
    // =====================================================

    if (!greeting) {

        return null;

    }


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <>

            <style>

                {greetingStyles}

            </style>


            {/* =============================================
                NAVBAR BUTTON
            ============================================== */}

            <button

                type="button"

                onClick={openGreeting}

                disabled={!authReady}

                title="Yangi yil tabrigi"

                aria-label="Yangi yil tabrigini ochish"

                aria-haspopup="dialog"

                className="
                    relative inline-flex

                    h-10 w-10
                    shrink-0

                    items-center justify-center

                    rounded-xl border

                    border-amber-300/60
                    bg-amber-50

                    text-amber-600

                    transition-all duration-200

                    hover:bg-amber-100

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-amber-400

                    disabled:opacity-50

                    dark:border-amber-400/20
                    dark:bg-amber-400/[0.08]
                    dark:text-amber-300

                    dark:hover:bg-amber-400/15
                "

            >

                <PartyPopper size={19} />

                <span
                    aria-hidden="true"
                    className="
                        absolute -right-0.5 -top-0.5

                        h-2.5 w-2.5

                        rounded-full
                        bg-amber-400

                        ring-2 ring-white
                        dark:ring-[#0d1117]

                        motion-safe:animate-pulse
                    "
                />

            </button>


            {/* =============================================
                GREETING MODAL
            ============================================== */}

            <dialog

                ref={dialogRef}

                aria-labelledby={titleId}

                aria-describedby={descriptionId}

                onKeyDown={handleKeyDown}

                onClose={() => {

                    if (!dialogRef.current?.open) {

                        closeGreeting();

                    }

                }}

                onClick={(event) => {

                    if (

                        event.target ===

                        event.currentTarget

                    ) {

                        closeGreeting();

                    }

                }}

                className="
                    fs-ny-modal

                    fixed inset-0
                    m-auto

                    w-[calc(100%_-_1.5rem)]
                    max-w-[600px]

                    overflow-y-auto

                    rounded-[26px]
                    border p-0

                    border-slate-200
                    bg-white
                    text-slate-900

                    shadow-2xl

                    dark:border-white/10
                    dark:bg-[#0b1220]
                    dark:text-white
                "

            >

                <div
                    className="
                        relative overflow-hidden
                    "
                >

                    {/* TOP ACCENT LINE */}

                    <div
                        aria-hidden="true"
                        className="
                            h-[3px]

                            bg-gradient-to-r
                            from-cyan-400
                            via-violet-500
                            to-amber-400
                        "
                    />


                    {/* BACKGROUND */}

                    <BackgroundStars />


                    <div
                        aria-hidden="true"
                        className="
                            pointer-events-none

                            absolute -left-28 -top-28

                            h-72 w-72

                            rounded-full
                            bg-cyan-500/[0.07]

                            blur-3xl
                        "
                    />

                    <div
                        aria-hidden="true"
                        className="
                            pointer-events-none

                            absolute -bottom-28 -right-28

                            h-72 w-72

                            rounded-full

                            bg-violet-500/[0.08]

                            blur-3xl
                        "
                    />


                    {/* FINAL GREETING CONFETTI */}

                    {isOpen && isLast && (

                        <Confetti />

                    )}


                    {/* =====================================
                        HEADER
                    ====================================== */}

                    <header
                        className="
                            relative flex

                            items-center justify-between

                            px-4 pt-3

                            sm:px-6 sm:pt-4
                        "
                    >

                        <div
                            className="
                                flex items-center gap-2

                                font-mono
                                text-[10px] font-bold

                                tracking-[0.15em]

                                text-slate-500
                                dark:text-slate-400
                            "
                        >

                            <Sparkles
                                size={15}
                                className="
                                    text-amber-500
                                "
                            />

                            FSOCIETY · NEW YEAR

                        </div>


                        <button

                            type="button"

                            autoFocus

                            onClick={closeGreeting}

                            aria-label="Yopish"

                            className="
                                grid h-9 w-9
                                place-items-center

                                rounded-xl

                                bg-slate-100
                                text-slate-500

                                transition-colors

                                hover:bg-red-50
                                hover:text-red-500

                                dark:bg-white/[0.05]
                                dark:text-slate-400

                                dark:hover:bg-red-400/10
                                dark:hover:text-red-400
                            "

                        >

                            <X size={18} />

                        </button>

                    </header>


                    {/* =====================================
                        CONTENT
                    ====================================== */}

                    <div
                        className="
                            relative

                            px-5 pb-5

                            sm:px-8 sm:pb-6
                        "
                    >

                        {/* GLITCH YEAR */}

                        {isOpen && <GlitchYear />}


                        {/* =================================
                            PERSONAL LETTER
                        ================================== */}

                        <div

                            aria-live="polite"

                            aria-atomic="true"

                            onTouchStart={handleTouchStart}

                            onTouchEnd={handleTouchEnd}

                            onTouchCancel={() => {

                                touchStartRef.current = null;

                            }}

                            className="
                                min-w-0
                                touch-pan-y
                                overflow-hidden
                            "

                        >

                            <article

                                key={`${storageKey}-${current}`}

                                className={`
                                    text-center

                                    ${
                                        direction === "next"

                                            ? "fs-ny-next"

                                            : "fs-ny-previous"
                                    }
                                `}

                            >

                                {/* TITLE + USERNAME */}

                                <h2
                                    id={titleId}
                                    className="
                                        mt-3

                                        break-words

                                        text-[22px]
                                        font-extrabold

                                        leading-tight
                                        tracking-tight

                                        sm:text-[27px]
                                    "
                                >

                                    {greeting.title},{" "}

                                    <span
                                        className="
                                            bg-gradient-to-r

                                            from-cyan-600
                                            to-violet-600

                                            bg-clip-text
                                            text-transparent

                                            dark:from-cyan-300
                                            dark:to-violet-300

                                            [overflow-wrap:anywhere]
                                        "
                                    >

                                        {displayName}

                                    </span>

                                    !

                                </h2>


                                {/* PERSONAL MESSAGE */}

                                <div
                                    id={descriptionId}
                                    className="
                                        mt-4 space-y-3

                                        break-words

                                        text-[14px]

                                        leading-[1.65]

                                        text-slate-600

                                        dark:text-slate-300

                                        sm:text-[15px]
                                    "
                                >

                                    <p>

                                        {greeting.message}

                                    </p>

                                    <p>

                                        {greeting.wish}

                                    </p>

                                </div>


                                {/* HIGHLIGHTED ENDING */}

                                <div
                                    className={`
                                        mt-4

                                        text-sm font-semibold

                                        leading-relaxed

                                        ${
                                            ACCENTS[greeting.accent]
                                            ||
                                            ACCENTS.gold
                                        }
                                    `}
                                >

                                    {greeting.ending}

                                </div>

                            </article>

                        </div>


                        {/* =================================
                            SIGNATURE
                        ================================== */}

                        <div
                            className="
                                mt-4

                                flex flex-wrap

                                items-center
                                justify-center

                                gap-1

                                text-xs

                                text-slate-500
                                dark:text-slate-400
                            "
                        >

                            <span>

                                Samimiy tilaklar bilan,

                            </span>

                            <span
                                className="
                                    font-semibold

                                    text-slate-800
                                    dark:text-slate-200
                                "
                            >

                                FSociety jamoasi ❤️

                            </span>

                        </div>


                        {/* DIVIDER */}

                        <div
                            className="
                                mt-4

                                h-px

                                bg-gradient-to-r

                                from-transparent
                                via-slate-300
                                to-transparent

                                dark:via-white/15
                            "
                        />


                        {/* =================================
                            PROGRESS
                        ================================== */}

                        <div className="mt-2">

                            <GreetingProgress

                                current={current}

                                total={greetings.length}

                                onChange={changeGreeting}

                            />

                        </div>


                        {/* =================================
                            BUTTONS
                        ================================== */}

                        <div
                            className="
                                mt-2 flex
                                items-center gap-3
                            "
                        >

                            {/* PREVIOUS */}

                            <button

                                type="button"

                                onClick={previousGreeting}

                                disabled={isFirst}

                                aria-label="Oldingi tilak"

                                title="Oldingi tilak"

                                className="
                                    grid h-11 w-11
                                    shrink-0 place-items-center

                                    rounded-xl border

                                    border-slate-200
                                    bg-slate-100
                                    text-slate-700

                                    transition-colors

                                    hover:bg-slate-200

                                    disabled:cursor-not-allowed
                                    disabled:opacity-30

                                    dark:border-white/10
                                    dark:bg-white/[0.05]
                                    dark:text-slate-200

                                    dark:hover:bg-white/10
                                "

                            >

                                <ArrowLeft size={18} />

                            </button>


                            {/* NEXT / FINISH */}

                            <button

                                type="button"

                                onClick={nextGreeting}

                                className={`
                                    flex h-11
                                    min-w-0 flex-1

                                    items-center
                                    justify-center

                                    gap-2

                                    rounded-xl

                                    bg-gradient-to-r

                                    px-4

                                    text-sm font-semibold
                                    text-white

                                    shadow-lg

                                    transition-all duration-200

                                    hover:brightness-110

                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-violet-400

                                    ${
                                        isLast

                                            ? `
                                                from-emerald-600
                                                to-teal-600

                                                shadow-emerald-500/20
                                            `

                                            : `
                                                from-indigo-600
                                                to-violet-600

                                                shadow-violet-500/20
                                            `
                                    }
                                `}

                            >

                                {isLast ? (

                                    <>

                                        <Heart size={18} />

                                        Rahmat, FSociety!

                                    </>

                                ) : (

                                    <>

                                        Keyingi tilak

                                        <ArrowRight size={18} />

                                    </>

                                )}

                            </button>

                        </div>

                    </div>

                </div>

            </dialog>

        </>

    );

}


// =========================================================
// EXPORT
// =========================================================

export default memo(NewYearGreeting);
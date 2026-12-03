// src/components/loading/FSocietySystemLoader.jsx

import React, {
    memo,
    useId,
} from "react";

// =========================================================
// FSOCIETY — GEOMETRIC TYPEWRITER LOADER
// =========================================================
//
// Features:
//
// - Nine geometric logo pieces
// - Logo assembly animation
// - Typewriter wordmark animation
// - Blinking typing cursor
// - Minimal loading line
// - Soft dotted background
// - No rectangular panel
// - No external logo images
// - No JavaScript timers
// - No artificial loading delays
// - Dark / Light mode
// - Responsive design
// - Reduced motion support
//
// =========================================================

// =========================================================
// LOGO PIECES
// =========================================================

const LOGO_PIECES = [
    {
        id: "f-top-left",
        color: "blue",

        path: `
            M 135 54
            H 223
            L 181 121
            H 93
            Z
        `,

        x: -65,
        y: -45,
        rotation: -12,
        delay: 0,
    },

    {
        id: "f-top-right",
        color: "blue",

        path: `
            M 223 54
            H 310
            L 248 121
            H 181
            Z
        `,

        x: 40,
        y: -65,
        rotation: 10,
        delay: 90,
    },

    {
        id: "f-bottom-left",
        color: "blue",

        path: `
            M 89 133
            H 160
            L 144 198
            L 85 292
            H 45
            L 20 253
            Z
        `,

        x: -80,
        y: 45,
        rotation: -14,
        delay: 170,
    },

    {
        id: "f-bottom-right",
        color: "blue",

        path: `
            M 160 133
            H 234
            L 285 198
            H 144
            Z
        `,

        x: -30,
        y: 60,
        rotation: 12,
        delay: 250,
    },

    {
        id: "s-top",
        color: "purple",

        path: `
            M 332 54
            H 495
            L 440 121
            H 339
            L 324 134
            L 252 132
            Z
        `,

        x: 65,
        y: -55,
        rotation: 15,
        delay: 320,
    },

    {
        id: "s-center",
        color: "purple",

        path: `
            M 252 132
            L 324 134
            L 417 228
            H 327
            Z
        `,

        x: 80,
        y: 0,
        rotation: -12,
        delay: 400,
    },

    {
        id: "s-bottom",
        color: "purple",

        path: `
            M 327 228
            H 417
            L 355 292
            H 157
            L 199 228
            Z
        `,

        x: 50,
        y: 65,
        rotation: 10,
        delay: 480,
    },

    {
        id: "red-left",
        color: "red",

        path: `
            M 67 83
            H 143
            L 130 104
            H 54
            Z
        `,

        x: -90,
        y: 0,
        rotation: 0,
        delay: 560,
    },

    {
        id: "red-right",
        color: "red",

        path: `
            M 375 169
            H 466
            L 451 191
            H 361
            Z
        `,

        x: 90,
        y: 0,
        rotation: 0,
        delay: 620,
    },
];

// =========================================================
// COMPLETE LOGO GEOMETRY
// =========================================================
//
// The complete logo replaces the individual pieces
// after the assembly animation finishes.
//
// This prevents visible seams between SVG pieces.
//
// =========================================================

const COMPLETE_LOGO = [
    {
        id: "complete-f",
        color: "blue",

        path: `
            M 135 54
            H 310
            L 248 121
            H 93
            Z

            M 89 133
            H 234
            L 285 198
            H 144
            L 85 292
            H 45
            L 20 253
            Z
        `,
    },

    {
        id: "complete-s",
        color: "purple",

        path: `
            M 332 54
            H 495
            L 440 121
            H 339
            L 324 134
            L 417 228
            L 355 292
            H 157
            L 199 228
            H 327
            L 252 132
            Z
        `,
    },

    {
        id: "complete-accents",
        color: "red",

        path: `
            M 67 83
            H 143
            L 130 104
            H 54
            Z

            M 375 169
            H 466
            L 451 191
            H 361
            Z
        `,
    },
];

// =========================================================
// LOADER ANIMATION STYLES
// =========================================================

const LOADER_STYLES = `

    /* ====================================================
       SOFT DOTTED BACKGROUND
    ==================================================== */

    .fs-loader-grid {
        background-image: radial-gradient(
            currentColor 0.7px,
            transparent 0.9px
        );

        background-size: 9px 9px;

        background-position: center;

        -webkit-mask-image: radial-gradient(
            ellipse at center,
            black 0%,
            black 18%,
            rgba(0, 0, 0, 0.75) 38%,
            rgba(0, 0, 0, 0.25) 60%,
            transparent 78%
        );

        mask-image: radial-gradient(
            ellipse at center,
            black 0%,
            black 18%,
            rgba(0, 0, 0, 0.75) 38%,
            rgba(0, 0, 0, 0.25) 60%,
            transparent 78%
        );
    }

    /* ====================================================
       LOGO ASSEMBLY ANIMATION
    ==================================================== */

    @keyframes fsLoaderPieceAssembly {
        0% {
            opacity: 0;

            transform:
                translate(
                    var(--fs-piece-x),
                    var(--fs-piece-y)
                )
                rotate(var(--fs-piece-rotation))
                scale(0.78);
        }

        35% {
            opacity: 0.75;
        }

        100% {
            opacity: 1;

            transform:
                translate(0px, 0px)
                rotate(0deg)
                scale(1);
        }
    }

    .fs-loader-piece {
        opacity: 0;

        transform-box: fill-box;

        transform-origin: center;

        animation:
            fsLoaderPieceAssembly
            380ms
            cubic-bezier(0.16, 1, 0.3, 1)
            both;

        animation-delay: var(--fs-piece-delay);
    }

    /* ====================================================
       REMOVE INDIVIDUAL PIECES AFTER ASSEMBLY
    ==================================================== */

    @keyframes fsLoaderHidePieces {
        from {
            opacity: 1;
        }

        to {
            opacity: 0;
        }
    }

    .fs-loader-pieces {
        animation:
            fsLoaderHidePieces
            100ms
            linear
            1020ms
            forwards;
    }

    /* ====================================================
       COMPLETE LOGO
    ==================================================== */

    @keyframes fsLoaderCompleteLogo {
        from {
            opacity: 0;
        }

        to {
            opacity: 1;
        }
    }

    .fs-loader-complete-logo {
        opacity: 0;

        animation:
            fsLoaderCompleteLogo
            100ms
            linear
            1020ms
            forwards;
    }

    /* ====================================================
       TYPEWRITER ANIMATION
    ==================================================== */

    @keyframes fsLoaderTyping {
        0% {
            width: 0;

            animation-timing-function:
                steps(var(--fs-letter-count), end);
        }

        32% {
            width: var(--fs-word-width);

            animation-timing-function: linear;
        }

        68% {
            width: var(--fs-word-width);

            animation-timing-function:
                steps(var(--fs-letter-count), end);
        }

        90% {
            width: 0;

            animation-timing-function: linear;
        }

        100% {
            width: 0;
        }
    }

    .fs-loader-typewriter {
        width: 0;

        box-sizing: content-box;

        overflow: hidden;

        white-space: nowrap;

        animation:
            fsLoaderTyping
            3000ms
            linear
            350ms
            infinite;
    }

    /* ====================================================
       TYPING CURSOR
    ==================================================== */

    @keyframes fsLoaderCursorBlink {
        0%,
        49% {
            border-right-color: var(--fs-cursor-color);
        }

        50%,
        100% {
            border-right-color: transparent;
        }
    }

    .fs-loader-cursor {
        --fs-cursor-color: #0891b2;

        border-right: 2px solid var(--fs-cursor-color);

        animation:
            fsLoaderTyping
            3000ms
            linear
            350ms
            infinite,

            fsLoaderCursorBlink
            650ms
            step-end
            infinite;
    }

    .dark .fs-loader-cursor {
        --fs-cursor-color: #67e8f9;
    }

    /* ====================================================
       INDETERMINATE LOADING LINE
    ==================================================== */

    @keyframes fsLoaderProgress {
        0% {
            transform: translateX(-100%);
        }

        100% {
            transform: translateX(250%);
        }
    }

    .fs-loader-progress {
        animation:
            fsLoaderProgress
            1500ms
            ease-in-out
            infinite;
    }

    /* ====================================================
       REDUCED MOTION
    ==================================================== */

    @media (prefers-reduced-motion: reduce) {

        .fs-loader-piece {
            animation: none !important;
        }

        .fs-loader-pieces {
            animation: none !important;

            opacity: 0 !important;
        }

        .fs-loader-complete-logo {
            animation: none !important;

            opacity: 1 !important;
        }

        .fs-loader-typewriter,
        .fs-loader-cursor {
            animation: none !important;

            width: var(--fs-word-width) !important;

            border-right-color: transparent !important;
        }

        .fs-loader-progress {
            animation: none !important;

            transform: translateX(75%) !important;
        }
    }
`;

// =========================================================
// DOTTED BACKGROUND
// =========================================================
//
// No border.
// No rectangular panel.
// No hard background edges.
//
// The dots gradually disappear toward the edges.
//
// =========================================================

const LoaderBackground = memo(
    function LoaderBackground() {
        return (
            <div
                aria-hidden="true"

                className="
                    fs-loader-grid

                    pointer-events-none

                    absolute
                    left-1/2
                    top-1/2

                    h-[250px]
                    w-[320px]
                    max-w-full

                    -translate-x-1/2
                    -translate-y-1/2

                    text-slate-400

                    opacity-60

                    sm:h-[290px]
                    sm:w-[380px]

                    dark:text-slate-500
                    dark:opacity-50
                "
            />
        );
    }
);

// =========================================================
// FSOCIETY GEOMETRIC LOGO
// =========================================================

const FSocietyGeometricLogo = memo(
    function FSocietyGeometricLogo() {
        const instanceId = useId().replace(
            /[^a-zA-Z0-9_-]/g,
            ""
        );

        const gradientIds = {
            blue: `fs-loader-blue-${instanceId}`,

            purple: `fs-loader-purple-${instanceId}`,

            red: `fs-loader-red-${instanceId}`,
        };

        const getFill = (color) =>
            `url(#${gradientIds[color]})`;

        return (
            <svg
                xmlns="http://www.w3.org/2000/svg"

                viewBox="0 35 512 276"

                fill="none"

                aria-hidden="true"

                focusable="false"

                className="
                    block

                    h-auto

                    w-[112px]

                    select-none

                    overflow-visible

                    sm:w-[128px]
                "
            >
                {/* =========================================
                    LOGO GRADIENTS
                ========================================= */}

                <defs>
                    {/* BLUE — F LETTER */}

                    <linearGradient
                        id={gradientIds.blue}

                        x1="20"
                        y1="54"

                        x2="310"
                        y2="292"

                        gradientUnits="userSpaceOnUse"
                    >
                        <stop
                            offset="0%"
                            stopColor="#079DDE"
                        />

                        <stop
                            offset="100%"
                            stopColor="#087BCD"
                        />
                    </linearGradient>

                    {/* PURPLE — S LETTER */}

                    <linearGradient
                        id={gradientIds.purple}

                        x1="252"
                        y1="54"

                        x2="495"
                        y2="292"

                        gradientUnits="userSpaceOnUse"
                    >
                        <stop
                            offset="0%"
                            stopColor="#5850EC"
                        />

                        <stop
                            offset="100%"
                            stopColor="#4840DC"
                        />
                    </linearGradient>

                    {/* RED ACCENTS */}

                    <linearGradient
                        id={gradientIds.red}

                        x1="0%"
                        y1="0%"

                        x2="100%"
                        y2="100%"
                    >
                        <stop
                            offset="0%"
                            stopColor="#FF3048"
                        />

                        <stop
                            offset="100%"
                            stopColor="#E71936"
                        />
                    </linearGradient>
                </defs>

                {/* =========================================
                    ANIMATED LOGO PIECES
                ========================================= */}

                <g className="fs-loader-pieces">
                    {LOGO_PIECES.map((piece) => (
                        <path
                            key={piece.id}

                            d={piece.path}

                            fill={getFill(piece.color)}

                            className="fs-loader-piece"

                            style={{
                                "--fs-piece-x":
                                    `${piece.x}px`,

                                "--fs-piece-y":
                                    `${piece.y}px`,

                                "--fs-piece-rotation":
                                    `${piece.rotation}deg`,

                                "--fs-piece-delay":
                                    `${piece.delay}ms`,
                            }}
                        />
                    ))}
                </g>

                {/* =========================================
                    FINAL ASSEMBLED LOGO
                ========================================= */}

                <g className="fs-loader-complete-logo">
                    {COMPLETE_LOGO.map((piece) => (
                        <path
                            key={piece.id}

                            d={piece.path}

                            fill={getFill(piece.color)}
                        />
                    ))}
                </g>
            </svg>
        );
    }
);

// =========================================================
// FSOCIETY TYPEWRITER WORDMARK
// =========================================================
//
// F|
// FS|
// FSo|
// FSoc|
// FSoci|
// FSocie|
// FSociet|
// FSociety|
//
// Monospace characters ensure that each animation
// step reveals exactly one character.
//
// No JavaScript timers.
// No React state updates.
//
// =========================================================

const LoaderWordmark = memo(
    function LoaderWordmark({
        title = "FSociety",
    }) {
        const safeTitle =
            typeof title === "string" &&
            title.trim()
                ? title.trim()
                : "FSociety";

        const letterCount =
            Array.from(safeTitle).length;

        return (
            <div
                aria-hidden="true"

                className="
                    relative

                    inline-flex

                    select-none

                    items-center
                    justify-center

                    font-mono

                    text-[24px]
                    font-black

                    leading-[1.3]

                    sm:text-[28px]
                "

                style={{
                    "--fs-letter-count":
                        letterCount,

                    "--fs-word-width":
                        `${letterCount}ch`,
                }}
            >
                {/* =========================================
                    STABLE WORDMARK WIDTH

                    Reserve the full title width.

                    Prevent layout shifts while typing.
                ========================================= */}

                <span
                    className="
                        invisible

                        whitespace-nowrap
                    "
                >
                    {safeTitle}
                </span>

                {/* =========================================
                    TYPEWRITER TEXT + CURSOR
                ========================================= */}

                <div
                    className="
                        fs-loader-typewriter
                        fs-loader-cursor

                        absolute

                        bottom-0
                        left-0
                        top-0
                    "
                >
                    <span
                        className="
                            inline-block

                            whitespace-nowrap

                            bg-gradient-to-r

                            from-cyan-600
                            via-blue-600
                            to-indigo-600

                            bg-clip-text

                            text-transparent

                            dark:from-cyan-400
                            dark:via-blue-400
                            dark:to-indigo-400
                        "
                    >
                        {safeTitle}
                    </span>
                </div>
            </div>
        );
    }
);

// =========================================================
// LOADER PROGRESS
// =========================================================
//
// Indeterminate progress line.
//
// The actual loading percentage is not available.
//
// =========================================================

const LoaderProgress = memo(
    function LoaderProgress() {
        return (
            <div
                aria-hidden="true"

                className="
                    relative

                    h-[2px]

                    w-full
                    max-w-[160px]

                    overflow-hidden

                    rounded-full

                    bg-slate-200

                    sm:max-w-[180px]

                    dark:bg-white/[0.08]
                "
            >
                <div
                    className="
                        fs-loader-progress

                        absolute

                        inset-y-0
                        left-0

                        w-[40%]

                        rounded-full

                        bg-gradient-to-r

                        from-cyan-500
                        via-blue-500
                        to-indigo-500

                        dark:from-cyan-300
                        dark:via-blue-400
                        dark:to-indigo-400
                    "
                />
            </div>
        );
    }
);

// =========================================================
// MAIN SYSTEM LOADER
// =========================================================

function FSocietySystemLoader({
    fullscreen = true,

    title = "FSociety",

    className = "",
}) {
    return (
        <div
            role="status"

            aria-live="polite"

            className={`
                relative

                isolate

                flex

                w-full
                min-w-0

                items-center
                justify-center

                px-4
                py-5

                ${
                    fullscreen
                        ? "min-h-screen min-h-[100dvh]"
                        : ""
                }

                ${className}
            `}
        >
            {/* =============================================
                ANIMATION CSS
            ============================================= */}

            <style>
                {LOADER_STYLES}
            </style>

            {/* =============================================
                ACCESSIBLE LOADING STATUS
            ============================================= */}

            <span className="sr-only">
                FSociety yuklanmoqda.
            </span>

            {/* =============================================
                LOADER CONTENT

                No rectangular panel.
                No border.
                No rounded card.
                No separate background.
                No shadow.
            ============================================= */}

            <div
                className="
                    relative

                    flex

                    w-full
                    min-w-0
                    max-w-[380px]

                    min-h-[220px]

                    flex-col

                    items-center
                    justify-center

                    px-4
                    py-6
                "
            >
                {/* =========================================
                    SOFT DOTTED BACKGROUND
                ========================================= */}

                <LoaderBackground />

                {/* =========================================
                    GEOMETRIC LOGO
                ========================================= */}

                <div
                    className="
                        relative
                        z-10

                        flex

                        h-[82px]
                        w-full

                        items-center
                        justify-center

                        sm:h-[92px]
                    "
                >
                    <FSocietyGeometricLogo />
                </div>

                {/* =========================================
                    TYPEWRITER WORDMARK
                ========================================= */}

                <div
                    className="
                        relative
                        z-10

                        mt-2

                        flex

                        items-center
                        justify-center
                    "
                >
                    <LoaderWordmark
                        title={title}
                    />
                </div>

                {/* =========================================
                    MINIMAL LOADING LINE
                ========================================= */}

                <div
                    className="
                        relative
                        z-10

                        mt-5

                        flex

                        w-full

                        items-center
                        justify-center
                    "
                >
                    <LoaderProgress />
                </div>
            </div>
        </div>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(FSocietySystemLoader);
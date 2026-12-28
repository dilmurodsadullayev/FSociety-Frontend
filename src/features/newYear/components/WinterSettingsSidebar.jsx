import React, {
    memo,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    Snowflake,
    Lightbulb,
    Music2,
    X,
    Sparkles,
    Image as ImageIcon,
    Flame,
    Timer,
    Volume2,
    VolumeX,
} from "lucide-react";

import {
    useNewYear,
} from "../context/NewYearContext";

import {
    useWinterAudioContext,
} from "../context/WinterAudioContext";

import WinterSettingToggle from "./WinterSettingToggle";
import MusicPlayer from "./MusicPlayer";
import MusicPlaylist from "./MusicPlaylist";
import VolumeControl from "./VolumeControl";
import WinterRealisticTreeScene from "./WinterRealisticTreeScene";

import {
    fireworksAudio,
} from "../utils/fireworksAudio";


// =========================================================
// CONSTANTS
// =========================================================

const EFFECTS_COUNT = 4;

const FIREWORK_COOLDOWN_MS = 5_000;

const FIREWORK_COOLDOWN_KEY =
    "fsociety:fireworks-cooldown-until";

const FIREWORKS_AUDIO_KEY =
    "fsociety:fireworks-audio-prefs";

let sharedFireworksCooldownUntil = 0;


// =========================================================
// VOLUME NORMALIZATION
// =========================================================

const clampVolume = (value) => {
    const number = Number(value);

    return Number.isFinite(number)
        ? Math.min(1, Math.max(0, number))
        : 0.35;
};


// =========================================================
// FIREWORKS COOLDOWN
// =========================================================

const readCooldownUntil = () => {
    const now = Date.now();

    let saved = 0;

    if (typeof window !== "undefined") {
        try {
            saved =
                Number(
                    window.sessionStorage.getItem(
                        FIREWORK_COOLDOWN_KEY
                    )
                ) || 0;
        } catch {
            saved = 0;
        }
    }

    const validSaved =
        saved > now &&
        saved <= now + FIREWORK_COOLDOWN_MS
            ? saved
            : 0;

    return Math.max(
        sharedFireworksCooldownUntil,
        validSaved
    );
};


const persistCooldownUntil = (until) => {
    sharedFireworksCooldownUntil = until;

    try {
        window.sessionStorage.setItem(
            FIREWORK_COOLDOWN_KEY,
            String(until)
        );
    } catch {
        // In-memory cooldown remains available.
    }
};


// =========================================================
// FIREWORKS AUDIO PREFERENCES
// =========================================================

const readAudioPreferences = () => {
    const defaults = {
        enabled: true,
        volume: 0.35,
    };

    if (typeof window === "undefined") {
        return defaults;
    }

    try {
        const saved = JSON.parse(
            window.localStorage.getItem(
                FIREWORKS_AUDIO_KEY
            ) || "null"
        );

        if (!saved || typeof saved !== "object") {
            return defaults;
        }

        return {
            enabled:
                typeof saved.enabled === "boolean"
                    ? saved.enabled
                    : true,

            volume: clampVolume(saved.volume),
        };
    } catch {
        return defaults;
    }
};


const persistAudioPreferences = (
    enabled,
    volume
) => {
    try {
        window.localStorage.setItem(
            FIREWORKS_AUDIO_KEY,
            JSON.stringify({
                enabled,
                volume,
            })
        );
    } catch {
        // Local preferences remain available.
    }
};


// =========================================================
// ACCESSIBILITY
// =========================================================

const FOCUSABLE_SELECTOR = [
    "button:not([disabled])",
    "a[href]",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
].join(",");


// =========================================================
// GLITCH ANIMATION CELLS
// =========================================================

const GLITCH_GRID_CELLS = [
    { delay: "0ms", tx: "-4px", ty: "-4px" },
    { delay: "45ms", tx: "2px", ty: "-6px" },
    { delay: "90ms", tx: "5px", ty: "-3px" },
    { delay: "120ms", tx: "-6px", ty: "-1px" },
    { delay: "25ms", tx: "0px", ty: "0px" },
    { delay: "75ms", tx: "6px", ty: "1px" },
    { delay: "110ms", tx: "-5px", ty: "3px" },
    { delay: "55ms", tx: "2px", ty: "-2px" },
    { delay: "15ms", tx: "4px", ty: "4px" },
    { delay: "95ms", tx: "-4px", ty: "5px" },
    { delay: "35ms", tx: "1px", ty: "6px" },
    { delay: "80ms", tx: "5px", ty: "4px" },
];


// =========================================================
// MR ROBOT YEAR DISPLAY
// =========================================================

const MrRobotYearDisplay = memo(
    function MrRobotYearDisplay() {
        return (
            <div
                aria-label="Yangi yil animatsiyasi: 2026 dan 2027 ga o‘tish"
                className="
                    relative inline-flex items-center
                    select-none font-mono font-black
                    tracking-[0.06em] text-2xl
                    sm:text-[26px] leading-none
                "
            >
                <span
                    className="
                        text-slate-800 dark:text-white
                        drop-shadow-[0_1px_8px_rgba(6,182,212,0.22)]
                        dark:drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]
                    "
                >
                    202
                </span>

                <span
                    className="
                        relative inline-flex
                        h-[1.12em] w-[0.72em]
                        items-center justify-center
                        overflow-hidden
                    "
                >
                    <span
                        aria-hidden="true"
                        className="
                            fs-mr-digit-6
                            absolute inset-0 flex
                            items-center justify-center
                            text-slate-700 dark:text-slate-200
                        "
                    >
                        6
                    </span>

                    <span
                        aria-hidden="true"
                        className="
                            fs-mr-glitch-cyan
                            pointer-events-none
                            absolute inset-0 flex
                            items-center justify-center
                            text-cyan-600 dark:text-cyan-400
                            opacity-0
                        "
                    >
                        6
                    </span>

                    <span
                        aria-hidden="true"
                        className="
                            fs-mr-glitch-red
                            pointer-events-none
                            absolute inset-0 flex
                            items-center justify-center
                            text-rose-500 opacity-0
                        "
                    >
                        7
                    </span>

                    <span
                        aria-hidden="true"
                        className="
                            fs-mr-digit-7
                            absolute inset-0 flex
                            items-center justify-center
                            text-cyan-600 dark:text-cyan-300
                            drop-shadow-[0_2px_10px_rgba(6,182,212,0.35)]
                            dark:drop-shadow-[0_0_12px_rgba(34,211,238,0.85)]
                        "
                    >
                        7
                    </span>

                    <span
                        aria-hidden="true"
                        className="
                            pointer-events-none
                            absolute inset-0 grid
                            grid-cols-3 grid-rows-4
                            gap-[1px] p-[1px]
                        "
                    >
                        {GLITCH_GRID_CELLS.map(
                            (cell, index) => (
                                <span
                                    key={index}
                                    className="
                                        fs-mr-grid-cell
                                        rounded-[1px]
                                        bg-cyan-500
                                        dark:bg-cyan-400/90
                                        shadow-[0_0_4px_rgba(6,182,212,0.7)]
                                        opacity-0
                                    "
                                    style={{
                                        "--fs-delay": cell.delay,
                                        "--fs-tx": cell.tx,
                                        "--fs-ty": cell.ty,
                                    }}
                                />
                            )
                        )}
                    </span>
                </span>
            </div>
        );
    }
);


// =========================================================
// WINTER CARD ILLUSTRATION
// =========================================================

const WinterCardIllustration = memo(
    function WinterCardIllustration() {
        const uid = useId().replace(/:/g, "");

        const ids = {
            hillBackLight: `${uid}-hill-bl`,
            hillFrontLight: `${uid}-hill-fl`,
            hillBackDark: `${uid}-hill-bd`,
            hillFrontDark: `${uid}-hill-fd`,
            snowBody: `${uid}-snow-body`,
            snowHead: `${uid}-snow-head`,
            pineDark: `${uid}-pine-d`,
            pineLight: `${uid}-pine-l`,
            scarfGrad: `${uid}-scarf`,
        };

        return (
            <div
                aria-hidden="true"
                className="
                    pointer-events-none
                    relative mt-1 h-[112px]
                    w-full shrink-0 select-none
                    overflow-hidden
                "
            >

                {/* SNOW HILLS */}

                <svg
                    viewBox="0 0 392 112"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full"
                >
                    <defs>
                        <linearGradient
                            id={ids.hillBackLight}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.85" />
                            <stop offset="100%" stopColor="#bfdbfe" stopOpacity="0.98" />
                        </linearGradient>

                        <linearGradient
                            id={ids.hillFrontLight}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop offset="0%" stopColor="#f8fcff" stopOpacity="0.98" />
                            <stop offset="100%" stopColor="#e0f2fe" stopOpacity="1" />
                        </linearGradient>

                        <linearGradient
                            id={ids.hillBackDark}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop offset="0%" stopColor="#0f2744" stopOpacity="0.85" />
                            <stop offset="100%" stopColor="#09192e" stopOpacity="0.98" />
                        </linearGradient>

                        <linearGradient
                            id={ids.hillFrontDark}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop offset="0%" stopColor="#173558" stopOpacity="0.95" />
                            <stop offset="100%" stopColor="#0c1f36" stopOpacity="1" />
                        </linearGradient>
                    </defs>

                    <g className="fill-cyan-500/40 dark:fill-cyan-300/45">
                        <circle cx="48" cy="24" r="1.4" />
                        <circle cx="152" cy="18" r="1.8" />
                        <circle cx="215" cy="30" r="1.2" />
                        <circle cx="268" cy="16" r="1.6" />
                        <circle cx="352" cy="22" r="1.3" />
                    </g>

                    <g className="opacity-100 dark:opacity-0 transition-opacity duration-200">
                        <path
                            d="M0 72 Q 86 44, 198 66 T 392 54 L 392 112 L 0 112 Z"
                            fill={`url(#${ids.hillBackLight})`}
                        />

                        <path
                            d="M0 84 Q 130 64, 245 78 T 392 70 L 392 112 L 0 112 Z"
                            fill={`url(#${ids.hillFrontLight})`}
                        />

                        <path
                            d="M0 84 Q 130 64, 245 78 T 392 70"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="1.6"
                            opacity="0.9"
                        />
                    </g>

                    <g className="opacity-0 dark:opacity-100 transition-opacity duration-200">
                        <path
                            d="M0 72 Q 86 44, 198 66 T 392 54 L 392 112 L 0 112 Z"
                            fill={`url(#${ids.hillBackDark})`}
                        />

                        <path
                            d="M0 84 Q 130 64, 245 78 T 392 70 L 392 112 L 0 112 Z"
                            fill={`url(#${ids.hillFrontDark})`}
                        />

                        <path
                            d="M0 84 Q 130 64, 245 78 T 392 70"
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="1.2"
                            opacity="0.35"
                        />
                    </g>
                </svg>


                {/* WINTER TREES */}

                <svg
                    viewBox="0 0 155 104"
                    className="absolute bottom-0 left-1.5 h-[98px] w-[146px]"
                >
                    <defs>
                        <linearGradient
                            id={ids.pineLight}
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="1"
                        >
                            <stop offset="0%" stopColor="#0284c7" />
                            <stop offset="100%" stopColor="#075985" />
                        </linearGradient>

                        <linearGradient
                            id={ids.pineDark}
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="1"
                        >
                            <stop offset="0%" stopColor="#0891b2" />
                            <stop offset="100%" stopColor="#0c4a6e" />
                        </linearGradient>
                    </defs>

                    <g opacity="0.88">
                        <rect
                            x="25" y="76"
                            width="5" height="12"
                            rx="1.5"
                            className="fill-amber-900/70 dark:fill-slate-800"
                        />

                        <path
                            d="M27.5 28 L10 58 Q27.5 54 45 58 Z"
                            className="fill-sky-600/80 dark:fill-cyan-700/80"
                        />

                        <path
                            d="M27.5 44 L6 78 Q27.5 73 49 78 Z"
                            className="fill-sky-700/85 dark:fill-cyan-800/85"
                        />

                        <path
                            d="M27.5 28 L19 42 Q27.5 39 36 42 Z"
                            className="fill-white/95 dark:fill-sky-100/90"
                        />
                    </g>

                    <g>
                        <rect
                            x="70" y="82"
                            width="7" height="14"
                            rx="2"
                            className="fill-amber-950/75 dark:fill-slate-800"
                        />

                        <path
                            d="M73.5 44 L36 86 Q73.5 80 111 86 Z"
                            fill={`url(#${ids.pineLight})`}
                            className="opacity-100 dark:opacity-0"
                        />

                        <path
                            d="M73.5 44 L36 86 Q73.5 80 111 86 Z"
                            fill={`url(#${ids.pineDark})`}
                            className="opacity-0 dark:opacity-100"
                        />

                        <path
                            d="M73.5 26 L42 64 Q73.5 58 105 64 Z"
                            fill={`url(#${ids.pineLight})`}
                            className="opacity-100 dark:opacity-0"
                        />

                        <path
                            d="M73.5 26 L42 64 Q73.5 58 105 64 Z"
                            fill={`url(#${ids.pineDark})`}
                            className="opacity-0 dark:opacity-100"
                        />

                        <path
                            d="M73.5 10 L49 42 Q73.5 37 98 42 Z"
                            className="fill-cyan-600 dark:fill-cyan-500"
                        />

                        <path
                            d="M73.5 10 L62 25 Q68 23 73.5 26 Q79 23 85 25 Z"
                            className="fill-white dark:fill-sky-100"
                        />

                        <path
                            d="M52 40 Q63 36 73.5 41 Q84 36 95 40 L90 34 Q73.5 38 57 34 Z"
                            className="fill-white/95 dark:fill-sky-100/90"
                        />

                        <path
                            d="M45 62 Q59 57 73.5 62 Q88 57 102 62 L96 55 Q73.5 59 51 55 Z"
                            className="fill-white/95 dark:fill-sky-100/85"
                        />
                    </g>

                    <g opacity="0.82">
                        <path
                            d="M122 52 L109 80 Q122 76 135 80 Z"
                            className="fill-sky-700/75 dark:fill-cyan-800/80"
                        />

                        <path
                            d="M122 52 L116 64 Q122 61 128 64 Z"
                            className="fill-white/90 dark:fill-sky-100/85"
                        />
                    </g>
                </svg>


                {/* SNOWMAN */}

                <svg
                    viewBox="0 0 116 110"
                    className="absolute bottom-0 right-2.5 h-[104px] w-[110px]"
                >
                    <defs>
                        <radialGradient
                            id={ids.snowBody}
                            cx="38%"
                            cy="32%"
                            r="68%"
                        >
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="65%" stopColor="#f1f8ff" />
                            <stop offset="100%" stopColor="#cbdcf0" />
                        </radialGradient>

                        <radialGradient
                            id={ids.snowHead}
                            cx="36%"
                            cy="30%"
                            r="68%"
                        >
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="70%" stopColor="#f4f9ff" />
                            <stop offset="100%" stopColor="#d1e2f5" />
                        </radialGradient>

                        <linearGradient
                            id={ids.scarfGrad}
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="0"
                        >
                            <stop offset="0%" stopColor="#e11d48" />
                            <stop offset="50%" stopColor="#f43f5e" />
                            <stop offset="100%" stopColor="#be123c" />
                        </linearGradient>
                    </defs>

                    <ellipse
                        cx="58" cy="101"
                        rx="27" ry="5"
                        className="fill-sky-900/18 dark:fill-black/45"
                    />

                    <g
                        stroke="#6b3b1f"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                    >
                        <path d="M35 67 L15 54" />
                        <path d="M21 58 L16 49" strokeWidth="1.9" />
                        <path d="M19 56 L11 58" strokeWidth="1.9" />
                        <path d="M81 67 L101 52" />
                        <path d="M95 57 L100 47" strokeWidth="1.9" />
                        <path d="M97 55 L105 56" strokeWidth="1.9" />
                    </g>

                    <circle cx="14" cy="53" r="3.4" className="fill-cyan-500" />
                    <circle cx="102" cy="51" r="3.4" className="fill-cyan-500" />

                    <circle
                        cx="58" cy="80" r="21.5"
                        fill={`url(#${ids.snowBody})`}
                        className="stroke-sky-200/90 dark:stroke-cyan-300/35"
                        strokeWidth="1.4"
                    />

                    <path
                        d="M66 56 L77 77 L68 80 L59 59 Z"
                        fill={`url(#${ids.scarfGrad})`}
                    />

                    <line
                        x1="69" y1="78" x2="68" y2="82"
                        stroke="#fda4af"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                    />

                    <line
                        x1="72.5" y1="77" x2="72" y2="81.5"
                        stroke="#fda4af"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                    />

                    <line
                        x1="76" y1="76" x2="76" y2="80"
                        stroke="#fda4af"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                    />

                    <circle
                        cx="58" cy="45" r="15.5"
                        fill={`url(#${ids.snowHead})`}
                        className="stroke-sky-200/90 dark:stroke-cyan-300/35"
                        strokeWidth="1.4"
                    />

                    <circle cx="58" cy="74" r="2.3" className="fill-slate-800" />
                    <circle cx="58" cy="83" r="2.3" className="fill-slate-800" />
                    <circle cx="57.3" cy="73.3" r="0.7" className="fill-white/70" />
                    <circle cx="57.3" cy="82.3" r="0.7" className="fill-white/70" />

                    <rect
                        x="42" y="55.5"
                        width="32" height="7.5"
                        rx="3.75"
                        fill={`url(#${ids.scarfGrad})`}
                    />

                    <rect
                        x="45" y="58.2"
                        width="26" height="2"
                        rx="1"
                        className="fill-cyan-300/90"
                    />

                    <ellipse
                        cx="47.5" cy="47.5"
                        rx="3.1" ry="1.8"
                        className="fill-rose-300/75"
                    />

                    <ellipse
                        cx="68.5" cy="47.5"
                        rx="3.1" ry="1.8"
                        className="fill-rose-300/75"
                    />

                    <circle cx="52" cy="42" r="2.2" className="fill-slate-900" />
                    <circle cx="64" cy="42" r="2.2" className="fill-slate-900" />
                    <circle cx="51.3" cy="41.2" r="0.75" className="fill-white" />
                    <circle cx="63.3" cy="41.2" r="0.75" className="fill-white" />

                    <path
                        d="M58 44 L70 46.8 Q71.2 47.4 70 48.2 L58 49.2 Z"
                        className="fill-orange-500"
                    />

                    <path
                        d="M58.5 44.8 L68 46.8 L58.5 46.6 Z"
                        className="fill-amber-300/80"
                    />

                    <path
                        d="M52.5 50.8 Q 58 54.4 63.5 50.8"
                        fill="none"
                        stroke="#1e293b"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                    />

                    <g transform="rotate(-4 58 29)">
                        <rect
                            x="40" y="29"
                            width="36" height="4.2"
                            rx="2.1"
                            className="fill-slate-800 dark:fill-slate-900"
                        />

                        <rect
                            x="46" y="13"
                            width="24" height="17"
                            rx="3"
                            className="fill-slate-900 dark:fill-slate-950"
                        />

                        <rect
                            x="46" y="25"
                            width="24" height="3.2"
                            className="fill-cyan-400"
                        />

                        <path
                            d="M47 14 Q54 11 60 13.5 T70 14 L69 16.5 Q58 15 47 16.5 Z"
                            className="fill-white/95 dark:fill-sky-100/90"
                        />
                    </g>
                </svg>
            </div>
        );
    }
);


// =========================================================
// WINTER SETTINGS SIDEBAR
// =========================================================

function WinterSettingsSidebar({
    isOpen = false,
    onClose,
}) {
    const {
        settings,
        setSetting,
        toggleSetting,
        triggerFireworks,
    } = useNewYear();


    // =====================================================
    // GLOBAL MUSIC CONTROLLER
    // =====================================================

    const audio = useWinterAudioContext();

    const {
        play: playMusic,
        pause: pauseMusic,
    } = audio;


    // =====================================================
    // FIREWORKS STATE
    // =====================================================

    const [
        isFiring,
        setIsFiring,
    ] = useState(false);

    const fireworksTimerRef = useRef(null);

    const [
        cooldownUntil,
        setCooldownUntil,
    ] = useState(readCooldownUntil);

    const [
        clockNow,
        setClockNow,
    ] = useState(Date.now);

    const cooldownRef = useRef(cooldownUntil);

    const [
        localSound,
        setLocalSound,
    ] = useState(readAudioPreferences);


    // =====================================================
    // FIREWORKS SOUND SETTINGS
    // =====================================================

    const hasSharedAudioSettings =
        typeof setSetting === "function" &&
        typeof settings?.fireworksSoundEnabled === "boolean" &&
        typeof settings?.fireworksVolume === "number";

    const fireworksSoundEnabled =
        hasSharedAudioSettings
            ? settings.fireworksSoundEnabled
            : localSound.enabled;

    const fireworksVolume =
        hasSharedAudioSettings
            ? clampVolume(settings.fireworksVolume)
            : localSound.volume;

    const remainingSeconds = Math.max(
        0,
        Math.ceil(
            (cooldownUntil - clockNow) / 1000
        )
    );

    const isCoolingDown = remainingSeconds > 0;


    // =====================================================
    // RESTORE COOLDOWN
    // =====================================================

    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        setClockNow(Date.now());

        const until = Math.max(
            cooldownRef.current,
            readCooldownUntil()
        );

        if (until > cooldownRef.current) {
            cooldownRef.current = until;

            setCooldownUntil(until);
        }

        return undefined;
    }, [isOpen]);


    // =====================================================
    // COOLDOWN TIMER
    // =====================================================

    useEffect(() => {
        if (
            !isOpen ||
            cooldownUntil <= Date.now()
        ) {
            return undefined;
        }

        const timer = window.setInterval(() => {
            const now = Date.now();

            setClockNow(now);

            if (now >= cooldownUntil) {
                window.clearInterval(timer);
            }
        }, 250);

        return () => {
            window.clearInterval(timer);
        };
    }, [
        isOpen,
        cooldownUntil,
    ]);


    // =====================================================
    // FIREWORKS AUDIO SYNC
    // =====================================================

    useEffect(() => {
        fireworksAudio.setEnabled(
            fireworksSoundEnabled
        );

        fireworksAudio.setVolume(
            fireworksVolume
        );
    }, [
        fireworksSoundEnabled,
        fireworksVolume,
    ]);


    // =====================================================
    // FIREWORKS SOUND TOGGLE
    // =====================================================

    const handleFireworksSoundToggle = useCallback(() => {
        const next = !fireworksSoundEnabled;

        fireworksAudio.setEnabled(next);

        if (hasSharedAudioSettings) {
            setSetting(
                "fireworksSoundEnabled",
                next
            );
        } else {
            setLocalSound((previous) => ({
                ...previous,
                enabled: next,
            }));

            persistAudioPreferences(
                next,
                fireworksVolume
            );
        }

        if (next && fireworksVolume > 0) {
            void fireworksAudio.unlock();
        }
    }, [
        fireworksSoundEnabled,
        fireworksVolume,
        hasSharedAudioSettings,
        setSetting,
    ]);


    // =====================================================
    // FIREWORKS VOLUME
    // =====================================================

    const handleFireworksVolumeChange = useCallback(
        (event) => {
            const value = clampVolume(
                Number(event.target.value) / 100
            );

            fireworksAudio.setVolume(value);

            if (hasSharedAudioSettings) {
                setSetting(
                    "fireworksVolume",
                    value
                );
            } else {
                setLocalSound((previous) => ({
                    ...previous,
                    volume: value,
                }));

                persistAudioPreferences(
                    fireworksSoundEnabled,
                    value
                );
            }
        },
        [
            fireworksSoundEnabled,
            hasSharedAudioSettings,
            setSetting,
        ]
    );


    // =====================================================
    // SIDEBAR REFS
    // =====================================================

    const panelRef = useRef(null);

    const closeButtonRef = useRef(null);

    const previousFocusRef = useRef(null);

    const onCloseRef = useRef(onClose);

    onCloseRef.current = onClose;


    // =====================================================
    // ACTIVE EFFECTS
    // =====================================================

    const activeEffectsCount = useMemo(() => {
        return [
            settings.snowfallEnabled,
            settings.lightsEnabled,
            Boolean(settings.winterBackgroundEnabled),
            settings.musicEnabled,
        ].filter(Boolean).length;
    }, [
        settings.snowfallEnabled,
        settings.lightsEnabled,
        settings.winterBackgroundEnabled,
        settings.musicEnabled,
    ]);


    // =====================================================
    // LAUNCH FIREWORKS
    // =====================================================

    const handleLaunchFireworks = useCallback(() => {
        if (
            typeof window === "undefined" ||
            document.hidden
        ) {
            return;
        }

        if (
            window.matchMedia?.(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {
            return;
        }

        const now = Date.now();

        const nextAllowedAt = Math.max(
            cooldownRef.current,
            readCooldownUntil()
        );

        if (
            isFiring ||
            now < nextAllowedAt
        ) {
            setCooldownUntil(nextAllowedAt);
            setClockNow(now);

            return;
        }

        const until =
            now + FIREWORK_COOLDOWN_MS;

        cooldownRef.current = until;

        persistCooldownUntil(until);

        setCooldownUntil(until);
        setClockNow(now);
        setIsFiring(true);

        if (
            fireworksSoundEnabled &&
            fireworksVolume > 0
        ) {
            fireworksAudio.setEnabled(true);

            fireworksAudio.setVolume(
                fireworksVolume
            );

            void fireworksAudio.unlock();
        }

        if (typeof triggerFireworks === "function") {
            triggerFireworks();
        }

        window.dispatchEvent(
            new CustomEvent(
                "fsociety:launch-fireworks",
                {
                    detail: {
                        source: "winter-card",
                        timestamp: now,
                    },
                }
            )
        );

        if (fireworksTimerRef.current) {
            window.clearTimeout(
                fireworksTimerRef.current
            );
        }

        fireworksTimerRef.current =
            window.setTimeout(() => {
                setIsFiring(false);

                fireworksTimerRef.current = null;
            }, 950);
    }, [
        isFiring,
        triggerFireworks,
        fireworksSoundEnabled,
        fireworksVolume,
    ]);


    // =====================================================
    // FIREWORKS CLEANUP
    // =====================================================

    useEffect(() => {
        return () => {
            if (fireworksTimerRef.current) {
                window.clearTimeout(
                    fireworksTimerRef.current
                );
            }
        };
    }, []);


    // =====================================================
    // CLOSE SIDEBAR
    // =====================================================

    const handleClose = useCallback(() => {
        if (
            typeof onCloseRef.current === "function"
        ) {
            onCloseRef.current();
        }
    }, []);


    // =====================================================
    // GLOBAL MUSIC TOGGLE
    // =====================================================

    const handleMusicToggle = useCallback(() => {
        if (settings.musicEnabled) {
            pauseMusic();

            toggleSetting("musicEnabled");

            return;
        }

        playMusic();
    }, [
        settings.musicEnabled,
        pauseMusic,
        playMusic,
        toggleSetting,
    ]);


    // =====================================================
    // FOCUS MANAGEMENT AND KEYBOARD
    // =====================================================

    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        previousFocusRef.current =
            document.activeElement;

        const animationFrame =
            window.requestAnimationFrame(() => {
                closeButtonRef.current?.focus();
            });

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();

                handleClose();

                return;
            }

            if (event.key !== "Tab") {
                return;
            }

            const focusableElements =
                panelRef.current?.querySelectorAll(
                    FOCUSABLE_SELECTOR
                );

            if (!focusableElements?.length) {
                event.preventDefault();

                return;
            }

            const firstElement =
                focusableElements[0];

            const lastElement =
                focusableElements[
                    focusableElements.length - 1
                ];

            const activeElement =
                document.activeElement;

            if (
                event.shiftKey &&
                (
                    activeElement === firstElement ||
                    !panelRef.current?.contains(
                        activeElement
                    )
                )
            ) {
                event.preventDefault();

                lastElement.focus();

                return;
            }

            if (
                !event.shiftKey &&
                (
                    activeElement === lastElement ||
                    !panelRef.current?.contains(
                        activeElement
                    )
                )
            ) {
                event.preventDefault();

                firstElement.focus();
            }
        };

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            window.cancelAnimationFrame(
                animationFrame
            );

            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

            const previousElement =
                previousFocusRef.current;

            if (
                previousElement &&
                previousElement.isConnected &&
                typeof previousElement.focus === "function"
            ) {
                previousElement.focus({
                    preventScroll: true,
                });
            }

            previousFocusRef.current = null;
        };
    }, [
        isOpen,
        handleClose,
    ]);


    // =====================================================
    // CLOSED STATE
    // =====================================================

    if (!isOpen) {
        return null;
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                fixed inset-0 z-[80]
                overflow-hidden
            "
        >

            {/* GLITCH ANIMATION STYLES */}

            <style>
                {`
                    @keyframes fs-mr-digit-6-kf {
                        0%, 28% {
                            opacity: 1;
                            transform: translate3d(0, 0, 0) scale(1);
                            clip-path: inset(0 0 0 0);
                        }

                        32% {
                            opacity: 1;
                            transform: translate3d(-2px, 1px, 0) skewX(-6deg);
                            clip-path: inset(12% 0 28% 0);
                        }

                        36% {
                            opacity: 0.9;
                            transform: translate3d(2px, -1px, 0) skewX(8deg);
                            clip-path: inset(40% 0 10% 0);
                        }

                        42% {
                            opacity: 0.35;
                            transform: translate3d(-2px, 0, 0) scale(0.95);
                            clip-path: inset(25% 0 45% 0);
                        }

                        48%, 92% {
                            opacity: 0;
                            transform: translate3d(0, 0, 0) scale(0.9);
                        }

                        95% {
                            opacity: 0.7;
                            transform: translate3d(2px, -1px, 0) skewX(-5deg);
                            clip-path: inset(15% 0 20% 0);
                        }

                        100% {
                            opacity: 1;
                            transform: translate3d(0, 0, 0) scale(1);
                            clip-path: inset(0 0 0 0);
                        }
                    }

                    @keyframes fs-mr-digit-7-kf {
                        0%, 44% {
                            opacity: 0;
                            transform: translate3d(0, 0, 0) scale(0.92);
                        }

                        48% {
                            opacity: 0.65;
                            transform: translate3d(2px, -1px, 0) skewX(8deg);
                            clip-path: inset(20% 0 30% 0);
                        }

                        52% {
                            opacity: 1;
                            transform: translate3d(-2px, 1px, 0) skewX(-4deg);
                            clip-path: inset(0 0 18% 0);
                        }

                        56%, 88% {
                            opacity: 1;
                            transform: translate3d(0, 0, 0) scale(1);
                            clip-path: inset(0 0 0 0);
                        }

                        92% {
                            opacity: 0.5;
                            transform: translate3d(-2px, 1px, 0) skewX(10deg);
                            clip-path: inset(35% 0 15% 0);
                        }

                        96%, 100% {
                            opacity: 0;
                            transform: translate3d(0, 0, 0);
                        }
                    }

                    @keyframes fs-mr-glitch-cyan-kf {
                        0%, 27%, 55%, 90%, 100% {
                            opacity: 0;
                            transform: translate3d(0, 0, 0);
                        }

                        30%, 35%, 45%, 50%, 93% {
                            opacity: 0.85;
                            transform: translate3d(-2px, 1px, 0);
                        }

                        33%, 40%, 48% {
                            opacity: 0.6;
                            transform: translate3d(2px, -1px, 0);
                        }
                    }

                    @keyframes fs-mr-glitch-red-kf {
                        0%, 28%, 55%, 90%, 100% {
                            opacity: 0;
                            transform: translate3d(0, 0, 0);
                        }

                        31%, 38%, 47%, 52%, 94% {
                            opacity: 0.8;
                            transform: translate3d(2px, -1px, 0);
                        }

                        35%, 43%, 49% {
                            opacity: 0.55;
                            transform: translate3d(-2px, 1px, 0);
                        }
                    }

                    @keyframes fs-mr-grid-cell-kf {
                        0%, 28%, 56%, 100% {
                            opacity: 0;
                            transform: translate3d(0, 0, 0) scale(0.4);
                        }

                        34% {
                            opacity: 0.95;
                            transform: translate3d(0, 0, 0) scale(1);
                        }

                        42% {
                            opacity: 0.85;
                            transform: translate3d(
                                var(--fs-tx),
                                var(--fs-ty),
                                0
                            ) scale(0.85);
                        }

                        50% {
                            opacity: 0.45;
                            transform: translate3d(0, 0, 0) scale(0.7);
                        }
                    }

                    .fs-mr-digit-6 {
                        animation: fs-mr-digit-6-kf 5.6s infinite;
                    }

                    .fs-mr-digit-7 {
                        animation: fs-mr-digit-7-kf 5.6s infinite;
                    }

                    .fs-mr-glitch-cyan {
                        animation:
                            fs-mr-glitch-cyan-kf
                            5.6s steps(2, end) infinite;
                    }

                    .fs-mr-glitch-red {
                        animation:
                            fs-mr-glitch-red-kf
                            5.6s steps(2, end) infinite;
                    }

                    .fs-mr-grid-cell {
                        animation: fs-mr-grid-cell-kf 5.6s infinite;
                        animation-delay: var(--fs-delay, 0ms);
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .fs-mr-digit-6,
                        .fs-mr-glitch-cyan,
                        .fs-mr-glitch-red,
                        .fs-mr-grid-cell {
                            animation: none !important;
                            opacity: 0 !important;
                        }

                        .fs-mr-digit-7 {
                            animation: none !important;
                            opacity: 1 !important;
                            transform: none !important;
                            clip-path: none !important;
                        }
                    }
                `}
            </style>


            {/* BACKDROP */}

            <div
                aria-hidden="true"
                onClick={handleClose}
                className="
                    absolute inset-0
                    bg-slate-900/10 dark:bg-slate-950/45
                    backdrop-blur-[1px]
                    animate-in fade-in duration-200
                    motion-reduce:animate-none
                "
            />


            {/* SIDEBAR PANEL */}

            <aside
                ref={panelRef}
                id="fsociety-winter-settings"
                role="dialog"
                aria-modal="true"
                aria-labelledby="winter-sidebar-title"
                aria-describedby="winter-sidebar-description"
                className="
                    fixed inset-x-3 top-[68px] z-10
                    mx-auto flex
                    max-h-[calc(100dvh-5rem)]
                    w-auto max-w-[392px]
                    flex-col overflow-hidden
                    rounded-[26px]

                    border border-white/90
                    ring-1 ring-cyan-500/20

                    bg-gradient-to-b
                    from-white/92
                    via-[#f3f9ff]/92
                    to-[#e7f3ff]/94

                    text-slate-900

                    shadow-[0_24px_60px_-14px_rgba(14,116,144,0.25),0_0_0_1px_rgba(255,255,255,0.75)_inset]

                    backdrop-blur-2xl

                    dark:border-cyan-400/20
                    dark:ring-cyan-400/10

                    dark:bg-gradient-to-b
                    dark:from-[#0a1628]/94
                    dark:via-[#081222]/94
                    dark:to-[#060e1b]/96

                    dark:text-slate-100

                    dark:shadow-[0_24px_70px_-14px_rgba(0,0,0,0.82),0_0_30px_rgba(6,182,212,0.14)]

                    sm:inset-x-auto
                    sm:right-5
                    sm:top-[76px]
                    sm:mx-0
                    sm:w-[376px]

                    md:right-6
                    md:w-[392px]

                    animate-in fade-in zoom-in-95
                    duration-200

                    motion-reduce:animate-none
                    motion-reduce:transition-none
                "
            >

                {/* HEADER */}

                <header
                    className="
                        relative shrink-0
                        border-b border-slate-200/75
                        dark:border-cyan-400/15
                        bg-white/40 dark:bg-white/[0.02]
                        px-4 py-3.5
                    "
                >
                    <div className="flex items-center justify-between gap-2.5">

                        <div className="flex min-w-0 items-center gap-2.5">
                            <div
                                className="
                                    flex h-9 w-9 shrink-0
                                    items-center justify-center
                                    rounded-xl
                                    border border-cyan-500/25
                                    bg-cyan-500/10
                                    text-cyan-600
                                    dark:border-cyan-400/25
                                    dark:bg-cyan-400/10
                                    dark:text-cyan-300
                                "
                            >
                                <Snowflake
                                    size={19}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                            </div>

                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <h2
                                        id="winter-sidebar-title"
                                        className="
                                            truncate text-sm sm:text-base
                                            font-extrabold tracking-tight
                                            text-slate-900 dark:text-white
                                        "
                                    >
                                        Qishki muhit
                                    </h2>

                                    <span
                                        className="
                                            shrink-0 rounded-md
                                            border border-cyan-500/25
                                            bg-cyan-500/10
                                            px-1.5 py-0.5
                                            font-mono text-[9px]
                                            font-bold tabular-nums
                                            text-cyan-700 dark:text-cyan-300
                                        "
                                    >
                                        {activeEffectsCount}/{EFFECTS_COUNT}
                                    </span>
                                </div>

                                <p
                                    id="winter-sidebar-description"
                                    className="
                                        truncate text-[10px]
                                        text-slate-500 dark:text-slate-400
                                    "
                                >
                                    FSociety • Yangi yil 2027 boshqaruvi
                                </p>
                            </div>
                        </div>

                        <button
                            ref={closeButtonRef}
                            type="button"
                            onClick={handleClose}
                            aria-label="Qishki muhit oynasini yopish"
                            className="
                                inline-flex h-8 w-8 shrink-0
                                items-center justify-center
                                rounded-xl
                                border border-slate-200/90
                                bg-white/80 text-slate-500
                                transition-colors duration-150
                                hover:border-red-400/40
                                hover:bg-red-500/10
                                hover:text-red-500
                                dark:border-white/10
                                dark:bg-white/[0.06]
                                dark:text-slate-300
                                dark:hover:text-red-400
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-cyan-500
                            "
                        >
                            <X
                                size={16}
                                strokeWidth={2.2}
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </header>


                {/* SCROLLABLE CONTENT */}

                <div
                    className="
                        min-h-0 flex-1
                        overflow-y-auto overscroll-contain
                    "
                >
                    <div className="space-y-3.5 p-3.5 sm:p-4">

                        {/* NEW YEAR FIREWORKS */}

                        <section
                            aria-label="2027 yil animatsiyasi va salyut"
                            className="
                                relative overflow-hidden
                                rounded-2xl
                                border border-cyan-500/25
                                bg-gradient-to-r
                                from-sky-50/95
                                via-cyan-50/90
                                to-indigo-50/95
                                p-3
                                shadow-[0_6px_20px_rgba(14,116,144,0.10)]
                                dark:border-cyan-400/25
                                dark:from-[#071323]
                                dark:via-[#0a1830]
                                dark:to-[#12102c]
                                dark:shadow-[0_8px_24px_rgba(6,182,212,0.14)]
                            "
                        >
                            <div
                                aria-hidden="true"
                                className="
                                    pointer-events-none absolute
                                    inset-0 opacity-30 dark:opacity-20
                                "
                                style={{
                                    backgroundImage:
                                        "linear-gradient(to right, rgba(6,182,212,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.16) 1px, transparent 1px)",
                                    backgroundSize: "16px 16px",
                                }}
                            />

                            <div
                                className="
                                    relative flex flex-wrap
                                    items-center justify-between
                                    gap-2.5
                                "
                            >
                                <div className="min-w-0">
                                    <p
                                        className="
                                            font-mono text-[8px]
                                            font-bold uppercase
                                            tracking-[0.2em]
                                            text-cyan-700/80
                                            dark:text-cyan-300/80
                                        "
                                    >
                                        YANGI YIL // 06→07
                                    </p>

                                    <div className="mt-0.5">
                                        <MrRobotYearDisplay />
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLaunchFireworks}
                                    disabled={
                                        isFiring || isCoolingDown
                                    }
                                    aria-label={
                                        isCoolingDown
                                            ? `Salyut uchun ${remainingSeconds} soniya kuting`
                                            : "Saytda salyut otish"
                                    }
                                    title={
                                        isCoolingDown
                                            ? `${remainingSeconds} soniya kuting`
                                            : "Salyut otish"
                                    }
                                    className={`
                                        inline-flex shrink-0
                                        items-center justify-center
                                        gap-1.5 rounded-xl border
                                        px-3 py-2 text-xs font-bold
                                        text-white transition-all
                                        duration-200 active:scale-95
                                        focus-visible:outline-none
                                        focus-visible:ring-2
                                        focus-visible:ring-cyan-400
                                        motion-reduce:transition-none
                                        disabled:cursor-not-allowed
                                        disabled:opacity-70
                                        disabled:active:scale-100

                                        ${
                                            isFiring
                                                ? "border-amber-300/60 bg-gradient-to-r from-cyan-500 via-violet-500 to-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.45)]"
                                                : "border-cyan-400/40 bg-gradient-to-r from-cyan-500 via-indigo-500 to-violet-600 shadow-[0_4px_14px_rgba(6,182,212,0.32)] hover:brightness-110"
                                        }
                                    `}
                                >
                                    {isFiring ? (
                                        <Flame
                                            size={15}
                                            className="
                                                shrink-0 text-amber-200
                                                motion-safe:animate-pulse
                                            "
                                            aria-hidden="true"
                                        />
                                    ) : isCoolingDown ? (
                                        <Timer
                                            size={15}
                                            className="shrink-0 text-cyan-100"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Sparkles
                                            size={15}
                                            className="shrink-0 text-cyan-100"
                                            aria-hidden="true"
                                        />
                                    )}

                                    <span>
                                        {isFiring
                                            ? "Otilmoqda!"
                                            : isCoolingDown
                                                ? `Kutish: ${remainingSeconds}s`
                                                : "Salyut otish"}
                                    </span>
                                </button>
                            </div>

                            <p
                                className="
                                    relative mt-2 flex
                                    items-center gap-1.5
                                    text-[10px] font-medium
                                    text-cyan-800 dark:text-cyan-200/85
                                "
                            >
                                <Timer
                                    size={12}
                                    aria-hidden="true"
                                />

                                {isCoolingDown
                                    ? `Keyingi salyut ${remainingSeconds} soniyadan keyin ochiladi.`
                                    : "Salyutni har 5 soniyada bir marta otish mumkin."}
                            </p>
                        </section>


                        {/* FIREWORKS AUDIO */}

                        <section
                            aria-label="Salyut ovozi"
                            className="space-y-2.5"
                        >
                            <WinterSettingToggle
                                label="Salyut ovozlari"
                                description={
                                    fireworksSoundEnabled
                                        ? "Raketa uchishi va portlash ovozlari"
                                        : "Salyut ovozi o‘chirilgan"
                                }
                                icon={
                                    fireworksSoundEnabled
                                        ? Volume2
                                        : VolumeX
                                }
                                checked={fireworksSoundEnabled}
                                onChange={handleFireworksSoundToggle}
                            />

                            <div
                                className="
                                    rounded-2xl
                                    border border-cyan-500/20
                                    bg-white/65
                                    px-3.5 py-3 shadow-sm
                                    dark:border-cyan-400/15
                                    dark:bg-white/[0.035]
                                "
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <label
                                        htmlFor="fs-fireworks-volume"
                                        className="
                                            flex items-center gap-2
                                            text-xs font-bold
                                            text-slate-700 dark:text-slate-200
                                        "
                                    >
                                        <Volume2
                                            size={15}
                                            aria-hidden="true"
                                        />

                                        Salyut balandligi
                                    </label>

                                    <output
                                        htmlFor="fs-fireworks-volume"
                                        className="
                                            font-mono text-xs
                                            font-extrabold tabular-nums
                                            text-cyan-700 dark:text-cyan-300
                                        "
                                    >
                                        {fireworksSoundEnabled
                                            ? Math.round(
                                                fireworksVolume * 100
                                            )
                                            : 0}%
                                    </output>
                                </div>

                                <input
                                    id="fs-fireworks-volume"
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="5"
                                    value={
                                        Math.round(
                                            fireworksVolume * 100
                                        )
                                    }
                                    disabled={!fireworksSoundEnabled}
                                    onChange={handleFireworksVolumeChange}
                                    aria-label="Salyut ovozi balandligi"
                                    className="
                                        mt-3 w-full cursor-pointer
                                        accent-cyan-500
                                        disabled:cursor-not-allowed
                                        disabled:opacity-40
                                    "
                                />

                                <p
                                    className="
                                        mt-1 text-[10px] leading-4
                                        text-slate-500 dark:text-slate-400
                                    "
                                >
                                    Musiqa ovozidan mustaqil. Sozlamalar saqlanadi.
                                </p>
                            </div>
                        </section>


                        {/* WINTER EFFECTS */}

                        <section
                            aria-label="Qishki effekt sozlamalari"
                            className="space-y-2.5"
                        >
                            <WinterSettingToggle
                                label="Qor yog‘ishi"
                                description="Sayt bo‘ylab mayin qor yog‘adi"
                                icon={Snowflake}
                                checked={settings.snowfallEnabled}
                                onChange={() =>
                                    toggleSetting("snowfallEnabled")
                                }
                            />

                            <WinterSettingToggle
                                label="Navbar chiroqlari"
                                description="Yuqori panelda bayram chiroqlari"
                                icon={Lightbulb}
                                checked={settings.lightsEnabled}
                                onChange={() =>
                                    toggleSetting("lightsEnabled")
                                }
                            />

                            <WinterSettingToggle
                                label="Qishki fon"
                                description="Qishki aurora va 2027 foni"
                                icon={ImageIcon}
                                checked={
                                    Boolean(
                                        settings.winterBackgroundEnabled
                                    )
                                }
                                onChange={() =>
                                    toggleSetting(
                                        "winterBackgroundEnabled"
                                    )
                                }
                            />

                            <WinterSettingToggle
                                label="Qishki musiqa"
                                description={
                                    settings.musicEnabled
                                        ? "Bayram musiqasi yoqilgan"
                                        : "Bayram musiqasini yoqish"
                                }
                                icon={Music2}
                                checked={settings.musicEnabled}
                                onChange={handleMusicToggle}
                            />
                        </section>


                        {/* GLOBAL MUSIC PLAYER */}

                        <section
                            aria-labelledby="winter-music-title"
                            className="space-y-3 pt-1"
                        >
                            <div
                                className="
                                    flex items-center
                                    justify-between gap-2 px-1
                                "
                            >
                                <div className="flex items-center gap-2">
                                    <Music2
                                        size={15}
                                        className="text-cyan-600 dark:text-cyan-300"
                                        aria-hidden="true"
                                    />

                                    <h3
                                        id="winter-music-title"
                                        className="
                                            text-xs font-bold
                                            uppercase tracking-wider
                                            text-slate-700 dark:text-slate-200
                                        "
                                    >
                                        Musiqa
                                    </h3>
                                </div>

                                <span
                                    className="
                                        text-[10px]
                                        text-slate-500 dark:text-slate-400
                                    "
                                >
                                    Avtomatik saqlanadi
                                </span>
                            </div>

                            <MusicPlayer
                                audioController={audio}
                            />

                            <VolumeControl
                                volume={audio.volume}
                                onChange={audio.setVolume}
                            />

                            <MusicPlaylist />
                        </section>

                    </div>


                    {/* WINTER TREE SCENE */}

                    <WinterRealisticTreeScene
                        fallback={
                            <WinterCardIllustration />
                        }
                    />

                </div>
            </aside>
        </div>
    );
}


// =========================================================
// EXPORT
// =========================================================

export default memo(WinterSettingsSidebar);
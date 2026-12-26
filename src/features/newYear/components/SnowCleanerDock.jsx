// src/features/newYear/components/SnowCleanerDock.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { createPortal } from "react-dom";

import {
    Truck,
    X,
} from "lucide-react";

import SnowCleanerControl, {
    useSnowCleaner,
} from "./SnowCleanerControl";

// =========================================================
// CONFIGURATION
// =========================================================

const STORAGE_KEY =
    "fsociety:newYear:snowDockTop:v2";

const BUTTON_SIZE = 44;

const EDGE_OFFSET = 12;

const PANEL_GAP = 10;

const PANEL_WIDTH = 280;

const MIN_TOP = 90;

// =========================================================
// 1. POSITION HELPERS
// =========================================================

const clampTop = (value) => {
    if (typeof window === "undefined") {
        return MIN_TOP;
    }

    const maxTop = Math.max(
        12,

        window.innerHeight -
        BUTTON_SIZE -
        EDGE_OFFSET
    );

    const minTop = Math.min(
        MIN_TOP,
        maxTop
    );

    return Math.max(
        minTop,

        Math.min(maxTop, value)
    );
};

const readTop = () => {
    if (typeof window === "undefined") {
        return MIN_TOP;
    }

    const defaultTop =
        window.innerHeight * 0.65;

    try {
        const saved =
            window.localStorage.getItem(
                STORAGE_KEY
            );

        if (saved !== null) {
            const value = Number(saved);

            if (Number.isFinite(value)) {
                return clampTop(value);
            }
        }
    } catch {
        // Standart joy ishlatiladi.
    }

    return clampTop(defaultTop);
};

const saveTop = (value) => {
    try {
        window.localStorage.setItem(
            STORAGE_KEY,

            String(value)
        );
    } catch {
        // Storage mavjud bo'lmasa ham ishlaydi.
    }
};

// =========================================================
// 2. MAIN COMPONENT
// =========================================================

const SnowCleanerDock = () => {
    const cleaner = useSnowCleaner();

    const available =
        Boolean(cleaner?.available);

    const [open, setOpen] =
        useState(false);

    const [top, setTop] =
        useState(readTop);

    const [dragging, setDragging] =
        useState(false);

    const [viewport, setViewport] =
        useState(() => ({
            width:
                typeof window !== "undefined"
                    ? window.innerWidth
                    : 1024,

            height:
                typeof window !== "undefined"
                    ? window.innerHeight
                    : 768,
        }));

    const buttonRef = useRef(null);

    const panelRef = useRef(null);

    const dragRef = useRef(null);

    const draggedRef = useRef(false);

    const topRef = useRef(top);

    const cleaning =
        cleaner?.status?.phase === "cleaning";

    const warning =
        !cleaning &&
        (cleaner?.status?.percent ?? 0) >=
        (cleaner?.status?.threshold ?? 82);

    // =====================================================
    // 3. CLOSE PANEL
    // =====================================================

    const closePanel = useCallback(() => {
        setOpen(false);
    }, []);

    // =====================================================
    // 4. VIEWPORT RESIZE
    // =====================================================

    useEffect(() => {
        const handleResize = () => {
            setViewport({
                width: window.innerWidth,
                height: window.innerHeight,
            });

            const nextTop =
                clampTop(topRef.current);

            topRef.current = nextTop;

            setTop(nextTop);
        };

        window.addEventListener(
            "resize",
            handleResize
        );

        return () => {
            window.removeEventListener(
                "resize",
                handleResize
            );
        };
    }, []);

    // =====================================================
    // 5. DISABLED STATE
    // =====================================================

    useEffect(() => {
        if (!available) {
            setOpen(false);
            setDragging(false);

            dragRef.current = null;
        }
    }, [available]);

    // =====================================================
    // 6. OUTSIDE CLICK & ESCAPE
    // =====================================================

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const handleOutside = (event) => {
            if (
                buttonRef.current?.contains(
                    event.target
                ) ||
                panelRef.current?.contains(
                    event.target
                )
            ) {
                return;
            }

            closePanel();
        };

        const handleKey = (event) => {
            if (event.key === "Escape") {
                closePanel();

                buttonRef.current?.focus();
            }
        };

        document.addEventListener(
            "pointerdown",
            handleOutside
        );

        document.addEventListener(
            "keydown",
            handleKey
        );

        return () => {
            document.removeEventListener(
                "pointerdown",
                handleOutside
            );

            document.removeEventListener(
                "keydown",
                handleKey
            );
        };
    }, [
        open,
        closePanel,
    ]);

    // =====================================================
    // 7. DRAG START
    // =====================================================

    const handlePointerDown = (event) => {
        if (
            !event.isPrimary ||
            event.button !== 0
        ) {
            return;
        }

        draggedRef.current = false;

        dragRef.current = {
            pointerId: event.pointerId,

            startY: event.clientY,

            startTop: topRef.current,
        };

        event.currentTarget.setPointerCapture(
            event.pointerId
        );
    };

    // =====================================================
    // 8. DRAG MOVE
    // =====================================================

    const handlePointerMove = (event) => {
        const drag = dragRef.current;

        if (
            !drag ||
            drag.pointerId !== event.pointerId
        ) {
            return;
        }

        const delta =
            event.clientY - drag.startY;

        if (
            !draggedRef.current &&
            Math.abs(delta) > 5
        ) {
            draggedRef.current = true;

            setDragging(true);

            setOpen(false);
        }

        if (!draggedRef.current) {
            return;
        }

        const nextTop = clampTop(
            drag.startTop + delta
        );

        topRef.current = nextTop;

        setTop(nextTop);
    };

    // =====================================================
    // 9. DRAG END
    // =====================================================

    const handlePointerEnd = (event) => {
        const drag = dragRef.current;

        if (
            !drag ||
            drag.pointerId !== event.pointerId
        ) {
            return;
        }

        dragRef.current = null;

        setDragging(false);

        if (
            event.currentTarget.hasPointerCapture(
                event.pointerId
            )
        ) {
            event.currentTarget.releasePointerCapture(
                event.pointerId
            );
        }

        if (draggedRef.current) {
            saveTop(topRef.current);
        }
    };

    // =====================================================
    // 10. TOGGLE PANEL
    // =====================================================

    const handleClick = (event) => {
        if (
            draggedRef.current &&
            event.detail !== 0
        ) {
            draggedRef.current = false;

            return;
        }

        draggedRef.current = false;

        setOpen((value) => !value);
    };

    // =====================================================
    // 11. AVAILABILITY
    // =====================================================

    if (
        !available ||
        typeof document === "undefined"
    ) {
        return null;
    }

    // =====================================================
    // 12. PANEL POSITION
    // =====================================================

    const mobile =
        viewport.width < 640;

    const opensUp =
        top > viewport.height / 2;

    const panelRight = mobile
        ? EDGE_OFFSET
        : EDGE_OFFSET +
          BUTTON_SIZE +
          PANEL_GAP;

    const panelWidth = Math.max(
        0,

        Math.min(
            PANEL_WIDTH,

            viewport.width -
            panelRight -
            EDGE_OFFSET
        )
    );

    const panelStyle = {
        right: panelRight,

        width: panelWidth,

        maxHeight: mobile
            ? Math.max(
                0,
                opensUp
                    ? top - PANEL_GAP - 12
                    : viewport.height -
                      top -
                      BUTTON_SIZE -
                      PANEL_GAP -
                      12
            )
            : Math.max(
                0,
                opensUp
                    ? top + BUTTON_SIZE - 12
                    : viewport.height - top - 12
            ),

        ...(opensUp
            ? {
                bottom:
                    viewport.height -
                    top -
                    (mobile
                        ? -PANEL_GAP
                        : BUTTON_SIZE),
            }
            : {
                top:
                    top +
                    (mobile
                        ? BUTTON_SIZE + PANEL_GAP
                        : 0),
            }),
    };

    // =====================================================
    // 13. BUTTON COLORS
    // =====================================================

    const buttonColors = cleaning
        ? `
            border-emerald-400/50

            text-emerald-600

            dark:text-emerald-300
        `
        : warning
            ? `
                border-amber-400/60

                text-amber-600

                dark:text-amber-300
            `
            : `
                border-sky-400/40

                text-sky-600

                dark:text-cyan-300
            `;

    // =====================================================
    // 14. PORTAL
    // =====================================================

    return createPortal(
        <>
            <style>{`
                @keyframes fsSnowDockFloat {
                    0%, 100% {
                        transform: translateY(0);
                    }

                    50% {
                        transform: translateY(-5px);
                    }
                }

                @keyframes fsSnowDockAppear {
                    from {
                        opacity: 0;
                        transform: translateX(6px) scale(0.97);
                    }

                    to {
                        opacity: 1;
                        transform: translateX(0) scale(1);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .fs-snow-dock-animation {
                        animation: none !important;
                    }
                }
            `}</style>

            {/* =============================================
                FLOATING BUTTON
            ============================================= */}

            <button
                ref={buttonRef}

                type="button"

                aria-label="Qor tozalash boshqaruvi"

                aria-expanded={open}

                aria-controls={
                    open
                        ? "fs-snow-cleaner-panel"
                        : undefined
                }

                title="Snow Cleaner"

                onClick={handleClick}

                onPointerDown={handlePointerDown}

                onPointerMove={handlePointerMove}

                onPointerUp={handlePointerEnd}

                onPointerCancel={handlePointerEnd}

                style={{
                    top,

                    right: EDGE_OFFSET,

                    width: BUTTON_SIZE,

                    height: BUTTON_SIZE,

                    touchAction: "none",

                    animation:
                        open || dragging
                            ? "none"
                            : "fsSnowDockFloat 3s ease-in-out infinite",
                }}

                className={`
                    fs-snow-dock-animation

                    fixed z-[60]

                    grid

                    place-items-center

                    select-none

                    rounded-xl

                    border

                    bg-white/95

                    shadow-[0_6px_22px_rgba(14,165,233,0.18)]

                    backdrop-blur-xl

                    transition-colors

                    hover:bg-sky-50

                    focus-visible:outline-none

                    focus-visible:ring-2

                    focus-visible:ring-sky-400

                    dark:bg-[#0b1220]/95

                    dark:hover:bg-[#132035]

                    ${
                        dragging
                            ? "cursor-grabbing"
                            : "cursor-pointer"
                    }

                    ${buttonColors}
                `}
            >
                {open ? (
                    <X
                        size={19}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                ) : (
                    <Truck
                        size={21}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                )}

                {/* =========================================
                    STATUS INDICATOR
                ========================================= */}

                {!open && (
                    <span
                        aria-hidden="true"

                        className={`
                            absolute

                            -right-0.5

                            -top-0.5

                            h-2.5 w-2.5

                            rounded-full

                            border-2

                            border-white

                            dark:border-[#0b1220]

                            ${
                                cleaning
                                    ? `
                                        animate-pulse

                                        bg-emerald-400

                                        motion-reduce:animate-none
                                    `
                                    : warning
                                        ? "bg-amber-400"
                                        : "bg-sky-400"
                            }
                        `}
                    />
                )}
            </button>

            {/* =============================================
                COMPACT FLOATING PANEL
            ============================================= */}

            {open && (
                <div
                    ref={panelRef}

                    id="fs-snow-cleaner-panel"

                    role="dialog"

                    aria-label="Snow Cleaner"

                    aria-modal="false"

                    style={{
                        ...panelStyle,

                        animation:
                            "fsSnowDockAppear 160ms ease-out",
                    }}

                    className="
                        fs-snow-dock-animation

                        fixed z-[61]

                        overflow-y-auto

                        overscroll-contain

                        rounded-xl

                        bg-white

                        shadow-[0_16px_45px_rgba(0,0,0,0.25)]

                        dark:bg-[#0b1220]

                        dark:shadow-[0_16px_45px_rgba(0,0,0,0.5)]
                    "
                >
                    <SnowCleanerControl
                        onClose={closePanel}
                    />
                </div>
            )}
        </>,

        document.body
    );
};

export default memo(SnowCleanerDock);
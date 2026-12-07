import React, {
    memo,
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import {
    GripVertical,
    Minimize2,
    ShieldCheck,
    Terminal,
} from "lucide-react";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT DETAIL LAYOUT
// =========================================================
//
// Features:
//
// - Dynamic viewport height
// - Independent content scrolling
// - Resizable split panels
// - Pointer and keyboard resize controls
// - Focus Mode
// - Preserve mounted editor
// - Compact workspace footer
// - Responsive layout
// - Dark and light mode
// - Reduced motion support
//
// =========================================================


// =========================================================
// CONFIGURATION
// =========================================================

const DEFAULT_LEFT_WIDTH = 44;

const MIN_LEFT_WIDTH = 28;

const MAX_LEFT_WIDTH = 68;

const DIVIDER_WIDTH = 12;

const MIN_DESKTOP_HEIGHT = 560;

const BOTTOM_SPACING = 8;


// =========================================================
// SHARED STYLES
// =========================================================

const PAGE_CLASS = `
    relative z-10

    mx-auto flex w-full min-w-0

    max-w-[1920px]

    flex-col gap-2

    px-2 py-2

    sm:px-3

    lg:h-[var(--code-lab-height)]

    lg:min-h-0

    lg:overflow-hidden
`;


// =========================================================
// NORMALIZE PANEL WIDTH
// =========================================================

function normalizeLeftWidth(value) {

    if (
        typeof value !== "number" ||
        !Number.isFinite(value)
    ) {
        return DEFAULT_LEFT_WIDTH;
    }

    return Math.min(
        MAX_LEFT_WIDTH,

        Math.max(
            MIN_LEFT_WIDTH,
            value
        )
    );
}


// =========================================================
// DYNAMIC VIEWPORT HEIGHT
// =========================================================
//
// Calculate the available height from the actual
// page position instead of hardcoding navbar height.
//
// On small desktop screens, allow natural page
// scrolling rather than clipping editor controls.
//
// =========================================================

function useWorkspaceViewportHeight(rootRef) {

    const [height, setHeight] =
        useState(null);


    useLayoutEffect(() => {

        const root = rootRef.current;

        if (!root) {
            return undefined;
        }

        const desktopMedia =
            window.matchMedia(
                "(min-width: 1024px)"
            );

        let frameId = 0;


        // Open the assignment at the top of the page.

        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "auto",
        });


        const measureHeight = () => {

            if (!desktopMedia.matches) {
                setHeight(null);
                return;
            }

            const rect =
                root.getBoundingClientRect();

            const pageTop =
                rect.top + window.scrollY;

            const viewportHeight =
                document.documentElement.clientHeight;

            const availableHeight =
                Math.floor(
                    viewportHeight -
                    Math.max(0, pageTop) -
                    BOTTOM_SPACING
                );

            const nextHeight =
                Math.max(
                    MIN_DESKTOP_HEIGHT,
                    availableHeight
                );

            setHeight((current) =>
                current === nextHeight
                    ? current
                    : nextHeight
            );
        };


        const scheduleMeasurement = () => {

            window.cancelAnimationFrame(
                frameId
            );

            frameId =
                window.requestAnimationFrame(
                    measureHeight
                );
        };


        measureHeight();


        // Recalculate when viewport size changes.

        window.addEventListener(
            "resize",
            scheduleMeasurement
        );

        desktopMedia.addEventListener(
            "change",
            scheduleMeasurement
        );


        // Also handle surrounding layout changes.

        const observer =
            typeof ResizeObserver === "function"
                ? new ResizeObserver(
                    scheduleMeasurement
                )
                : null;

        if (root.parentElement) {
            observer?.observe(
                root.parentElement
            );
        }


        return () => {

            window.cancelAnimationFrame(
                frameId
            );

            window.removeEventListener(
                "resize",
                scheduleMeasurement
            );

            desktopMedia.removeEventListener(
                "change",
                scheduleMeasurement
            );

            observer?.disconnect();
        };

    }, [rootRef]);


    return height;
}


// =========================================================
// PANEL RESIZE HANDLE
// =========================================================

const PanelResizeHandle = memo(
    function PanelResizeHandle({
        leftWidth,

        dragging,

        onPointerDown,

        onPointerMove,

        onPointerEnd,

        onKeyDown,

        onReset,
    }) {

        return (
            <div
                role="separator"

                aria-label="Panellar kengligini sozlash"

                aria-orientation="vertical"

                aria-valuemin={MIN_LEFT_WIDTH}

                aria-valuemax={MAX_LEFT_WIDTH}

                aria-valuenow={Math.round(leftWidth)}

                aria-valuetext={
                    `Chap panel ${Math.round(leftWidth)} foiz`
                }

                tabIndex={0}

                title="Sudrab kenglikni o‘zgartiring. Ikki marta bosish — tiklash."

                onPointerDown={onPointerDown}

                onPointerMove={onPointerMove}

                onPointerUp={onPointerEnd}

                onPointerCancel={onPointerEnd}

                onLostPointerCapture={onPointerEnd}

                onDoubleClick={onReset}

                onKeyDown={onKeyDown}

                className={`
                    group relative hidden

                    min-h-0 w-full

                    cursor-col-resize

                    touch-none select-none

                    items-center justify-center

                    rounded-md

                    lg:flex

                    focus-visible:outline-none

                    focus-visible:ring-2

                    focus-visible:ring-cyan-500

                    ${
                        dragging
                            ? "bg-cyan-500/15"
                            : "hover:bg-cyan-500/10"
                    }
                `}
            >

                {/* Vertical guide */}

                <div
                    aria-hidden="true"

                    className={`
                        pointer-events-none

                        absolute inset-y-1

                        w-px rounded-full

                        transition-colors

                        ${
                            dragging
                                ? "bg-cyan-500"
                                : `
                                    bg-slate-300/70

                                    group-hover:bg-cyan-500

                                    dark:bg-slate-700/70

                                    dark:group-hover:bg-cyan-500
                                `
                        }
                    `}
                />


                {/* Resize handle */}

                <div
                    aria-hidden="true"

                    className={`
                        pointer-events-none relative

                        flex h-10 w-[11px]

                        items-center justify-center

                        rounded-md border

                        transition-colors

                        ${
                            dragging
                                ? `
                                    border-cyan-500/40
                                    bg-cyan-500/20
                                    text-cyan-500
                                `
                                : `
                                    border-slate-200

                                    bg-slate-100

                                    text-slate-400

                                    group-hover:text-cyan-500

                                    dark:border-[#344256]

                                    dark:bg-[#182333]

                                    dark:text-slate-500
                                `
                        }
                    `}
                >
                    <GripVertical
                        size={13}

                        strokeWidth={2}
                    />
                </div>

            </div>
        );
    }
);


// =========================================================
// COMPACT WORKSPACE FOOTER
// =========================================================
//
// This is not the global website Footer.
//
// It is only the small IDE status line.
//
// =========================================================

const WorkspaceFooter = memo(
    function WorkspaceFooter({
        focusMode,

        onResetWidth,

        leftWidth,
    }) {

        return (
            <footer
                className="
                    flex min-w-0 shrink-0

                    flex-wrap items-center

                    justify-between gap-x-3 gap-y-1

                    px-1

                    font-mono text-[9px]

                    text-slate-600

                    dark:text-slate-400
                "
            >

                <span className="inline-flex items-center gap-1.5">

                    <Terminal
                        size={12}

                        aria-hidden="true"

                        className="
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    FSOCIETY CODE LAB / WORKSPACE

                </span>


                <div className="flex items-center gap-3">

                    <span className="inline-flex items-center gap-1">

                        <ShieldCheck
                            size={12}

                            aria-hidden="true"

                            className="text-emerald-500"
                        />

                        PRIVATE

                    </span>


                    {!focusMode && (
                        <button
                            type="button"

                            onClick={onResetWidth}

                            title="Panel kengliklarini tiklash"

                            className="
                                hidden items-center gap-1

                                rounded px-1

                                hover:text-cyan-600

                                dark:hover:text-cyan-400

                                focus-visible:outline-none

                                focus-visible:ring-2

                                focus-visible:ring-cyan-500

                                lg:inline-flex
                            "
                        >

                            <GripVertical
                                size={12}

                                aria-hidden="true"
                            />

                            {Math.round(leftWidth)}
                            {" / "}
                            {100 - Math.round(leftWidth)}

                        </button>
                    )}

                </div>

            </footer>
        );
    }
);


// =========================================================
// FOCUS MODE EXIT
// =========================================================

const FocusModeExit = memo(
    function FocusModeExit({
        onClick,
    }) {

        return (
            <button
                type="button"

                onClick={onClick}

                className="
                    inline-flex min-h-[32px]

                    items-center gap-2

                    rounded-lg border

                    border-slate-200

                    bg-white

                    px-3 py-1.5

                    text-xs font-medium

                    text-slate-600

                    hover:text-cyan-600

                    dark:border-[#263244]

                    dark:bg-[#111925]

                    dark:text-slate-300

                    dark:hover:text-cyan-400

                    focus-visible:outline-none

                    focus-visible:ring-2

                    focus-visible:ring-cyan-500
                "
            >

                <Minimize2
                    size={15}

                    aria-hidden="true"
                />

                Focus Mode'dan chiqish

                <kbd className="ml-1 text-[10px] opacity-60">
                    Esc
                </kbd>

            </button>
        );
    }
);


// =========================================================
// MAIN ASSIGNMENT DETAIL LAYOUT
// =========================================================
//
// Keep both panels mounted.
//
// Focus Mode changes visibility, not component
// identity. Unsaved student code is preserved.
//
// =========================================================

function AssignmentDetailLayout({
    header = null,

    leftPanel = null,

    rightPanel = null,

    focusMode = false,

    onFocusModeChange,

    initialLeftWidth = DEFAULT_LEFT_WIDTH,

    className = "",
}) {

    // =====================================================
    // REFERENCES
    // =====================================================

    const rootRef = useRef(null);

    const gridRef = useRef(null);

    const activePointerRef = useRef(null);


    // =====================================================
    // PANEL STATE
    // =====================================================

    const [leftWidth, setLeftWidth] =
        useState(() =>
            normalizeLeftWidth(
                initialLeftWidth
            )
        );

    const [dragging, setDragging] =
        useState(false);


    // =====================================================
    // VIEWPORT HEIGHT
    // =====================================================

    const workspaceHeight =
        useWorkspaceViewportHeight(
            rootRef
        );


    // =====================================================
    // FOCUS MODE EXIT
    // =====================================================

    const exitFocusMode = useCallback(() => {

        if (
            typeof onFocusModeChange === "function"
        ) {
            onFocusModeChange(false);
        }

    }, [onFocusModeChange]);


    // =====================================================
    // ESCAPE KEY
    // =====================================================

    useEffect(() => {

        if (!focusMode) {
            return undefined;
        }

        const handleEscape = (event) => {

            if (
                event.key !== "Escape" ||
                event.defaultPrevented
            ) {
                return;
            }

            // Do not interfere with submission dialogs.

            if (
                document.querySelector(
                    "dialog[open]"
                )
            ) {
                return;
            }

            exitFocusMode();
        };

        window.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {
            window.removeEventListener(
                "keydown",
                handleEscape
            );
        };

    }, [
        focusMode,
        exitFocusMode,
    ]);


    // =====================================================
    // RESET PANEL WIDTH
    // =====================================================

    const handleResetWidth =
        useCallback(() => {

            setLeftWidth(
                normalizeLeftWidth(
                    initialLeftWidth
                )
            );

        }, [initialLeftWidth]);


    // =====================================================
    // POINTER RESIZE START
    // =====================================================

    const handlePointerDown =
        useCallback((event) => {

            if (
                focusMode ||
                event.button !== 0 ||
                activePointerRef.current !== null
            ) {
                return;
            }

            event.preventDefault();

            event.currentTarget.setPointerCapture(
                event.pointerId
            );

            activePointerRef.current =
                event.pointerId;

            setDragging(true);

        }, [focusMode]);


    // =====================================================
    // POINTER RESIZE MOVE
    // =====================================================

    const handlePointerMove =
        useCallback((event) => {

            if (
                activePointerRef.current !==
                    event.pointerId ||

                !gridRef.current
            ) {
                return;
            }

            const rect =
                gridRef.current.getBoundingClientRect();

            const availableWidth =
                rect.width - DIVIDER_WIDTH;

            if (availableWidth <= 0) {
                return;
            }

            const position =
                event.clientX -
                rect.left -
                DIVIDER_WIDTH / 2;

            const percentage =
                (position / availableWidth) * 100;

            setLeftWidth(
                normalizeLeftWidth(
                    percentage
                )
            );

        }, []);


    // =====================================================
    // POINTER RESIZE END
    // =====================================================

    const handlePointerEnd =
        useCallback((event) => {

            if (
                activePointerRef.current !==
                event.pointerId
            ) {
                return;
            }

            activePointerRef.current = null;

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

        }, []);


    // =====================================================
    // KEYBOARD RESIZE
    // =====================================================

    const handleResizeKeyDown =
        useCallback((event) => {

            const step =
                event.shiftKey ? 5 : 2;

            switch (event.key) {

                case "ArrowLeft":

                    event.preventDefault();

                    setLeftWidth((current) =>
                        normalizeLeftWidth(
                            current - step
                        )
                    );

                    break;


                case "ArrowRight":

                    event.preventDefault();

                    setLeftWidth((current) =>
                        normalizeLeftWidth(
                            current + step
                        )
                    );

                    break;


                case "Home":

                    event.preventDefault();

                    setLeftWidth(
                        MIN_LEFT_WIDTH
                    );

                    break;


                case "End":

                    event.preventDefault();

                    setLeftWidth(
                        MAX_LEFT_WIDTH
                    );

                    break;


                default:
                    break;
            }

        }, []);


    // =====================================================
    // GRID CONFIGURATION
    // =====================================================

    const gridColumns =
        focusMode
            ? "minmax(0, 1fr)"
            : `
                minmax(0, ${leftWidth}fr)

                ${DIVIDER_WIDTH}px

                minmax(0, ${100 - leftWidth}fr)
            `;


    // =====================================================
    // MAIN PAGE RENDER
    // =====================================================

    return (
        <main
            ref={rootRef}

            data-code-lab="true"

            style={{
                "--code-lab-height":
                    workspaceHeight === null
                        ? "calc(100dvh - 100px)"
                        : `${workspaceHeight}px`,
            }}

            className={`
                ${PAGE_CLASS}

                ${className}
            `}
        >

            {/* =============================================
                ASSIGNMENT HEADER
            ============================================= */}

            <div
                className={`
                    min-w-0 shrink-0

                    ${focusMode ? "hidden" : ""}
                `}
            >
                {header}
            </div>


            {/* =============================================
                FOCUS MODE HEADER
            ============================================= */}

            {focusMode && (
                <div
                    className="
                        flex shrink-0

                        items-center

                        justify-between gap-2
                    "
                >

                    <span
                        className="
                            inline-flex items-center gap-2

                            font-mono text-[10px]

                            text-cyan-600

                            dark:text-cyan-400
                        "
                    >

                        <Terminal
                            size={15}

                            aria-hidden="true"
                        />

                        FOCUS MODE

                    </span>

                    <FocusModeExit
                        onClick={exitFocusMode}
                    />

                </div>
            )}


            {/* =============================================
                MAIN IDE GRID
            ============================================= */}

            <div
                ref={gridRef}

                style={{
                    "--code-lab-columns":
                        gridColumns,
                }}

                className={`
                    grid min-w-0

                    grid-cols-1

                    gap-2

                    lg:min-h-0

                    lg:flex-1

                    lg:grid-cols-[var(--code-lab-columns)]

                    lg:gap-0

                    ${
                        dragging
                            ? "cursor-col-resize select-none"
                            : ""
                    }
                `}
            >

                {/* =========================================
                    LEFT — CONTENT PANEL
                ========================================= */}

                <div
                    className={`
                        min-h-0 min-w-0

                        lg:h-full

                        lg:overflow-auto

                        lg:overscroll-contain

                        ${
                            focusMode
                                ? "hidden"
                                : ""
                        }
                    `}
                >
                    {leftPanel}
                </div>


                {/* =========================================
                    RESIZABLE DIVIDER
                ========================================= */}

                {!focusMode && (
                    <PanelResizeHandle
                        leftWidth={leftWidth}

                        dragging={dragging}

                        onPointerDown={
                            handlePointerDown
                        }

                        onPointerMove={
                            handlePointerMove
                        }

                        onPointerEnd={
                            handlePointerEnd
                        }

                        onKeyDown={
                            handleResizeKeyDown
                        }

                        onReset={
                            handleResetWidth
                        }
                    />
                )}


                {/* =========================================
                    RIGHT — CODE EDITOR

                    Stable key prevents remounting
                    when Focus Mode changes.
                ========================================= */}

                <div
                    key="assignment-editor-panel"

                    className="
                        relative

                        min-h-0 min-w-0

                        lg:h-full

                        lg:overflow-auto

                        lg:overscroll-contain
                    "
                >
                    {rightPanel}
                </div>

            </div>


            {/* =============================================
                COMPACT IDE STATUS FOOTER
            ============================================= */}

            <WorkspaceFooter
                focusMode={focusMode}

                leftWidth={leftWidth}

                onResetWidth={
                    handleResetWidth
                }
            />

        </main>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentDetailLayout);
// src/features/newYear/components/SnowCap.jsx

import React, {
    memo,
    useEffect,
    useRef,
} from "react";

import { useNewYear } from "../context/NewYearContext";

import {
    drawSnowCleaner,
} from "./SnowCleanerRobot";

import {
    createSnowCleaner,
    updateSnowCleaner,
    notifyManualSnowRemoval,
    getSnowCleanerStatus,
} from "./SnowCleanerEngine";

// =========================================================
// CONFIGURATION
// =========================================================

const STEP = 4;

const FALL_SPACE = 70;
const MAX_FLAKES = 220;

const ROBOT_HEADROOM = 96;

// Qor avvalgidan ancha ko'proq yig'iladi.

const SNOW_DEPTH_MULTIPLIER = 4.5;

// Qor asta-sekin yig'ilishi uchun.

const GROWTH_TIME_MULTIPLIER = 2.5;

// =========================================================
// MAIN COMPONENT
// =========================================================

const SnowCap = ({
    depth = 17,
    fillSeconds = 25,
    brush = 22,
    inset = 18,

    enabled = true,

    robotEnabled = false,

    autoClean = false,

    onCleanerStatus = null,
}) => {
    const { settings } = useNewYear();

    const active =
        enabled && settings.snowfallEnabled;

    const canvasRef = useRef(null);

    const autoCleanRef = useRef(autoClean);

    const statusCallbackRef =
        useRef(onCleanerStatus);

    // Rejim o'zgarganda qorlar qayta
    // boshlang'ich holatga tushib qolmasligi kerak.

    useEffect(() => {
        autoCleanRef.current = autoClean;

        statusCallbackRef.current =
            onCleanerStatus;
    }, [
        autoClean,
        onCleanerStatus,
    ]);

    const headroom = Math.max(
        depth + 8,

        robotEnabled
            ? Math.max(
                ROBOT_HEADROOM,

                depth *
                SNOW_DEPTH_MULTIPLIER +
                12
            )
            : 0
    );

    const height = headroom + FALL_SPACE;

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!active || !canvas) {
            return undefined;
        }

        const ctx = canvas.getContext("2d");

        if (!ctx) {
            return undefined;
        }

        const calm = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        const robotActive =
            robotEnabled && !calm;

        const maxDepth = robotActive
            ? depth * SNOW_DEPTH_MULTIPLIER
            : depth;

        const growthSeconds = robotActive
            ? fillSeconds * GROWTH_TIME_MULTIPLIER
            : fillSeconds;

        const rate =
            maxDepth /
            Math.max(1, growthSeconds);

        const base = headroom;

        const robot = createSnowCleaner();

        let width = 0;
        let radius = 0;

        let heights = new Float32Array(0);
        let limits = new Float32Array(0);
        let drops = new Float32Array(0);

        let flakes = [];

        let lastX = null;

        let lastTime =
            performance.now();

        let lastStatus = "";

        let dirty = true;
        let frame = 0;

        const px = (i) =>
            Math.min(i * STEP, width);

        const parent = canvas.parentElement;

        if (!parent) {
            return undefined;
        }

        const radiusOf = (element) =>
            parseFloat(
                window.getComputedStyle(element)
                    .borderTopLeftRadius
            ) || 0;

        let card =
            canvas.nextElementSibling || parent;

        const child =
            card.firstElementChild;

        if (
            inset &&
            !radiusOf(card) &&
            child &&
            radiusOf(child)
        ) {
            card = child;
        }

        // =================================================
        // RESIZE
        // =================================================

        const resize = () => {
            const box =
                card.getBoundingClientRect();

            const origin =
                parent.getBoundingClientRect();

            width = box.width;

            radius = Math.min(
                radiusOf(card),
                width / 2,
                48
            );

            canvas.style.left =
                `${box.left - origin.left}px`;

            canvas.style.top =
                `${box.top - origin.top - headroom}px`;

            canvas.style.width =
                `${width}px`;

            const dpr =
                window.devicePixelRatio || 1;

            canvas.width =
                Math.round(width * dpr);

            canvas.height =
                Math.round(height * dpr);

            ctx.setTransform(
                dpr,
                0,
                0,
                dpr,
                0,
                0
            );

            const count = width
                ? Math.ceil(width / STEP) + 1
                : 0;

            const previous = heights;

            heights = new Float32Array(count);
            limits = new Float32Array(count);
            drops = new Float32Array(count);

            const initialFill = robotActive
                ? 0.7 / SNOW_DEPTH_MULTIPLIER
                : 0.7;

            for (let i = 0; i < count; i += 1) {
                const x = px(i);

                const side = Math.max(
                    0,
                    Math.min(
                        x,
                        width - x
                    )
                );

                // Qorning notekis tabiiy yuzasi.

                const wave =
                    0.74 +
                    0.18 * Math.sin(x * 0.045) +
                    0.08 * Math.sin(x * 0.13 + 2);

                const taper = inset
                    ? Math.sqrt(
                        Math.min(
                            1,
                            side /
                            Math.max(inset, radius)
                        )
                    )
                    : 1;

                if (side < radius) {
                    drops[i] =
                        radius -
                        Math.sqrt(
                            radius ** 2 -
                            (radius - side) ** 2
                        );
                }

                limits[i] =
                    maxDepth * wave * taper;

                heights[i] = Math.min(
                    limits[i],

                    previous[i] ??
                    limits[i] * initialFill
                );
            }

            dirty = true;
        };

        // =================================================
        // SNOW GEOMETRY
        // =================================================

        const edgeY = (i) =>
            base + drops[i];

        // Qor pastdan tepaga o'sib boradi.

        const topY = (i) =>
            edgeY(i) -
            heights[i] *
            (robotActive ? 1 : 0.8);

        // Qorning pastki qismi card ustida qoladi.

        const bottomY = (i) =>
            edgeY(i) +
            Math.min(
                6,
                heights[i] * 0.35
            ) *
            (
                0.8 +
                0.35 *
                Math.sin(px(i) * 0.19) *
                Math.sin(px(i) * 0.07)
            );

        // =================================================
        // SNOW PARTICLES
        // =================================================

        const addFlake = (
            i,
            removed,
            speed = 0
        ) => {
            if (
                calm ||
                removed < 0.8 ||
                flakes.length >= MAX_FLAKES
            ) {
                return;
            }

            flakes.push({
                x: px(i),

                y:
                    edgeY(i) -
                    removed *
                    (robotActive ? 1 : 0.8),

                vx:
                    speed +
                    (Math.random() - 0.5) * 40,

                vy:
                    -20 -
                    Math.random() * 45,

                r:
                    1.5 +
                    Math.random() *
                    Math.min(
                        4,
                        removed / 3
                    ),

                life: 1,
            });
        };

        // =================================================
        // MANUAL SNOW CLEANING
        // =================================================

        const onPointerMove = (event) => {
            if (!heights.length) {
                return;
            }

            const rect =
                canvas.getBoundingClientRect();

            const x =
                event.clientX - rect.left;

            const y =
                event.clientY - rect.top;

            const speed =
                lastX === null
                    ? 0
                    : Math.max(
                        -80,
                        Math.min(
                            80,
                            x - lastX
                        )
                    );

            lastX = x;

            if (
                !rect.width ||
                x < -brush ||
                x > rect.width + brush
            ) {
                return;
            }

            const at = Math.max(
                0,

                Math.min(
                    heights.length - 1,

                    Math.round(x / STEP)
                )
            );

            if (
                y < edgeY(at) - maxDepth - 10 ||
                y > edgeY(at) + 10
            ) {
                return;
            }

            const from = Math.max(
                0,

                Math.floor(
                    (x - brush) / STEP
                )
            );

            const to = Math.min(
                heights.length - 1,

                Math.ceil(
                    (x + brush) / STEP
                )
            );

            let removedTotal = 0;

            for (let i = from; i <= to; i += 1) {
                const force =
                    1 -
                    Math.abs(px(i) - x) / brush;

                if (
                    force <= 0 ||
                    heights[i] < 0.5
                ) {
                    continue;
                }

                const removed =
                    heights[i] *
                    Math.min(
                        1,
                        force * 1.4
                    );

                heights[i] -= removed;

                removedTotal += removed;

                addFlake(
                    i,
                    removed,
                    speed * 3
                );

                dirty = true;
            }

            // Foydalanuvchi qorni o'zi
            // tozalayotganini robotga bildiramiz.

            if (robotActive) {
                notifyManualSnowRemoval(
                    robot,
                    removedTotal
                );
            }
        };

        // =================================================
        // CLEANER STATUS
        // =================================================

        const publishStatus = () => {
            const callback =
                statusCallbackRef.current;

            if (
                !robotActive ||
                typeof callback !== "function"
            ) {
                lastStatus = "";

                return;
            }

            const status =
                getSnowCleanerStatus({
                    robot,
                    width,
                    rate,
                });

            const key =
                JSON.stringify(status);

            // React'ni har bir frame'da
            // render qilmaymiz.

            if (key === lastStatus) {
                return;
            }

            lastStatus = key;

            callback(status);
        };

        // =================================================
        // DRAW
        // =================================================

        const draw = () => {
            ctx.clearRect(
                0,
                0,
                width,
                height
            );

            if (!heights.length) {
                return;
            }

            const last = heights.length - 1;

            const hasSnow =
                heights.some((value) => value > 0);

            if (hasSnow) {
                const gradient =
                    ctx.createLinearGradient(
                        0,
                        base - maxDepth,
                        0,
                        base + 8
                    );

                gradient.addColorStop(
                    0,
                    "#ffffff"
                );

                gradient.addColorStop(
                    0.45,
                    "#f8fbff"
                );

                gradient.addColorStop(
                    0.8,
                    "#e2edfc"
                );

                gradient.addColorStop(
                    1,
                    "#bcd2f2"
                );

                ctx.beginPath();

                ctx.moveTo(
                    0,
                    topY(0)
                );

                for (
                    let i = 0;
                    i < last;
                    i += 1
                ) {
                    ctx.quadraticCurveTo(
                        px(i),
                        topY(i),

                        (
                            px(i) +
                            px(i + 1)
                        ) / 2,

                        (
                            topY(i) +
                            topY(i + 1)
                        ) / 2
                    );
                }

                ctx.lineTo(
                    width,
                    topY(last)
                );

                for (
                    let i = last;
                    i >= 0;
                    i -= 1
                ) {
                    ctx.lineTo(
                        px(i),
                        bottomY(i)
                    );
                }

                ctx.closePath();

                ctx.save();

                ctx.shadowColor =
                    "rgba(5, 20, 55, 0.4)";

                ctx.shadowBlur = 5;

                ctx.shadowOffsetY = 2;

                ctx.fillStyle = gradient;

                ctx.fill();

                ctx.restore();
            }

            // =============================================
            // PARTICLES
            // =============================================

            ctx.fillStyle = "#ffffff";

            flakes.forEach((flake) => {
                ctx.globalAlpha =
                    Math.max(
                        0,
                        flake.life
                    );

                ctx.beginPath();

                ctx.arc(
                    flake.x,
                    flake.y,
                    flake.r,
                    0,
                    Math.PI * 2
                );

                ctx.fill();
            });

            ctx.globalAlpha = 1;

            // =============================================
            // SNOW CLEANER TRUCK
            // =============================================

            if (robotActive) {
                drawSnowCleaner(
                    ctx,
                    robot,
                    base,
                    width
                );
            }
        };

        // =================================================
        // ANIMATION LOOP
        // =================================================

        const tick = (now) => {
            const dt = Math.min(
                0.05,

                Math.max(
                    0,
                    (now - lastTime) / 1000
                )
            );

            lastTime = now;

            // =============================================
            // SNOW ACCUMULATION
            // =============================================

            if (robot.state !== "cleaning") {
                for (
                    let i = 0;
                    i < heights.length;
                    i += 1
                ) {
                    if (heights[i] < limits[i]) {
                        heights[i] = Math.min(
                            limits[i],

                            heights[i] +
                            rate *
                            dt *
                            (
                                0.4 +
                                Math.random() * 1.2
                            )
                        );

                        dirty = true;
                    }
                }
            }

            // =============================================
            // ROBOT LOGIC
            // =============================================

            if (robotActive && width > 0) {
                const changed =
                    updateSnowCleaner({
                        robot,
                        heights,
                        limits,
                        width,

                        step: STEP,

                        dt,

                        autoClean:
                            autoCleanRef.current,

                        onClean: (i, removed) => {
                            addFlake(
                                i,
                                removed,

                                80 +
                                Math.random() * 50
                            );
                        },
                    });

                if (changed) {
                    dirty = true;
                }

                publishStatus();
            }

            // =============================================
            // PARTICLE PHYSICS
            // =============================================

            if (flakes.length) {
                flakes.forEach((flake) => {
                    flake.vy += 260 * dt;

                    flake.x +=
                        flake.vx * dt;

                    flake.y +=
                        flake.vy * dt;

                    flake.life -=
                        dt * 1.2;
                });

                flakes = flakes.filter(
                    (flake) =>
                        flake.life > 0 &&
                        flake.y < height
                );

                dirty = true;
            }

            // =============================================
            // DRAW
            // =============================================

            if (dirty && width) {
                dirty = false;

                draw();
            }

            frame =
                requestAnimationFrame(tick);
        };

        // =================================================
        // INITIALIZATION
        // =================================================

        const observer =
            new ResizeObserver(resize);

        observer.observe(card);

        if (parent !== card) {
            observer.observe(parent);
        }

        resize();

        window.addEventListener(
            "pointermove",
            onPointerMove,

            {
                passive: true,
            }
        );

        frame =
            requestAnimationFrame(tick);

        // =================================================
        // CLEANUP
        // =================================================

        return () => {
            cancelAnimationFrame(frame);

            observer.disconnect();

            window.removeEventListener(
                "pointermove",
                onPointerMove
            );
        };
    }, [
        active,
        depth,
        fillSeconds,
        brush,
        inset,
        headroom,
        height,
        robotEnabled,
    ]);

    if (!active) {
        return null;
    }

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: "absolute",
                left: 0,
                width: "100%",
                height,
                top: -headroom,
                pointerEvents: "none",
                zIndex: 20,
            }}
        />
    );
};

export default memo(SnowCap);
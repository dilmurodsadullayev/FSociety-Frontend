// src/features/newYear/components/SnowCap.jsx
//
// Element ustiga qor yig'iladi. Sichqoncha bilan supursangiz,
// to'kilib tushadi va qayta yig'iladi.
// SnowCap card'dan oldin, "relative" ota element ichida turishi kerak.

import React, { memo, useEffect, useRef } from "react";

import { useNewYear } from "../context/NewYearContext";

const STEP = 4; // qor ustunining eni (px)
const FALL_SPACE = 70; // to'kilgan qor tushadigan joy (px)
const MAX_FLAKES = 220;

const SnowCap = ({
    depth = 17, // qorning maksimal qalinligi (px)
    fillSeconds = 25, // to'lib bo'lish vaqti
    brush = 22, // supurish radiusi (px)
    inset = 18, // 0 bo'lsa, chetlari yupqalashmaydi (futer uchun)
    enabled = true,
}) => {
    const { settings } = useNewYear();
    const active = enabled && settings.snowfallEnabled;
    const canvasRef = useRef(null);
    const headroom = depth + 8;
    const height = headroom + FALL_SPACE;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!active || !canvas) return undefined;

        const ctx = canvas.getContext("2d");
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const base = headroom; // qor turadigan chiziq

        let width = 0;
        let heights = new Float32Array(0);
        let limits = new Float32Array(0);
        let flakes = [];
        let lastX = null;
        let lastTime = performance.now();
        let dirty = true;
        let frame = 0;

        const px = (i) => Math.min(i * STEP, width);

        const parent = canvas.parentElement;
        const radiusOf = (el) =>
            parseFloat(window.getComputedStyle(el).borderTopLeftRadius) || 0;

        // Qor yotadigan card: canvas'dan keyingi element
        let card = canvas.nextElementSibling || parent;
        const child = card.firstElementChild;
        if (inset && !radiusOf(card) && child && radiusOf(child)) card = child;

        let radius = 0;
        let drops = new Float32Array(0); // yumaloq burchak chizig'i

        const resize = () => {
            const box = card.getBoundingClientRect();
            const origin = parent.getBoundingClientRect();

            width = box.width;
            radius = Math.min(radiusOf(card), width / 2, 48);
            canvas.style.left = `${box.left - origin.left}px`;
            canvas.style.top = `${box.top - origin.top - headroom}px`;
            canvas.style.width = `${width}px`;

            const dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = width ? Math.ceil(width / STEP) + 1 : 0;
            const previous = heights;
            heights = new Float32Array(count);
            limits = new Float32Array(count);
            drops = new Float32Array(count);

            for (let i = 0; i < count; i += 1) {
                const x = px(i);
                const side = Math.max(0, Math.min(x, width - x));
                const wave =
                    0.74 +
                    0.18 * Math.sin(x * 0.045) +
                    0.08 * Math.sin(x * 0.13 + 2);
                const taper = inset
                    ? Math.sqrt(Math.min(1, side / Math.max(inset, radius)))
                    : 1;

                if (side < radius) {
                    drops[i] = radius - Math.sqrt(radius ** 2 - (radius - side) ** 2);
                }
                limits[i] = depth * wave * taper;
                heights[i] = Math.min(limits[i], previous[i] ?? limits[i] * 0.7);
            }
            dirty = true;
        };

        const edgeY = (i) => base + drops[i]; // card'ning ustki cheti
        const topY = (i) => edgeY(i) - heights[i] * 0.8;
        // Qor chetni biroz yopib turadi, shunda card'ga yopishib ko'rinadi
        const bottomY = (i) =>
            edgeY(i) +
            Math.min(6, heights[i] * 0.35) *
                (0.8 + 0.35 * Math.sin(px(i) * 0.19) * Math.sin(px(i) * 0.07));

        const onPointerMove = (event) => {
            const rect = canvas.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const speed = lastX === null ? 0 : x - lastX;
            lastX = x;

            if (!rect.width || x < -brush || x > rect.width + brush) return;
            const at = Math.max(0, Math.min(heights.length - 1, Math.round(x / STEP)));
            if (y < edgeY(at) - depth - 10 || y > edgeY(at) + 10) return;

            const from = Math.max(0, Math.floor((x - brush) / STEP));
            const to = Math.min(heights.length - 1, Math.ceil((x + brush) / STEP));

            for (let i = from; i <= to; i += 1) {
                const force = 1 - Math.abs(i * STEP - x) / brush;
                if (force <= 0 || heights[i] < 0.5) continue;

                const removed = heights[i] * Math.min(1, force * 1.4);
                heights[i] -= removed;
                dirty = true;

                if (!calm && removed > 1 && flakes.length < MAX_FLAKES) {
                    flakes.push({
                        x: i * STEP,
                        y: topY(i),
                        vx: speed * 3 + (Math.random() - 0.5) * 40,
                        vy: -20 - Math.random() * 30,
                        r: 1.5 + Math.random() * Math.min(3, removed / 3),
                        life: 1,
                    });
                }
            }
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);
            const last = heights.length - 1;

            const gradient = ctx.createLinearGradient(0, base - depth, 0, base + 8);
            gradient.addColorStop(0, "#ffffff");
            gradient.addColorStop(0.55, "#f2f7ff");
            gradient.addColorStop(1, "#bcd2f2");

            ctx.beginPath();
            ctx.moveTo(0, topY(0));
            for (let i = 0; i < last; i += 1) {
                ctx.quadraticCurveTo(
                    px(i),
                    topY(i),
                    (px(i) + px(i + 1)) / 2,
                    (topY(i) + topY(i + 1)) / 2
                );
            }
            ctx.lineTo(width, topY(last));
            for (let i = last; i >= 0; i -= 1) {
                ctx.lineTo(px(i), bottomY(i));
            }
            ctx.closePath();

            // Yumshoq soya card ustiga tushadi
            ctx.save();
            ctx.shadowColor = "rgba(5, 20, 55, 0.4)";
            ctx.shadowBlur = 5;
            ctx.shadowOffsetY = 2;
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.restore();

            ctx.fillStyle = "#ffffff";
            flakes.forEach((flake) => {
                ctx.globalAlpha = Math.max(0, flake.life);
                ctx.beginPath();
                ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = 1;
        };

        const tick = (now) => {
            const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
            lastTime = now;
            const rate = depth / fillSeconds;

            for (let i = 0; i < heights.length; i += 1) {
                if (heights[i] < limits[i]) {
                    heights[i] = Math.min(
                        limits[i],
                        heights[i] + rate * dt * (0.4 + Math.random() * 1.2)
                    );
                    dirty = true;
                }
            }

            if (flakes.length) {
                flakes.forEach((flake) => {
                    flake.vy += 260 * dt;
                    flake.x += flake.vx * dt;
                    flake.y += flake.vy * dt;
                    flake.life -= dt * 1.2;
                });
                flakes = flakes.filter((f) => f.life > 0 && f.y < height);
                dirty = true;
            }

            if (dirty && width) {
                dirty = false;
                draw();
            }
            frame = requestAnimationFrame(tick);
        };

        const observer = new ResizeObserver(resize);
        observer.observe(card);
        observer.observe(parent);
        resize();
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        frame = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener("pointermove", onPointerMove);
        };
    }, [active, depth, fillSeconds, brush, inset, headroom, height]);

    if (!active) return null;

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
                pointerEvents: "none", // tugmalarni bosishga xalaqit bermaydi
                zIndex: 20,
            }}
        />
    );
};

export default memo(SnowCap);
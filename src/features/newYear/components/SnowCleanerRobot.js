// src/features/newYear/components/SnowCleanerRobot.js

// =========================================================
// FSOCIETY — FS-03 SNOW PLOW
// =========================================================

const ROBOT_SPEED = 150;
const ROBOT_MARGIN = 95;

const BLADE_CENTER = 70;
const BLADE_HALF_WIDTH = 12;

const CLEAN_THRESHOLD = 0.65;
const CLEAN_DELAY = 2;

// =========================================================
// 1. INITIAL STATE
// =========================================================

export const createSnowCleaner = () => ({
    state: "idle",
    x: -ROBOT_MARGIN,
    overloadSeconds: 0,
    elapsed: 0,
});

// =========================================================
// 2. UPDATE SNOW CLEANER
// =========================================================

export const updateSnowCleaner = ({
    robot,
    heights,
    limits,
    width,
    step,
    dt,
    onClean,
}) => {
    if (
        width <= 0 ||
        !heights.length ||
        step <= 0 ||
        !Number.isFinite(dt) ||
        dt < 0
    ) {
        return false;
    }

    // =====================================================
    // MONITOR SNOW
    // =====================================================

    if (robot.state === "idle") {
        let snow = 0;
        let capacity = 0;

        for (let i = 0; i < heights.length; i += 1) {
            snow += heights[i];
            capacity += limits[i] || 0;
        }

        // Agar qor yetarlicha yig'ilmagan bo'lsa,
        // kutish taymeri qayta boshlanadi.

        if (
            capacity <= 0 ||
            snow / capacity < CLEAN_THRESHOLD
        ) {
            robot.overloadSeconds = 0;

            return false;
        }

        // Qor 65 foizga yetdi.
        // Foydalanuvchiga 2 sekund vaqt beramiz.

        robot.overloadSeconds += dt;

        if (
            robot.overloadSeconds + 0.000001 <
            CLEAN_DELAY
        ) {
            return false;
        }

        robot.state = "cleaning";
        robot.x = -ROBOT_MARGIN;
        robot.elapsed = 0;
        robot.overloadSeconds = 0;

        return true;
    }

    if (robot.state !== "cleaning") {
        return false;
    }

    // =====================================================
    // TRUCK MOVEMENT
    // =====================================================

    const previousX = robot.x;

    robot.x += ROBOT_SPEED * dt;
    robot.elapsed += dt;

    // =====================================================
    // BLADE COLLISION
    // =====================================================

    const from = Math.max(
        0,
        Math.floor(
            (
                previousX +
                BLADE_CENTER -
                BLADE_HALF_WIDTH
            ) / step
        )
    );

    const to = Math.min(
        heights.length - 1,
        Math.ceil(
            (
                robot.x +
                BLADE_CENTER +
                BLADE_HALF_WIDTH
            ) / step
        )
    );

    // =====================================================
    // REMOVE SNOW
    // =====================================================

    for (let i = from; i <= to; i += 1) {
        const removed = heights[i];

        if (removed <= 0) {
            continue;
        }

        heights[i] = 0;

        if (removed > 0.8) {
            onClean?.(i, removed);
        }
    }

    // =====================================================
    // CLEANING COMPLETE
    // =====================================================

    if (robot.x >= width + ROBOT_MARGIN) {
        robot.state = "idle";
        robot.overloadSeconds = 0;
        robot.elapsed = 0;
    }

    return true;
};

// =========================================================
// 3. CANVAS HELPERS
// =========================================================

const roundBox = (
    ctx,
    x,
    y,
    width,
    height,
    radius,
    fill,
    stroke = null
) => {
    ctx.beginPath();

    ctx.roundRect(
        x,
        y,
        width,
        height,
        radius
    );

    ctx.fillStyle = fill;
    ctx.fill();

    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 0.8;
        ctx.stroke();
    }
};

const drawLine = (
    ctx,
    x1,
    y1,
    x2,
    y2,
    color,
    lineWidth = 1
) => {
    ctx.beginPath();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;

    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);

    ctx.stroke();
};

const polygon = (
    ctx,
    points,
    fill,
    stroke = null
) => {
    ctx.beginPath();

    ctx.moveTo(
        points[0][0],
        points[0][1]
    );

    for (let i = 1; i < points.length; i += 1) {
        ctx.lineTo(
            points[i][0],
            points[i][1]
        );
    }

    ctx.closePath();

    ctx.fillStyle = fill;
    ctx.fill();

    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 0.8;
        ctx.stroke();
    }
};

const circle = (
    ctx,
    x,
    y,
    radius,
    color
) => {
    ctx.beginPath();

    ctx.arc(
        x,
        y,
        radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = color;
    ctx.fill();
};

// =========================================================
// 4. REALISTIC WHEELS
// =========================================================

const drawWheel = (
    ctx,
    x,
    y,
    radius,
    rotation
) => {
    ctx.save();

    ctx.translate(x, y);

    const tireGradient =
        ctx.createRadialGradient(
            -3,
            -4,
            1,
            0,
            0,
            radius
        );

    tireGradient.addColorStop(0, "#475569");
    tireGradient.addColorStop(0.7, "#1f2937");
    tireGradient.addColorStop(1, "#030712");

    circle(
        ctx,
        0,
        0,
        radius,
        tireGradient
    );

    ctx.rotate(rotation);

    // Shina protektorlari

    for (let i = 0; i < 14; i += 1) {
        const angle =
            (i / 14) * Math.PI * 2;

        const inner = radius - 2;

        drawLine(
            ctx,
            Math.cos(angle) * inner,
            Math.sin(angle) * inner,
            Math.cos(angle + 0.08) * radius,
            Math.sin(angle + 0.08) * radius,
            "#475569",
            1
        );
    }

    // Metall disk

    circle(
        ctx,
        0,
        0,
        radius * 0.65,
        "#334155"
    );

    circle(
        ctx,
        0,
        0,
        radius * 0.52,
        "#94a3b8"
    );

    // Disk murvatlari

    for (let i = 0; i < 6; i += 1) {
        const angle =
            (i / 6) * Math.PI * 2;

        circle(
            ctx,
            Math.cos(angle) * radius * 0.35,
            Math.sin(angle) * radius * 0.35,
            0.9,
            "#1e293b"
        );
    }

    // Markaziy qism

    circle(
        ctx,
        0,
        0,
        radius * 0.22,
        "#475569"
    );

    ctx.restore();
};

// =========================================================
// 5. TRUCK CHASSIS
// =========================================================

const drawChassis = (ctx) => {
    roundBox(
        ctx,
        -64,
        -19,
        118,
        11,
        3,
        "#1f2937"
    );

    // Yoqilg'i baki

    roundBox(
        ctx,
        -4,
        -18,
        23,
        10,
        3,
        "#64748b",
        "#334155"
    );

    // Orqa bamper

    roundBox(
        ctx,
        -68,
        -14,
        12,
        5,
        1.5,
        "#475569"
    );

    // Old bamper

    roundBox(
        ctx,
        43,
        -17,
        13,
        5,
        1.5,
        "#64748b"
    );

    // Kabina zinapoyasi

    roundBox(
        ctx,
        2,
        -19,
        16,
        4,
        1,
        "#94a3b8"
    );
};

// =========================================================
// 6. REAR SNOW HOPPER
// =========================================================

const drawHopper = (ctx) => {
    const gradient = ctx.createLinearGradient(
        0,
        -48,
        0,
        -19
    );

    gradient.addColorStop(0, "#fdba74");
    gradient.addColorStop(0.25, "#f59e0b");
    gradient.addColorStop(1, "#b45309");

    polygon(
        ctx,
        [
            [-64, -46],
            [-12, -46],
            [-5, -21],
            [-57, -21],
        ],
        gradient,
        "#92400e"
    );

    // Yuqori metall qoplama

    roundBox(
        ctx,
        -65,
        -49,
        56,
        5,
        1.5,
        "#fcd34d",
        "#a16207"
    );

    // Kuzov mustahkamlovchi chiziqlari

    for (let i = 0; i < 4; i += 1) {
        const x = -55 + i * 13;

        drawLine(
            ctx,
            x,
            -42,
            x + 2,
            -25,
            "#b45309",
            2.5
        );

        drawLine(
            ctx,
            x - 1,
            -42,
            x + 1,
            -25,
            "#fbbf24",
            0.8
        );
    }

    // Orqa xavfsizlik chirog'i

    roundBox(
        ctx,
        -66,
        -25,
        4,
        7,
        1.2,
        "#ef4444"
    );

    // Reflektorlar

    for (let i = 0; i < 5; i += 1) {
        roundBox(
            ctx,
            -56 + i * 10,
            -24,
            5,
            2.5,
            0.5,
            i % 2 === 0
                ? "#fef3c7"
                : "#ef4444"
        );
    }
};

// =========================================================
// 7. TRUCK CABIN
// =========================================================

const drawCabin = (
    ctx,
    robot
) => {
    const paint = ctx.createLinearGradient(
        0,
        -50,
        0,
        -15
    );

    paint.addColorStop(0, "#fdba74");
    paint.addColorStop(0.25, "#f59e0b");
    paint.addColorStop(0.7, "#eab308");
    paint.addColorStop(1, "#b45309");

    // Asosiy kabina

    polygon(
        ctx,
        [
            [-9, -18],
            [-9, -48],
            [23, -48],
            [38, -31],
            [51, -29],
            [51, -17],
        ],
        paint,
        "#92400e"
    );

    // Kabinaning yuqori cheti

    drawLine(
        ctx,
        -7,
        -47,
        22,
        -47,
        "#fed7aa",
        1.5
    );

    // Oyna gradienti

    const glass = ctx.createLinearGradient(
        -5,
        -46,
        30,
        -29
    );

    glass.addColorStop(0, "#bfdbfe");
    glass.addColorStop(0.45, "#475569");
    glass.addColorStop(1, "#0f172a");

    // Yon oyna

    roundBox(
        ctx,
        -5,
        -44,
        14,
        13,
        2,
        glass,
        "#1e293b"
    );

    // Old oyna

    polygon(
        ctx,
        [
            [12, -44],
            [22, -44],
            [33, -31],
            [12, -31],
        ],
        glass,
        "#1e293b"
    );

    // Oynadagi yorug'lik aksi

    drawLine(
        ctx,
        15,
        -43,
        22,
        -35,
        "rgba(255, 255, 255, 0.35)",
        1
    );

    // Eshik

    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 0.7;

    ctx.strokeRect(
        -5,
        -29,
        17,
        10
    );

    // Eshik tutqichi

    roundBox(
        ctx,
        5,
        -27,
        5,
        1.5,
        0.5,
        "#334155"
    );

    // Yon ko'zgu

    drawLine(
        ctx,
        29,
        -35,
        35,
        -38,
        "#334155",
        1.5
    );

    roundBox(
        ctx,
        34,
        -41,
        3.5,
        8,
        1.2,
        "#1e293b"
    );

    // Kapot

    roundBox(
        ctx,
        34,
        -28,
        17,
        10,
        2,
        "#eab308",
        "#b45309"
    );

    // Radiator panjarasi

    roundBox(
        ctx,
        48,
        -26,
        5,
        10,
        1,
        "#1e293b"
    );

    for (let i = 0; i < 3; i += 1) {
        drawLine(
            ctx,
            49,
            -24 + i * 2.5,
            52,
            -24 + i * 2.5,
            "#94a3b8",
            0.7
        );
    }

    // Old fara

    ctx.save();

    ctx.shadowColor = "#fef3c7";
    ctx.shadowBlur = 8;

    roundBox(
        ctx,
        44,
        -24,
        6,
        4,
        1,
        "#fff7d6"
    );

    ctx.restore();

    // Mashina identifikatori

    ctx.font = "bold 6px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#422006";

    ctx.fillText(
        "FS-03",
        3,
        -22
    );

    // Tomdagi ogohlantiruvchi chiroq

    roundBox(
        ctx,
        0,
        -53,
        12,
        5,
        2,
        "#92400e"
    );

    ctx.save();

    ctx.globalAlpha =
        0.65 +
        Math.sin(robot.elapsed * 7) * 0.35;

    ctx.shadowColor = "#f59e0b";
    ctx.shadowBlur = 9;

    roundBox(
        ctx,
        1,
        -54,
        10,
        4,
        2,
        "#fbbf24"
    );

    ctx.restore();
};

// =========================================================
// 8. SNOW PLOW BLADE
// =========================================================

const drawBlade = (ctx) => {
    // Gidravlik kurak tutqichlari

    drawLine(
        ctx,
        47,
        -18,
        66,
        -8,
        "#334155",
        5
    );

    drawLine(
        ctx,
        49,
        -13,
        66,
        -4,
        "#64748b",
        4
    );

    // Gidravlik piston

    drawLine(
        ctx,
        53,
        -15,
        65,
        -11,
        "#cbd5e1",
        2.5
    );

    const bladeGradient =
        ctx.createLinearGradient(
            60,
            -28,
            82,
            0
        );

    bladeGradient.addColorStop(0, "#fde047");
    bladeGradient.addColorStop(0.35, "#f59e0b");
    bladeGradient.addColorStop(1, "#b45309");

    // Katta qor kuragi

    polygon(
        ctx,
        [
            [60, -27],
            [76, -24],
            [84, -2],
            [62, 0],
        ],
        bladeGradient,
        "#92400e"
    );

    // Kurak mustahkamlovchi qismlari

    drawLine(
        ctx,
        66,
        -23,
        70,
        -5,
        "#b45309",
        2
    );

    drawLine(
        ctx,
        72,
        -22,
        77,
        -5,
        "#b45309",
        2
    );

    // Pastki metall tig'

    drawLine(
        ctx,
        62,
        0,
        84,
        -2,
        "#334155",
        4
    );

    drawLine(
        ctx,
        62,
        -1,
        84,
        -3,
        "#cbd5e1",
        1.5
    );
};

// =========================================================
// 9. MAIN DRAW
// =========================================================

export const drawSnowCleaner = (
    ctx,
    robot,
    base,
    width
) => {
    if (robot.state !== "cleaning") {
        return;
    }

    if (
        robot.x < -ROBOT_MARGIN ||
        robot.x > width + ROBOT_MARGIN
    ) {
        return;
    }

    const rotation =
        (robot.x + ROBOT_MARGIN) / 11;

    const vibration =
        Math.sin(robot.elapsed * 20) * 0.3;

    ctx.save();

    ctx.translate(
        robot.x,
        base
    );

    // Mashina soyasi

    ctx.beginPath();

    ctx.ellipse(
        -4,
        0,
        72,
        4,
        0,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.fill();

    // Chassis va kuzov

    ctx.save();

    ctx.translate(0, vibration);

    drawChassis(ctx);
    drawHopper(ctx);
    drawCabin(ctx, robot);
    drawBlade(ctx);

    ctx.restore();

    // Orqa g'ildiraklar

    drawWheel(
        ctx,
        -43,
        -10,
        11,
        rotation
    );

    drawWheel(
        ctx,
        -15,
        -10,
        11,
        rotation
    );

    // Old g'ildirak

    drawWheel(
        ctx,
        33,
        -10,
        11,
        rotation
    );

    ctx.restore();
};
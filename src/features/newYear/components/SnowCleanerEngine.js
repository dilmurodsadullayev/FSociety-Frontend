// src/features/newYear/components/SnowCleanerEngine.js

// =========================================================
// FSOCIETY — SNOW CLEANER ENGINE
// =========================================================

const ROBOT_SPEED = 150;
const ROBOT_MARGIN = 95;

const BLADE_CENTER = 70;
const BLADE_HALF_WIDTH = 12;

const MIN_SNOW = 0.5;
const WARNING_LOAD = 0.82;

const PILE_MAX = 2.3;
const PILE_SECONDS = 60;

export const MAX_PILE_HEIGHT = 128;

// =========================================================
// 1. INITIAL STATE
// =========================================================

export const createSnowCleaner = () => ({
    state: "idle",

    mode: "manual",

    x: -ROBOT_MARGIN,

    elapsed: 0,

    requestHandled: false,

    load: 0,
    capacity: 0,
    count: 0,

    canClean: false,
});

// =========================================================
// 2. PILE LIMIT
// =========================================================

export const getPileLimit = (
    limit,
    index
) => {
    const top =
        limit *
        (
            PILE_MAX -
            0.35 +
            0.35 * Math.sin(index * 0.11)
        );

    return Math.max(
        limit,

        Math.min(
            MAX_PILE_HEIGHT,
            top
        )
    );
};

// =========================================================
// 3. MANUAL CLEANING
// =========================================================

export const notifyManualSnowRemoval = () => {};

// =========================================================
// 4. PILE GROWTH
// =========================================================

const growPile = (
    heights,
    limits,
    dt
) => {
    let added = 0;

    for (let i = 0; i < heights.length; i += 1) {
        const limit =
            limits[i] || 0;

        const top =
            getPileLimit(limit, i);

        if (
            limit <= 0 ||
            heights[i] < limit * 0.9 ||
            heights[i] >= top
        ) {
            continue;
        }

        const previous = heights[i];

        const growth =
            Math.max(
                0,
                top - limit
            ) *
            dt *
            (0.5 + Math.random()) /
            PILE_SECONDS;

        heights[i] = Math.min(
            top,

            previous + growth
        );

        added +=
            heights[i] - previous;
    }

    return added;
};

// =========================================================
// 5. UPDATE ENGINE
// =========================================================

export const updateSnowCleaner = ({
    robot,
    heights,
    limits,
    width,
    step,
    dt,

    // SnowCap bilan mavjud integratsiyani
    // saqlash uchun prop nomi o'zgartirilmadi.
    // Endi bu bir martalik chaqiruv signalidir.

    autoClean = false,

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
    // CALCULATE SNOW
    // =====================================================

    let snow = 0;
    let capacity = 0;

    for (let i = 0; i < heights.length; i += 1) {
        snow += heights[i];

        capacity += getPileLimit(
            limits[i] || 0,

            i
        );
    }

    robot.capacity = capacity;
    robot.count = heights.length;

    robot.load = capacity > 0
        ? Math.min(
            1,
            snow / capacity
        )
        : 0;

    robot.canClean =
        snow > MIN_SNOW &&
        robot.state === "idle";

    // =====================================================
    // ONE-TIME CLEANING REQUEST
    // =====================================================

    if (!autoClean) {
        robot.requestHandled = false;
    }

    const requested =
        autoClean &&
        !robot.requestHandled;

    if (requested) {
        robot.requestHandled = true;
    }

    // =====================================================
    // WAITING STATE
    // =====================================================

    if (robot.state === "idle") {
        if (
            requested &&
            robot.canClean
        ) {
            robot.state = "cleaning";

            robot.x = -ROBOT_MARGIN;
            robot.elapsed = 0;

            robot.canClean = false;

            return true;
        }

        // Chaqiruv bo'lmasa qor yig'ilaveradi.

        const added = growPile(
            heights,
            limits,
            dt
        );

        snow += added;

        robot.load = capacity > 0
            ? Math.min(
                1,
                snow / capacity
            )
            : 0;

        robot.canClean =
            snow > MIN_SNOW;

        return added > 0;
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

    let removedTotal = 0;

    for (let i = from; i <= to; i += 1) {
        const removed = heights[i];

        if (removed <= 0) {
            continue;
        }

        heights[i] = 0;

        removedTotal += removed;

        if (removed > 0.8) {
            onClean?.(
                i,
                removed
            );
        }
    }

    robot.load = capacity > 0
        ? Math.max(
            0,

            Math.min(
                1,

                (snow - removedTotal) /
                capacity
            )
        )
        : 0;

    // =====================================================
    // CLEANING COMPLETE
    // =====================================================

    if (
        robot.x >=
        width + ROBOT_MARGIN
    ) {
        robot.state = "idle";

        robot.elapsed = 0;

        robot.canClean =
            snow - removedTotal > MIN_SNOW;
    }

    return true;
};

// =========================================================
// 6. CLEANER STATUS
// =========================================================

export const getSnowCleanerStatus = ({
    robot,
    width,
}) => {
    const cleaning =
        robot.state === "cleaning";

    const seconds = cleaning
        ? Math.ceil(
            Math.max(
                0,

                (
                    width +
                    ROBOT_MARGIN -
                    robot.x
                ) / ROBOT_SPEED
            )
        )
        : null;

    return {
        mode: "manual",

        phase: cleaning
            ? "cleaning"
            : "idle",

        percent: Math.round(
            robot.load * 100
        ),

        threshold: Math.round(
            WARNING_LOAD * 100
        ),

        seconds,

        canClean: robot.canClean,

        requestHandled:
            robot.requestHandled,

        estimated: false,
    };
};
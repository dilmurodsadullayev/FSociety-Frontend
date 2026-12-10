// src/components/fcoin/effects/FCoinFloatingParticles.jsx

import React, {
    memo,
    useEffect,
    useState,
} from "react";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import FCoinImage from "../../../assests/coin/fcoin.png";

// =========================================================
// PARTICLE CONFIGURATION
// =========================================================

export const FCOIN_PARTICLE_COUNTS = Object.freeze({
    MOBILE: 5,
    TABLET: 9,
    DESKTOP: 14,
});

const MOBILE_QUERY = "(max-width: 639px)";
const DESKTOP_QUERY = "(min-width: 1024px)";

const MAX_PARTICLE_COUNT =
    FCOIN_PARTICLE_COUNTS.DESKTOP;

// =========================================================
// PARTICLE DEFINITIONS
//
// Deterministic values.
// Generated once, outside React rendering.
// =========================================================

const FLOATING_PARTICLES = Object.freeze(
    Array.from(
        { length: MAX_PARTICLE_COUNT },
        (_, index) => {
            const size =
                22 + ((index * 13) % 30);

            const left =
                4 + ((index * 19) % 90);

            const duration =
                14 + ((index * 7) % 12);

            const delay =
                (index * 0.7) % 6;

            const opacity =
                index % 2 === 0 ? 0.16 : 0.09;

            const drift =
                index % 2 === 0 ? 24 : -24;

            const rotation =
                index % 2 === 0 ? 180 : -180;

            return Object.freeze({
                id: index,

                style: {
                    left: `${left}%`,
                    width: `${size}px`,
                    height: `${size}px`,
                },

                initial: {
                    x: 0,
                    y: 0,
                    rotate: 0,
                    opacity: 0,
                },

                animation: {
                    x: [0, drift, 0],
                    y: [0, "-125vh"],
                    rotate: [0, rotation],
                    opacity: [0, opacity, opacity, 0],
                },

                transition: {
                    duration,
                    delay,
                    repeat: Infinity,
                    ease: "linear",
                },
            });
        }
    )
);

// =========================================================
// BROWSER ENVIRONMENT
// =========================================================

function getParticleEnvironment() {
    if (
        typeof window === "undefined" ||
        typeof document === "undefined"
    ) {
        return {
            visible: false,
            count: 0,
        };
    }

    let count = FCOIN_PARTICLE_COUNTS.DESKTOP;

    if (typeof window.matchMedia === "function") {
        if (window.matchMedia(MOBILE_QUERY).matches) {
            count = FCOIN_PARTICLE_COUNTS.MOBILE;

        } else if (
            !window.matchMedia(DESKTOP_QUERY).matches
        ) {
            count = FCOIN_PARTICLE_COUNTS.TABLET;
        }
    } else {
        if (window.innerWidth < 640) {
            count = FCOIN_PARTICLE_COUNTS.MOBILE;

        } else if (window.innerWidth < 1024) {
            count = FCOIN_PARTICLE_COUNTS.TABLET;
        }
    }

    return {
        visible: !document.hidden,
        count,
    };
}

// =========================================================
// MEDIA QUERY LISTENER
//
// Supports modern and older browser APIs.
// =========================================================

function subscribeMediaQuery(query, listener) {
    if (!query) {
        return () => {};
    }

    if (
        typeof query.addEventListener === "function" &&
        typeof query.removeEventListener === "function"
    ) {
        query.addEventListener("change", listener);

        return () => {
            query.removeEventListener(
                "change",
                listener
            );
        };
    }

    if (
        typeof query.addListener === "function" &&
        typeof query.removeListener === "function"
    ) {
        query.addListener(listener);

        return () => {
            query.removeListener(listener);
        };
    }

    return () => {};
}

// =========================================================
// RESPONSIVE PARTICLE ENVIRONMENT HOOK
// =========================================================

function useParticleEnvironment(enabled) {
    const [environment, setEnvironment] = useState(
        getParticleEnvironment
    );

    useEffect(() => {
        if (
            !enabled ||
            typeof window === "undefined" ||
            typeof document === "undefined"
        ) {
            return undefined;
        }

        const synchronize = () => {
            const next = getParticleEnvironment();

            setEnvironment((previous) => {
                if (
                    previous.visible === next.visible &&
                    previous.count === next.count
                ) {
                    return previous;
                }

                return next;
            });
        };

        // Synchronize immediately after mounting.

        synchronize();

        // Suspend particles when the tab is hidden.

        document.addEventListener(
            "visibilitychange",
            synchronize
        );

        // Update particle density at breakpoints.

        const supportsMatchMedia =
            typeof window.matchMedia === "function";

        let unsubscribeMobile = () => {};
        let unsubscribeDesktop = () => {};

        if (supportsMatchMedia) {
            const mobileQuery =
                window.matchMedia(MOBILE_QUERY);

            const desktopQuery =
                window.matchMedia(DESKTOP_QUERY);

            unsubscribeMobile = subscribeMediaQuery(
                mobileQuery,
                synchronize
            );

            unsubscribeDesktop = subscribeMediaQuery(
                desktopQuery,
                synchronize
            );
        } else {
            window.addEventListener(
                "resize",
                synchronize,
                { passive: true }
            );
        }

        // Remove all listeners on unmount.

        return () => {
            document.removeEventListener(
                "visibilitychange",
                synchronize
            );

            unsubscribeMobile();
            unsubscribeDesktop();

            if (!supportsMatchMedia) {
                window.removeEventListener(
                    "resize",
                    synchronize
                );
            }
        };
    }, [enabled]);

    return environment;
}

// =========================================================
// SINGLE FLOATING PARTICLE
//
// Only transform and opacity are animated.
// No animated blur, shadow or layout properties.
// =========================================================

const FloatingParticle = memo(function FloatingParticle({
    particle,
}) {
    return (
        <motion.img
            src={FCoinImage}
            alt=""
            aria-hidden="true"
            draggable={false}
            decoding="async"

            initial={particle.initial}
            animate={particle.animation}
            transition={particle.transition}

            style={particle.style}

            className="
                pointer-events-none absolute
                bottom-[-72px]

                max-w-none select-none
                object-contain

                motion-reduce:hidden
            "
        />
    );
});

// =========================================================
// PARTICLE COUNT VALIDATION
// =========================================================

function getVisibleParticleCount(
    responsiveCount,
    maxParticles
) {
    const safeResponsiveCount =
        Number.isSafeInteger(responsiveCount)
            ? Math.max(
                0,
                Math.min(
                    MAX_PARTICLE_COUNT,
                    responsiveCount
                )
            )
            : 0;

    if (maxParticles === null) {
        return safeResponsiveCount;
    }

    if (!Number.isSafeInteger(maxParticles)) {
        return safeResponsiveCount;
    }

    return Math.max(
        0,
        Math.min(
            safeResponsiveCount,
            maxParticles,
            MAX_PARTICLE_COUNT
        )
    );
}

// =========================================================
// MAIN FCOIN FLOATING PARTICLES
//
// Decorative layer only.
// No API requests.
// No duplicate background.
// No user interaction.
// =========================================================

function FCoinFloatingParticles({
    enabled = true,
    maxParticles = null,
    className = "",
}) {
    const reducedMotion =
        Boolean(useReducedMotion());

    const animationsEnabled =
        enabled &&
        !reducedMotion &&
        maxParticles !== 0;

    const environment = useParticleEnvironment(
        animationsEnabled
    );

    if (
        !animationsEnabled ||
        !environment.visible
    ) {
        return null;
    }

    const visibleCount = getVisibleParticleCount(
        environment.count,
        maxParticles
    );

    if (visibleCount === 0) {
        return null;
    }

    return (
        <div
            aria-hidden="true"
            className={`
                pointer-events-none
                fixed inset-0 z-0

                overflow-hidden select-none

                motion-reduce:hidden

                ${className}
            `}
        >
            {FLOATING_PARTICLES
                .slice(0, visibleCount)
                .map((particle) => (
                    <FloatingParticle
                        key={particle.id}
                        particle={particle}
                    />
                ))}
        </div>
    );
}

export default memo(FCoinFloatingParticles);
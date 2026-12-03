// src/components/comment-section/CommentComposer.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    Lock,
    MessageCircle,
} from "lucide-react";

// =========================================================
// COMPONENTS
// =========================================================

import CommentForm from "../CommentForm";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "../home/main/homeStyles";

// =========================================================
// FSOCIETY — COMMENT COMPOSER
// =========================================================
//
// Features:
//
// - Full-width responsive composer
// - Compact authenticated form
// - Compact guest authentication panel
// - Shared Home card design
// - Login / Register navigation
// - Dark / Light mode
// - Accessibility support
// - Reduced motion support
//
// Removed:
//
// - Excessive outer margin
// - Restricted max-width
// - Large guest panel padding
// - Independent background
// - Excessive shadows
//
// =========================================================

// =========================================================
// SHARED PANEL STYLES
// =========================================================

const PANEL_CLASS = `
    relative

    w-full
    min-w-0

    overflow-hidden

    rounded-2xl
    border

    p-3.5

    sm:p-4

    ${homeStyles.surface}
`;

// =========================================================
// SHARED ICON STYLES
// =========================================================

const ICON_CLASS = `
    grid

    h-10
    w-10

    shrink-0

    place-items-center

    rounded-xl

    border
    border-indigo-400/20

    bg-indigo-500/[0.08]

    text-indigo-600

    dark:text-indigo-300
`;

// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex

    min-h-10
    min-w-0

    items-center
    justify-center

    rounded-xl

    border

    px-4
    py-2

    text-center

    text-xs
    font-bold

    transition-colors
    duration-150

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-offset-2

    dark:focus-visible:ring-offset-[#10151f]

    motion-reduce:transition-none
`;

// =========================================================
// AUTHENTICATED COMPOSER HEADER
// =========================================================

const ComposerHeader = memo(
    function ComposerHeader() {
        return (
            <header
                className={`
                    mb-3

                    flex
                    min-w-0

                    items-center
                    gap-2.5

                    border-b
                    pb-3

                    ${homeStyles.divider}
                `}
            >
                {/* ICON */}

                <div className={ICON_CLASS}>
                    <MessageCircle
                        size={19}
                        strokeWidth={1.9}
                        aria-hidden="true"
                    />
                </div>

                {/* INFORMATION */}

                <div className="min-w-0 flex-1">
                    <h3
                        className={`
                            text-sm
                            font-black

                            leading-5

                            sm:text-[15px]

                            ${homeStyles.title}
                        `}
                    >
                        Fikr qoldirish
                    </h3>

                    <p
                        className={`
                            mt-0.5

                            text-[11px]
                            font-medium

                            leading-4

                            ${homeStyles.subtitle}
                        `}
                    >
                        Tajribangizni qisqa va aniq yozing
                    </p>
                </div>
            </header>
        );
    }
);

// =========================================================
// AUTHENTICATED COMPOSER
// =========================================================

const AuthenticatedComposer = memo(
    function AuthenticatedComposer({
        onSuccess,
    }) {
        return (
            <div className={PANEL_CLASS}>
                <ComposerHeader />

                {/* EMBEDDED COMMENT FORM */}

                <CommentForm
                    onSuccess={onSuccess}

                    embedded
                />
            </div>
        );
    }
);

// =========================================================
// GUEST COMPOSER
// =========================================================
//
// Keep the original Login / Register routes.
//
// The guest panel is compact and does not
// occupy unnecessary vertical space.
//
// =========================================================

const GuestComposer = memo(
    function GuestComposer() {
        return (
            <div className={PANEL_CLASS}>
                <div
                    className="
                        flex
                        w-full
                        min-w-0
                        flex-wrap

                        items-center

                        gap-3
                    "
                >
                    {/* AUTHENTICATION INFORMATION */}

                    <div
                        className="
                            flex
                            min-w-0
                            flex-1

                            basis-[280px]

                            items-start
                            gap-3
                        "
                    >
                        {/* LOCK ICON */}

                        <div className={ICON_CLASS}>
                            <Lock
                                size={19}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </div>

                        {/* TITLE + DESCRIPTION */}

                        <div className="min-w-0 flex-1">
                            <h3
                                className={`
                                    break-words

                                    text-sm
                                    font-black

                                    leading-5

                                    sm:text-[15px]

                                    ${homeStyles.title}
                                `}
                            >
                                Fikr qoldirish uchun tizimga kiring
                            </h3>

                            <p
                                className={`
                                    mt-1

                                    max-w-xl

                                    break-words

                                    text-xs
                                    leading-5

                                    ${homeStyles.subtitle}
                                `}
                            >
                                Izoh yozish, fikr bildirish va
                                hamjamiyat bilan muloqot qilish
                                uchun akkauntingizga kiring yoki
                                ro‘yxatdan o‘ting.
                            </p>
                        </div>
                    </div>

                    {/* AUTHENTICATION ACTIONS */}

                    <div
                        className="
                            grid

                            w-full
                            min-w-0

                            grid-cols-1

                            gap-2

                            min-[380px]:grid-cols-2

                            sm:w-auto
                            sm:shrink-0
                        "
                    >
                        {/* LOGIN */}

                        <Link
                            to="/login"

                            className={`
                                ${BUTTON_CLASS}

                                border-indigo-500/30

                                bg-indigo-600
                                text-white

                                hover:bg-indigo-500

                                focus-visible:ring-indigo-500
                            `}
                        >
                            Kirish
                        </Link>

                        {/* REGISTER */}

                        <Link
                            to="/register"

                            className={`
                                ${BUTTON_CLASS}

                                border-emerald-600

                                bg-emerald-600
                                text-white

                                hover:bg-emerald-500

                                focus-visible:ring-emerald-500
                            `}
                        >
                            Ro‘yxatdan o‘tish
                        </Link>
                    </div>
                </div>
            </div>
        );
    }
);

// =========================================================
// COMMENT COMPOSER — MAIN COMPONENT
// =========================================================

function CommentComposer({
    isLoggedIn = false,

    onSuccess,
}) {
    return (
        <div
            className="
                w-full
                min-w-0
            "
        >
            {isLoggedIn ? (
                <AuthenticatedComposer
                    onSuccess={onSuccess}
                />
            ) : (
                <GuestComposer />
            )}
        </div>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(CommentComposer);
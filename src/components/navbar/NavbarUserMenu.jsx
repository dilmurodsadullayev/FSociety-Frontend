// src/components/navbar/NavbarUserMenu.jsx

import React from "react";

import { Link, NavLink } from "react-router-dom";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    Bug,
    ChevronDown,
    Coins,
    Gem,
    LogOut,
    UserCircle,
} from "lucide-react";

import NavbarFramedAvatar from "./NavbarFramedAvatar";

import { FCOIN_WALLET_PATH } from "./NavbarCoin";
import { dropdownVariants } from "./navConfig";

// =========================================================
// SHARED STYLES
// =========================================================

const MENU_ITEM_CLASS = `
    flex w-full min-w-0 items-center gap-3
    rounded-xl px-3 py-2.5

    text-[13px] font-semibold

    transition-colors duration-150

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-indigo-500

    motion-reduce:transition-none
`;

const PROFILE_ITEM_CLASS = `
    text-slate-600
    hover:bg-indigo-500/[0.08]
    hover:text-indigo-700

    dark:text-gray-400
    dark:hover:bg-indigo-500/10
    dark:hover:text-indigo-300
`;

const FRAMES_ITEM_CLASS = `
    text-slate-600
    hover:bg-violet-500/[0.08]
    hover:text-violet-700

    dark:text-gray-400
    dark:hover:bg-violet-500/10
    dark:hover:text-violet-300
`;

const PROBLEMS_ITEM_CLASS = `
    text-slate-600
    hover:bg-cyan-500/[0.07]
    hover:text-cyan-700

    dark:text-gray-400
    dark:hover:bg-cyan-400/[0.07]
    dark:hover:text-cyan-300
`;

const FCOIN_ITEM_CLASS = `
    text-slate-600
    hover:bg-amber-400/[0.10]
    hover:text-amber-800

    dark:text-gray-400
    dark:hover:bg-amber-400/[0.07]
    dark:hover:text-amber-300
`;

const FCOIN_ACTIVE_CLASS = `
    bg-amber-500/10
    text-amber-700

    dark:bg-amber-400/[0.09]
    dark:text-amber-300
`;

const LOGOUT_ITEM_CLASS = `
    text-left text-red-600

    hover:bg-red-500/[0.08]
    hover:text-red-700

    dark:text-red-400
    dark:hover:bg-red-500/[0.08]
    dark:hover:text-red-300
`;

// =========================================================
// REDUCED MOTION
// =========================================================

const reducedDropdownVariants = {
    hidden: {
        opacity: 0,
    },

    visible: {
        opacity: 1,
        transition: { duration: 0 },
    },

    exit: {
        opacity: 0,
        transition: { duration: 0 },
    },
};

// =========================================================
// NAVBAR USER MENU
// =========================================================

const NavbarUserMenu = ({
    user,
    avatarUrl,

    openUserMenu,
    setOpenUserMenu,

    setOpenNotifications,

    userMenuRef,

    handleLogout,
}) => {
    const reducedMotion = useReducedMotion();

    // =====================================================
    // USER DATA
    // =====================================================

    const username = user?.username || "user";

    const displayName = user?.first_name
        ? `${user.first_name} ${user?.last_name || ""}`.trim()
        : username;

    const profilePath =
        `/${encodeURIComponent(username)}/profile`;

    // =====================================================
    // MENU ACTIONS
    // =====================================================

    const closeMenu = () => {
        setOpenUserMenu(false);
    };

    const toggleMenu = () => {
        setOpenNotifications(false);

        setOpenUserMenu((previous) => !previous);
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            ref={userMenuRef}
            className="relative shrink-0"
        >
            {/* USER MENU TRIGGER */}

            <button
                type="button"
                onClick={toggleMenu}
                aria-label="Foydalanuvchi menyusi"
                aria-expanded={Boolean(openUserMenu)}
                aria-controls="fsociety-user-dropdown"
                className="
                    group/user relative flex
                    items-center gap-3.5

                    rounded-full border border-[#cdd7e8]
                    bg-[#f6f8ff]/90 p-1 pr-2

                    outline-none
                    transition-colors duration-150

                    hover:border-indigo-400/40
                    hover:bg-indigo-50

                    focus-visible:ring-2
                    focus-visible:ring-indigo-500

                    sm:pr-3

                    dark:border-white/[0.07]
                    dark:bg-white/[0.035]

                    dark:hover:border-indigo-400/30
                    dark:hover:bg-indigo-400/[0.055]

                    motion-reduce:transition-none
                "
            >
                {/* Equipped profile frame */}

                <NavbarFramedAvatar
                    username={user?.username}
                    avatarUrl={avatarUrl}
                    size="navbar"
                />

                {/* Responsive username */}

                <span
                    className="
                        hidden max-w-[110px] truncate

                        text-[13px] font-semibold
                        text-slate-700

                        transition-colors duration-150
                        group-hover/user:text-indigo-700

                        md:block

                        dark:text-gray-200
                        dark:group-hover/user:text-indigo-200

                        motion-reduce:transition-none
                    "
                >
                    @{username}
                </span>

                <ChevronDown
                    size={15}
                    strokeWidth={2}
                    aria-hidden="true"
                    className={`
                        hidden shrink-0
                        text-slate-500
                        transition-transform duration-150

                        sm:block dark:text-gray-600

                        ${openUserMenu ? "rotate-180" : ""}

                        motion-reduce:transition-none
                    `}
                />
            </button>

            {/* USER DROPDOWN */}

            <AnimatePresence>
                {openUserMenu && (
                    <motion.div
                        id="fsociety-user-dropdown"

                        variants={
                            reducedMotion
                                ? reducedDropdownVariants
                                : dropdownVariants
                        }

                        initial="hidden"
                        animate="visible"
                        exit="exit"

                        aria-label="Foydalanuvchi menyusi"

                        className="
                            absolute right-0 top-full
                            z-[60] mt-3

                            w-[260px]
                            max-w-[calc(100vw-2rem)]

                            overflow-hidden rounded-2xl
                            border border-[#d8e1ee]
                            bg-[#f9fbff]/[0.98]

                            shadow-[0_20px_50px_rgba(30,41,59,0.14)]

                            dark:border-white/[0.07]
                            dark:bg-[#11161e]/[0.98]

                            dark:shadow-[0_25px_70px_rgba(0,0,0,0.55)]
                        "
                    >
                        {/* USER INFORMATION */}

                        <div
                            className="
                                flex items-center gap-3

                                border-b border-[#e2e8f2]
                                bg-[#eef3fb]/70 p-3.5

                                dark:border-white/[0.06]
                                dark:bg-white/[0.02]
                            "
                        >
                            <NavbarFramedAvatar
                                username={user?.username}
                                avatarUrl={avatarUrl}
                                size="menu"
                            />

                            <div className="min-w-0 flex-1">
                                <p
                                    className="
                                        truncate
                                        text-[14px] font-bold
                                        text-slate-900
                                        dark:text-white
                                    "
                                >
                                    {displayName}
                                </p>

                                <p
                                    className="
                                        mt-0.5 truncate

                                        font-mono text-[10px]

                                        text-indigo-600
                                        dark:text-indigo-400
                                    "
                                >
                                    @{username}
                                </p>
                            </div>
                        </div>

                        {/* ACCOUNT NAVIGATION */}

                        <div className="space-y-0.5 p-2">
                            {/* PROFILE */}

                            <Link
                                to={profilePath}
                                onClick={closeMenu}
                                className={`
                                    ${MENU_ITEM_CLASS}
                                    ${PROFILE_ITEM_CLASS}
                                `}
                            >
                                <UserCircle
                                    size={18}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                    className="shrink-0"
                                />

                                <span>Profilim</span>
                            </Link>

                            {/* PROFILE FRAMES */}

                            <Link
                                to="/frames/my"
                                onClick={closeMenu}
                                className={`
                                    ${MENU_ITEM_CLASS}
                                    ${FRAMES_ITEM_CLASS}
                                `}
                            >
                                <Gem
                                    size={18}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                    className="shrink-0"
                                />

                                <span>Ramkalarim</span>
                            </Link>

                            {/* MY PROBLEMS */}

                            <Link
                                to="/my-problems"
                                onClick={closeMenu}
                                className={`
                                    ${MENU_ITEM_CLASS}
                                    ${PROBLEMS_ITEM_CLASS}
                                `}
                            >
                                <Bug
                                    size={18}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                    className="shrink-0"
                                />

                                <span>Muammolarim</span>
                            </Link>

                            {/* UNIFIED FCOIN WALLET */}

                            <NavLink
                                to={FCOIN_WALLET_PATH}
                                end
                                onClick={closeMenu}
                                className={({ isActive }) => `
                                    ${MENU_ITEM_CLASS}

                                    ${isActive
                                        ? FCOIN_ACTIVE_CLASS
                                        : FCOIN_ITEM_CLASS}
                                `}
                            >
                                {({ isActive }) => (
                                    <>
                                        <Coins
                                            size={18}
                                            strokeWidth={2}
                                            aria-hidden="true"
                                            className="
                                                shrink-0
                                                text-amber-600
                                                dark:text-amber-400
                                            "
                                        />

                                        <span className="min-w-0 flex-1">
                                            FCoin hamyoni
                                        </span>

                                        {isActive && (
                                            <span
                                                aria-hidden="true"
                                                className="
                                                    h-1.5 w-1.5
                                                    shrink-0 rounded-full

                                                    bg-amber-500
                                                    dark:bg-amber-400
                                                "
                                            />
                                        )}
                                    </>
                                )}
                            </NavLink>

                            {/* DIVIDER */}

                            <div
                                aria-hidden="true"
                                className="
                                    my-2 h-px
                                    bg-[#e2e8f2]
                                    dark:bg-white/[0.05]
                                "
                            />

                            {/* LOGOUT */}

                            <button
                                type="button"
                                onClick={handleLogout}
                                className={`
                                    ${MENU_ITEM_CLASS}
                                    ${LOGOUT_ITEM_CLASS}
                                `}
                            >
                                <LogOut
                                    size={18}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                    className="shrink-0"
                                />

                                <span>Chiqish</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NavbarUserMenu;
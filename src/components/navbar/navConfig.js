// src/components/navbar/navConfig.js

import {
    ClipboardList,
    FolderKanban,
    MessageSquareText,
    Puzzle,
    Users,
} from "lucide-react";

// =========================================================
// FSOCIETY — NAVIGATION CONFIGURATION
//
// Desktop:
// - Projects
// - Assignments
// - Problems
// - Users
// - Feedback
//
// FCoin is accessed through the wallet balance button.
//
// Mobile:
// NAV_LINKS contains all navigation items.
//
// Community Tree and Events remain managed by Navbar.
//
// More dropdown remains available for future expansion.
// =========================================================


// =========================================================
// PRIMARY NAVIGATION
// =========================================================

export const MAIN_NAV_LINKS = [
    {
        path: "/projects",
        text: "Projects",
        Icon: FolderKanban,
        description: "Jamoaviy loyihalar",
    },
    {
        path: "/assignments",
        text: "Assignments",
        Icon: ClipboardList,
        description: "Amaliy dasturlash topshiriqlari",
    },
    {
        path: "/problems",
        text: "Problems",
        Icon: Puzzle,
        description: "Muammolar va ularning yechimlari",
    },
    {
        path: "/users",
        text: "Users",
        Icon: Users,
        description: "Dasturchilar hamjamiyati",
        iconClassName: `
            border-indigo-200
            bg-indigo-50
            text-indigo-600

            dark:border-indigo-500/20
            dark:bg-indigo-500/10
            dark:text-indigo-400
        `,
    },
    {
        path: "/feedback",
        text: "Feedback",
        Icon: MessageSquareText,
        description: "Takliflar va fikr-mulohazalar",
        iconClassName: `
            border-cyan-200
            bg-cyan-50
            text-cyan-600

            dark:border-cyan-500/20
            dark:bg-cyan-500/10
            dark:text-cyan-400
        `,
    },
];


// =========================================================
// SECONDARY NAVIGATION
//
// Reserved for future navigation items.
//
// More dropdown is automatically hidden when empty.
//
// New items will appear in:
// - Desktop More dropdown
// - Mobile navigation sidebar
// =========================================================

export const MORE_NAV_LINKS = [];


// =========================================================
// COMPLETE NAVIGATION
//
// Preserve compatibility with Navbar.jsx and
// MobileNavbarSidebar.jsx.
//
// Do not replace NAV_LINKS with MAIN_NAV_LINKS
// inside the mobile sidebar.
// =========================================================

export const NAV_LINKS = [
    ...MAIN_NAV_LINKS,
    ...MORE_NAV_LINKS,
];


// =========================================================
// EXISTING DROPDOWN ANIMATIONS
// =========================================================

export const dropdownVariants = {
    hidden: {
        opacity: 0,
        y: -8,
        scale: 0.96,
    },

    visible: {
        opacity: 1,
        y: 0,
        scale: 1,

        transition: {
            duration: 0.18,
            ease: "easeOut",
        },
    },

    exit: {
        opacity: 0,
        y: -8,
        scale: 0.96,

        transition: {
            duration: 0.14,
            ease: "easeIn",
        },
    },
};
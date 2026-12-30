// src/components/profile/ProfileSidebar.jsx

import React, { memo } from "react";


// =========================================================
// PROFILE SIDEBAR COMPONENTS
// =========================================================

import ProfileSidebarDetails
    from "./sidebar/ProfileSidebarDetails";

import ProfileSidebarAbout
    from "./sidebar/ProfileSidebarAbout";

import ProfileSidebarSkills
    from "./sidebar/ProfileSidebarSkills";

import ProfileRecentAchievements
    from "./sidebar/ProfileRecentAchievements";


// =========================================================
// FSOCIETY — PROFILE SIDEBAR
// =========================================================
//
// Responsibilities:
//
// - Personal information
// - Birthday information
// - Contact information
// - About me
// - Developer skills
// - Recent achievements
//
// Assignment statistics are now displayed
// in the dedicated Statistics tab.
//
// Features:
//
// - Dark and light modes
// - Responsive layout
// - Independent reusable components
// - Safe profile data handling
// - Existing profile integrations preserved
//
// No additional API requests are performed here.
//
// =========================================================


// =========================================================
// SAFE PROFILE DATA
// =========================================================

const EMPTY_USER = Object.freeze({});


// =========================================================
// PROFILE SIDEBAR
// =========================================================

function ProfileSidebar({

    currentUser,

    birthdayStatus,

    achievements,

    isOwner,

    onViewAchievements,

}) {


    // =====================================================
    // SAFE USER DATA
    // =====================================================

    const user =

        currentUser

        ||

        EMPTY_USER;


    // =====================================================
    // RENDER PROFILE SIDEBAR
    // =====================================================

    return (

        <aside

            aria-label="Profil qo‘shimcha ma’lumotlari"

            className="
                w-full
                min-w-0

                space-y-4
                sm:space-y-5
                lg:space-y-6
            "
        >

            {/* =============================================
                01. PERSONAL DETAILS + ABOUT ME

                Both components remain inside
                one shared card.
            ============================================== */}

            <section

                className="
                    relative

                    w-full
                    min-w-0

                    rounded-3xl
                    border

                    border-slate-200
                    bg-white/95

                    p-4
                    sm:p-5

                    shadow-[0_12px_35px_rgba(15,23,42,0.055)]

                    dark:border-white/[0.08]
                    dark:bg-[#0d1117]

                    dark:shadow-[0_15px_35px_rgba(0,0,0,0.2)]
                "
            >

                {/* =========================================
                    PERSONAL DETAILS

                    - Full name
                    - Birthday
                    - Location
                    - Email
                    - Website
                    - GitHub
                    - Telegram Bot
                ========================================== */}

                <ProfileSidebarDetails

                    currentUser={
                        user
                    }

                    birthdayStatus={
                        birthdayStatus
                    }

                />


                {/* =========================================
                    ABOUT ME

                    - Developer biography
                    - Multiline text
                    - Empty state
                ========================================== */}

                <ProfileSidebarAbout

                    about={
                        user.aboutMe
                    }

                />

            </section>


            {/* =============================================
                02. DEVELOPER SKILLS

                - Technology colors
                - Skills count
                - Responsive skill chips
                - Empty state

                Independent component:

                sidebar/ProfileSidebarSkills.jsx
            ============================================== */}

            <ProfileSidebarSkills

                skills={
                    user.skills
                }

            />


            {/* =============================================
                03. RECENT ACHIEVEMENTS

                - Latest owned achievements
                - Achievement preview
                - Owner-aware information
                - View all achievements

                Existing achievement integrations
                are preserved.
            ============================================== */}

            <ProfileRecentAchievements

                achievements={
                    achievements
                }

                isOwner={
                    isOwner
                }

                onViewAll={
                    onViewAchievements
                }

            />

        </aside>

    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(
    ProfileSidebar
);
// src/components/profile/ProfileContent.jsx

import React, {
    memo,
    useId,
} from "react";


// =========================================================
// PROFILE CONTENT COMPONENTS
// =========================================================

import ProfilePosts
    from "./ProfilePosts";

import ProfileProjects
    from "./ProfileProjects";

import ProfileRoadmap
    from "./ProfileRoadmap";

import ProfileAchievements
    from "./achievements/ProfileAchievements";

import ProfileStatistics
    from "./statistics/ProfileStatistics";


// =========================================================
// PROFILE NAVIGATION
// =========================================================

import ProfileContentTabs
    from "./content/ProfileContentTabs";


// =========================================================
// FSOCIETY — PROFILE CONTENT
// =========================================================
//
// Supported tabs:
//
// - projects
// - posts
// - roadmap
// - achievements
// - statistics
//
// Parent contract:
//
// - username
// - activeTab
// - onTabChange
// - achievements
// - isOwner
// - assignmentStatistics
//
// Existing child components retain ownership of:
//
// - API requests
// - Pagination
// - Redux state
// - Loading states
// - Error states
// - Modals
//
// Only the selected child component is mounted.
//
// Tab persistence is controlled by useProfilePage.
//
// Tab appearance is controlled by ProfileContentTabs.
//
// Assignment statistics are provided by the existing
// profile API response.
//
// =========================================================


// =========================================================
// PROFILE CONTENT
// =========================================================

function ProfileContent({

    username,

    activeTab = "projects",

    onTabChange,

    achievements,

    isOwner,

    assignmentStatistics = null,

}) {


    // =====================================================
    // UNIQUE ACCESSIBILITY ID
    // =====================================================

    const generatedId = useId();

    const idPrefix =

        `profile-content-${generatedId}`;


    // =====================================================
    // RENDER PROFILE CONTENT
    // =====================================================

    return (

        <section

            aria-label="Profil kontenti"

            className="
                relative

                min-w-0
                w-full
            "

            data-active-tab={
                activeTab
            }
        >

            {/* =============================================
                PROFILE TAB NAVIGATION

                - Projects
                - Posts / Answers
                - Roadmap
                - Achievements
                - Statistics

                Selected tab is persisted separately
                for every profile username.
            ============================================== */}

            <ProfileContentTabs

                activeTab={
                    activeTab
                }

                onTabChange={
                    onTabChange
                }

                idPrefix={
                    idPrefix
                }

            />


            {/* =============================================
                CONTENT PANELS

                Every tab panel exists in the DOM
                to preserve valid aria references.

                Child components are mounted only
                when their corresponding tab is active.
            ============================================== */}


            {/* =============================================
                01. PROJECTS
            ============================================== */}

            <div

                id={
                    `${idPrefix}-panel-projects`
                }

                role="tabpanel"

                aria-labelledby={
                    `${idPrefix}-tab-projects`
                }

                tabIndex={0}

                hidden={
                    activeTab !== "projects"
                }

                className="
                    min-w-0
                    w-full

                    space-y-4

                    focus-visible:outline-none
                "
            >

                {activeTab === "projects" && (

                    <ProfileProjects

                        username={
                            username
                        }

                    />

                )}

            </div>


            {/* =============================================
                02. POSTS / ANSWERS
            ============================================== */}

            <div

                id={
                    `${idPrefix}-panel-posts`
                }

                role="tabpanel"

                aria-labelledby={
                    `${idPrefix}-tab-posts`
                }

                tabIndex={0}

                hidden={
                    activeTab !== "posts"
                }

                className="
                    min-w-0
                    w-full

                    space-y-4

                    focus-visible:outline-none
                "
            >

                {activeTab === "posts" && (

                    <ProfilePosts

                        username={
                            username
                        }

                    />

                )}

            </div>


            {/* =============================================
                03. ROADMAP
            ============================================== */}

            <div

                id={
                    `${idPrefix}-panel-roadmap`
                }

                role="tabpanel"

                aria-labelledby={
                    `${idPrefix}-tab-roadmap`
                }

                tabIndex={0}

                hidden={
                    activeTab !== "roadmap"
                }

                className="
                    min-w-0
                    w-full

                    space-y-4

                    focus-visible:outline-none
                "
            >

                {activeTab === "roadmap" && (

                    <ProfileRoadmap

                        username={
                            username
                        }

                    />

                )}

            </div>


            {/* =============================================
                04. ACHIEVEMENTS

                Existing achievement state and profile
                ownership information are preserved.
            ============================================== */}

            <div

                id={
                    `${idPrefix}-panel-achievements`
                }

                role="tabpanel"

                aria-labelledby={
                    `${idPrefix}-tab-achievements`
                }

                tabIndex={0}

                hidden={
                    activeTab !== "achievements"
                }

                className="
                    min-w-0
                    w-full

                    focus-visible:outline-none
                "
            >

                {activeTab === "achievements" && (

                    <ProfileAchievements

                        achievements={
                            achievements
                        }

                        isOwner={
                            isOwner
                        }

                    />

                )}

            </div>


            {/* =============================================
                05. STATISTICS

                Public assignment statistics:

                - Total accepted assignments
                - Easy assignments
                - Medium assignments
                - Hard assignments

                No additional requests are performed.

                Statistics belong to the displayed
                profile, not the authenticated user.
            ============================================== */}

            <div

                id={
                    `${idPrefix}-panel-statistics`
                }

                role="tabpanel"

                aria-labelledby={
                    `${idPrefix}-tab-statistics`
                }

                tabIndex={0}

                hidden={
                    activeTab !== "statistics"
                }

                className="
                    min-w-0
                    w-full

                    focus-visible:outline-none
                "
            >

                {activeTab === "statistics" && (

                    <ProfileStatistics

                        statistics={
                            assignmentStatistics
                        }

                    />

                )}

            </div>

        </section>

    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(
    ProfileContent
);
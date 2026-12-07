import React, {
    memo,
    useId,
    useRef,
    useState,
} from "react";

import {
    BookOpen,
    Code2,
    FileCode2,
    History,
    Layers3,
} from "lucide-react";

import {
    formatAssignmentMissionId,
    getAssignmentCatalogName,
} from "../../../utils/assignments/assignmentFormatters";

import AssignmentDescription
    from "./AssignmentDescription";

import AssignmentStarterCode
    from "./AssignmentStarterCode";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT CONTENT TABS
// =========================================================
//
// Left workspace panel.
//
// Tabs:
//
// 1. Assignment description
// 2. Starter code
// 3. Submission results
//
// Features:
//
// - Professional IDE-style navigation
// - Controlled and uncontrolled tab states
// - Active tab indicator
// - Submission attempt counter
// - Independent content scrolling
// - Keyboard navigation
// - Accessible tab panels
// - Responsive layout
// - Dark and light mode
//
// No API requests.
// No Redux mutations.
//
// =========================================================


// =========================================================
// TAB IDENTIFIERS
// =========================================================

export const ASSIGNMENT_CONTENT_TAB = Object.freeze({
    DESCRIPTION: "description",

    STARTER: "starter",

    RESULTS: "results",
});


// =========================================================
// TAB CONFIGURATION
// =========================================================

const {
    DESCRIPTION,
    STARTER,
    RESULTS,
} = ASSIGNMENT_CONTENT_TAB;

const CONTENT_TABS = Object.freeze([
    {
        id: DESCRIPTION,

        label: "Topshiriq sharti",

        Icon: BookOpen,

        footerLabel: "MISSION BRIEFING",
    },

    {
        id: STARTER,

        label: "Starter Code",

        Icon: FileCode2,

        footerLabel: "SOURCE PREVIEW",
    },

    {
        id: RESULTS,

        label: "Natijalar",

        Icon: History,

        footerLabel: "SUBMISSION HISTORY",
    },
]);


// =========================================================
// VALIDATE TAB
// =========================================================

export const isValidAssignmentContentTab = (value) =>
    CONTENT_TABS.some(
        (tab) => tab.id === value
    );


// =========================================================
// VALIDATE ATTEMPT COUNT
// =========================================================

const normalizeAttemptCount = (count) => {
    if (
        !Number.isSafeInteger(count) ||
        count < 0
    ) {
        return null;
    }

    return count;
};


// =========================================================
// SHARED PANEL STYLES
// =========================================================

const PANEL_CLASS = `
    flex min-w-0 min-h-[420px]

    flex-col overflow-hidden

    rounded-xl border

    border-slate-200

    bg-white

    shadow-sm

    dark:border-[#263244]

    dark:bg-[#111925]

    lg:h-full lg:min-h-0
`;

const TAB_BUTTON_CLASS = `
    group relative inline-flex

    min-h-[46px]

    shrink-0 items-center gap-1.5

    whitespace-nowrap

    px-2.5

    text-xs font-medium

    transition-colors duration-150

    focus-visible:outline-none

    focus-visible:ring-2

    focus-visible:ring-inset

    focus-visible:ring-cyan-500

    motion-reduce:transition-none

    sm:px-3
`;


// =========================================================
// SUBMISSION ATTEMPT COUNTER
// =========================================================

const AttemptCounter = memo(
    function AttemptCounter({
        count,
        active,
    }) {
        const normalized =
            normalizeAttemptCount(count);

        if (
            normalized === null ||
            normalized === 0
        ) {
            return null;
        }

        const displayCount =
            normalized > 99
                ? "99+"
                : normalized;

        return (
            <span
                aria-label={
                    `${normalized} ta yuborilgan urinish`
                }
                title={
                    `${normalized} ta yuborilgan urinish`
                }
                className={`
                    inline-flex h-[18px]

                    min-w-[18px]

                    shrink-0 items-center

                    justify-center

                    rounded-md

                    px-1

                    font-mono text-[9px]

                    font-semibold tabular-nums

                    ${
                        active
                            ? `
                                bg-cyan-100

                                text-cyan-700

                                dark:bg-cyan-500/15

                                dark:text-cyan-300
                            `
                            : `
                                bg-slate-200/80

                                text-slate-600

                                dark:bg-[#263244]

                                dark:text-slate-400
                            `
                    }
                `}
            >
                {displayCount}
            </span>
        );
    }
);


// =========================================================
// CONTENT TAB BUTTON
// =========================================================

function ContentTabButton({
    tab,

    active,

    tabId,
    panelId,

    attemptCount,

    registerRef,

    onSelect,
    onKeyDown,
}) {
    const Icon = tab.Icon;

    return (
        <button
            ref={registerRef}

            id={tabId}

            type="button"

            role="tab"

            aria-selected={active}

            aria-controls={panelId}

            tabIndex={active ? 0 : -1}

            onClick={() => onSelect(tab.id)}

            onKeyDown={onKeyDown}

            className={`
                ${TAB_BUTTON_CLASS}

                ${
                    active
                        ? `
                            bg-cyan-50/80

                            text-cyan-700

                            dark:bg-cyan-500/[0.055]

                            dark:text-cyan-400
                        `
                        : `
                            text-slate-500

                            hover:bg-slate-200/40

                            hover:text-slate-900

                            dark:text-slate-400

                            dark:hover:bg-white/[0.035]

                            dark:hover:text-slate-100
                        `
                }
            `}
        >

            {/* =========================================
                TAB ICON
            ========================================= */}

            <Icon
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
                className="shrink-0"
            />


            {/* =========================================
                TAB LABEL
            ========================================= */}

            <span>
                {tab.label}
            </span>


            {/* =========================================
                RESULTS COUNTER
            ========================================= */}

            {tab.id === RESULTS && (
                <AttemptCounter
                    count={attemptCount}

                    active={active}
                />
            )}


            {/* =========================================
                ACTIVE TAB UNDERLINE
            ========================================= */}

            <span
                aria-hidden="true"
                className={`
                    pointer-events-none absolute

                    inset-x-0 bottom-0

                    h-[2px]

                    transition-colors duration-150

                    motion-reduce:transition-none

                    ${
                        active
                            ? `
                                bg-cyan-500

                                dark:bg-cyan-400

                                dark:shadow-[0_-1px_8px_rgba(34,211,238,0.25)]
                            `
                            : `
                                bg-transparent

                                group-hover:bg-slate-300

                                dark:group-hover:bg-white/10
                            `
                    }
                `}
            />

        </button>
    );
}


// =========================================================
// CONTENT TAB NAVIGATION
// =========================================================
//
// Keyboard navigation:
//
// Left arrow:
//     Previous tab.
//
// Right arrow:
//     Next tab.
//
// Home:
//     First tab.
//
// End:
//     Last tab.
//
// Tabs are automatically activated when navigated
// using the keyboard.
//
// =========================================================

function ContentTabNavigation({
    activeTab,

    attemptCount,

    instanceId,

    onTabChange,
}) {
    const tabRefs = useRef({});


    // =====================================================
    // TAB SELECTION
    // =====================================================

    const selectTab = (tabId) => {
        if (
            !isValidAssignmentContentTab(tabId)
        ) {
            return;
        }

        onTabChange(tabId);
    };


    // =====================================================
    // KEYBOARD NAVIGATION
    // =====================================================

    const handleKeyDown = (
        event,
        currentTab
    ) => {
        const currentIndex =
            CONTENT_TABS.findIndex(
                (tab) => tab.id === currentTab
            );

        if (currentIndex === -1) {
            return;
        }

        let nextIndex;

        switch (event.key) {

            case "ArrowLeft":
                nextIndex =
                    (
                        currentIndex -
                        1 +
                        CONTENT_TABS.length
                    ) %
                    CONTENT_TABS.length;

                break;


            case "ArrowRight":
                nextIndex =
                    (
                        currentIndex + 1
                    ) %
                    CONTENT_TABS.length;

                break;


            case "Home":
                nextIndex = 0;

                break;


            case "End":
                nextIndex =
                    CONTENT_TABS.length - 1;

                break;


            default:
                return;
        }

        event.preventDefault();

        const nextTab =
            CONTENT_TABS[nextIndex].id;

        selectTab(nextTab);

        tabRefs.current[nextTab]?.focus();
    };


    // =====================================================
    // TAB NAVIGATION RENDER
    // =====================================================

    return (
        <div
            className="
                flex min-w-0 shrink-0

                items-center

                border-b border-slate-200

                bg-slate-50

                dark:border-[#263244]

                dark:bg-[#151e2c]
            "
        >

            {/* =========================================
                TAB LIST
            ========================================= */}

            <div
                role="tablist"

                aria-label="Topshiriq bo‘limlari"

                aria-orientation="horizontal"

                className="
                    flex min-w-0 flex-1

                    items-center

                    overflow-x-auto

                    overscroll-x-contain

                    px-1.5
                "
            >

                {CONTENT_TABS.map((tab) => (
                    <ContentTabButton
                        key={tab.id}

                        tab={tab}

                        active={
                            activeTab === tab.id
                        }

                        tabId={
                            `${instanceId}-tab-${tab.id}`
                        }

                        panelId={
                            `${instanceId}-panel-${tab.id}`
                        }

                        attemptCount={
                            attemptCount
                        }

                        registerRef={(element) => {
                            tabRefs.current[tab.id] =
                                element;
                        }}

                        onSelect={selectTab}

                        onKeyDown={(event) =>
                            handleKeyDown(
                                event,
                                tab.id
                            )
                        }
                    />
                ))}

            </div>


            {/* =========================================
                PANEL IDENTIFIER
            ========================================= */}

            <div
                aria-hidden="true"
                className="
                    hidden shrink-0

                    items-center justify-center

                    border-l border-slate-200

                    px-3

                    text-slate-400

                    dark:border-[#263244]

                    dark:text-slate-500

                    2xl:flex
                "
                title="Assignment content"
            >
                <Layers3
                    size={16}
                    strokeWidth={1.7}
                />
            </div>

        </div>
    );
}


// =========================================================
// CONTENT TAB PANEL
// =========================================================
//
// All tab panel IDs remain available.
//
// Only the active panel's content is mounted.
//
// This avoids unnecessary submission history
// requests before the Results tab is opened.
//
// =========================================================

function ContentTabPanel({
    id,

    labelledBy,

    active,

    children,
}) {
    return (
        <div
            id={id}

            role="tabpanel"

            aria-labelledby={labelledBy}

            hidden={!active}

            tabIndex={active ? 0 : -1}

            className="
                min-w-0

                p-3.5 sm:p-4

                focus-visible:outline-none

                focus-visible:ring-2

                focus-visible:ring-inset

                focus-visible:ring-cyan-500/30
            "
        >
            {active ? children : null}
        </div>
    );
}


// =========================================================
// TEMPORARY RESULTS PLACEHOLDER
// =========================================================
//
// AssignmentResultsPanel will be connected later.
//
// This placeholder must not imply that the student
// has no submissions.
//
// =========================================================

const ResultsPlaceholder = memo(
    function ResultsPlaceholder() {
        return (
            <div
                className="
                    flex min-h-[250px]

                    flex-col items-center

                    justify-center

                    rounded-xl border border-dashed

                    border-slate-200

                    bg-slate-50/70

                    p-5 text-center

                    dark:border-[#263244]

                    dark:bg-white/[0.015]
                "
            >

                <div
                    className="
                        mb-3 flex h-14 w-14

                        items-center justify-center

                        rounded-xl border

                        border-slate-200

                        bg-white

                        text-slate-500

                        dark:border-[#263244]

                        dark:bg-white/[0.04]

                        dark:text-slate-400
                    "
                >
                    <History
                        size={27}

                        strokeWidth={1.6}

                        aria-hidden="true"
                    />
                </div>

                <h2
                    className="
                        text-sm font-bold

                        text-slate-900

                        dark:text-slate-100
                    "
                >
                    Natijalar bo‘limi
                </h2>

                <p
                    className="
                        mt-2 max-w-xs

                        text-xs leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    Yuborilgan yechimlar tarixi
                    va mentor baholari tizimi
                    hali ushbu panelga ulanmagan.
                </p>

            </div>
        );
    }
);


// =========================================================
// CONTENT PANEL FOOTER
// =========================================================

const ContentPanelFooter = memo(
    function ContentPanelFooter({
        assignment,

        activeTab,
    }) {
        const activeConfig =
            CONTENT_TABS.find(
                (tab) => tab.id === activeTab
            ) ||
            CONTENT_TABS[0];

        const missionId =
            formatAssignmentMissionId(
                assignment?.id
            );

        const language =
            getAssignmentCatalogName(
                assignment?.language
            );

        const Icon =
            activeConfig.Icon;

        const metadata = [
            missionId,

            language,
        ]
            .filter(Boolean)
            .join(" / ");


        return (
            <div
                className="
                    flex min-w-0 shrink-0

                    flex-wrap items-center

                    justify-between gap-2

                    border-t border-slate-200

                    bg-slate-50/50

                    px-3 py-2

                    font-mono text-[9px]

                    text-slate-500

                    dark:border-[#263244]

                    dark:bg-[#101925]

                    dark:text-slate-400
                "
            >

                {/* =====================================
                    ACTIVE CONTENT IDENTIFIER
                ===================================== */}

                <span
                    className="
                        inline-flex min-w-0

                        items-center gap-1.5
                    "
                >
                    <Icon
                        size={12}
                        aria-hidden="true"
                        className="
                            shrink-0

                            text-cyan-600

                            dark:text-cyan-400
                        "
                    />

                    {activeConfig.footerLabel}

                </span>


                {/* =====================================
                    MISSION METADATA
                ===================================== */}

                {metadata && (
                    <span
                        title={metadata}
                        className="
                            inline-flex min-w-0

                            items-center gap-1

                            uppercase
                        "
                    >
                        <Code2
                            size={11}
                            aria-hidden="true"
                            className="shrink-0"
                        />

                        <span className="truncate">
                            {metadata}
                        </span>

                    </span>
                )}

            </div>
        );
    }
);


// =========================================================
// MAIN ASSIGNMENT CONTENT TABS
// =========================================================
//
// Props:
//
// assignment:
//     Assignment API response.
//
// activeTab:
//     Optional externally controlled active tab.
//
// defaultActiveTab:
//     Initial tab for uncontrolled mode.
//
// onTabChange:
//     Optional tab change callback.
//
// attemptCount:
//     Number of submitted solution attempts.
//
// resultsPanel:
//     React element for submission results.
//
// className:
//     Additional panel styles.
//
// =========================================================

function AssignmentContentTabs({
    assignment,

    activeTab,

    defaultActiveTab = DESCRIPTION,

    onTabChange,

    attemptCount = null,

    resultsPanel,

    className = "",
}) {

    // =====================================================
    // ACCESSIBLE COMPONENT IDENTIFIER
    // =====================================================

    const instanceId = useId();

    const scrollRef = useRef(null);


    // =====================================================
    // LOCAL TAB STATE
    // =====================================================

    const [localTab, setLocalTab] =
        useState(() =>
            isValidAssignmentContentTab(
                defaultActiveTab
            )
                ? defaultActiveTab
                : DESCRIPTION
        );


    // =====================================================
    // CONTROLLED / UNCONTROLLED MODE
    // =====================================================
    //
    // When activeTab is supplied, the parent page
    // controls the current tab.
    //
    // Otherwise, this component manages its own state.
    //
    // =====================================================

    const isControlled =
        activeTab !== undefined;

    const selectedTab =
        isControlled
            ? (
                isValidAssignmentContentTab(
                    activeTab
                )
                    ? activeTab
                    : DESCRIPTION
            )
            : localTab;


    // =====================================================
    // TAB CHANGE
    // =====================================================

    const handleTabChange = (nextTab) => {
        if (
            !isValidAssignmentContentTab(nextTab) ||

            selectedTab === nextTab
        ) {
            return;
        }

        if (!isControlled) {
            setLocalTab(nextTab);
        }

        if (
            typeof onTabChange === "function"
        ) {
            onTabChange(nextTab);
        }

        // Open the next tab from its top position.

        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
        }
    };


    // =====================================================
    // ASSIGNMENT VALIDATION
    // =====================================================

    if (
        !assignment ||
        typeof assignment !== "object" ||
        Array.isArray(assignment)
    ) {
        return null;
    }


    // =====================================================
    // MAIN CONTENT PANEL
    // =====================================================

    return (
        <section
            aria-label="Topshiriq mazmuni"

            className={`
                ${PANEL_CLASS}

                ${className}
            `}
        >

            {/* =========================================
                CONTENT TAB NAVIGATION
            ========================================= */}

            <ContentTabNavigation
                activeTab={selectedTab}

                attemptCount={attemptCount}

                instanceId={instanceId}

                onTabChange={handleTabChange}
            />


            {/* =========================================
                INDEPENDENT SCROLL AREA
            ========================================= */}
            {/*
                Desktop:
                    Scroll content independently.

                Mobile:
                    Allow natural page scrolling.

                The editor is not part of this
                component and remains mounted.
            */}

            <div
                ref={scrollRef}

                className="
                    min-h-0 min-w-0 flex-1

                    lg:overflow-y-auto

                    lg:overscroll-contain
                "
            >

                {/* =====================================
                    ASSIGNMENT DESCRIPTION
                ===================================== */}

                <ContentTabPanel
                    key={DESCRIPTION}

                    id={
                        `${instanceId}-panel-${DESCRIPTION}`
                    }

                    labelledBy={
                        `${instanceId}-tab-${DESCRIPTION}`
                    }

                    active={
                        selectedTab === DESCRIPTION
                    }
                >

                    <AssignmentDescription
                        description={
                            assignment.description
                        }

                        assignmentTitle={
                            assignment.title
                        }

                        language={
                            assignment.language
                        }
                    />

                </ContentTabPanel>


                {/* =====================================
                    STARTER CODE
                ===================================== */}

                <ContentTabPanel
                    key={STARTER}

                    id={
                        `${instanceId}-panel-${STARTER}`
                    }

                    labelledBy={
                        `${instanceId}-tab-${STARTER}`
                    }

                    active={
                        selectedTab === STARTER
                    }
                >

                    <AssignmentStarterCode
                        assignment={assignment}
                    />

                </ContentTabPanel>


                {/* =====================================
                    SUBMISSION RESULTS
                ===================================== */}

                <ContentTabPanel
                    key={RESULTS}

                    id={
                        `${instanceId}-panel-${RESULTS}`
                    }

                    labelledBy={
                        `${instanceId}-tab-${RESULTS}`
                    }

                    active={
                        selectedTab === RESULTS
                    }
                >

                    {resultsPanel ?? (
                        <ResultsPlaceholder />
                    )}

                </ContentTabPanel>

            </div>


            {/* =========================================
                CONTENT PANEL FOOTER
            ========================================= */}

            <ContentPanelFooter
                assignment={assignment}

                activeTab={selectedTab}
            />

        </section>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentContentTabs);
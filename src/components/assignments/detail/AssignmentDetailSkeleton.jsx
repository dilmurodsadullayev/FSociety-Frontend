import React, {
    memo,
} from "react";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT DETAIL SKELETON
// =========================================================
//
// Features:
//
// - Assignment header skeleton
// - Content tabs skeleton
// - Assignment description skeleton
// - Monaco editor skeleton
// - Editor toolbar skeleton
// - Editor status bar skeleton
// - Editor actions skeleton
// - Responsive layout
// - Dark and light mode
// - Reduced motion support
//
// No API requests.
// No Redux mutations.
// No interactive placeholder controls.
// No Monaco initialization.
//
// =========================================================


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0 overflow-hidden

    rounded-xl border

    border-slate-200

    bg-white

    shadow-sm

    dark:border-[#263244]
    dark:bg-[#111925]
`;

const TOOLBAR_CLASS = `
    flex min-w-0 shrink-0

    items-center gap-2

    border-b border-slate-200

    bg-slate-50

    px-3 py-2.5

    dark:border-[#263244]
    dark:bg-[#151e2c]
`;

const FOOTER_CLASS = `
    flex min-w-0 shrink-0

    flex-wrap items-center

    justify-between gap-2

    border-t border-slate-200

    bg-slate-50

    px-3 py-2.5

    dark:border-[#263244]
    dark:bg-[#101925]
`;


// =========================================================
// SKELETON BLOCK
// =========================================================

const SkeletonBlock = memo(function SkeletonBlock({
    width,
    height,
    variant = "default",
    className = "",
}) {
    const variants = {
        default: `
            bg-slate-200

            dark:bg-[#263244]
        `,

        subtle: `
            bg-slate-100

            dark:bg-[#1e293b]
        `,

        strong: `
            bg-slate-300/80

            dark:bg-[#334155]
        `,

        cyan: `
            bg-cyan-100

            dark:bg-cyan-500/10
        `,

        emerald: `
            bg-emerald-100

            dark:bg-emerald-500/10
        `,
    };

    return (
        <div
            aria-hidden="true"

            className={`
                min-w-0 max-w-full

                rounded-md

                ${variants[variant] || variants.default}

                ${className}
            `}

            style={{
                width,
                height,
            }}
        />
    );
});


// =========================================================
// HEADER SKELETON
// =========================================================

const AssignmentHeaderSkeleton = memo(
    function AssignmentHeaderSkeleton() {
        return (
            <div className={PANEL_CLASS}>

                {/* Top accent */}

                <div
                    className="
                        h-[2px]

                        bg-gradient-to-r

                        from-cyan-500/30

                        via-indigo-500/20

                        to-transparent
                    "
                />


                {/* =====================================
                    BREADCRUMB
                ===================================== */}

                <div className={TOOLBAR_CLASS}>

                    <SkeletonBlock
                        width={14}
                        height={14}
                        className="shrink-0"
                    />

                    <SkeletonBlock
                        width={75}
                        height={9}
                    />

                    <SkeletonBlock
                        width={8}
                        height={8}
                        variant="subtle"
                        className="shrink-0"
                    />

                    <SkeletonBlock
                        width={78}
                        height={8}
                    />

                    <div className="ml-auto flex items-center gap-2">

                        <SkeletonBlock
                            width={90}
                            height={9}
                            className="hidden sm:block"
                        />

                        <SkeletonBlock
                            width={30}
                            height={28}
                        />

                    </div>

                </div>


                {/* =====================================
                    ASSIGNMENT INFORMATION
                ===================================== */}

                <div className="p-3.5 sm:p-4">

                    <div className="flex flex-wrap items-center gap-3">

                        <SkeletonBlock
                            width={48}
                            height={48}
                            variant="cyan"
                            className="shrink-0 rounded-xl"
                        />

                        <div className="min-w-0 flex-1 space-y-2">

                            <SkeletonBlock
                                width="38%"
                                height={9}
                            />

                            <SkeletonBlock
                                width="76%"
                                height={23}
                                variant="strong"
                            />

                        </div>

                        <SkeletonBlock
                            width={104}
                            height={25}
                            variant="emerald"
                            className="shrink-0"
                        />

                    </div>


                    {/* Assignment metadata */}

                    <div
                        className="
                            mt-3 flex flex-wrap

                            items-center gap-1.5
                        "
                    >
                        {[72, 58, 65, 130, 88].map(
                            (width, index) => (
                                <SkeletonBlock
                                    key={index}
                                    width={width}
                                    height={28}
                                    variant={
                                        index === 0
                                            ? "cyan"
                                            : "default"
                                    }
                                />
                            )
                        )}
                    </div>

                </div>

            </div>
        );
    }
);


// =========================================================
// DESCRIPTION SECTION SKELETON
// =========================================================

const SectionHeadingSkeleton = memo(
    function SectionHeadingSkeleton({
        width = "60%",
    }) {
        return (
            <div className="flex items-center gap-2.5">

                <SkeletonBlock
                    width={28}
                    height={24}
                    variant="cyan"
                    className="shrink-0"
                />

                <SkeletonBlock
                    width={width}
                    height={13}
                    variant="strong"
                />

            </div>
        );
    }
);


// =========================================================
// PARAGRAPH SKELETON
// =========================================================

const ParagraphSkeleton = memo(
    function ParagraphSkeleton({
        widths = [100, 90, 65],
    }) {
        return (
            <div className="space-y-3">

                {widths.map((width, index) => (
                    <SkeletonBlock
                        key={index}
                        width={`${width}%`}
                        height={9}
                        className="rounded-full"
                    />
                ))}

            </div>
        );
    }
);


// =========================================================
// REQUIREMENT LIST SKELETON
// =========================================================

const RequirementSkeleton = memo(
    function RequirementSkeleton() {
        return (
            <div className="space-y-1.5">

                {[85, 72, 92, 60].map(
                    (width, index) => (
                        <div
                            key={index}

                            className="
                                flex items-center gap-2.5

                                rounded-lg border

                                border-slate-200/80

                                bg-slate-50

                                px-3 py-2

                                dark:border-[#263244]

                                dark:bg-white/[0.025]
                            "
                        >
                            <SkeletonBlock
                                width={24}
                                height={24}
                                variant="cyan"
                                className="shrink-0"
                            />

                            <SkeletonBlock
                                width={`${width}%`}
                                height={9}
                            />

                        </div>
                    )
                )}

            </div>
        );
    }
);


// =========================================================
// CODE EXAMPLE SKELETON
// =========================================================

const CodeExampleSkeleton = memo(
    function CodeExampleSkeleton() {
        return (
            <div
                className="
                    min-w-0 overflow-hidden

                    rounded-lg border

                    border-slate-200

                    bg-slate-50

                    dark:border-[#263244]

                    dark:bg-[#080e17]
                "
            >

                <div className={TOOLBAR_CLASS}>

                    <SkeletonBlock
                        width={16}
                        height={16}
                        variant="cyan"
                    />

                    <SkeletonBlock
                        width={88}
                        height={9}
                    />

                    <SkeletonBlock
                        width={48}
                        height={25}
                        className="ml-auto"
                    />

                </div>

                <div className="space-y-3 p-3">

                    {[85, 62, 45, 75].map(
                        (width, index) => (
                            <SkeletonBlock
                                key={index}
                                width={`${width}%`}
                                height={8}
                            />
                        )
                    )}

                </div>

            </div>
        );
    }
);


// =========================================================
// LEFT CONTENT PANEL SKELETON
// =========================================================

const ContentPanelSkeleton = memo(
    function ContentPanelSkeleton() {
        return (
            <div
                className={`
                    ${PANEL_CLASS}

                    flex min-h-[420px]

                    flex-col

                    lg:h-full lg:min-h-0
                `}
            >

                {/* =====================================
                    CONTENT TABS
                ===================================== */}

                <div
                    className="
                        flex min-w-0 shrink-0

                        items-stretch overflow-hidden

                        border-b border-slate-200

                        bg-slate-50

                        px-1.5

                        dark:border-[#263244]

                        dark:bg-[#151e2c]
                    "
                >

                    {[92, 70, 60].map(
                        (width, index) => (
                            <div
                                key={index}

                                className="
                                    relative flex

                                    min-h-[46px]

                                    min-w-0 flex-1

                                    items-center gap-1.5

                                    px-2.5
                                "
                            >
                                <SkeletonBlock
                                    width={14}
                                    height={14}
                                    variant={
                                        index === 0
                                            ? "cyan"
                                            : "default"
                                    }
                                    className="shrink-0"
                                />

                                <SkeletonBlock
                                    width={width}
                                    height={9}
                                />

                                {index === 0 && (
                                    <div
                                        className="
                                            absolute

                                            inset-x-0 bottom-0

                                            h-[2px]

                                            bg-cyan-500/30
                                        "
                                    />
                                )}

                            </div>
                        )
                    )}

                </div>


                {/* =====================================
                    DESCRIPTION CONTENT
                ===================================== */}

                <div
                    className="
                        min-h-0 min-w-0 flex-1

                        space-y-4

                        p-3.5 sm:p-4

                        lg:overflow-hidden
                    "
                >

                    <SectionHeadingSkeleton
                        width="65%"
                    />

                    <ParagraphSkeleton
                        widths={[95, 100, 70]}
                    />

                    <div className="pt-2">

                        <SectionHeadingSkeleton
                            width="55%"
                        />

                    </div>

                    <RequirementSkeleton />

                    <div className="pt-2">

                        <SectionHeadingSkeleton
                            width="48%"
                        />

                    </div>

                    <CodeExampleSkeleton />

                    <ParagraphSkeleton
                        widths={[85, 60]}
                    />

                </div>


                {/* =====================================
                    CONTENT PANEL FOOTER
                ===================================== */}

                <div className={FOOTER_CLASS}>

                    <SkeletonBlock
                        width={120}
                        height={8}
                    />

                    <SkeletonBlock
                        width={75}
                        height={8}
                    />

                </div>

            </div>
        );
    }
);


// =========================================================
// EDITOR TOOLBAR SKELETON
// =========================================================

const EditorToolbarSkeleton = memo(
    function EditorToolbarSkeleton() {
        return (
            <div className={TOOLBAR_CLASS}>

                {/* IDE window decorations */}

                <div className="hidden items-center gap-1 xl:flex">

                    {[0, 1, 2].map((index) => (
                        <SkeletonBlock
                            key={index}
                            width={7}
                            height={7}
                            className="rounded-full"
                        />
                    ))}

                    <div
                        className="
                            mx-1 h-5 w-px

                            bg-slate-200

                            dark:bg-[#344256]
                        "
                    />

                </div>


                {/* Active filename */}

                <SkeletonBlock
                    width={96}
                    height={29}
                />


                {/* Toolbar controls */}

                <div className="ml-auto flex items-center gap-1.5">

                    {[0, 1, 2, 3, 4].map(
                        (index) => (
                            <SkeletonBlock
                                key={index}
                                width={25}
                                height={25}
                                variant="subtle"
                                className={
                                    index > 2
                                        ? "hidden sm:block"
                                        : ""
                                }
                            />
                        )
                    )}

                </div>

            </div>
        );
    }
);


// =========================================================
// EDITOR SOURCE CONFIGURATION
// =========================================================

const EDITOR_LINES = Object.freeze([
    { width: 70, indent: 0 },
    { width: 46, indent: 0 },
    { width: 0, indent: 0 },
    { width: 62, indent: 0 },
    { width: 0, indent: 0 },
    { width: 40, indent: 0 },
    { width: 65, indent: 1 },
    { width: 52, indent: 1 },
    { width: 0, indent: 0 },
    { width: 44, indent: 1 },
    { width: 58, indent: 2 },
    { width: 0, indent: 0 },
    { width: 38, indent: 1 },
    { width: 53, indent: 2 },
    { width: 0, indent: 0 },
    { width: 45, indent: 1 },
    { width: 65, indent: 2 },
    { width: 30, indent: 2 },
    { width: 0, indent: 0 },
    { width: 43, indent: 0 },
    { width: 59, indent: 0 },
    { width: 0, indent: 0 },
]);


// =========================================================
// EDITOR LINE GUTTER
// =========================================================

const EditorLineGutter = memo(
    function EditorLineGutter() {
        return (
            <div
                className="
                    w-10 shrink-0

                    border-r border-slate-200/60

                    bg-slate-100/70

                    py-3

                    dark:border-white/[0.03]

                    dark:bg-[#0d1520]
                "
            >
                {EDITOR_LINES.map(
                    (_, index) => (
                        <div
                            key={index}

                            className="
                                flex h-6

                                items-center

                                justify-end

                                px-2.5
                            "
                        >
                            <SkeletonBlock
                                width={
                                    index < 9 ? 7 : 11
                                }
                                height={7}
                                variant="strong"
                            />
                        </div>
                    )
                )}

            </div>
        );
    }
);


// =========================================================
// EDITOR MINIMAP SKELETON
// =========================================================

const EditorMinimapSkeleton = memo(
    function EditorMinimapSkeleton() {
        return (
            <div
                className="
                    hidden w-12 shrink-0

                    border-l border-slate-200/60

                    bg-slate-100/60

                    p-2

                    dark:border-white/[0.03]

                    dark:bg-[#0d1520]

                    xl:block
                "
            >

                <div className="space-y-[3px]">

                    {EDITOR_LINES.map(
                        (line, index) => (
                            <div
                                key={index}

                                className="h-[2px]"

                                style={{
                                    paddingLeft:
                                        line.indent * 3,
                                }}
                            >
                                {line.width > 0 && (
                                    <SkeletonBlock
                                        width={`${line.width}%`}
                                        height={2}
                                        variant={
                                            index % 3 === 0
                                                ? "strong"
                                                : "default"
                                        }
                                    />
                                )}
                            </div>
                        )
                    )}

                </div>

            </div>
        );
    }
);


// =========================================================
// EDITOR SOURCE SKELETON
// =========================================================

const EditorSourceSkeleton = memo(
    function EditorSourceSkeleton() {
        return (
            <div
                className="
                    flex min-w-0

                    h-[340px] min-h-[180px]

                    flex-1 overflow-hidden

                    bg-[#f8fafc]

                    dark:bg-[#0b111b]

                    lg:h-auto lg:min-h-0
                "
            >

                {/* Line numbers */}

                <EditorLineGutter />


                {/* Source code lines */}

                <div
                    className="
                        min-w-0 flex-1

                        overflow-hidden

                        px-3 py-3
                    "
                >
                    {EDITOR_LINES.map(
                        (line, index) => (
                            <div
                                key={index}

                                className="
                                    flex h-6

                                    min-w-0 items-center
                                "

                                style={{
                                    paddingLeft:
                                        line.indent * 24,
                                }}
                            >
                                {line.width > 0 && (
                                    <SkeletonBlock
                                        width={`${line.width}%`}
                                        height={8}
                                        variant={
                                            index % 4 === 0
                                                ? "cyan"
                                                : "subtle"
                                        }
                                    />
                                )}
                            </div>
                        )
                    )}

                </div>


                {/* Editor minimap */}

                <EditorMinimapSkeleton />

            </div>
        );
    }
);


// =========================================================
// EDITOR STATUS BAR SKELETON
// =========================================================

const EditorStatusBarSkeleton = memo(
    function EditorStatusBarSkeleton() {
        return (
            <div className={FOOTER_CLASS}>

                <div className="flex items-center gap-2">

                    <SkeletonBlock
                        width={12}
                        height={12}
                        variant="emerald"
                        className="rounded-full"
                    />

                    <SkeletonBlock
                        width={45}
                        height={8}
                    />

                    <SkeletonBlock
                        width={32}
                        height={8}
                        className="hidden xl:block"
                    />

                </div>

                <div className="flex items-center gap-2.5">

                    <SkeletonBlock
                        width={60}
                        height={8}
                    />

                    <SkeletonBlock
                        width={48}
                        height={8}
                        className="hidden sm:block"
                    />

                    <SkeletonBlock
                        width={38}
                        height={8}
                        variant="cyan"
                    />

                </div>

            </div>
        );
    }
);


// =========================================================
// EDITOR ACTIONS SKELETON
// =========================================================

const EditorActionsSkeleton = memo(
    function EditorActionsSkeleton() {
        return (
            <div className="min-w-0 shrink-0">

                {/* Autosave control bar */}

                <div
                    className="
                        flex items-center

                        justify-between gap-2

                        border-y border-slate-200

                        bg-slate-50/70

                        px-3 py-2

                        dark:border-[#263244]

                        dark:bg-[#101925]
                    "
                >

                    <div className="flex items-center gap-2">

                        <SkeletonBlock
                            width={36}
                            height={20}
                            variant="emerald"
                            className="rounded-full"
                        />

                        <SkeletonBlock
                            width={55}
                            height={9}
                        />

                    </div>

                    <SkeletonBlock
                        width={60}
                        height={20}
                    />

                </div>


                {/* Workspace controls */}

                <div className="space-y-2.5 p-3">

                    <div
                        className="
                            flex flex-wrap

                            items-center

                            justify-between gap-2
                        "
                    >

                        <div className="flex items-center gap-1.5">

                            <SkeletonBlock
                                width={15}
                                height={15}
                                variant="emerald"
                            />

                            <SkeletonBlock
                                width={105}
                                height={9}
                            />

                        </div>

                        <SkeletonBlock
                            width={105}
                            height={9}
                        />

                    </div>


                    {/* Submission status */}

                    <SkeletonBlock
                        width="100%"
                        height={31}
                        variant="subtle"
                        className="rounded-lg"
                    />


                    {/* Save and submit buttons */}

                    <div className="flex gap-2">

                        <SkeletonBlock
                            height={40}
                            className="flex-1 rounded-lg"
                        />

                        <SkeletonBlock
                            height={40}
                            variant="emerald"
                            className="flex-[1.4] rounded-lg"
                        />

                    </div>

                </div>

            </div>
        );
    }
);


// =========================================================
// RIGHT EDITOR PANEL SKELETON
// =========================================================

const EditorPanelSkeleton = memo(
    function EditorPanelSkeleton() {
        return (
            <div
                className={`
                    ${PANEL_CLASS}

                    flex min-h-[480px]

                    flex-col

                    lg:h-full lg:min-h-0
                `}
            >

                <EditorToolbarSkeleton />

                <EditorSourceSkeleton />

                <EditorStatusBarSkeleton />

                <EditorActionsSkeleton />

            </div>
        );
    }
);


// =========================================================
// PANEL DIVIDER SKELETON
// =========================================================

const PanelDividerSkeleton = memo(
    function PanelDividerSkeleton() {
        return (
            <div
                className="
                    relative hidden

                    h-full items-center

                    justify-center

                    lg:flex
                "
            >

                <div
                    className="
                        h-full w-px

                        bg-slate-300

                        dark:bg-[#344256]
                    "
                />

                <SkeletonBlock
                    width={10}
                    height={34}
                    variant="strong"
                    className="absolute rounded-sm"
                />

            </div>
        );
    }
);


// =========================================================
// MAIN ASSIGNMENT DETAIL SKELETON
// =========================================================

function AssignmentDetailSkeleton({
    className = "",
}) {
    return (
        <main
            role="status"

            aria-live="polite"

            aria-busy="true"

            aria-label="Topshiriq yuklanmoqda"

            className={`
                relative z-10

                mx-auto w-full min-w-0

                max-w-[1800px]

                px-2 py-2

                sm:px-4 sm:py-3

                ${className}
            `}
        >

            <span className="sr-only">
                Topshiriq va kod muharriri
                ma’lumotlari yuklanmoqda.
            </span>


            {/* Visual loading placeholders */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    min-w-0 space-y-2.5

                    select-none

                    motion-safe:animate-pulse
                "
            >

                {/* =====================================
                    HEADER
                ===================================== */}

                <AssignmentHeaderSkeleton />


                {/* =====================================
                    MAIN IDE LAYOUT

                    Left: 44%
                    Right: 56%
                    Divider: 12px
                ===================================== */}

                <div
                    className="
                        grid min-w-0

                        grid-cols-1 gap-2.5

                        lg:gap-0

                        lg:grid-cols-[minmax(0,44fr)_12px_minmax(0,56fr)]

                        lg:h-[calc(100dvh-245px)]

                        lg:min-h-[480px]
                    "
                >

                    <ContentPanelSkeleton />

                    <PanelDividerSkeleton />

                    <EditorPanelSkeleton />

                </div>


                {/* =====================================
                    GLOBAL WORKSPACE FOOTER
                ===================================== */}

                <div
                    className="
                        flex flex-wrap

                        items-center

                        justify-between gap-2

                        px-1 py-1
                    "
                >

                    <SkeletonBlock
                        width={170}
                        height={8}
                    />

                    <SkeletonBlock
                        width={120}
                        height={8}
                        className="hidden sm:block"
                    />

                </div>

            </div>

        </main>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentDetailSkeleton);
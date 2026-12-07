import React, {
    memo,
} from "react";

import {
    Code2,
    FileCode2,
    Info,
    Lock,
    Terminal,
} from "lucide-react";

import AssignmentCodePreview, {
    getPreviewLanguageInfo,
} from "./AssignmentCodePreview";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT STARTER CODE
// =========================================================
//
// Features:
//
// - Dynamic starter code
// - Programming language information
// - Automatic file name
// - Reusable read-only code preview
// - Clipboard support
// - Empty state
// - Responsive design
// - Dark and light mode
//
// This component never modifies the student's draft.
//
// No API requests.
// No Redux mutations.
// No source code execution.
//
// =========================================================


// =========================================================
// SHARED STYLES
// =========================================================

const INFORMATION_CLASS = `
    relative isolate min-w-0 overflow-hidden

    rounded-xl border

    border-cyan-200/80

    bg-gradient-to-br

    from-cyan-50
    via-white
    to-slate-50

    p-3.5

    dark:border-cyan-500/15

    dark:from-[#10232e]
    dark:via-[#111925]
    dark:to-[#111925]
`;


// =========================================================
// STARTER CODE HEADER
// =========================================================

const StarterCodeHeader = memo(
    function StarterCodeHeader({
        languageInfo,
    }) {
        return (
            <section className={INFORMATION_CLASS}>

                {/* =====================================
                    DECORATIVE BACKGROUND
                ===================================== */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute

                        -right-10 -top-16

                        h-36 w-36 rounded-full

                        bg-cyan-500/10

                        blur-3xl
                    "
                />

                <Code2
                    size={100}
                    strokeWidth={1}
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute

                        -bottom-5 -right-2

                        rotate-[-12deg]

                        text-cyan-600/[0.06]

                        dark:text-cyan-400/[0.05]
                    "
                />


                {/* =====================================
                    MAIN INFORMATION
                ===================================== */}

                <div
                    className="
                        relative flex min-w-0

                        items-start gap-3
                    "
                >

                    {/* Starter code icon */}

                    <div
                        aria-hidden="true"
                        className="
                            flex h-11 w-11

                            shrink-0 items-center
                            justify-center

                            rounded-xl border

                            border-cyan-200

                            bg-cyan-100/80

                            text-cyan-700

                            dark:border-cyan-500/15

                            dark:bg-cyan-500/10

                            dark:text-cyan-400
                        "
                    >
                        <FileCode2
                            size={23}
                            strokeWidth={1.7}
                        />
                    </div>


                    {/* Title and description */}

                    <div className="min-w-0 flex-1">

                        <span
                            className="
                                font-mono text-[9px]

                                uppercase
                                tracking-[0.15em]

                                text-cyan-700

                                dark:text-cyan-400
                            "
                        >
                            Source Template
                        </span>

                        <h2
                            className="
                                mt-0.5 break-words

                                text-base font-bold

                                text-slate-950

                                dark:text-slate-100
                            "
                        >
                            Boshlang‘ich kod
                        </h2>

                        <p
                            className="
                                mt-1.5

                                text-xs leading-relaxed

                                text-slate-600

                                dark:text-slate-400
                            "
                        >
                            Mentor tomonidan taqdim
                            etilgan boshlang‘ich kod.
                            Uni topshiriq talablariga
                            mos ravishda davom
                            ettirishingiz mumkin.
                        </p>

                    </div>

                </div>


                {/* =====================================
                    SOURCE METADATA
                ===================================== */}

                <div
                    className="
                        relative mt-3 flex flex-wrap

                        items-center gap-1.5
                    "
                >

                    {/* Language */}

                    <span
                        className="
                            inline-flex min-w-0

                            items-center gap-1.5

                            rounded-md border

                            border-cyan-200

                            bg-cyan-50

                            px-2 py-1

                            text-[10px] font-medium

                            text-cyan-700

                            dark:border-cyan-500/15

                            dark:bg-cyan-500/[0.07]

                            dark:text-cyan-300
                        "
                    >
                        <Code2
                            size={13}
                            aria-hidden="true"
                        />

                        {languageInfo.label}

                    </span>


                    {/* File name */}

                    <span
                        className="
                            inline-flex min-w-0

                            items-center gap-1.5

                            rounded-md border

                            border-slate-200

                            bg-white/80

                            px-2 py-1

                            font-mono text-[10px]

                            text-slate-600

                            dark:border-[#263244]

                            dark:bg-white/[0.035]

                            dark:text-slate-300
                        "
                    >
                        <FileCode2
                            size={12}
                            aria-hidden="true"
                        />

                        <span className="break-all">
                            {languageInfo.filename}
                        </span>

                    </span>


                    {/* Read-only indicator */}

                    <span
                        className="
                            inline-flex items-center gap-1

                            rounded-md

                            bg-slate-100

                            px-2 py-1

                            font-mono text-[9px]

                            text-slate-500

                            dark:bg-white/[0.04]

                            dark:text-slate-400

                            sm:ml-auto
                        "
                    >
                        <Lock
                            size={11}
                            aria-hidden="true"
                        />

                        READ ONLY

                    </span>

                </div>

            </section>
        );
    }
);


// =========================================================
// STARTER CODE INFORMATION
// =========================================================

const StarterCodeInformation = memo(
    function StarterCodeInformation() {
        return (
            <div
                className="
                    flex min-w-0 items-start gap-2.5

                    rounded-lg border

                    border-slate-200/80

                    bg-slate-50

                    p-3

                    dark:border-[#263244]

                    dark:bg-white/[0.025]
                "
            >

                <Info
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        mt-0.5 shrink-0

                        text-cyan-600

                        dark:text-cyan-400
                    "
                />

                <div className="min-w-0">

                    <h3
                        className="
                            text-xs font-semibold

                            text-slate-800

                            dark:text-slate-200
                        "
                    >
                        Kod namunasi
                    </h3>

                    <p
                        className="
                            mt-1 text-xs

                            leading-relaxed

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        Ushbu kod faqat o‘qish va
                        nusxalash uchun mo‘ljallangan.

                        Yechimingizni o‘ng tomondagi
                        kod muharririda yozing.

                        Bu yerda kodni nusxalash
                        mavjud qoralamangizni
                        o‘zgartirmaydi.
                    </p>

                </div>

            </div>
        );
    }
);


// =========================================================
// EMPTY STARTER CODE
// =========================================================
//
// Some assignments do not contain starter code.
//
// Students can still solve those assignments
// using the normal editor.
//
// =========================================================

const EmptyStarterCode = memo(
    function EmptyStarterCode({
        languageInfo,
    }) {
        return (
            <div
                className="
                    relative isolate overflow-hidden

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

                {/* Background glow */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute

                        left-1/2 top-0

                        h-32 w-32

                        -translate-x-1/2

                        rounded-full

                        bg-cyan-500/[0.06]

                        blur-3xl
                    "
                />


                {/* Empty state icon */}

                <div
                    className="
                        relative mb-3

                        flex h-14 w-14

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
                    <Terminal
                        size={27}
                        strokeWidth={1.6}
                        aria-hidden="true"
                    />
                </div>


                {/* Empty state title */}

                <h2
                    className="
                        relative text-sm font-bold

                        text-slate-900

                        dark:text-slate-100
                    "
                >
                    Boshlang‘ich kod mavjud emas
                </h2>

                <p
                    className="
                        relative mt-2 max-w-xs

                        text-xs leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    Mentor ushbu topshiriq uchun
                    boshlang‘ich kod taqdim etmagan.

                    Yechimni mustaqil ravishda
                    kod muharririda yozishingiz mumkin.
                </p>


                {/* Language information */}

                <span
                    className="
                        relative mt-4 inline-flex

                        items-center gap-1.5

                        rounded-md border

                        border-cyan-200

                        bg-cyan-50

                        px-2.5 py-1.5

                        font-mono text-[10px]

                        text-cyan-700

                        dark:border-cyan-500/15

                        dark:bg-cyan-500/[0.07]

                        dark:text-cyan-400
                    "
                >
                    <Code2
                        size={13}
                        aria-hidden="true"
                    />

                    {languageInfo.label}

                </span>

            </div>
        );
    }
);


// =========================================================
// MAIN STARTER CODE COMPONENT
// =========================================================
//
// Props:
//
// assignment:
//     Assignment API response.
//
// className:
//     Optional additional container styles.
//
// =========================================================

function AssignmentStarterCode({
    assignment,
    className = "",
}) {

    // =====================================================
    // SOURCE VALIDATION
    // =====================================================

    const source =
        typeof assignment?.starter_code === "string"
            ? assignment.starter_code
            : null;

    const hasStarterCode =
        source !== null &&
        source.trim().length > 0;


    // =====================================================
    // LANGUAGE INFORMATION
    // =====================================================

    const languageInfo =
        getPreviewLanguageInfo(
            assignment?.language
        );


    // =====================================================
    // EMPTY SOURCE
    // =====================================================

    if (!hasStarterCode) {
        return (
            <div className={`min-w-0 ${className}`}>

                <EmptyStarterCode
                    languageInfo={languageInfo}
                />

            </div>
        );
    }


    // =====================================================
    // MAIN STARTER CODE RENDER
    // =====================================================

    return (
        <div
            className={`
                min-w-0 space-y-3

                ${className}
            `}
        >

            {/* =========================================
                STARTER CODE HEADER
            ========================================= */}

            <StarterCodeHeader
                languageInfo={languageInfo}
            />


            {/* =========================================
                REUSABLE SOURCE PREVIEW
            ========================================= */}

            <AssignmentCodePreview
                code={source}

                language={assignment?.language}

                title={languageInfo.filename}

                variant="code"

                showLineNumbers

                showStatusBar
            />


            {/* =========================================
                SOURCE INFORMATION
            ========================================= */}

            <StarterCodeInformation />

        </div>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentStarterCode);
// src/pages/assignments/AssignmentDetailDemo.jsx

import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import { Link } from "react-router-dom";

import {
    ArrowLeft,
    ArrowUpRight,
    BookOpen,
    Check,
    CheckCircle2,
    ChevronRight,
    Clock3,
    Code2,
    Coins,
    Copy,
    FileCode2,
    Gauge,
    GraduationCap,
    GripVertical,
    History,
    Maximize2,
    Minimize2,
    Minus,
    Plus,
    Save,
    Send,
    ShieldCheck,
    Terminal,
} from "lucide-react";


// =========================================================
// FSOCIETY — CODE LAB PRO
// =========================================================
//
// Interactive design demo.
//
// No backend mutations.
// No source code execution.
// No permanent draft storage.
//
// =========================================================


// =========================================================
// DEMO DATA
// =========================================================

const STARTER_CODE = `# FSociety Code Lab
# Mission 002 — Python Mini Bankomat

balance = 100000

while True:
    print("Bankomat menyusi")
    print("1. Balansni tekshirish")
    print("2. Hisobni to'ldirish")
    print("3. Pul yechish")
    print("4. Chiqish")

    choice = input("Tanlov: ")

    # Kodingizni shu yerda davom ettiring
    pass
`;

const MENU_ITEMS = [
    "Balansni tekshirish",
    "Hisobni to‘ldirish",
    "Pul yechish",
    "Dasturdan chiqish",
];

const REQUIREMENTS = [
    "Menyu while sikli orqali takrorlansin.",
    "Tanlov input() yordamida qabul qilinsin.",
    "if, elif va else operatorlaridan foydalanilsin.",
    "Manfiy va nol miqdordagi pul qabul qilinmasin.",
    "Balansdan ortiq pul yechishga ruxsat berilmasin.",
    "Foydalanuvchi dasturdan chiqish imkoniyatiga ega bo‘lsin.",
];

const TABS = [
    {
        id: "description",
        label: "Topshiriq sharti",
        Icon: BookOpen,
    },
    {
        id: "starter",
        label: "Starter Code",
        Icon: FileCode2,
    },
    {
        id: "results",
        label: "Natijalar",
        Icon: History,
    },
];


// =========================================================
// DESIGN SYSTEM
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
    flex shrink-0 flex-wrap

    items-center justify-between gap-2

    border-b border-slate-200

    bg-slate-50

    px-3 py-2

    dark:border-[#263244]
    dark:bg-[#151e2c]
`;

const ICON_BUTTON_CLASS = `
    inline-flex h-8 w-8

    shrink-0 items-center justify-center

    rounded-md

    text-slate-500

    transition-colors duration-150

    hover:bg-slate-200/70
    hover:text-slate-900

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:text-slate-400

    dark:hover:bg-white/[0.07]
    dark:hover:text-cyan-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500
`;

const BUTTON_CLASS = `
    inline-flex min-h-[38px]

    items-center justify-center gap-2

    rounded-lg border

    border-slate-200
    bg-white

    px-3 py-2

    text-xs font-semibold
    text-slate-700

    transition-colors duration-150

    hover:border-cyan-300
    hover:text-cyan-700

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:border-[#2b394d]
    dark:bg-[#182333]
    dark:text-slate-300

    dark:hover:border-cyan-500/30
    dark:hover:text-cyan-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500
`;


// =========================================================
// ICON BUTTON
// =========================================================

function IconButton({
    Icon,
    label,
    onClick,
    disabled = false,
}) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            disabled={disabled}
            onClick={onClick}
            className={ICON_BUTTON_CLASS}
        >
            <Icon size={16} strokeWidth={1.8} />
        </button>
    );
}


// =========================================================
// METADATA CHIP
// =========================================================

function MetadataChip({
    Icon,
    children,
    className = "",
}) {
    return (
        <span
            className={`
                inline-flex min-w-0

                items-center gap-1.5

                rounded-md border

                border-slate-200
                bg-slate-50/80

                px-2.5 py-1.5

                text-[11px] font-medium

                text-slate-600

                dark:border-white/[0.06]
                dark:bg-white/[0.035]
                dark:text-slate-300

                ${className}
            `}
        >
            <Icon
                size={14}
                className="shrink-0"
                aria-hidden="true"
            />

            {children}
        </span>
    );
}


// =========================================================
// PREMIUM COMPACT HEADER
// =========================================================

function DemoHeader({
    focusMode,
    onToggleFocus,
}) {
    return (
        <header className={`${PANEL_CLASS} relative isolate`}>

            {/* Top gradient accent */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    inset-x-0 top-0

                    h-[2px]

                    bg-gradient-to-r
                    from-cyan-400
                    via-indigo-500
                    to-transparent
                "
            />

            {/* Subtle decoration */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    -right-16 -top-24

                    h-64 w-64 rounded-full

                    bg-cyan-500/[0.06]

                    blur-3xl
                "
            />

            {/* Navigation bar */}

            <div
                className="
                    relative flex flex-wrap

                    items-center justify-between gap-2

                    border-b border-slate-200

                    px-3 py-2

                    dark:border-white/[0.055]
                "
            >

                <nav
                    aria-label="Sahifa navigatsiyasi"
                    className="
                        flex items-center gap-2

                        text-xs

                        text-slate-500
                        dark:text-slate-400
                    "
                >

                    <Link
                        to="/assignments"
                        className="
                            inline-flex items-center gap-1.5

                            rounded-md

                            hover:text-cyan-600
                            dark:hover:text-cyan-400

                            focus-visible:ring-2
                            focus-visible:ring-cyan-500
                        "
                    >
                        <ArrowLeft size={14} />

                        Assignments
                    </Link>

                    <ChevronRight size={13} />

                    <span
                        className="
                            font-mono text-[10px]

                            text-slate-700
                            dark:text-slate-300
                        "
                    >
                        MISSION_002
                    </span>

                </nav>

                <div className="flex items-center gap-2">

                    <span
                        className="
                            rounded-md

                            bg-indigo-50

                            px-2 py-1

                            font-mono text-[10px]

                            text-indigo-700

                            dark:bg-indigo-500/10
                            dark:text-indigo-300
                        "
                    >
                        DEMO
                    </span>

                    <span
                        className="
                            hidden items-center gap-1.5

                            font-mono text-[10px]
                            tracking-widest

                            text-cyan-700

                            dark:text-cyan-400

                            sm:inline-flex
                        "
                    >
                        <Terminal size={14} />

                        CODE LAB PRO
                    </span>

                    <IconButton
                        Icon={
                            focusMode
                                ? Minimize2
                                : Maximize2
                        }
                        label={
                            focusMode
                                ? "Focus Mode'dan chiqish"
                                : "Focus Mode"
                        }
                        onClick={onToggleFocus}
                    />

                </div>

            </div>


            {/* Main header */}

            <div className="relative p-3.5 sm:p-4">

                <div
                    className="
                        flex flex-wrap items-center

                        justify-between gap-3
                    "
                >

                    <div className="flex min-w-0 flex-1 items-center gap-3">

                        <div
                            className="
                                flex h-12 w-12

                                shrink-0 items-center
                                justify-center

                                rounded-xl border

                                border-cyan-200
                                bg-cyan-50

                                text-cyan-700

                                dark:border-cyan-500/15
                                dark:bg-cyan-500/10
                                dark:text-cyan-400
                            "
                        >
                            <Code2
                                size={26}
                                strokeWidth={1.7}
                            />
                        </div>

                        <div className="min-w-0">

                            <p
                                className="
                                    font-mono text-[9px]

                                    uppercase tracking-[0.16em]

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                Python Core / Mission 002
                            </p>

                            <h1
                                className="
                                    mt-0.5 break-words

                                    text-xl font-extrabold
                                    tracking-tight

                                    text-slate-950

                                    dark:text-white

                                    sm:text-2xl
                                "
                            >
                                Python Mini Bankomat
                            </h1>

                        </div>

                    </div>

                    <span
                        className="
                            inline-flex items-center gap-1.5

                            rounded-md border

                            border-emerald-200
                            bg-emerald-50

                            px-2.5 py-1.5

                            text-[11px] font-semibold

                            text-emerald-700

                            dark:border-emerald-500/15
                            dark:bg-emerald-500/[0.07]
                            dark:text-emerald-400
                        "
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />

                        Faol topshiriq

                    </span>

                </div>


                {/* Assignment metadata */}

                <div
                    className="
                        mt-3 flex flex-wrap

                        items-center gap-1.5
                    "
                >

                    <MetadataChip Icon={Code2}>
                        Python
                    </MetadataChip>

                    <MetadataChip
                        Icon={Gauge}
                        className="
                            !border-amber-200
                            !bg-amber-50
                            !text-amber-700

                            dark:!border-amber-500/15
                            dark:!bg-amber-500/[0.07]
                            dark:!text-amber-400
                        "
                    >
                        O‘rta
                    </MetadataChip>

                    <MetadataChip
                        Icon={Coins}
                        className="
                            !border-amber-200
                            !text-amber-700

                            dark:!border-amber-500/15
                            dark:!text-amber-400
                        "
                    >
                        30 FC
                    </MetadataChip>

                    <MetadataChip Icon={Clock3}>
                        13-dekabr, 21:53
                    </MetadataChip>

                    <MetadataChip Icon={GraduationCap}>
                        Mentor
                    </MetadataChip>

                    <span
                        className="
                            ml-auto hidden

                            items-center gap-1.5

                            text-[10px]

                            text-slate-500
                            dark:text-slate-400

                            xl:inline-flex
                        "
                    >
                        <ShieldCheck
                            size={14}
                            className="text-emerald-500"
                        />

                        LEARN / BUILD / IMPROVE
                    </span>

                </div>

            </div>

        </header>
    );
}


// =========================================================
// DESCRIPTION SECTION TITLE
// =========================================================

function SectionTitle({
    number,
    children,
}) {
    return (
        <h2
            className="
                flex items-center gap-2.5

                text-sm font-bold

                text-slate-900
                dark:text-slate-100
            "
        >

            <span
                className="
                    flex h-6 w-7

                    shrink-0 items-center
                    justify-center

                    rounded-md border

                    border-cyan-200
                    bg-cyan-50

                    font-mono text-[10px]

                    text-cyan-700

                    dark:border-cyan-500/15
                    dark:bg-cyan-500/[0.07]
                    dark:text-cyan-400
                "
            >
                {number}
            </span>

            {children}

        </h2>
    );
}


// =========================================================
// ASSIGNMENT DESCRIPTION
// =========================================================

function AssignmentDescription() {
    return (
        <div className="space-y-5">

            {/* Assignment objective */}

            <section className="space-y-3">

                <SectionTitle number="01">
                    Topshiriq maqsadi
                </SectionTitle>

                <p
                    className="
                        text-sm leading-7

                        text-slate-600
                        dark:text-slate-300
                    "
                >
                    Python dasturlash tilida kichik
                    bankomat dasturini yarating.
                    Foydalanuvchi o‘z balansini tekshirishi,
                    hisobini to‘ldirishi va pul yechishi
                    mumkin bo‘lsin.
                </p>

                {/* Starting balance */}

                <div
                    className="
                        relative isolate overflow-hidden

                        rounded-xl border

                        border-emerald-200
                        bg-emerald-50

                        p-4

                        dark:border-emerald-500/15
                        dark:bg-emerald-500/[0.045]
                    "
                >

                    <Coins
                        size={85}
                        strokeWidth={1}
                        aria-hidden="true"
                        className="
                            pointer-events-none

                            absolute -bottom-4 -right-2

                            rotate-[-15deg]

                            text-emerald-500/[0.07]
                        "
                    />

                    <p
                        className="
                            relative font-mono text-[10px]

                            uppercase tracking-widest

                            text-emerald-700
                            dark:text-emerald-400
                        "
                    >
                        Initial Balance
                    </p>

                    <div
                        className="
                            relative mt-1

                            text-2xl font-extrabold

                            tabular-nums

                            text-emerald-700
                            dark:text-emerald-300
                        "
                    >
                        100 000

                        <span className="ml-1.5 text-sm">
                            UZS
                        </span>
                    </div>

                </div>

            </section>


            {/* Menu requirements */}

            <section className="space-y-3">

                <SectionTitle number="02">
                    Bankomat menyusi
                </SectionTitle>

                <div className="space-y-1.5">

                    {MENU_ITEMS.map((item, index) => (
                        <div
                            key={item}
                            className="
                                flex items-center gap-3

                                rounded-lg border

                                border-slate-200/80
                                bg-slate-50

                                px-3 py-2.5

                                dark:border-white/[0.05]
                                dark:bg-white/[0.025]
                            "
                        >

                            <span
                                className="
                                    flex h-6 w-6

                                    shrink-0 items-center
                                    justify-center

                                    rounded-md

                                    bg-cyan-100

                                    font-mono text-[10px]

                                    font-semibold

                                    text-cyan-700

                                    dark:bg-cyan-500/10
                                    dark:text-cyan-400
                                "
                            >
                                {index + 1}
                            </span>

                            <span
                                className="
                                    text-xs

                                    text-slate-700
                                    dark:text-slate-300
                                "
                            >
                                {item}
                            </span>

                        </div>
                    ))}

                </div>

            </section>


            {/* Assignment requirements */}

            <section className="space-y-3">

                <SectionTitle number="03">
                    Bajarilishi kerak bo‘lgan talablar
                </SectionTitle>

                <ul className="space-y-2">

                    {REQUIREMENTS.map((item) => (
                        <li
                            key={item}
                            className="
                                flex items-start gap-2.5

                                text-sm leading-relaxed

                                text-slate-600
                                dark:text-slate-300
                            "
                        >

                            <CheckCircle2
                                size={16}
                                className="
                                    mt-0.5 shrink-0

                                    text-cyan-600
                                    dark:text-cyan-400
                                "
                            />

                            {item}

                        </li>
                    ))}

                </ul>

            </section>


            {/* Example output */}

            <section className="space-y-3">

                <SectionTitle number="04">
                    Natija namunasi
                </SectionTitle>

                <div
                    className="
                        overflow-hidden

                        rounded-xl border

                        border-slate-200

                        dark:border-[#263244]
                    "
                >

                    <div className={TOOLBAR_CLASS}>

                        <span
                            className="
                                inline-flex items-center gap-2

                                font-mono text-xs

                                text-slate-600
                                dark:text-slate-300
                            "
                        >
                            <Terminal
                                size={15}
                                className="text-emerald-500"
                            />

                            Terminal Output

                        </span>

                        <span className="font-mono text-[9px] text-slate-500">
                            EXAMPLE
                        </span>

                    </div>

                    <pre
                        className="
                            m-0 overflow-x-auto

                            bg-slate-50

                            p-4

                            font-mono text-xs
                            leading-7

                            text-emerald-700

                            dark:bg-[#080e17]
                            dark:text-emerald-400
                        "
                    >
                        {`Bankomat menyusi

1. Balansni tekshirish
2. Hisobni to'ldirish
3. Pul yechish
4. Chiqish

Tanlov: 1
Balans: 100000 so'm`}
                    </pre>

                </div>

            </section>

        </div>
    );
}


// =========================================================
// STARTER CODE PREVIEW
// =========================================================

function StarterCode({
    onCopy,
}) {
    return (
        <div className="space-y-3">

            <SectionTitle number="01">
                Boshlang‘ich kod
            </SectionTitle>

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Mentor tomonidan taqdim etilgan boshlang‘ich
                kod. Uni topshiriq talablariga mos ravishda
                davom ettiring.
            </p>

            <div
                className="
                    overflow-hidden

                    rounded-xl border

                    border-slate-200

                    dark:border-[#263244]
                "
            >

                <div className={TOOLBAR_CLASS}>

                    <span
                        className="
                            inline-flex items-center gap-2

                            font-mono text-xs

                            text-slate-600
                            dark:text-slate-300
                        "
                    >
                        <FileCode2
                            size={15}
                            className="text-cyan-500"
                        />

                        main.py
                    </span>

                    <IconButton
                        Icon={Copy}
                        label="Boshlang‘ich kodni nusxalash"
                        onClick={() => onCopy(STARTER_CODE)}
                    />

                </div>

                <pre
                    tabIndex={0}
                    aria-label="Boshlang‘ich kod"
                    className="
                        m-0 overflow-auto

                        bg-slate-50 p-4

                        font-mono text-xs

                        leading-6

                        text-slate-700

                        dark:bg-[#080e17]
                        dark:text-slate-300
                    "
                >
                    <code>{STARTER_CODE}</code>
                </pre>

            </div>

        </div>
    );
}


// =========================================================
// SUBMISSION RESULTS
// =========================================================

function SubmissionResults({
    attempts,
}) {
    if (!attempts.length) {
        return (
            <div
                className="
                    flex min-h-[260px]

                    flex-col items-center
                    justify-center

                    rounded-xl border
                    border-dashed border-slate-200

                    p-5 text-center

                    dark:border-white/[0.07]
                "
            >

                <div
                    className="
                        mb-3 flex h-14 w-14

                        items-center justify-center

                        rounded-xl

                        bg-slate-100

                        text-slate-500

                        dark:bg-white/[0.04]
                        dark:text-slate-400
                    "
                >
                    <History size={27} strokeWidth={1.6} />
                </div>

                <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                    Hali yechim yuborilmagan
                </h2>

                <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Yuborilgan yechimlaringiz va baholash
                    natijalari shu yerda ko‘rinadi.
                </p>

            </div>
        );
    }

    return (
        <div className="space-y-3">

            <div className="flex items-center justify-between gap-2">

                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Yuborilgan yechimlar
                </h2>

                <span className="text-xs text-slate-500">
                    {attempts.length} ta urinish
                </span>

            </div>

            {attempts.map((attempt) => (
                <details
                    key={attempt.id}
                    className="
                        group overflow-hidden

                        rounded-xl border

                        border-slate-200

                        bg-slate-50

                        dark:border-[#263244]
                        dark:bg-white/[0.025]
                    "
                >

                    <summary
                        className="
                            flex cursor-pointer list-none

                            items-center gap-3

                            p-3
                        "
                    >

                        <div
                            className="
                                flex h-10 w-10

                                shrink-0 items-center
                                justify-center

                                rounded-lg

                                bg-cyan-100

                                text-cyan-700

                                dark:bg-cyan-500/10
                                dark:text-cyan-400
                            "
                        >
                            <FileCode2 size={19} />
                        </div>

                        <div className="min-w-0 flex-1">

                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                {attempt.number}-urinish
                            </h3>

                            <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                                {attempt.date}
                            </p>

                        </div>

                        <span
                            className="
                                rounded-md

                                bg-amber-100

                                px-2 py-1

                                text-[10px]

                                text-amber-700

                                dark:bg-amber-500/10
                                dark:text-amber-400
                            "
                        >
                            Demo yuborilgan
                        </span>

                        <ChevronRight
                            size={16}
                            className="
                                shrink-0 text-slate-400

                                transition-transform

                                group-open:rotate-90
                            "
                        />

                    </summary>

                    <div
                        className="
                            space-y-2

                            border-t border-slate-200

                            p-3

                            dark:border-[#263244]
                        "
                    >

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Ushbu yechim faqat demo tarixida
                            saqlangan. Mentor bahosi mavjud emas.
                        </p>

                        <pre
                            className="
                                max-h-[300px] overflow-auto

                                rounded-lg

                                bg-white p-3

                                font-mono text-xs
                                leading-6

                                text-slate-700

                                dark:bg-[#080e17]
                                dark:text-slate-300
                            "
                        >
                            <code>{attempt.code}</code>
                        </pre>

                    </div>

                </details>
            ))}

        </div>
    );
}


// =========================================================
// LEFT CONTENT PANEL
// =========================================================

function ContentPanel({
    activeTab,
    onTabChange,
    attempts,
    onCopy,
}) {
    return (
        <section
            className={`
                ${PANEL_CLASS}

                flex min-h-[420px] flex-col

                lg:h-full lg:min-h-0
            `}
        >

            {/* Tabs */}

            <div
                role="group"
                aria-label="Topshiriq bo‘limlari"
                className="
                    flex shrink-0

                    overflow-x-auto

                    border-b border-slate-200

                    bg-slate-50

                    px-1.5

                    dark:border-[#263244]
                    dark:bg-[#151e2c]
                "
            >

                {TABS.map(({ id, label, Icon }) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={activeTab === id}
                        onClick={() => onTabChange(id)}
                        className={`
                            relative flex min-h-[46px]

                            shrink-0 items-center gap-1.5

                            whitespace-nowrap

                            px-2.5

                            text-xs font-medium

                            transition-colors

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-inset
                            focus-visible:ring-cyan-500

                            ${
                                activeTab === id
                                    ? `
                                        bg-cyan-50/80

                                        text-cyan-700

                                        dark:bg-cyan-500/[0.055]
                                        dark:text-cyan-400
                                    `
                                    : `
                                        text-slate-500

                                        hover:text-slate-900

                                        dark:text-slate-400
                                        dark:hover:text-slate-100
                                    `
                            }
                        `}
                    >

                        <Icon size={15} />

                        {label}

                        {id === "results" &&
                            attempts.length > 0 && (
                                <span
                                    className="
                                        rounded-md

                                        bg-cyan-100

                                        px-1.5 py-0.5

                                        font-mono text-[9px]

                                        text-cyan-700

                                        dark:bg-cyan-500/15
                                        dark:text-cyan-300
                                    "
                                >
                                    {attempts.length}
                                </span>
                            )}

                        {activeTab === id && (
                            <span
                                aria-hidden="true"
                                className="
                                    absolute inset-x-0 bottom-0

                                    h-[2px]

                                    bg-cyan-500
                                "
                            />
                        )}

                    </button>
                ))}

            </div>


            {/* Independent scroll area */}

            <div
                className="
                    min-h-0 min-w-0 flex-1

                    overflow-auto

                    p-3.5 sm:p-4

                    lg:overscroll-contain
                "
            >

                {activeTab === "description" && (
                    <AssignmentDescription />
                )}

                {activeTab === "starter" && (
                    <StarterCode onCopy={onCopy} />
                )}

                {activeTab === "results" && (
                    <SubmissionResults
                        attempts={attempts}
                    />
                )}

            </div>


            {/* Content footer */}

            <div
                className="
                    flex shrink-0 items-center

                    justify-between gap-2

                    border-t border-slate-200

                    px-3 py-2

                    font-mono text-[9px]

                    text-slate-500

                    dark:border-[#263244]
                    dark:text-slate-400
                "
            >
                <span>MISSION BRIEFING</span>

                <span>002 / PYTHON</span>
            </div>

        </section>
    );
}


// =========================================================
// RESIZABLE PANEL DIVIDER
// =========================================================

function ResizeDivider({
    value,
    onChange,
    containerRef,
}) {

    const updateWidth = (clientX) => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        const rect = container.getBoundingClientRect();

        if (!rect.width) {
            return;
        }

        const percentage =
            ((clientX - rect.left) / rect.width) * 100;

        onChange(
            Math.min(
                60,
                Math.max(30, percentage)
            )
        );
    };

    return (
        <div
            role="separator"
            aria-label="Panellar kengligini o‘zgartirish"
            aria-orientation="vertical"
            aria-valuemin={30}
            aria-valuemax={60}
            aria-valuenow={Math.round(value)}
            tabIndex={0}
            onPointerDown={(event) => {
                if (event.button !== 0) {
                    return;
                }

                event.preventDefault();

                event.currentTarget.setPointerCapture(
                    event.pointerId
                );
            }}
            onPointerMove={(event) => {
                if (
                    event.currentTarget.hasPointerCapture(
                        event.pointerId
                    )
                ) {
                    updateWidth(event.clientX);
                }
            }}
            onPointerUp={(event) => {
                if (
                    event.currentTarget.hasPointerCapture(
                        event.pointerId
                    )
                ) {
                    event.currentTarget.releasePointerCapture(
                        event.pointerId
                    );
                }
            }}
            onDoubleClick={() => onChange(44)}
            onKeyDown={(event) => {
                if (
                    event.key === "ArrowLeft" ||
                    event.key === "ArrowRight"
                ) {
                    event.preventDefault();

                    onChange(
                        Math.min(
                            60,
                            Math.max(
                                30,
                                value +
                                    (
                                        event.key === "ArrowRight"
                                            ? 2
                                            : -2
                                    )
                            )
                        )
                    );
                }
            }}
            title="Surib kenglikni o‘zgartiring. Ikki marta bosib tiklang."
            className="
                group relative hidden

                h-full cursor-col-resize

                touch-none select-none

                items-center justify-center

                rounded-md

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-cyan-500

                lg:flex
            "
        >

            <div
                aria-hidden="true"
                className="
                    h-full w-px

                    bg-slate-300

                    transition-colors

                    group-hover:bg-cyan-500

                    dark:bg-[#344256]
                "
            />

            <div
                aria-hidden="true"
                className="
                    absolute flex h-10 w-3

                    items-center justify-center

                    rounded-md border

                    border-slate-300

                    bg-slate-100

                    text-slate-400

                    transition-colors

                    group-hover:border-cyan-500
                    group-hover:text-cyan-500

                    dark:border-[#344256]
                    dark:bg-[#1b2737]
                "
            >
                <GripVertical size={12} />
            </div>

        </div>
    );
}


// =========================================================
// EDITOR PANEL
// =========================================================

function EditorPanel({
    code,
    savedCode,
    attempts,
    focusMode,

    onChange,
    onCopy,
    onSave,
    onSubmit,
    onToggleFocus,
}) {
    const editorRef = useRef(null);

    const gutterRef = useRef(null);

    const [fontSize, setFontSize] = useState(14);

    const [cursor, setCursor] = useState({
        line: 1,
        column: 1,
    });

    const dirty = code !== savedCode;

    const lineCount =
        code.split("\n").length;

    const remaining =
        Math.max(0, 3 - attempts.length);


    // =====================================================
    // CURSOR POSITION
    // =====================================================

    const updateCursor = (element) => {
        const position =
            element.selectionStart;

        const beforeCursor =
            element.value.slice(0, position);

        const lines =
            beforeCursor.split("\n");

        setCursor({
            line: lines.length,

            column:
                lines[lines.length - 1].length + 1,
        });
    };


    // =====================================================
    // EDITOR SHORTCUTS
    // =====================================================

    const handleKeyDown = (event) => {

        // Ctrl + S / Cmd + S

        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "s"
        ) {
            event.preventDefault();

            onSave();

            return;
        }

        // Shift + Tab remains available for focus navigation.

        if (
            event.key !== "Tab" ||
            event.shiftKey ||
            event.ctrlKey ||
            event.metaKey
        ) {
            return;
        }

        event.preventDefault();

        const element = editorRef.current;

        if (!element) {
            return;
        }

        const start = element.selectionStart;
        const end = element.selectionEnd;

        const updated =
            code.slice(0, start) +
            "    " +
            code.slice(end);

        onChange(updated);

        window.requestAnimationFrame(() => {
            if (!editorRef.current) {
                return;
            }

            editorRef.current.setSelectionRange(
                start + 4,
                start + 4
            );

            updateCursor(editorRef.current);
        });
    };


    return (
        <section
            className={`
                ${PANEL_CLASS}

                flex min-h-[480px] flex-col

                lg:h-full lg:min-h-0
            `}
        >

            {/* =============================================
                EDITOR TOOLBAR
            ============================================= */}

            <div className={TOOLBAR_CLASS}>

                <div className="flex min-w-0 items-center gap-2.5">

                    {/* IDE window indicators */}

                    <div
                        aria-hidden="true"
                        className="hidden shrink-0 gap-1 sm:flex"
                    >
                        <span className="h-2 w-2 rounded-full bg-red-400" />

                        <span className="h-2 w-2 rounded-full bg-amber-400" />

                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    </div>

                    <span
                        className="
                            hidden h-5 w-px

                            bg-slate-200

                            dark:bg-[#2b394d]

                            sm:block
                        "
                    />

                    {/* Active file */}

                    <div
                        className="
                            flex min-w-0 items-center gap-2

                            rounded-md border

                            border-slate-200

                            bg-white

                            px-2.5 py-1.5

                            dark:border-[#2b394d]
                            dark:bg-[#111925]
                        "
                    >

                        <FileCode2
                            size={16}
                            className="
                                shrink-0

                                text-amber-600
                                dark:text-amber-400
                            "
                        />

                        <span
                            className="
                                truncate

                                font-mono text-xs font-medium

                                text-slate-800

                                dark:text-slate-100
                            "
                        >
                            main.py
                        </span>

                        {dirty && (
                            <span
                                title="Saqlanmagan o‘zgarishlar"
                                className="h-2 w-2 rounded-full bg-amber-400"
                            />
                        )}

                    </div>

                </div>


                {/* Editor controls */}

                <div className="flex items-center gap-0.5">

                    <IconButton
                        Icon={Minus}
                        label="Shriftni kichraytirish"
                        disabled={fontSize <= 11}
                        onClick={() =>
                            setFontSize((size) =>
                                Math.max(11, size - 1)
                            )
                        }
                    />

                    <span className="w-5 text-center font-mono text-[10px] text-slate-500">
                        {fontSize}
                    </span>

                    <IconButton
                        Icon={Plus}
                        label="Shriftni kattalashtirish"
                        disabled={fontSize >= 20}
                        onClick={() =>
                            setFontSize((size) =>
                                Math.min(20, size + 1)
                            )
                        }
                    />

                    <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-[#2b394d]" />

                    <IconButton
                        Icon={Copy}
                        label="Kodni nusxalash"
                        onClick={() => onCopy(code)}
                    />

                    <IconButton
                        Icon={
                            focusMode
                                ? Minimize2
                                : Maximize2
                        }
                        label={
                            focusMode
                                ? "Focus Mode'dan chiqish"
                                : "Focus Mode"
                        }
                        onClick={onToggleFocus}
                    />

                </div>

            </div>


            {/* =============================================
                CODE EDITING AREA
            ============================================= */}

            <div
                className="
                    relative flex

                    h-[380px] min-h-0

                    flex-1 overflow-hidden

                    bg-[#f8fafc]

                    dark:bg-[#0b111b]

                    lg:h-auto
                "
                style={{
                    fontSize: `${fontSize}px`,
                    lineHeight: "26px",
                }}
            >

                {/* Line numbers */}

                <div
                    ref={gutterRef}
                    aria-hidden="true"
                    className="
                        w-12 shrink-0

                        select-none overflow-hidden

                        border-r border-slate-200/80

                        bg-slate-100/70

                        py-4 pr-3

                        text-right font-mono

                        tabular-nums text-slate-400

                        dark:border-white/[0.04]
                        dark:bg-[#0d1520]
                        dark:text-slate-600
                    "
                >

                    {Array.from(
                        { length: lineCount },
                        (_, index) => (
                            <div
                                key={index}
                                style={{
                                    height: "26px",
                                }}
                                className={
                                    cursor.line === index + 1
                                        ? "font-semibold text-cyan-600 dark:text-cyan-400"
                                        : ""
                                }
                            >
                                {index + 1}
                            </div>
                        )
                    )}

                </div>


                {/* Editable source */}

                <textarea
                    ref={editorRef}
                    value={code}
                    aria-label="Python kod muharriri"
                    spellCheck={false}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    wrap="off"

                    onChange={(event) => {
                        onChange(event.target.value);

                        updateCursor(event.target);
                    }}

                    onSelect={(event) =>
                        updateCursor(event.currentTarget)
                    }

                    onKeyDown={handleKeyDown}

                    onScroll={(event) => {
                        if (gutterRef.current) {
                            gutterRef.current.scrollTop =
                                event.currentTarget.scrollTop;
                        }
                    }}

                    className="
                        block h-full w-full min-w-0

                        flex-1 resize-none

                        overflow-auto

                        border-0 bg-transparent

                        px-4 py-4

                        font-mono

                        text-slate-800

                        caret-cyan-500

                        outline-none

                        dark:text-[#c9d9ed]

                        selection:bg-cyan-500/20
                    "

                    style={{
                        fontSize: `${fontSize}px`,
                        lineHeight: "26px",
                        tabSize: 4,
                    }}
                />

            </div>


            {/* =============================================
                IDE STATUS BAR
            ============================================= */}

            <div
                className="
                    flex shrink-0 flex-wrap

                    items-center justify-between gap-2

                    border-y border-slate-200

                    bg-slate-50

                    px-3 py-2

                    font-mono text-[10px]

                    text-slate-500

                    dark:border-[#263244]
                    dark:bg-[#101925]
                    dark:text-slate-400
                "
            >

                <span
                    role="status"
                    className={`
                        inline-flex items-center gap-1.5

                        ${
                            dirty
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-emerald-700 dark:text-emerald-400"
                        }
                    `}
                >
                    {dirty ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    ) : (
                        <Check size={13} />
                    )}

                    {dirty
                        ? "Unsaved"
                        : "Demo saved"}

                </span>

                <div className="flex flex-wrap items-center gap-3">

                    <span>
                        Ln {cursor.line}, Col {cursor.column}
                    </span>

                    <span>Spaces: 4</span>

                    <span>UTF-8</span>

                    <span className="text-cyan-600 dark:text-cyan-400">
                        Python
                    </span>

                </div>

            </div>


            {/* =============================================
                SUBMISSION ACTIONS
            ============================================= */}

            <div
                className="
                    shrink-0

                    space-y-2.5

                    bg-white p-3

                    dark:bg-[#111925]
                "
            >

                <div
                    className="
                        flex flex-wrap items-center

                        justify-between gap-2

                        text-[11px]

                        text-slate-500
                        dark:text-slate-400
                    "
                >

                    <span className="inline-flex items-center gap-1.5">

                        <ShieldCheck
                            size={15}
                            className="text-emerald-500"
                        />

                        Private Workspace

                    </span>

                    <div className="flex items-center gap-2">

                        {/* Attempt indicators */}

                        <div
                            aria-hidden="true"
                            className="flex gap-1"
                        >

                            {[0, 1, 2].map((index) => (
                                <span
                                    key={index}
                                    className={`
                                        h-1.5 w-4 rounded-full

                                        ${
                                            index < attempts.length
                                                ? "bg-amber-500"
                                                : "bg-emerald-500/60"
                                        }
                                    `}
                                />
                            ))}

                        </div>

                        {remaining} ta urinish qoldi

                    </div>

                </div>


                {/* Action buttons */}

                <div className="flex flex-wrap gap-2">

                    <button
                        type="button"
                        onClick={onSave}
                        disabled={!dirty}
                        className={`${BUTTON_CLASS} flex-1`}
                    >
                        <Save size={16} />

                        Saqlash
                    </button>

                    <button
                        type="button"
                        onClick={onSubmit}
                        disabled={
                            remaining === 0 ||
                            dirty ||
                            !code.trim()
                        }
                        className="
                            inline-flex min-h-[38px]

                            flex-[1.4] items-center
                            justify-center gap-2

                            rounded-lg border

                            border-emerald-600

                            bg-gradient-to-r
                            from-emerald-600
                            to-teal-600

                            px-3 py-2

                            text-xs font-semibold

                            text-white

                            shadow-sm shadow-emerald-500/10

                            transition-colors

                            hover:brightness-110

                            disabled:cursor-not-allowed
                            disabled:opacity-40

                            focus-visible:ring-2
                            focus-visible:ring-emerald-500
                        "
                    >
                        <Send size={16} />

                        Yechimni yuborish

                        <ArrowUpRight
                            size={14}
                            className="ml-auto hidden sm:block"
                        />

                    </button>

                </div>

                {dirty && (
                    <p className="text-[10px] text-amber-600 dark:text-amber-400">
                        Yuborishdan oldin kodingizni saqlang.
                    </p>
                )}

            </div>

        </section>
    );
}


// =========================================================
// MAIN DEMO PAGE
// =========================================================

function AssignmentDetailDemo() {
    const gridRef = useRef(null);

    const [activeTab, setActiveTab] =
        useState("description");

    const [leftWidth, setLeftWidth] =
        useState(44);

    const [focusMode, setFocusMode] =
        useState(false);

    const [code, setCode] =
        useState(STARTER_CODE);

    const [savedCode, setSavedCode] =
        useState(STARTER_CODE);

    const [attempts, setAttempts] =
        useState([]);

    const [message, setMessage] =
        useState("");


    // =====================================================
    // FOCUS MODE
    // =====================================================

    useEffect(() => {
        if (!focusMode) {
            return undefined;
        }

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setFocusMode(false);
            }
        };

        window.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {
            document.body.style.overflow =
                previousOverflow;

            window.removeEventListener(
                "keydown",
                handleEscape
            );
        };

    }, [focusMode]);


    // =====================================================
    // NOTIFICATION MESSAGE
    // =====================================================

    useEffect(() => {
        if (!message) {
            return undefined;
        }

        const timeout = window.setTimeout(() => {
            setMessage("");
        }, 3000);

        return () => window.clearTimeout(timeout);

    }, [message]);


    // =====================================================
    // UNSAVED DRAFT WARNING
    // =====================================================

    useEffect(() => {
        if (code === savedCode) {
            return undefined;
        }

        const handleBeforeUnload = (event) => {
            event.preventDefault();

            event.returnValue = "";
        };

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () => {
            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );
        };

    }, [code, savedCode]);


    // =====================================================
    // COPY
    // =====================================================

    const handleCopy = async (value) => {
        try {
            await navigator.clipboard.writeText(value);

            setMessage("Kod nusxalandi.");

        } catch {
            setMessage(
                "Kodni nusxalab bo‘lmadi. Qo‘lda nusxalang."
            );
        }
    };


    // =====================================================
    // DEMO SAVE
    // =====================================================

    const handleSave = () => {
        setSavedCode(code);

        setMessage(
            "Qoralama demo holatida saqlandi."
        );
    };


    // =====================================================
    // DEMO SUBMIT
    // =====================================================

    const handleSubmit = () => {
        if (
            attempts.length >= 3 ||
            code !== savedCode ||
            !code.trim()
        ) {
            return;
        }

        const confirmed = window.confirm(
            "Yechimni demo natijalariga qo‘shasizmi? Backendga yuborilmaydi."
        );

        if (!confirmed) {
            return;
        }

        setAttempts((current) => {
            if (current.length >= 3) {
                return current;
            }

            return [
                {
                    id: current.length + 1,

                    number: current.length + 1,

                    code,

                    date: new Intl.DateTimeFormat(
                        "uz-UZ",
                        {
                            dateStyle: "medium",
                            timeStyle: "short",
                            timeZone: "Asia/Tashkent",
                        }
                    ).format(new Date()),
                },

                ...current,
            ];
        });

        setActiveTab("results");

        setMessage(
            "Yechim demo natijalariga qo‘shildi."
        );
    };


    // =====================================================
    // TOGGLE FOCUS
    // =====================================================

    const toggleFocus = () => {
        setFocusMode((current) => !current);
    };


    // =====================================================
    // PAGE RENDER
    // =====================================================

    return (
        <main
            className={`
                min-w-0

                ${
                    focusMode
                        ? `
                            fixed inset-0 z-[9999]

                            overflow-auto

                            bg-slate-100

                            p-2 sm:p-3

                            dark:bg-[#080e17]
                        `
                        : `
                            relative z-10

                            mx-auto w-full

                            max-w-[1800px]

                            px-2 py-2

                            sm:px-4 sm:py-3
                        `
                }
            `}
        >

            <div className="space-y-2.5">

                {/* Compact header */}

                <DemoHeader
                    focusMode={focusMode}
                    onToggleFocus={toggleFocus}
                />


                {/* =========================================
                    RESIZABLE IDE WORKSPACE
                ========================================= */}

                <div
                    ref={gridRef}
                    style={{
                        "--left-width": `${leftWidth}%`,
                    }}
                    className={`
                        grid grid-cols-1

                        gap-2.5

                        lg:gap-0

                        lg:grid-cols-[minmax(0,var(--left-width))_12px_minmax(0,1fr)]

                        lg:min-h-[480px]

                        ${
                            focusMode
                                ? "lg:h-[calc(100vh-165px)]"
                                : "lg:h-[calc(100vh-245px)]"
                        }
                    `}
                >

                    {/* LEFT PANEL */}

                    <ContentPanel
                        activeTab={activeTab}
                        onTabChange={setActiveTab}
                        attempts={attempts}
                        onCopy={handleCopy}
                    />


                    {/* RESIZABLE DIVIDER */}

                    <ResizeDivider
                        value={leftWidth}
                        onChange={setLeftWidth}
                        containerRef={gridRef}
                    />


                    {/* RIGHT PANEL */}

                    <EditorPanel
                        code={code}
                        savedCode={savedCode}
                        attempts={attempts}
                        focusMode={focusMode}

                        onChange={setCode}
                        onCopy={handleCopy}
                        onSave={handleSave}
                        onSubmit={handleSubmit}
                        onToggleFocus={toggleFocus}
                    />

                </div>


                {/* Global IDE footer */}

                <div
                    className="
                        flex flex-wrap

                        items-center justify-between gap-2

                        px-1

                        font-mono text-[10px]

                        text-slate-500
                        dark:text-slate-400
                    "
                >

                    <span className="inline-flex items-center gap-1.5">

                        <Terminal size={13} />

                        FSOCIETY CODE LAB / DEMO

                    </span>

                    <span>
                        Ctrl + S — Saqlash
                        {" · "}
                        Esc — Focus Mode'dan chiqish
                    </span>

                </div>

            </div>


            {/* =============================================
                DEMO FEEDBACK TOAST
            ============================================= */}

            {message && (
                <div
                    role="status"
                    className="
                        fixed bottom-5 right-4

                        z-[10000]

                        flex max-w-[calc(100vw-32px)]

                        items-center gap-2.5

                        rounded-xl border

                        border-slate-200

                        bg-white

                        px-4 py-3

                        text-xs font-medium

                        text-slate-700

                        shadow-xl

                        dark:border-[#344256]
                        dark:bg-[#172333]
                        dark:text-slate-200
                    "
                >

                    <Terminal
                        size={19}
                        className="
                            shrink-0 text-cyan-600

                            dark:text-cyan-400
                        "
                    />

                    {message}

                </div>
            )}

        </main>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default AssignmentDetailDemo;
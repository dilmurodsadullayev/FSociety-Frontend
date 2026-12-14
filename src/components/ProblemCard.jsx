
// src/components/ProblemCard.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import { Bug } from "lucide-react";

import { limitText } from "../utils/limitText";


// =========================================================
// PROBLEM CARD COMPONENTS
// =========================================================

import ProblemCardHeader
    from "./problem-card/ProblemCardHeader";

import ProblemCardPriority
    from "./problem-card/ProblemCardPriority";

import ProblemCardStack
    from "./problem-card/ProblemCardStack";

import ProblemCardFooter
    from "./problem-card/ProblemCardFooter";


// =========================================================
// CONFIGURATION AND HELPERS
// =========================================================

import {
    PROBLEM_CARD_LIMITS,
    PROBLEM_CARD_STYLES,
    getProblemCardStatusConfig,
} from "./problem-card/problemCardConfig";

import {
    normalizeProblemCardData,
} from "./problem-card/problemCardHelpers";


// =========================================================
// PROBLEM TICKET LABEL
// =========================================================

const ProblemTicketLabel = memo(({
    id = null,
}) => {

    const hasId =
        id !== null &&
        id !== undefined &&
        String(id).trim() !== "";

    return (
        <div
            className="
                mb-2 flex w-full min-w-0

                flex-wrap items-center
                justify-between gap-1.5
            "
        >

            {/* TICKET TYPE */}

            <span
                className="
                    inline-flex min-h-6

                    items-center justify-center gap-1.5

                    rounded-md
                    border border-cyan-200/80

                    bg-cyan-50/80

                    px-1.5 py-0.5

                    font-mono text-[9px]
                    font-bold uppercase

                    tracking-wider

                    text-cyan-700

                    dark:border-cyan-400/15
                    dark:bg-cyan-400/[0.07]
                    dark:text-cyan-300
                "
            >
                <Bug
                    size={12}
                    strokeWidth={1.9}
                    aria-hidden="true"
                    className="shrink-0"
                />

                Problem ticket
            </span>


            {/* TICKET ID */}

            {hasId && (
                <span
                    title={`Muammo ID: ${id}`}

                    className="
                        max-w-[120px] min-w-0

                        truncate

                        rounded-md

                        bg-slate-100

                        px-1.5 py-1

                        font-mono text-[10px]
                        font-bold tabular-nums

                        text-slate-500

                        dark:bg-white/[0.04]
                        dark:text-slate-400
                    "
                >
                    #{id}
                </span>
            )}

        </div>
    );
});

ProblemTicketLabel.displayName =
    "ProblemTicketLabel";


// =========================================================
// PROBLEM TITLE
// =========================================================

const ProblemCardTitle = memo(({
    title = "Nomsiz muammo",
    hasValidId = false,
}) => {

    const safeTitle =
        typeof title === "string" && title.trim()

            ? title.trim()

            : "Nomsiz muammo";

    return (
        <h3
            title={safeTitle}

            className={`
                mb-2.5 min-w-0

                line-clamp-2

                break-words
                [overflow-wrap:anywhere]

                font-display
                text-base font-black

                leading-snug
                tracking-tight

                text-slate-900

                transition-colors duration-200

                sm:text-[17px]

                dark:text-white

                motion-reduce:transition-none

                ${
                    hasValidId
                        ? `
                            group-hover:text-cyan-800

                            dark:group-hover:text-cyan-300
                        `
                        : ""
                }
            `}
        >
            {limitText(
                safeTitle,
                PROBLEM_CARD_LIMITS.titleLength
            )}
        </h3>
    );
});

ProblemCardTitle.displayName =
    "ProblemCardTitle";


// =========================================================
// PROBLEM CARD BACKGROUND
// =========================================================

const ProblemCardBackground = memo(({
    statusConfig,
}) => (
    <div
        aria-hidden="true"

        className="
            pointer-events-none
            absolute inset-0

            overflow-hidden
        "
    >

        {/* CYAN AMBIENT GLOW */}

        <div
            className="
                absolute -left-20 -top-24

                h-44 w-44 rounded-full

                bg-cyan-500/[0.035]

                blur-[60px]

                transition-colors duration-300

                group-hover:bg-cyan-500/[0.07]

                dark:bg-cyan-400/[0.045]
                dark:group-hover:bg-cyan-400/[0.08]

                motion-reduce:transition-none
            "
        />


        {/* INDIGO AMBIENT GLOW */}

        <div
            className="
                absolute -bottom-24 -right-20

                h-44 w-44 rounded-full

                bg-indigo-500/[0.035]

                blur-[60px]

                transition-colors duration-300

                group-hover:bg-indigo-500/[0.07]

                dark:bg-indigo-400/[0.045]
                dark:group-hover:bg-indigo-400/[0.08]

                motion-reduce:transition-none
            "
        />


        {/* DECORATIVE GRID */}

        <div
            className="
                absolute right-0 top-0

                h-24 w-28

                opacity-25

                dark:opacity-35
            "

            style={{
                backgroundImage: `
                    linear-gradient(
                        to right,
                        rgba(129,140,248,0.12) 1px,
                        transparent 1px
                    ),
                    linear-gradient(
                        to bottom,
                        rgba(129,140,248,0.12) 1px,
                        transparent 1px
                    )
                `,

                backgroundSize: "15px 15px",

                maskImage:
                    "linear-gradient(to bottom left, black, transparent)",

                WebkitMaskImage:
                    "linear-gradient(to bottom left, black, transparent)",
            }}
        />


        {/* STATUS ACCENT LINE */}

        <div
            className={`
                absolute inset-x-0 top-0

                h-[2px]

                bg-gradient-to-r

                ${statusConfig.line}
            `}
        />

    </div>
));

ProblemCardBackground.displayName =
    "ProblemCardBackground";


// =========================================================
// FSOCIETY — COMPACT PROBLEM CARD
// =========================================================
//
// Supported interfaces:
//
// <ProblemCard problem={problem} />
//
// <ProblemCard
//     id={1}
//     name="Example"
//     username="developer"
// />
//
// Preserved:
// - Data normalization
// - Existing legacy props
// - Author information
// - Status configuration
// - Urgent problems
// - Deadline
// - FCoin reward
// - Programming languages
// - Technologies
// - Statistics
// - Detail navigation
//
// =========================================================

const ProblemCard = ({

    // NEW CONTRACT

    problem = null,


    // LEGACY PROPS

    id,

    username,
    firstName,
    lastName,
    image,

    name,

    views,

    languages,
    technologies,

    createdAt,

    star,
    responseCount,

    isSolved,
    status,

    isUrgent,
    deadline,
    offeredCoins,

}) => {

    // =====================================================
    // NORMALIZE BACKEND / LEGACY DATA
    // =====================================================

    const data = normalizeProblemCardData(
        problem,
        {
            id,

            username,
            firstName,
            lastName,
            image,

            name,

            views,

            languages,
            technologies,

            createdAt,

            star,
            responseCount,

            isSolved,
            status,

            isUrgent,
            deadline,
            offeredCoins,
        }
    );


    // =====================================================
    // STATUS CONFIGURATION
    // =====================================================

    const statusConfig =
        getProblemCardStatusConfig(
            data.status,
            data.solved
        );


    // =====================================================
    // DETAIL NAVIGATION
    // =====================================================

    const hasValidId =
        Boolean(data.hasValidId);

    const CardRoot = hasValidId
        ? Link
        : "div";

    const cardRootProps = hasValidId
        ? {
            to: data.detailPath,

            "aria-label":
                `${data.title} muammosi tafsilotlarini ko‘rish`,
        }
        : {};


    // =====================================================
    // CARD CLASSES
    //
    // The previous fixed 380px minimum height is removed.
    //
    // Existing shared style configuration is preserved.
    // =====================================================

    const cardClassName = `
        ${PROBLEM_CARD_STYLES.outer}

        ${
            hasValidId
                ? "cursor-pointer"
                : `
                    cursor-default

                    opacity-90

                    hover:translate-y-0
                `
        }

        motion-reduce:transform-none
        motion-reduce:transition-none
    `;


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <article
            className="
                h-full w-full min-w-0
            "
        >

            <CardRoot
                {...cardRootProps}

                className={cardClassName}
            >

                {/* ======================================== */}
                {/* BACKGROUND AND STATUS ACCENT             */}
                {/* ======================================== */}

                <ProblemCardBackground
                    statusConfig={statusConfig}
                />


                {/* ======================================== */}
                {/* MAIN CARD CONTENT                        */}
                {/* ======================================== */}

                <div
                    className={`
                        ${PROBLEM_CARD_STYLES.body}

                        relative z-10
                    `}
                >

                    {/* ==================================== */}
                    {/* AUTHOR AND STATUS                    */}
                    {/* ==================================== */}

                    <ProblemCardHeader
                        author={data.author}

                        status={data.status}

                        isSolved={data.solved}

                        statusConfig={statusConfig}
                    />


                    {/* ==================================== */}
                    {/* TICKET LABEL AND ID                  */}
                    {/* ==================================== */}

                    <ProblemTicketLabel
                        id={data.id}
                    />


                    {/* ==================================== */}
                    {/* PROBLEM TITLE                        */}
                    {/* ==================================== */}

                    <ProblemCardTitle
                        title={data.title}

                        hasValidId={hasValidId}
                    />


                    {/* ==================================== */}
                    {/* PRIORITY / FCOIN / DEADLINE           */}
                    {/* ==================================== */}

                    <ProblemCardPriority
                        priority={data.priority}
                    />


                    {/* ==================================== */}
                    {/* LANGUAGES AND TECHNOLOGIES           */}
                    {/* ==================================== */}

                    <ProblemCardStack
                        languages={data.languages}

                        technologies={
                            data.technologies
                        }
                    />


                    {/* ==================================== */}
                    {/* FLEXIBLE FOOTER SPACING              */}
                    {/* ==================================== */}

                    <div
                        aria-hidden="true"

                        className="
                            min-h-2 flex-1
                        "
                    />


                    {/* ==================================== */}
                    {/* STATISTICS AND ACTION                */}
                    {/* ==================================== */}

                    <ProblemCardFooter
                        stats={data.stats}

                        ctaText={data.ctaText}

                        hasValidId={hasValidId}

                        status={data.status}

                        isSolved={data.solved}

                        statusConfig={statusConfig}
                    />

                </div>

            </CardRoot>

        </article>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemCard);

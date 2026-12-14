
// src/components/users/users-card/UserCardSkills.jsx

import React, { memo } from "react";

import { Code2 } from "lucide-react";

import {
    getUserSkills,
    getUserSkillColor,
} from "./userCardHelpers";


// =========================================================
// CONFIGURATION
// =========================================================

const MAX_VISIBLE_SKILLS = 3;


// =========================================================
// NORMALIZE SKILLS
// =========================================================
//
// Remove empty and duplicate skill names.
//
// Preserve the original order and display names.
//
// =========================================================

const normalizeSkills = (values) => {

    if (!Array.isArray(values)) {
        return [];
    }

    const seen = new Set();

    return values
        .filter(
            (skill) =>
                typeof skill === "string" &&
                skill.trim()
        )

        .map(
            (skill) => skill.trim()
        )

        .filter((skill) => {

            const key = skill.toLowerCase();

            if (seen.has(key)) {
                return false;
            }

            seen.add(key);

            return true;
        });
};


// =========================================================
// SKILL CHIP
// =========================================================

const SkillChip = memo(({ skill }) => (

    <span
        title={skill}

        className={`
            inline-flex min-h-6 min-w-0
            max-w-[40%] items-center

            rounded-md border

            px-1.5 py-1

            text-[10px] font-semibold
            leading-none

            transition-colors
            duration-200

            motion-reduce:transition-none

            ${getUserSkillColor(skill)}
        `}
    >
        <span className="truncate">
            {skill}
        </span>
    </span>
));

SkillChip.displayName = "SkillChip";


// =========================================================
// EXTRA SKILLS
// =========================================================

const ExtraSkills = memo(({ skills }) => {

    if (!skills.length) {
        return null;
    }

    return (
        <span
            title={skills.join(", ")}

            aria-label={
                `Yana ${skills.length} ta ko‘nikma: ` +
                skills.join(", ")
            }

            className="
                inline-flex min-h-6
                shrink-0 items-center
                justify-center

                rounded-md border
                border-slate-200

                bg-slate-50

                px-1.5 py-1

                text-[10px]
                font-bold leading-none
                tabular-nums

                text-slate-600

                dark:border-white/[0.09]
                dark:bg-white/[0.05]
                dark:text-slate-300
            "
        >
            +{skills.length}
        </span>
    );
});

ExtraSkills.displayName = "ExtraSkills";


// =========================================================
// EMPTY SKILLS STATE
// =========================================================

const EmptySkills = memo(() => (

    <div
        className="
            flex min-h-6 min-w-0
            items-center gap-1.5

            text-[10px]
            font-medium

            text-slate-500

            dark:text-slate-400
        "
    >
        <Code2
            size={13}
            strokeWidth={1.8}
            aria-hidden="true"

            className="
                shrink-0
                text-slate-400

                dark:text-slate-500
            "
        />

        <span className="truncate">
            Ko‘nikmalar qo‘shilmagan
        </span>
    </div>
));

EmptySkills.displayName = "EmptySkills";


// =========================================================
// FSOCIETY — COMPACT USER CARD SKILLS
// =========================================================

const UserCardSkills = ({ user }) => {

    // =====================================================
    // SKILLS DATA
    // =====================================================

    const skills = normalizeSkills(
        getUserSkills(user)
    );

    const visibleSkills = skills.slice(
        0,
        MAX_VISIBLE_SKILLS
    );

    const hiddenSkills = skills.slice(
        MAX_VISIBLE_SKILLS
    );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section

            aria-label="Dasturlash ko‘nikmalari"

            className="
                min-w-0

                border-t
                border-slate-200/80

                pt-2

                dark:border-white/[0.07]
            "
        >

            {/* ACCESSIBLE SECTION TITLE */}

            <h4 className="sr-only">
                Ko‘nikmalar
            </h4>


            {/* EMPTY STATE */}

            {!visibleSkills.length ? (

                <EmptySkills />

            ) : (

                <div
                    className="
                        flex min-h-6 min-w-0
                        items-center gap-1
                    "
                >

                    {/* VISIBLE SKILLS */}

                    {visibleSkills.map(
                        (skill) => (

                            <SkillChip

                                key={skill.toLowerCase()}

                                skill={skill}
                            />
                        )
                    )}


                    {/* REMAINING SKILLS */}

                    <ExtraSkills
                        skills={hiddenSkills}
                    />

                </div>
            )}
        </section>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(UserCardSkills);

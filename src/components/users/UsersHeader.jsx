
// src/components/users/UsersHeader.jsx

import React, { memo } from "react";

import {
    UsersRound,
    Code2,
} from "lucide-react";


// =========================================================
// COMMUNITY HEADER
// =========================================================

const UsersHeader = ({
    totalUsersCount = 0,
    isLoading = false,
}) => {

    const parsedCount = Number(totalUsersCount);

    const safeCount = Number.isFinite(parsedCount)
        ? Math.max(0, Math.floor(parsedCount))
        : 0;

    return (
        <header
            className="
                relative isolate mb-4 overflow-hidden
                rounded-2xl
                border border-slate-200/90
                bg-white/95
                px-4 py-4
                shadow-[0_8px_30px_rgba(15,23,42,0.04)]
                backdrop-blur-xl

                sm:mb-5 sm:px-5
                lg:px-6

                dark:border-white/[0.09]
                dark:bg-[#0b1220]/95
                dark:shadow-[0_10px_30px_rgba(0,0,0,0.15)]
            "
        >
            {/* AMBIENT BACKGROUND */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    -right-20 -top-32
                    h-64 w-64 rounded-full
                    bg-indigo-500/[0.07]
                    blur-[75px]
                    dark:bg-indigo-500/[0.12]
                "
            />

            {/* MAIN CONTENT */}

            <div
                className="
                    relative flex flex-col gap-4
                    sm:flex-row sm:items-center
                    sm:justify-between
                "
            >
                {/* TITLE SECTION */}

                <div className="flex min-w-0 items-center gap-3 sm:gap-4">

                    {/* COMMUNITY ICON */}

                    <div
                        className="
                            relative flex h-12 w-12
                            shrink-0 items-center justify-center
                            rounded-xl

                            border border-indigo-200
                            bg-indigo-50
                            text-indigo-600

                            sm:h-14 sm:w-14

                            dark:border-indigo-400/20
                            dark:bg-indigo-500/[0.12]
                            dark:text-indigo-300
                        "
                    >
                        <UsersRound
                            size={26}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    {/* TITLE AND DESCRIPTION */}

                    <div className="min-w-0">

                        {/* EYEBROW */}

                        <div
                            className="
                                mb-1 flex items-center gap-1.5
                                font-mono text-[9px]
                                font-bold uppercase
                                tracking-[0.15em]
                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            <Code2
                                size={12}
                                aria-hidden="true"
                                className="
                                    text-indigo-600
                                    dark:text-cyan-400
                                "
                            />

                            FSOCIETY / COMMUNITY
                        </div>

                        {/* PAGE TITLE */}

                        <h1
                            className="
                                text-xl font-black
                                leading-tight tracking-tight
                                text-slate-900

                                sm:text-2xl
                                lg:text-3xl

                                dark:text-white
                            "
                        >
                            Bizning{" "}

                            <span
                                className="
                                    bg-gradient-to-r
                                    from-cyan-600
                                    via-indigo-600
                                    to-violet-600

                                    bg-clip-text
                                    text-transparent

                                    dark:from-cyan-300
                                    dark:via-indigo-300
                                    dark:to-violet-300
                                "
                            >
                                hamjamiyat
                            </span>
                        </h1>

                        {/* DESCRIPTION */}

                        <p
                            className="
                                mt-1 text-xs
                                leading-relaxed
                                text-slate-600

                                sm:text-sm

                                dark:text-slate-400
                            "
                        >
                            Bilim ulashing. Hamkorlik qiling.
                            Birgalikda rivojlaning.
                        </p>
                    </div>
                </div>

                {/* COMMUNITY STATISTICS */}

                <div
                    aria-busy={isLoading}
                    className="
                        flex shrink-0 items-center gap-3
                        rounded-xl
                        border border-slate-200
                        bg-slate-50/80

                        px-4 py-2.5

                        sm:min-w-[165px]

                        dark:border-white/[0.09]
                        dark:bg-white/[0.035]
                    "
                >
                    <div
                        className="
                            flex h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-lg

                            border border-cyan-200/80
                            bg-cyan-50
                            text-cyan-600

                            dark:border-cyan-400/15
                            dark:bg-cyan-400/[0.08]
                            dark:text-cyan-300
                        "
                    >
                        <UsersRound
                            size={19}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="min-w-0">

                        {isLoading ? (
                            <div
                                role="status"
                                aria-label="Hamjamiyat yuklanmoqda"
                                className="
                                    mb-1.5 h-5 w-12
                                    animate-pulse rounded
                                    bg-slate-200
                                    dark:bg-white/10
                                    motion-reduce:animate-none
                                "
                            />
                        ) : (
                            <div
                                className="
                                    text-xl font-black
                                    leading-none tabular-nums
                                    text-slate-900
                                    dark:text-white
                                "
                            >
                                {safeCount.toLocaleString("uz-UZ")}
                            </div>
                        )}

                        <div
                            className="
                                mt-1 text-[10px]
                                font-semibold
                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            Jami a’zolar
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default memo(UsersHeader);

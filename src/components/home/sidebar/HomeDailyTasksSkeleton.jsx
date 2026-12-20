import React from "react";


// =========================================================
// HOME DAILY TASKS SKELETON
// =========================================================

export default function HomeDailyTasksSkeleton() {
    return (
        <div
            role="status"
            className="
                mt-3
                rounded-3xl
                border
                border-cyan-500/20
                bg-[#f9fbff]
                p-5
                dark:bg-[#0d1117]
                sm:mt-4
            "
        >

            <span className="sr-only">
                Bugungi topshiriqlar yuklanmoqda…
            </span>


            {/* SKELETON CONTENT */}

            <div
                aria-hidden="true"
                className="
                    space-y-4
                    motion-safe:animate-pulse
                "
            >

                {/* HEADER */}

                <div className="flex items-center gap-2">

                    <div
                        className="
                            h-8 w-8
                            rounded-xl
                            bg-cyan-500/20
                        "
                    />

                    <div
                        className="
                            h-4 w-2/3
                            rounded
                            bg-slate-400/20
                        "
                    />

                </div>


                {/* PLAN INFORMATION */}

                <div
                    className="
                        space-y-2
                        border-t
                        border-slate-400/20
                        pt-4
                    "
                >

                    <div
                        className="
                            h-5 w-3/4
                            rounded
                            bg-slate-400/20
                        "
                    />

                    <div
                        className="
                            h-3 w-1/3
                            rounded
                            bg-slate-400/20
                        "
                    />

                </div>


                {/* PROGRESS BAR */}

                <div
                    className="
                        h-2 w-full
                        rounded-full
                        bg-slate-400/20
                    "
                />


                {/* STATUS BADGE */}

                <div
                    className="
                        h-6 w-1/2
                        rounded-lg
                        bg-slate-400/20
                    "
                />


                {/* NEXT TASK */}

                <div
                    className="
                        h-4 w-5/6
                        rounded
                        bg-slate-400/20
                    "
                />


                {/* ACTION BUTTON */}

                <div
                    className="
                        h-11
                        rounded-xl
                        bg-cyan-500/20
                    "
                />


                {/* ALL TASKS LINK */}

                <div
                    className="
                        mx-auto
                        h-4 w-1/2
                        rounded
                        bg-slate-400/20
                    "
                />

            </div>

        </div>
    );
}
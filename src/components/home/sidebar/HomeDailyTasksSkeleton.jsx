import React from "react";


// =========================================================
// HOME DAILY TASKS SKELETON
// =========================================================

export default function HomeDailyTasksSkeleton({
    mentor = false,
}) {
    const block = `
        rounded-lg

        bg-slate-200

        dark:bg-white/10
    `;

    return (
        <div
            role="status"
            className="mt-3"
        >
            <span className="sr-only">
                Rejalar yuklanmoqda…
            </span>

            <div
                aria-hidden="true"
                className="
                    space-y-3

                    motion-safe:animate-pulse
                "
            >
                {/* ===================================== */}
                {/* MENTOR SKELETON                       */}
                {/* ===================================== */}

                {mentor ? (
                    <>
                        {/* Total plans */}

                        <div
                            className={`
                                ${block}
                                h-4
                                w-1/2
                            `}
                        />

                        {/* First plan */}

                        <div
                            className={`
                                ${block}
                                h-16
                            `}
                        />

                        {/* Second plan */}

                        <div
                            className={`
                                ${block}
                                h-16
                            `}
                        />
                    </>
                ) : (
                    <>
                        {/* ================================= */}
                        {/* STUDENT PLAN INFORMATION          */}
                        {/* ================================= */}

                        <div
                            className="
                                flex
                                items-center
                                gap-3
                            "
                        >
                            <div
                                className="
                                    flex-1
                                    space-y-2
                                "
                            >
                                {/* Plan title */}

                                <div
                                    className={`
                                        ${block}
                                        h-5
                                        w-3/4
                                    `}
                                />

                                {/* Mentor */}

                                <div
                                    className={`
                                        ${block}
                                        h-4
                                        w-2/3
                                    `}
                                />

                                {/* Task count */}

                                <div
                                    className={`
                                        ${block}
                                        h-3
                                        w-1/2
                                    `}
                                />
                            </div>


                            {/* Circular progress */}

                            <div
                                className="
                                    h-16
                                    w-16

                                    rounded-full

                                    border-[5px]
                                    border-slate-200

                                    dark:border-white/10
                                "
                            />
                        </div>


                        {/* ================================= */}
                        {/* NEXT TASK SKELETON                */}
                        {/* ================================= */}

                        <div
                            className={`
                                ${block}
                                h-24
                            `}
                        />
                    </>
                )}


                {/* ===================================== */}
                {/* ACTION BUTTON SKELETON                */}
                {/* ===================================== */}

                <div
                    className="
                        h-11

                        rounded-xl

                        bg-indigo-500/15
                    "
                />
            </div>
        </div>
    );
}
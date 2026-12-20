import React, {
    useEffect,
    useState,
} from "react";

import {
    useSelector,
} from "react-redux";

import UserService from "../../../services/user";


// =========================================================
// STUDENT AVATAR
// =========================================================

function Avatar({ user }) {

    const [broken, setBroken] = useState(false);

    const src = [
        user.image_url,
        user.image,
        user.avatar_url,
        user.avatar,
    ].find(
        value =>
            typeof value === "string" &&
            /^(https?:\/\/|\/(?![/\\]))/i.test(value)
    );

    return src && !broken ? (

        <img
            className="
                h-8
                w-8
                rounded-full
                object-cover
            "
            src={src}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
        />

    ) : (

        <span
            aria-hidden="true"
            className="
                grid
                h-8
                w-8
                place-items-center
                rounded-full
                bg-cyan-500/15
            "
        >
            {user.username.slice(0, 1).toUpperCase()}
        </span>

    );
}


// =========================================================
// DAILY STUDENT PICKER
// =========================================================

export default function DailyStudentPicker({
    selected,
    onChange,
}) {

    const owner = useSelector(
        state => state.mentorDailyTasks.ownerId
    );


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [query, setQuery] = useState("");

    const [page, setPage] = useState(1);

    const [attempt, setAttempt] = useState(0);

    const [result, setResult] = useState(null);


    // =====================================================
    // NORMALIZE SEARCH
    // =====================================================

    const search = query
        .trim()
        .replace(/^@/, "")
        .trim();

    const key = JSON.stringify([
        owner,
        search,
        page,
        attempt,
    ]);

    const current =
        result?.key === key
            ? result
            : null;


    // =====================================================
    // SEARCH STUDENTS
    // =====================================================

    useEffect(() => {

        if (!owner || !search) {
            return;
        }

        let active = true;

        const timer = setTimeout(async () => {

            try {

                const data = await UserService.getUsers(
                    page,
                    8,
                    search,
                    "Reyting"
                );

                if (!active) {
                    return;
                }


                // =========================================
                // FILTER AND DEDUPLICATE STUDENTS
                // =========================================

                const users = new Map();

                for (
                    const user of
                    Array.isArray(data)
                        ? data
                        : data.results
                ) {

                    const id = Number(
                        user?.id ?? user?.pk
                    );

                    if (
                        !Number.isSafeInteger(id) ||
                        id < 1 ||
                        String(id) === owner ||
                        user.is_active === false ||
                        !user.username
                    ) {
                        continue;
                    }

                    users.set(id, {
                        ...user,
                        id,
                    });
                }


                // =========================================
                // SAVE SEARCH RESULTS
                // =========================================

                setResult({
                    key,
                    users: [...users.values()],
                    next: Boolean(data.next),
                });

            } catch {

                if (active) {

                    setResult({
                        key,
                        failed: true,
                    });
                }
            }

        }, 350);


        // =================================================
        // CLEANUP
        // =================================================

        return () => {

            active = false;

            clearTimeout(timer);
        };

    }, [
        owner,
        search,
        page,
        key,
    ]);


    // =====================================================
    // TOGGLE STUDENT
    // =====================================================

    function toggle(user) {

        onChange(previous =>

            previous.some(
                item => item.id === user.id
            )

                ? previous.filter(
                    item => item.id !== user.id
                )

                : [
                    ...previous,
                    user,
                ]
        );
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div
            className="
                space-y-3
                rounded-xl
                border
                border-cyan-500/30
                p-4
            "
        >

            {/* ========================================= */}
            {/* SELECTED STUDENTS                         */}
            {/* ========================================= */}

            <strong>
                Tanlanganlar ({selected.length})
            </strong>

            <div
                className="
                    flex
                    flex-wrap
                    gap-2
                "
            >

                {selected.map(user => (

                    <button
                        key={user.id}
                        type="button"
                        onClick={() => toggle(user)}
                        aria-label={
                            `@${user.username} tanlovdan chiqarish`
                        }
                        className="
                            rounded-full
                            bg-cyan-500/15
                            px-3
                            py-1
                        "
                    >
                        @{user.username} ×
                    </button>

                ))}

            </div>


            {/* ========================================= */}
            {/* SEARCH INPUT                              */}
            {/* ========================================= */}

            <label className="block">

                Username orqali qidirish

                <input
                    type="search"
                    value={query}
                    maxLength={150}
                    placeholder="@username"
                    className="
                        mt-1
                        w-full
                        rounded-xl
                        border
                        border-slate-400
                        bg-transparent
                        p-3
                    "
                    onKeyDown={event => {

                        if (event.key === "Enter") {
                            event.preventDefault();
                        }
                    }}
                    onChange={event => {

                        setQuery(event.target.value);

                        setPage(1);
                    }}
                />

            </label>


            {/* ========================================= */}
            {/* LOADING STATE                             */}
            {/* ========================================= */}

            {search && !current && (

                <p role="status">
                    Qidirilmoqda…
                </p>

            )}


            {/* ========================================= */}
            {/* ERROR STATE                               */}
            {/* ========================================= */}

            {search && current?.failed && (

                <p role="alert">

                    Qidiruvda xato.{" "}

                    <button
                        type="button"
                        className="underline"
                        onClick={() =>
                            setAttempt(
                                previous => previous + 1
                            )
                        }
                    >
                        Qayta urinish
                    </button>

                </p>

            )}


            {/* ========================================= */}
            {/* SEARCH RESULTS                            */}
            {/* ========================================= */}

            {search && current?.users && (

                <>

                    {!current.users.length && (

                        <p>
                            Bu sahifada mos o‘quvchi topilmadi.
                        </p>

                    )}


                    <div
                        className="
                            grid
                            gap-2
                            sm:grid-cols-2
                        "
                    >

                        {current.users.map(user => (

                            <label
                                key={user.id}
                                className="
                                    flex
                                    cursor-pointer
                                    items-center
                                    gap-2
                                    rounded-xl
                                    bg-slate-500/10
                                    p-3
                                "
                            >

                                <input
                                    type="checkbox"
                                    aria-label={
                                        `@${user.username}`
                                    }
                                    checked={
                                        selected.some(
                                            item =>
                                                item.id === user.id
                                        )
                                    }
                                    onChange={() =>
                                        toggle(user)
                                    }
                                />

                                <Avatar user={user} />

                                <span className="break-all">
                                    @{user.username}
                                </span>

                            </label>

                        ))}

                    </div>


                    {/* ================================= */}
                    {/* PAGINATION                        */}
                    {/* ================================= */}

                    {(page > 1 || current.next) && (

                        <div
                            className="
                                flex
                                justify-between
                            "
                        >

                            <button
                                type="button"
                                disabled={page === 1}
                                onClick={() =>
                                    setPage(page - 1)
                                }
                            >
                                Oldingi
                            </button>

                            <span>
                                {page}
                            </span>

                            <button
                                type="button"
                                disabled={!current.next}
                                onClick={() =>
                                    setPage(page + 1)
                                }
                            >
                                Keyingi
                            </button>

                        </div>

                    )}

                </>

            )}

        </div>
    );
}
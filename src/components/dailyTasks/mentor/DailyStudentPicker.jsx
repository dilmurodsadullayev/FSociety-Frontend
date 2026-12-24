import React, {
    useEffect,
    useState,
} from "react";

import { useSelector } from "react-redux";

import {
    Search,
    X,
    Users,
    UserMinus,
} from "lucide-react";

import UserService from "../../../services/user";


// =========================================================
// SHARED STYLES
// =========================================================

const grid = `
    grid
    min-w-0
    grid-cols-1
    gap-2

    sm:grid-cols-2
`;

const btn = `
    inline-flex

    min-h-11

    items-center
    justify-center
    gap-1.5

    rounded-xl

    border
    border-slate-400/30

    px-3

    text-xs
    font-semibold

    hover:border-indigo-500

    focus-visible:ring-2
    focus-visible:ring-indigo-500

    disabled:opacity-40
`;

const muted = `
    text-xs

    text-slate-600
    dark:text-slate-300
`;


// =========================================================
// STUDENT AVATAR
// =========================================================

function Avatar({ user }) {
    const [failed, setFailed] = useState(null);

    // =====================================================
    // RESOLVE IMAGE SOURCE
    // =====================================================

    const src = [
        user.image_url,
        user.image,
        user.avatar_url,
        user.avatar,
    ].find(
        (value) =>
            typeof value === "string" &&
            /^(https?:\/\/|\/(?![/\\]))/i.test(value)
    );

    // =====================================================
    // FALLBACK INITIALS
    // =====================================================

    const initials =
        [
            user.first_name,
            user.last_name,
        ]
            .map(
                (value) => value?.trim()?.[0]
            )
            .join("") ||

        user.username?.[0] ||

        "?";

    // =====================================================
    // IMAGE AVATAR
    // =====================================================

    if (src && src !== failed) {
        return (
            <img
                src={src}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="
                    h-9
                    w-9
                    shrink-0

                    rounded-full

                    object-cover
                "
                onError={() => setFailed(src)}
            />
        );
    }

    // =====================================================
    // INITIALS AVATAR
    // =====================================================

    return (
        <span
            aria-hidden="true"
            className="
                grid

                h-9
                w-9
                shrink-0

                place-items-center

                rounded-full

                bg-indigo-500/10

                text-xs
                font-bold

                text-indigo-800
                dark:text-indigo-200
            "
        >
            {initials.toUpperCase()}
        </span>
    );
}


// =========================================================
// STUDENT INFORMATION
// =========================================================

function Student({ user }) {
    const name = [
        user.first_name,
        user.last_name,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <>
            {/* AVATAR */}

            <Avatar user={user} />

            {/* STUDENT INFORMATION */}

            <span
                className="
                    min-w-0
                    flex-1

                    text-left
                    text-sm

                    [overflow-wrap:anywhere]
                "
            >
                {/* FULL NAME */}

                {name && (
                    <strong className="block">
                        {name}
                    </strong>
                )}

                {/* USERNAME */}

                <span
                    className="
                        text-cyan-800
                        dark:text-cyan-200
                    "
                >
                    {user.username
                        ? `@${user.username}`
                        : `O‘quvchi №${user.id}`
                    }
                </span>
            </span>
        </>
    );
}


// =========================================================
// STUDENT SEARCH SKELETON
// =========================================================

function Skeleton() {
    return (
        <div
            role="status"
            className={grid}
        >
            <span className="sr-only">
                Qidirilmoqda…
            </span>

            {[1, 2, 3, 4].map((number) => (
                <div
                    key={number}
                    aria-hidden="true"
                    className="
                        flex
                        items-center
                        gap-2

                        rounded-xl

                        border
                        border-slate-400/20

                        p-2

                        motion-safe:animate-pulse
                    "
                >
                    {/* AVATAR SKELETON */}

                    <span
                        className="
                            h-9
                            w-9

                            rounded-full

                            bg-slate-400/20
                        "
                    />

                    {/* TEXT SKELETON */}

                    <div className="flex-1 space-y-2">
                        <div
                            className="
                                h-3
                                w-3/4

                                rounded

                                bg-slate-400/20
                            "
                        />

                        <div
                            className="
                                h-2
                                w-1/2

                                rounded

                                bg-slate-400/20
                            "
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}


// =========================================================
// DAILY STUDENT PICKER
// =========================================================

export default function DailyStudentPicker({
    selected = [],
    onChange,
}) {
    // =====================================================
    // CURRENT MENTOR
    // =====================================================

    const owner = useSelector(
        (state) => state.mentorDailyTasks.ownerId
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

    // =====================================================
    // SEARCH REQUEST KEY
    // =====================================================

    const key = JSON.stringify([
        owner,
        search,
        page,
        attempt,
    ]);

    // =====================================================
    // CURRENT SEARCH RESULTS
    // =====================================================

    const current =
        result?.key === key
            ? result
            : null;

    const rows = current?.users || [];

    // =====================================================
    // SELECTED STUDENT IDS
    // =====================================================

    const ids = new Set(
        selected.map(
            (user) => Number(user.id)
        )
    );

    // =====================================================
    // SELECT ALL STATE
    // =====================================================

    const all =
        rows.length > 0 &&
        rows.every(
            (user) => ids.has(user.id)
        );

    // =====================================================
    // FETCH STUDENTS
    // =====================================================

    useEffect(() => {
        if (!owner || !search) return;

        let active = true;

        // =================================================
        // DEBOUNCED SEARCH — 350 MS
        // =================================================

        const timer = setTimeout(
            async () => {
                try {
                    const data =
                        await UserService.getUsers(
                            page,

                            8,

                            search,

                            "Reyting"
                        );

                    if (!active) return;

                    // =====================================
                    // UNIQUE STUDENTS
                    // =====================================

                    const users = new Map();

                    const results = Array.isArray(data)
                        ? data
                        : data.results;

                    for (const user of results) {
                        const id = Number(
                            user?.id ?? user?.pk
                        );

                        // =================================
                        // INVALID STUDENT PROTECTION
                        // =================================

                        if (
                            !Number.isSafeInteger(id) ||

                            id < 1 ||

                            id === Number(owner) ||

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

                    // =====================================
                    // SAVE SEARCH RESULTS
                    // =====================================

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
            },

            350
        );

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
    // SINGLE AND MULTIPLE SELECTION
    // =====================================================

    function choose(users, checked) {
        onChange((previous) => {
            // =============================================
            // PRESERVE PREVIOUS SELECTION
            // =============================================

            const map = new Map(
                previous.map((user) => [
                    Number(user.id),

                    user,
                ])
            );

            // =============================================
            // ADD OR REMOVE STUDENTS
            // =============================================

            for (const user of users) {
                if (checked) {
                    map.set(
                        Number(user.id),

                        user
                    );

                } else {
                    map.delete(
                        Number(user.id)
                    );
                }
            }

            return [...map.values()];
        });
    }

    // =====================================================
    // CHANGE SEARCH QUERY
    // =====================================================

    function changeQuery(value) {
        setQuery(value);

        setPage(1);
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                min-w-0
                space-y-3

                rounded-2xl

                border
                border-slate-200

                bg-slate-50

                p-3

                text-slate-900

                dark:border-white/10
                dark:bg-slate-950/30
                dark:text-slate-100
            "
        >
            {/* ========================================= */}
            {/* SELECTED STUDENTS HEADER                  */}
            {/* ========================================= */}

            <div
                className="
                    flex
                    flex-wrap

                    items-center
                    justify-between
                    gap-1
                "
            >
                <strong
                    aria-live="polite"
                    className="
                        flex
                        items-center
                        gap-2

                        text-sm
                    "
                >
                    <Users
                        size={17}
                        className="
                            text-indigo-600
                            dark:text-indigo-300
                        "
                    />

                    Tanlanganlar ({selected.length})
                </strong>

                {/* CLEAR ALL SELECTIONS */}

                {!!selected.length && (
                    <button
                        type="button"
                        className="
                            min-h-11

                            text-xs
                            font-semibold

                            text-rose-700

                            hover:underline

                            dark:text-rose-300
                        "
                        onClick={() => onChange([])}
                    >
                        Tanlovni tozalash
                    </button>
                )}
            </div>

            {/* ========================================= */}
            {/* SELECTED STUDENT CARDS                    */}
            {/* ========================================= */}

            {!!selected.length && (
                <div
                    className={`
                        ${grid}

                        max-h-48

                        overflow-y-auto
                        overscroll-contain
                    `}
                >
                    {selected.map((user) => (
                        <button
                            key={user.id}
                            type="button"
                            onClick={() =>
                                choose([user], false)
                            }
                            aria-label={
                                (user.username || user.id) +
                                " tanlovdan chiqarish"
                            }
                            className="
                                group

                                flex
                                min-w-0

                                items-center
                                gap-2

                                rounded-xl

                                border
                                border-cyan-500/30

                                bg-cyan-500/10

                                p-2

                                hover:border-rose-400
                            "
                        >
                            {/* STUDENT INFORMATION */}

                            <Student user={user} />

                            {/* REMOVE STUDENT */}

                            <UserMinus
                                size={16}
                                className="
                                    shrink-0

                                    text-slate-500

                                    group-hover:text-rose-500

                                    dark:text-slate-300
                                "
                            />
                        </button>
                    ))}
                </div>
            )}

            {/* ========================================= */}
            {/* SEARCH INPUT                              */}
            {/* ========================================= */}

            <label
                className="
                    block

                    text-sm
                    font-medium
                "
            >
                Username orqali qidirish

                <span
                    className="
                        mt-1

                        flex
                        items-center
                        gap-2

                        rounded-xl

                        border
                        border-slate-300

                        bg-white

                        px-3

                        focus-within:ring-2
                        focus-within:ring-indigo-500

                        dark:border-white/15
                        dark:bg-slate-900
                    "
                >
                    {/* SEARCH ICON */}

                    <Search
                        size={17}
                        className="
                            shrink-0

                            text-slate-500
                            dark:text-slate-300
                        "
                    />

                    {/* SEARCH FIELD */}

                    <input
                        type="search"
                        value={query}
                        placeholder="@username"
                        maxLength={150}
                        autoComplete="off"
                        spellCheck={false}
                        className="
                            min-h-11
                            w-full
                            min-w-0

                            bg-transparent

                            text-base

                            outline-none

                            sm:text-sm
                        "
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                event.preventDefault();
                            }
                        }}
                        onChange={(event) =>
                            changeQuery(
                                event.target.value
                            )
                        }
                    />
                </span>
            </label>

            {/* ========================================= */}
            {/* SEARCH INSTRUCTION                        */}
            {/* ========================================= */}

            {!search && (
                <p className={muted}>
                    O‘quvchini topish uchun username yozing.
                    Tanlov qidiruv o‘zgarganda saqlanadi.
                </p>
            )}

            {/* ========================================= */}
            {/* SKELETON LOADING                          */}
            {/* ========================================= */}

            {search && owner && !current && (
                <Skeleton />
            )}

            {/* ========================================= */}
            {/* SEARCH ERROR                              */}
            {/* ========================================= */}

            {search && current?.failed && (
                <div
                    role="alert"
                    className="
                        flex
                        flex-wrap

                        items-center
                        justify-between
                        gap-2

                        text-rose-700
                        dark:text-rose-300
                    "
                >
                    Qidiruvda xato.

                    <button
                        type="button"
                        className={btn}
                        onClick={() =>
                            setAttempt(
                                (value) => value + 1
                            )
                        }
                    >
                        Qayta urinish
                    </button>
                </div>
            )}

            {/* ========================================= */}
            {/* SEARCH RESULTS                            */}
            {/* ========================================= */}

            {search && current?.users && (
                <>
                    {/* ================================= */}
                    {/* SEARCH ACTIONS                    */}
                    {/* ================================= */}

                    <div
                        className="
                            flex
                            flex-wrap

                            items-center
                            justify-between
                            gap-2
                        "
                    >
                        {/* SELECT ALL ON CURRENT PAGE */}

                        {rows.length > 1 ? (
                            <button
                                type="button"
                                className={btn}
                                onClick={() =>
                                    choose(rows, !all)
                                }
                            >
                                {all
                                    ? "Shu sahifadagi tanlovni bekor qilish"

                                    : `Shu sahifadagi barchani tanlash (${rows.length})`
                                }
                            </button>
                        ) : (
                            <span
                                role="status"
                                className={muted}
                            >
                                {rows.length
                                    ? "1 ta natija"

                                    : "Bu sahifada mos o‘quvchi topilmadi."
                                }
                            </span>
                        )}

                        {/* CLEAR SEARCH */}

                        <button
                            type="button"
                            className={btn}
                            onClick={() =>
                                changeQuery("")
                            }
                        >
                            <X size={15} />

                            Qidiruvni tozalash
                        </button>
                    </div>

                    {/* ================================= */}
                    {/* STUDENT RESULT CARDS              */}
                    {/* ================================= */}

                    <div className={grid}>
                        {rows.map((user) => {
                            const checked = ids.has(
                                user.id
                            );

                            return (
                                <label
                                    key={user.id}
                                    className={`
                                        flex
                                        min-w-0

                                        cursor-pointer

                                        items-center
                                        gap-2

                                        rounded-xl

                                        border

                                        p-2

                                        focus-within:ring-2
                                        focus-within:ring-indigo-500

                                        ${
                                            checked
                                                ? `
                                                    border-indigo-500
                                                    bg-indigo-500/10
                                                `
                                                : `
                                                    border-slate-200

                                                    bg-white

                                                    hover:border-indigo-400

                                                    dark:border-white/10
                                                    dark:bg-slate-900
                                                `
                                        }
                                    `}
                                >
                                    {/* CHECKBOX */}

                                    <input
                                        type="checkbox"
                                        aria-label={`@${user.username}`}
                                        checked={checked}
                                        className="
                                            h-5
                                            w-5
                                            shrink-0

                                            accent-indigo-600
                                        "
                                        onChange={(event) =>
                                            choose(
                                                [user],

                                                event.target.checked
                                            )
                                        }
                                    />

                                    {/* STUDENT INFORMATION */}

                                    <Student user={user} />
                                </label>
                            );
                        })}
                    </div>

                    {/* ================================= */}
                    {/* PAGINATION                        */}
                    {/* ================================= */}

                    {(page > 1 || current.next) && (
                        <nav
                            aria-label="O‘quvchilar sahifalari"
                            className="
                                flex
                                flex-wrap

                                items-center
                                justify-between
                                gap-1
                            "
                        >
                            {/* PREVIOUS PAGE */}

                            <button
                                type="button"
                                className={btn}
                                disabled={page === 1}
                                onClick={() =>
                                    setPage(page - 1)
                                }
                            >
                                Oldingi
                            </button>

                            {/* CURRENT PAGE */}

                            <span>{page}</span>

                            {/* NEXT PAGE */}

                            <button
                                type="button"
                                className={btn}
                                disabled={!current.next}
                                onClick={() =>
                                    setPage(page + 1)
                                }
                            >
                                Keyingi
                            </button>
                        </nav>
                    )}
                </>
            )}
        </div>
    );
}
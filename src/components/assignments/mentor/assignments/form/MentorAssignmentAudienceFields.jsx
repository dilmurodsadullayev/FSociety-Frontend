
// src/components/assignments/mentor/assignments/form/MentorAssignmentAudienceFields.jsx

import React, {
    memo,
    useId,
    useMemo,
    useState,
} from "react";

import {
    AlertCircle,
    Check,
    ChevronLeft,
    ChevronRight,
    Globe,
    GraduationCap,
    Info,
    Loader2,
    RefreshCw,
    Search,
    ShieldCheck,
    UserRound,
    Users,
    X,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT AUDIENCE FIELDS
// =========================================================
//
// Features:
//
// - All users audience
// - Selected students audience
// - Student search
// - Multiple student selection
// - Selected student chips
// - Server-side pagination support
// - Local search fallback
// - Loading / error / empty states
// - Current mentor exclusion
// - Duplicate selection prevention
// - Controlled form state
// - Responsive layout
// - Dark / light mode
//
// No direct API requests.
//
// =========================================================


// =========================================================
// CONSTANTS
// =========================================================

const AUDIENCE = Object.freeze({

    ALL: "all",

    SELECTED: "selected",

});


const PANEL_CLASS = `
    min-w-0

    rounded-2xl border

    border-slate-200/90
    bg-white/95

    p-3 shadow-sm

    sm:p-5

    dark:border-white/[0.08]
    dark:bg-[#101720]/95
`;


const ACTION_CLASS = `
    inline-flex min-h-[34px]

    shrink-0 items-center
    justify-center gap-1.5

    rounded-lg border

    border-slate-200
    bg-slate-50

    px-2.5 py-1.5

    text-[11px] font-semibold

    text-slate-600

    transition-colors

    hover:border-cyan-300
    hover:text-cyan-700

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:border-white/[0.08]
    dark:bg-white/[0.03]
    dark:text-slate-400

    dark:hover:text-cyan-300

    motion-reduce:transition-none
`;


const AUDIENCE_OPTIONS = [

    {
        value: AUDIENCE.ALL,

        icon: Globe,

        title: "Barcha foydalanuvchilar",

        description:
            "Topshiriq barcha mos FSociety " +
            "foydalanuvchilari uchun ochiladi.",
    },

    {
        value: AUDIENCE.SELECTED,

        icon: GraduationCap,

        title: "Tanlangan o‘quvchilar",

        description:
            "Topshiriq faqat siz tanlagan " +
            "o‘quvchilarga taqdim etiladi.",
    },

];


// =========================================================
// HELPERS
// =========================================================

const getFieldError = (error) => {

    if (typeof error === "string") {
        return error;
    }

    if (Array.isArray(error)) {
        return error
            .map(getFieldError)
            .filter(Boolean)
            .join(" ");
    }

    if (typeof error?.message === "string") {
        return error.message;
    }

    return "";
};


const getStudentId = (student) => {

    const value =
        student &&
        typeof student === "object"

            ? student.id ?? student.pk

            : student;

    if (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value > 0
    ) {
        return String(value);
    }

    if (
        typeof value === "string" &&
        /^[1-9]\d*$/.test(value.trim())
    ) {
        return value.trim();
    }

    return null;
};


const toApiId = (id) => {

    const number = Number(id);

    return Number.isSafeInteger(number)
        ? number
        : id;
};


const normalizeStudentIds = (students) => {

    if (!Array.isArray(students)) {
        return [];
    }

    return Array.from(

        new Set(

            students
                .map(getStudentId)
                .filter(Boolean)
        )
    );
};


const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";


const getStudentName = (student) => {

    const fullName = [

        normalizeText(
            student?.first_name
        ),

        normalizeText(
            student?.last_name
        ),

    ]
        .filter(Boolean)
        .join(" ");

    return (
        fullName ||

        normalizeText(
            student?.full_name
        ) ||

        normalizeText(
            student?.username
        ) ||

        `O‘quvchi #${getStudentId(student) ?? "?"}`
    );
};


const getStudentImage = (student) => {

    const image = [

        student?.image_url,
        student?.image,
        student?.avatar_url,
        student?.avatar,

    ].find(
        (value) =>
            typeof value === "string" &&
            value.trim()
    );

    if (!image) {
        return "";
    }

    const value = image.trim();

    // Only allow HTTP(S) or same-origin relative images.

    if (
        /^https?:\/\//i.test(value) ||
        (
            value.startsWith("/") &&
            !value.startsWith("//") &&
            !value.startsWith("/\\")
        )
    ) {
        return value;
    }

    return "";
};


const isEligibleStudent = (
    student,
    mentorId
) => {

    if (
        !student ||
        typeof student !== "object"
    ) {
        return false;
    }

    const studentId =
        getStudentId(student);

    if (!studentId) {
        return false;
    }

    if (
        mentorId &&
        studentId === mentorId
    ) {
        return false;
    }

    if (student.is_active === false) {
        return false;
    }

    return true;
};


// =========================================================
// STUDENT AVATAR
// =========================================================

const StudentAvatar = memo(
    function StudentAvatar({
        student,
    }) {

        const imageUrl =
            getStudentImage(student);

        const [failedUrl, setFailedUrl] =
            useState(null);

        const name =
            getStudentName(student);

        const initials =
            name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map(
                    (part) =>
                        Array.from(part)[0]
                )
                .join("")
                .toUpperCase();

        const hasImage =
            Boolean(imageUrl) &&
            failedUrl !== imageUrl;

        return (
            <div
                className="
                    relative

                    flex h-10 w-10 shrink-0

                    items-center justify-center

                    overflow-hidden rounded-full

                    bg-cyan-100

                    text-xs font-bold
                    text-cyan-700

                    dark:bg-cyan-400/10
                    dark:text-cyan-300
                "
            >

                {
                    hasImage

                        ? (
                            <img
                                src={imageUrl}
                                alt=""

                                loading="lazy"
                                decoding="async"

                                onError={() =>
                                    setFailedUrl(imageUrl)
                                }

                                className="
                                    h-full w-full

                                    object-cover
                                "
                            />
                        )

                        : (
                            initials || (
                                <UserRound size={17}/>
                            )
                        )
                }

            </div>
        );
    }
);


// =========================================================
// AUDIENCE OPTION
// =========================================================

const AudienceOption = memo(
    function AudienceOption({

        option,

        name,

        selected = false,
        disabled = false,

        onChange,

    }) {

        const Icon =
            option.icon;

        return (
            <label
                className={`
                    relative

                    flex min-w-0

                    items-start gap-3

                    rounded-xl border

                    p-3

                    transition-colors

                    focus-within:ring-2
                    focus-within:ring-cyan-500

                    motion-reduce:transition-none

                    ${
                        disabled
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer"
                    }

                    ${
                        selected

                            ? `
                                border-cyan-300
                                bg-cyan-50/60

                                dark:border-cyan-400/30
                                dark:bg-cyan-400/[0.055]
                            `

                            : `
                                border-slate-200
                                bg-slate-50/50

                                hover:border-cyan-200

                                dark:border-white/[0.08]
                                dark:bg-white/[0.025]
                            `
                    }
                `}
            >

                <input
                    type="radio"

                    name={name}

                    value={option.value}

                    checked={selected}

                    disabled={disabled}

                    onChange={() =>
                        onChange?.(
                            option.value
                        )
                    }

                    className="sr-only"
                />


                {/* ICON */}

                <div
                    className={`
                        flex h-11 w-11 shrink-0

                        items-center justify-center

                        rounded-xl

                        ${
                            option.value === AUDIENCE.ALL

                                ? `
                                    bg-cyan-100
                                    text-cyan-700

                                    dark:bg-cyan-400/10
                                    dark:text-cyan-300
                                `

                                : `
                                    bg-violet-100
                                    text-violet-700

                                    dark:bg-violet-400/10
                                    dark:text-violet-300
                                `
                        }
                    `}
                >

                    <Icon
                        size={21}
                        strokeWidth={1.8}
                    />

                </div>


                {/* DESCRIPTION */}

                <div className="min-w-0 flex-1">

                    <p
                        className="
                            text-xs font-bold

                            text-slate-800

                            dark:text-slate-100
                        "
                    >
                        {option.title}
                    </p>

                    <p
                        className="
                            mt-1

                            text-[11px]
                            leading-relaxed

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        {option.description}
                    </p>

                </div>


                {/* RADIO INDICATOR */}

                <span
                    aria-hidden="true"

                    className={`
                        mt-0.5

                        flex h-5 w-5 shrink-0

                        items-center justify-center

                        rounded-full border

                        ${
                            selected
                                ? `
                                    border-cyan-600
                                    bg-cyan-600
                                `
                                : `
                                    border-slate-300

                                    dark:border-slate-600
                                `
                        }
                    `}
                >

                    {
                        selected && (
                            <Check
                                size={13}
                                strokeWidth={2.5}

                                className="text-white"
                            />
                        )
                    }

                </span>

            </label>
        );
    }
);


// =========================================================
// STUDENT OPTION
// =========================================================

const StudentOption = memo(
    function StudentOption({

        student,

        selected = false,
        disabled = false,

        onToggle,

    }) {

        const username =
            normalizeText(
                student?.username
            );

        return (
            <label
                className={`
                    relative

                    flex min-w-0

                    items-center gap-3

                    rounded-xl border

                    p-2.5

                    transition-colors

                    focus-within:ring-2
                    focus-within:ring-cyan-500

                    motion-reduce:transition-none

                    ${
                        disabled
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer"
                    }

                    ${
                        selected

                            ? `
                                border-cyan-300
                                bg-cyan-50/70

                                dark:border-cyan-400/25
                                dark:bg-cyan-400/[0.055]
                            `

                            : `
                                border-slate-200

                                hover:border-cyan-200
                                hover:bg-slate-50

                                dark:border-white/[0.08]
                                dark:hover:bg-white/[0.035]
                            `
                    }
                `}
            >

                <input
                    type="checkbox"

                    checked={selected}

                    disabled={disabled}

                    onChange={() =>
                        onToggle?.(
                            getStudentId(student)
                        )
                    }

                    className="sr-only"
                />

                <StudentAvatar
                    student={student}
                />

                <div className="min-w-0 flex-1">

                    <p
                        className="
                            truncate

                            text-xs font-semibold

                            text-slate-800

                            dark:text-slate-100
                        "
                    >
                        {getStudentName(student)}
                    </p>

                    {
                        username && (
                            <p
                                className="
                                    mt-0.5 truncate

                                    text-[11px]

                                    text-slate-500

                                    dark:text-slate-400
                                "
                            >
                                @{username}
                            </p>
                        )
                    }

                </div>

                <span
                    aria-hidden="true"

                    className={`
                        flex h-[19px] w-[19px]

                        shrink-0

                        items-center justify-center

                        rounded-md border

                        ${
                            selected

                                ? `
                                    border-cyan-600
                                    bg-cyan-600
                                `

                                : `
                                    border-slate-300

                                    dark:border-slate-600
                                `
                        }
                    `}
                >

                    {
                        selected && (
                            <Check
                                size={13}
                                strokeWidth={2.5}

                                className="text-white"
                            />
                        )
                    }

                </span>

            </label>
        );
    }
);


// =========================================================
// STUDENT LOADING SKELETON
// =========================================================

const StudentListSkeleton = memo(
    function StudentListSkeleton() {

        return (
            <div
                role="status"

                aria-label="O‘quvchilar yuklanmoqda"

                className="space-y-2"
            >

                {
                    Array.from(
                        { length: 4 },
                        (_, index) => (
                            <div
                                key={index}

                                className="
                                    flex items-center gap-3

                                    rounded-xl border

                                    border-slate-200

                                    p-3

                                    animate-pulse

                                    dark:border-white/[0.08]

                                    motion-reduce:animate-none
                                "
                            >

                                <div
                                    className="
                                        h-10 w-10 shrink-0

                                        rounded-full

                                        bg-slate-200

                                        dark:bg-white/[0.07]
                                    "
                                />

                                <div className="flex-1 space-y-2">

                                    <div
                                        className="
                                            h-3 w-2/5

                                            rounded

                                            bg-slate-200

                                            dark:bg-white/[0.07]
                                        "
                                    />

                                    <div
                                        className="
                                            h-2.5 w-1/4

                                            rounded

                                            bg-slate-100

                                            dark:bg-white/[0.045]
                                        "
                                    />

                                </div>

                                <div
                                    className="
                                        h-5 w-5

                                        rounded

                                        bg-slate-200

                                        dark:bg-white/[0.07]
                                    "
                                />

                            </div>
                        )
                    )
                }

            </div>
        );
    }
);


// =========================================================
// FIELD ERROR
// =========================================================

const FieldError = memo(
    function FieldError({
        id,
        error,
    }) {

        if (!error) {
            return null;
        }

        return (
            <div
                id={id}

                role="alert"

                className="
                    mt-2 flex items-start gap-2

                    text-[11px]
                    leading-relaxed

                    text-rose-600

                    dark:text-rose-400
                "
            >

                <AlertCircle
                    size={15}

                    className="mt-0.5 shrink-0"
                />

                <span>
                    {error}
                </span>

            </div>
        );
    }
);


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentAudienceFields = memo(
    function MentorAssignmentAudienceFields({

        values = {},
        errors = {},

        students = [],

        // Metadata for previously selected students.
        selectedStudents = [],

        currentUserId = null,

        onFieldChange,
        onFieldsChange,

        disabled = false,

        studentsLoading = false,
        studentsError = null,

        // Optional controlled server-side search.
        searchValue,
        onSearchChange,

        // Optional server-side pagination.
        page = 1,
        hasNextPage = false,
        hasPreviousPage = false,
        onPageChange,

        studentsCount = null,

        onRetry,

    }) {

        const fieldId = useId();

        const [localSearch, setLocalSearch] =
            useState("");


        // =================================================
        // SAFE VALUES
        // =================================================

        const isDisabled =
            disabled ||
            typeof onFieldChange !== "function";

        const audience =
            values?.audience === AUDIENCE.ALL

                ? AUDIENCE.ALL

                : AUDIENCE.SELECTED;

        const mentorId =
            getStudentId(currentUserId);

        const audienceError =
            getFieldError(
                errors?.audience
            );

        const selectedStudentsError =
            getFieldError(
                errors?.selected_students
            );


        // =================================================
        // SELECTED IDS
        // =================================================

        const selectedIds = useMemo(
            () =>
                normalizeStudentIds(
                    values?.selected_students
                ),

            [values?.selected_students]
        );


        const selectedIdSet = useMemo(
            () => new Set(selectedIds),

            [selectedIds]
        );


        // =================================================
        // SEARCH MODE
        // =================================================

        const isServerSearch =
            typeof onSearchChange === "function";

        const search =
            typeof searchValue === "string"

                ? searchValue

                : localSearch;


        const handleSearchChange = (
            nextValue
        ) => {

            if (isDisabled) {
                return;
            }

            setLocalSearch(nextValue);

            if (isServerSearch) {

                onSearchChange(nextValue);
            }
        };


        // =================================================
        // AVAILABLE STUDENTS
        // =================================================

        const availableStudents = useMemo(
            () => {

                if (!Array.isArray(students)) {
                    return [];
                }

                const uniqueStudents =
                    new Map();

                students.forEach(
                    (student) => {

                        if (
                            !isEligibleStudent(
                                student,
                                mentorId
                            )
                        ) {
                            return;
                        }

                        uniqueStudents.set(
                            getStudentId(student),
                            student
                        );
                    }
                );

                return Array.from(
                    uniqueStudents.values()
                );

            },

            [students, mentorId]
        );


        // =================================================
        // STUDENT LOOKUP
        // =================================================

        const studentLookup = useMemo(
            () => {

                const lookup = new Map();

                const sources = [

                    ...(
                        Array.isArray(selectedStudents)
                            ? selectedStudents
                            : []
                    ),

                    ...(
                        Array.isArray(
                            values?.selected_students
                        )

                            ? values.selected_students

                            : []
                    ),

                    ...availableStudents,

                ];

                sources.forEach(
                    (student) => {

                        if (
                            !student ||
                            typeof student !== "object"
                        ) {
                            return;
                        }

                        const id =
                            getStudentId(student);

                        if (!id) {
                            return;
                        }

                        lookup.set(
                            id,
                            student
                        );
                    }
                );

                return lookup;

            },

            [
                selectedStudents,
                values?.selected_students,
                availableStudents,
            ]
        );


        // =================================================
        // FILTERED STUDENTS
        // =================================================

        const visibleStudents = useMemo(
            () => {

                // Parent API handles search when
                // server-side search is enabled.

                if (isServerSearch) {
                    return availableStudents;
                }

                const query =
                    search.trim().toLowerCase();

                if (!query) {
                    return availableStudents;
                }

                return availableStudents.filter(
                    (student) => {

                        const searchableText = [

                            getStudentName(student),

                            student?.username,

                            getStudentId(student),

                        ]
                            .filter(Boolean)
                            .join(" ")
                            .toLowerCase();

                        return searchableText.includes(
                            query.replace(/^@/, "")
                        );
                    }
                );

            },

            [
                availableStudents,
                search,
                isServerSearch,
            ]
        );


        // =================================================
        // FIELD UPDATES
        // =================================================

        const updateField = (
            name,
            value
        ) => {

            if (isDisabled) {
                return;
            }

            onFieldChange(
                name,
                value
            );
        };


        const updateFields = (patch) => {

            if (isDisabled) {
                return;
            }

            if (
                typeof onFieldsChange === "function"
            ) {

                onFieldsChange(patch);

                return;
            }

            Object.entries(patch).forEach(
                ([name, value]) => {

                    onFieldChange(
                        name,
                        value
                    );
                }
            );
        };


        // =================================================
        // AUDIENCE CHANGE
        // =================================================

        const handleAudienceChange = (
            nextAudience
        ) => {

            if (
                nextAudience !== AUDIENCE.ALL &&
                nextAudience !== AUDIENCE.SELECTED
            ) {
                return;
            }

            if (nextAudience === audience) {
                return;
            }

            if (
                nextAudience === AUDIENCE.ALL
            ) {

                updateFields({
                    audience: AUDIENCE.ALL,
                    selected_students: [],
                });

                return;
            }

            updateFields({
                audience: AUDIENCE.SELECTED,
                selected_students: [],
            });
        };


        // =================================================
        // SELECT / REMOVE STUDENT
        // =================================================

        const updateSelectedIds = (ids) => {

            if (
                isDisabled ||
                audience !== AUDIENCE.SELECTED
            ) {
                return;
            }

            const normalized =
                normalizeStudentIds(ids)
                    .filter(
                        (id) =>
                            !mentorId ||
                            id !== mentorId
                    )
                    .map(toApiId);

            updateField(
                "selected_students",
                normalized
            );
        };


        const handleToggleStudent = (
            studentId
        ) => {

            if (
                isDisabled ||
                !studentId ||
                audience !== AUDIENCE.SELECTED
            ) {
                return;
            }

            if (
                selectedIdSet.has(studentId)
            ) {

                updateSelectedIds(
                    selectedIds.filter(
                        (id) =>
                            id !== studentId
                    )
                );

                return;
            }

            const student =
                studentLookup.get(studentId);

            if (
                !isEligibleStudent(
                    student,
                    mentorId
                )
            ) {
                return;
            }

            updateSelectedIds([
                ...selectedIds,
                studentId,
            ]);
        };


        // =================================================
        // SELECT VISIBLE STUDENTS
        // =================================================

        const visibleStudentIds =
            visibleStudents.map(
                getStudentId
            );

        const allVisibleSelected =
            visibleStudentIds.length > 0 &&
            visibleStudentIds.every(
                (id) =>
                    selectedIdSet.has(id)
            );


        const handleSelectVisible = () => {

            if (isDisabled) {
                return;
            }

            if (allVisibleSelected) {

                const visibleIds =
                    new Set(visibleStudentIds);

                updateSelectedIds(

                    selectedIds.filter(
                        (id) =>
                            !visibleIds.has(id)
                    )
                );

                return;
            }

            updateSelectedIds([

                ...selectedIds,

                ...visibleStudentIds,

            ]);
        };


        // =================================================
        // SAFE PAGINATION
        // =================================================

        const currentPage =
            Number.isSafeInteger(page) &&
            page > 0

                ? page

                : 1;

        const showPagination =
            typeof onPageChange === "function" &&
            (
                hasNextPage ||
                hasPreviousPage ||
                currentPage > 1
            );


        // =================================================
        // RENDER
        // =================================================

        return (
            <section
                className={PANEL_CLASS}

                aria-labelledby={`${fieldId}-title`}
            >

                {/* HEADER */}

                <div className="flex items-start gap-3">

                    <div
                        className="
                            flex h-11 w-11 shrink-0

                            items-center justify-center

                            rounded-xl

                            bg-violet-50
                            text-violet-700

                            dark:bg-violet-400/10
                            dark:text-violet-300
                        "
                    >

                        <Users
                            size={21}
                            strokeWidth={1.8}
                        />

                    </div>

                    <div className="min-w-0">

                        <h2
                            id={`${fieldId}-title`}

                            className="
                                text-sm font-bold

                                text-slate-900

                                sm:text-base

                                dark:text-white
                            "
                        >
                            Topshiriq auditoriyasi
                        </h2>

                        <p
                            className="
                                mt-1

                                text-xs leading-relaxed

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            Topshiriqni kimlar bajarishi
                            mumkinligini belgilang.
                        </p>

                    </div>

                </div>


                {/* AUDIENCE OPTIONS */}

                <fieldset
                    disabled={isDisabled}

                    className="
                        mt-5 grid min-w-0

                        grid-cols-1 gap-3

                        lg:grid-cols-2
                    "
                >

                    <legend className="sr-only">
                        Topshiriq auditoriyasini tanlash
                    </legend>

                    {
                        AUDIENCE_OPTIONS.map(
                            (option) => (
                                <AudienceOption
                                    key={option.value}

                                    option={option}

                                    name={`${fieldId}-audience`}

                                    selected={
                                        audience === option.value
                                    }

                                    disabled={isDisabled}

                                    onChange={
                                        handleAudienceChange
                                    }
                                />
                            )
                        )
                    }

                </fieldset>

                <FieldError
                    id={`${fieldId}-audience-error`}

                    error={audienceError}
                />


                {/* ALL USERS INFORMATION */}

                {
                    audience === AUDIENCE.ALL && (
                        <div
                            className="
                                mt-4 flex items-start gap-3

                                rounded-xl border

                                border-cyan-100
                                bg-cyan-50/60

                                p-3

                                dark:border-cyan-400/10
                                dark:bg-cyan-400/[0.035]
                            "
                        >

                            <Globe
                                size={19}

                                className="
                                    mt-0.5 shrink-0

                                    text-cyan-700

                                    dark:text-cyan-400
                                "
                            />

                            <div>

                                <p
                                    className="
                                        text-xs font-semibold

                                        text-cyan-800

                                        dark:text-cyan-300
                                    "
                                >
                                    Ochiq topshiriq
                                </p>

                                <p
                                    className="
                                        mt-1

                                        text-[11px]
                                        leading-relaxed

                                        text-cyan-700/80

                                        dark:text-cyan-200/60
                                    "
                                >
                                    Topshiriq e’lon qilinganidan
                                    keyin backend ruxsat bergan
                                    barcha FSociety foydalanuvchilari
                                    uni bajarishi mumkin.
                                </p>

                            </div>

                        </div>
                    )
                }


                {/* SELECTED STUDENTS */}

                {
                    audience === AUDIENCE.SELECTED && (
                        <div
                            className="
                                mt-5

                                border-t
                                border-slate-200

                                pt-5

                                dark:border-white/[0.08]
                            "
                        >

                            {/* SECTION HEADER */}

                            <div
                                className="
                                    flex flex-wrap

                                    items-center justify-between

                                    gap-2
                                "
                            >

                                <div>

                                    <h3
                                        className="
                                            text-xs font-bold

                                            text-slate-800

                                            dark:text-slate-100
                                        "
                                    >
                                        O‘quvchilarni tanlang
                                    </h3>

                                    <p
                                        className="
                                            mt-1

                                            text-[11px]

                                            text-slate-500

                                            dark:text-slate-400
                                        "
                                    >
                                        Bir yoki bir nechta
                                        o‘quvchini tanlashingiz mumkin.
                                    </p>

                                </div>

                                <span
                                    aria-live="polite"

                                    className="
                                        rounded-lg

                                        bg-cyan-50

                                        px-2.5 py-1.5

                                        text-[10px] font-bold

                                        text-cyan-700

                                        dark:bg-cyan-400/10
                                        dark:text-cyan-300
                                    "
                                >
                                    {selectedIds.length} ta tanlandi
                                </span>

                            </div>


                            {/* SELECTED STUDENT CHIPS */}

                            {
                                selectedIds.length > 0 && (
                                    <div
                                        className="
                                            mt-3

                                            rounded-xl border

                                            border-slate-200

                                            bg-slate-50/60

                                            p-3

                                            dark:border-white/[0.08]
                                            dark:bg-white/[0.025]
                                        "
                                    >

                                        <div
                                            className="
                                                mb-3 flex

                                                items-center
                                                justify-between

                                                gap-2
                                            "
                                        >

                                            <p
                                                className="
                                                    text-[11px]
                                                    font-semibold

                                                    text-slate-700

                                                    dark:text-slate-300
                                                "
                                            >
                                                Tanlangan o‘quvchilar
                                            </p>

                                            <button
                                                type="button"

                                                disabled={isDisabled}

                                                onClick={() =>
                                                    updateSelectedIds([])
                                                }

                                                className="
                                                    text-[10px]
                                                    font-semibold

                                                    text-rose-500

                                                    hover:underline

                                                    disabled:opacity-50
                                                "
                                            >
                                                Barchasini tozalash
                                            </button>

                                        </div>

                                        <div
                                            className="
                                                flex max-h-40

                                                flex-wrap
                                                items-start gap-2

                                                overflow-y-auto
                                            "
                                        >

                                            {
                                                selectedIds.map(
                                                    (id) => {

                                                        const student =
                                                            studentLookup.get(id);

                                                        const name =
                                                            student

                                                                ? getStudentName(
                                                                    student
                                                                )

                                                                : `O‘quvchi #${id}`;

                                                        return (
                                                            <div
                                                                key={id}

                                                                className="
                                                                    inline-flex
                                                                    max-w-full

                                                                    items-center
                                                                    gap-1.5

                                                                    rounded-lg border

                                                                    border-cyan-200
                                                                    bg-cyan-50

                                                                    px-2 py-1

                                                                    text-[11px]
                                                                    font-medium

                                                                    text-cyan-700

                                                                    dark:border-cyan-400/15
                                                                    dark:bg-cyan-400/10
                                                                    dark:text-cyan-300
                                                                "
                                                            >

                                                                <span
                                                                    className="
                                                                        max-w-[180px]

                                                                        truncate
                                                                    "
                                                                >
                                                                    {name}
                                                                </span>

                                                                <button
                                                                    type="button"

                                                                    disabled={isDisabled}

                                                                    aria-label={
                                                                        `${name}ni ro‘yxatdan chiqarish`
                                                                    }

                                                                    onClick={() =>
                                                                        handleToggleStudent(
                                                                            id
                                                                        )
                                                                    }

                                                                    className="
                                                                        flex h-6 w-6

                                                                        shrink-0

                                                                        items-center
                                                                        justify-center

                                                                        rounded

                                                                        hover:bg-cyan-200/50

                                                                        focus-visible:outline-none
                                                                        focus-visible:ring-2
                                                                        focus-visible:ring-cyan-500

                                                                        dark:hover:bg-cyan-400/20

                                                                        disabled:opacity-50
                                                                    "
                                                                >
                                                                    <X size={13}/>
                                                                </button>

                                                            </div>
                                                        );
                                                    }
                                                )
                                            }

                                        </div>

                                    </div>
                                )
                            }


                            {/* SEARCH */}

                            <div className="relative mt-4">

                                <Search
                                    size={17}

                                    className="
                                        pointer-events-none

                                        absolute left-3
                                        top-1/2

                                        -translate-y-1/2

                                        text-slate-400
                                    "
                                />

                                <input
                                    type="search"

                                    aria-label="O‘quvchilarni qidirish"

                                    value={search}

                                    onChange={(event) =>
                                        handleSearchChange(
                                            event.target.value
                                        )
                                    }

                                    disabled={isDisabled}

                                    maxLength={120}

                                    autoComplete="off"

                                    placeholder={
                                        "Ism yoki username orqali qidiring..."
                                    }

                                    className="
                                        block min-h-[44px]

                                        w-full min-w-0

                                        rounded-xl border

                                        border-slate-200
                                        bg-slate-50/80

                                        py-2.5 pl-10 pr-10

                                        text-xs

                                        text-slate-800

                                        outline-none

                                        placeholder:text-slate-400

                                        focus:border-cyan-400
                                        focus:ring-2
                                        focus:ring-cyan-500/10

                                        disabled:opacity-60

                                        dark:border-white/10
                                        dark:bg-white/[0.035]
                                        dark:text-slate-200
                                    "
                                />

                                {
                                    studentsLoading

                                        ? (
                                            <Loader2
                                                size={16}

                                                className="
                                                    absolute right-3
                                                    top-1/2

                                                    -translate-y-1/2

                                                    animate-spin

                                                    text-cyan-500

                                                    motion-reduce:animate-none
                                                "
                                            />
                                        )

                                        : Boolean(search) && (
                                            <button
                                                type="button"

                                                disabled={isDisabled}

                                                aria-label="Qidiruvni tozalash"

                                                onClick={() =>
                                                    handleSearchChange("")
                                                }

                                                className="
                                                    absolute right-2
                                                    top-1/2

                                                    -translate-y-1/2

                                                    rounded-md p-1.5

                                                    text-slate-400

                                                    hover:text-slate-700

                                                    dark:hover:text-white
                                                "
                                            >
                                                <X size={16}/>
                                            </button>
                                        )
                                }

                            </div>


                            {/* LIST ACTIONS */}

                            <div
                                className="
                                    my-3 flex flex-wrap

                                    items-center justify-between

                                    gap-2
                                "
                            >

                                <p
                                    className="
                                        text-[11px]

                                        text-slate-500

                                        dark:text-slate-400
                                    "
                                >
                                    {
                                        Number.isSafeInteger(
                                            studentsCount
                                        ) &&
                                        studentsCount >= 0

                                            ? `${studentsCount} ta natija`

                                            : `${visibleStudents.length} ta o‘quvchi`
                                    }
                                </p>

                                {
                                    visibleStudents.length > 0 &&
                                    !studentsLoading &&
                                    !studentsError && (
                                        <button
                                            type="button"

                                            disabled={isDisabled}

                                            onClick={
                                                handleSelectVisible
                                            }

                                            className={ACTION_CLASS}
                                        >
                                            <Check size={13}/>

                                            {
                                                allVisibleSelected

                                                    ? "Sahifadagi tanlovni bekor qilish"

                                                    : "Sahifadagilarni tanlash"
                                            }
                                        </button>
                                    )
                                }

                            </div>


                            {/* LOADING STATE */}

                            {
                                studentsLoading && (
                                    <StudentListSkeleton/>
                                )
                            }


                            {/* ERROR STATE */}

                            {
                                !studentsLoading &&
                                studentsError && (
                                    <div
                                        role="alert"

                                        className="
                                            rounded-xl border

                                            border-rose-200
                                            bg-rose-50/60

                                            p-5 text-center

                                            dark:border-rose-400/15
                                            dark:bg-rose-400/[0.04]
                                        "
                                    >

                                        <AlertCircle
                                            size={24}

                                            className="
                                                mx-auto

                                                text-rose-500
                                            "
                                        />

                                        <p
                                            className="
                                                mt-2

                                                text-xs font-semibold

                                                text-rose-700

                                                dark:text-rose-300
                                            "
                                        >
                                            O‘quvchilarni yuklab bo‘lmadi
                                        </p>

                                        <p
                                            className="
                                                mt-1

                                                text-[11px]

                                                text-rose-600

                                                dark:text-rose-400
                                            "
                                        >
                                            {
                                                getFieldError(
                                                    studentsError
                                                ) ||

                                                "Qaytadan urinib ko‘ring."
                                            }
                                        </p>

                                        {
                                            typeof onRetry === "function" && (
                                                <button
                                                    type="button"

                                                    disabled={isDisabled}

                                                    onClick={onRetry}

                                                    className={`
                                                        ${ACTION_CLASS}

                                                        mt-3
                                                    `}
                                                >

                                                    <RefreshCw size={14}/>

                                                    Qayta urinish

                                                </button>
                                            )
                                        }

                                    </div>
                                )
                            }


                            {/* EMPTY STATE */}

                            {
                                !studentsLoading &&
                                !studentsError &&
                                visibleStudents.length === 0 && (
                                    <div
                                        className="
                                            flex min-h-[170px]

                                            flex-col items-center
                                            justify-center

                                            rounded-xl border
                                            border-dashed

                                            border-slate-200

                                            px-4 py-6

                                            text-center

                                            dark:border-white/10
                                        "
                                    >

                                        <div
                                            className="
                                                flex h-12 w-12

                                                items-center
                                                justify-center

                                                rounded-2xl

                                                bg-slate-100

                                                text-slate-400

                                                dark:bg-white/[0.04]
                                            "
                                        >

                                            {
                                                search.trim()

                                                    ? <Search size={22}/>

                                                    : <Users size={22}/>
                                            }

                                        </div>

                                        <p
                                            className="
                                                mt-3

                                                text-xs font-semibold

                                                text-slate-700

                                                dark:text-slate-300
                                            "
                                        >
                                            {
                                                search.trim()

                                                    ? "O‘quvchi topilmadi"

                                                    : "O‘quvchilar mavjud emas"
                                            }
                                        </p>

                                        <p
                                            className="
                                                mt-1

                                                text-[11px]

                                                text-slate-500

                                                dark:text-slate-400
                                            "
                                        >
                                            {
                                                search.trim()

                                                    ? "Boshqa ism yoki username orqali qidiring."

                                                    : "Hozircha tanlash uchun mos foydalanuvchi mavjud emas."
                                            }
                                        </p>

                                    </div>
                                )
                            }


                            {/* STUDENT LIST */}

                            {
                                !studentsLoading &&
                                !studentsError &&
                                visibleStudents.length > 0 && (
                                    <div
                                        role="group"

                                        aria-label="O‘quvchilar ro‘yxati"

                                        className="
                                            grid max-h-[380px]

                                            grid-cols-1 gap-2

                                            overflow-y-auto

                                            p-0.5

                                            sm:grid-cols-2
                                        "
                                    >

                                        {
                                            visibleStudents.map(
                                                (student) => {

                                                    const id =
                                                        getStudentId(
                                                            student
                                                        );

                                                    return (
                                                        <StudentOption
                                                            key={id}

                                                            student={student}

                                                            selected={
                                                                selectedIdSet.has(
                                                                    id
                                                                )
                                                            }

                                                            disabled={
                                                                isDisabled
                                                            }

                                                            onToggle={
                                                                handleToggleStudent
                                                            }
                                                        />
                                                    );
                                                }
                                            )
                                        }

                                    </div>
                                )
                            }


                            {/* PAGINATION */}

                            {
                                showPagination && (
                                    <nav
                                        aria-label={
                                            "O‘quvchilar sahifalari"
                                        }

                                        className="
                                            mt-4 flex

                                            items-center
                                            justify-between

                                            gap-2
                                        "
                                    >

                                        <button
                                            type="button"

                                            disabled={
                                                isDisabled ||
                                                studentsLoading ||
                                                !hasPreviousPage
                                            }

                                            onClick={() =>
                                                onPageChange(
                                                    currentPage - 1
                                                )
                                            }

                                            className={ACTION_CLASS}
                                        >

                                            <ChevronLeft size={15}/>

                                            Oldingi

                                        </button>

                                        <span
                                            className="
                                                text-xs font-semibold

                                                tabular-nums

                                                text-slate-500

                                                dark:text-slate-400
                                            "
                                        >
                                            {currentPage}-sahifa
                                        </span>

                                        <button
                                            type="button"

                                            disabled={
                                                isDisabled ||
                                                studentsLoading ||
                                                !hasNextPage
                                            }

                                            onClick={() =>
                                                onPageChange(
                                                    currentPage + 1
                                                )
                                            }

                                            className={ACTION_CLASS}
                                        >

                                            Keyingi

                                            <ChevronRight size={15}/>

                                        </button>

                                    </nav>
                                )
                            }


                            {/* SELECTION ERROR */}

                            <FieldError
                                id={`${fieldId}-students-error`}

                                error={selectedStudentsError}
                            />


                            {/* EMPTY SELECTION NOTICE */}

                            {
                                selectedIds.length === 0 && (
                                    <div
                                        className="
                                            mt-4 flex
                                            items-start gap-2

                                            rounded-xl border

                                            border-amber-100
                                            bg-amber-50/60

                                            p-3

                                            dark:border-amber-400/10
                                            dark:bg-amber-400/[0.035]
                                        "
                                    >

                                        <Info
                                            size={16}

                                            className="
                                                mt-0.5 shrink-0

                                                text-amber-500
                                            "
                                        />

                                        <p
                                            className="
                                                text-[11px]
                                                leading-relaxed

                                                text-amber-700

                                                dark:text-amber-300
                                            "
                                        >
                                            Topshiriqni qoralama
                                            sifatida saqlash mumkin.
                                            E’lon qilishdan oldin
                                            kamida bitta o‘quvchini
                                            tanlashingiz kerak.
                                        </p>

                                    </div>
                                )
                            }


                            {/* PRIVACY NOTICE */}

                            <div
                                className="
                                    mt-4 flex
                                    items-start gap-2.5

                                    rounded-xl border

                                    border-emerald-100
                                    bg-emerald-50/60

                                    p-3

                                    dark:border-emerald-400/10
                                    dark:bg-emerald-400/[0.035]
                                "
                            >

                                <ShieldCheck
                                    size={18}

                                    className="
                                        mt-0.5 shrink-0

                                        text-emerald-600

                                        dark:text-emerald-400
                                    "
                                />

                                <div>

                                    <p
                                        className="
                                            text-xs font-semibold

                                            text-emerald-800

                                            dark:text-emerald-300
                                        "
                                    >
                                        Maxfiy auditoriya
                                    </p>

                                    <p
                                        className="
                                            mt-1

                                            text-[11px]
                                            leading-relaxed

                                            text-emerald-700/80

                                            dark:text-emerald-200/60
                                        "
                                    >
                                        Topshiriq faqat tanlangan
                                        o‘quvchilar va tegishli
                                        mentor uchun ochiladi.
                                        O‘quvchilar bir-birining
                                        yuborgan kodlarini
                                        ko‘ra olmaydi.
                                        Ruxsatlar backend orqali
                                        nazorat qilinadi.
                                    </p>

                                </div>

                            </div>

                        </div>
                    )
                }

                {
                    audience === AUDIENCE.ALL && (
                        <FieldError
                            id={`${fieldId}-all-students-error`}

                            error={selectedStudentsError}
                        />
                    )
                }

            </section>
        );
    }
);


export default MentorAssignmentAudienceFields;

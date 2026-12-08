
// src/components/assignments/mentor/assignments/form/MentorAssignmentForm.jsx

import React, {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    CheckCircle2,
    ClipboardList,
    Info,
    ShieldAlert,
} from "lucide-react";


// =========================================================
// FORM COMPONENTS
// =========================================================

import MentorAssignmentFormSteps
    from "./MentorAssignmentFormSteps";

import MentorAssignmentBasicFields
    from "./MentorAssignmentBasicFields";

import MentorAssignmentContentFields
    from "./MentorAssignmentContentFields";

import MentorAssignmentStarterCodeEditor
    from "./MentorAssignmentStarterCodeEditor";

import MentorAssignmentSettingsFields
    from "./MentorAssignmentSettingsFields";

import MentorAssignmentAudienceFields
    from "./MentorAssignmentAudienceFields";

import MentorAssignmentNotificationFields
    from "./MentorAssignmentNotificationFields";

import MentorAssignmentPreview
    from "./MentorAssignmentPreview";

import MentorAssignmentFormActions
    from "./MentorAssignmentFormActions";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT FORM
// =========================================================
//
// Responsibilities:
//
// - Create / edit assignment form
// - Controlled form state
// - Step navigation
// - Draft validation
// - Publication validation
// - API field error handling
// - Request lifecycle
// - Duplicate request protection
// - Draft slug preservation
// - Ambiguous request recovery
//
// The API service is injected by the parent page.
//
// =========================================================


// =========================================================
// FORM STEPS
// =========================================================

const FORM_STEPS = Object.freeze([
    "basic",
    "content",
    "rules",
    "audience",
    "preview",
]);


const STEP_FIELDS = Object.freeze({

    basic: [
        "title",
        "summary",
        "topic",
        "language",
        "difficulty",
    ],

    content: [
        "description",
        "starter_code",
    ],

    rules: [
        "reward_coins",
        "deadline",
        "require_comments",
        "allow_resubmission",
        "max_attempts",
    ],

    audience: [
        "audience",
        "selected_students",
        "notify_website",
        "notify_telegram",
    ],

    preview: [],

});


// =========================================================
// INITIAL FORM VALUES
// =========================================================

const INITIAL_FORM_VALUES = Object.freeze({

    title: "",
    summary: "",

    topic: "",
    language: "",

    difficulty: "easy",

    description: "",
    starter_code: "",

    reward_coins: 0,

    deadline: null,

    require_comments: true,

    allow_resubmission: true,
    max_attempts: null,

    audience: "selected",
    selected_students: [],

    notify_website: true,
    notify_telegram: true,

});

const WRITABLE_FIELDS = Object.keys(
    INITIAL_FORM_VALUES
);


// =========================================================
// HELPERS
// =========================================================

const normalizeText = (value) =>
    typeof value === "string"
        ? value
        : "";


const normalizeId = (value) => {

    const id =
        value &&
        typeof value === "object"

            ? value.id ?? value.pk

            : value;

    const normalized =
        String(id ?? "");

    if (!/^[1-9]\d*$/.test(normalized)) {
        return "";
    }

    return normalized;
};


const toApiId = (value) => {

    const id =
        normalizeId(value);

    if (!id) {
        return null;
    }

    const numericId =
        Number(id);

    return Number.isSafeInteger(numericId)
        ? numericId
        : id;
};


const normalizeStudentIds = (students) => {

    if (!Array.isArray(students)) {
        return [];
    }

    return Array.from(

        new Set(

            students
                .map(normalizeId)
                .filter(Boolean)
        )

    ).map(toApiId);
};


const getSlug = (value) => {

    const slug =
        normalizeText(value).trim();

    return /^[a-zA-Z0-9_-]+$/.test(slug)
        ? slug
        : "";
};


const getErrorMessage = (value) => {

    if (typeof value === "string") {
        return value;
    }

    if (Array.isArray(value)) {
        return value
            .map(getErrorMessage)
            .filter(Boolean)
            .join(" ");
    }

    if (
        value &&
        typeof value === "object"
    ) {

        return Object.values(value)
            .map(getErrorMessage)
            .filter(Boolean)
            .join(" ");
    }

    return "";
};


const getCharacterCount = (value) =>
    Array.from(
        normalizeText(value)
    ).length;


const isValidInteger = (
    value,
    minimum,
    maximum = null
) => {

    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return false;
    }

    if (
        typeof value === "string" &&
        !/^\d+$/.test(value)
    ) {
        return false;
    }

    const number =
        Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < minimum
    ) {
        return false;
    }

    return (
        !Number.isSafeInteger(maximum) ||
        number <= maximum
    );
};


const hasAttemptLimit = (value) =>
    value !== null &&
    value !== undefined &&
    value !== "";


// =========================================================
// HYDRATE INITIAL VALUES
// =========================================================

const createInitialValues = (
    assignment
) => {

    const initial = {
        ...INITIAL_FORM_VALUES,

        selected_students: [],
    };

    if (
        !assignment ||
        typeof assignment !== "object"
    ) {
        return initial;
    }

    WRITABLE_FIELDS.forEach(
        (field) => {

            if (
                Object.prototype.hasOwnProperty.call(
                    assignment,
                    field
                )
            ) {

                initial[field] =
                    assignment[field];
            }
        }
    );

    initial.title =
        normalizeText(initial.title);

    initial.summary =
        normalizeText(initial.summary);

    initial.description =
        normalizeText(initial.description);

    initial.starter_code =
        normalizeText(initial.starter_code);

    initial.topic =
        normalizeId(initial.topic);

    initial.language =
        normalizeId(initial.language);

    initial.selected_students =
        initial.audience === "all"

            ? []

            : normalizeStudentIds(
                initial.selected_students
            );

    if (
        initial.allow_resubmission === false
    ) {
        initial.max_attempts = 1;
    }

    return initial;
};


// =========================================================
// BUILD API PAYLOAD
// =========================================================
//
// Never submit:
//
// - status
// - created_by
// - slug
// - published_at
// - created_at
// - updated_at
//
// These fields are controlled by Django.
//
// =========================================================

const buildAssignmentPayload = (values) => ({

    title:
        normalizeText(values.title).trim(),

    summary:
        normalizeText(values.summary).trim(),

    topic:
        toApiId(values.topic),

    language:
        toApiId(values.language),

    difficulty:
        values.difficulty,

    description:
        normalizeText(values.description),

    // Never trim source code.

    starter_code:
        normalizeText(values.starter_code),

    reward_coins:
        Number(values.reward_coins),

    deadline:
        values.deadline

            ? new Date(values.deadline)
                .toISOString()

            : null,

    require_comments:
        values.require_comments !== false,

    allow_resubmission:
        values.allow_resubmission !== false,

    max_attempts:
        values.allow_resubmission === false

            ? 1

            : hasAttemptLimit(values.max_attempts)

                ? Number(values.max_attempts)

                : null,

    audience:
        values.audience,

    selected_students:
        values.audience === "all"

            ? []

            : normalizeStudentIds(
                values.selected_students
            ),

    notify_website:
        values.notify_website !== false,

    notify_telegram:
        values.notify_telegram !== false,

});


// =========================================================
// FORM VALIDATION
// =========================================================

const validateAssignment = (
    values,
    {
        publishing = false,
        limits = {},
    } = {}
) => {

    const errors = {};

    const title =
        normalizeText(values.title);

    const summary =
        normalizeText(values.summary);

    const description =
        normalizeText(values.description);

    const starterCode =
        normalizeText(values.starter_code);


    // =====================================================
    // BASIC INFORMATION
    // =====================================================

    if (!title.trim()) {

        errors.title =
            "Topshiriq sarlavhasini kiriting.";
    }

    if (!normalizeId(values.topic)) {

        errors.topic =
            "Topshiriq mavzusini tanlang.";
    }

    if (!normalizeId(values.language)) {

        errors.language =
            "Dasturlash tilini tanlang.";
    }

    if (
        !["easy", "medium", "hard"]
            .includes(values.difficulty)
    ) {

        errors.difficulty =
            "Qiyinlik darajasini tanlang.";
    }


    // =====================================================
    // LENGTH VALIDATION
    // =====================================================

    const textLimits = [

        {
            field: "title",
            value: title,
            limit: limits.maxTitleLength,
        },

        {
            field: "summary",
            value: summary,
            limit: limits.maxSummaryLength,
        },

        {
            field: "description",
            value: description,
            limit: limits.maxDescriptionLength,
        },

        {
            field: "starter_code",
            value: starterCode,
            limit: limits.maxSourceCodeLength,
        },

    ];

    textLimits.forEach(
        ({
            field,
            value,
            limit,
        }) => {

            if (
                Number.isSafeInteger(limit) &&
                limit > 0 &&
                getCharacterCount(value) > limit
            ) {

                errors[field] =
                    `Matn ${limit} ta belgidan oshmasligi kerak.`;
            }
        }
    );


    // Description may remain empty in a draft.

    if (
        publishing &&
        !description.trim()
    ) {

        errors.description =
            "E’lon qilishdan oldin topshiriq shartini yozing.";
    }


    // =====================================================
    // REWARD
    // =====================================================

    if (
        !isValidInteger(
            values.reward_coins,

            0,

            limits.maxRewardCoins
        )
    ) {

        errors.reward_coins =
            "FCoin mukofoti ruxsat etilgan manfiy bo‘lmagan butun son bo‘lishi kerak.";
    }


    // =====================================================
    // DEADLINE
    // =====================================================

    if (values.deadline) {

        const value =
            normalizeText(values.deadline);

        const hasTimezone =
            /(?:Z|[+-]\d{2}:\d{2})$/i
                .test(value);

        const date =
            new Date(value);

        if (
            !hasTimezone ||
            !Number.isFinite(date.getTime())
        ) {

            errors.deadline =
                "Vaqt zonasi bilan to‘g‘ri sana kiriting.";

        } else if (
            date.getTime() <= Date.now()
        ) {

            errors.deadline =
                "Topshirish muddati kelajakdagi vaqt bo‘lishi kerak.";
        }
    }


    // =====================================================
    // SUBMISSION RULES
    // =====================================================

    if (
        hasAttemptLimit(values.max_attempts) &&
        !isValidInteger(
            values.max_attempts,

            1,

            limits.maxSubmissionAttempts
        )
    ) {

        errors.max_attempts =
            "Urinishlar soni ruxsat etilgan musbat butun son bo‘lishi kerak.";
    }

    if (
        values.allow_resubmission === false &&
        hasAttemptLimit(values.max_attempts) &&
        Number(values.max_attempts) !== 1
    ) {

        errors.max_attempts =
            "Qayta topshirish o‘chirilganda faqat bitta urinish mumkin.";
    }


    // =====================================================
    // AUDIENCE
    // =====================================================

    if (
        !["all", "selected"]
            .includes(values.audience)
    ) {

        errors.audience =
            "Topshiriq auditoriyasini tanlang.";
    }

    const studentIds =
        normalizeStudentIds(
            values.selected_students
        );

    if (
        publishing &&
        values.audience === "selected" &&
        studentIds.length === 0
    ) {

        errors.selected_students =
            "Kamida bitta o‘quvchini tanlang.";
    }

    if (
        values.audience === "all" &&
        studentIds.length > 0
    ) {

        errors.selected_students =
            "Barcha foydalanuvchilar tanlanganda alohida ro‘yxat bo‘sh bo‘lishi kerak.";
    }


    // =====================================================
    // BOOLEAN FIELDS
    // =====================================================

    const booleanFields = [

        "require_comments",
        "allow_resubmission",
        "notify_website",
        "notify_telegram",

    ];

    booleanFields.forEach(
        (field) => {

            if (
                typeof values[field] !== "boolean"
            ) {

                errors[field] =
                    "Sozlama noto‘g‘ri qiymatga ega.";
            }
        }
    );

    return errors;
};


// =========================================================
// STEP HELPERS
// =========================================================

const getStepErrors = (
    step,
    errors
) => {

    const fields =
        STEP_FIELDS[step] ?? [];

    return Object.fromEntries(

        Object.entries(errors)
            .filter(
                ([field]) =>
                    fields.includes(field)
            )
    );
};


const getFirstErrorStep = (errors) =>

    FORM_STEPS.find(
        (step) =>
            Object.keys(
                getStepErrors(
                    step,
                    errors
                )
            ).length > 0
    ) ?? null;


// =========================================================
// API ERROR PARSING
// =========================================================

const parseApiError = (error) => {

    const status =
        error?.response?.status ??
        error?.status ??
        null;

    const responseData =
        error?.response?.data ??
        error?.data ??
        {};

    const rawErrors =
        responseData?.errors ??
        error?.fieldErrors ??
        error?.errors ??
        responseData;

    const fieldErrors = {};

    WRITABLE_FIELDS.forEach(
        (field) => {

            const message =
                getErrorMessage(
                    rawErrors?.[field]
                );

            if (message) {

                fieldErrors[field] =
                    message;
            }
        }
    );

    const message =
        getErrorMessage(
            responseData?.non_field_errors
        ) ||

        getErrorMessage(
            rawErrors?.non_field_errors
        ) ||

        getErrorMessage(
            responseData?.detail
        ) ||

        getErrorMessage(
            responseData?.message
        ) ||

        (
            Object.keys(fieldErrors).length

                ? "Kiritilgan ma’lumotlarni tekshiring."

                : ""
        ) ||

        (
            status === 403

                ? "Ushbu amalni bajarishga ruxsat yo‘q."

                : status === 401

                    ? "Tizimga qayta kirish talab qilinadi."

                    : "So‘rovni bajarishda xatolik yuz berdi."
        );

    return {

        status,

        fieldErrors,

        message,

    };
};


// =========================================================
// REQUEST RESULT HELPERS
// =========================================================

const unwrapAssignment = (result) => {

    const assignment =
        result?.assignment ??
        result?.data?.assignment ??
        result?.data ??
        result;

    if (
        !assignment ||
        typeof assignment !== "object"
    ) {
        return null;
    }

    return assignment;
};


const isConfirmedRejection = (status) =>

    [400, 401, 403, 404, 405, 413, 422, 429]
        .includes(status);


// =========================================================
// FORM ALERT
// =========================================================

function FormAlert({

    type = "error",

    message,

}) {

    if (!message) {
        return null;
    }

    const isSuccess =
        type === "success";

    const isWarning =
        type === "warning";

    const Icon =
        isSuccess

            ? CheckCircle2

            : isWarning

                ? ShieldAlert

                : AlertCircle;

    return (
        <div
            role={
                isSuccess

                    ? "status"

                    : "alert"
            }

            className={`
                flex items-start gap-3

                rounded-xl border

                p-3

                text-xs leading-relaxed

                ${
                    isSuccess

                        ? `
                            border-emerald-200
                            bg-emerald-50
                            text-emerald-700

                            dark:border-emerald-400/15
                            dark:bg-emerald-400/[0.05]
                            dark:text-emerald-300
                        `

                        : isWarning

                            ? `
                                border-amber-200
                                bg-amber-50
                                text-amber-800

                                dark:border-amber-400/15
                                dark:bg-amber-400/[0.05]
                                dark:text-amber-300
                            `

                            : `
                                border-rose-200
                                bg-rose-50
                                text-rose-700

                                dark:border-rose-400/15
                                dark:bg-rose-400/[0.05]
                                dark:text-rose-300
                            `
                }
            `}
        >

            <Icon
                size={18}

                className="mt-0.5 shrink-0"
            />

            <span className="min-w-0 break-words">
                {message}
            </span>

        </div>
    );
}


// =========================================================
// MAIN COMPONENT
// =========================================================

function MentorAssignmentForm({

    mode = "create",

    initialAssignment = null,

    assignmentService,

    topics = [],
    languages = [],

    topicsLoading = false,
    languagesLoading = false,

    topicsError = null,
    languagesError = null,

    onRetryTopics,
    onRetryLanguages,

    studentCatalog = {},

    currentUserId = null,

    limits = {},

    theme,

    disabled = false,

    onDraftSaved,
    onPublished,
    onCancel,

}) {

    // =====================================================
    // FORM STATE
    // =====================================================

    const [values, setValues] = useState(
        () =>
            createInitialValues(
                initialAssignment
            )
    );

    const [errors, setErrors] =
        useState({});

    const [activeStep, setActiveStep] =
        useState("basic");

    const [visitedSteps, setVisitedSteps] =
        useState(["basic"]);

    const [formError, setFormError] =
        useState("");

    const [successMessage, setSuccessMessage] =
        useState("");

    const [recoveryMode, setRecoveryMode] =
        useState(null);

    const [requestPhase, setRequestPhase] =
        useState("idle");

    const [isPublished, setIsPublished] =
        useState(
            initialAssignment?.status === "published"
        );


    // =====================================================
    // DRAFT IDENTITY
    // =====================================================

    const [savedSlug, setSavedSlug] =
        useState(
            () =>
                getSlug(
                    initialAssignment?.slug
                )
        );

    const savedSlugRef =
        useRef(savedSlug);

    const initialSnapshot =
        JSON.stringify(values);

    const [savedSnapshot, setSavedSnapshot] =
        useState(initialSnapshot);


    // =====================================================
    // REQUEST REFERENCES
    // =====================================================

    const requestLockRef =
        useRef(false);

    const mountedRef =
        useRef(false);

    const formRef =
        useRef(null);

    const controllerRef =
        useRef(null);


    // =====================================================
    // COMPONENT LIFECYCLE
    // =====================================================

    useEffect(() => {

        mountedRef.current = true;

        return () => {

            mountedRef.current = false;

            controllerRef.current?.abort();
        };

    }, []);


    // =====================================================
    // DERIVED STATE
    // =====================================================

    const isSaving =
        requestPhase === "saving";

    const isPublishing =
        requestPhase === "publishing";

    const isBusy =
        isSaving ||
        isPublishing;

    const isEditableStatus =
        !initialAssignment?.status ||
        initialAssignment.status === "draft";

    const missingEditIdentity =
        mode === "edit" &&
        !savedSlug;

    const hasService =
        typeof assignmentService?.createAssignment === "function" &&

        typeof assignmentService?.updateAssignment === "function" &&

        typeof assignmentService?.publishAssignment === "function";

    const isDisabled =
        disabled ||
        isBusy ||
        isPublished ||
        !isEditableStatus ||
        missingEditIdentity ||
        Boolean(recoveryMode);

    const isDirty =
        JSON.stringify(values) !==
        savedSnapshot;

    const isDraftSaved =
        Boolean(savedSlug);

    const activeStepIndex =
        FORM_STEPS.indexOf(activeStep);

    const isFirstStep =
        activeStepIndex === 0;

    const isLastStep =
        activeStepIndex ===
        FORM_STEPS.length - 1;


    // =====================================================
    // UNSAVED CHANGES WARNING
    // =====================================================

    useEffect(() => {

        if (
            isPublished ||
            (
                !isDirty &&
                !isBusy &&
                !recoveryMode
            )
        ) {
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

    }, [
        isDirty,
        isBusy,
        recoveryMode,
        isPublished,
    ]);


    // =====================================================
    // STEP NAVIGATION
    // =====================================================

    const goToStep = useCallback(
        (step) => {

            if (
                !FORM_STEPS.includes(step)
            ) {
                return;
            }

            setActiveStep(step);

            setVisitedSteps(
                (previous) =>
                    previous.includes(step)

                        ? previous

                        : [
                            ...previous,
                            step,
                        ]
            );

        },
        []
    );


    const revealStep = useCallback(
        (step) => {

            goToStep(step);

            requestAnimationFrame(() => {

                formRef.current?.scrollIntoView({
                    behavior: "auto",
                    block: "start",
                });
            });

        },
        [goToStep]
    );


    // =====================================================
    // CONTROLLED FIELD UPDATE
    // =====================================================

    const handleFieldsChange = useCallback(
        (patch) => {

            if (
                isDisabled ||
                requestLockRef.current ||
                !patch ||
                typeof patch !== "object"
            ) {
                return;
            }

            const safePatch = {};

            WRITABLE_FIELDS.forEach(
                (field) => {

                    if (
                        Object.prototype.hasOwnProperty.call(
                            patch,
                            field
                        )
                    ) {

                        safePatch[field] =
                            patch[field];
                    }
                }
            );

            if (
                safePatch.audience === "all"
            ) {

                safePatch.selected_students = [];
            }

            if (
                safePatch.allow_resubmission === false
            ) {

                safePatch.max_attempts = 1;
            }

            setValues(
                (previous) => {

                    const next = {
                        ...previous,
                        ...safePatch,
                    };

                    if (next.audience === "all") {

                        next.selected_students = [];
                    }

                    if (
                        next.allow_resubmission === false
                    ) {

                        next.max_attempts = 1;
                    }

                    return next;
                }
            );

            setErrors(
                (previous) => {

                    const next = {
                        ...previous,
                    };

                    Object.keys(safePatch)
                        .forEach(
                            (field) => {
                                delete next[field];
                            }
                        );

                    return next;
                }
            );

            setFormError("");
            setSuccessMessage("");

        },
        [isDisabled]
    );


    const handleFieldChange = useCallback(
        (field, value) => {

            handleFieldsChange({
                [field]: value,
            });

        },
        [handleFieldsChange]
    );


    // =====================================================
    // FIELD BLUR VALIDATION
    // =====================================================

    const handleFieldBlur = (field) => {

        if (
            isDisabled ||
            !WRITABLE_FIELDS.includes(field)
        ) {
            return;
        }

        const validationErrors =
            validateAssignment(
                values,
                {
                    limits,
                    publishing: false,
                }
            );

        setErrors(
            (previous) => {

                const next = {
                    ...previous,
                };

                if (validationErrors[field]) {

                    next[field] =
                        validationErrors[field];

                } else {

                    delete next[field];
                }

                return next;
            }
        );
    };


    // =====================================================
    // STEP VALIDATION
    // =====================================================

    const validateStep = (step) => {

        const validationErrors =
            validateAssignment(
                values,
                {
                    limits,
                    publishing: true,
                }
            );

        const stepErrors =
            getStepErrors(
                step,
                validationErrors
            );

        setErrors(
            (previous) => {

                const next = {
                    ...previous,
                };

                (STEP_FIELDS[step] ?? [])
                    .forEach(
                        (field) => {
                            delete next[field];
                        }
                    );

                return {
                    ...next,

                    ...stepErrors,
                };
            }
        );

        return (
            Object.keys(stepErrors).length === 0
        );
    };


    const handleNext = () => {

        if (
            isDisabled ||
            isLastStep
        ) {
            return;
        }

        if (!validateStep(activeStep)) {

            setFormError(
                "Keyingi bosqichga o‘tishdan oldin ko‘rsatilgan xatolarni tuzating."
            );

            return;
        }

        setFormError("");

        revealStep(
            FORM_STEPS[
                activeStepIndex + 1
            ]
        );
    };


    const handlePrevious = () => {

        if (
            isDisabled ||
            isFirstStep
        ) {
            return;
        }

        setFormError("");

        revealStep(
            FORM_STEPS[
                activeStepIndex - 1
            ]
        );
    };


    const handleStepChange = (step) => {

        if (
            isDisabled ||
            !FORM_STEPS.includes(step)
        ) {
            return;
        }

        setFormError("");

        revealStep(step);
    };


    // =====================================================
    // PUBLICATION VALIDATION STATE
    // =====================================================

    const publicationErrors =
        validateAssignment(
            values,
            {
                limits,
                publishing: true,
            }
        );

    const completedSteps =
        FORM_STEPS.filter(
            (step) =>

                step !== "preview" &&

                visitedSteps.includes(step) &&

                Object.keys(
                    getStepErrors(
                        step,
                        publicationErrors
                    )
                ).length === 0
        );

    const errorSteps =
        FORM_STEPS.filter(
            (step) =>

                Object.keys(
                    getStepErrors(
                        step,
                        errors
                    )
                ).length > 0
        );


    // =====================================================
    // APPLY API ERRORS
    // =====================================================

    const applyApiError = (error) => {

        const parsed =
            parseApiError(error);

        if (!mountedRef.current) {
            return parsed;
        }

        setErrors(
            parsed.fieldErrors
        );

        setFormError(
            parsed.message
        );

        const errorStep =
            getFirstErrorStep(
                parsed.fieldErrors
            );

        if (errorStep) {

            revealStep(errorStep);
        }

        return parsed;
    };


    // =====================================================
    // SAVE OR PUBLISH
    // =====================================================

    const submitAssignment = async (
        action
    ) => {

        const publishing =
            action === "publish";

        const retryingPublish =
            recoveryMode === "publish" &&
            publishing;

        if (
            disabled ||
            requestLockRef.current ||
            isPublished ||
            !isEditableStatus ||
            missingEditIdentity ||
            !hasService ||
            recoveryMode === "create" ||
            (
                recoveryMode === "publish" &&
                !retryingPublish
            )
        ) {
            return;
        }


        // ================================================
        // VALIDATE BEFORE NETWORK REQUEST
        // ================================================

        if (!retryingPublish) {

            const validationErrors =
                validateAssignment(
                    values,
                    {
                        limits,
                        publishing,
                    }
                );

            setErrors(
                validationErrors
            );

            if (
                Object.keys(
                    validationErrors
                ).length > 0
            ) {

                setFormError(
                    "Topshiriq ma’lumotlaridagi xatolarni tuzating."
                );

                const firstErrorStep =
                    getFirstErrorStep(
                        validationErrors
                    );

                if (firstErrorStep) {

                    revealStep(firstErrorStep);
                }

                return;
            }
        }


        // ================================================
        // SYNCHRONOUS REQUEST LOCK
        // ================================================

        requestLockRef.current = true;

        setFormError("");
        setSuccessMessage("");

        const controller =
            new AbortController();

        controllerRef.current =
            controller;

        const options = {

            signal: controller.signal,

        };

        let operation =
            retryingPublish

                ? "publish"

                : savedSlugRef.current

                    ? "update"

                    : "create";

        let savedAssignment = null;

        let publishedAssignment = null;


        try {

            // ============================================
            // SAVE DRAFT
            // ============================================

            if (!retryingPublish) {

                setRequestPhase("saving");

                const payload =
                    buildAssignmentPayload(
                        values
                    );

                const response =
                    savedSlugRef.current

                        ? await assignmentService
                            .updateAssignment(
                                savedSlugRef.current,
                                payload,
                                options
                            )

                        : await assignmentService
                            .createAssignment(
                                payload,
                                options
                            );

                savedAssignment =
                    unwrapAssignment(
                        response
                    );

                const returnedSlug =
                    getSlug(
                        savedAssignment?.slug
                    );

                const nextSlug =
                    returnedSlug ||
                    savedSlugRef.current;

                if (!nextSlug) {

                    throw new Error(
                        "Draft slug was not returned."
                    );
                }

                // Preserve the created identity before
                // sending any subsequent request.

                savedSlugRef.current =
                    nextSlug;

                if (!mountedRef.current) {
                    return;
                }

                setSavedSlug(nextSlug);

                setSavedSnapshot(
                    JSON.stringify(values)
                );
            }


            // ============================================
            // DRAFT ONLY
            // ============================================

            if (!publishing) {

                setSuccessMessage(
                    "Topshiriq qoralama sifatida muvaffaqiyatli saqlandi."
                );

            } else {

                // ========================================
                // PUBLISH EXISTING DRAFT
                // ========================================

                operation = "publish";

                setRequestPhase(
                    "publishing"
                );

                const response =
                    await assignmentService
                        .publishAssignment(
                            savedSlugRef.current,
                            options
                        );

                publishedAssignment =
                    unwrapAssignment(
                        response
                    );

                if (
                    publishedAssignment?.status !== "published"
                ) {

                    throw new Error(
                        "Publication status was not confirmed."
                    );
                }

                if (!mountedRef.current) {
                    return;
                }

                setIsPublished(true);

                setRecoveryMode(null);

                setSuccessMessage(
                    "Topshiriq muvaffaqiyatli e’lon qilindi!"
                );
            }

        } catch (error) {

            if (
                !mountedRef.current ||
                controller.signal.aborted
            ) {
                return;
            }

            const parsed =
                applyApiError(error);

            const confirmedRejection =
                isConfirmedRejection(
                    parsed.status
                );


            // ============================================
            // AMBIGUOUS CREATE RESULT
            // ============================================
            //
            // The server may have created the draft even
            // if the response did not reach the browser.
            //
            // Do not automatically repeat a create request.
            //
            // ============================================

            if (
                operation === "create" &&
                !savedSlugRef.current &&
                !confirmedRejection
            ) {

                setRecoveryMode("create");

                setFormError(
                    "Topshiriq yaratilgan yoki yaratilmaganini tasdiqlab bo‘lmadi. Takroriy topshiriq yaratmaslik uchun yangi so‘rov bloklandi. Mentor topshiriqlari ro‘yxatini tekshiring."
                );
            }


            // ============================================
            // AMBIGUOUS PUBLICATION RESULT
            // ============================================
            //
            // Retrying publish uses the same saved slug.
            // It must not create or update another draft.
            //
            // ============================================

            if (
                operation === "publish" &&
                (
                    retryingPublish ||
                    !confirmedRejection
                )
            ) {

                setRecoveryMode("publish");

                revealStep("preview");

                setFormError(
                    "Qoralama saqlangan, lekin e’lon qilish natijasini tasdiqlab bo‘lmadi. Shu topshiriqning o‘zini qayta tekshirish mumkin."
                );
            }

        } finally {

            requestLockRef.current = false;

            controllerRef.current = null;

            if (mountedRef.current) {

                setRequestPhase("idle");
            }
        }


        // ================================================
        // PARENT CALLBACKS
        // ================================================
        //
        // Callback failures must not be interpreted as
        // assignment API request failures.
        //
        // ================================================

        if (!mountedRef.current) {
            return;
        }

        try {

            if (publishedAssignment?.status === "published") {

                onPublished?.(
                    publishedAssignment
                );

            } else if (
                savedAssignment &&
                savedSlugRef.current
            ) {

                onDraftSaved?.(
                    savedAssignment
                );
            }

        } catch (callbackError) {

            console.error(
                "Assignment form callback failed:",
                callbackError
            );
        }
    };


    // =====================================================
    // FORM CANCELLATION
    // =====================================================

    const handleCancel = () => {

        if (
            requestLockRef.current ||
            typeof onCancel !== "function"
        ) {
            return;
        }

        if (
            !isPublished &&
            (
                isDirty ||
                recoveryMode
            )
        ) {

            const confirmed =
                window.confirm(

                    recoveryMode

                        ? "So‘rov natijasi hali aniq emas. Formadan chiqishni xohlaysizmi?"

                        : "Saqlanmagan o‘zgarishlar yo‘qolishi mumkin. Formadan chiqishni xohlaysizmi?"
                );

            if (!confirmed) {
                return;
            }
        }

        onCancel();
    };


    // =====================================================
    // SHARED FIELD PROPS
    // =====================================================

    const sharedFieldProps = {

        values,
        errors,

        disabled: isDisabled,

        onFieldChange:
            handleFieldChange,

        onFieldsChange:
            handleFieldsChange,

    };


    // =====================================================
    // ACTIVE STEP RENDERER
    // =====================================================

    const renderActiveStep = () => {

        switch (activeStep) {

            // ============================================
            // BASIC
            // ============================================

            case "basic":

                return (
                    <MentorAssignmentBasicFields
                        {...sharedFieldProps}

                        onChange={
                            handleFieldChange
                        }

                        onBlur={
                            handleFieldBlur
                        }

                        topics={topics}
                        languages={languages}

                        topicsLoading={
                            topicsLoading
                        }

                        languagesLoading={
                            languagesLoading
                        }

                        topicsError={
                            topicsError
                        }

                        languagesError={
                            languagesError
                        }

                        onRetryTopics={
                            onRetryTopics
                        }

                        onRetryLanguages={
                            onRetryLanguages
                        }

                        limits={limits}
                    />
                );


            // ============================================
            // CONTENT
            // ============================================

            case "content":

                return (
                    <div className="space-y-4">

                        <MentorAssignmentContentFields
                            {...sharedFieldProps}

                            maxLength={
                                limits.maxDescriptionLength
                            }
                        />

                        <MentorAssignmentStarterCodeEditor
                            {...sharedFieldProps}

                            languages={languages}

                            theme={theme}

                            maxLength={
                                limits.maxSourceCodeLength
                            }
                        />

                    </div>
                );


            // ============================================
            // RULES
            // ============================================

            case "rules":

                return (
                    <MentorAssignmentSettingsFields
                        {...sharedFieldProps}

                        maxRewardCoins={
                            limits.maxRewardCoins
                        }

                        maxSubmissionAttempts={
                            limits.maxSubmissionAttempts
                        }
                    />
                );


            // ============================================
            // AUDIENCE
            // ============================================

            case "audience":

                return (
                    <div className="space-y-4">

                        <MentorAssignmentAudienceFields
                            {...studentCatalog}

                            {...sharedFieldProps}

                            currentUserId={
                                currentUserId
                            }
                        />

                        <MentorAssignmentNotificationFields
                            {...sharedFieldProps}
                        />

                    </div>
                );


            // ============================================
            // PREVIEW
            // ============================================

            case "preview":

                return (
                    <MentorAssignmentPreview
                        values={values}

                        topics={topics}

                        languages={languages}
                    />
                );

            default:

                return null;
        }
    };


    // =====================================================
    // MAIN RENDER
    // =====================================================

    return (
        <section
            ref={formRef}

            aria-label="Mentor topshiriq formasi"

            className="
                min-w-0 scroll-mt-24

                space-y-4
            "
        >

            {/* FORM HEADER */}

            <header
                className="
                    flex flex-wrap

                    items-start justify-between

                    gap-3

                    rounded-2xl border

                    border-slate-200/90

                    bg-white/95

                    p-4

                    shadow-sm

                    dark:border-white/[0.08]
                    dark:bg-[#101720]/95
                "
            >

                <div className="flex min-w-0 gap-3">

                    <div
                        className="
                            flex h-12 w-12 shrink-0

                            items-center justify-center

                            rounded-xl

                            bg-cyan-50

                            text-cyan-700

                            dark:bg-cyan-400/10
                            dark:text-cyan-300
                        "
                    >

                        <ClipboardList size={24}/>

                    </div>

                    <div className="min-w-0">

                        <p
                            className="
                                font-mono text-[10px]

                                font-bold tracking-wide

                                text-cyan-700

                                dark:text-cyan-400
                            "
                        >
                            FSOCIETY / MENTOR
                        </p>

                        <h1
                            className="
                                mt-1 text-lg font-bold

                                text-slate-900

                                dark:text-white
                            "
                        >
                            {
                                mode === "edit"

                                    ? "Topshiriqni tahrirlash"

                                    : "Yangi topshiriq yaratish"
                            }
                        </h1>

                        <p
                            className="
                                mt-1

                                text-xs leading-relaxed

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            Topshiriqni bosqichma-bosqich
                            tayyorlang va o‘quvchilarga
                            taqdim eting.
                        </p>

                    </div>

                </div>

                {
                    savedSlug && (
                        <span
                            className="
                                rounded-lg

                                bg-slate-100

                                px-3 py-1.5

                                text-[11px] font-medium

                                text-slate-600

                                dark:bg-white/[0.05]
                                dark:text-slate-300
                            "
                        >
                            {
                                isPublished

                                    ? "E’lon qilingan"

                                    : "Qoralama"
                            }
                        </span>
                    )
                }

            </header>


            {/* CONFIGURATION ERRORS */}

            {
                !hasService && (
                    <FormAlert
                        type="warning"

                        message="Assignment API service hali formaga ulanmagan."
                    />
                )
            }

            {
                missingEditIdentity && (
                    <FormAlert
                        message="Tahrirlanadigan topshiriq identifikatori mavjud emas."
                    />
                )
            }

            {
                !isEditableStatus &&
                !isPublished && (
                    <FormAlert
                        type="warning"

                        message="Faqat qoralama holatidagi topshiriqni tahrirlash mumkin."
                    />
                )
            }


            {/* FORM STEPS */}

            <MentorAssignmentFormSteps
                activeStep={activeStep}

                completedSteps={
                    completedSteps
                }

                visitedSteps={
                    visitedSteps
                }

                errorSteps={
                    errorSteps
                }

                mode={mode}

                disabled={isDisabled}

                onStepChange={
                    handleStepChange
                }
            />


            {/* REQUEST MESSAGES */}

            <FormAlert
                type={
                    recoveryMode

                        ? "warning"

                        : "error"
                }

                message={formError}
            />

            <FormAlert
                type="success"

                message={successMessage}
            />


            {/* ACTIVE STEP */}

            <form
                noValidate

                onSubmit={(event) => {

                    event.preventDefault();

                    if (
                        !isLastStep &&
                        !isDisabled
                    ) {

                        handleNext();
                    }
                }}
            >

                {renderActiveStep()}

            </form>


            {/* FORM ACTIONS */}

            <MentorAssignmentFormActions
                currentStep={
                    activeStepIndex + 1
                }

                totalSteps={
                    FORM_STEPS.length
                }

                isFirstStep={
                    isFirstStep
                }

                isLastStep={
                    isLastStep
                }

                isSaving={
                    isSaving
                }

                isPublishing={
                    isPublishing
                }

                isPublished={
                    isPublished
                }

                isDraftSaved={
                    isDraftSaved
                }

                isDirty={
                    isDirty
                }

                disabled={
                    disabled ||
                    !hasService ||
                    !isEditableStatus ||
                    missingEditIdentity
                }

                recoveryMode={
                    recoveryMode
                }

                onPrevious={
                    handlePrevious
                }

                onNext={
                    handleNext
                }

                onSaveDraft={() =>
                    submitAssignment("draft")
                }

                onPublish={() =>
                    submitAssignment("publish")
                }

                onCancel={
                    typeof onCancel === "function"

                        ? handleCancel

                        : undefined
                }
            />


            {/* FORM FOOTER */}

            <div
                className="
                    flex items-start gap-2

                    px-1

                    text-[11px]

                    leading-relaxed

                    text-slate-500

                    dark:text-slate-400
                "
            >

                <Info
                    size={15}

                    className="mt-0.5 shrink-0"
                />

                <p>
                    Qoralama topshiriqlar o‘quvchilarga
                    ko‘rsatilmaydi. Topshiriq e’lon
                    qilingandan keyin backend belgilagan
                    auditoriya uchun ochiladi.
                </p>

            </div>

        </section>
    );
}


export default MentorAssignmentForm;


// src/pages/assignments/mentor/MentorAssignmentEditPage.jsx

import React, {
    useEffect,
    useState,
} from "react";

import {
    useParams,
} from "react-router-dom";

import {
    useSelector,
} from "react-redux";


// =========================================================
// API SERVICE
// =========================================================

import AssignmentService, {

    getAssignmentError,

    normalizeAssignmentSlug,

} from "../../../services/assignments/assignmentsApi";


// =========================================================
// SHARED MENTOR FORM SCREEN
// =========================================================

import {

    getMentorUserId,

    hasMentorPermission,

    MentorAssignmentPageState,

    MentorAssignmentFormScreen,

} from "./MentorAssignmentCreatePage";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT EDIT PAGE
// =========================================================
//
// Responsibilities:
//
// - Authentication validation
// - Mentor permission validation
// - Assignment slug validation
// - Assignment detail loading
// - Assignment ownership validation
// - Draft status validation
// - Complete form payload verification
// - Request cancellation
// - Cross-account state isolation
// - Shared form screen integration
//
// =========================================================


// =========================================================
// REQUEST STATUS
// =========================================================

const REQUEST_STATUS = Object.freeze({

    IDLE: "idle",

    LOADING: "loading",

    SUCCEEDED: "succeeded",

    FAILED: "failed",

});


// =========================================================
// EDITABLE ASSIGNMENT STATUS
// =========================================================

const EDITABLE_STATUS = "draft";


// =========================================================
// REQUIRED EDIT FIELDS
// =========================================================
//
// The edit page must not initialize missing fields
// with defaults and accidentally overwrite existing data.
//
// All writable assignment values must be returned
// by the mentor detail response.
//
// =========================================================

const REQUIRED_EDIT_FIELDS = Object.freeze([

    "slug",

    "status",

    "title",

    "summary",

    "topic",

    "language",

    "difficulty",

    "description",

    "starter_code",

    "reward_coins",

    "deadline",

    "require_comments",

    "allow_resubmission",

    "max_attempts",

    "audience",

    "selected_students",

    "notify_website",

    "notify_telegram",

]);


// =========================================================
// HELPERS
// =========================================================

const isRecord = (value) =>

    value !== null &&

    typeof value === "object" &&

    !Array.isArray(value);


const isValidSlug = (slug) => {

    if (
        typeof slug !== "string" ||
        !slug.trim() ||
        slug.length > 180
    ) {
        return false;
    }

    return /^[a-zA-Z0-9_-]+$/
        .test(slug);
};


// =========================================================
// NORMALIZE ASSIGNMENT RESPONSE
// =========================================================

const unwrapAssignment = (response) => {

    const assignment =

        response?.assignment ??

        response?.data?.assignment ??

        response?.data ??

        response;

    if (!isRecord(assignment)) {

        throw new Error(
            "Topshiriq noto‘g‘ri formatda qaytdi."
        );
    }

    return assignment;
};


// =========================================================
// ASSIGNMENT OWNER ID
// =========================================================

const getAssignmentOwnerId = (
    assignment
) => {

    const owner =

        assignment?.created_by ??

        assignment?.created_by_id;

    if (isRecord(owner)) {

        return getMentorUserId(owner);
    }

    return getMentorUserId({

        id: owner,

    });
};


// =========================================================
// ASSIGNMENT OWNERSHIP VALIDATION
// =========================================================

const verifyAssignmentOwner = (
    assignment,
    userId
) => {

    const ownerId =
        getAssignmentOwnerId(
            assignment
        );

    if (!ownerId) {

        return {

            valid: false,

            reason: "missing_owner",

        };
    }

    if (
        ownerId !== String(userId)
    ) {

        return {

            valid: false,

            reason: "forbidden",

        };
    }

    return {

        valid: true,

        reason: null,

    };
};


// =========================================================
// CHECK COMPLETE EDIT PAYLOAD
// =========================================================

const getMissingEditFields = (
    assignment
) => {

    return REQUIRED_EDIT_FIELDS.filter(
        (field) =>

            !Object.prototype.hasOwnProperty.call(

                assignment,

                field

            )
    );
};


const getInvalidEditFields = (
    assignment
) => {

    const invalidFields =
        [];

    const textFields = [

        "title",

        "summary",

        "description",

        "starter_code",

    ];

    textFields.forEach(
        (field) => {

            if (
                typeof assignment[field] !== "string"
            ) {

                invalidFields.push(field);
            }
        }
    );


    // =====================================================
    // RELATED CATALOG VALUES
    // =====================================================

    ["topic", "language"].forEach(
        (field) => {

            const value =
                assignment[field];

            const id =
                isRecord(value)

                    ? getMentorUserId(value)

                    : getMentorUserId({
                        id: value,
                    });

            if (!id) {

                invalidFields.push(field);
            }
        }
    );


    // =====================================================
    // DIFFICULTY / AUDIENCE
    // =====================================================

    if (
        !["easy", "medium", "hard"]
            .includes(assignment.difficulty)
    ) {

        invalidFields.push(
            "difficulty"
        );
    }

    if (
        !["all", "selected"]
            .includes(assignment.audience)
    ) {

        invalidFields.push(
            "audience"
        );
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
                typeof assignment[field] !== "boolean"
            ) {

                invalidFields.push(field);
            }
        }
    );


    // =====================================================
    // REWARD
    // =====================================================

    if (
        !Number.isSafeInteger(
            assignment.reward_coins
        ) ||

        assignment.reward_coins < 0
    ) {

        invalidFields.push(
            "reward_coins"
        );
    }


    // =====================================================
    // MAXIMUM ATTEMPTS
    // =====================================================

    if (
        assignment.max_attempts !== null &&

        (
            !Number.isSafeInteger(
                assignment.max_attempts
            ) ||

            assignment.max_attempts < 1
        )
    ) {

        invalidFields.push(
            "max_attempts"
        );
    }

    if (
        assignment.allow_resubmission === false &&

        assignment.max_attempts !== null &&

        assignment.max_attempts !== 1
    ) {

        invalidFields.push(
            "max_attempts"
        );
    }


    // =====================================================
    // DEADLINE
    // =====================================================

    if (
        assignment.deadline !== null
    ) {

        const deadline =
            assignment.deadline;

        if (
            typeof deadline !== "string" ||

            !/(?:Z|[+-]\d{2}:\d{2})$/i
                .test(deadline) ||

            !Number.isFinite(
                new Date(deadline).getTime()
            )
        ) {

            invalidFields.push(
                "deadline"
            );
        }
    }


    // =====================================================
    // SELECTED STUDENTS
    // =====================================================

    if (
        !Array.isArray(
            assignment.selected_students
        )
    ) {

        invalidFields.push(
            "selected_students"
        );

    } else {

        const hasInvalidStudent =
            assignment.selected_students.some(
                (student) => {

                    const id =
                        isRecord(student)

                            ? getMentorUserId(
                                student
                            )

                            : getMentorUserId({
                                id: student,
                            });

                    return !id;
                }
            );

        if (hasInvalidStudent) {

            invalidFields.push(
                "selected_students"
            );
        }

        if (
            assignment.audience === "all" &&

            assignment.selected_students.length > 0
        ) {

            invalidFields.push(
                "selected_students"
            );
        }
    }

    return Array.from(
        new Set(invalidFields)
    );
};


// =========================================================
// ERROR HELPER
// =========================================================

const createPageError = ({

    message,

    status = null,

    code = null,

}) => ({

    message,

    status,

    code,

});


// =========================================================
// EDITABLE ASSIGNMENT CONTENT
// =========================================================

function MentorAssignmentEditContent({

    slug,

    userId,

}) {

    const [requestVersion, setRequestVersion] =
        useState(0);

    const [requestState, setRequestState] =
        useState({

            status: REQUEST_STATUS.IDLE,

            assignment: null,

            error: null,

        });


    // =====================================================
    // FETCH ASSIGNMENT
    // =====================================================

    useEffect(() => {

        let active = true;

        const controller =
            new AbortController();

        setRequestState({

            status:
                REQUEST_STATUS.LOADING,

            assignment:
                null,

            error:
                null,

        });


        const loadAssignment = async () => {

            try {

                const normalizedSlug =
                    normalizeAssignmentSlug(
                        slug
                    );

                const response =
                    await AssignmentService
                        .getAssignment(

                            normalizedSlug,

                            {

                                signal:
                                    controller.signal,

                            }
                        );

                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                const assignment =
                    unwrapAssignment(
                        response
                    );


                // =========================================
                // VALIDATE RESPONSE IDENTITY
                // =========================================

                if (
                    assignment.slug !== normalizedSlug
                ) {

                    setRequestState({

                        status:
                            REQUEST_STATUS.FAILED,

                        assignment:
                            null,

                        error:
                            createPageError({

                                code:
                                    "identity_mismatch",

                                message:
                                    "Server boshqa topshiriq ma’lumotlarini qaytardi.",

                            }),

                    });

                    return;
                }


                // =========================================
                // OWNERSHIP VALIDATION
                // =========================================

                const ownership =
                    verifyAssignmentOwner(

                        assignment,

                        userId

                    );

                if (!ownership.valid) {

                    const missingOwner =

                        ownership.reason ===
                        "missing_owner";

                    setRequestState({

                        status:
                            REQUEST_STATUS.FAILED,

                        assignment:
                            null,

                        error:
                            createPageError({

                                status:

                                    missingOwner
                                        ? null
                                        : 403,

                                code:
                                    ownership.reason,

                                message:

                                    missingOwner

                                        ? "Server topshiriq egasini tasdiqlash uchun kerakli ma’lumotni qaytarmadi."

                                        : "Faqat o‘zingiz yaratgan topshiriqni tahrirlashingiz mumkin.",

                            }),

                    });

                    return;
                }


                // =========================================
                // STATUS VALIDATION
                // =========================================

                if (
                    assignment.status !==
                    EDITABLE_STATUS
                ) {

                    setRequestState({

                        status:
                            REQUEST_STATUS.FAILED,

                        assignment:
                            null,

                        error:
                            createPageError({

                                status: 409,

                                code:
                                    "assignment_not_draft",

                                message:
                                    "Faqat qoralama holatidagi topshiriqni tahrirlash mumkin.",

                            }),

                    });

                    return;
                }


                // =========================================
                // COMPLETE PAYLOAD VALIDATION
                // =========================================

                const missingFields =
                    getMissingEditFields(
                        assignment
                    );

                if (missingFields.length > 0) {

                    setRequestState({

                        status:
                            REQUEST_STATUS.FAILED,

                        assignment:
                            null,

                        error:
                            createPageError({

                                code:
                                    "incomplete_assignment",

                                message:

                                    "Topshiriq ma’lumotlari to‘liq emas. " +

                                    "Yetishmayotgan fieldlar: " +

                                    missingFields.join(", "),

                            }),

                    });

                    return;
                }


                const invalidFields =
                    getInvalidEditFields(
                        assignment
                    );

                if (invalidFields.length > 0) {

                    setRequestState({

                        status:
                            REQUEST_STATUS.FAILED,

                        assignment:
                            null,

                        error:
                            createPageError({

                                code:
                                    "invalid_assignment_fields",

                                message:

                                    "Serverdan noto‘g‘ri formatdagi fieldlar qaytdi: " +

                                    invalidFields.join(", "),

                            }),

                    });

                    return;
                }


                // =========================================
                // SUCCESS
                // =========================================

                setRequestState({

                    status:
                        REQUEST_STATUS.SUCCEEDED,

                    assignment,

                    error:
                        null,

                });

            } catch (error) {

                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                const normalizedError =
                    getAssignmentError(error);

                if (
                    normalizedError.isAborted
                ) {
                    return;
                }

                setRequestState({

                    status:
                        REQUEST_STATUS.FAILED,

                    assignment:
                        null,

                    error:
                        normalizedError,

                });
            }
        };


        loadAssignment();


        // ================================================
        // REQUEST CLEANUP
        // ================================================

        return () => {

            active = false;

            controller.abort();
        };

    }, [
        slug,
        userId,
        requestVersion,
    ]);


    // =====================================================
    // RETRY
    // =====================================================

    const handleRetry = () => {

        setRequestState({

            status:
                REQUEST_STATUS.LOADING,

            assignment:
                null,

            error:
                null,

        });

        setRequestVersion(
            (previous) => previous + 1
        );
    };


    // =====================================================
    // LOADING
    // =====================================================

    if (

        requestState.status ===
            REQUEST_STATUS.IDLE ||

        requestState.status ===
            REQUEST_STATUS.LOADING

    ) {

        return (
            <MentorAssignmentPageState

                type="loading"

                title="Topshiriq yuklanmoqda"

                description={
                    "Qoralama ma’lumotlari va " +
                    "tahrirlash huquqi tekshirilmoqda."
                }
            />
        );
    }


    // =====================================================
    // ERROR
    // =====================================================

    if (
        requestState.status ===
        REQUEST_STATUS.FAILED
    ) {

        const error =
            requestState.error;

        const isForbidden =

            error?.status === 403 ||

            error?.status === 401;

        const isNotFound =

            error?.status === 404;

        const isNotDraft =

            error?.code ===
            "assignment_not_draft";

        const title =

            isForbidden

                ? "Ruxsat mavjud emas"

                : isNotFound

                    ? "Topshiriq topilmadi"

                    : isNotDraft

                        ? "Tahrirlash mumkin emas"

                        : "Topshiriqni ochib bo‘lmadi";


        const canRetry =

            !isForbidden &&

            !isNotFound &&

            !isNotDraft;


        return (
            <MentorAssignmentPageState

                type={

                    isForbidden

                        ? "forbidden"

                        : "error"
                }

                title={title}

                description={

                    error?.message ||

                    "Topshiriq ma’lumotlarini yuklashda xatolik yuz berdi."
                }

                onRetry={

                    canRetry

                        ? handleRetry

                        : undefined
                }
            />
        );
    }


    // =====================================================
    // EMPTY RESPONSE GUARD
    // =====================================================

    const assignment =
        requestState.assignment;

    if (!assignment) {

        return (
            <MentorAssignmentPageState

                type="error"

                title="Topshiriq ma’lumotlari mavjud emas"

                description={
                    "Serverdan kerakli ma’lumotlar olinmadi."
                }

                onRetry={
                    handleRetry
                }
            />
        );
    }


    // =====================================================
    // AUTHORIZED EDIT FORM
    // =====================================================
    //
    // The form is mounted only after the assignment
    // is fully loaded and validated.
    //
    // This prevents accidental overwriting of existing
    // data with default empty form values.
    //
    // =====================================================

    return (
        <MentorAssignmentFormScreen

            key={
                `edit:${userId}:${assignment.slug}`
            }

            mode="edit"

            userId={userId}

            initialAssignment={
                assignment
            }
        />
    );
}


// =========================================================
// EDIT PAGE — AUTHENTICATION GUARD
// =========================================================

function MentorAssignmentEditPage() {

    const { slug } =
        useParams();

    const {

        user,

        isLoggedIn,

        isLoading,

    } = useSelector(
        (state) => state.auth
    );

    const userId =
        getMentorUserId(user);


    // =====================================================
    // AUTH LOADING
    // =====================================================

    if (isLoading) {

        return (
            <MentorAssignmentPageState

                type="loading"

                title="Mentor huquqlari tekshirilmoqda"

                description={
                    "Hisob ma’lumotlari yuklanmoqda."
                }
            />
        );
    }


    // =====================================================
    // AUTHENTICATION REQUIRED
    // =====================================================

    if (
        !isLoggedIn ||
        !userId
    ) {

        return (
            <MentorAssignmentPageState

                type="forbidden"

                title="Tizimga kirish talab qilinadi"

                description={
                    "Topshiriqni tahrirlash uchun " +
                    "FSociety hisobingizga kiring."
                }
            />
        );
    }


    // =====================================================
    // MENTOR PERMISSION
    // =====================================================

    if (!hasMentorPermission(user)) {

        return (
            <MentorAssignmentPageState

                type="forbidden"

                title="Mentor huquqi talab qilinadi"

                description={
                    "Topshiriqlarni tahrirlash " +
                    "faqat faol mentorlar uchun mavjud."
                }
            />
        );
    }


    // =====================================================
    // SLUG VALIDATION
    // =====================================================

    if (!isValidSlug(slug)) {

        return (
            <MentorAssignmentPageState

                type="error"

                title="Topshiriq manzili noto‘g‘ri"

                description={
                    "URL orqali noto‘g‘ri " +
                    "topshiriq identifikatori yuborilgan."
                }
            />
        );
    }


    // =====================================================
    // AUTHORIZED CONTENT
    // =====================================================

    return (
        <MentorAssignmentEditContent

            key={`edit:${userId}:${slug}`}

            userId={userId}

            slug={slug}
        />
    );
}


export default MentorAssignmentEditPage;

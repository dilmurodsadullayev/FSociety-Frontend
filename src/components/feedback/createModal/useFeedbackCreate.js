
// src/components/feedback/createModal/useFeedbackCreate.js

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import FeedbackService from "../../../services/feedback";

import { siteToast } from "../../ui/AuthToast";

import {
    FEEDBACK_DEFAULT_TYPE,
    FEEDBACK_MESSAGE_MIN_LENGTH,
    FEEDBACK_TITLE_MAX_LENGTH,
    FEEDBACK_TITLE_MIN_LENGTH,
    FEEDBACK_TYPES,
    getFeedbackTypeConfig,
    validateFeedbackFile,
} from "../feedbackConfig";

import {
    getFeedbackErrorMessage,
} from "../feedbackHelpers";


// =========================================================
// DEFAULT ERRORS
// =========================================================

const EMPTY_ERRORS = Object.freeze({
    feedbackType: "",
    title: "",
    message: "",
    screenshot: "",
});


// =========================================================
// VALIDATE FEEDBACK FORM
// =========================================================

const validateForm = ({
    feedbackType,
    title,
    message,
    screenshot,
}) => {
    const errors = { ...EMPTY_ERRORS };

    const validType = FEEDBACK_TYPES.some(
        (item) => item.value === feedbackType
    );

    if (!validType) {
        errors.feedbackType =
            "Feedback turini to‘g‘ri tanlang.";
    }

    const cleanTitle =
        String(title ?? "").trim();

    const cleanMessage =
        String(message ?? "").trim();

    // TITLE VALIDATION

    if (
        cleanTitle.length <
        FEEDBACK_TITLE_MIN_LENGTH
    ) {
        errors.title =
            `Sarlavha kamida ${FEEDBACK_TITLE_MIN_LENGTH} ` +
            "ta belgidan iborat bo‘lishi kerak.";
    } else if (
        cleanTitle.length >
        FEEDBACK_TITLE_MAX_LENGTH
    ) {
        errors.title =
            `Sarlavha ${FEEDBACK_TITLE_MAX_LENGTH} ` +
            "ta belgidan oshmasligi kerak.";
    }

    // MESSAGE VALIDATION

    if (
        cleanMessage.length <
        FEEDBACK_MESSAGE_MIN_LENGTH
    ) {
        errors.message =
            `Feedback matni kamida ${FEEDBACK_MESSAGE_MIN_LENGTH} ` +
            "ta belgidan iborat bo‘lishi kerak.";
    }

    // SCREENSHOT VALIDATION

    const fileValidation =
        validateFeedbackFile(screenshot);

    if (!fileValidation.valid) {
        errors.screenshot =
            fileValidation.error;
    }

    return errors;
};


// =========================================================
// FIRST VALIDATION ERROR
// =========================================================

const getFirstError = (errors) => (
    errors.feedbackType ||
    errors.title ||
    errors.message ||
    errors.screenshot ||
    ""
);


// =========================================================
// POSSIBLE REWARD NORMALIZATION
//
// The configured reward is not an actual payment.
// =========================================================

const normalizePossibleReward = (value) => {
    if (
        value === null ||
        value === undefined ||
        (
            typeof value !== "number" &&
            typeof value !== "string"
        ) ||
        (
            typeof value === "string" &&
            !value.trim()
        )
    ) {
        return null;
    }

    const number = Number(value);

    return (
        Number.isFinite(number) &&
        number > 0
    )
        ? number
        : null;
};


// =========================================================
// FSOCIETY — FEEDBACK CREATE CONTROLLER
//
// Existing API contract:
//
// FeedbackService.createFeedback({
//     feedbackType,
//     title,
//     message,
//     screenshot,
// });
//
// Existing props:
// - isOpen
// - onClose
// - onCreated
//
// New optional prop:
// - showSuccessScreen
//
// Backward-compatible default:
// - Success toast
// - Close modal automatically
//
// When showSuccessScreen is enabled:
// - Expose success information
// - Keep modal open
// - Prevent duplicate submissions
// =========================================================

const useFeedbackCreate = ({
    isOpen = false,

    onClose,
    onCreated,

    showSuccessScreen = false,
} = {}) => {

    // =====================================================
    // FORM STATE
    // =====================================================

    const [
        feedbackType,
        setFeedbackType,
    ] = useState(FEEDBACK_DEFAULT_TYPE);

    const [title, setTitle] = useState("");

    const [message, setMessage] = useState("");

    const [
        screenshot,
        setScreenshot,
    ] = useState(null);

    // =====================================================
    // REQUEST STATE
    // =====================================================

    const [
        isSubmitting,
        setIsSubmitting,
    ] = useState(false);

    const [error, setError] = useState("");

    const [
        fieldErrors,
        setFieldErrors,
    ] = useState({
        ...EMPTY_ERRORS,
    });

    // =====================================================
    // SUCCESS STATE
    // =====================================================

    const [success, setSuccess] =
        useState(null);

    // =====================================================
    // LIFECYCLE AND REQUEST REFS
    // =====================================================

    const mountedRef = useRef(false);

    const submitLockRef = useRef(false);

    const successLockRef = useRef(false);

    const isOpenRef = useRef(isOpen);

    const onCloseRef = useRef(onClose);

    const onCreatedRef = useRef(onCreated);

    const showSuccessScreenRef =
        useRef(showSuccessScreen);

    isOpenRef.current =
        Boolean(isOpen);

    onCloseRef.current = onClose;

    onCreatedRef.current = onCreated;

    showSuccessScreenRef.current =
        Boolean(showSuccessScreen);

    // =====================================================
    // SELECTED FEEDBACK TYPE
    // =====================================================

    const selectedType = useMemo(
        () => getFeedbackTypeConfig(
            feedbackType
        ),

        [feedbackType]
    );

    // =====================================================
    // MOUNT LIFECYCLE
    // =====================================================

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    // =====================================================
    // RESET FORM FIELDS
    // =====================================================

    const resetFields = useCallback(() => {
        setFeedbackType(
            FEEDBACK_DEFAULT_TYPE
        );

        setTitle("");
        setMessage("");
        setScreenshot(null);

        setError("");

        setFieldErrors({
            ...EMPTY_ERRORS,
        });
    }, []);

    // =====================================================
    // RESET COMPLETE FORM
    // =====================================================

    const resetForm = useCallback(() => {
        if (submitLockRef.current) {
            return;
        }

        successLockRef.current = false;

        setSuccess(null);

        resetFields();
    }, [resetFields]);

    // =====================================================
    // EXTERNAL MODAL CLOSE
    // =====================================================

    useEffect(() => {
        if (
            !isOpen &&
            !submitLockRef.current
        ) {
            resetForm();
        }
    }, [isOpen, resetForm]);

    // =====================================================
    // FIELD ERROR CLEAR
    // =====================================================

    const clearFieldError = useCallback(
        (field) => {
            setFieldErrors((previous) => {
                if (!previous[field]) {
                    return previous;
                }

                return {
                    ...previous,

                    [field]: "",
                };
            });

            setError("");
        },
        []
    );

    // =====================================================
    // TYPE CHANGE
    // =====================================================

    const handleTypeChange = useCallback(
        (nextType) => {
            if (
                submitLockRef.current ||
                successLockRef.current
            ) {
                return;
            }

            const validType =
                FEEDBACK_TYPES.some(
                    (item) =>
                        item.value === nextType
                );

            if (!validType) {
                const validationMessage =
                    "Feedback turi noto‘g‘ri.";

                setError(validationMessage);

                setFieldErrors((previous) => ({
                    ...previous,

                    feedbackType:
                        validationMessage,
                }));

                return;
            }

            setFeedbackType(nextType);

            clearFieldError(
                "feedbackType"
            );
        },

        [clearFieldError]
    );

    // =====================================================
    // TITLE CHANGE
    // =====================================================

    const handleTitleChange = useCallback(
        (value) => {
            if (
                submitLockRef.current ||
                successLockRef.current
            ) {
                return;
            }

            setTitle(
                String(value ?? "")
            );

            clearFieldError("title");
        },

        [clearFieldError]
    );

    // =====================================================
    // MESSAGE CHANGE
    // =====================================================

    const handleMessageChange = useCallback(
        (value) => {
            if (
                submitLockRef.current ||
                successLockRef.current
            ) {
                return;
            }

            setMessage(
                String(value ?? "")
            );

            clearFieldError("message");
        },

        [clearFieldError]
    );

    // =====================================================
    // SCREENSHOT CHANGE
    // =====================================================

    const handleScreenshotChange = useCallback(
        (file) => {
            if (
                submitLockRef.current ||
                successLockRef.current
            ) {
                return;
            }

            if (!file) {
                setScreenshot(null);

                clearFieldError(
                    "screenshot"
                );

                return;
            }

            const validation =
                validateFeedbackFile(file);

            if (!validation.valid) {
                setError(
                    validation.error
                );

                setFieldErrors((previous) => ({
                    ...previous,

                    screenshot:
                        validation.error,
                }));

                siteToast.warning(
                    validation.error
                );

                return;
            }

            setScreenshot(file);

            clearFieldError(
                "screenshot"
            );
        },

        [clearFieldError]
    );

    // =====================================================
    // SCREENSHOT VALIDATION ERROR
    // =====================================================

    const handleScreenshotValidationError =
        useCallback(
            (validationMessage) => {
                if (
                    submitLockRef.current ||
                    successLockRef.current
                ) {
                    return;
                }

                const text = String(
                    validationMessage ?? ""
                ).trim();

                if (!text) {
                    return;
                }

                setError(text);

                setFieldErrors((previous) => ({
                    ...previous,

                    screenshot: text,
                }));

                siteToast.warning(text);
            },
            []
        );

    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const handleClose = useCallback(() => {
        if (submitLockRef.current) {
            return;
        }

        resetForm();

        if (
            typeof onCloseRef.current ===
            "function"
        ) {
            onCloseRef.current();
        }
    }, [resetForm]);

    // =====================================================
    // NOTIFY PARENT
    //
    // Parent callback errors must not convert
    // a successful API response into a failed creation.
    // =====================================================

    const notifyCreated = useCallback(
        (createdFeedback) => {
            if (
                typeof onCreatedRef.current !==
                "function"
            ) {
                return;
            }

            try {
                const result =
                    onCreatedRef.current(
                        createdFeedback
                    );

                if (
                    result &&
                    typeof result.catch === "function"
                ) {
                    result.catch((callbackError) => {
                        console.error(
                            "Feedback onCreated error:",
                            callbackError
                        );
                    });
                }
            } catch (callbackError) {
                console.error(
                    "Feedback onCreated error:",
                    callbackError
                );
            }
        },
        []
    );

    // =====================================================
    // CLOSE AFTER LEGACY SUCCESS
    // =====================================================

    const closeAfterSuccess = useCallback(() => {
        try {
            onCloseRef.current?.();
        } catch (closeError) {
            console.error(
                "Feedback onClose error:",
                closeError
            );
        }
    }, []);

    // =====================================================
    // CREATE FEEDBACK
    // =====================================================

    const handleSubmit = useCallback(
        async (event) => {
            event?.preventDefault?.();

            // ============================================
            // PREVENT DUPLICATE SUBMISSIONS
            // ============================================

            if (
                !mountedRef.current ||
                !isOpenRef.current ||
                submitLockRef.current ||
                successLockRef.current
            ) {
                return false;
            }

            // ============================================
            // CLIENT VALIDATION
            // ============================================

            const errors = validateForm({
                feedbackType,
                title,
                message,
                screenshot,
            });

            const validationMessage =
                getFirstError(errors);

            setFieldErrors(errors);

            if (validationMessage) {
                setError(validationMessage);

                siteToast.warning(
                    validationMessage
                );

                return false;
            }

            // ============================================
            // SUBMISSION SNAPSHOT
            // ============================================

            const submittedType =
                feedbackType;

            const submittedTitle =
                title.trim();

            const submittedMessage =
                message.trim();

            const submittedScreenshot =
                screenshot;

            const possibleReward =
                normalizePossibleReward(
                    getFeedbackTypeConfig(
                        submittedType
                    ).reward
                );

            // ============================================
            // LOCK REQUEST
            // ============================================

            submitLockRef.current = true;

            setIsSubmitting(true);
            setError("");

            const toastId = siteToast.loading(
                "Feedback yuborilmoqda..."
            );

            let createdFeedback;

            let requestSucceeded = false;

            // ============================================
            // API REQUEST
            // ============================================

            try {
                const response =
                    await FeedbackService.createFeedback({
                        feedbackType:
                            submittedType,

                        title:
                            submittedTitle,

                        message:
                            submittedMessage,

                        screenshot:
                            submittedScreenshot,
                    });

                createdFeedback =
                    response?.feedback ??
                    response;

                requestSucceeded = true;

                // Lock the successful form before
                // releasing the request lock.

                successLockRef.current = true;

            } catch (requestError) {
                const errorMessage =
                    getFeedbackErrorMessage(
                        requestError,

                        "Feedback yuborishda xatolik yuz berdi."
                    );

                if (
                    mountedRef.current &&
                    isOpenRef.current
                ) {
                    setError(errorMessage);
                }

                siteToast.update(
                    toastId,
                    "error",
                    errorMessage
                );

            } finally {
                submitLockRef.current = false;

                if (mountedRef.current) {
                    setIsSubmitting(false);
                }
            }

            if (!requestSucceeded) {
                return false;
            }

            // ============================================
            // API SUCCESS
            // ============================================

            siteToast.update(
                toastId,

                "success",

                "Feedbackingiz yuborildi. Fikringiz uchun rahmat!"
            );

            // The request succeeded even if
            // the user has left this page.

            if (!mountedRef.current) {
                return true;
            }

            const modalStillOpen =
                isOpenRef.current;

            const shouldShowSuccess =
                modalStillOpen &&
                showSuccessScreenRef.current;

            // ============================================
            // SUCCESS INFORMATION
            //
            // Reward remains a possible reward.
            // Actual FCoin balance is never changed here.
            // ============================================

            const successData = {
                id:
                    createdFeedback?.id ??
                    null,

                feedbackType:
                    submittedType,

                title:
                    submittedTitle,

                reward:
                    possibleReward,
            };

            // ============================================
            // CLEAR SENSITIVE FORM CONTENT
            // ============================================

            resetFields();

            // ============================================
            // SHOW SUCCESS OR KEEP LEGACY BEHAVIOR
            // ============================================

            if (shouldShowSuccess) {
                setSuccess(successData);
            } else {
                setSuccess(null);
            }

            // ============================================
            // PARENT CALLBACK
            //
            // Refresh feedback list and statistics
            // using the existing parent controller.
            // ============================================

            if (modalStillOpen) {
                notifyCreated(
                    createdFeedback
                );
            }

            // ============================================
            // CLOSE ONLY IN LEGACY MODE
            // ============================================

            if (!shouldShowSuccess) {
                if (modalStillOpen) {
                    closeAfterSuccess();
                } else {
                    successLockRef.current = false;
                }
            }

            return true;
        },

        [
            feedbackType,
            title,
            message,
            screenshot,
            resetFields,
            notifyCreated,
            closeAfterSuccess,
        ]
    );

    // =====================================================
    // PUBLIC CONTROLLER API
    // =====================================================

    return {
        // FORM VALUES

        feedbackType,
        title,
        message,
        screenshot,
        selectedType,

        // REQUEST STATE

        isSubmitting,
        error,
        fieldErrors,

        // SUCCESS STATE

        success,

        isSuccess: Boolean(success),

        // FORM HANDLERS

        handleTypeChange,

        handleTitleChange,

        handleMessageChange,

        handleScreenshotChange,

        handleScreenshotValidationError,

        handleSubmit,

        handleClose,

        resetForm,
    };
};


// =========================================================
// EXPORT
// =========================================================

export default useFeedbackCreate;

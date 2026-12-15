
// src/components/feedback/FeedbackCreateModal.jsx

import React, { memo } from "react";

import FeedbackCreateModalShell from "./createModal/FeedbackCreateModalShell";
import FeedbackTypeSelector from "./createModal/FeedbackTypeSelector";
import FeedbackTextFields from "./createModal/FeedbackTextFields";
import FeedbackScreenshotField from "./createModal/FeedbackScreenshotField";
import FeedbackRewardInfo from "./createModal/FeedbackRewardInfo";

import useFeedbackCreate from "./createModal/useFeedbackCreate";


// =========================================================
// FIELD ERROR
// =========================================================

const FeedbackFieldError = memo(({ message }) => {
    if (!message) {
        return null;
    }

    return (
        <p
            role="alert"
            className="
                mt-2 min-w-0
                break-words
                [overflow-wrap:anywhere]
                text-xs font-medium
                leading-relaxed
                text-rose-700
                dark:text-rose-300
            "
        >
            {message}
        </p>
    );
});

FeedbackFieldError.displayName = "FeedbackFieldError";


// =========================================================
// FSOCIETY — FEEDBACK CREATE MODAL
//
// Preserved:
// - Public props
// - Feedback type selector
// - Title and message fields
// - Screenshot upload
// - Field validation
// - FCoin reward information
//
// Added:
// - Successful submission screen
// - Thank you message
// - Possible FCoin reward
//
// No direct API requests.
// =========================================================

const FeedbackCreateModal = ({
    isOpen = false,
    onClose,
    onCreated,
}) => {
    const {
        // Form values
        feedbackType,
        title,
        message,
        screenshot,

        // Request state
        isSubmitting,
        error,
        fieldErrors,

        // Success state
        success,
        isSuccess,

        // Field handlers
        handleTypeChange,
        handleTitleChange,
        handleMessageChange,
        handleScreenshotChange,
        handleScreenshotValidationError,

        // Form actions
        handleSubmit,
        handleClose,
    } = useFeedbackCreate({
        isOpen,
        onClose,
        onCreated,
        showSuccessScreen: true,
    });

    const fieldsDisabled = Boolean(
        isSubmitting || isSuccess
    );

    return (
        <FeedbackCreateModalShell
            isOpen={isOpen}
            onClose={handleClose}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            error={error}
            success={success}
        >
            {/* FEEDBACK TYPE */}

            <div className="min-w-0">
                <FeedbackTypeSelector
                    value={feedbackType}
                    onChange={handleTypeChange}
                    disabled={fieldsDisabled}
                    showReward
                />

                <FeedbackFieldError
                    message={fieldErrors?.feedbackType}
                />
            </div>


            {/* TITLE AND MESSAGE */}

            <FeedbackTextFields
                title={title}
                message={message}
                feedbackType={feedbackType}
                onTitleChange={handleTitleChange}
                onMessageChange={handleMessageChange}
                disabled={fieldsDisabled}
                titleError={fieldErrors?.title}
                messageError={fieldErrors?.message}
            />


            {/* SCREENSHOT UPLOAD */}

            <div className="min-w-0">
                <FeedbackScreenshotField
                    screenshot={screenshot}
                    onChange={handleScreenshotChange}
                    onValidationError={
                        handleScreenshotValidationError
                    }
                    disabled={fieldsDisabled}
                />

                <FeedbackFieldError
                    message={fieldErrors?.screenshot}
                />
            </div>


            {/* FCOIN INFORMATION */}

            <FeedbackRewardInfo
                feedbackType={feedbackType}
                showHeading
            />
        </FeedbackCreateModalShell>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackCreateModal);

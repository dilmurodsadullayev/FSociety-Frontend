// src/components/CommentForm.jsx

import React, {
    memo,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AlertTriangle,
    CheckCircle2,
    Loader2,
    Send,
    UserRound,
} from "lucide-react";

// =========================================================
// ASSETS
// =========================================================

import UserImage from "../assests/userImage.jpeg";

// =========================================================
// COMPONENTS
// =========================================================

import PublicFramedAvatar from "./ui/PublicFramedAvatar";

// =========================================================
// SERVICES
// =========================================================

import { BACKEND_URL } from "../services/config";

import CommentService from "../services/comments";

// =========================================================
// REDUX ACTIONS
// =========================================================

import {
    postCommentFailure,
    postCommentStart,
    postCommentSuccess,
} from "../features/comments/Comment";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./home/main/homeStyles";

// =========================================================
// FSOCIETY — COMMENT FORM
// =========================================================
//
// Features:
//
// - Embedded / standalone presentation
// - Compact form layout
// - Public equipped profile frame
// - User avatar fallback
// - 150-character message limit
// - Remaining characters counter
// - Empty message validation
// - Authentication validation
// - Duplicate submission protection
// - Redux integration
// - Backend validation messages
// - Submission loading state
// - Success feedback
// - Success timer cleanup
// - Refresh comments after successful submission
// - Dark / Light mode
// - Responsive layout
// - Accessible form labels
//
// Removed:
//
// - Decorative background glow
// - Duplicate panel when embedded
// - Decorative message icon
// - Excessive padding and spacing
//
// =========================================================

// =========================================================
// CONSTANTS
// =========================================================

const MAX_MESSAGE_LENGTH = 150;

const SUCCESS_DURATION = 1800;

const EMPTY_AUTH_STATE = {};

// =========================================================
// AVATAR URL
// =========================================================

const getImageUrl = (value) => {
    if (!value) {
        return UserImage;
    }

    const image =
        typeof value === "object"
            ? value.image ||
              value.url ||
              value.file
            : value;

    if (typeof image !== "string") {
        return UserImage;
    }

    const source = image.trim();

    if (!source) {
        return UserImage;
    }

    if (/^https?:\/\//i.test(source)) {
        return source;
    }

    if (source.startsWith("//")) {
        return `https:${source}`;
    }

    if (
        source.startsWith("blob:") ||
        /^data:image\//i.test(source)
    ) {
        return source;
    }

    // Reject unsupported URL schemes.

    if (/^[a-z][a-z\d+.-]*:/i.test(source)) {
        return UserImage;
    }

    const base = String(
        BACKEND_URL || ""
    ).replace(/\/+$/, "");

    const path = source.startsWith("/")
        ? source
        : `/${source}`;

    return base
        ? `${base}${path}`
        : path;
};

// =========================================================
// AVATAR FALLBACK
// =========================================================

const handleImageError = (event) => {
    const image = event.currentTarget;

    if (
        image.dataset.fallbackApplied === "true"
    ) {
        return;
    }

    image.dataset.fallbackApplied = "true";

    image.src = UserImage;
};

// =========================================================
// API ERROR MESSAGE
// =========================================================

const getErrorMessage = (error) => {
    const fallback =
        "Fikr yuborishda xatolik yuz berdi.";

    let data =
        error?.serverData ??
        error?.response?.data;

    // =====================================================
    // STRING RESPONSE
    // =====================================================

    if (typeof data === "string") {
        try {
            data = JSON.parse(data);
        } catch {
            const message = data.trim();

            if (
                /<html|<!doctype/i.test(message)
            ) {
                return fallback;
            }

            return message || fallback;
        }
    }

    // =====================================================
    // ERROR CANDIDATES
    // =====================================================

    const values = [
        typeof error === "string"
            ? error
            : null,

        data?.message,
        data?.detail,
        data?.error,
        data?.non_field_errors,
        data?.errors,

        data?.message_text,
        data?.comment,

        error?.message,
    ];

    // =====================================================
    // EXTRACT VALIDATION TEXT
    // =====================================================

    const extractText = (value) => {
        if (typeof value === "string") {
            return value.trim();
        }

        if (Array.isArray(value)) {
            return value
                .map(extractText)
                .filter(Boolean)
                .join(" ");
        }

        if (
            value &&
            typeof value === "object"
        ) {
            return Object.values(value)
                .map(extractText)
                .filter(Boolean)
                .join(" ");
        }

        return "";
    };

    // =====================================================
    // FIND ERROR MESSAGE
    // =====================================================

    for (const value of values) {
        const text = extractText(value);

        if (!text) {
            continue;
        }

        if (/<html|<!doctype/i.test(text)) {
            continue;
        }

        if (value === error?.message) {
            try {
                const parsed = JSON.parse(text);

                const parsedText =
                    extractText(parsed);

                if (parsedText) {
                    return parsedText;
                }
            } catch {
                // Normal error string.
            }
        }

        return text;
    }

    // =====================================================
    // BACKEND FIELD VALIDATION FALLBACK
    // =====================================================

    if (
        data &&
        typeof data === "object"
    ) {
        const validationText =
            extractText(data);

        if (
            validationText &&
            !/<html|<!doctype/i.test(
                validationText
            )
        ) {
            return validationText;
        }
    }

    // =====================================================
    // SESSION ERROR
    // =====================================================

    if (
        error?.response?.status === 401 ||
        error?.response?.status === 403 ||
        error?.status === 401 ||
        error?.status === 403
    ) {
        return (
            "Sessiya muddati tugagan yoki " +
            "so‘rovga ruxsat berilmagan. " +
            "Qayta tizimga kirib ko‘ring."
        );
    }

    return fallback;
};

// =========================================================
// COMMENT FORM — USER INFORMATION
// =========================================================

const CommentFormUser = memo(
    function CommentFormUser({
        user,

        username,

        userImage,
    }) {
        return (
            <div
                className="
                    mb-3

                    flex
                    min-w-0

                    items-center
                    gap-2.5
                "
            >
                {/* =========================================
                    AVATAR + PROFILE FRAME
                ========================================= */}

                <div className="relative shrink-0">
                    {user?.username ? (
                        <PublicFramedAvatar
                            username={user.username}

                            avatarUrl={userImage}

                            displayName={username}

                            className="h-10 w-10"

                            plainClassName="rounded-full"

                            loading="lazy"
                        />
                    ) : (
                        <img
                            src={userImage}

                            alt={`${username} avatar`}

                            onError={handleImageError}

                            className="
                                h-10
                                w-10

                                rounded-full

                                border-2
                                border-[#dce5f0]

                                bg-white

                                object-cover

                                dark:border-white/[0.10]
                                dark:bg-[#161b22]
                            "
                        />
                    )}

                    {/* ONLINE INDICATOR */}

                    <span
                        aria-hidden="true"

                        className="
                            absolute

                            bottom-0
                            right-0
                            z-20

                            h-2.5
                            w-2.5

                            rounded-full

                            border-2
                            border-[#f8faff]

                            bg-emerald-500

                            dark:border-[#10151f]
                            dark:bg-emerald-400
                        "
                    />
                </div>

                {/* =========================================
                    USER DETAILS
                ========================================= */}

                <div className="min-w-0 flex-1">
                    <div
                        className="
                            flex
                            min-w-0
                            flex-wrap

                            items-center
                            gap-1.5
                        "
                    >
                        <UserRound
                            size={13}

                            strokeWidth={2}

                            aria-hidden="true"

                            className="
                                shrink-0

                                text-indigo-600

                                dark:text-indigo-300
                            "
                        />

                        {/* USERNAME */}

                        <h4
                            title={username}

                            className="
                                min-w-0
                                max-w-full

                                truncate

                                text-[13px]
                                font-black

                                text-slate-900

                                dark:text-white
                            "
                        >
                            {username}
                        </h4>

                        {/* AUTHENTICATION STATUS */}

                        <span
                            className="
                                inline-flex

                                shrink-0

                                items-center
                                gap-1

                                rounded-full

                                border
                                border-emerald-400/25

                                bg-emerald-500/[0.07]

                                px-1.5
                                py-0.5

                                text-[9px]
                                font-bold

                                uppercase

                                text-emerald-700

                                dark:text-emerald-300
                            "
                        >
                            Tizimda
                        </span>
                    </div>

                    <p
                        className="
                            mt-0.5

                            text-[11px]
                            font-medium

                            leading-4

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        FSociety haqida fikringizni yozing
                    </p>
                </div>
            </div>
        );
    }
);

// =========================================================
// COMMENT ERROR
// =========================================================

const CommentFormError = memo(
    function CommentFormError({
        id,

        message,
    }) {
        return (
            <div
                id={id}

                role="alert"

                className="
                    flex
                    min-w-0

                    items-start
                    gap-2

                    rounded-xl

                    border
                    border-red-400/25

                    bg-red-500/[0.06]

                    p-2.5

                    text-xs
                    font-semibold

                    leading-5

                    text-red-700

                    dark:text-red-300
                "
            >
                <AlertTriangle
                    size={15}

                    strokeWidth={2}

                    aria-hidden="true"

                    className="mt-0.5 shrink-0"
                />

                <p className="min-w-0 break-words">
                    {message}
                </p>
            </div>
        );
    }
);

// =========================================================
// COMMENT SUCCESS
// =========================================================

const CommentFormSuccess = memo(
    function CommentFormSuccess() {
        return (
            <div
                role="status"

                className="
                    flex
                    min-w-0

                    items-center
                    gap-2

                    rounded-xl

                    border
                    border-emerald-400/25

                    bg-emerald-500/[0.07]

                    p-2.5

                    text-xs
                    font-bold

                    text-emerald-700

                    dark:text-emerald-300
                "
            >
                <CheckCircle2
                    size={16}

                    strokeWidth={2}

                    aria-hidden="true"

                    className="shrink-0"
                />

                <span className="min-w-0 break-words">
                    Fikringiz muvaffaqiyatli yuborildi!
                </span>
            </div>
        );
    }
);

// =========================================================
// COMMENT FORM
// =========================================================

function CommentForm({
    onSuccess,

    embedded = false,
}) {
    const dispatch = useDispatch();

    // =====================================================
    // ACCESSIBLE FORM IDS
    // =====================================================

    const formId = useId();

    const textareaId =
        `${formId}-message`;

    const errorId =
        `${formId}-error`;

    const counterId =
        `${formId}-counter`;

    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const {
        isLoggedIn,

        user,
    } = useSelector(
        (state) =>
            state.auth ?? EMPTY_AUTH_STATE
    );

    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [message, setMessage] =
        useState("");

    const [
        isSubmitting,
        setIsSubmitting,
    ] = useState(false);

    const [
        localError,
        setLocalError,
    ] = useState(null);

    const [success, setSuccess] =
        useState(false);

    // =====================================================
    // REQUEST REFS
    // =====================================================

    const successTimerRef =
        useRef(null);

    const submittingRef =
        useRef(false);

    const mountedRef =
        useRef(false);

    // =====================================================
    // SUCCESS TIMER CLEANUP
    // =====================================================

    const clearSuccessTimer = () => {
        if (
            successTimerRef.current !== null
        ) {
            clearTimeout(
                successTimerRef.current
            );

            successTimerRef.current = null;
        }
    };

    // =====================================================
    // MOUNT / UNMOUNT
    // =====================================================

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;

            clearSuccessTimer();
        };
    }, []);

    // =====================================================
    // USER DATA
    // =====================================================

    const username =
        user?.username ||
        "Foydalanuvchi";

    const userImage = useMemo(
        () =>
            getImageUrl(
                user?.image
            ),

        [user?.image]
    );

    // =====================================================
    // MESSAGE VALIDATION
    // =====================================================

    const remainingChars =
        MAX_MESSAGE_LENGTH -
        message.length;

    const isInvalid =
        !message.trim() ||
        message.length >
            MAX_MESSAGE_LENGTH;

    const isNearLimit =
        remainingChars <= 20;

    // =====================================================
    // INPUT CHANGE
    // =====================================================

    const handleChange = (event) => {
        const value =
            event.target.value;

        if (
            value.length >
            MAX_MESSAGE_LENGTH
        ) {
            return;
        }

        setMessage(value);

        setLocalError(null);

        setSuccess(false);

        clearSuccessTimer();
    };

    // =====================================================
    // SUBMIT COMMENT
    // =====================================================

    const formSubmit = async (event) => {
        event.preventDefault();

        // ===============================================
        // DUPLICATE REQUEST PROTECTION
        // ===============================================

        if (submittingRef.current) {
            return;
        }

        const cleanMessage =
            message.trim();

        // ===============================================
        // EMPTY MESSAGE VALIDATION
        // ===============================================

        if (!cleanMessage) {
            setLocalError(
                "Fikr matni bo‘sh bo‘lmasligi kerak."
            );

            return;
        }

        // ===============================================
        // LENGTH VALIDATION
        // ===============================================

        if (
            cleanMessage.length >
            MAX_MESSAGE_LENGTH
        ) {
            setLocalError(
                `Fikr ${MAX_MESSAGE_LENGTH} ta belgidan oshmasligi kerak.`
            );

            return;
        }

        // ===============================================
        // AUTHENTICATION VALIDATION
        // ===============================================

        if (!isLoggedIn) {
            setLocalError(
                "Fikr qoldirish uchun avval tizimga kiring."
            );

            return;
        }

        // ===============================================
        // START REQUEST
        // ===============================================

        submittingRef.current = true;

        setIsSubmitting(true);

        setLocalError(null);

        setSuccess(false);

        clearSuccessTimer();

        dispatch(
            postCommentStart()
        );

        try {
            // ===========================================
            // POST COMMENT
            // ===========================================

            const response =
                await CommentService.postComment(
                    cleanMessage
                );

            // ===========================================
            // REDUX SUCCESS
            // ===========================================
            //
            // Complete the Redux lifecycle even if the
            // local form has already been unmounted.
            //
            // ===========================================

            dispatch(
                postCommentSuccess(
                    response
                )
            );

            // ===========================================
            // RESET LOCAL FORM
            // ===========================================

            if (!mountedRef.current) {
                return;
            }

            setMessage("");

            setSuccess(true);

            // ===========================================
            // AUTO-HIDE SUCCESS MESSAGE
            // ===========================================

            successTimerRef.current =
                setTimeout(() => {
                    if (mountedRef.current) {
                        setSuccess(false);
                    }

                    successTimerRef.current = null;
                }, SUCCESS_DURATION);

            // ===========================================
            // REFRESH COMMENTS
            // ===========================================
            //
            // A refresh error must not convert a
            // successful submission into a failure.
            //
            // ===========================================

            if (
                typeof onSuccess === "function"
            ) {
                try {
                    await onSuccess(
                        response
                    );
                } catch (refreshError) {
                    console.error(
                        "Commentlar ro‘yxatini yangilashda xato:",

                        refreshError
                    );
                }
            }
        } catch (error) {
            // ===========================================
            // POST FAILURE
            // ===========================================

            console.error(
                "Comment yuborishda xato:",

                error
            );

            const errorMessage =
                getErrorMessage(error);

            dispatch(
                postCommentFailure(
                    errorMessage
                )
            );

            if (mountedRef.current) {
                setLocalError(
                    errorMessage
                );

                setSuccess(false);
            }
        } finally {
            // ===========================================
            // FINISH REQUEST
            // ===========================================

            submittingRef.current = false;

            if (mountedRef.current) {
                setIsSubmitting(false);
            }
        }
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className={`
                relative

                w-full
                min-w-0

                ${
                    embedded
                        ? `
                            border-0

                            bg-transparent
                            dark:bg-transparent

                            p-0
                        `
                        : `
                            overflow-hidden

                            rounded-2xl

                            border

                            p-3
                            sm:p-4

                            ${homeStyles.surface}
                        `
                }
            `}
        >
            {/* =============================================
                USER INFORMATION
            ============================================= */}

            <CommentFormUser
                user={user}

                username={username}

                userImage={userImage}
            />

            {/* =============================================
                COMMENT FORM
            ============================================= */}

            <form
                onSubmit={formSubmit}

                aria-busy={isSubmitting}

                className="
                    w-full
                    min-w-0

                    space-y-2.5
                "
            >
                {/* =========================================
                    TEXTAREA
                ========================================= */}

                <div className="relative min-w-0">
                    <label
                        htmlFor={textareaId}

                        className="sr-only"
                    >
                        Fikringiz
                    </label>

                    <textarea
                        id={textareaId}

                        name="message"

                        value={message}

                        onChange={handleChange}

                        rows={3}

                        maxLength={
                            MAX_MESSAGE_LENGTH
                        }

                        disabled={isSubmitting}

                        aria-invalid={
                            Boolean(localError)
                        }

                        aria-describedby={
                            localError
                                ? `${errorId} ${counterId}`
                                : counterId
                        }

                        placeholder="O‘z fikringizni shu yerga yozing..."

                        className="
                            block

                            min-h-[96px]

                            w-full
                            min-w-0

                            resize-y

                            rounded-xl

                            border
                            border-[#d8e2ef]

                            bg-white

                            px-3
                            py-2.5

                            text-[13px]
                            font-medium

                            leading-5

                            text-slate-800

                            outline-none

                            transition-colors
                            duration-150

                            placeholder:text-slate-400

                            hover:border-indigo-400/30

                            focus:border-indigo-500
                            focus:ring-2
                            focus:ring-indigo-500/15

                            disabled:cursor-not-allowed
                            disabled:opacity-60

                            sm:text-sm

                            dark:border-white/[0.09]
                            dark:bg-white/[0.025]
                            dark:text-slate-200

                            dark:placeholder:text-slate-500

                            dark:hover:border-indigo-400/25
                            dark:focus:border-indigo-400/50
                            dark:focus:ring-indigo-400/10

                            motion-reduce:transition-none
                        "
                    />
                </div>

                {/* =========================================
                    FORM INFORMATION + CHARACTER COUNTER

                    Counter is outside the textarea.

                    No extra bottom padding is needed
                    inside the textarea anymore.
                ========================================= */}

                <div
                    className="
                        flex

                        min-w-0
                        flex-wrap

                        items-center
                        justify-between

                        gap-x-3
                        gap-y-1
                    "
                >
                    {/* GUIDELINE */}

                    <p
                        className="
                            min-w-0
                            flex-1

                            text-[11px]
                            font-medium

                            leading-4

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        Hurmat bilan yozing. Nomaqbul
                        fikrlar yashirilishi mumkin.
                    </p>

                    {/* CHARACTER COUNTER */}

                    <span
                        id={counterId}

                        aria-live="off"

                        aria-label={
                            `${remainingChars} ta belgi qoldi`
                        }

                        title={
                            `${remainingChars} ta belgi qoldi`
                        }

                        className={`
                            shrink-0

                            rounded-md

                            border

                            px-1.5
                            py-1

                            font-mono

                            text-[10px]
                            font-bold

                            leading-none
                            tabular-nums

                            ${
                                isNearLimit
                                    ? `
                                        border-amber-400/25

                                        bg-amber-500/[0.08]

                                        text-amber-800

                                        dark:text-amber-300
                                    `
                                    : `
                                        border-[#dce5f0]

                                        bg-white/60

                                        text-slate-500

                                        dark:border-white/[0.08]
                                        dark:bg-white/[0.035]
                                        dark:text-slate-400
                                    `
                            }
                        `}
                    >
                        {remainingChars}/{MAX_MESSAGE_LENGTH}
                    </span>
                </div>

                {/* =========================================
                    ERROR MESSAGE
                ========================================= */}

                {localError && (
                    <CommentFormError
                        id={errorId}

                        message={localError}
                    />
                )}

                {/* =========================================
                    SUCCESS MESSAGE
                ========================================= */}

                {success && (
                    <CommentFormSuccess />
                )}

                {/* =========================================
                    SUBMIT BUTTON
                ========================================= */}

                <div
                    className="
                        flex
                        min-w-0

                        justify-end
                    "
                >
                    <button
                        type="submit"

                        disabled={
                            isSubmitting ||
                            isInvalid ||
                            !isLoggedIn
                        }

                        className="
                            inline-flex

                            min-h-10

                            w-full

                            shrink-0

                            items-center
                            justify-center
                            gap-2

                            rounded-xl

                            border
                            border-indigo-500/40

                            bg-indigo-600

                            px-4
                            py-2

                            text-xs
                            font-black

                            text-white

                            transition-colors
                            duration-150

                            hover:bg-indigo-500

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-indigo-500
                            focus-visible:ring-offset-2

                            disabled:cursor-not-allowed
                            disabled:opacity-50

                            sm:w-auto

                            dark:focus-visible:ring-offset-[#0b1119]

                            motion-reduce:transition-none
                        "
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2
                                    size={15}

                                    strokeWidth={2}

                                    aria-hidden="true"

                                    className="
                                        animate-spin

                                        motion-reduce:animate-none
                                    "
                                />

                                Yuborilmoqda...
                            </>
                        ) : (
                            <>
                                <Send
                                    size={15}

                                    strokeWidth={2}

                                    aria-hidden="true"
                                />

                                Fikr qoldirish
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(CommentForm);
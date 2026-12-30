// src/components/profile/useProfilePage.js

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    useParams,
} from "react-router-dom";


// =========================================================
// REDUX — PROFILE
// =========================================================

import {
    getProfileFailure,
    getProfileStart,
    getProfileSuccess,
} from "../../features/profile";


// =========================================================
// REDUX — TELEGRAM
// =========================================================

import {
    getTelegramProfileFailure,
    getTelegramProfileStart,
    getTelegramProfileSuccess,
} from "../../features/bot";


// =========================================================
// SERVICES
// =========================================================

import ProfileService
    from "../../services/profile";

import BotService
    from "../../services/bot";


// =========================================================
// UTILS / UI
// =========================================================

import {
    getBirthdayStatus,
} from "../../utils/formatDate";

import {
    siteToast,
} from "../ui/AuthToast";

import {
    buildProfileViewModel,
} from "./profileHelpers";


// =========================================================
// FSOCIETY — PROFILE PAGE CONTROLLER
// =========================================================
//
// Responsibilities:
//
// - Profile requests
// - Route safety
// - Request cancellation
// - HTTP 404 detection
// - Profile error handling
// - Redux integration
// - Profile owner detection
// - Profile view model
// - Assignment statistics
// - Birthday status
// - Telegram status
// - Telegram connection
// - Profile edit modal
// - Cover image modal
// - Active tab management
// - Per-profile tab persistence
// - Profile retry
//
// Supported tabs:
//
// - projects
// - posts
// - roadmap
// - achievements
// - statistics
//
// =========================================================


// =========================================================
// TELEGRAM BOT
// =========================================================

const TELEGRAM_BOT_USERNAME =
    "FixSocietybot";


// =========================================================
// PROFILE REQUEST STATUS
// =========================================================

const PROFILE_STATUS = Object.freeze({

    IDLE: "idle",

    LOADING: "loading",

    SUCCESS: "success",

    NOT_FOUND: "not_found",

    ERROR: "error",

});


// =========================================================
// DEFAULT ERROR MESSAGES
// =========================================================

const PROFILE_NOT_FOUND_MESSAGE =

    "Foydalanuvchi topilmadi.";

const PROFILE_LOAD_ERROR_MESSAGE =

    "Profilni olishda xatolik yuz berdi.";


// =========================================================
// PROFILE TAB STORAGE
// =========================================================
//
// Each username has an independent saved tab.
//
// Examples:
//
// fsociety:profile-tab:mrrobot
// fsociety:profile-tab:angela
//
// Invalid values fall back to projects.
//
// =========================================================

const PROFILE_TAB_STORAGE_PREFIX =

    "fsociety:profile-tab";

const PROFILE_TAB_DEFAULT =

    "projects";


// =========================================================
// SUPPORTED PROFILE TABS
// =========================================================
//
// Keep synchronized with:
//
// ProfileContent.jsx
// ProfileContentTabs.jsx
//
// =========================================================

const PROFILE_TAB_VALUES = new Set([

    "projects",

    "posts",

    "roadmap",

    "achievements",

    "statistics",

]);


// =========================================================
// PROFILE TAB STORAGE KEY
// =========================================================

const getProfileTabStorageKey = (
    username
) => {

    const normalizedUsername = String(
        username ?? ""
    )

        .trim()

        .toLowerCase();


    return (

        `${PROFILE_TAB_STORAGE_PREFIX}:`

        +

        encodeURIComponent(
            normalizedUsername
        )

    );

};


// =========================================================
// READ SAVED PROFILE TAB
// =========================================================
//
// localStorage may be unavailable.
//
// Always return a supported tab.
//
// =========================================================

const getStoredProfileTab = (
    username
) => {

    if (

        typeof window === "undefined" ||

        !username

    ) {

        return PROFILE_TAB_DEFAULT;

    }


    try {

        const storageKey =

            getProfileTabStorageKey(
                username
            );


        const savedTab =

            window.localStorage.getItem(
                storageKey
            );


        return PROFILE_TAB_VALUES.has(
            savedTab
        )

            ? savedTab

            : PROFILE_TAB_DEFAULT;


    } catch (error) {

        console.warn(

            "Profile tab localStorage o‘qilmadi:",

            error

        );


        return PROFILE_TAB_DEFAULT;

    }

};


// =========================================================
// SAVE PROFILE TAB
// =========================================================

const saveProfileTab = (
    username,
    tab
) => {

    if (

        typeof window === "undefined" ||

        !username ||

        !PROFILE_TAB_VALUES.has(tab)

    ) {

        return false;

    }


    try {

        const storageKey =

            getProfileTabStorageKey(
                username
            );


        window.localStorage.setItem(
            storageKey,
            tab
        );


        return true;


    } catch (error) {

        console.warn(

            "Profile tab localStorage ga saqlanmadi:",

            error

        );


        return false;

    }

};


// =========================================================
// INITIAL PROFILE REQUEST STATE
// =========================================================
//
// Redux manages global profile data.
//
// Local state preserves request status,
// HTTP status and route-specific errors.
//
// =========================================================

const INITIAL_PROFILE_REQUEST_STATE = {

    username: null,

    status: PROFILE_STATUS.IDLE,

    errorMessage: null,

    errorStatus: null,

};


// =========================================================
// ERROR MESSAGE NORMALIZATION
// =========================================================
//
// Handles:
//
// - Plain string
// - DRF detail
// - DRF message
// - DRF error
// - DRF field validation
// - JavaScript Error
// - Network errors
//
// =========================================================

const getErrorMessage = (

    error,

    fallback = "Xatolik yuz berdi."

) => {


    // =====================================================
    // PLAIN STRING
    // =====================================================

    if (

        typeof error === "string" &&

        error.trim()

    ) {

        return error.trim();

    }


    // =====================================================
    // SERVER RESPONSE
    // =====================================================

    const data =

        error?.serverData

        ??

        error?.response?.data;


    if (

        typeof data === "string" &&

        data.trim()

    ) {

        return data.trim();

    }


    // =====================================================
    // COMMON DRF ERROR MESSAGES
    // =====================================================

    for (const key of [

        "detail",

        "message",

        "error",

    ]) {

        if (

            typeof data?.[key] === "string" &&

            data[key].trim()

        ) {

            return data[key].trim();

        }

    }


    // =====================================================
    // DRF FIELD VALIDATION
    // =====================================================

    if (

        data &&

        typeof data === "object" &&

        !Array.isArray(data)

    ) {

        const firstValue =

            Object.values(data)[0];


        // =================================================
        // ARRAY OF VALIDATION ERRORS
        // =================================================

        if (

            Array.isArray(firstValue) &&

            firstValue.length > 0

        ) {

            const firstMessage =

                firstValue.find(

                    (value) =>

                        typeof value === "string" &&

                        value.trim()

                );


            if (firstMessage) {

                return firstMessage.trim();

            }

        }


        // =================================================
        // STRING VALIDATION ERROR
        // =================================================

        if (

            typeof firstValue === "string" &&

            firstValue.trim()

        ) {

            return firstValue.trim();

        }

    }


    // =====================================================
    // GENERIC JAVASCRIPT ERROR
    // =====================================================

    if (

        typeof error?.message === "string" &&

        error.message.trim()

    ) {

        return error.message.trim();

    }


    // =====================================================
    // FALLBACK
    // =====================================================

    return fallback;

};


// =========================================================
// HTTP ERROR STATUS
// =========================================================
//
// Supported sources:
//
// error.response.status
// error.status
// error.statusCode
// error.serverData.status
// error.response.data.status
//
// =========================================================

const getErrorStatus = (
    error
) => {

    const rawStatus =

        error?.response?.status

        ??

        error?.status

        ??

        error?.statusCode

        ??

        error?.serverData?.status

        ??

        error?.response?.data?.status;


    if (

        rawStatus === null ||

        rawStatus === undefined ||

        rawStatus === ""

    ) {

        return null;

    }


    const status = Number(
        rawStatus
    );


    if (

        !Number.isInteger(status) ||

        status < 100 ||

        status > 599

    ) {

        return null;

    }


    return status;

};


// =========================================================
// USER NOT FOUND DETECTION
// =========================================================
//
// GET /api/users/:username/profile/
//
// HTTP 404:
//
// profileStatus = "not_found"
// isNotFound = true
//
// =========================================================

const isProfileNotFoundError = (

    error,

    status = getErrorStatus(error)

) => {


    // =====================================================
    // HTTP STATUS
    // =====================================================

    if (status === 404) {

        return true;

    }


    // =====================================================
    // ERROR MESSAGE FALLBACK
    // =====================================================

    const message = getErrorMessage(
        error,
        ""
    )

        .trim()

        .toLowerCase();


    if (!message) {

        return false;

    }


    return (

        message.includes(
            "no customuser matches the given query"
        )

        ||

        message === "not found."

        ||

        message === "not found"

        ||

        message.includes(
            "foydalanuvchi topilmadi"
        )

        ||

        message.includes(
            "user not found"
        )

        ||

        message.includes(
            "user does not exist"
        )

    );

};


// =========================================================
// USERNAME COMPARISON
// =========================================================
//
// Profile usernames are compared case-insensitively.
//
// =========================================================

const sameUsername = (
    left,
    right
) => {

    return (

        Boolean(left && right) &&

        String(left).toLowerCase()

        ===

        String(right).toLowerCase()

    );

};


// =========================================================
// REQUEST CANCELLATION DETECTION
// =========================================================

const isCanceled = (
    error,
    signal
) => {

    return (

        Boolean(signal?.aborted)

        ||

        error?.name === "AbortError"

        ||

        error?.name === "CanceledError"

        ||

        error?.code === "ERR_CANCELED"

    );

};


// =========================================================
// MAIN PROFILE PAGE CONTROLLER
// =========================================================

function useProfilePage() {


    // =====================================================
    // DISPATCH
    // =====================================================

    const dispatch = useDispatch();


    // =====================================================
    // ROUTE USERNAME
    // =====================================================

    const {

        username: routeUsername,

    } = useParams();


    const username = String(

        routeUsername ?? ""

    ).trim();


    // =====================================================
    // REDUX — PROFILE
    // =====================================================

    const {

        profile = null,

        isLoading:
            reduxProfileIsLoading = false,

    } = useSelector(

        (state) => state.profile ?? {}

    );


    // =====================================================
    // REDUX — AUTHENTICATION
    // =====================================================

    const authUser = useSelector(

        (state) =>

            state.auth?.user ?? null

    );


    // =====================================================
    // REDUX — TELEGRAM
    // =====================================================

    const {

        isLoading: botLoading = false,

        telegramProfile = null,

    } = useSelector(

        (state) => state.bot ?? {}

    );


    // =====================================================
    // LOCAL STATE — EDIT PROFILE MODAL
    // =====================================================

    const [

        isEditModalOpen,

        setIsEditModalOpen,

    ] = useState(false);


    // =====================================================
    // LOCAL STATE — COVER IMAGE MODAL
    // =====================================================

    const [

        isCoverModalOpen,

        setIsCoverModalOpen,

    ] = useState(false);


    // =====================================================
    // LOCAL STATE — ACTIVE TAB
    // =====================================================
    //
    // The username associated with the active tab
    // prevents previous profile state from appearing
    // when navigating to another user.
    //
    // =====================================================

    const [

        activeTabState,

        setActiveTabState,

    ] = useState(

        () => ({

            username,

            value: getStoredProfileTab(
                username
            ),

        })

    );


    // =====================================================
    // ACTIVE TAB FOR CURRENT ROUTE
    // =====================================================

    const activeTab = sameUsername(

        activeTabState.username,

        username

    )

        ? activeTabState.value

        : getStoredProfileTab(username);


    // =====================================================
    // SET ACTIVE TAB
    // =====================================================
    //
    // - Validate the requested tab
    // - Update local state
    // - Persist tab per username
    // - Support updater functions
    //
    // =====================================================

    const setActiveTab = useCallback(

        (nextTab) => {


            // =============================================
            // RESOLVE NEXT VALUE
            // =============================================

            const nextValue =

                typeof nextTab === "function"

                    ? nextTab(activeTab)

                    : nextTab;


            // =============================================
            // VALIDATE TAB
            // =============================================

            if (

                !PROFILE_TAB_VALUES.has(
                    nextValue
                )

            ) {

                return;

            }


            // =============================================
            // UPDATE LOCAL TAB STATE
            // =============================================

            setActiveTabState({

                username,

                value: nextValue,

            });


            // =============================================
            // PERSIST TAB
            // =============================================

            saveProfileTab(

                username,

                nextValue

            );

        },

        [

            activeTab,

            username,

        ]

    );


    // =====================================================
    // LOCAL STATE — PROFILE REQUEST
    // =====================================================

    const [

        profileRequestState,

        setProfileRequestState,

    ] = useState(

        INITIAL_PROFILE_REQUEST_STATE

    );


    // =====================================================
    // PROFILE OWNER
    // =====================================================

    const isOwner = sameUsername(

        authUser?.username,

        username

    );


    // =====================================================
    // PROFILE ROUTE SAFETY
    // =====================================================
    //
    // Previously loaded profile data must never
    // represent a different profile username.
    //
    // =====================================================

    const profileMatchesRoute = sameUsername(

        profile?.username,

        username

    );


    // =====================================================
    // TELEGRAM — OWNER ONLY
    // =====================================================

    const effectiveTelegramProfile =

        isOwner

            ? telegramProfile

            : null;


    const isTelegramLinked = Boolean(

        isOwner &&

        effectiveTelegramProfile?.is_linked

    );


    // =====================================================
    // PROFILE REQUEST REFERENCES
    // =====================================================

    const profileRequestId = useRef(0);


    const routeUsernameRef = useRef(
        username
    );


    routeUsernameRef.current = username;


    // =====================================================
    // TELEGRAM REQUEST REFERENCE
    // =====================================================

    const telegramRequestId = useRef(0);


    // =====================================================
    // REQUEST STATE FOR CURRENT ROUTE
    // =====================================================

    const requestBelongsToRoute =

        sameUsername(

            profileRequestState.username,

            username

        );


    const profileStatus =

        requestBelongsToRoute

            ? profileRequestState.status

            : PROFILE_STATUS.IDLE;


    // =====================================================
    // PROFILE ERROR STATE
    // =====================================================

    const hasProfileError =

        profileStatus === PROFILE_STATUS.ERROR

        ||

        profileStatus === PROFILE_STATUS.NOT_FOUND;


    const error =

        hasProfileError

            ? profileRequestState.errorMessage

            : null;


    // =====================================================
    // HTTP STATUS FOR CURRENT ROUTE
    // =====================================================

    const profileErrorStatus =

        hasProfileError

            ? profileRequestState.errorStatus

            : null;


    // =====================================================
    // PROFILE NOT FOUND
    // =====================================================

    const isNotFound =

        profileStatus ===

        PROFILE_STATUS.NOT_FOUND;


    const notFoundUsername =

        isNotFound

            ? username

            : null;


    // =====================================================
    // GET PROFILE
    // =====================================================
    //
    // Features:
    //
    // - Explicit HTTP 404 handling
    // - Ignore stale responses
    // - Cancel outdated requests
    // - Preserve Redux contracts
    // - Avoid unnecessary not-found notifications
    //
    // =====================================================

    const getProfile = useCallback(

        async ({

            notifyOnError = false,

            signal,

        } = {}) => {


            // =============================================
            // MISSING USERNAME
            // =============================================

            if (!username) {

                setProfileRequestState({

                    username: "",

                    status: PROFILE_STATUS.NOT_FOUND,

                    errorMessage:

                        PROFILE_NOT_FOUND_MESSAGE,

                    errorStatus: 404,

                });


                return false;

            }


            // =============================================
            // REQUEST ID
            // =============================================

            const requestId =

                ++profileRequestId.current;


            // =============================================
            // START REQUEST
            // =============================================

            setProfileRequestState({

                username,

                status: PROFILE_STATUS.LOADING,

                errorMessage: null,

                errorStatus: null,

            });


            dispatch(
                getProfileStart()
            );


            try {


                // =========================================
                // API REQUEST
                // =========================================

                const response =

                    await ProfileService.getProfile(

                        username,

                        { signal }

                    );


                // =========================================
                // OUTDATED REQUEST PROTECTION
                // =========================================

                if (

                    signal?.aborted ||

                    requestId !==
                        profileRequestId.current ||

                    routeUsernameRef.current !==
                        username

                ) {

                    return false;

                }


                // =========================================
                // INVALID EMPTY RESPONSE
                // =========================================

                if (

                    response === null ||

                    response === undefined

                ) {

                    const message =

                        "Server profil ma’lumotlarini qaytarmadi.";


                    dispatch(

                        getProfileFailure(
                            message
                        )

                    );


                    setProfileRequestState({

                        username,

                        status: PROFILE_STATUS.ERROR,

                        errorMessage: message,

                        errorStatus: null,

                    });


                    if (notifyOnError) {

                        siteToast.error(
                            message
                        );

                    }


                    return false;

                }


                // =========================================
                // UPDATE REDUX PROFILE
                // =========================================

                dispatch(

                    getProfileSuccess(
                        response
                    )

                );


                // =========================================
                // UPDATE LOCAL REQUEST STATE
                // =========================================

                setProfileRequestState({

                    username,

                    status: PROFILE_STATUS.SUCCESS,

                    errorMessage: null,

                    errorStatus: null,

                });


                return true;


            } catch (requestError) {


                // =========================================
                // IGNORE CANCELED OR OUTDATED REQUESTS
                // =========================================

                if (

                    isCanceled(
                        requestError,
                        signal
                    )

                    ||

                    requestId !==
                        profileRequestId.current

                    ||

                    routeUsernameRef.current !==
                        username

                ) {

                    return false;

                }


                // =========================================
                // EXTRACT HTTP STATUS
                // =========================================

                const status =

                    getErrorStatus(
                        requestError
                    );


                // =========================================
                // PROFILE NOT FOUND
                // =========================================

                const notFound =

                    isProfileNotFoundError(

                        requestError,

                        status

                    );


                // =========================================
                // NORMALIZE ERROR MESSAGE
                // =========================================

                const message =

                    notFound

                        ? PROFILE_NOT_FOUND_MESSAGE

                        : getErrorMessage(

                            requestError,

                            PROFILE_LOAD_ERROR_MESSAGE

                        );


                // =========================================
                // UPDATE REDUX ERROR
                // =========================================

                dispatch(

                    getProfileFailure(
                        message
                    )

                );


                // =========================================
                // UPDATE LOCAL REQUEST STATE
                // =========================================

                setProfileRequestState({

                    username,

                    status:

                        notFound

                            ? PROFILE_STATUS.NOT_FOUND

                            : PROFILE_STATUS.ERROR,

                    errorMessage: message,

                    errorStatus:

                        notFound

                            ? 404

                            : status,

                });


                // =========================================
                // ERROR LOGGING
                // =========================================

                if (!notFound) {

                    console.error(

                        "Profile olishda xato:",

                        requestError

                    );

                }


                // =========================================
                // ERROR TOAST
                // =========================================

                if (

                    notifyOnError &&

                    !notFound

                ) {

                    siteToast.error(
                        message
                    );

                }


                return false;

            }

        },

        [

            dispatch,

            username,

        ]

    );


    // =====================================================
    // GET TELEGRAM BOT STATUS
    // =====================================================
    //
    // Owner-only behavior.
    //
    // =====================================================

    const getTelegramBotStatus = useCallback(

        async () => {


            // =============================================
            // ACCESS VALIDATION
            // =============================================

            if (!isOwner) {

                return false;

            }


            // =============================================
            // REQUEST ID
            // =============================================

            const requestId =

                ++telegramRequestId.current;


            // =============================================
            // START REQUEST
            // =============================================

            dispatch(

                getTelegramProfileStart()

            );


            try {


                // =========================================
                // TELEGRAM PROFILE REQUEST
                // =========================================

                const response =

                    await BotService.getTelegramProfile();


                // =========================================
                // STALE RESPONSE PROTECTION
                // =========================================

                if (

                    requestId !==

                    telegramRequestId.current

                ) {

                    return false;

                }


                // =========================================
                // REDUX SUCCESS
                // =========================================

                dispatch(

                    getTelegramProfileSuccess(
                        response
                    )

                );


                return true;


            } catch (requestError) {


                // =========================================
                // IGNORE OLD REQUEST
                // =========================================

                if (

                    requestId !==

                    telegramRequestId.current

                ) {

                    return false;

                }


                // =========================================
                // ERROR MESSAGE
                // =========================================

                const message =

                    getErrorMessage(

                        requestError,

                        "Telegram bot holatini olishda xatolik yuz berdi."

                    );


                // =========================================
                // ERROR LOGGING
                // =========================================

                console.error(

                    "Telegram bot status olishda xato:",

                    requestError

                );


                // =========================================
                // REDUX FAILURE
                // =========================================

                dispatch(

                    getTelegramProfileFailure(
                        message
                    )

                );


                return false;

            }

        },

        [

            dispatch,

            isOwner,

        ]

    );


    // =====================================================
    // CONNECT TELEGRAM BOT
    // =====================================================
    //
    // Existing workflow:
    //
    // - Get Telegram profile
    // - Check is_linked
    // - Read link_code
    // - Open Telegram deep link
    // - Show notification
    //
    // =====================================================

    const handleConnectTelegramBot = useCallback(

        async () => {


            // =============================================
            // VALIDATE ACCESS
            // =============================================

            if (

                !isOwner ||

                botLoading

            ) {

                return;

            }


            // =============================================
            // START REQUEST
            // =============================================

            dispatch(

                getTelegramProfileStart()

            );


            try {


                // =========================================
                // GET TELEGRAM PROFILE
                // =========================================

                const response =

                    await BotService.getTelegramProfile();


                // =========================================
                // REDUX SUCCESS
                // =========================================

                dispatch(

                    getTelegramProfileSuccess(
                        response
                    )

                );


                // =========================================
                // NORMALIZE TELEGRAM RESPONSE
                // =========================================

                const botProfile =

                    response?.data

                    ??

                    response;


                // =========================================
                // TELEGRAM ALREADY LINKED
                // =========================================

                if (
                    botProfile?.is_linked
                ) {

                    siteToast.info(

                        "Telegram bot allaqachon ulangan."

                    );


                    return;

                }


                // =========================================
                // LINK CODE
                // =========================================

                const linkCode =

                    botProfile?.link_code;


                if (!linkCode) {

                    siteToast.warning(

                        "Telegram ulash kodi topilmadi."

                    );


                    return;

                }


                // =========================================
                // TELEGRAM DEEP LINK
                // =========================================

                const telegramUrl =

                    `https://t.me/${TELEGRAM_BOT_USERNAME}?start=${encodeURIComponent(
                        linkCode
                    )}`;


                // =========================================
                // OPEN TELEGRAM
                // =========================================

                const telegramWindow =

                    window.open(

                        telegramUrl,

                        "_blank",

                        "noopener,noreferrer"

                    );


                // =========================================
                // POPUP CHECK
                // =========================================

                if (!telegramWindow) {

                    siteToast.warning(

                        "Telegram oynasi ochilmadi. Brauzer popup oynalarni bloklagan bo‘lishi mumkin."

                    );


                    return;

                }


                // =========================================
                // SUCCESS NOTIFICATION
                // =========================================

                siteToast.success(

                    "Telegram bot oynasi ochildi."

                );


            } catch (requestError) {


                // =========================================
                // ERROR MESSAGE
                // =========================================

                const message =

                    getErrorMessage(

                        requestError,

                        "Telegram botni ulashda xatolik yuz berdi."

                    );


                // =========================================
                // ERROR LOGGING
                // =========================================

                console.error(

                    "Telegram bot ulashda xato:",

                    requestError

                );


                // =========================================
                // REDUX FAILURE
                // =========================================

                dispatch(

                    getTelegramProfileFailure(
                        message
                    )

                );


                // =========================================
                // ERROR TOAST
                // =========================================

                siteToast.error(
                    message
                );

            }

        },

        [

            botLoading,

            dispatch,

            isOwner,

        ]

    );


    // =====================================================
    // INITIAL PROFILE LOAD
    // =====================================================
    //
    // Triggers:
    //
    // - Profile page opening
    // - Username route change
    //
    // Cleanup:
    //
    // - Invalidate request ID
    // - Abort network request
    //
    // =====================================================

    useEffect(() => {

        const controller =

            new AbortController();


        void getProfile({

            signal: controller.signal,

        });


        return () => {

            profileRequestId.current += 1;

            controller.abort();

        };

    }, [

        getProfile,

    ]);


    // =====================================================
    // TELEGRAM STATUS LOAD
    // =====================================================

    useEffect(() => {

        void getTelegramBotStatus();


        return () => {

            telegramRequestId.current += 1;

        };

    }, [

        getTelegramBotStatus,

    ]);


    // =====================================================
    // RESET UI ON PROFILE ROUTE CHANGE
    // =====================================================
    //
    // Load the saved tab for the new username.
    //
    // Achievements and Statistics are both
    // supported by the persistence system.
    //
    // Close modal windows on profile navigation.
    //
    // =====================================================

    useEffect(() => {


        // =================================================
        // RESTORE SAVED TAB
        // =================================================

        setActiveTabState({

            username,

            value: getStoredProfileTab(
                username
            ),

        });


        // =================================================
        // CLOSE EDIT PROFILE MODAL
        // =================================================

        setIsEditModalOpen(
            false
        );


        // =================================================
        // CLOSE COVER IMAGE MODAL
        // =================================================

        setIsCoverModalOpen(
            false
        );

    }, [

        username,

    ]);


    // =====================================================
    // BUILD PROFILE VIEW MODEL
    // =====================================================
    //
    // The existing profileHelpers.js normalizes:
    //
    // - Personal information
    // - Avatar and cover image
    // - Skills
    // - FCoin
    // - Rating
    // - Projects
    // - Problems
    // - Accepted assignments
    // - Assignment difficulty statistics
    // - Telegram status
    //
    // Only data matching the current route is used.
    //
    // =====================================================

    const currentUser = useMemo(

        () =>

            buildProfileViewModel({

                profile:

                    profileMatchesRoute

                        ? profile

                        : null,

                routeUsername:

                    username,

                telegramProfile:

                    effectiveTelegramProfile,

            }),

        [

            profile,

            profileMatchesRoute,

            username,

            effectiveTelegramProfile,

        ]

    );


    // =====================================================
    // BIRTHDAY STATUS
    // =====================================================

    const birthdayStatus = useMemo(

        () =>

            getBirthdayStatus(

                currentUser.birthday

            ),

        [

            currentUser.birthday,

        ]

    );


    // =====================================================
    // PROFILE LOADING STATES
    // =====================================================
    //
    // HTTP 404 must not produce an infinite skeleton.
    //
    // =====================================================

    const isRequestPending =

        profileStatus === PROFILE_STATUS.IDLE

        ||

        profileStatus === PROFILE_STATUS.LOADING;


    // =====================================================
    // MAIN LOADING STATE
    // =====================================================
    //
    // Preserve Redux loading for existing
    // profile updates and mutations.
    //
    // =====================================================

    const isLoading =

        isRequestPending

        ||

        (

            reduxProfileIsLoading &&

            !hasProfileError

        );


    // =====================================================
    // INITIAL / ROUTE LOADING
    // =====================================================

    const isInitialLoading =

        !profileMatchesRoute &&

        !hasProfileError;


    // =====================================================
    // BACKGROUND REFRESH
    // =====================================================
    //
    // Existing profile remains visible while updating.
    //
    // =====================================================

    const isRefreshing =

        profileMatchesRoute &&

        isLoading &&

        !isNotFound;


    // =====================================================
    // OPEN EDIT PROFILE MODAL
    // =====================================================

    const handleOpenEditModal = useCallback(

        () => {

            if (isOwner) {

                setIsEditModalOpen(
                    true
                );

            }

        },

        [

            isOwner,

        ]

    );


    // =====================================================
    // CLOSE EDIT PROFILE MODAL
    // =====================================================
    //
    // EditProfileModal already updates Redux
    // after a successful PATCH operation.
    //
    // No duplicate GET request is required.
    //
    // =====================================================

    const handleCloseEditModal = useCallback(

        () => {

            setIsEditModalOpen(
                false
            );

        },

        []

    );


    // =====================================================
    // OPEN COVER IMAGE MODAL
    // =====================================================

    const handleOpenCoverModal = useCallback(

        () => {

            if (isOwner) {

                setIsCoverModalOpen(
                    true
                );

            }

        },

        [

            isOwner,

        ]

    );


    // =====================================================
    // CLOSE COVER IMAGE MODAL
    // =====================================================

    const handleCloseCoverModal = useCallback(

        () => {

            setIsCoverModalOpen(
                false
            );

        },

        []

    );


    // =====================================================
    // RETRY PROFILE
    // =====================================================
    //
    // - Restart the profile request
    // - Reset local request error
    // - Preserve notification behavior
    //
    // =====================================================

    const retryProfile = useCallback(

        () => {

            return getProfile({

                notifyOnError: true,

            });

        },

        [

            getProfile,

        ]

    );


    // =====================================================
    // PUBLIC CONTROLLER API
    // =====================================================
    //
    // All original controller properties are preserved.
    //
    // Assignment statistics remain available through:
    //
    // currentUser.assignmentStatistics
    //
    // Active tabs are validated and saved
    // independently for each profile.
    //
    // =====================================================

    return {


        // =================================================
        // ROUTE
        // =================================================

        username,


        // =================================================
        // PROFILE
        // =================================================

        profile,

        error,

        isLoading,


        // =================================================
        // PROFILE REQUEST STATUS
        // =================================================

        profileStatus,

        profileErrorStatus,

        isNotFound,

        notFoundUsername,


        // =================================================
        // ROUTE SAFETY / PERMISSIONS
        // =================================================

        profileMatchesRoute,

        isOwner,


        // =================================================
        // VIEW MODEL / BIRTHDAY
        // =================================================

        currentUser,

        birthdayStatus,


        // =================================================
        // TELEGRAM
        // =================================================

        botLoading,

        isTelegramLinked,


        // =================================================
        // ACTIVE TAB
        // =================================================

        activeTab,

        setActiveTab,


        // =================================================
        // MODALS
        // =================================================

        isEditModalOpen,

        isCoverModalOpen,


        // =================================================
        // LOADING STATES
        // =================================================

        isInitialLoading,

        isRefreshing,


        // =================================================
        // REQUEST RETRY
        // =================================================

        retryProfile,


        // =================================================
        // TELEGRAM CONNECTION
        // =================================================

        handleConnectTelegramBot,


        // =================================================
        // EDIT PROFILE
        // =================================================

        handleOpenEditModal,

        handleCloseEditModal,


        // =================================================
        // EDIT COVER IMAGE
        // =================================================

        handleOpenCoverModal,

        handleCloseCoverModal,

    };

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default useProfilePage;
// src/store/index.js

import {
    combineReducers,
    configureStore,
    createListenerMiddleware,
    isAnyOf,
} from "@reduxjs/toolkit";


// =========================================================
// AUTHENTICATION
// =========================================================

import AuthReducer, {
    logoutUser,
    signUserSuccess,
    signUserFailure,
    signUserFailer,
    checkAuthSuccess,
    checkAuthFailure,
} from "../features/auth/Auth";


// =========================================================
// EXISTING APPLICATION REDUCERS
// =========================================================

import CommentReducer from "../features/comments/Comment";

import ProblemReducer from "../features/problems/Problems";

import problemResponseReducer from "../features/problemResponse/problemResponse";

import UserReducer from "../features/users";

import FeedbackReducer from "../features/feedback";

import notificationReducer from "../features/notificationSlice";

import CoinReducer from "../features/coins";

import ProfileReducer from "../features/profile";

import ProjectReducer from "../features/projects";

import PostReducer from "../features/posts";

import RoadmapReducer from "../features/roadmap";

import BadgeReducer from "../features/badge";

import BotReducer from "../features/bot";

import promotionReducer from "../features/promotions";


// =========================================================
// SITE UPDATES
// =========================================================

import updatesReducer from "../features/updates/Updates";


// =========================================================
// PROFILE FRAMES
// =========================================================

import profileFramesReducer from "../features/profileFrames";


// =========================================================
// UNIVERSAL EVENTS
// =========================================================

import eventsReducer from "../features/events/eventsSlice";


// =========================================================
// EVENT GIFTS
// =========================================================

import seasonalGiftReducer, {
    seasonalGift,
} from "../features/events/seasonalGiftSlice";

import dailyGiftReducer, {
    dailyGift,
} from "../features/events/dailyGiftSlice";


// =========================================================
// ASSIGNMENTS
// =========================================================

import assignmentsReducer
    from "../features/assignments/assignmentsSlice";

import assignmentSubmissionsReducer
    from "../features/assignments/assignmentSubmissionsSlice";

import assignmentMentorReducer
    from "../features/assignments/assignmentMentorSlice";


// =========================================================
// NOTIFICATION MIDDLEWARE
// =========================================================

import notificationMiddleware from "../middleware/notificationMiddleware";


// =========================================================
// AUTH AND BALANCE SYNCHRONIZATION
// =========================================================

import AuthService from "../services/auth";

import {
    setCoinBalance,
} from "../features/coins";

import {
    syncProfileCoins,
} from "../features/profile";


// =========================================================
// FSOCIETY — REDUX STORE
// =========================================================
//
// Existing state keys are preserved.
//
// Events:
//
// state.events
// state.eventsSeasonalGift
// state.eventsDailyGift
//
// Assignments:
//
// state.assignments
// state.assignmentSubmissions
// state.assignmentMentor
//
// Daily and seasonal gift eligibility and claims
// remain independent.
//
// Assignment catalog, student submissions and
// mentor review data are managed independently.
//
// Private assignment and submission data is cleared
// when the authentication session changes.
//
// =========================================================


// =========================================================
// APPLICATION REDUCERS
// =========================================================

const appReducer = combineReducers({

    // =====================================================
    // AUTHENTICATION
    // =====================================================

    auth: AuthReducer,


    // =====================================================
    // COMMENTS
    // =====================================================

    comment: CommentReducer,


    // =====================================================
    // PROBLEMS
    // =====================================================

    problem: ProblemReducer,

    problemResponse: problemResponseReducer,


    // =====================================================
    // USERS
    // =====================================================

    user: UserReducer,


    // =====================================================
    // FEEDBACK
    // =====================================================

    feedback: FeedbackReducer,


    // =====================================================
    // NOTIFICATIONS
    // =====================================================

    notifications: notificationReducer,


    // =====================================================
    // COINS
    // =====================================================

    coin: CoinReducer,


    // =====================================================
    // PROFILE
    // =====================================================

    profile: ProfileReducer,


    // =====================================================
    // PROJECTS
    // =====================================================

    project: ProjectReducer,


    // =====================================================
    // POSTS
    // =====================================================

    post: PostReducer,


    // =====================================================
    // ROADMAP
    // =====================================================

    roadmap: RoadmapReducer,


    // =====================================================
    // BADGES
    // =====================================================

    badge: BadgeReducer,


    // =====================================================
    // TELEGRAM BOT
    // =====================================================

    bot: BotReducer,


    // =====================================================
    // SITE UPDATES
    // =====================================================

    updates: updatesReducer,


    // =====================================================
    // PROMOTIONS
    // =====================================================

    promotion: promotionReducer,


    // =====================================================
    // PROFILE FRAME SHOP
    // =====================================================

    profileFrames: profileFramesReducer,


    // =====================================================
    // PUBLIC EVENTS
    // =====================================================

    events: eventsReducer,


    // =====================================================
    // EVENT GIFTS
    // =====================================================

    eventsSeasonalGift: seasonalGiftReducer,

    eventsDailyGift: dailyGiftReducer,


    // =====================================================
    // ASSIGNMENTS CATALOG
    // =====================================================
    //
    // Assignment list
    // Assignment detail
    // Topics
    // Programming languages
    //
    // =====================================================

    assignments: assignmentsReducer,


    // =====================================================
    // PRIVATE STUDENT SUBMISSIONS
    // =====================================================
    //
    // Student workspace
    // Private draft code
    // Autosave state
    // Submission history
    // Immutable attempts
    // Review history
    //
    // =====================================================

    assignmentSubmissions:
        assignmentSubmissionsReducer,


    // =====================================================
    // MENTOR ASSIGNMENTS & CODE REVIEW
    // =====================================================
    //
    // Assignment creation
    // Assignment lifecycle
    // Mentor submission queue
    // Submitted source code
    // Review history
    // Line-level feedback
    // Review finalization
    //
    // =====================================================

    assignmentMentor:
        assignmentMentorReducer,

});


// =========================================================
// AUTH HELPERS
// =========================================================

const getUserId = (user) => {
    if (
        !user ||
        typeof user !== "object" ||
        Array.isArray(user)
    ) {
        return null;
    }

    const id =
        user.id ??
        user.pk ??
        null;

    if (
        id === null ||
        id === undefined ||
        id === ""
    ) {
        return null;
    }

    return String(id);
};

const getUserFromPayload = (payload) =>
    payload?.user ??
    payload?.data?.user ??
    payload?.data ??
    payload;


// =========================================================
// AUTH ACTION GROUPS
// =========================================================

const AUTH_FAILURE_TYPES = new Set([
    logoutUser.type,
    signUserFailure.type,
    signUserFailer.type,
    checkAuthFailure.type,
]);

const AUTH_SUCCESS_TYPES = new Set([
    signUserSuccess.type,
    checkAuthSuccess.type,
]);


// =========================================================
// PRIVATE STATE INVALIDATION
// =========================================================
//
// Private cached data must not leak when:
//
// - The user logs out
// - Authentication fails
// - A different user logs in
// - An anonymous session becomes authenticated
//
// Public events remain available.
//
// Existing application reducers continue to
// handle their own authentication actions.
//
// =========================================================

const shouldResetPrivateState = (
    state,
    action
) => {
    if (!state) {
        return false;
    }

    if (
        AUTH_FAILURE_TYPES.has(action.type)
    ) {
        return true;
    }

    if (
        !AUTH_SUCCESS_TYPES.has(action.type)
    ) {
        return false;
    }

    const previousOwnerId = getUserId(
        state.auth?.user
    );

    const nextOwnerId = getUserId(
        getUserFromPayload(action.payload)
    );

    return (
        previousOwnerId === null ||
        nextOwnerId === null ||
        previousOwnerId !== nextOwnerId
    );
};


// =========================================================
// ROOT REDUCER
// =========================================================
//
// Only sensitive cached slices are reset here.
//
// Public Events are not removed on logout.
//
// Passing undefined initializes the private
// reducers with fresh initial state.
//
// Gift reducers receive the original auth action
// and preserve their own session generations.
//
// Assignment reducers receive the original auth
// action to initialize their ownerId.
//
// Mentor submission data, submitted source code
// and review information must not be retained
// across different authentication sessions.
//
// =========================================================

export const rootReducer = (
    state,
    action
) => {
    if (
        !state ||
        !shouldResetPrivateState(
            state,
            action
        )
    ) {
        return appReducer(
            state,
            action
        );
    }

    return appReducer(
        {
            ...state,

            // =============================================
            // PRIVATE FRAME INVENTORY
            // =============================================

            profileFrames: undefined,


            // =============================================
            // PRIVATE ACCOUNT DATA
            // =============================================

            coin: undefined,

            profile: undefined,


            // =============================================
            // PRIVATE ASSIGNMENT CATALOG
            // =============================================

            assignments: undefined,


            // =============================================
            // PRIVATE STUDENT SOURCE CODE
            // =============================================

            assignmentSubmissions: undefined,


            // =============================================
            // PRIVATE MENTOR WORKSPACE
            // =============================================
            //
            // Clear:
            //
            // - Mentor submission queue
            // - Student submission details
            // - Submitted source code
            // - Review history
            // - Review notes
            // - Mutation results
            // - Pending request identifiers
            //
            // Late responses from the previous session
            // must not restore private mentor data.
            //
            // =============================================

            assignmentMentor: undefined,

        },
        action
    );
};


// =========================================================
// EVENT GIFT LISTENER MIDDLEWARE
// =========================================================
//
// The backend selects the reward.
//
// After a successful claim:
// GET the authoritative gift status.
//
// After an uncertain claim:
// GET the authoritative gift status.
//
// NEVER retry the claim POST automatically.
//
// =========================================================

export const eventsListenerMiddleware =
    createListenerMiddleware();

let accountReadVersion = 0;


// =========================================================
// REGISTER DAILY AND SEASONAL GIFT LISTENERS
// =========================================================

[dailyGift, seasonalGift].forEach((gift) => {

    // =====================================================
    // REFRESH GIFT STATUS AND HISTORY
    // =====================================================

    eventsListenerMiddleware.startListening({

        matcher: isAnyOf(
            gift.claim.fulfilled,
            gift.claim.rejected
        ),

        effect: (
            action,
            listenerApi
        ) => {
            if (action.meta.condition) {
                return;
            }

            const slug =
                typeof action.meta.arg === "string"
                    ? action.meta.arg
                    : action.meta.arg?.slug;

            const before = gift.select(
                listenerApi.getOriginalState()
            );

            // Ignore late POST responses from a previous
            // login, including A -> B -> A.

            if (
                !slug ||
                before.pendingClaimIds[slug] !==
                    action.meta.requestId ||
                !gift.sessionReady(
                    listenerApi.getState()
                )
            ) {
                return;
            }

            listenerApi.dispatch(
                gift.fetchStatus(slug)
            );

            listenerApi.dispatch(
                gift.fetchHistory({
                    slug,

                    params: {
                        page: 1,
                        page_size: 5,
                    },
                })
            );
        },
    });


    // =====================================================
    // REFRESH AUTHORITATIVE FCOIN BALANCE
    // =====================================================

    eventsListenerMiddleware.startListening({

        matcher: isAnyOf(
            gift.claim.fulfilled,
            gift.fetchStatus.fulfilled
        ),

        effect: async (
            action,
            listenerApi
        ) => {
            const {
                slug,
                ownerId,
                sessionVersion,
            } = action.payload;

            const before = gift.select(
                listenerApi.getOriginalState()
            );

            const wasClaim =
                gift.claim.fulfilled.match(
                    action
                );

            const pendingIds = wasClaim
                ? before.pendingClaimIds
                : before.pendingStatusIds;

            if (
                pendingIds[slug] !==
                    action.meta.requestId ||
                (
                    !wasClaim &&
                    !gift.claimed(
                        action.payload.status
                    )
                )
            ) {
                return;
            }


            // =============================================
            // VERIFY CURRENT AUTHENTICATION SESSION
            // =============================================

            const current = () => {
                const state =
                    listenerApi.getState();

                const cache =
                    gift.select(state);

                return (
                    gift.sessionReady(state) &&
                    cache.ownerId === ownerId &&
                    cache.sessionVersion === sessionVersion
                );
            };

            if (!current()) {
                return;
            }

            const version =
                ++accountReadVersion;

            try {

                // =========================================
                // FETCH AUTHORITATIVE USER DATA
                // =========================================

                const response =
                    await AuthService.getUser();

                if (
                    !current() ||
                    version !== accountReadVersion
                ) {
                    return;
                }

                const user =
                    response?.user ??
                    response;

                if (
                    getUserId(user) !== ownerId
                ) {
                    throw new Error(
                        "ACCOUNT_CHANGED"
                    );
                }


                // =========================================
                // UPDATE AUTHENTICATED USER
                // =========================================

                listenerApi.dispatch(
                    checkAuthSuccess(user)
                );


                // =========================================
                // SYNCHRONIZE FCOIN BALANCE
                // =========================================

                if (
                    Number.isSafeInteger(user.coins) &&
                    user.coins >= 0
                ) {
                    listenerApi.dispatch(
                        setCoinBalance(
                            user.coins
                        )
                    );

                    listenerApi.dispatch(
                        syncProfileCoins({
                            username: user.username,

                            coins: user.coins,
                        })
                    );
                }


                // =========================================
                // CLEAR ACCOUNT SYNC ERROR
                // =========================================

                listenerApi.dispatch(
                    gift.actions.setAccountSyncError({
                        sessionVersion,

                        failed: false,
                    })
                );

            } catch {
                if (
                    current() &&
                    version === accountReadVersion
                ) {
                    listenerApi.dispatch(
                        gift.actions.setAccountSyncError({
                            sessionVersion,

                            failed: true,
                        })
                    );
                }
            }
        },
    });
});


// =========================================================
// CONFIGURE REDUX STORE
// =========================================================

export const store = configureStore({

    reducer: rootReducer,

    middleware: (
        getDefaultMiddleware
    ) =>
        getDefaultMiddleware().concat(

            // Existing realtime notification middleware.

            notificationMiddleware,

            // Existing gift synchronization middleware.

            eventsListenerMiddleware.middleware
        ),

    devTools:
        process.env.NODE_ENV !== "production",

});


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default store;
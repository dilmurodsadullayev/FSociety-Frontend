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
// SESSION SECURITY
// =========================================================

import sessionReducer
    from "../features/sessions/sessionSlice";

import {
    syncSessionLifecycle,
} from "../features/sessions/sessionLifecycle";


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

import mentorDashboardReducer
    from "../features/assignments/mentorDashboardSlice";

import studentDailyTasksReducer, {
    dailyProgressMiddleware,
} from "../features/dailyTasks/studentDailyTasksSlice";

import mentorDailyTasksReducer from "../features/dailyTasks/mentorDailyTasksSlice";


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
// Authentication:
//
// state.auth
//
// Session Security:
//
// state.session
//
// Session metadata includes:
//
// - Authenticated owner ID.
// - Session generation.
// - Session identifier.
// - Idle expiration deadline.
// - Absolute expiration deadline.
// - Activity request state.
// - Session errors.
//
// JWT tokens are never stored inside Redux.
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
// state.mentorDashboard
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
// Session generation is preserved across logout,
// account switching and repeated authentication.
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
    // SESSION SECURITY
    // =====================================================
    //
    // Server-side session metadata.
    //
    // JWT access and refresh tokens remain inside
    // HttpOnly cookies and must never enter Redux.
    //
    // =====================================================

    session: sessionReducer,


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


    // =====================================================
    // MENTOR DASHBOARD
    // =====================================================
    //
    // Dashboard overview statistics
    // Student progress matrix
    // Independent filters and pagination
    // Review queue and activity statistics
    //
    // =====================================================

    mentorDashboard: mentorDashboardReducer,

    studentDailyTasks: studentDailyTasksReducer,
    mentorDailyTasks: mentorDailyTasksReducer,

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
// - The user logs out.
// - Authentication fails.
// - A different user logs in.
// - An anonymous session becomes authenticated.
//
// Public events remain available.
//
// Existing application reducers continue to
// handle their own authentication actions.
//
// Session lifecycle is synchronized separately
// after application reducers process the action.
//
// =========================================================

const shouldResetPrivateState = (
    state,
    action
) => {

    if (!state) {

        return false;
    }

    // =====================================================
    // LOGOUT / AUTHENTICATION FAILURE
    // =====================================================

    if (
        AUTH_FAILURE_TYPES.has(action.type)
    ) {

        return true;
    }

    // =====================================================
    // IGNORE UNRELATED APPLICATION ACTIONS
    // =====================================================

    if (
        !AUTH_SUCCESS_TYPES.has(action.type)
    ) {

        return false;
    }

    // =====================================================
    // PREVIOUS AUTHENTICATED OWNER
    // =====================================================

    const previousOwnerId = getUserId(
        state.auth?.user
    );

    // =====================================================
    // NEXT AUTHENTICATED OWNER
    // =====================================================

    const nextOwnerId = getUserId(
        getUserFromPayload(action.payload)
    );

    // =====================================================
    // DETECT ACCOUNT CHANGES
    // =====================================================

    return (

        previousOwnerId === null ||

        nextOwnerId === null ||

        previousOwnerId !== nextOwnerId
    );
};


// =========================================================
// APPLICATION STATE REDUCER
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
// IMPORTANT:
//
// Do not reset state.session with undefined.
//
// Session generation must remain monotonic so that
// late responses from previous authentication
// sessions cannot restore stale session metadata.
//
// Session state is managed by syncSessionLifecycle.
//
// =========================================================

const reduceApplicationState = (
    state,
    action
) => {

    // =====================================================
    // NORMAL APPLICATION REDUCTION
    // =====================================================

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

    // =====================================================
    // RESET PRIVATE APPLICATION STATE
    // =====================================================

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


            // =============================================
            // PRIVATE MENTOR DASHBOARD
            // =============================================

            mentorDashboard: undefined,

            studentDailyTasks: undefined,
            mentorDailyTasks: undefined,

        },

        action
    );
};


// =========================================================
// ROOT REDUCER — SESSION LIFECYCLE INTEGRATION
// =========================================================
//
// Execution order:
//
// 1. Process the original application action.
//
// 2. Apply existing private state invalidation.
//
// 3. Read the final authentication state.
//
// 4. Synchronize session ownership and generation.
//
// Login:
//
// Establish a new session generation.
//
// Authentication bootstrap:
//
// Bind the current authenticated user.
//
// Same-owner checkAuthSuccess:
//
// Preserve the existing session metadata.
//
// Logout / authentication failure:
//
// Invalidate session metadata and increment generation.
//
// Account switching:
//
// Bind the new owner and reject stale responses.
//
// IMPORTANT:
//
// This reducer does not perform HTTP requests,
// write browser storage or start timers.
//
// =========================================================

export const rootReducer = (
    state,
    action
) => {

    // =====================================================
    // 1. REDUCE APPLICATION STATE
    // =====================================================

    const nextState = reduceApplicationState(

        state,

        action
    );

    // =====================================================
    // 2. SYNCHRONIZE AUTHENTICATION SESSION
    // =====================================================
    //
    // Must execute after application reducers.
    //
    // nextState.auth contains the final authentication
    // result for the current action.
    //
    // Existing Redux keys remain unchanged.
    //
    // =====================================================

    return syncSessionLifecycle(

        nextState,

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
// Gift synchronization must not extend session
// activity automatically.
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

            // =============================================
            // GET EVENT SLUG
            // =============================================

            const slug =
                typeof action.meta.arg === "string"

                    ? action.meta.arg

                    : action.meta.arg?.slug;

            // =============================================
            // READ PREVIOUS GIFT STATE
            // =============================================

            const before = gift.select(

                listenerApi.getOriginalState()
            );

            // =============================================
            // VERIFY CLAIM REQUEST
            // =============================================
            //
            // Ignore late POST responses from a previous
            // login, including A -> B -> A.
            //
            // =============================================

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

            // =============================================
            // FETCH AUTHORITATIVE GIFT STATUS
            // =============================================

            listenerApi.dispatch(

                gift.fetchStatus(slug)
            );

            // =============================================
            // REFRESH GIFT HISTORY
            // =============================================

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

            // =============================================
            // READ REQUEST CONTEXT
            // =============================================

            const {

                slug,

                ownerId,

                sessionVersion,

            } = action.payload;

            // =============================================
            // READ PREVIOUS GIFT STATE
            // =============================================

            const before = gift.select(

                listenerApi.getOriginalState()
            );

            // =============================================
            // DETECT CLAIM RESPONSE
            // =============================================

            const wasClaim =
                gift.claim.fulfilled.match(
                    action
                );

            // =============================================
            // GET PENDING REQUEST IDENTIFIERS
            // =============================================

            const pendingIds = wasClaim

                ? before.pendingClaimIds

                : before.pendingStatusIds;

            // =============================================
            // REJECT STALE OR UNRELATED RESPONSES
            // =============================================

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

            // =============================================
            // INITIAL SESSION CHECK
            // =============================================

            if (!current()) {

                return;
            }

            // =============================================
            // ACCOUNT READ VERSION
            // =============================================
            //
            // Prevent an older balance synchronization
            // response from overwriting a newer response.
            //
            // =============================================

            const version =
                ++accountReadVersion;

            try {

                // =========================================
                // FETCH AUTHORITATIVE USER DATA
                // =========================================

                const response =
                    await AuthService.getUser();

                // =========================================
                // VERIFY CURRENT REQUEST
                // =========================================

                if (
                    !current() ||

                    version !== accountReadVersion
                ) {

                    return;
                }

                // =========================================
                // EXTRACT USER DATA
                // =========================================

                const user =

                    response?.user ??

                    response;

                // =========================================
                // VERIFY ACCOUNT OWNERSHIP
                // =========================================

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
                //
                // checkAuthSuccess updates user metadata.
                //
                // Session lifecycle integration preserves
                // the current session generation when the
                // authenticated owner remains unchanged.
                //
                // No session activity request is sent.
                //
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

                    // =====================================
                    // UPDATE COIN REDUX STATE
                    // =====================================

                    listenerApi.dispatch(

                        setCoinBalance(
                            user.coins
                        )
                    );

                    // =====================================
                    // UPDATE PROFILE COIN BALANCE
                    // =====================================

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

                // =========================================
                // HANDLE CURRENT SESSION SYNC FAILURE
                // =========================================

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
//
// Existing middleware is preserved.
//
// Session lifecycle synchronization is handled
// inside rootReducer.
//
// Daily progress refreshes after successful submission actions.
//
// =========================================================

export const store = configureStore({

    // =====================================================
    // ROOT REDUCER
    // =====================================================

    reducer: rootReducer,


    // =====================================================
    // APPLICATION MIDDLEWARE
    // =====================================================

    middleware: (
        getDefaultMiddleware
    ) =>

        getDefaultMiddleware().concat(

            // =============================================
            // REALTIME NOTIFICATION MIDDLEWARE
            // =============================================

            notificationMiddleware,


            // =============================================
            // DAILY / SEASONAL GIFT SYNCHRONIZATION
            // =============================================

            eventsListenerMiddleware.middleware,

            dailyProgressMiddleware
        ),


    // =====================================================
    // REDUX DEVTOOLS
    // =====================================================
    //
    // Enable Redux DevTools only outside production.
    //
    // =====================================================

    devTools:
        process.env.NODE_ENV !== "production",

});


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default store;
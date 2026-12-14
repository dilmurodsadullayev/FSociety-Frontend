
// src/components/sessions/SessionActivityController.jsx

import useSessionActivity
    from "../../hooks/sessions/useSessionActivity";


// =========================================================
// FSOCIETY — SESSION ACTIVITY CONTROLLER
// =========================================================
//
// Global silent authentication session controller.
//
// Responsibilities:
//
// - Initialize session metadata.
// - Observe real user activity.
// - Verify server-side session deadlines.
// - Recover from temporary network errors.
// - Notify the existing authentication lifecycle
//   when the session becomes invalid.
//
// Must be mounted once inside Redux Provider.
//
// This component intentionally renders nothing.
//
// No alert.
// No modal.
// No countdown.
// No layout changes.
//
// =========================================================

const SessionActivityController = () => {

    useSessionActivity();

    return null;
};


// =========================================================
// EXPORT
// =========================================================

export default SessionActivityController;

// src/pages/assignments/AssignmentWorkspacePage.jsx

import React from "react";

import {
    Navigate,
    useParams,
} from "react-router-dom";

import {
    isValidAssignmentSlug,
    getAssignmentDetailRoute,
} from "../../utils/assignments/assignmentFormatters";


// =========================================================
// FSOCIETY — WORKSPACE ROUTE
// =========================================================
//
// The code editor is now located inside
// AssignmentDetailPage.
//
// Preserve compatibility with old workspace URLs.
//
// Old:
// /assignments/:slug/workspace
//
// New:
// /assignments/:slug
//
// =========================================================

function AssignmentWorkspacePage() {
    const { slug } = useParams();

    // Validate the assignment slug.

    if (!isValidAssignmentSlug(slug)) {
        return (
            <Navigate
                to="/assignments"
                replace
            />
        );
    }

    // Redirect to the integrated assignment workspace.

    const detailRoute =
        getAssignmentDetailRoute(slug) ||
        "/assignments";

    return (
        <Navigate
            to={detailRoute}
            replace
        />
    );
}


// =========================================================
// EXPORT
// =========================================================

export default AssignmentWorkspacePage;
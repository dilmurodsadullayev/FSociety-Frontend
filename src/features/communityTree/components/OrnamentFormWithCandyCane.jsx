
import React, { memo } from "react";

import OrnamentForm from "./OrnamentForm";

// =========================================================
// FSOCIETY — COMMUNITY TREE
// CANDY CANE ENABLED FORM
// =========================================================
//
// Existing features are owned by OrnamentForm:
//
// - Ornament create
// - Ornament edit
// - Private/public wishes
// - Validation
// - Loading and disabled state
// - Save and cancel callbacks
//
// This adapter only enables candy_cane.
//
// =========================================================

function OrnamentFormWithCandyCane({
    enableCandyCane: _enableCandyCane,
    ...formProps
}) {
    return (
        <OrnamentForm
            {...formProps}
            enableCandyCane={true}
        />
    );
}

OrnamentFormWithCandyCane.displayName =
    "OrnamentFormWithCandyCane";

export default memo(OrnamentFormWithCandyCane);

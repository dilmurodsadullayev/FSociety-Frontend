
import React, { memo } from "react";

import CommunityTreeStatistics from "./CommunityTreeStatistics";
import CommunityTreeHowItWorks from "./CommunityTreeHowItWorks";

// =========================================================
// FSOCIETY — COMPACT COMMUNITY TREE SECTIONS
// =========================================================
//
// Keeps existing component designs unchanged.
//
// - Smaller statistics
// - Smaller 3-step guide
// - Responsive zoom
// - Original colors and gradients
// - Original icons and animations
// - No changes to statistics calculations
//
// =========================================================

const COMPACT_STYLES = `
  .fs-tree-compact-stats,
  .fs-tree-compact-guide {
    zoom: 0.86;
  }

  @media (min-width: 1440px) {
    .fs-tree-compact-stats,
    .fs-tree-compact-guide {
      zoom: 0.84;
    }
  }

  @media (min-width: 640px) and (max-width: 1023px) {
    .fs-tree-compact-stats,
    .fs-tree-compact-guide {
      zoom: 0.91;
    }
  }

  @media (max-width: 639px) {
    .fs-tree-compact-stats,
    .fs-tree-compact-guide {
      zoom: 0.96;
    }
  }
`;

function CommunityTreeCompactSections({
  stats = null,
  showStatistics = true,
}) {
  return (
    <>
      <style>{COMPACT_STYLES}</style>

      {/* =========================================
          EXISTING STATISTICS
      ========================================= */}

      {showStatistics && (
        <div className="fs-tree-compact-stats">
          <CommunityTreeStatistics
            stats={stats}
          />
        </div>
      )}

      {/* =========================================
          EXISTING HOW IT WORKS
      ========================================= */}

      <div className="fs-tree-compact-guide">
        <CommunityTreeHowItWorks />
      </div>
    </>
  );
}

export default memo(
  CommunityTreeCompactSections
);

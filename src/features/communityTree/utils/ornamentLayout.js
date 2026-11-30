
/*
 * FSOCIETY — COMMUNITY TREE ORNAMENT LAYOUT
 *
 * Location:
 * src/features/communityTree/utils/ornamentLayout.js
 *
 * Pure positioning helpers.
 *
 * No React hooks.
 * No API calls.
 * No animations.
 * No browser globals.
 *
 * The backend determines which ornaments
 * may be returned publicly.
 *
 * ========================================================
 */

// =========================================================
// TREE LAYOUT CONFIGURATION
// =========================================================

export const TREE_LAYOUT = Object.freeze({
  DESKTOP: "desktop",
  MOBILE: "mobile",
});

// =========================================================
// DECORATION POSITIONS
// =========================================================
//
// Coordinates are percentages of the
// existing Christmas tree image.
//
// The image contains:
// - Gold star at the top
// - Tree body in the center
// - Gifts at the bottom
//
// Placement points avoid the top star
// and the gifts below the branches.
//
// Coordinates are deliberately spread
// across several staggered rows.
//
// =========================================================

const DESKTOP_SLOTS = [
  // Upper branches
  [50, 22],

  // Upper-middle branches
  [40, 31],
  [60, 31],

  // Middle branches
  [32, 40],
  [48, 40],
  [64, 40],

  // Wider branches
  [27, 49],
  [42, 49],
  [57, 49],
  [72, 49],

  // Lower-middle branches
  [24, 59],
  [38, 59],
  [52, 59],
  [66, 59],
  [80, 59],

  // Lower branches, above the gifts
  [31, 70],
  [48, 70],
  [65, 70],
];

const MOBILE_SLOTS = [
  // Upper branches
  [50, 30],

  // Middle branches
  [36, 41],
  [64, 41],

  // Wider branches
  [30, 52],
  [50, 52],
  [70, 52],

  // Lower branches
  [25, 64],
  [50, 64],
  [75, 64],
];

// =========================================================
// NORMALIZE SLOT
// =========================================================

function createSlot(
  coordinates,
  index
) {
  const [x, y] = coordinates;

  return Object.freeze({
    id: index,
    x,
    y,
    left: `${x}%`,
    top: `${y}%`,
  });
}

export const TREE_DESKTOP_SLOTS =
  Object.freeze(
    DESKTOP_SLOTS.map(createSlot)
  );

export const TREE_MOBILE_SLOTS =
  Object.freeze(
    MOBILE_SLOTS.map(createSlot)
  );

// =========================================================
// LAYOUT HELPERS
// =========================================================

export function getTreeSlots(
  layout = TREE_LAYOUT.DESKTOP
) {
  return layout === TREE_LAYOUT.MOBILE
    ? TREE_MOBILE_SLOTS
    : TREE_DESKTOP_SLOTS;
}

export function getTreePageSize({
  layout = TREE_LAYOUT.DESKTOP,
  hasMine = false,
} = {}) {
  const slots = getTreeSlots(layout);

  return Math.max(
    1,
    slots.length - (hasMine ? 1 : 0)
  );
}

// =========================================================
// VALID ORNAMENT ID
// =========================================================

function getOrnamentId(ornament) {
  if (
    !ornament ||
    typeof ornament !== "object"
  ) {
    return null;
  }

  const id = ornament.id;

  if (
    id === null ||
    id === undefined ||
    id === ""
  ) {
    return null;
  }

  return String(id);
}

// =========================================================
// REMOVE DUPLICATES
// =========================================================
//
// The owner's ornament is handled
// separately, so it must not appear
// twice in the public scene.
//
// Private-wish ornaments are NOT removed.
//
// =========================================================

export function normalizeTreeOrnaments(
  ornaments,
  mine = null
) {
  if (!Array.isArray(ornaments)) {
    return [];
  }

  const seen = new Set();

  const mineId = getOrnamentId(mine);

  return ornaments.filter((ornament) => {
    const id = getOrnamentId(ornament);

    if (id === null) {
      return false;
    }

    if (
      mineId !== null &&
      id === mineId
    ) {
      return false;
    }

    if (seen.has(id)) {
      return false;
    }

    seen.add(id);

    return true;
  });
}

// =========================================================
// DETERMINISTIC HASH
// =========================================================
//
// Same position_seed -> same preferred
// position for the same group.
//
// FNV-1a style 32-bit hash.
//
// This is for visual placement only,
// not security or cryptography.
//
// =========================================================

export function hashOrnamentSeed(value) {
  const text = String(
    value ?? ""
  );

  let hash = 2166136261;

  for (
    let index = 0;
    index < text.length;
    index += 1
  ) {
    hash ^= text.charCodeAt(index);

    hash = Math.imul(
      hash,
      16777619
    );
  }

  return hash >>> 0;
}

// =========================================================
// PREFERRED SLOT
// =========================================================

function getPreferredSlotIndex(
  ornament,
  freeSlots
) {
  if (!freeSlots.length) {
    return -1;
  }

  const seed =
    ornament.position_seed ||
    getOrnamentId(ornament) ||
    "";

  const hash = hashOrnamentSeed(
    seed
  );

  return hash % freeSlots.length;
}

// =========================================================
// PAGE NUMBER
// =========================================================

function normalizePage(
  page,
  totalPages
) {
  const number = Number(page);

  if (!Number.isFinite(number)) {
    return 1;
  }

  return Math.min(
    totalPages,
    Math.max(
      1,
      Math.floor(number)
    )
  );
}

// =========================================================
// CREATE PLACEMENT
// =========================================================

function createPlacement({
  ornament,
  slot,
  isMine = false,
}) {
  return {
    id: getOrnamentId(ornament),
    ornament,
    isMine,
    slotId: slot.id,
    x: slot.x,
    y: slot.y,
    left: slot.left,
    top: slot.top,
  };
}

// =========================================================
// PLACE A GROUP
// =========================================================
//
// One ornament occupies one slot.
//
// No two ornaments in the same group
// receive the same slot.
//
// The owner's ornament gets a reserved
// position near the middle of the tree.
//
// =========================================================

function placeGroup({
  publicOrnaments,
  mine,
  slots,
  layout,
}) {
  const placements = [];

  const freeSlots = [...slots];

  // =====================================================
  // OWNER POSITION
  // =====================================================

  if (mine) {
    const ownerSlotIndex =
      layout === TREE_LAYOUT.MOBILE
        ? 4
        : 8;

    const ownerSlot =
      slots[ownerSlotIndex] ||
      slots[0];

    placements.push(
      createPlacement({
        ornament: mine,
        slot: ownerSlot,
        isMine: true,
      })
    );

    const reservedIndex =
      freeSlots.findIndex(
        (slot) =>
          slot.id === ownerSlot.id
      );

    if (reservedIndex !== -1) {
      freeSlots.splice(
        reservedIndex,
        1
      );
    }
  }

  // =====================================================
  // PUBLIC ORNAMENT POSITIONS
  // =====================================================

  for (const ornament of publicOrnaments) {
    if (!freeSlots.length) {
      break;
    }

    const preferredIndex =
      getPreferredSlotIndex(
        ornament,
        freeSlots
      );

    const [slot] = freeSlots.splice(
      preferredIndex,
      1
    );

    placements.push(
      createPlacement({
        ornament,
        slot,
        isMine: false,
      })
    );
  }

  // Keep DOM order stable according to
  // the physical slot positions.

  return placements.sort(
    (a, b) =>
      a.slotId - b.slotId
  );
}

// =========================================================
// CREATE RESPONSIVE ORNAMENT SCENE
// =========================================================
//
// Parameters:
//
// ornaments:
//   Approved public ornaments from API.
//
// mine:
//   Current user's own ornament.
//
// layout:
//   "desktop" or "mobile".
//
// page:
//   Active ornament group.
//
// Returned placements can be rendered
// by TreeArtwork using left/top.
//
// The gallery pagination is independent
// from this function.
//
// =========================================================

export function createTreeOrnamentScene({
  ornaments = [],
  mine = null,
  layout = TREE_LAYOUT.DESKTOP,
  page = 1,
} = {}) {
  const activeLayout =
    layout === TREE_LAYOUT.MOBILE
      ? TREE_LAYOUT.MOBILE
      : TREE_LAYOUT.DESKTOP;

  const slots = getTreeSlots(
    activeLayout
  );

  const hasMine = Boolean(
    mine &&
    typeof mine === "object"
  );

  const publicOrnaments =
    normalizeTreeOrnaments(
      ornaments,
      mine
    );

  const pageSize = getTreePageSize({
    layout: activeLayout,
    hasMine,
  });

  const totalPages = Math.max(
    1,
    Math.ceil(
      publicOrnaments.length /
      pageSize
    )
  );

  const currentPage =
    normalizePage(
      page,
      totalPages
    );

  const start =
    (currentPage - 1) *
    pageSize;

  const pageOrnaments =
    publicOrnaments.slice(
      start,
      start + pageSize
    );

  const placements = placeGroup({
    publicOrnaments:
      pageOrnaments,
    mine: hasMine ? mine : null,
    slots,
    layout: activeLayout,
  });

  return {
    layout: activeLayout,

    page: currentPage,
    pageSize,
    totalPages,

    hasPrevious:
      currentPage > 1,

    hasNext:
      currentPage < totalPages,

    totalPublicOrnaments:
      publicOrnaments.length,

    totalSceneOrnaments:
      publicOrnaments.length +
      (hasMine ? 1 : 0),

    publicOrnaments:
      pageOrnaments,

    placements,
  };
}

export default createTreeOrnamentScene;


import {
  TREE_LAYOUT,
  TREE_DESKTOP_SLOTS,
  TREE_MOBILE_SLOTS,
  createTreeOrnamentScene,
  getTreePageSize,
  hashOrnamentSeed,
  normalizeTreeOrnaments,
} from "./ornamentLayout";

// =========================================================
// FSOCIETY — COMMUNITY TREE PLACEMENT TESTS
// =========================================================

function makeOrnaments(count) {
  return Array.from(
    { length: count },
    (_, index) => ({
      id: index + 1,
      ornament_type: "snowflake",
      position_seed: `seed-${index + 1}`,
      is_public: true,
      wish: `Tilak ${index + 1}`,
    })
  );
}

describe(
  "Community Tree ornament layout",
  () => {
    test(
      "desktop uses 18 ornament positions",
      () => {
        expect(
          TREE_DESKTOP_SLOTS
        ).toHaveLength(18);

        expect(
          getTreePageSize({
            layout: TREE_LAYOUT.DESKTOP,
          })
        ).toBe(18);
      }
    );

    test(
      "mobile uses 9 ornament positions",
      () => {
        expect(
          TREE_MOBILE_SLOTS
        ).toHaveLength(9);

        expect(
          getTreePageSize({
            layout: TREE_LAYOUT.MOBILE,
          })
        ).toBe(9);
      }
    );

    test(
      "owner gets a reserved position",
      () => {
        const mine = {
          id: 99,
          ornament_type: "heart",
          wish: "Mening tilagim",
          moderation_status: "pending",
        };

        const scene =
          createTreeOrnamentScene({
            ornaments: makeOrnaments(20),
            mine,
            layout: TREE_LAYOUT.MOBILE,
          });

        expect(
          scene.pageSize
        ).toBe(8);

        expect(
          scene.placements
        ).toHaveLength(9);

        const owner = scene.placements.find(
          (item) => item.isMine
        );

        expect(owner).toBeDefined();

        expect(
          owner.ornament.id
        ).toBe(99);
      }
    );

    test(
      "does not duplicate owner's ornament",
      () => {
        const ornaments =
          makeOrnaments(5);

        const mine = {
          ...ornaments[0],
          moderation_status: "approved",
        };

        const scene =
          createTreeOrnamentScene({
            ornaments,
            mine,
          });

        const ids =
          scene.placements.map(
            (item) => item.id
          );

        expect(
          ids.filter(
            (id) => id === "1"
          )
        ).toHaveLength(1);
      }
    );

    test(
      "private wish ornament remains visible",
      () => {
        const ornament = {
          id: 77,
          ornament_type: "gift",
          is_public: false,
          wish_visible: false,
          wish: null,
          position_seed: "private-77",
        };

        const scene =
          createTreeOrnamentScene({
            ornaments: [ornament],
          });

        expect(
          scene.placements
        ).toHaveLength(1);

        expect(
          scene.placements[0].ornament
            .ornament_type
        ).toBe("gift");

        expect(
          scene.placements[0].ornament.wish
        ).toBeNull();
      }
    );

    test(
      "positions never share one slot",
      () => {
        for (const layout of [
          TREE_LAYOUT.DESKTOP,
          TREE_LAYOUT.MOBILE,
        ]) {
          const scene =
            createTreeOrnamentScene({
              ornaments: makeOrnaments(50),
              layout,
            });

          const slotIds =
            scene.placements.map(
              (item) => item.slotId
            );

          expect(
            new Set(slotIds).size
          ).toBe(slotIds.length);
        }
      }
    );

    test(
      "all ornaments are reachable across pages",
      () => {
        const ornaments =
          makeOrnaments(45);

        const collected = new Set();

        const firstScene =
          createTreeOrnamentScene({
            ornaments,
            layout: TREE_LAYOUT.MOBILE,
          });

        for (
          let page = 1;
          page <= firstScene.totalPages;
          page += 1
        ) {
          const scene =
            createTreeOrnamentScene({
              ornaments,
              layout: TREE_LAYOUT.MOBILE,
              page,
            });

          for (const placement of scene.placements) {
            collected.add(
              placement.id
            );
          }
        }

        expect(
          collected.size
        ).toBe(45);

        expect(
          firstScene.totalPages
        ).toBe(5);
      }
    );

    test(
      "placement is deterministic",
      () => {
        const options = {
          ornaments: makeOrnaments(18),
          layout: TREE_LAYOUT.DESKTOP,
          page: 1,
        };

        const first =
          createTreeOrnamentScene(
            options
          );

        const second =
          createTreeOrnamentScene(
            options
          );

        expect(
          first.placements.map(
            (item) => [
              item.id,
              item.x,
              item.y,
            ]
          )
        ).toEqual(
          second.placements.map(
            (item) => [
              item.id,
              item.x,
              item.y,
            ]
          )
        );
      }
    );

    test(
      "hash stays stable for identical seed",
      () => {
        expect(
          hashOrnamentSeed(
            "ornament-2027"
          )
        ).toBe(
          hashOrnamentSeed(
            "ornament-2027"
          )
        );
      }
    );

    test(
      "duplicate API results are removed",
      () => {
        const ornaments = [
          { id: 1 },
          { id: 2 },
          { id: 1 },
          { id: 3 },
        ];

        const result =
          normalizeTreeOrnaments(
            ornaments
          );

        expect(
          result.map(
            (item) => item.id
          )
        ).toEqual(
          [1, 2, 3]
        );
      }
    );

    test(
      "mobile centers have adequate spacing",
      () => {
        const width = 280;
        const height = 373;

        for (
          let i = 0;
          i < TREE_MOBILE_SLOTS.length;
          i += 1
        ) {
          for (
            let j = i + 1;
            j < TREE_MOBILE_SLOTS.length;
            j += 1
          ) {
            const a =
              TREE_MOBILE_SLOTS[i];

            const b =
              TREE_MOBILE_SLOTS[j];

            const dx =
              ((a.x - b.x) / 100) *
              width;

            const dy =
              ((a.y - b.y) / 100) *
              height;

            const distance =
              Math.hypot(dx, dy);

            expect(
              distance
            ).toBeGreaterThanOrEqual(
              44
            );
          }
        }
      }
    );

    test(
      "invalid page is safely normalized",
      () => {
        const scene =
          createTreeOrnamentScene({
            ornaments: makeOrnaments(25),
            page: 999,
          });

        expect(
          scene.page
        ).toBe(
          scene.totalPages
        );
      }
    );
  }
);

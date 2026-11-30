
import React, {
  memo,
  useId,
  useMemo,
} from "react";

import {
  Code2,
  Gift,
  Heart,
  Snowflake,
  Sparkles,
  Star,
} from "lucide-react";

// =========================================================
// FSOCIETY — LUXURY CHRISTMAS TREE 2027
// =========================================================
//
// - Interactive premium SVG Christmas tree
// - Layered evergreen branches
// - Gold garlands and colorful lights
// - Snow, glowing star and wrapped presents
// - Stable ornament positions
// - Owner's private/pending ornament
// - Keyboard-accessible ornament buttons
// - Responsive without image assets
// - Reduced-motion friendly
//
// =========================================================

const ORNAMENT_STYLES = Object.freeze({
  gold_star: {
    Icon: Star,
    label: "Oltin yulduz",
    color: "#fff4bc",
    base: "#b77912",
    rim: "#fde68a",
    glow: "rgba(250,204,21,.55)",
  },
  red_bauble: {
    Icon: Sparkles,
    label: "Qizil shar",
    color: "#ffe4e6",
    base: "#b91c40",
    rim: "#fda4af",
    glow: "rgba(251,113,133,.5)",
  },
  blue_bauble: {
    Icon: Sparkles,
    label: "Ko‘k shar",
    color: "#ecfeff",
    base: "#075c9b",
    rim: "#67e8f9",
    glow: "rgba(56,189,248,.5)",
  },
  snowflake: {
    Icon: Snowflake,
    label: "Muz kristali",
    color: "#f0f9ff",
    base: "#21769d",
    rim: "#bae6fd",
    glow: "rgba(125,211,252,.55)",
  },
  gift: {
    Icon: Gift,
    label: "Sovg‘a",
    color: "#f3e8ff",
    base: "#7744af",
    rim: "#d8b4fe",
    glow: "rgba(167,139,250,.5)",
  },
  heart: {
    Icon: Heart,
    label: "Yurak",
    color: "#ffe4eb",
    base: "#b52760",
    rim: "#fda4af",
    glow: "rgba(244,114,182,.5)",
  },
  code: {
    Icon: Code2,
    label: "Dasturchi bezagi",
    color: "#dcfce7",
    base: "#047857",
    rim: "#86efac",
    glow: "rgba(74,222,128,.5)",
  },
});

// =========================================================
// ORNAMENT POSITIONS — PERCENTAGES
// =========================================================
//
// These positions stay inside the tree silhouette.
//
// =========================================================

const POSITIONS = Object.freeze([
  [50, 28],

  [43, 35],
  [57, 35],

  [36, 43],
  [49, 42],
  [63, 43],

  [31, 51],
  [43, 50],
  [56, 50],
  [69, 51],

  [25, 59],
  [37, 59],
  [49, 58],
  [61, 59],
  [74, 59],

  [21, 67],
  [33, 67],
  [45, 67],
  [57, 67],
  [69, 67],
  [79, 67],

  [18, 75],
  [29, 75],
  [40, 75],
  [51, 75],
  [62, 75],
  [73, 75],
  [83, 75],
]);

// =========================================================
// TREE BRANCH LAYERS
// =========================================================

const BRANCHES = [
  { top: 125, bottom: 248, width: 82 },
  { top: 169, bottom: 301, width: 119 },
  { top: 220, bottom: 361, width: 154 },
  { top: 275, bottom: 427, width: 190 },
  { top: 329, bottom: 487, width: 215 },
  { top: 379, bottom: 536, width: 236 },
];

// =========================================================
// BACKGROUND SNOW
// =========================================================

const SNOW = [
  [38, 45, 1.6], [88, 108, 1.3],
  [412, 67, 1.6], [445, 143, 1.4],
  [51, 205, 1.2], [438, 250, 1.8],
  [29, 325, 1.5], [457, 387, 1.4],
  [48, 456, 1.8], [426, 497, 1.2],
  [127, 51, 1.5], [345, 43, 1.3],
  [79, 356, 1.2], [400, 351, 1.4],
  [104, 176, 1.2], [374, 186, 1.1],
  [64, 552, 1.4], [417, 552, 1.4],
  [20, 110, 1], [465, 89, 1],
  [100, 440, 1], [390, 452, 1],
];

// =========================================================
// TREE FAIRY LIGHTS
// =========================================================

const LIGHTS = [
  [203, 225, "#fde68a"],
  [233, 236, "#67e8f9"],
  [267, 224, "#fda4af"],

  [169, 306, "#c4b5fd"],
  [197, 318, "#fde68a"],
  [230, 326, "#86efac"],
  [265, 321, "#fda4af"],
  [309, 306, "#67e8f9"],

  [130, 395, "#fde68a"],
  [168, 412, "#67e8f9"],
  [205, 425, "#fda4af"],
  [244, 430, "#fde68a"],
  [281, 426, "#c4b5fd"],
  [320, 410, "#86efac"],
  [352, 397, "#67e8f9"],

  [102, 470, "#fda4af"],
  [140, 487, "#fde68a"],
  [177, 503, "#67e8f9"],
  [214, 510, "#c4b5fd"],
  [251, 514, "#fde68a"],
  [289, 506, "#86efac"],
  [325, 494, "#fda4af"],
  [373, 474, "#67e8f9"],
];

// =========================================================
// DECORATIVE BAUBLES
// =========================================================

const DECORATIONS = [
  [238, 184, 6, "#eabf73"],
  [198, 275, 7, "#a12b4d"],
  [278, 283, 6, "#4e9bd7"],
  [169, 363, 7, "#e4bf78"],
  [253, 379, 6, "#bd4773"],
  [312, 353, 7, "#70bcd3"],
  [132, 455, 7, "#8f6fc7"],
  [207, 467, 6, "#efcb83"],
  [284, 460, 8, "#ba3f56"],
  [345, 450, 6, "#4e9dd0"],
];

// =========================================================
// HELPERS
// =========================================================

function stableHash(value) {
  const text = String(value ?? "");
  let hash = 2166136261;

  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(
      hash ^ text.charCodeAt(index),
      16777619
    );
  }

  return hash >>> 0;
}

function branchPath({ top, bottom, width }) {
  const left = 240 - width;
  const right = 240 + width;

  return [
    `M 240 ${top}`,
    `C ${240 - width * 0.16} ${top + 24},`,
    `${left + 36} ${bottom - 47},`,
    `${left} ${bottom - 12}`,
    `Q ${left + 23} ${bottom - 18},`,
    `${left + 41} ${bottom - 9}`,
    `Q 240 ${bottom + 17},`,
    `${right - 41} ${bottom - 9}`,
    `Q ${right - 23} ${bottom - 18},`,
    `${right} ${bottom - 12}`,
    `C ${right - 36} ${bottom - 47},`,
    `${240 + width * 0.16} ${top + 24},`,
    `240 ${top} Z`,
  ].join(" ");
}

function starPoints(
  cx,
  cy,
  outer,
  inner,
  points = 5
) {
  return Array.from(
    { length: points * 2 },
    (_, index) => {
      const angle =
        (Math.PI * index) / points -
        Math.PI / 2;

      const radius =
        index % 2 === 0
          ? outer
          : inner;

      return [
        cx + Math.cos(angle) * radius,
        cy + Math.sin(angle) * radius,
      ].join(",");
    }
  ).join(" ");
}

// =========================================================
// ALLOCATE USER ORNAMENTS
// =========================================================

function allocateOrnaments(ornaments, mine) {
  const visible = new Map();

  if (Array.isArray(ornaments)) {
    ornaments.filter(Boolean).forEach((item) => {
      if (item.id !== undefined && item.id !== null) {
        visible.set(String(item.id), {
          ...item,
          _isMine: false,
        });
      }
    });
  }

  if (
    mine &&
    mine.id !== undefined &&
    mine.id !== null
  ) {
    const key = String(mine.id);
    const existing = visible.get(key);

    visible.set(key, {
      ...(existing || {}),
      ...mine,
      _isMine: true,
    });
  }

  const ordered = Array.from(visible.values())
    .sort((a, b) =>
      String(a.position_seed || a.id).localeCompare(
        String(b.position_seed || b.id)
      )
    )
    .slice(0, POSITIONS.length);

  const occupied = new Set();

  return ordered.map((item) => {
    const hash = stableHash(
      item.position_seed || item.id
    );

    let index = hash % POSITIONS.length;

    while (occupied.has(index)) {
      index = (index + 1) % POSITIONS.length;
    }

    occupied.add(index);

    return {
      ornament: item,
      x: POSITIONS[index][0],
      y: POSITIONS[index][1],
    };
  });
}

// =========================================================
// INTERACTIVE USER ORNAMENT
// =========================================================

function OrnamentButton({
  ornament,
  x,
  y,
  onSelect,
}) {
  const style =
    ORNAMENT_STYLES[ornament.ornament_type] ||
    ORNAMENT_STYLES.gold_star;

  const Icon = style.Icon;

  const isMine = Boolean(ornament._isMine);

  const pending =
    isMine &&
    ornament.moderation_status !== "approved";

  const title = isMine
    ? `Mening bezagim — ${style.label}`
    : `${ornament.username || "Foydalanuvchi"} — ${style.label}`;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(ornament)}
      aria-label={`${title}. Tilakni ko‘rish`}
      title={title}
      className="
        group absolute z-10
        flex h-10 w-10
        -translate-x-1/2
        -translate-y-1/2
        items-center justify-center
        rounded-full outline-none
        transition-transform duration-200
        hover:z-20 hover:scale-125
        focus-visible:z-20
        focus-visible:scale-125
        motion-reduce:transition-none
        sm:h-11 sm:w-11
      "
      style={{
        left: `${x}%`,
        top: `${y}%`,
      }}
    >
      <span
        className={`
          relative flex
          h-8 w-8 items-center
          justify-center
          rounded-full border-2
          ring-offset-2
          ring-offset-[#081c24]
          transition-shadow
          group-hover:ring-2
          group-focus-visible:ring-2
          sm:h-9 sm:w-9
          ${pending ? "border-dashed" : ""}
        `}
        style={{
          borderColor: pending
            ? "#fef08a"
            : style.rim,
          background: `
            radial-gradient(
              circle at 25% 20%,
              rgba(255,255,255,.8),
              transparent 35%
            ),
            radial-gradient(
              circle at 75% 85%,
              rgba(0,0,0,.45),
              transparent 65%
            ),
            ${style.base}
          `,
          boxShadow: `
            0 0 16px ${style.glow},
            0 5px 12px rgba(0,0,0,.28),
            inset -4px -6px 8px rgba(0,0,0,.25)
          `,
        }}
      >
        {/* METALLIC TOP */}

        <span
          aria-hidden="true"
          className="
            absolute -top-1
            left-1/2 h-1.5 w-3
            -translate-x-1/2
            rounded-t-sm
            bg-gradient-to-r
            from-amber-800
            via-amber-200
            to-amber-700
          "
        />

        <Icon
          size={18}
          strokeWidth={2}
          color={style.color}
          fill={
            ornament.ornament_type === "gold_star"
              ? style.color
              : "none"
          }
          aria-hidden="true"
          className="
            relative
            drop-shadow-[0_1px_2px_rgba(0,0,0,.5)]
          "
        />
      </span>

      {isMine && (
        <span
          aria-hidden="true"
          className="
            absolute -right-0.5 -top-0.5
            h-3 w-3 rounded-full
            border-2 border-[#081c24]
            bg-emerald-300
            shadow-[0_0_12px_rgba(110,231,183,.75)]
          "
        />
      )}
    </button>
  );
}

// =========================================================
// MAIN TREE ARTWORK
// =========================================================

function TreeArtwork({
  ornaments = [],
  mine = null,
  onSelect,
  className = "",
}) {
  const reactId = useId();

  const prefix = `fs-tree-${reactId.replace(
    /[^a-zA-Z0-9_-]/g,
    ""
  )}`;

  const placed = useMemo(
    () => allocateOrnaments(ornaments, mine),
    [ornaments, mine]
  );

  return (
    <div
      className={`
        relative mx-auto
        w-full max-w-[540px]
        ${className}
      `}
    >
      <div
        role="group"
        aria-label="FSociety Yangi yil archasi. Bezaklarni bosib tilaklarni o‘qing."
        className="
          relative aspect-[480/620]
          w-full select-none
          overflow-hidden
          rounded-[30px]
          bg-gradient-to-b
          from-[#061423]
          via-[#08242c]
          to-[#123332]
          shadow-[inset_0_0_70px_rgba(10,30,32,.6)]
        "
      >
        {/* ATMOSPHERIC GLOW */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute left-1/2 top-[14%]
            h-[65%] w-[76%]
            -translate-x-1/2
            rounded-full
            bg-emerald-300/10
            blur-[65px]
          "
        />

        {/* CHRISTMAS TREE SVG */}

        <svg
          viewBox="0 0 480 620"
          preserveAspectRatio="xMidYMid meet"
          className="
            pointer-events-none
            absolute inset-0
            h-full w-full
          "
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={`${prefix}-trunk`}
              x1="0" y1="0"
              x2="1" y2="0"
            >
              <stop offset="0" stopColor="#34261c" />
              <stop offset=".45" stopColor="#966341" />
              <stop offset="1" stopColor="#38271e" />
            </linearGradient>

            <linearGradient
              id={`${prefix}-branch`}
              x1="0" y1="0"
              x2="1" y2="1"
            >
              <stop offset="0" stopColor="#1d9b73" />
              <stop offset=".34" stopColor="#0a7154" />
              <stop offset=".7" stopColor="#07523f" />
              <stop offset="1" stopColor="#032e28" />
            </linearGradient>

            <linearGradient
              id={`${prefix}-branch-alt`}
              x1="0" y1="0"
              x2="1" y2="1"
            >
              <stop offset="0" stopColor="#168967" />
              <stop offset=".45" stopColor="#086047" />
              <stop offset="1" stopColor="#033b2e" />
            </linearGradient>

            <radialGradient
              id={`${prefix}-star-glow`}
            >
              <stop
                offset="0"
                stopColor="#fde68a"
                stopOpacity=".7"
              />
              <stop
                offset=".55"
                stopColor="#fbbf24"
                stopOpacity=".18"
              />
              <stop
                offset="1"
                stopColor="#fde68a"
                stopOpacity="0"
              />
            </radialGradient>

            <linearGradient
              id={`${prefix}-star-fill`}
              x1="0" y1="0"
              x2="1" y2="1"
            >
              <stop offset="0" stopColor="#fff9da" />
              <stop offset=".5" stopColor="#facc15" />
              <stop offset="1" stopColor="#b7791f" />
            </linearGradient>

            <radialGradient
              id={`${prefix}-moon`}
            >
              <stop
                offset="0"
                stopColor="#7dd3fc"
                stopOpacity=".16"
              />
              <stop
                offset="1"
                stopColor="#7dd3fc"
                stopOpacity="0"
              />
            </radialGradient>
          </defs>

          {/* NIGHT SKY */}

          <circle
            cx="360"
            cy="98"
            r="140"
            fill={`url(#${prefix}-moon)`}
          />

          {SNOW.map(([x, y, r], index) => (
            <g key={index}>
              <circle
                cx={x}
                cy={y}
                r={r * 4}
                fill="#c9f3ff"
                opacity=".035"
              />

              <circle
                cx={x}
                cy={y}
                r={r}
                fill="#e6faff"
                opacity={index % 3 === 0 ? ".8" : ".5"}
              />
            </g>
          ))}

          {/* GROUND SHADOW */}

          <ellipse
            cx="240"
            cy="565"
            rx="205"
            ry="33"
            fill="#0d111d"
            opacity=".45"
          />

          {/* TRUNK */}

          <rect
            x="219"
            y="466"
            width="42"
            height="91"
            rx="5"
            fill={`url(#${prefix}-trunk)`}
          />

          {/* TREE SHADOW */}

          <path
            d="
              M240 115
              L167 243
              L129 316
              L83 399
              L8 531
              Q240 585 472 531
              L397 399
              L351 316
              L313 243
              Z
            "
            fill="#032c25"
            opacity=".75"
          />

          {/* LAYERED PINE BRANCHES */}

          {BRANCHES.map((layer, index) => {
            const left = 240 - layer.width;
            const right = 240 + layer.width;

            return (
              <g key={index}>
                <path
                  d={branchPath(layer)}
                  fill={`url(#${prefix}-${
                    index % 2 === 0
                      ? "branch"
                      : "branch-alt"
                  })`}
                  stroke="#4bbf94"
                  strokeOpacity=".13"
                  strokeWidth="1.5"
                />

                {/* BRANCH SHADING */}

                <path
                  d={`
                    M 240 ${layer.top + 18}
                    Q ${240 - layer.width * .26}
                      ${layer.bottom - 12}
                      ${left + 35}
                      ${layer.bottom - 25}
                  `}
                  fill="none"
                  stroke="#a5f3cf"
                  strokeOpacity=".18"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                <path
                  d={`
                    M 240 ${layer.top + 18}
                    Q ${240 + layer.width * .26}
                      ${layer.bottom - 12}
                      ${right - 35}
                      ${layer.bottom - 25}
                  `}
                  fill="none"
                  stroke="#031f1a"
                  strokeOpacity=".4"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* FROSTED TIPS */}

                <path
                  d={`
                    M ${left + 9} ${layer.bottom - 15}
                    L ${left + 29} ${layer.bottom - 14}
                    M ${right - 29} ${layer.bottom - 14}
                    L ${right - 9} ${layer.bottom - 15}
                  `}
                  fill="none"
                  stroke="#d9fff3"
                  strokeOpacity=".36"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* GARLAND STRINGS */}

          <g
            fill="none"
            stroke="#f5c977"
            strokeLinecap="round"
          >
            <path
              d="M195 225 Q240 255 285 225"
              strokeWidth="2.4"
              strokeOpacity=".8"
            />

            <path
              d="M156 306 Q240 355 324 306"
              strokeWidth="2.6"
              strokeOpacity=".75"
            />

            <path
              d="M110 397 Q240 467 370 397"
              strokeWidth="2.8"
              strokeOpacity=".72"
            />

            <path
              d="M81 469 Q240 563 399 469"
              strokeWidth="2.7"
              strokeOpacity=".65"
            />
          </g>

          {/* LIGHTS */}

          {LIGHTS.map(
            ([x, y, color], index) => (
              <g
                key={index}
                className={
                  index % 5 === 0
                    ? "motion-safe:animate-pulse"
                    : undefined
                }
              >
                <circle
                  cx={x}
                  cy={y}
                  r="12"
                  fill={color}
                  opacity=".07"
                />

                <circle
                  cx={x}
                  cy={y}
                  r="6.5"
                  fill={color}
                  opacity=".18"
                />

                <circle
                  cx={x}
                  cy={y}
                  r="2.8"
                  fill={color}
                />

                <circle
                  cx={x - 0.8}
                  cy={y - 0.8}
                  r="1"
                  fill="#fff"
                  opacity=".85"
                />
              </g>
            )
          )}

          {/* DECORATIVE BAUBLES */}

          {DECORATIONS.map(
            ([x, y, r, color], index) => (
              <g key={index}>
                <path
                  d={`M${x} ${y - r - 8} V${y - r}`}
                  stroke="#e5c17d"
                  strokeWidth="1.5"
                />

                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  fill={color}
                  stroke="#ffe7ab"
                  strokeOpacity=".6"
                  strokeWidth="1"
                />

                <circle
                  cx={x - r * .28}
                  cy={y - r * .3}
                  r={r * .25}
                  fill="#fff"
                  opacity=".52"
                />
              </g>
            )
          )}

          {/* CHRISTMAS STAR */}

          <circle
            cx="240"
            cy="115"
            r="64"
            fill={`url(#${prefix}-star-glow)`}
            className="motion-safe:animate-pulse"
          />

          <polygon
            points={starPoints(
              240, 115, 27, 12
            )}
            fill={`url(#${prefix}-star-fill)`}
            stroke="#fff5c0"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />

          <circle
            cx="240"
            cy="109"
            r="4"
            fill="#fff"
            opacity=".7"
          />

          {/* SNOWY GROUND */}

          <path
            d="
              M0 564
              Q85 542 160 561
              T320 561
              T480 553
              L480 620
              L0 620 Z
            "
            fill="#d9f5f0"
            opacity=".11"
          />

          <path
            d="
              M0 583
              Q110 564 220 584
              T480 574
              L480 620
              L0 620 Z
            "
            fill="#e9fcff"
            opacity=".08"
          />

          {/* WRAPPED PRESENTS */}

          <g>
            {/* RED PRESENT */}

            <rect
              x="106"
              y="537"
              width="62"
              height="45"
              rx="5"
              fill="#a33b55"
            />

            <rect
              x="133"
              y="537"
              width="9"
              height="45"
              fill="#ffe3a3"
            />

            <rect
              x="102"
              y="531"
              width="70"
              height="12"
              rx="3"
              fill="#db6b83"
            />

            <path
              d="
                M138 530
                C108 509 113 535 138 533
                C166 509 172 534 138 533
              "
              fill="none"
              stroke="#ffe3a3"
              strokeWidth="4"
            />

            {/* BLUE PRESENT */}

            <rect
              x="307"
              y="548"
              width="65"
              height="38"
              rx="4"
              fill="#27658d"
            />

            <rect
              x="334"
              y="548"
              width="10"
              height="38"
              fill="#c6f4ff"
            />

            <rect
              x="303"
              y="542"
              width="73"
              height="12"
              rx="3"
              fill="#5aabd1"
            />

            {/* PURPLE PRESENT */}

            <rect
              x="180"
              y="554"
              width="49"
              height="32"
              rx="4"
              fill="#8960a9"
            />

            <rect
              x="199"
              y="554"
              width="8"
              height="32"
              fill="#f1e4ff"
            />

            <rect
              x="176"
              y="549"
              width="57"
              height="9"
              rx="3"
              fill="#b591d3"
            />
          </g>
        </svg>

        {/* INTERACTIVE USER ORNAMENTS */}

        {placed.map(({ ornament, x, y }) => (
          <OrnamentButton
            key={ornament.id}
            ornament={ornament}
            x={x}
            y={y}
            onSelect={onSelect}
          />
        ))}

        {/* EMPTY HINT */}

        {placed.length === 0 && (
          <div
            className="
              pointer-events-none
              absolute inset-x-8
              bottom-[6%]
              text-center text-xs
              font-medium
              text-emerald-100/85
              drop-shadow-md
            "
          >
            Birinchi tilakni kutayotgan archa ✨
          </div>
        )}
      </div>

      {/* FOOTER */}

      <div
        className="
          mt-3 flex flex-wrap
          items-center
          justify-between gap-2
          px-1 text-xs
          text-slate-500
          dark:text-slate-400
        "
      >
        <span>
          {placed.length} ta bezak
          ko‘rsatilmoqda
        </span>

        <span className="inline-flex items-center gap-1">
          <Sparkles size={13} />
          Bezakni bosib tilakni o‘qing
        </span>
      </div>
    </div>
  );
}

export default memo(TreeArtwork);

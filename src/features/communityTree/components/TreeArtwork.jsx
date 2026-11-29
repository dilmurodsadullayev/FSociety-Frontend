
import React, { memo, useId, useMemo } from "react";

import {
  Code2,
  Gift,
  Heart,
  Snowflake,
  Sparkles,
  Star,
} from "lucide-react";

// =========================================================
// FSOCIETY — COMMUNITY TREE ARTWORK
// =========================================================
//
// - Lightweight layered SVG, no Three.js / canvas
// - Responsive 2D artwork
// - Accessible interactive ornaments
// - Stable positions based on position_seed
// - Owner's private/pending ornament visible only to owner
// - Reduced-motion friendly
//
// =========================================================

const ORNAMENT_STYLES = Object.freeze({
  gold_star: {
    Icon: Star,
    label: "Oltin yulduz",
    color: "#fff1a6",
    base: "#b9770b",
    rim: "#fef08a",
    glow: "rgba(250,204,21,.52)",
  },

  red_bauble: {
    Icon: Sparkles,
    label: "Qizil shar",
    color: "#ffe1e7",
    base: "#bd2748",
    rim: "#fda4af",
    glow: "rgba(251,113,133,.5)",
  },

  blue_bauble: {
    Icon: Sparkles,
    label: "Ko‘k shar",
    color: "#e0faff",
    base: "#075ba9",
    rim: "#67e8f9",
    glow: "rgba(56,189,248,.5)",
  },

  snowflake: {
    Icon: Snowflake,
    label: "Muz kristali",
    color: "#effcff",
    base: "#237ca8",
    rim: "#bae6fd",
    glow: "rgba(125,211,252,.5)",
  },

  gift: {
    Icon: Gift,
    label: "Sovg‘a qutisi",
    color: "#f3e8ff",
    base: "#7547ba",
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
    color: "#ddffed",
    base: "#087b59",
    rim: "#86efac",
    glow: "rgba(74,222,128,.5)",
  },
});

// =========================================================
// ORNAMENT POSITIONS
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

const DECORATIVE_STARS = [
  [50, 44, 1.5],
  [95, 124, 1.8],
  [371, 85, 1.7],
  [411, 142, 1.3],
  [82, 251, 1.8],
  [418, 270, 1.5],
  [54, 354, 1.5],
  [432, 378, 1.7],
  [117, 58, 1.1],
  [337, 44, 1.2],
  [70, 481, 1.6],
  [395, 488, 1.4],
];

const FAIRY_LIGHTS = [
  [193, 208, "#fde68a"],
  [221, 215, "#67e8f9"],
  [255, 205, "#fda4af"],

  [154, 289, "#c4b5fd"],
  [195, 307, "#fde68a"],
  [245, 305, "#67e8f9"],
  [302, 288, "#fda4af"],

  [111, 394, "#fde68a"],
  [154, 412, "#86efac"],
  [204, 426, "#fda4af"],
  [257, 426, "#fde68a"],
  [306, 412, "#c4b5fd"],
  [360, 396, "#67e8f9"],
];

// =========================================================
// POSITION HASH
// =========================================================

function stableHash(value) {
  const text = String(value ?? "");

  let hash = 2166136261;

  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(
      hash ^ text.charCodeAt(i),
      16777619
    );
  }

  return hash >>> 0;
}

// =========================================================
// ALLOCATE ORNAMENTS
// =========================================================

function allocateOrnaments(ornaments, mine) {
  const entries = Array.isArray(ornaments)
    ? ornaments.filter(Boolean)
    : [];

  const mineIsPresent = Boolean(
    mine &&
    entries.some(
      (entry) =>
        String(entry.id) === String(mine.id)
    )
  );

  const visible = mine && !mineIsPresent
    ? [
        ...entries,
        {
          ...mine,
          username: "Siz",
          _isMine: true,
        },
      ]
    : entries.map((entry) => {
        const isMine = Boolean(
          mine &&
          String(entry.id) === String(mine.id)
        );

        return {
          ...entry,
          ...(isMine ? mine : {}),
          _isMine: isMine,
        };
      });

  const sorted = visible
    .slice(0, POSITIONS.length)
    .sort((a, b) =>
      String(a.position_seed || a.id)
        .localeCompare(
          String(b.position_seed || b.id)
        )
    );

  const occupied = new Set();

  return sorted.map((entry) => {
    const hash = stableHash(
      entry.position_seed || entry.id
    );

    let slot = hash % POSITIONS.length;

    while (occupied.has(slot)) {
      slot = (slot + 1) % POSITIONS.length;
    }

    occupied.add(slot);

    return {
      ornament: entry,
      x: POSITIONS[slot][0],
      y: POSITIONS[slot][1],
    };
  });
}

// =========================================================
// ORNAMENT BUTTON
// =========================================================

function OrnamentButton({
  ornament,
  x,
  y,
  onSelect,
}) {
  const style = (
    ORNAMENT_STYLES[ornament.ornament_type] ||
    ORNAMENT_STYLES.gold_star
  );

  const Icon = style.Icon;

  const isMine = Boolean(ornament._isMine);

  const pending = (
    isMine &&
    ornament.moderation_status !== "approved"
  );

  const label = isMine
    ? `Mening bezagim, ${style.label}${
        pending ? ", tasdiqlanishi kutilmoqda" : ""
      }`
    : `${
        ornament.username || "FSociety a’zosi"
      } bezagi, ${style.label}`;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(ornament)}
      title={label}
      aria-label={`${label}. Tilakni ko‘rish`}
      className="
        group absolute z-10
        flex h-9 w-9
        -translate-x-1/2 -translate-y-1/2
        items-center justify-center
        rounded-full outline-none
        transition-transform duration-200
        hover:z-20 hover:scale-125
        focus-visible:z-20 focus-visible:scale-110
        motion-reduce:transition-none
        sm:h-10 sm:w-10
      "
      style={{
        left: `${x}%`,
        top: `${y}%`,
      }}
    >
      <span
        className={`
          relative flex h-8 w-8
          items-center justify-center
          overflow-hidden rounded-full
          border-[1.5px]
          shadow-[inset_-4px_-5px_7px_rgba(0,0,0,.4),inset_2px_2px_7px_rgba(255,255,255,.18)]
          ring-offset-2
          ring-offset-[#0a2430]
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
              circle at 28% 22%,
              rgba(255,255,255,.66),
              transparent 32%
            ),
            radial-gradient(
              circle at 70% 85%,
              rgba(0,0,0,.38),
              transparent 65%
            ),
            ${style.base}
          `,

          boxShadow: `
            0 0 12px ${style.glow},
            inset -3px -4px 7px rgba(0,0,0,.36)
          `,
        }}
      >
        <span
          className="
            pointer-events-none absolute
            left-[22%] top-[12%]
            h-1.5 w-2.5 -rotate-45
            rounded-full bg-white/65
            blur-[1px]
          "
        />

        <Icon
          size={18}
          strokeWidth={2.2}
          color={style.color}
          fill={
            ornament.ornament_type === "gold_star"
              ? style.color
              : "none"
          }
          aria-hidden="true"
          className="
            relative
            drop-shadow-[0_1px_2px_rgba(0,0,0,.6)]
          "
        />
      </span>

      {isMine && (
        <span
          className="
            absolute -right-1 -top-1
            h-2.5 w-2.5 rounded-full
            border border-[#0a2430]
            bg-emerald-300
          "
          aria-hidden="true"
        />
      )}
    </button>
  );
}

// =========================================================
// TREE ARTWORK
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
        w-full max-w-[500px]
        ${className}
      `}
    >
      <div
        className="
          relative aspect-[480/580] w-full
          select-none overflow-hidden
          rounded-[28px]
          bg-gradient-to-b
          from-[#061323]
          via-[#0a2330]
          to-[#102b36]
        "
        role="group"
        aria-label="
          FSociety virtual Yangi yil archasi,
          interaktiv bezaklar
        "
      >
        <div
          className="
            pointer-events-none absolute
            left-1/2 top-[20%]
            h-[58%] w-[72%]
            -translate-x-1/2
            rounded-full
            bg-emerald-400/15
            blur-[55px]
          "
        />

        <svg
          className="
            pointer-events-none
            absolute inset-0
            h-full w-full
          "
          viewBox="0 0 480 580"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={`${prefix}-needles`}
              x1="0"
              y1="0"
              x2="1"
              y2=".7"
            >
              <stop
                offset="0"
                stopColor="#168660"
              />
              <stop
                offset=".5"
                stopColor="#086049"
              />
              <stop
                offset="1"
                stopColor="#053829"
              />
            </linearGradient>

            <linearGradient
              id={`${prefix}-tier`}
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop
                offset="0"
                stopColor="#20a073"
              />
              <stop
                offset=".55"
                stopColor="#076147"
              />
              <stop
                offset="1"
                stopColor="#043b2e"
              />
            </linearGradient>

            <linearGradient
              id={`${prefix}-trunk`}
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop
                offset="0"
                stopColor="#4d2b20"
              />
              <stop
                offset=".48"
                stopColor="#91502f"
              />
              <stop
                offset="1"
                stopColor="#3e231b"
              />
            </linearGradient>

            <radialGradient id={`${prefix}-star`}>
              <stop
                offset="0"
                stopColor="#fef3c7"
                stopOpacity=".7"
              />
              <stop
                offset="1"
                stopColor="#fef3c7"
                stopOpacity="0"
              />
            </radialGradient>
          </defs>

          <ellipse
            cx="240"
            cy="520"
            rx="190"
            ry="30"
            fill="#b6e5e4"
            opacity=".12"
          />

          {DECORATIVE_STARS.map(
            ([x, y, r], index) => (
              <circle
                key={index}
                cx={x}
                cy={y}
                r={r}
                fill="#dff8ff"
                opacity={
                  index % 2 ? ".5" : ".8"
                }
              />
            )
          )}

          <path
            d="
              M0 532
              Q95 506 180 529
              T345 529
              T480 523
              L480 580
              L0 580Z
            "
            fill="#c4e7e8"
            opacity=".12"
          />

          <rect
            x="219"
            y="446"
            width="42"
            height="70"
            rx="6"
            fill={`url(#${prefix}-trunk)`}
          />

          {/* TREE BACK SILHOUETTE */}

          <path
            d="
              M240 99
              L167 228
              L190 228
              L114 340
              L145 340
              L57 489
              Q240 526 423 489
              L335 340
              L367 340
              L290 228
              L313 228Z
            "
            fill="#063b2c"
          />

          {/* TREE LAYERS */}

          <path
            d="
              M240 100
              L165 230
              Q240 261 315 230Z
            "
            fill={`url(#${prefix}-tier)`}
          />

          <path
            d="
              M240 172
              L113 344
              Q240 392 367 344Z
            "
            fill={`url(#${prefix}-needles)`}
          />

          <path
            d="
              M240 251
              L63 485
              Q240 529 417 485Z
            "
            fill={`url(#${prefix}-tier)`}
          />

          {/* BRANCH HIGHLIGHTS */}

          <g
            stroke="#79e3b3"
            strokeOpacity=".25"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path
              d="
                M240 135 L206 205
                M240 150 L277 218
                M240 215 L171 317
                M240 225 L302 320
              "
            />

            <path
              d="
                M240 300 L118 457
                M240 317 L355 461
                M240 357 L180 468
                M240 359 L306 470
              "
            />

            <path
              d="
                M173 230 Q238 244 307 230
                M122 344 Q239 369 356 344
                M75 483 Q238 510 405 482
              "
            />
          </g>

          {/* SNOWY BRANCH TIPS */}

          <g
            fill="none"
            stroke="#e0faff"
            strokeOpacity=".4"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path
              d="
                M197 174 L181 205
                M283 178 L299 205
                M134 327 L121 340
                M343 329 L356 341
                M81 476 L65 486
                M399 477 L413 486
              "
            />
          </g>

          {/* GOLDEN GARLANDS */}

          <g
            fill="none"
            stroke="#f9d48b"
            strokeOpacity=".6"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <path d="M184 205 Q239 232 297 206" />
            <path d="M141 288 Q240 329 337 288" />
            <path d="M102 390 Q242 451 377 390" />
          </g>

          {/* CHRISTMAS LIGHTS */}

          {FAIRY_LIGHTS.map(
            ([x, y, color], index) => (
              <g
                key={index}
                className={
                  index % 4 === 0
                    ? "motion-safe:animate-pulse"
                    : undefined
                }
              >
                <circle
                  cx={x}
                  cy={y}
                  r="7"
                  fill={color}
                  opacity=".13"
                />

                <circle
                  cx={x}
                  cy={y}
                  r="3.2"
                  fill={color}
                  opacity=".95"
                />
              </g>
            )
          )}

          {/* STAR ON TOP */}

          <circle
            cx="240"
            cy="96"
            r="46"
            fill={`url(#${prefix}-star)`}
          />

          <path
            d="
              M240 66
              L248 86
              L270 87
              L253 101
              L259 122
              L240 110
              L221 122
              L227 101
              L210 87
              L232 86Z
            "
            fill="#fde68a"
            stroke="#fff7c7"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />

          <circle
            cx="240"
            cy="92"
            r="4"
            fill="#ffffff"
            opacity=".65"
          />

          {/* PRESENTS UNDER TREE */}

          <g>
            <rect
              x="112"
              y="507"
              width="56"
              height="41"
              rx="5"
              fill="#963759"
            />
            <rect
              x="136"
              y="507"
              width="9"
              height="41"
              fill="#ffe3a2"
            />
            <rect
              x="108"
              y="503"
              width="64"
              height="10"
              rx="3"
              fill="#c75476"
            />
            <path
              d="
                M141 502
                C115 483 118 505 141 507
                C164 483 168 505 141 507
              "
              fill="none"
              stroke="#ffe3a2"
              strokeWidth="4"
            />

            <rect
              x="307"
              y="517"
              width="58"
              height="34"
              rx="4"
              fill="#3165a0"
            />
            <rect
              x="332"
              y="517"
              width="9"
              height="34"
              fill="#c5f4ff"
            />
            <rect
              x="303"
              y="512"
              width="66"
              height="9"
              rx="3"
              fill="#5c9ad3"
            />

            <rect
              x="177"
              y="527"
              width="46"
              height="27"
              rx="4"
              fill="#9660af"
            />
            <rect
              x="195"
              y="527"
              width="7"
              height="27"
              fill="#eee3ff"
            />
          </g>
        </svg>

        {/* INTERACTIVE USER ORNAMENTS */}

        {placed.map(
          ({ ornament, x, y }) => (
            <OrnamentButton
              key={ornament.id}
              ornament={ornament}
              x={x}
              y={y}
              onSelect={onSelect}
            />
          )
        )}

        {placed.length === 0 && (
          <div
            className="
              pointer-events-none absolute
              inset-x-8 bottom-[9%]
              text-center text-xs
              text-emerald-100/85
            "
          >
            Birinchi tilakni kutayotgan archa ✨
          </div>
        )}
      </div>

      <div
        className="
          mt-3 flex items-center
          justify-between gap-3 px-1
          text-xs text-slate-500
          dark:text-slate-400
        "
      >
        <span>
          {placed.length} ta bezak ko‘rsatilmoqda
        </span>
        <span>Bezakni bosing ✨</span>
      </div>
    </div>
  );
}

export default memo(TreeArtwork);

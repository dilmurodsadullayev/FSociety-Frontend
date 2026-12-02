
import React, {
  memo,
  useId,
} from "react";

// =========================================================
// FSOCIETY — DEVELOPER CHRISTMAS TREE 2027
// =========================================================
//
// Location:
// src/features/newYear/components/WinterRealisticTreeScene.jsx
//
// Architecture:
//
// WinterRealisticTreeScene
// ├── Background Grid / Aurora
// ├── Snow Particles
// ├── SmallWinterPine
// ├── ChristmasTree
// │   ├── Layered Evergreen Branches
// │   ├── Snow Caps
// │   ├── Neon Garland
// │   ├── Christmas Lights
// │   ├── Traditional Ornaments
// │   ├── FSocietyLogoOrnament
// │   ├── DeveloperCodeOrnaments
// │   └── Pink Neon Star
// ├── Winter Label
// ├── WinterSnowman
// └── Snowy Foreground
//
// Features:
//
// - 100% SVG illustrations
// - No external image assets
// - No API requests
// - FSociety-style FS logo
// - Developer ornaments: {}, </>, $, 01
// - Color-separated evergreen branches
// - Neon Christmas lights
// - Snowy winter landscape
// - Reduced motion support
// - Responsive layout
//
// =========================================================

// =========================================================
// SNOW PARTICLES
// =========================================================

const SNOW_DOTS = Object.freeze([
  { x: "7%", y: "17%", size: 2, delay: "0s" },
  { x: "15%", y: "37%", size: 2, delay: "0.4s" },
  { x: "28%", y: "12%", size: 3, delay: "0.9s" },
  { x: "40%", y: "21%", size: 2, delay: "1.4s" },
  { x: "54%", y: "15%", size: 2, delay: "0.7s" },
  { x: "62%", y: "65%", size: 2, delay: "1.2s" },
  { x: "76%", y: "20%", size: 3, delay: "0.2s" },
  { x: "89%", y: "34%", size: 2, delay: "1.6s" },
  { x: "95%", y: "13%", size: 2, delay: "0.6s" },
]);

// =========================================================
// CHRISTMAS LIGHTS
// =========================================================

const TREE_LIGHTS = Object.freeze([
  { x: 79, y: 65, color: "#fbbf24", delay: "0s" },
  { x: 101, y: 70, color: "#67e8f9", delay: "0.5s" },
  { x: 61, y: 93, color: "#f9a8d4", delay: "0.9s" },
  { x: 85, y: 97, color: "#fcd34d", delay: "0.2s" },
  { x: 118, y: 91, color: "#5eead4", delay: "1.1s" },
  { x: 50, y: 122, color: "#fcd34d", delay: "0.8s" },
  { x: 76, y: 128, color: "#67e8f9", delay: "0.3s" },
  { x: 106, y: 124, color: "#fda4af", delay: "1.3s" },
  { x: 136, y: 119, color: "#fde68a", delay: "0.6s" },
  { x: 42, y: 148, color: "#67e8f9", delay: "1.5s" },
  { x: 94, y: 151, color: "#fcd34d", delay: "0.4s" },
  { x: 129, y: 144, color: "#f9a8d4", delay: "1s" },
]);

// =========================================================
// TRADITIONAL ORNAMENTS
// =========================================================

const TREE_ORNAMENTS = Object.freeze([
  {
    x: 73,
    y: 81,
    radius: 4,
    color: "#f472b6",
  },
  {
    x: 122,
    y: 104,
    radius: 4,
    color: "#38bdf8",
  },
  {
    x: 45,
    y: 134,
    radius: 4,
    color: "#fbbf24",
  },
  {
    x: 143,
    y: 143,
    radius: 4,
    color: "#c084fc",
  },
]);

// =========================================================
// DEVELOPER ORNAMENTS
// =========================================================
//
// Coordinates are within the 180x172 tree SVG.
//
// Each code symbol gets its own colorful ornament.
//
// =========================================================

const DEVELOPER_ORNAMENTS = Object.freeze([
  {
    label: "{}",
    x: 59,
    y: 108,
    radius: 10.5,
    color: "#67e8f9",
    fontSize: 11,
  },
  {
    label: "</>",
    x: 107,
    y: 89,
    radius: 11,
    color: "#f9a8d4",
    fontSize: 8,
  },
  {
    label: "$",
    x: 126,
    y: 133,
    radius: 10.5,
    color: "#fcd34d",
    fontSize: 14,
  },
  {
    label: "01",
    x: 54,
    y: 145,
    radius: 9,
    color: "#a7f3d0",
    fontSize: 9,
  },
]);

// =========================================================
// FSOCIETY LOGO ORNAMENT
// =========================================================
//
// A hand-drawn FS insignia, not an imported logo image.
//
// =========================================================

const FSocietyLogoOrnament = memo(
  function FSocietyLogoOrnament({
    gradientId,
    glowId,
  }) {
    return (
      <g transform="translate(91 125)">
        {/* =====================================
            HANGING STRING
        ===================================== */}

        <path
          d="M0 -23 V-17"
          fill="none"
          stroke="#fef3c7"
          strokeWidth="1.5"
        />

        <rect
          x="-3.5"
          y="-19"
          width="7"
          height="4"
          rx="1"
          fill="#fcd34d"
        />

        {/* =====================================
            EXTERNAL GLOW
        ===================================== */}

        <circle
          cx="0"
          cy="0"
          r="23"
          fill={`url(#${glowId})`}
          opacity=".65"
        />

        {/* =====================================
            HEXAGONAL BADGE
        ===================================== */}

        <path
          d="
            M0 -19
            L16 -10
            L16 10
            L0 19
            L-16 10
            L-16 -10
            Z
          "
          fill="#061728"
          stroke={`url(#${gradientId})`}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* INNER BORDER */}

        <path
          d="
            M0 -15
            L12.5 -7.5
            L12.5 7.5
            L0 15
            L-12.5 7.5
            L-12.5 -7.5
            Z
          "
          fill="none"
          stroke="#67e8f9"
          strokeWidth=".55"
          opacity=".5"
        />

        {/* =====================================
            LOGO ACCENT
        ===================================== */}

        <path
          d="M-9 -8 L-5 -11"
          stroke="#67e8f9"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <path
          d="M6 9 L10 6"
          stroke="#c084fc"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* =====================================
            FS BRAND SYMBOL
        ===================================== */}

        <text
          x="0"
          y="5"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="17"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="-2"
          fill={`url(#${gradientId})`}
          stroke="#071728"
          strokeWidth=".25"
          paintOrder="stroke"
        >
          FS
        </text>

        {/* =====================================
            MINI BRAND CAPTION
        ===================================== */}

        <text
          x="0"
          y="11.5"
          textAnchor="middle"
          fontFamily="monospace"
          fontSize="3.2"
          fontWeight="700"
          letterSpacing=".3"
          fill="#b7f5ff"
        >
          FIX SOCIETY
        </text>

        {/* =====================================
            BOTTOM NEON LIGHT
        ===================================== */}

        <path
          d="M-7 15 Q0 18 7 15"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="1"
          opacity=".9"
        />
      </g>
    );
  }
);

// =========================================================
// DEVELOPER CODE BADGES
// =========================================================

const DeveloperCodeOrnaments = memo(
  function DeveloperCodeOrnaments() {
    return (
      <g>
        {DEVELOPER_ORNAMENTS.map(
          (item) => (
            <g
              key={item.label}
              transform={`translate(${item.x} ${item.y})`}
            >
              {/* HANGING STRING */}

              <path
                d={`
                  M0 ${-item.radius - 6}
                  V${-item.radius}
                `}
                fill="none"
                stroke="#fef3c7"
                strokeWidth="1"
              />

              {/* BADGE GLOW */}

              <circle
                r={item.radius + 3}
                fill={item.color}
                opacity=".12"
              />

              {/* OUTER BADGE */}

              <circle
                r={item.radius}
                fill="#07192b"
                stroke={item.color}
                strokeWidth="1.5"
              />

              {/* INNER TINT */}

              <circle
                r={item.radius - 2.5}
                fill={item.color}
                opacity=".1"
              />

              {/* TOP SHINE */}

              <path
                d={`
                  M${-item.radius * 0.55}
                  ${-item.radius * 0.45}
                  Q0 ${-item.radius * 0.9}
                  ${item.radius * 0.5}
                  ${-item.radius * 0.45}
                `}
                fill="none"
                stroke="#ffffff"
                strokeWidth=".65"
                opacity=".48"
              />

              {/* CODE SYMBOL */}

              <text
                x="0"
                y="0.7"
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="monospace"
                fontSize={item.fontSize}
                fontWeight="900"
                fill={item.color}
              >
                {item.label}
              </text>
            </g>
          )
        )}
      </g>
    );
  }
);

// =========================================================
// HAND-DRAWN CHRISTMAS TREE
// =========================================================

const ChristmasTree = memo(
  function ChristmasTree() {
    const uid = useId().replace(/:/g, "");

    const ids = {
      upper: `${uid}-upper`,
      middle: `${uid}-middle`,
      lower: `${uid}-lower`,
      shadow: `${uid}-shadow`,
      snow: `${uid}-snow`,
      trunk: `${uid}-trunk`,
      starGlow: `${uid}-star-glow`,
      fsGradient: `${uid}-fs-gradient`,
      fsGlow: `${uid}-fs-glow`,
    };

    return (
      <svg
        viewBox="0 0 180 172"
        preserveAspectRatio="xMidYMax meet"
        className="
          h-full w-full
          overflow-visible
          drop-shadow-[0_5px_12px_rgba(0,0,0,.28)]
        "
        focusable="false"
        aria-hidden="true"
      >
        {/* =====================================
            SVG GRADIENTS
        ===================================== */}

        <defs>
          <linearGradient
            id={ids.upper}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="#5eead4"
            />

            <stop
              offset="43%"
              stopColor="#059669"
            />

            <stop
              offset="100%"
              stopColor="#065f46"
            />
          </linearGradient>

          <linearGradient
            id={ids.middle}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="#22d3ee"
            />

            <stop
              offset="35%"
              stopColor="#0d9488"
            />

            <stop
              offset="100%"
              stopColor="#064e3b"
            />
          </linearGradient>

          <linearGradient
            id={ids.lower}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="#34d399"
            />

            <stop
              offset="40%"
              stopColor="#047857"
            />

            <stop
              offset="100%"
              stopColor="#083344"
            />
          </linearGradient>

          <linearGradient
            id={ids.shadow}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop
              offset="0%"
              stopColor="#082f49"
              stopOpacity="0"
            />

            <stop
              offset="100%"
              stopColor="#042f2e"
              stopOpacity=".8"
            />
          </linearGradient>

          <linearGradient
            id={ids.snow}
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="#ffffff"
            />

            <stop
              offset="65%"
              stopColor="#d9f8ff"
            />

            <stop
              offset="100%"
              stopColor="#7dd3fc"
            />
          </linearGradient>

          <linearGradient
            id={ids.trunk}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop
              offset="0%"
              stopColor="#78350f"
            />

            <stop
              offset="50%"
              stopColor="#b45309"
            />

            <stop
              offset="100%"
              stopColor="#451a03"
            />
          </linearGradient>

          <linearGradient id={ids.fsGradient}>
            <stop
              offset="0%"
              stopColor="#22d3ee"
            />

            <stop
              offset="45%"
              stopColor="#60a5fa"
            />

            <stop
              offset="100%"
              stopColor="#c084fc"
            />
          </linearGradient>

          <radialGradient id={ids.fsGlow}>
            <stop
              offset="0%"
              stopColor="#22d3ee"
              stopOpacity=".55"
            />

            <stop
              offset="100%"
              stopColor="#8b5cf6"
              stopOpacity="0"
            />
          </radialGradient>

          <radialGradient id={ids.starGlow}>
            <stop
              offset="0%"
              stopColor="#f9a8d4"
              stopOpacity=".65"
            />

            <stop
              offset="45%"
              stopColor="#d946ef"
              stopOpacity=".23"
            />

            <stop
              offset="100%"
              stopColor="#d946ef"
              stopOpacity="0"
            />
          </radialGradient>
        </defs>

        {/* =====================================
            TREE BASE SHADOW
        ===================================== */}

        <ellipse
          cx="90"
          cy="162"
          rx="61"
          ry="7"
          fill="#020617"
          opacity=".36"
        />

        {/* =====================================
            TRUNK
        ===================================== */}

        <rect
          x="84"
          y="131"
          width="12"
          height="28"
          rx="2"
          fill={`url(#${ids.trunk})`}
        />

        <path
          d="M88 136 L88 157"
          stroke="#fbbf24"
          strokeWidth="1"
          opacity=".35"
        />

        {/* =====================================
            LOWER BRANCHES
        ===================================== */}

        <path
          d="
            M90 94
            C75 109 60 121 45 131
            L58 130
            C46 140 30 146 15 151
            Q38 157 54 151
            C68 158 80 159 90 155
            C102 159 119 158 132 150
            Q150 156 166 150
            C148 144 134 137 124 128
            L137 130
            C117 113 104 104 90 94
            Z
          "
          fill={`url(#${ids.lower})`}
          stroke="#0f766e"
          strokeWidth="1"
        />

        {/* RIGHT SIDE SHADOW */}

        <path
          d="
            M90 94
            C102 108 118 125 137 130
            L124 128
            C137 139 153 146 166 150
            Q150 156 132 150
            C116 159 100 159 90 155
            Z
          "
          fill={`url(#${ids.shadow})`}
        />

        {/* =====================================
            FOURTH BRANCHES
        ===================================== */}

        <path
          d="
            M90 76
            C77 93 63 103 49 114
            L61 112
            C50 121 38 127 28 131
            Q53 135 70 127
            Q90 137 110 127
            Q132 136 153 130
            C140 126 128 119 118 111
            L131 114
            C114 101 101 88 90 76
            Z
          "
          fill={`url(#${ids.middle})`}
          stroke="#0891b2"
          strokeWidth=".8"
        />

        {/* =====================================
            THIRD BRANCHES
        ===================================== */}

        <path
          d="
            M90 58
            C79 75 67 83 56 92
            L67 91
            C59 98 50 104 42 107
            Q62 112 77 104
            Q90 113 104 104
            Q121 112 140 107
            C129 102 121 96 114 90
            L125 92
            C109 79 99 67 90 58
            Z
          "
          fill={`url(#${ids.lower})`}
          stroke="#0d9488"
          strokeWidth=".8"
        />

        {/* =====================================
            SECOND BRANCHES
        ===================================== */}

        <path
          d="
            M90 43
            C82 56 73 64 65 72
            L74 71
            C68 77 62 81 58 84
            Q77 88 90 80
            Q104 89 122 84
            C116 80 109 76 105 70
            L115 72
            C103 59 96 50 90 43
            Z
          "
          fill={`url(#${ids.middle})`}
          stroke="#22d3ee"
          strokeWidth=".7"
        />

        {/* =====================================
            TOP BRANCHES
        ===================================== */}

        <path
          d="
            M90 27
            C84 39 80 45 73 52
            L80 51
            C76 56 72 60 68 64
            Q81 67 90 61
            Q100 67 112 64
            C108 60 104 56 100 51
            L107 52
            C99 43 95 34 90 27
            Z
          "
          fill={`url(#${ids.upper})`}
          stroke="#5eead4"
          strokeWidth=".7"
        />

        {/* =====================================
            NEEDLE HIGHLIGHTS
        ===================================== */}

        <g
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity=".8"
        >
          <path
            d="
              M81 49 L76 56
              M97 48 L103 56
              M77 74 L70 81
              M102 75 L111 83
              M71 94 L61 102
              M108 93 L120 103
              M62 119 L48 128
              M116 117 L132 127
              M50 143 L36 148
              M128 143 L148 150
            "
            stroke="#67e8f9"
            strokeWidth="1.6"
          />

          <path
            d="
              M87 49 L83 59
              M94 50 L98 61
              M83 77 L79 90
              M100 79 L107 91
              M74 105 L69 119
              M108 105 L114 121
              M82 125 L76 143
              M103 128 L112 143
            "
            stroke="#a7f3d0"
            strokeWidth="1.2"
            opacity=".7"
          />
        </g>

        {/* =====================================
            SNOW ON BRANCHES
        ===================================== */}

        <g fill={`url(#${ids.snow})`}>
          <path
            d="
              M85 39
              Q90 36 95 39
              L99 45
              Q95 43 91 46
              Q88 42 84 45
              Z
            "
          />

          <path
            d="
              M72 66
              Q80 62 86 65
              Q91 67 97 63
              Q106 65 112 69
              Q102 68 97 72
              Q92 69 87 72
              Q80 68 72 71
              Z
            "
          />

          <path
            d="
              M57 93
              Q67 88 76 92
              Q80 94 85 92
              Q76 99 69 98
              Q63 96 57 100
              Z
            "
          />

          <path
            d="
              M107 92
              Q116 88 124 94
              L133 102
              Q125 100 119 103
              Q114 98 107 98
              Z
            "
          />

          <path
            d="
              M36 130
              Q50 124 63 128
              Q74 130 83 126
              Q75 135 66 134
              Q59 132 52 137
              Q44 134 36 139
              Z
            "
          />

          <path
            d="
              M105 126
              Q119 122 133 130
              Q142 134 151 132
              Q143 138 134 137
              Q125 135 119 140
              Q114 134 105 135
              Z
            "
          />

          <path
            d="
              M17 150
              Q34 145 49 150
              Q57 152 67 148
              Q59 156 47 156
              Q30 154 17 154
              Z
            "
          />
        </g>

        {/* =====================================
            NEON CHRISTMAS GARLANDS
        ===================================== */}

        <g
          fill="none"
          strokeLinecap="round"
        >
          <path
            d="
              M78 64 Q92 80 110 74
              M62 92 Q91 111 125 93
              M45 122 Q90 145 137 119
              M28 148 Q92 164 151 146
            "
            stroke="#f472b6"
            strokeWidth="5"
            opacity=".18"
          />

          <path
            d="
              M78 64 Q92 80 110 74
              M62 92 Q91 111 125 93
              M45 122 Q90 145 137 119
              M28 148 Q92 164 151 146
            "
            stroke="#f0abfc"
            strokeWidth="1.8"
            opacity=".95"
          />

          <path
            d="
              M68 73 Q89 85 112 79
              M49 111 Q89 127 133 109
              M38 138 Q90 153 144 135
            "
            stroke="#67e8f9"
            strokeWidth=".7"
            strokeDasharray="3 5"
            opacity=".8"
          />
        </g>

        {/* =====================================
            NORMAL CHRISTMAS ORNAMENTS
        ===================================== */}

        {TREE_ORNAMENTS.map(
          (ornament, index) => (
            <g key={index}>
              <path
                d={`
                  M${ornament.x}
                  ${ornament.y - ornament.radius - 5}
                  v5
                `}
                stroke="#fef3c7"
                strokeWidth="1"
              />

              <circle
                cx={ornament.x}
                cy={ornament.y}
                r={ornament.radius}
                fill={ornament.color}
                stroke="#fdf4ff"
                strokeWidth=".8"
              />

              <circle
                cx={ornament.x - 1.5}
                cy={ornament.y - 1.6}
                r="1.3"
                fill="#ffffff"
                opacity=".8"
              />
            </g>
          )
        )}

        {/* =====================================
            CHRISTMAS LIGHTS
        ===================================== */}

        {TREE_LIGHTS.map(
          (light, index) => (
            <g key={index}>
              <circle
                cx={light.x}
                cy={light.y}
                r="5"
                fill={light.color}
                opacity=".18"
                className="
                  motion-safe:animate-pulse
                "
                style={{
                  animationDelay: light.delay,
                  animationDuration: "2.8s",
                }}
              />

              <circle
                cx={light.x}
                cy={light.y}
                r="2.4"
                fill={light.color}
              />

              <circle
                cx={light.x - 0.5}
                cy={light.y - 0.7}
                r=".8"
                fill="#ffffff"
              />
            </g>
          )
        )}

        {/* =====================================
            DEVELOPER CODE ORNAMENTS
        ===================================== */}

        <DeveloperCodeOrnaments />

        {/* =====================================
            FSOCIETY BRAND LOGO
        ===================================== */}

        <FSocietyLogoOrnament
          gradientId={ids.fsGradient}
          glowId={ids.fsGlow}
        />

        {/* =====================================
            PINK NEON STAR
        ===================================== */}

        <circle
          cx="90"
          cy="20"
          r="23"
          fill={`url(#${ids.starGlow})`}
          className="
            motion-safe:animate-pulse
          "
          style={{
            animationDuration: "3s",
          }}
        />

        <path
          d="
            M90 6
            L94 15
            L104 16
            L97 23
            L99 33
            L90 28
            L81 33
            L83 23
            L76 16
            L86 15
            Z
          "
          fill="#f0abfc"
          stroke="#fdf4ff"
          strokeWidth="1.2"
        />

        <path
          d="
            M90 6
            L90 28
            L81 33
            L90 20
            L104 16
          "
          fill="none"
          stroke="#ffffff"
          strokeWidth=".8"
          opacity=".65"
        />

        <circle
          cx="90"
          cy="20"
          r="2"
          fill="#ffffff"
        />

        {/* =====================================
            STAR SPARKLES
        ===================================== */}

        <g
          stroke="#f5d0fe"
          strokeLinecap="round"
          opacity=".8"
        >
          <path d="M66 20 h7 M69.5 16.5 v7" />
          <path d="M109 20 h7 M112.5 16.5 v7" />
        </g>

        {/* =====================================
            SNOW UNDER TREE
        ===================================== */}

        <path
          d="
            M21 160
            Q48 154 65 161
            Q89 154 111 161
            Q138 155 160 161
            Q90 169 21 160
            Z
          "
          fill="#d9f8ff"
          opacity=".55"
        />
      </svg>
    );
  }
);

// =========================================================
// SMALL BACKGROUND WINTER PINE
// =========================================================

const SmallWinterPine = memo(
  function SmallWinterPine() {
    return (
      <svg
        viewBox="0 0 70 100"
        aria-hidden="true"
        focusable="false"
        className="h-full w-full"
      >
        {/* TRUNK */}

        <rect
          x="32"
          y="72"
          width="6"
          height="21"
          fill="#36514d"
        />

        {/* MAIN PINE */}

        <path
          d="
            M35 9
            L19 41
            L25 39
            L11 64
            L19 61
            L5 83
            Q35 94 65 83
            L51 61
            L59 64
            L45 39
            L51 41
            Z
          "
          fill="#0f766e"
        />

        {/* SHADE */}

        <path
          d="
            M35 9
            L35 87
            Q50 88 65 83
            L51 61
            L59 64
            L45 39
            L51 41
            Z
          "
          fill="#164e63"
          opacity=".6"
        />

        {/* SNOW */}

        <path
          d="
            M27 26 Q35 22 43 27
            M18 53 Q35 48 52 53
            M10 76 Q35 68 60 76
          "
          fill="none"
          stroke="#bae6fd"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".8"
        />
      </svg>
    );
  }
);

// =========================================================
// WINTER SNOWMAN
// =========================================================

const WinterSnowman = memo(
  function WinterSnowman() {
    const uid = useId().replace(/:/g, "");

    const ids = {
      body: `${uid}-body`,
      head: `${uid}-head`,
    };

    return (
      <svg
        viewBox="0 0 104 116"
        className="h-full w-full overflow-visible"
        focusable="false"
        aria-hidden="true"
      >
        <defs>
          <radialGradient
            id={ids.body}
            cx="35%"
            cy="25%"
            r="75%"
          >
            <stop
              offset="0%"
              stopColor="#ffffff"
            />

            <stop
              offset="72%"
              stopColor="#edf7ff"
            />

            <stop
              offset="100%"
              stopColor="#a6cde5"
            />
          </radialGradient>

          <radialGradient
            id={ids.head}
            cx="35%"
            cy="25%"
            r="75%"
          >
            <stop
              offset="0%"
              stopColor="#ffffff"
            />

            <stop
              offset="76%"
              stopColor="#f0f8ff"
            />

            <stop
              offset="100%"
              stopColor="#bfdcec"
            />
          </radialGradient>
        </defs>

        {/* SHADOW */}

        <ellipse
          cx="53"
          cy="109"
          rx="32"
          ry="5"
          fill="#000000"
          opacity=".25"
        />

        {/* ARMS */}

        <g
          fill="none"
          stroke="#855438"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M33 70 L13 55 M19 60 L15 49 M19 59 L9 60" />
          <path d="M73 70 L95 55 M88 60 L93 49 M88 60 L100 61" />
        </g>

        {/* BODY */}

        <circle
          cx="53"
          cy="82"
          r="24"
          fill={`url(#${ids.body})`}
          stroke="#c6e5f7"
          strokeWidth="1"
        />

        {/* HEAD */}

        <circle
          cx="53"
          cy="46"
          r="18"
          fill={`url(#${ids.head})`}
          stroke="#c6e5f7"
          strokeWidth="1"
        />

        {/* SCARF */}

        <path
          d="M66 61 L78 84 L69 86 L58 64 Z"
          fill="#e11d48"
        />

        <rect
          x="34"
          y="60"
          width="39"
          height="8"
          rx="4"
          fill="#e11d48"
        />

        <rect
          x="37"
          y="63"
          width="33"
          height="1.8"
          rx="1"
          fill="#67e8f9"
        />

        {/* EYES */}

        <circle
          cx="48"
          cy="43"
          r="2.1"
          fill="#132538"
        />

        <circle
          cx="59"
          cy="43"
          r="2.1"
          fill="#132538"
        />

        {/* CARROT NOSE */}

        <path
          d="M53 47 L69 50 L53 52 Z"
          fill="#f59e0b"
        />

        {/* SMILE */}

        <path
          d="M48 55 Q53 59 59 55"
          stroke="#334155"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* BUTTONS */}

        <circle
          cx="53"
          cy="80"
          r="2.3"
          fill="#27384b"
        />

        <circle
          cx="53"
          cy="90"
          r="2.3"
          fill="#27384b"
        />

        {/* TOP HAT */}

        <rect
          x="36"
          y="28"
          width="34"
          height="5"
          rx="2"
          fill="#0f172a"
        />

        <rect
          x="41"
          y="12"
          width="24"
          height="19"
          rx="2"
          fill="#0f172a"
        />

        <rect
          x="41"
          y="25"
          width="24"
          height="3.5"
          fill="#22d3ee"
        />

        {/* HAT SNOW */}

        <path
          d="M41 13 Q53 9 65 13"
          stroke="#f0f9ff"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    );
  }
);

// =========================================================
// MAIN WINTER SCENE
// =========================================================

function WinterRealisticTreeScene({
  className = "",
}) {
  return (
    <div
      data-testid="winter-realistic-tree-scene"
      aria-hidden="true"
      className={`
        relative mt-1
        h-[132px] w-full
        shrink-0 overflow-hidden

        border-t border-cyan-200/20

        bg-gradient-to-b
        from-[#0b2134]
        via-[#071a2c]
        to-[#04111e]

        select-none

        ${className}
      `}
    >
      {/* =====================================
          CYBER GRID BACKGROUND
      ===================================== */}

      <div
        className="
          pointer-events-none
          absolute inset-0
          opacity-[.12]
        "
        style={{
          backgroundImage: `
            linear-gradient(
              rgba(56,189,248,.35) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(56,189,248,.35) 1px,
              transparent 1px
            )
          `,
          backgroundSize: "20px 20px",
        }}
      />

      {/* =====================================
          WINTER GLOWS
      ===================================== */}

      <div
        className="
          pointer-events-none
          absolute -left-10 -top-16
          h-44 w-48 rounded-full
          bg-emerald-400/10 blur-3xl
        "
      />

      <div
        className="
          pointer-events-none
          absolute right-0 top-0
          h-24 w-44 rounded-full
          bg-cyan-400/[.06] blur-2xl
        "
      />

      {/* =====================================
          SNOW PARTICLES
      ===================================== */}

      {SNOW_DOTS.map((dot, index) => (
        <span
          key={index}
          className="
            pointer-events-none
            absolute z-10

            rounded-full
            bg-sky-100/80

            shadow-[0_0_6px_rgba(186,230,253,.6)]

            motion-safe:animate-pulse
          "
          style={{
            left: dot.x,
            top: dot.y,
            width: dot.size,
            height: dot.size,
            animationDelay: dot.delay,
            animationDuration: "3s",
          }}
        />
      ))}

      {/* =====================================
          SMALL WINTER PINE
      ===================================== */}

      <div
        className="
          pointer-events-none
          absolute bottom-1 left-0 z-10
          h-[78px] w-[54px]
          opacity-65 sm:left-1
        "
      >
        <SmallWinterPine />
      </div>

      {/* =====================================
          MAIN FSOCIETY CHRISTMAS TREE
      ===================================== */}

      <div
        className="
          pointer-events-none
          absolute bottom-0 left-4 z-20
          h-[128px] w-[151px]
          sm:left-6
        "
      >
        <ChristmasTree />
      </div>

      {/* =====================================
          WINTER LABEL
      ===================================== */}

      <div
        className="
          pointer-events-none
          absolute left-[46%] top-6 z-10
          flex flex-col gap-1
          sm:left-[45%]
        "
      >
        <span
          className="
            font-mono text-[9px]
            font-black uppercase
            tracking-[.13em]
            text-amber-200
          "
        >
          Winter 2027
        </span>

        <span
          className="
            max-w-[92px]
            text-[10px] font-semibold
            leading-4 text-sky-100/70
          "
        >
          Fix · Share · Build
        </span>
      </div>

      {/* =====================================
          SNOWMAN
      ===================================== */}

      <div
        className="
          pointer-events-none
          absolute bottom-0 right-1 z-20
          h-[108px] w-[100px]
          sm:right-3
        "
      >
        <WinterSnowman />
      </div>

      {/* =====================================
          SNOWY FOREGROUND
      ===================================== */}

      <svg
        viewBox="0 0 392 132"
        preserveAspectRatio="none"
        className="
          pointer-events-none
          absolute bottom-0 left-0 z-30
          h-full w-full
        "
        focusable="false"
        aria-hidden="true"
      >
        <path
          d="
            M0 122
            Q45 118 87 126
            T170 123
            T270 125
            T392 121
            L392 132
            L0 132
            Z
          "
          fill="#a5d8ec"
          opacity=".22"
        />

        <path
          d="
            M0 128
            Q73 123 146 129
            T294 128
            T392 126
            L392 132
            L0 132
            Z
          "
          fill="#edfaff"
          opacity=".28"
        />
      </svg>
    </div>
  );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(
  WinterRealisticTreeScene
);

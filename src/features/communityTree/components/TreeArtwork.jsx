import React, {
  memo,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  RefreshCw,
  Sparkles,
  Star,
} from "lucide-react";

import {
  TREE_LAYOUT,
  createTreeOrnamentScene,
} from "../utils/ornamentLayout";

// =========================================================
// FSOCIETY — COMMUNITY TREE ARTWORK
// =========================================================
//
// Improved visuals:
// - cleaner and more festive ornaments
// - better tree overlay appearance
// - candy cane ornament support
// - private wish ornament stays visible
//
// =========================================================

const IMAGE_ROOT = "/images/community-tree";

const TREE_IMAGE =
  `${IMAGE_ROOT}/fsociety-community-tree-2027.webp`;

const MOBILE_IMAGE =
  `${IMAGE_ROOT}/fsociety-community-tree-2027-mobile.webp`;

const SIDEBAR_IMAGE =
  `${IMAGE_ROOT}/fsociety-community-tree-2027-sidebar.webp`;

const ORNAMENT_TYPES = new Set([
  "gold_star",
  "red_bauble",
  "blue_bauble",
  "snowflake",
  "gift",
  "heart",
  "code",
  "candy_cane",
]);

// =========================================================
// RESPONSIVE LAYOUT
// =========================================================

function useTreeLayout() {
  const [layout, setLayout] = useState(() => {
    if (
      typeof window === "undefined" ||
      !window.matchMedia
    ) {
      return TREE_LAYOUT.DESKTOP;
    }

    return window.matchMedia(
      "(max-width: 639px)"
    ).matches
      ? TREE_LAYOUT.MOBILE
      : TREE_LAYOUT.DESKTOP;
  });

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !window.matchMedia
    ) {
      return undefined;
    }

    const media = window.matchMedia(
      "(max-width: 639px)"
    );

    const update = () => {
      setLayout(
        media.matches
          ? TREE_LAYOUT.MOBILE
          : TREE_LAYOUT.DESKTOP
      );
    };

    update();

    if (media.addEventListener) {
      media.addEventListener(
        "change",
        update
      );

      return () => {
        media.removeEventListener(
          "change",
          update
        );
      };
    }

    media.addListener(update);

    return () => {
      media.removeListener(update);
    };
  }, []);

  return layout;
}

// =========================================================
// ORNAMENT VISUAL HELPERS
// =========================================================

function getNormalizedType(type) {
  if (
    typeof type !== "string" ||
    !ORNAMENT_TYPES.has(type)
  ) {
    return "red_bauble";
  }

  return type;
}

function getOrnamentBoxClass(type) {
  switch (type) {
    case "candy_cane":
      return `
        h-[60px] w-[42px]
        sm:h-[68px] sm:w-[48px]
        lg:h-[76px] lg:w-[54px]
      `;

    case "gold_star":
      return `
        h-[50px] w-[50px]
        sm:h-[58px] sm:w-[58px]
        lg:h-[62px] lg:w-[62px]
      `;

    case "gift":
      return `
        h-[48px] w-[48px]
        sm:h-[56px] sm:w-[56px]
        lg:h-[60px] lg:w-[60px]
      `;

    default:
      return `
        h-[46px] w-[46px]
        sm:h-[54px] sm:w-[54px]
        lg:h-[58px] lg:w-[58px]
      `;
  }
}

// =========================================================
// ORNAMENT SVG
// =========================================================

function OrnamentGraphic({ type }) {
  const normalized =
    getNormalizedType(type);

  const reactId = useId().replace(/:/g, "");

  const goldGradient =
    `gold-grad-${reactId}`;

  const silverGradient =
    `silver-grad-${reactId}`;

  const redGradient =
    `red-grad-${reactId}`;

  const blueGradient =
    `blue-grad-${reactId}`;

  const greenGradient =
    `green-grad-${reactId}`;

  const glassGradient =
    `glass-grad-${reactId}`;

  const warmGlow =
    `warm-glow-${reactId}`;

  const isRed =
    normalized === "red_bauble";

  const isBlue =
    normalized === "blue_bauble";

  return (
    <svg
      viewBox="0 0 72 86"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      style={{
        overflow: "visible",
      }}
    >
      <defs>
        <linearGradient
          id={goldGradient}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="#fff5cb"
          />
          <stop
            offset="30%"
            stopColor="#f7d578"
          />
          <stop
            offset="68%"
            stopColor="#d59d2f"
          />
          <stop
            offset="100%"
            stopColor="#885619"
          />
        </linearGradient>

        <linearGradient
          id={silverGradient}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="#ffffff"
          />
          <stop
            offset="35%"
            stopColor="#d9eef3"
          />
          <stop
            offset="70%"
            stopColor="#8fc5d6"
          />
          <stop
            offset="100%"
            stopColor="#49798f"
          />
        </linearGradient>

        <radialGradient
          id={redGradient}
          cx="28%"
          cy="20%"
          r="80%"
        >
          <stop
            offset="0%"
            stopColor="#fff0f0"
          />
          <stop
            offset="22%"
            stopColor="#ff7e8f"
          />
          <stop
            offset="70%"
            stopColor="#d62f4d"
          />
          <stop
            offset="100%"
            stopColor="#6e1327"
          />
        </radialGradient>

        <radialGradient
          id={blueGradient}
          cx="28%"
          cy="20%"
          r="80%"
        >
          <stop
            offset="0%"
            stopColor="#eefaff"
          />
          <stop
            offset="22%"
            stopColor="#79d3ff"
          />
          <stop
            offset="70%"
            stopColor="#2084c8"
          />
          <stop
            offset="100%"
            stopColor="#0d375f"
          />
        </radialGradient>

        <linearGradient
          id={greenGradient}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="#bdf8d5"
          />
          <stop
            offset="35%"
            stopColor="#45c787"
          />
          <stop
            offset="70%"
            stopColor="#178054"
          />
          <stop
            offset="100%"
            stopColor="#0d4f36"
          />
        </linearGradient>

        <radialGradient
          id={glassGradient}
          cx="35%"
          cy="20%"
          r="85%"
        >
          <stop
            offset="0%"
            stopColor="#ffffff"
            stopOpacity="0.95"
          />
          <stop
            offset="28%"
            stopColor="#ffffff"
            stopOpacity="0.36"
          />
          <stop
            offset="100%"
            stopColor="#ffffff"
            stopOpacity="0.02"
          />
        </radialGradient>

        <filter
          id={warmGlow}
          x="-80%"
          y="-80%"
          width="260%"
          height="260%"
        >
          <feGaussianBlur
            stdDeviation="2.8"
          />
        </filter>
      </defs>

      {/* HANGER */}

      <path
        d="M36 1 V10"
        stroke="#efe1ad"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* HOOK */}

      <path
        d="M36 10
           C36 8, 38 7, 40 7
           C43 7, 45 9, 45 12
           C45 15, 43 16, 40 16"
        stroke="#e8cb7c"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* GOLD STAR */}

      {normalized === "gold_star" && (
        <>
          <circle
            cx="36"
            cy="39"
            r="22"
            fill="#ffca3a"
            opacity="0.22"
            filter={`url(#${warmGlow})`}
          />

          <path
            d="
              M36 14
              L43.5 31
              L61 33
              L47.5 45
              L51.5 63
              L36 54
              L20.5 63
              L24.5 45
              L11 33
              L28.5 31
              Z
            "
            fill={`url(#${goldGradient})`}
            stroke="#fff6d0"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          <path
            d="
              M36 14
              L41 31
              L58 33
              L45.5 44
              L49 60
              L36 52.5
              L23 60
              L26.5 44
              L14 33
              L31 31
              Z
            "
            fill={`url(#${glassGradient})`}
            opacity="0.35"
          />
        </>
      )}

      {/* BAUBLES */}

      {(isRed || isBlue) && (
        <>
          <rect
            x="29"
            y="11"
            width="14"
            height="8"
            rx="3"
            fill={`url(#${goldGradient})`}
            stroke="#fff5cf"
            strokeWidth="1"
          />

          <circle
            cx="36"
            cy="47"
            r="24"
            fill={
              isRed
                ? `url(#${redGradient})`
                : `url(#${blueGradient})`
            }
            stroke="#fff3d4"
            strokeWidth="1.2"
          />

          <ellipse
            cx="28"
            cy="36"
            rx="8"
            ry="12"
            transform="rotate(-28 28 36)"
            fill="white"
            fillOpacity="0.34"
          />

          <path
            d="M22 57 Q36 69 49 56"
            stroke="white"
            strokeOpacity="0.18"
            strokeWidth="2.2"
            fill="none"
          />

          <circle
            cx="50"
            cy="50"
            r="2.4"
            fill="white"
            fillOpacity="0.45"
          />
        </>
      )}

      {/* SNOWFLAKE */}

      {normalized === "snowflake" && (
        <>
          <circle
            cx="36"
            cy="47"
            r="23"
            fill="#11334a"
            stroke="#bdefff"
            strokeWidth="1.3"
          />

          <circle
            cx="36"
            cy="47"
            r="20"
            fill="rgba(140,214,255,.10)"
          />

          <g
            stroke="#ebfcff"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M36 28 V66" />
            <path d="M17 47 H55" />
            <path d="M22 33 L50 61" />
            <path d="M50 33 L22 61" />
          </g>

          <g
            stroke="#b7f0ff"
            strokeWidth="1.9"
            strokeLinecap="round"
          >
            <path d="M31 31 L36 36 L41 31" />
            <path d="M31 63 L36 58 L41 63" />
            <path d="M20 42 L25 47 L20 52" />
            <path d="M52 42 L47 47 L52 52" />
          </g>

          <circle
            cx="36"
            cy="47"
            r="4.4"
            fill="#ffffff"
          />
        </>
      )}

      {/* GIFT */}

      {normalized === "gift" && (
        <>
          <rect
            x="14"
            y="25"
            width="44"
            height="40"
            rx="8"
            fill={`url(#${greenGradient})`}
            stroke="#fff0bd"
            strokeWidth="1.3"
          />

          <rect
            x="12"
            y="25"
            width="48"
            height="10"
            rx="4"
            fill={`url(#${goldGradient})`}
          />

          <rect
            x="31"
            y="25"
            width="10"
            height="40"
            rx="3"
            fill={`url(#${goldGradient})`}
          />

          <path
            d="
              M36 25
              C18 24, 20 10, 28 15
              C32 17.5, 35 22, 36 25
              C37 21.5, 41 17.5, 45 15.5
              C53 11.5, 54 24, 36 25
            "
            fill={`url(#${goldGradient})`}
            stroke="#fff6d6"
            strokeWidth="1"
          />
        </>
      )}

      {/* HEART */}

      {normalized === "heart" && (
        <>
          <path
            d="
              M36 65
              L16 45
              C3 31, 19 12, 34 25
              L36 27
              L38 25
              C53 12, 69 31, 56 45
              Z
            "
            fill={isRed ? `url(#${redGradient})` : "#e43b67"}
            stroke="#ffdbe5"
            strokeWidth="1.4"
          />

          <path
            d="M20 34 Q23 24 31 31"
            stroke="#fff5f8"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            opacity="0.72"
          />
        </>
      )}

      {/* CODE */}

      {normalized === "code" && (
        <>
          <rect
            x="13"
            y="23"
            width="46"
            height="42"
            rx="12"
            fill="#0f2936"
            stroke="#98f0cb"
            strokeWidth="1.8"
          />

          <rect
            x="18"
            y="28"
            width="36"
            height="7"
            rx="3.5"
            fill="rgba(255,222,130,.16)"
          />

          <path
            d="M30 39 L22 47 L30 55"
            stroke="#8ff8d1"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          <path
            d="M42 39 L50 47 L42 55"
            stroke="#8ff8d1"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          <path
            d="M39 36 L33 58"
            stroke="#ffd67a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}

      {/* CANDY CANE */}

      {normalized === "candy_cane" && (
        <>
          <path
            d="
              M27 14
              C27 7, 33 2, 41 2
              C49 2, 55 8, 55 16
              C55 24, 49 30, 41 30
              H29
              V71
              C29 75, 26 78, 22 78
              C18 78, 15 75, 15 71
              C15 67, 18 64, 22 64
              H22
              V22
              H41
              C45 22, 48 20, 48 16
              C48 12, 45 10, 41 10
              C37 10, 34 12, 34 16
            "
            fill="#fff8f5"
            stroke="#f8efe6"
            strokeWidth="1.3"
          />

          <path
            d="M36 8 L49 21"
            stroke="#d73342"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M29 18 L44 33"
            stroke="#d73342"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M22 31 L29 38"
            stroke="#d73342"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M22 45 L29 52"
            stroke="#d73342"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M22 59 L29 66"
            stroke="#d73342"
            strokeWidth="6"
            strokeLinecap="round"
          />

          <path
            d="M36 8 L49 21"
            stroke="white"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.34"
          />
        </>
      )}
    </svg>
  );
}

// =========================================================
// INTERACTIVE ORNAMENT
// =========================================================

const OrnamentButton = memo(
  function OrnamentButton({
    placement,
    onSelect,
  }) {
    const {
      ornament,
      isMine,
      left,
      top,
    } = placement;

    const username =
      ornament.display_name ||
      ornament.username ||
      "FSociety a’zosi";

    const type =
      getNormalizedType(
        ornament.ornament_type
      );

    const privateWish =
      ornament.is_public === false ||
      ornament.wish_visible === false;

    const isPending =
      isMine &&
      ornament.moderation_status !==
        "approved";

    const sizeClass =
      getOrnamentBoxClass(type);

    const handleClick = () => {
      if (isMine) {
        onSelect?.({
          ...ornament,
          _isMine: true,
        });

        return;
      }

      onSelect?.(ornament);
    };

    return (
      <button
        type="button"
        onClick={handleClick}
        title={
          `${username}` +
          (
            privateWish
              ? " — maxfiy tilakli bezak"
              : " — bezakni ko‘rish"
          )
        }
        aria-label={
          `${username} bezagi` +
          (
            privateWish
              ? ", maxfiy tilak"
              : ""
          ) +
          (
            isMine
              ? ", mening bezagim"
              : ""
          )
        }
        className={`
          group absolute z-10
          flex items-center justify-center
          outline-none
          transition-transform duration-200
          hover:z-20 hover:scale-110
          active:scale-95
          focus-visible:z-30
          focus-visible:scale-105
          focus-visible:ring-2
          focus-visible:ring-amber-200
          focus-visible:ring-offset-2
          focus-visible:ring-offset-[#061522]
          motion-reduce:transition-none
          ${sizeClass}
        `}
        style={{
          left,
          top,
          transform:
            "translate(-50%, -50%)",
          filter:
            "drop-shadow(0 5px 10px rgba(0,0,0,.35))",
          opacity: isPending ? 0.9 : 1,
        }}
      >
        <span
          aria-hidden="true"
          className="
            absolute inset-0
            rounded-full
            bg-amber-200/0
            blur-[10px]
            transition-all duration-200
            group-hover:bg-amber-200/10
          "
        />

        <span
          className="
            relative block
            h-full w-full
          "
        >
          <OrnamentGraphic
            type={type}
          />
        </span>

        {privateWish && !isMine && (
          <span
            aria-hidden="true"
            className="
              absolute -bottom-0.5 -right-0.5
              flex h-[18px] w-[18px]
              items-center justify-center
              rounded-full
              border border-amber-200/50
              bg-[#0b2430]
              text-amber-200
              shadow-[0_4px_10px_rgba(0,0,0,.35)]
            "
          >
            <LockKeyhole size={10} />
          </span>
        )}

        {isMine && (
          <span
            aria-hidden="true"
            className="
              absolute -right-1 -top-1
              flex h-[18px] w-[18px]
              items-center justify-center
              rounded-full bg-amber-300
              text-[#19271f]
              shadow-[0_4px_10px_rgba(0,0,0,.25)]
            "
          >
            <Star
              size={11}
              fill="currentColor"
            />
          </span>
        )}
      </button>
    );
  }
);

// =========================================================
// MAIN TREE ARTWORK
// =========================================================

function TreeArtwork({
  ornaments = [],
  mine = null,
  onSelect,
  className = "",
  variant = "hero",
  collectionKey = "new-year-2027",
  loading = false,
  error = "",
  onRefresh,
}) {
  const layout = useTreeLayout();

  const [
    page,
    setPage,
  ] = useState(1);

  const isSidebar =
    variant === "sidebar";

  useEffect(() => {
    setPage(1);
  }, [collectionKey]);

  const scene = useMemo(
    () =>
      createTreeOrnamentScene({
        ornaments,
        mine,
        layout,
        page,
      }),
    [
      ornaments,
      mine,
      layout,
      page,
    ]
  );

  if (isSidebar) {
    return (
      <div
        className={`
          relative overflow-hidden
          rounded-2xl
          ${className}
        `}
      >
        <img
          src={SIDEBAR_IMAGE}
          alt="FSociety 2027 archasi"
          width="300"
          height="400"
          loading="lazy"
          decoding="async"
          className="
            block h-auto w-full
            object-cover
          "
        />
      </div>
    );
  }

  return (
    <div
      className={`
        w-full min-w-0
        ${className}
      `}
    >
      <div
        className="
          relative mx-auto
          w-full max-w-[720px]
          overflow-hidden
          rounded-[24px]
          border border-white/10
          bg-[#061522]
          shadow-[0_22px_60px_rgba(0,0,0,.20)]
        "
      >
        <picture>
          <source
            media="(max-width: 639px)"
            srcSet={MOBILE_IMAGE}
          />

          <img
            src={TREE_IMAGE}
            alt="FSociety 2027 yangi yil archasi"
            width="1086"
            height="1448"
            loading="eager"
            decoding="async"
            draggable={false}
            className="
              block h-auto w-full
              select-none object-cover
            "
          />
        </picture>

        <div
          className="absolute inset-0"
          aria-label="Archadagi interaktiv bezaklar"
        >
          {scene.placements.map(
            (placement) => (
              <OrnamentButton
                key={
                  `${placement.id}-` +
                  (
                    placement.isMine
                      ? "owner"
                      : "public"
                  )
                }
                placement={placement}
                onSelect={onSelect}
              />
            )
          )}
        </div>

        {scene.placements.length === 0 &&
          !loading && (
            <div
              className="
                pointer-events-none
                absolute inset-x-3
                bottom-[15%]
                mx-auto max-w-[280px]
                rounded-2xl
                border border-amber-200/20
                bg-[#071725]/90
                px-4 py-3
                text-center text-xs
                text-amber-100
                backdrop-blur-md
              "
            >
              <Sparkles
                size={18}
                aria-hidden="true"
                className="mx-auto mb-2"
              />

              Birinchi bezakni osing!
            </div>
          )}
      </div>

      <div
        className="
          mx-auto mt-3 flex
          w-full max-w-[720px]
          flex-wrap items-center
          justify-between gap-3
          rounded-2xl
          border border-white/10
          bg-[#04111d]/85
          px-3 py-3 sm:px-4
        "
      >
        <div className="min-w-0">
          <p
            className="
              text-xs font-extrabold
              text-white
            "
          >
            {loading
              ? "Archa bezaklari yuklanmoqda..."
              : `${scene.totalPublicOrnaments} ta tasdiqlangan bezak`}
          </p>

          <p
            className="
              mt-1 text-[11px]
              text-slate-400
            "
          >
            {error
              ? "Yuklashda xato. Qayta urining."
              : (
                  `Archa guruhi ` +
                  `${scene.page} / ${scene.totalPages}` +
                  ` · ` +
                  (
                    layout === TREE_LAYOUT.MOBILE
                      ? "Mobil"
                      : "Desktop"
                  )
                )}
          </p>
        </div>

        <div
          className="
            flex items-center gap-2
          "
        >
          {typeof onRefresh ===
            "function" && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              title="Bezaklarni yangilash"
              aria-label="Bezaklarni yangilash"
              className="
                flex h-10 w-10
                items-center justify-center
                rounded-xl
                border border-white/10
                bg-white/5 text-white
                hover:bg-white/10
                disabled:opacity-40
                focus-visible:ring-2
                focus-visible:ring-amber-300
              "
            >
              <RefreshCw
                size={16}
                aria-hidden="true"
                className={
                  loading
                    ? "animate-spin motion-reduce:animate-none"
                    : ""
                }
              />
            </button>
          )}

          {scene.totalPages > 1 && (
            <>
              <button
                type="button"
                disabled={!scene.hasPrevious}
                onClick={() =>
                  setPage(
                    Math.max(
                      1,
                      scene.page - 1
                    )
                  )
                }
                aria-label="Oldingi bezaklar guruhi"
                className="
                  flex h-10 w-10
                  items-center justify-center
                  rounded-xl
                  border border-white/10
                  bg-white/5 text-white
                  hover:bg-white/10
                  disabled:opacity-40
                  focus-visible:ring-2
                  focus-visible:ring-amber-300
                "
              >
                <ChevronLeft
                  size={19}
                  aria-hidden="true"
                />
              </button>

              <span
                aria-live="polite"
                className="
                  min-w-[40px]
                  text-center font-mono
                  text-xs font-bold
                  text-amber-200
                "
              >
                {scene.page}/
                {scene.totalPages}
              </span>

              <button
                type="button"
                disabled={!scene.hasNext}
                onClick={() =>
                  setPage(
                    Math.min(
                      scene.totalPages,
                      scene.page + 1
                    )
                  )
                }
                aria-label="Keyingi bezaklar guruhi"
                className="
                  flex h-10 w-10
                  items-center justify-center
                  rounded-xl
                  border border-white/10
                  bg-white/5 text-white
                  hover:bg-white/10
                  disabled:opacity-40
                  focus-visible:ring-2
                  focus-visible:ring-amber-300
                "
              >
                <ChevronRight
                  size={19}
                  aria-hidden="true"
                />
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="
            mx-auto mt-2
            max-w-[720px]
            text-center text-xs
            text-amber-200
          "
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default memo(TreeArtwork);
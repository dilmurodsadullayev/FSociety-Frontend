
import React, { memo } from "react";

import {
  CalendarDays,
  Gift,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

// =========================================================
// FSOCIETY — COMMUNITY TREE STATISTICS
// =========================================================
//
// Winter Observatory 2027
//
// - Responsive premium statistics
// - Actual backend values only
// - Approved/public progress
// - Light and dark mode
// - Zero animation loops
// - No API calls
//
// =========================================================

const numberFormatter =
  new Intl.NumberFormat("uz-UZ");

function parseCount(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const number = Number(value);

  if (
    !Number.isFinite(number) ||
    number < 0
  ) {
    return null;
  }

  return Math.floor(number);
}

function formatCount(value) {
  const count = parseCount(value);

  if (count === null) {
    return "—";
  }

  return numberFormatter.format(count);
}

// =========================================================
// STATISTIC TILE
// =========================================================

const StatisticTile = memo(function StatisticTile({
  Icon,
  eyebrow,
  label,
  value,
  color = "emerald",
}) {
  const colors = {
    emerald: {
      icon:
        "text-emerald-600 dark:text-emerald-300",
      iconBg:
        "bg-emerald-500/10 dark:bg-emerald-300/10",
      accent:
        "from-emerald-400/50 via-emerald-400/10",
    },

    amber: {
      icon:
        "text-amber-600 dark:text-amber-300",
      iconBg:
        "bg-amber-500/10 dark:bg-amber-300/10",
      accent:
        "from-amber-400/50 via-amber-400/10",
    },

    cyan: {
      icon:
        "text-cyan-600 dark:text-cyan-300",
      iconBg:
        "bg-cyan-500/10 dark:bg-cyan-300/10",
      accent:
        "from-cyan-400/50 via-cyan-400/10",
    },
  };

  const theme =
    colors[color] ||
    colors.emerald;

  return (
    <div
      className="
        group relative flex
        min-w-0 flex-col
        overflow-hidden
        rounded-[22px]
        border border-slate-200
        bg-white/70
        p-5
        transition-colors
        hover:border-emerald-400/30
        dark:border-white/10
        dark:bg-[#101d2b]/70
        sm:p-6
      "
    >
      {/* TOP ACCENT */}

      <div
        aria-hidden="true"
        className={`
          pointer-events-none
          absolute inset-x-0 top-0
          h-px
          bg-gradient-to-r
          ${theme.accent}
          to-transparent
        `}
      />

      {/* ICON */}

      <div
        className="
          flex items-start
          justify-between gap-3
        "
      >
        <span
          className={`
            inline-flex h-12 w-12
            shrink-0 items-center
            justify-center
            rounded-2xl
            ${theme.iconBg}
            ${theme.icon}
          `}
        >
          <Icon
            size={22}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </span>

        <span
          className="
            text-[10px] font-black
            uppercase tracking-[.16em]
            text-slate-400
            dark:text-slate-500
          "
        >
          {eyebrow}
        </span>
      </div>

      {/* VALUE */}

      <div className="mt-7">
        <p
          className="
            text-[35px] font-black
            leading-none
            tracking-[-.045em]
            tabular-nums
            text-[#172e36]
            dark:text-white
            sm:text-[42px]
          "
        >
          {value}
        </p>

        <p
          className="
            mt-3 text-xs
            font-semibold
            leading-5
            text-slate-500
            dark:text-slate-400
            sm:text-sm
          "
        >
          {label}
        </p>
      </div>
    </div>
  );
});

// =========================================================
// PUBLIC PROGRESS
// =========================================================

const PublicProgress = memo(function PublicProgress({
  total,
  publicCount,
}) {
  const valid =
    total !== null &&
    publicCount !== null;

  const percent =
    !valid || total === 0
      ? 0
      : Math.round(
          (Math.min(publicCount, total) /
            total) *
            100
        );

  return (
    <div
      className="
        mt-5 rounded-[22px]
        border border-slate-200
        bg-white/65
        p-5
        dark:border-white/10
        dark:bg-[#101d2b]/60
        sm:p-6
      "
    >
      <div
        className="
          flex flex-wrap
          items-center
          justify-between gap-3
        "
      >
        <div
          className="
            flex items-center gap-3
          "
        >
          <span
            className="
              flex h-10 w-10
              items-center
              justify-center
              rounded-xl
              bg-emerald-500/10
              text-emerald-600
              dark:text-emerald-300
            "
          >
            <ShieldCheck
              size={20}
              aria-hidden="true"
            />
          </span>

          <div>
            <p
              className="
                text-sm font-extrabold
                text-slate-800
                dark:text-white
              "
            >
              Ommaviy bezaklar ulushi
            </p>

            <p
              className="
                mt-1 text-xs
                leading-5
                text-slate-500
                dark:text-slate-400
              "
            >
              Tasdiqlanib,
              hammaga ko‘rinayotgan
              bezaklar
            </p>
          </div>
        </div>

        <span
          className="
            text-2xl font-black
            tabular-nums
            tracking-tight
            text-emerald-700
            dark:text-emerald-300
          "
        >
          {valid ? `${percent}%` : "—"}
        </span>
      </div>

      {/* PROGRESS TRACK */}

      <div
        role="progressbar"
        aria-label="Ommaviy bezaklar ulushi"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={
          valid ? percent : undefined
        }
        aria-valuetext={
          valid
            ? `${percent} foiz`
            : "Ma’lumot mavjud emas"
        }
        className="
          mt-5 h-2.5
          overflow-hidden
          rounded-full
          bg-slate-200
          dark:bg-white/10
        "
      >
        <div
          className="
            h-full rounded-full
            bg-gradient-to-r
            from-emerald-500
            via-teal-400
            to-cyan-400
          "
          style={{
            width: `${percent}%`,
          }}
        />
      </div>

      <div
        className="
          mt-3 flex
          items-center
          justify-between gap-3
          text-[11px]
          text-slate-500
          dark:text-slate-400
        "
      >
        <span>
          {formatCount(publicCount)}
          {" "}ta ommaviy
        </span>

        <span>
          {formatCount(total)}
          {" "}ta jami
        </span>
      </div>
    </div>
  );
});

// =========================================================
// MAIN COMPONENT
// =========================================================

function CommunityTreeStatistics({
  stats = null,
}) {
  const total =
    parseCount(
      stats?.total_ornaments
    );

  const publicCount =
    parseCount(
      stats?.public_ornaments
    );

  return (
    <section
      aria-labelledby="tree-statistics-title"
      className="mt-8"
    >
      {/* HEADER */}

      <div
        className="
          mb-5 flex flex-wrap
          items-end
          justify-between gap-4
          px-1
        "
      >
        <div>
          <p
            className="
              inline-flex items-center
              gap-2
              text-[10px] font-black
              uppercase tracking-[.22em]
              text-emerald-700
              dark:text-emerald-300
            "
          >
            <Sparkles
              size={14}
              aria-hidden="true"
            />

            COMMUNITY YEARBOOK
          </p>

          <h2
            id="tree-statistics-title"
            className="
              mt-2 text-2xl
              font-black tracking-tight
              text-slate-900
              dark:text-white
              sm:text-3xl
            "
          >
            Birgalikda
            <span
              className="
                bg-gradient-to-r
                from-emerald-600
                to-teal-500
                bg-clip-text
                text-transparent
                dark:from-emerald-300
                dark:to-cyan-300
              "
            >
              {" "}yaratilgan tarix
            </span>
          </h2>
        </div>

        <span
          className="
            inline-flex items-center
            gap-2 rounded-full
            border border-amber-400/20
            bg-amber-400/10
            px-3 py-2
            text-[11px] font-bold
            text-amber-700
            dark:text-amber-200
          "
        >
          <Gift
            size={14}
            aria-hidden="true"
          />

          Winter Edition
        </span>
      </div>

      {/* STATS */}

      <div
        className="
          grid grid-cols-2
          gap-3
          sm:grid-cols-3
          sm:gap-5
        "
      >
        <StatisticTile
          Icon={Users}
          eyebrow="Community"
          value={formatCount(total)}
          label="Archa ishtirokchilari"
          color="emerald"
        />

        <StatisticTile
          Icon={Gift}
          eyebrow="Wishes"
          value={formatCount(
            publicCount
          )}
          label="Ommaviy bezaklar"
          color="amber"
        />

        <div
          className="
            col-span-2
            sm:col-span-1
          "
        >
          <StatisticTile
            Icon={CalendarDays}
            eyebrow="Edition"
            value="2027"
            label="Yangi yil mavsumi"
            color="cyan"
          />
        </div>
      </div>

      {/* PROGRESS */}

      <PublicProgress
        total={total}
        publicCount={publicCount}
      />
    </section>
  );
}

export default memo(CommunityTreeStatistics);

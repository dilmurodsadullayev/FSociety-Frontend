
import React, {
  memo,
} from "react";

import {
  ArrowRight,
  Code2,
  Gift,
  Heart,
  PenLine,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  TreePine,
} from "lucide-react";

// =========================================================
// FSOCIETY — COMMUNITY TREE HOW IT WORKS
// =========================================================
//
// Theme: Winter Observatory 2027
//
// - Three-step ornament creation guide
// - Premium winter design
// - Accessible semantic layout
// - Responsive dark/light mode
// - No API requests
// - No continuous animations
//
// =========================================================

const STEPS = [
  {
    number: "01",
    Icon: Gift,
    eyebrow: "CHOOSE YOUR ORNAMENT",
    title: "O‘yinchoq tanlang",
    description:
      "Yulduz, rangli shar, qorparcha, yurak, sovg‘a yoki dasturchi bezagidan o‘zingizga yoqqanini tanlang.",
    accent: "amber",
  },
  {
    number: "02",
    Icon: PenLine,
    eyebrow: "WRITE YOUR WISH",
    title: "Orzuingizni yozing",
    description:
      "2027-yil uchun samimiy tilak yoki tabrik yozing. Istasangiz, tilagingizni shaxsiy saqlashingiz mumkin.",
    accent: "emerald",
  },
  {
    number: "03",
    Icon: TreePine,
    eyebrow: "BECOME PART OF THE TREE",
    title: "Archaga osing",
    description:
      "Bezagiz archaga qo‘shiladi. Ommaviy tilak moderatsiyadan o‘tgach, boshqa foydalanuvchilarga ko‘rinadi.",
    accent: "cyan",
  },
];

const ACCENTS = {
  amber: {
    icon: "text-amber-600 dark:text-amber-200",
    iconBackground:
      "border-amber-300/30 bg-amber-400/10",
    number:
      "text-amber-600/15 dark:text-amber-200/10",
    line: "via-amber-400/60",
    hover:
      "hover:border-amber-400/50 dark:hover:border-amber-300/30",
  },
  emerald: {
    icon: "text-emerald-600 dark:text-emerald-300",
    iconBackground:
      "border-emerald-300/30 bg-emerald-400/10",
    number:
      "text-emerald-600/15 dark:text-emerald-200/10",
    line: "via-emerald-400/60",
    hover:
      "hover:border-emerald-400/50 dark:hover:border-emerald-300/30",
  },
  cyan: {
    icon: "text-cyan-600 dark:text-cyan-300",
    iconBackground:
      "border-cyan-300/30 bg-cyan-400/10",
    number:
      "text-cyan-600/15 dark:text-cyan-200/10",
    line: "via-cyan-400/60",
    hover:
      "hover:border-cyan-400/50 dark:hover:border-cyan-300/30",
  },
};

// =========================================================
// STEP CARD
// =========================================================

const StepCard = memo(function StepCard({
  number,
  Icon,
  eyebrow,
  title,
  description,
  accent,
}) {
  const theme =
    ACCENTS[accent] || ACCENTS.emerald;

  return (
    <article
      className={`
        group relative flex min-w-0 flex-col
        overflow-hidden rounded-[26px]
        border border-slate-200/90
        bg-white/75 p-5
        shadow-[0_10px_32px_rgba(15,36,42,.035)]
        transition-[border-color,transform,box-shadow]
        duration-200
        hover:-translate-y-1
        hover:shadow-[0_20px_45px_rgba(15,36,42,.09)]
        dark:border-white/10
        dark:bg-[#102332]/75
        dark:shadow-[0_12px_40px_rgba(0,0,0,.12)]
        motion-reduce:transition-none
        sm:p-6
        ${theme.hover}
      `}
    >
      {/* TOP ACCENT */}

      <div
        aria-hidden="true"
        className={`
          pointer-events-none absolute
          inset-x-0 top-0 h-px
          bg-gradient-to-r
          from-transparent to-transparent
          ${theme.line}
        `}
      />

      {/* BIG BACKGROUND NUMBER */}

      <span
        aria-hidden="true"
        className={`
          pointer-events-none absolute
          -right-1 -top-5
          select-none font-black
          text-[115px] leading-none
          tracking-tighter
          ${theme.number}
        `}
      >
        {number}
      </span>

      <div
        className="
          relative flex items-start
          justify-between gap-3
        "
      >
        <span
          className={`
            flex h-14 w-14 shrink-0
            items-center justify-center
            rounded-[20px] border
            ${theme.iconBackground}
            ${theme.icon}
          `}
        >
          <Icon
            size={27}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </span>

        <span
          className="
            rounded-full
            border border-slate-200
            bg-slate-100/70
            px-3 py-1.5
            font-mono text-[10px]
            font-black tracking-wider
            text-slate-500
            dark:border-white/10
            dark:bg-white/5
            dark:text-slate-400
          "
        >
          STEP {number}
        </span>
      </div>

      <div className="relative mt-8 flex-1">
        <p
          className="
            text-[10px] font-black
            uppercase tracking-[.16em]
            text-emerald-700
            dark:text-emerald-300
          "
        >
          {eyebrow}
        </p>

        <h3
          className="
            mt-2 text-xl font-black
            tracking-tight text-slate-900
            dark:text-white
          "
        >
          {title}
        </h3>

        <p
          className="
            mt-3 text-sm leading-7
            text-slate-600
            dark:text-slate-300
          "
        >
          {description}
        </p>
      </div>

      <div
        aria-hidden="true"
        className="
          relative mt-7 flex items-center
          gap-2 text-slate-400
          dark:text-slate-500
        "
      >
        <span
          className="
            h-px flex-1
            bg-gradient-to-r
            from-slate-300/80
            to-transparent
            dark:from-white/20
          "
        />

        <ArrowRight size={17} />
      </div>
    </article>
  );
});

// =========================================================
// DECORATIVE ORNAMENT STRIP
// =========================================================

const OrnamentStrip = memo(function OrnamentStrip() {
  return (
    <div
      aria-hidden="true"
      className="
        flex items-center gap-2
        text-amber-500/70
        dark:text-amber-200/70
      "
    >
      <Star size={15} fill="currentColor" />

      <span className="h-px w-8 bg-current" />

      <Heart size={15} />

      <span className="h-px w-8 bg-current" />

      <Code2 size={17} />

      <span className="h-px w-8 bg-current" />

      <Snowflake size={16} />
    </div>
  );
});

// =========================================================
// MAIN SECTION
// =========================================================

function CommunityTreeHowItWorks({
  className = "",
}) {
  return (
    <section
      aria-labelledby="community-tree-how-title"
      className={`
        relative mt-12 min-w-0
        overflow-hidden rounded-[30px]
        border border-[#dbe7e5]
        bg-gradient-to-br
        from-white/90
        via-[#f3faf7]/85
        to-[#eef7f8]/90
        px-5 py-8
        shadow-[0_18px_55px_rgba(17,54,53,.045)]
        dark:border-white/10
        dark:from-[#0b1c2b]
        dark:via-[#102b32]
        dark:to-[#091725]
        dark:shadow-[0_24px_70px_rgba(0,0,0,.12)]
        sm:px-8 sm:py-10
        xl:px-10
        ${className}
      `}
    >
      {/* BACKGROUND ATMOSPHERE */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          inset-0 overflow-hidden
        "
      >
        <div
          className="
            absolute -left-28 -top-32
            h-72 w-72 rounded-full
            bg-emerald-400/10
            blur-[85px]
          "
        />

        <div
          className="
            absolute -right-28 bottom-0
            h-72 w-72 rounded-full
            bg-amber-400/[.08]
            blur-[90px]
          "
        />

        <Star
          size={120}
          strokeWidth={0.5}
          className="
            absolute -right-8 top-5
            rotate-12 text-amber-500/[.055]
            dark:text-amber-200/[.065]
          "
        />
      </div>

      {/* HEADER */}

      <div
        className="
          relative mb-8 flex flex-wrap
          items-end justify-between gap-5
          sm:mb-10
        "
      >
        <div className="max-w-[650px]">
          <span
            className="
              inline-flex items-center
              gap-2 text-[10px]
              font-black uppercase
              tracking-[.23em]
              text-emerald-700
              dark:text-emerald-300
            "
          >
            <Sparkles
              size={15}
              aria-hidden="true"
            />
            THE ORNAMENT JOURNEY
          </span>

          <h2
            id="community-tree-how-title"
            className="
              mt-3 text-[27px]
              font-black leading-tight
              tracking-[-.04em]
              text-[#142d34]
              dark:text-white
              sm:text-[36px]
            "
          >
            Oddiy bezak emas.

            <span
              className="
                ml-2 bg-gradient-to-r
                from-emerald-600
                to-teal-500
                bg-clip-text
                text-transparent
                dark:from-[#a7f3d0]
                dark:to-[#67e8f9]
              "
            >
              Bir xotira.
            </span>
          </h2>

          <p
            className="
              mt-4 max-w-xl
              text-sm leading-7
              text-slate-600
              dark:text-slate-300
            "
          >
            Uchta kichik qadam orqali
            FSociety hamjamiyatining
            2027-yil archasida o‘z
            tilagingizni qoldiring.
          </p>
        </div>

        <OrnamentStrip />
      </div>

      {/* THREE STEPS */}

      <div
        className="
          relative grid gap-4
          md:grid-cols-3
          lg:gap-5
        "
      >
        {STEPS.map((step) => (
          <StepCard
            key={step.number}
            {...step}
          />
        ))}
      </div>

      {/* EXPLANATION FOOTER */}

      <div
        className="
          relative mt-6 flex flex-col
          gap-4 rounded-[22px]
          border border-emerald-400/15
          bg-emerald-500/[.055]
          p-5
          dark:border-emerald-300/15
          dark:bg-emerald-300/[.045]
          sm:flex-row
          sm:items-center
          sm:justify-between
          sm:p-6
        "
      >
        <div
          className="
            flex min-w-0 items-start
            gap-3
          "
        >
          <span
            className="
              flex h-11 w-11
              shrink-0 items-center
              justify-center
              rounded-2xl
              border border-emerald-400/20
              bg-emerald-400/10
              text-emerald-700
              dark:text-emerald-300
            "
          >
            <ShieldCheck
              size={22}
              aria-hidden="true"
            />
          </span>

          <div>
            <h3
              className="
                text-sm font-extrabold
                text-slate-900
                dark:text-white
              "
            >
              Bir foydalanuvchi — bir bezak
            </h3>

            <p
              className="
                mt-1 max-w-xl
                text-xs leading-6
                text-slate-600
                dark:text-slate-300
              "
            >
              Bezakni keyinroq tahrirlash
              mumkin, agar tadbir bunga
              ruxsat bersa. Ommaviy
              tilaklar moderatsiyadan
              so‘ng hammaga ko‘rinadi.
            </p>
          </div>
        </div>

        <span
          className="
            inline-flex shrink-0
            items-center gap-2
            self-start rounded-full
            border border-amber-400/20
            bg-amber-400/10
            px-3 py-2
            text-[10px] font-black
            uppercase tracking-[.12em]
            text-amber-700
            dark:text-amber-200
            sm:self-center
          "
        >
          <Star size={14} fill="currentColor" />
          WINTER 2027
        </span>
      </div>
    </section>
  );
}

export default memo(
  CommunityTreeHowItWorks
);

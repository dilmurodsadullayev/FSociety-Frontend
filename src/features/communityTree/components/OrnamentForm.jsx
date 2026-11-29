
import React, {
  memo,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  ArrowLeft,
  Check,
  Code2,
  Eye,
  Gift,
  Heart,
  LockKeyhole,
  Pencil,
  RefreshCw,
  Send,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  X,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

// =========================================================
// FSOCIETY — COMMUNITY TREE ORNAMENT FORM
// =========================================================
//
// Features:
// - 7 ornament types
// - Live selection
// - 500-character wish
// - Public/private option
// - Preview before submission
// - Create/edit support
// - Accessible dialog
// - Focus trap and focus restoration
// - Escape and outside-click handling
// - Reduced-motion support
//
// =========================================================

export const ORNAMENT_TYPES = Object.freeze([
  {
    value: "gold_star",
    label: "Oltin yulduz",
    Icon: Star,
    color: "#eab308",
    background: "from-amber-500/20 to-yellow-500/5",
  },
  {
    value: "red_bauble",
    label: "Qizil shar",
    Icon: Sparkles,
    color: "#fb7185",
    background: "from-rose-500/20 to-red-500/5",
  },
  {
    value: "blue_bauble",
    label: "Ko‘k shar",
    Icon: Sparkles,
    color: "#38bdf8",
    background: "from-sky-500/20 to-cyan-500/5",
  },
  {
    value: "snowflake",
    label: "Muz kristali",
    Icon: Snowflake,
    color: "#7dd3fc",
    background: "from-cyan-500/20 to-blue-500/5",
  },
  {
    value: "gift",
    label: "Sovg‘a",
    Icon: Gift,
    color: "#c4b5fd",
    background: "from-violet-500/20 to-purple-500/5",
  },
  {
    value: "heart",
    label: "Yurak",
    Icon: Heart,
    color: "#fda4af",
    background: "from-pink-500/20 to-rose-500/5",
  },
  {
    value: "code",
    label: "Dasturchi",
    Icon: Code2,
    color: "#86efac",
    background: "from-emerald-500/20 to-green-500/5",
  },
]);

export function getOrnamentInfo(value) {
  return (
    ORNAMENT_TYPES.find(
      (item) => item.value === value
    ) || ORNAMENT_TYPES[0]
  );
}

// =========================================================
// ACCESSIBLE SHARED DIALOG
// =========================================================

export function CommunityTreeDialog({
  title,
  children,
  onClose,
  canClose = true,
}) {
  const id = useId();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const closeHandlerRef = useRef(onClose);
  const canCloseRef = useRef(canClose);

  const reduceMotion = useReducedMotion();

  closeHandlerRef.current = onClose;
  canCloseRef.current = canClose;

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (canCloseRef.current) {
          event.preventDefault();
          closeHandlerRef.current?.();
        }
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const dialog = dialogRef.current;
      if (!dialog) return;

      const elements = Array.from(
        dialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (element) =>
          element.getClientRects().length > 0
      );

      if (!elements.length) {
        event.preventDefault();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (
        !dialog.contains(document.activeElement)
      ) {
        event.preventDefault();
        first.focus();
      } else if (
        event.shiftKey &&
        document.activeElement === first
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      document.body.style.overflow =
        previousOverflow;

      if (
        previousFocus?.isConnected &&
        typeof previousFocus.focus === "function"
      ) {
        previousFocus.focus();
      }
    };
  }, []);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="
        fixed inset-0 z-[160]
        flex items-center justify-center
        bg-slate-950/80 p-3
        backdrop-blur-md sm:p-6
      "
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          canClose
        ) {
          onClose();
        }
      }}
    >
      <motion.section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        initial={
          reduceMotion
            ? false
            : { opacity: 0, scale: 0.96, y: 12 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="
          max-h-[92dvh] w-full max-w-lg
          overflow-y-auto overscroll-contain
          rounded-[28px]
          border border-slate-200/90
          bg-white text-slate-900
          shadow-2xl
          dark:border-cyan-400/20
          dark:bg-[#101b30]
          dark:text-slate-100
        "
      >
        <header
          className="
            sticky top-0 z-10
            flex items-center justify-between
            gap-3 border-b border-slate-200/80
            bg-white/95 px-5 py-4
            backdrop-blur-xl
            dark:border-white/10
            dark:bg-[#101b30]/95
            sm:px-6
          "
        >
          <div className="flex items-center gap-2">
            <Sparkles
              size={19}
              className="text-emerald-500"
            />

            <h2
              id={id}
              className="text-base font-extrabold sm:text-lg"
            >
              {title}
            </h2>
          </div>

          <button
            ref={closeRef}
            type="button"
            disabled={!canClose}
            onClick={onClose}
            aria-label="Oynani yopish"
            className="
              rounded-xl p-2
              text-slate-500
              transition-colors
              hover:bg-slate-100
              disabled:opacity-40
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-cyan-500
              dark:text-slate-300
              dark:hover:bg-white/10
            "
          >
            <X size={19} />
          </button>
        </header>

        <div className="p-5 sm:p-6">
          {children}
        </div>
      </motion.section>
    </motion.div>
  );
}

// =========================================================
// LIVE ORNAMENT PREVIEW
// =========================================================

function OrnamentPreview({
  ornamentType,
  wish,
  isPublic,
}) {
  const info = getOrnamentInfo(
    ornamentType
  );

  const Icon = info.Icon;

  return (
    <div
      className="
        relative overflow-hidden
        rounded-2xl border
        border-emerald-400/20
        bg-gradient-to-br
        from-[#071b2d]
        via-[#103c3b]
        to-[#06231f]
        px-5 py-7
        text-center text-white
      "
    >
      <div
        className="
          pointer-events-none absolute
          left-1/2 top-3
          h-32 w-32 -translate-x-1/2
          rounded-full bg-emerald-400/15
          blur-3xl
        "
      />

      <div
        className="
          relative mx-auto mb-4
          flex h-20 w-20
          items-center justify-center
          rounded-full border-2
          border-white/35
          shadow-[0_0_35px_rgba(52,211,153,.22),inset_-8px_-10px_17px_rgba(0,0,0,.3)]
        "
        style={{
          background: `
            radial-gradient(
              circle at 28% 20%,
              rgba(255,255,255,.45),
              transparent 40%
            ),
            linear-gradient(
              145deg,
              #145a50,
              #092c35
            )
          `,
        }}
      >
        <Icon
          size={38}
          strokeWidth={1.8}
          color={info.color}
          aria-hidden="true"
        />
      </div>

      <p className="text-xs font-bold tracking-[0.2em] text-emerald-200">
        FSOCIETY • 2027
      </p>

      <h3 className="mt-1 text-lg font-extrabold">
        {info.label}
      </h3>

      <p
        className="
          mx-auto mt-4
          max-w-sm whitespace-pre-wrap
          break-words text-sm
          leading-7 text-slate-100
        "
      >
        “{wish || "Yangi yil tilagingiz..."}”
      </p>

      <div
        className="
          mt-5 inline-flex
          items-center gap-1.5
          rounded-full
          bg-white/10 px-3 py-1.5
          text-xs text-emerald-100
        "
      >
        {isPublic ? (
          <Eye size={14} />
        ) : (
          <LockKeyhole size={14} />
        )}

        {isPublic
          ? "Ommaviy tilak"
          : "Shaxsiy tilak"}
      </div>
    </div>
  );
}

// =========================================================
// ORNAMENT FORM
// =========================================================

function OrnamentForm({
  ornament = null,
  saving = false,
  error = "",
  onClose,
  onSubmit,
}) {
  const isEdit = Boolean(ornament);

  const [ornamentType, setOrnamentType] =
    useState(
      ornament?.ornament_type || "gold_star"
    );

  const [wish, setWish] = useState(
    ornament?.wish || ""
  );

  const [isPublic, setIsPublic] =
    useState(
      ornament?.is_public ?? true
    );

  const [step, setStep] =
    useState("edit");

  const cleanedWish = wish.trim();

  const canSubmit =
    cleanedWish.length > 0 &&
    cleanedWish.length <= 500;

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !canSubmit ||
      saving ||
      step !== "preview"
    ) {
      return;
    }

    onSubmit({
      ornament_type: ornamentType,
      wish: cleanedWish,
      is_public: isPublic,
    });
  };

  return (
    <CommunityTreeDialog
      title={
        isEdit
          ? "Bezagimni tahrirlash"
          : "Archaga bezak osish"
      }
      onClose={onClose}
      canClose={!saving}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* STEP INDICATOR */}

        <div
          className="
            flex items-center gap-2
            text-xs font-semibold
          "
        >
          <span
            className={
              step === "edit"
                ? "text-emerald-600 dark:text-emerald-300"
                : "text-slate-400"
            }
          >
            01. Bezak tanlash
          </span>

          <span className="text-slate-400">
            /
          </span>

          <span
            className={
              step === "preview"
                ? "text-emerald-600 dark:text-emerald-300"
                : "text-slate-400"
            }
          >
            02. Tasdiqlash
          </span>
        </div>

        {step === "edit" ? (
          <>
            <p
              className="
                text-sm leading-6
                text-slate-600
                dark:text-slate-300
              "
            >
              O‘zingizga yoqqan bezakni
              tanlang va 2027-yil uchun
              samimiy tilak qoldiring.
            </p>

            {/* ORNAMENT SELECTION */}

            <fieldset>
              <legend className="mb-3 text-sm font-bold">
                Bezakni tanlang
              </legend>

              <div
                className="
                  grid grid-cols-4 gap-2
                  sm:grid-cols-7
                "
              >
                {ORNAMENT_TYPES.map(
                  (item) => {
                    const Icon = item.Icon;

                    const selected =
                      ornamentType === item.value;

                    return (
                      <button
                        key={item.value}
                        type="button"
                        title={item.label}
                        aria-label={item.label}
                        aria-pressed={selected}
                        onClick={() =>
                          setOrnamentType(
                            item.value
                          )
                        }
                        className={`
                          relative flex aspect-square
                          items-center justify-center
                          rounded-xl border
                          bg-gradient-to-br
                          transition-all duration-150
                          focus-visible:outline-none
                          focus-visible:ring-2
                          focus-visible:ring-cyan-500
                          motion-reduce:transition-none
                          ${
                            selected
                              ? "border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500"
                              : "border-slate-200 from-slate-50 to-white hover:border-emerald-400 dark:border-white/10 dark:from-white/10 dark:to-white/5"
                          }
                        `}
                      >
                        <Icon
                          size={23}
                          color={item.color}
                          aria-hidden="true"
                        />

                        {selected && (
                          <span
                            className="
                              absolute -right-1 -top-1
                              rounded-full bg-emerald-500
                              p-0.5 text-white
                            "
                          >
                            <Check size={11} />
                          </span>
                        )}
                      </button>
                    );
                  }
                )}
              </div>

              <p
                className="
                  mt-2 text-xs text-slate-500
                  dark:text-slate-400
                "
              >
                Tanlangan:{" "}
                <strong>
                  {
                    getOrnamentInfo(
                      ornamentType
                    ).label
                  }
                </strong>
              </p>
            </fieldset>

            {/* WISH */}

            <label className="block">
              <span className="mb-2 block text-sm font-bold">
                2027-yil uchun tilagim
              </span>

              <textarea
                rows={4}
                required
                maxLength={500}
                value={wish}
                onChange={(event) =>
                  setWish(
                    event.target.value
                      .slice(0, 500)
                  )
                }
                placeholder="2027-yilda barchaga..."
                className="
                  w-full resize-y
                  rounded-2xl
                  border border-slate-200
                  bg-slate-50 px-4 py-3
                  text-sm leading-6
                  outline-none
                  focus:border-emerald-500
                  focus:ring-2
                  focus:ring-emerald-500/15
                  dark:border-white/15
                  dark:bg-slate-900/70
                "
              />

              <span
                className="
                  mt-1 block text-right
                  text-xs tabular-nums
                  text-slate-500
                "
              >
                {wish.length}/500
              </span>
            </label>

            {/* PRIVACY */}

            <label
              className="
                flex cursor-pointer
                items-start gap-3
                rounded-xl
                bg-slate-100 p-3
                dark:bg-white/5
              "
            >
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(event) =>
                  setIsPublic(
                    event.target.checked
                  )
                }
                className="
                  mt-1 h-4 w-4
                  accent-emerald-600
                "
              />

              <span className="text-sm">
                <strong>
                  Tilagim boshqalarga ko‘rinsin
                </strong>

                <span
                  className="
                    mt-1 block text-xs
                    leading-5 text-slate-500
                    dark:text-slate-400
                  "
                >
                  Belgini olib tashlasangiz,
                  tilak va bezak faqat
                  sizga ko‘rinadi.
                </span>
              </span>
            </label>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={() =>
                setStep("preview")
              }
              className="
                flex w-full
                items-center justify-center
                gap-2 rounded-2xl
                bg-emerald-600
                px-5 py-3.5
                font-bold text-white
                transition-colors
                hover:bg-emerald-500
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <Eye size={18} />
              Oldindan ko‘rish
            </button>
          </>
        ) : (
          <>
            {/* PREVIEW */}

            <OrnamentPreview
              ornamentType={ornamentType}
              wish={cleanedWish}
              isPublic={isPublic}
            />

            <div
              className="
                flex items-start gap-2
                rounded-xl
                bg-amber-500/10
                p-3 text-xs leading-5
                text-amber-800
                dark:text-amber-200
              "
            >
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>
                Ommaviy tilak admin
                tasdiqlagandan keyin
                boshqa foydalanuvchilarga
                ko‘rinadi.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  setStep("edit")
                }
                className="
                  flex items-center
                  justify-center gap-2
                  rounded-2xl border
                  border-slate-200
                  px-3 py-3
                  text-sm font-bold
                  transition-colors
                  hover:bg-slate-100
                  disabled:opacity-50
                  dark:border-white/15
                  dark:hover:bg-white/10
                "
              >
                <ArrowLeft size={17} />
                Tahrirlash
              </button>

              <button
                type="submit"
                disabled={
                  !canSubmit || saving
                }
                className="
                  flex items-center
                  justify-center gap-2
                  rounded-2xl
                  bg-emerald-600
                  px-3 py-3
                  text-sm font-bold
                  text-white
                  transition-colors
                  hover:bg-emerald-500
                  disabled:opacity-50
                "
              >
                {saving ? (
                  <RefreshCw
                    size={17}
                    className="
                      animate-spin
                      motion-reduce:animate-none
                    "
                  />
                ) : isEdit ? (
                  <Pencil size={17} />
                ) : (
                  <Send size={17} />
                )}

                {saving
                  ? "Saqlanmoqda..."
                  : isEdit
                    ? "Saqlash"
                    : "Archaga osish"}
              </button>
            </div>
          </>
        )}

        {/* SERVER ERROR */}

        {error && (
          <div
            role="alert"
            className="
              rounded-xl
              border border-red-500/20
              bg-red-500/10 p-3
              text-sm leading-6
              text-red-600
              dark:text-red-300
            "
          >
            {error}
          </div>
        )}
      </form>
    </CommunityTreeDialog>
  );
}

export default memo(OrnamentForm);

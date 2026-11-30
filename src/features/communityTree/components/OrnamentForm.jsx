
import React, {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  CandyCane,
  Check,
  Code2,
  Gift,
  Heart,
  LockKeyhole,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  X,
} from "lucide-react";

// =========================================================
// FSOCIETY — COMMUNITY TREE ORNAMENT FORM
// =========================================================
//
// Features:
// - Eight ornament types
// - Candy cane enabled
// - Create and edit modes
// - Public/private wishes
// - 500-character validation
// - Backend error handling
// - Duplicate submission protection
// - Dark/light mode
// - Responsive layout
//
// IMPORTANT:
// This component renders the form content.
// OrnamentFormModal.jsx handles opening the popup.
//
// =========================================================

// =========================================================
// ORNAMENT OPTIONS
// =========================================================

export const ORNAMENT_OPTIONS = Object.freeze([
  {
    value: "gold_star",
    label: "Oltin yulduz",
    description: "Yorqin orzular ramzi",
    Icon: Star,
    color: "#f5c85b",
  },
  {
    value: "red_bauble",
    label: "Qizil sharcha",
    description: "Klassik bayram bezagi",
    Icon: Sparkles,
    color: "#ff7a8d",
  },
  {
    value: "blue_bauble",
    label: "Ko‘k sharcha",
    description: "Qishki osmon jilosi",
    Icon: Sparkles,
    color: "#59c2ff",
  },
  {
    value: "snowflake",
    label: "Qor parchasi",
    description: "Har biri betakror",
    Icon: Snowflake,
    color: "#bfefff",
  },
  {
    value: "gift",
    label: "Sovg‘a qutisi",
    description: "Yaxshilik ulashish",
    Icon: Gift,
    color: "#f1c86d",
  },
  {
    value: "heart",
    label: "Yurakcha",
    description: "Samimiy tilaklar",
    Icon: Heart,
    color: "#ff7b9d",
  },
  {
    value: "code",
    label: "Kod bezagi",
    description: "Dasturchilar archasi",
    Icon: Code2,
    color: "#95f0cc",
  },
  {
    value: "candy_cane",
    label: "Bayram xo‘rozqandi",
    description: "Qizil-oq shirin tayoqcha",
    Icon: CandyCane,
    color: "#ff8585",
  },
]);

const OPTION_MAP = Object.freeze(
  Object.fromEntries(
    ORNAMENT_OPTIONS.map((option) => [
      option.value,
      option,
    ])
  )
);

const DEFAULT_TYPE = "red_bauble";
const MAX_WISH_LENGTH = 500;

// =========================================================
// ORNAMENT INFORMATION
// =========================================================

export function getOrnamentInfo(type) {
  return (
    OPTION_MAP[type] ||
    OPTION_MAP[DEFAULT_TYPE]
  );
}

// =========================================================
// DATA NORMALIZATION
// =========================================================

function unwrapOrnament(value) {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return null;
  }

  return (
    value.ornament ||
    value.my_ornament ||
    value
  );
}

function getInitialValues(source) {
  const candidate = source?.ornament_type;

  return {
    ornament_type: OPTION_MAP[candidate]
      ? candidate
      : DEFAULT_TYPE,

    wish:
      typeof source?.wish === "string"
        ? source.wish
        : "",

    is_public:
      source?.is_public !== false,
  };
}

// =========================================================
// API ERRORS
// =========================================================

function errorToString(value) {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map(errorToString)
      .filter(Boolean)
      .join(" ");
  }

  if (
    value &&
    typeof value === "object"
  ) {
    return Object.values(value)
      .map(errorToString)
      .filter(Boolean)
      .join(" ");
  }

  return "";
}

function getFormError(error) {
  const data =
    error?.response?.data ||
    error?.data;

  const fields = [
    "ornament_type",
    "wish",
    "is_public",
    "detail",
    "non_field_errors",
  ];

  if (
    data &&
    typeof data === "object"
  ) {
    for (const field of fields) {
      const text = errorToString(
        data[field]
      ).trim();

      if (text) {
        return text;
      }
    }

    const other = errorToString(
      data
    ).trim();

    if (other) {
      return other;
    }
  }

  if (
    typeof data === "string" &&
    data.trim()
  ) {
    return data.trim();
  }

  if (
    typeof error?.message === "string" &&
    error.message.trim()
  ) {
    return error.message.trim();
  }

  return (
    "Bezakni saqlab bo‘lmadi. " +
    "Qayta urinib ko‘ring."
  );
}

// =========================================================
// MAIN COMPONENT
// =========================================================

function OrnamentForm({
  mine = null,
  ornament = null,
  initialValues = null,
  initialData = null,

  onSubmit,
  onSave,
  onSuccess,
  onCancel,
  onClose,

  isSubmitting = false,
  isSaving = false,
  loading = false,
  disabled = false,
  error = "",

  enableCandyCane = true,
  supportedOrnamentTypes = null,

  className = "",
}) {
  // =====================================================
  // SOURCE
  // =====================================================

  const source = useMemo(
    () =>
      unwrapOrnament(ornament) ||
      unwrapOrnament(mine) ||
      unwrapOrnament(initialValues) ||
      unwrapOrnament(initialData),
    [
      ornament,
      mine,
      initialValues,
      initialData,
    ]
  );

  // =====================================================
  // IDS
  // =====================================================

  const wishInputId = useId();
  const ornamentGroupName = useId();

  // =====================================================
  // STATE
  // =====================================================

  const [form, setForm] = useState(
    () => getInitialValues(source)
  );

  const [
    localError,
    setLocalError,
  ] = useState("");

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const submittingRef = useRef(false);

  // =====================================================
  // MODE
  // =====================================================

  const isEditing =
    source?.id !== null &&
    source?.id !== undefined;

  const busy = Boolean(
    disabled ||
    loading ||
    isSubmitting ||
    isSaving ||
    submitting
  );

  // =====================================================
  // BACKEND CAPABILITIES
  // =====================================================

  const supportedSet = useMemo(
    () =>
      Array.isArray(
        supportedOrnamentTypes
      )
        ? new Set(
            supportedOrnamentTypes
          )
        : null,
    [supportedOrnamentTypes]
  );

  const isTypeEnabled = useCallback(
    (type) => {
      if (!OPTION_MAP[type]) {
        return false;
      }

      if (
        supportedSet &&
        !supportedSet.has(type)
      ) {
        return false;
      }

      if (
        type === "candy_cane" &&
        !enableCandyCane
      ) {
        return false;
      }

      return true;
    },
    [
      supportedSet,
      enableCandyCane,
    ]
  );

  // =====================================================
  // RESET FORM WHEN SOURCE CHANGES
  // =====================================================

  const sourceId = source?.id;
  const sourceType =
    source?.ornament_type;

  const sourceWish =
    source?.wish;

  const sourcePublic =
    source?.is_public;

  useEffect(() => {
    setForm(
      getInitialValues({
        ornament_type: sourceType,
        wish: sourceWish,
        is_public: sourcePublic,
      })
    );

    setLocalError("");
  }, [
    sourceId,
    sourceType,
    sourceWish,
    sourcePublic,
  ]);

  // =====================================================
  // DERIVED VALUES
  // =====================================================

  const trimmedWish =
    form.wish.trim();

  const remaining =
    MAX_WISH_LENGTH -
    form.wish.length;

  const selectedInfo =
    getOrnamentInfo(
      form.ornament_type
    );

  // =====================================================
  // SELECT ORNAMENT
  // =====================================================

  const selectType = (type) => {
    if (
      busy ||
      !isTypeEnabled(type)
    ) {
      return;
    }

    setForm((previous) => ({
      ...previous,
      ornament_type: type,
    }));

    setLocalError("");
  };

  // =====================================================
  // WISH HANDLER
  // =====================================================

  const changeWish = (event) => {
    const nextWish =
      event.target.value.slice(
        0,
        MAX_WISH_LENGTH
      );

    setForm((previous) => ({
      ...previous,
      wish: nextWish,
    }));

    setLocalError("");
  };

  // =====================================================
  // PRIVACY HANDLER
  // =====================================================

  const changePrivacy = (event) => {
    const nextPublic =
      event.target.checked;

    setForm((previous) => ({
      ...previous,
      is_public: nextPublic,
    }));

    setLocalError("");
  };

  // =====================================================
  // SUBMIT
  // =====================================================

  const submit = async (event) => {
    event.preventDefault();

    if (
      busy ||
      submittingRef.current
    ) {
      return;
    }

    if (
      !isTypeEnabled(
        form.ornament_type
      )
    ) {
      setLocalError(
        "Tanlangan bezak turiga hozir " +
        "ruxsat berilmagan."
      );

      return;
    }

    if (!trimmedWish) {
      setLocalError(
        "2027-yil uchun tilagingizni yozing."
      );

      return;
    }

    if (
      trimmedWish.length >
      MAX_WISH_LENGTH
    ) {
      setLocalError(
        `Tilak ${MAX_WISH_LENGTH} ` +
        "belgidan oshmasligi kerak."
      );

      return;
    }

    const save =
      typeof onSubmit === "function"
        ? onSubmit
        : onSave;

    if (
      typeof save !== "function"
    ) {
      setLocalError(
        "Saqlash funksiyasi ulanmagan. " +
        "Sahifa bilan form bog‘lanmagan."
      );

      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setLocalError("");

    try {
      const result = await save({
        ornament_type:
          form.ornament_type,

        wish: trimmedWish,

        is_public:
          form.is_public,
      });

      if (
        result === false ||
        result?.success === false ||
        result?.ok === false
      ) {
        throw new Error(
          result?.message ||
          "Bezak saqlanmadi. " +
          "Qayta urinib ko‘ring."
        );
      }

      if (
        typeof onSuccess === "function"
      ) {
        await onSuccess(result);
      }
    } catch (err) {
      setLocalError(
        getFormError(err)
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <form
      onSubmit={submit}
      noValidate
      className={`
        w-full min-w-0 space-y-6
        text-slate-900
        dark:text-slate-100
        ${className}
      `}
    >
      {/* ===============================================
          HEADER
      =============================================== */}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p
            className="
              flex items-center gap-2
              text-xs font-black uppercase
              tracking-[.15em]
              text-emerald-700
              dark:text-emerald-300
            "
          >
            <Sparkles
              size={15}
              aria-hidden="true"
            />

            FSOCIETY · 2027
          </p>

          <h2
            className="
              mt-2 text-xl font-black
              sm:text-2xl
            "
          >
            {isEditing
              ? "Bezagimni tahrirlash"
              : "Archaga bezak osish"}
          </h2>

          <p
            className="
              mt-2 text-sm leading-6
              text-slate-600
              dark:text-slate-300
            "
          >
            O‘yinchoqni tanlang, yangi yil
            tilagingizni yozing va kimlar
            o‘qishini belgilang.
          </p>
        </div>

        {typeof onClose === "function" && (
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Oynani yopish"
            className="
              shrink-0 rounded-xl
              border border-slate-200
              p-2 text-slate-600
              hover:bg-slate-100
              disabled:opacity-50
              dark:border-white/10
              dark:text-slate-300
              dark:hover:bg-white/10
            "
          >
            <X
              size={19}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {/* ===============================================
          ORNAMENT SELECTION
      =============================================== */}

      <fieldset disabled={busy}>
        <legend
          className="
            mb-3 text-sm font-extrabold
          "
        >
          1. Bezakni tanlang
        </legend>

        <div
          className="
            grid grid-cols-2
            gap-2 sm:grid-cols-4
          "
        >
          {ORNAMENT_OPTIONS.map(
            (option) => {
              const Icon = option.Icon;

              const active =
                form.ornament_type ===
                option.value;

              const available =
                isTypeEnabled(
                  option.value
                );

              return (
                <label
                  key={option.value}
                  title={
                    available
                      ? option.description
                      : "Bu bezak hali yoqilmagan"
                  }
                  className={`
                    relative block min-w-0
                    ${
                      available
                        ? "cursor-pointer"
                        : "cursor-not-allowed opacity-45"
                    }
                  `}
                >
                  <input
                    type="radio"
                    name={ornamentGroupName}
                    value={option.value}
                    checked={active}
                    onChange={() =>
                      selectType(
                        option.value
                      )
                    }
                    disabled={
                      busy || !available
                    }
                    aria-label={option.label}
                    className="peer sr-only"
                  />

                  <span
                    className={`
                      relative flex
                      min-h-[112px]
                      flex-col items-center
                      justify-center gap-2
                      rounded-2xl border
                      px-2 py-3 text-center
                      transition-colors
                      peer-focus-visible:ring-2
                      peer-focus-visible:ring-amber-400

                      ${
                        active
                          ? "border-amber-400 bg-amber-100/70 dark:bg-amber-300/15"
                          : "border-slate-200 bg-slate-50 hover:border-emerald-300 dark:border-white/10 dark:bg-white/5"
                      }
                    `}
                  >
                    {active && (
                      <Check
                        size={14}
                        aria-hidden="true"
                        className="
                          absolute right-2
                          top-2
                          text-emerald-600
                          dark:text-emerald-300
                        "
                      />
                    )}

                    <Icon
                      size={29}
                      color={option.color}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />

                    <span
                      className="
                        text-xs font-bold
                        leading-4
                      "
                    >
                      {option.label}
                    </span>

                    {!available && (
                      <span
                        className="
                          text-[10px]
                          text-amber-700
                          dark:text-amber-300
                        "
                      >
                        Tez orada
                      </span>
                    )}
                  </span>
                </label>
              );
            }
          )}
        </div>

        <p
          className="
            mt-3 text-xs
            text-slate-500
            dark:text-slate-400
          "
        >
          Tanlangan bezak:{" "}
          <strong
            className="
              text-slate-800
              dark:text-slate-200
            "
          >
            {selectedInfo.label}
          </strong>
        </p>
      </fieldset>

      {/* ===============================================
          WISH
      =============================================== */}

      <div>
        <label
          htmlFor={wishInputId}
          className="
            mb-2 block
            text-sm font-extrabold
          "
        >
          2. 2027-yil uchun tilagingiz
        </label>

        <textarea
          id={wishInputId}
          value={form.wish}
          onChange={changeWish}
          disabled={busy}
          maxLength={MAX_WISH_LENGTH}
          rows={5}
          required
          placeholder="2027-yilda qanday orzungiz amalga oshishini istaysiz?"
          className="
            block w-full resize-y
            rounded-2xl border
            border-slate-200
            bg-white px-4 py-3
            text-sm leading-6
            text-slate-900
            outline-none
            placeholder:text-slate-400
            focus:border-emerald-500
            focus:ring-2
            focus:ring-emerald-400/20
            disabled:opacity-50
            dark:border-white/15
            dark:bg-[#0d2431]
            dark:text-white
          "
        />

        <p
          className="
            mt-1 text-right
            text-xs tabular-nums
            text-slate-500
            dark:text-slate-400
          "
          aria-live="polite"
        >
          {remaining} belgi qoldi
        </p>
      </div>

      {/* ===============================================
          PRIVACY
      =============================================== */}

      <div
        className="
          rounded-2xl border
          border-slate-200
          bg-slate-50 p-4
          dark:border-white/10
          dark:bg-white/5
        "
      >
        <p className="text-sm font-extrabold">
          3. Tilak maxfiyligi
        </p>

        <label
          className="
            mt-3 flex cursor-pointer
            items-start gap-3
          "
        >
          <input
            type="checkbox"
            checked={form.is_public}
            onChange={changePrivacy}
            disabled={busy}
            className="
              mt-1 h-4 w-4
              accent-emerald-600
            "
          />

          <span className="min-w-0">
            <span
              className="
                block text-sm font-bold
              "
            >
              Tilagimni hamma o‘qiy olsin
            </span>

            <span
              className="
                mt-1 block
                text-xs leading-5
                text-slate-600
                dark:text-slate-300
              "
            >
              {form.is_public
                ? "Tasdiqlangach bezagingiz ham, tilagingiz ham hammaga ko‘rinadi."
                : "Tasdiqlangach faqat bezagingiz va profilingiz ko‘rinadi. Tilak matni maxfiy qoladi."}
            </span>
          </span>
        </label>

        {!form.is_public && (
          <div
            className="
              mt-3 flex items-center gap-2
              rounded-xl border
              border-amber-300/25
              bg-amber-300/10
              px-3 py-2 text-xs
              font-medium text-amber-800
              dark:text-amber-200
            "
          >
            <LockKeyhole
              size={15}
              aria-hidden="true"
            />

            Bezak ko‘rinadi, tilak yashiriladi.
          </div>
        )}
      </div>

      {/* ===============================================
          MODERATION NOTICE
      =============================================== */}

      <p
        className="
          flex items-start gap-2
          text-xs leading-5
          text-slate-500
          dark:text-slate-400
        "
      >
        <ShieldCheck
          size={17}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />

        <span>
          Yuborilgan bezak moderatsiyadan
          o‘tganidan keyin ommaga ko‘rinadi.
          Tahrir qilsangiz, qayta moderatsiyaga
          yuboriladi.
        </span>
      </p>

      {/* ===============================================
          ERROR
      =============================================== */}

      {(localError || error) && (
        <p
          role="alert"
          className="
            rounded-xl border
            border-rose-400/30
            bg-rose-400/10
            px-4 py-3
            text-sm font-semibold
            text-rose-700
            dark:text-rose-200
          "
        >
          {localError || error}
        </p>
      )}

      {/* ===============================================
          ACTIONS
      =============================================== */}

      <div
        className="
          flex flex-wrap justify-end
          gap-3 border-t
          border-slate-200 pt-4
          dark:border-white/10
        "
      >
        {typeof (onCancel || onClose) ===
          "function" && (
          <button
            type="button"
            onClick={
              onCancel || onClose
            }
            disabled={busy}
            className="
              min-h-11 rounded-xl
              border border-slate-200
              px-5 py-2
              text-sm font-bold
              hover:bg-slate-100
              disabled:opacity-50
              dark:border-white/15
              dark:hover:bg-white/10
            "
          >
            Bekor qilish
          </button>
        )}

        <button
          type="submit"
          disabled={
            busy ||
            !isTypeEnabled(
              form.ornament_type
            ) ||
            !trimmedWish
          }
          className="
            inline-flex min-h-11
            items-center justify-center
            gap-2 rounded-xl
            bg-gradient-to-r
            from-amber-200
            to-amber-400
            px-5 py-2
            text-sm font-black
            text-[#183024]
            hover:from-amber-100
            disabled:cursor-not-allowed
            disabled:opacity-45
          "
        >
          {submitting ||
          isSaving ||
          isSubmitting
            ? "Saqlanmoqda..."
            : isEditing
              ? "O‘zgarishlarni saqlash"
              : "Archaga bezak osish"}
        </button>
      </div>
    </form>
  );
}

export default memo(OrnamentForm);

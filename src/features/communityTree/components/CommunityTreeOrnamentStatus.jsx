
import React, { memo } from "react";

import {
  CheckCircle2,
  Clock3,
  EyeOff,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

// =========================================================
// FSOCIETY — COMMUNITY TREE ORNAMENT STATUS
// =========================================================
//
// Features:
// - Pending / approved / hidden states
// - Compact responsive status
// - Manual status refresh
// - Dark / light mode
// - Reduced-motion support
// - Only shown when owner ornament exists
//
// No private wish information is rendered.
//
// =========================================================

const STATUS_CONFIG = {
  pending: {
    Icon: Clock3,
    title: "Moderatsiyada",
    description: "Admin tekshiruvini kutmoqda",
    className:
      "border-amber-400/35 " +
      "bg-amber-400/10 " +
      "text-amber-800 " +
      "dark:text-amber-200",
    dotClass: "bg-amber-400",
  },

  approved: {
    Icon: CheckCircle2,
    title: "Tasdiqlangan",
    description: "Bezak archada ko‘rinmoqda",
    className:
      "border-emerald-400/35 " +
      "bg-emerald-400/10 " +
      "text-emerald-800 " +
      "dark:text-emerald-200",
    dotClass: "bg-emerald-400",
  },

  hidden: {
    Icon: EyeOff,
    title: "Yashirilgan",
    description: "Bezak moderatsiyadan o‘tmadi",
    className:
      "border-rose-400/35 " +
      "bg-rose-400/10 " +
      "text-rose-800 " +
      "dark:text-rose-200",
    dotClass: "bg-rose-400",
  },
};

function CommunityTreeOrnamentStatus({
  ornament = null,
  onRefresh,
  refreshing = false,
  className = "",
}) {
  if (!ornament) {
    return null;
  }

  const status =
    ornament.moderation_status || "pending";

  const config =
    STATUS_CONFIG[status] ||
    STATUS_CONFIG.pending;

  const Icon = config.Icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        inline-flex max-w-full
        flex-wrap items-center
        gap-2 rounded-2xl
        border px-3 py-2.5
        backdrop-blur-xl
        shadow-sm
        ${config.className}
        ${className}
      `}
    >
      <span
        aria-hidden="true"
        className="relative shrink-0"
      >
        <Icon
          size={18}
          strokeWidth={2}
        />

        <span
          className={`
            absolute -right-1 -top-1
            h-2 w-2 rounded-full
            ${config.dotClass}
            ${
              status === "pending"
                ? "animate-pulse motion-reduce:animate-none"
                : ""
            }
          `}
        />
      </span>

      <span className="min-w-0">
        <span
          className="
            block text-xs
            font-extrabold
          "
        >
          {config.title}
        </span>

        <span
          className="
            mt-0.5 hidden
            text-[10px] font-medium
            opacity-80 sm:block
          "
        >
          {config.description}
        </span>
      </span>

      {typeof onRefresh === "function" && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          title="Bezak holatini yangilash"
          aria-label="Bezak holatini yangilash"
          className="
            ml-1 grid h-8 w-8
            shrink-0 place-items-center
            rounded-xl border
            border-current/15
            bg-white/10
            transition-colors
            hover:bg-white/20
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-current
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <RefreshCw
            size={14}
            aria-hidden="true"
            className={
              refreshing
                ? "animate-spin motion-reduce:animate-none"
                : ""
            }
          />
        </button>
      )}
    </div>
  );
}

export default memo(
  CommunityTreeOrnamentStatus
);

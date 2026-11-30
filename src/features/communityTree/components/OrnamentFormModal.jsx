
import React, {
  memo,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  createPortal,
} from "react-dom";

import {
  Sparkles,
} from "lucide-react";

import OrnamentForm from "./OrnamentForm";

// =========================================================
// FSOCIETY — COMMUNITY TREE ORNAMENT MODAL
// =========================================================
//
// Supports:
//
// - Standalone opening button
// - Controlled isOpen/open props
// - React Portal
// - Escape to close
// - Outside click to close
// - Body scroll lock
// - Focus restoration
// - Mobile-friendly scrolling
// - Create/edit callbacks
// - Close after successful submit
//
// =========================================================

function OrnamentFormModal({
  isOpen,
  open,
  onOpenChange,
  onClose,
  onCancel,
  onSubmit,
  onSave,
  onSuccess,

  showTrigger,
  triggerLabel = "Archaga bezak osish",
  triggerClassName = "",

  closeOnSuccess = true,

  ...formProps
}) {
  // =====================================================
  // STATE
  // =====================================================

  const [
    internalOpen,
    setInternalOpen,
  ] = useState(false);

  const dialogRef = useRef(null);

  const restoreFocusRef = useRef(null);

  const dialogId = useId();

  // =====================================================
  // CONTROLLED / UNCONTROLLED MODE
  // =====================================================

  const controlled =
    typeof isOpen === "boolean" ||
    typeof open === "boolean";

  const visible = controlled
    ? typeof isOpen === "boolean"
      ? isOpen
      : open
    : internalOpen;

  const displayTrigger =
    typeof showTrigger === "boolean"
      ? showTrigger
      : !controlled;

  // =====================================================
  // OPEN
  // =====================================================

  const requestOpen = useCallback(() => {
    if (
      typeof document !== "undefined"
    ) {
      restoreFocusRef.current =
        document.activeElement;
    }

    if (!controlled) {
      setInternalOpen(true);
    }

    onOpenChange?.(true);
  }, [
    controlled,
    onOpenChange,
  ]);

  // =====================================================
  // CLOSE
  // =====================================================

  const requestClose = useCallback(() => {
    if (!controlled) {
      setInternalOpen(false);
    }

    onOpenChange?.(false);

    onClose?.();
  }, [
    controlled,
    onOpenChange,
    onClose,
  ]);

  const cancel = useCallback(() => {
    onCancel?.();

    requestClose();
  }, [
    onCancel,
    requestClose,
  ]);

  // =====================================================
  // SCROLL LOCK + KEYBOARD
  // =====================================================

  useEffect(() => {
    if (
      !visible ||
      typeof document === "undefined"
    ) {
      return undefined;
    }

    const previousOverflow =
      document.body.style.overflow;

    const previouslyFocused =
      restoreFocusRef.current ||
      document.activeElement;

    document.body.style.overflow =
      "hidden";

    dialogRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();

        event.stopPropagation();

        requestClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (
        previouslyFocused &&
        typeof previouslyFocused.focus ===
          "function"
      ) {
        previouslyFocused.focus();
      }
    };
  }, [
    visible,
    requestClose,
  ]);

  // =====================================================
  // SAVE
  // =====================================================

  const handleSubmit = async (payload) => {
    const save =
      typeof onSubmit === "function"
        ? onSubmit
        : onSave;

    if (
      typeof save !== "function"
    ) {
      throw new Error(
        "Saqlash funksiyasi ulanmagan. " +
        "onSubmit yoki onSave kerak."
      );
    }

    const result = await save(payload);

    if (
      result === false ||
      result?.success === false ||
      result?.ok === false
    ) {
      throw new Error(
        result?.message ||
        "Bezak saqlanmadi. Qayta urinib ko‘ring."
      );
    }

    if (
      typeof onSuccess === "function"
    ) {
      await onSuccess(result);
    }

    if (closeOnSuccess) {
      requestClose();
    }

    return result;
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <>
      {/* ===============================================
          OPENING BUTTON
      =============================================== */}

      {displayTrigger && (
        <button
          type="button"
          onClick={requestOpen}
          className={`
            inline-flex min-h-11
            items-center justify-center
            gap-2 rounded-2xl

            border border-amber-300/40

            bg-gradient-to-r
            from-amber-200
            to-amber-400

            px-5 py-3
            text-sm font-black
            text-[#183024]

            shadow-lg
            transition

            hover:-translate-y-0.5
            hover:shadow-xl

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-amber-500

            ${triggerClassName}
          `}
        >
          <Sparkles
            size={18}
            aria-hidden="true"
          />

          {triggerLabel}
        </button>
      )}

      {/* ===============================================
          MODAL PORTAL
      =============================================== */}

      {visible &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="
              fixed inset-0 z-[9999]

              flex items-center
              justify-center

              overflow-y-auto
              bg-slate-950/75

              p-3 backdrop-blur-md
              sm:p-6
            "
            onMouseDown={(event) => {
              if (
                event.target ===
                event.currentTarget
              ) {
                requestClose();
              }
            }}
          >
            <section
              ref={dialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby={dialogId}
              className="
                my-auto w-full
                max-w-3xl

                overflow-y-auto
                rounded-3xl

                border border-white/15

                bg-white p-5

                shadow-2xl
                outline-none

                dark:bg-[#0b1c28]

                sm:p-7
              "
              style={{
                maxHeight:
                  "min(92dvh, 900px)",
              }}
            >
              <span
                id={dialogId}
                className="sr-only"
              >
                Community Tree bezagini yaratish
                yoki tahrirlash
              </span>

              <OrnamentForm
                {...formProps}
                onSubmit={handleSubmit}
                onCancel={cancel}
                onClose={requestClose}
                enableCandyCane={
                  formProps.enableCandyCane ??
                  true
                }
              />
            </section>
          </div>,
          document.body
        )}
    </>
  );
}

export default memo(OrnamentFormModal);

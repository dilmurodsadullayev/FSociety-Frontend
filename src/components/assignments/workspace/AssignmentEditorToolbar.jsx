import React, {
    memo,
    useEffect,
    useId,
    useState,
} from "react";

import {
    Check,
    Code2,
    Copy,
    FileCode2,
    Hash,
    Lock,
    Map,
    Maximize2,
    Minimize2,
    Minus,
    Plus,
    RotateCcw,
    Settings2,
    WrapText,
    X,
} from "lucide-react";

import {
    getPreviewLanguageInfo,
} from "../detail/AssignmentCodePreview";

import {
    ASSIGNMENT_EDITOR_LIMITS,

    DEFAULT_ASSIGNMENT_EDITOR_SETTINGS,

    normalizeAssignmentEditorSettings,
} from "./AssignmentCodeEditor";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT EDITOR TOOLBAR
// =========================================================
//
// Features:
//
// - Active source file
// - Programming language
// - Unsaved draft indicator
// - Read-only indicator
// - Font size controls
// - Clipboard support
// - Editor settings
// - Minimap toggle
// - Word wrapping toggle
// - Line number toggle
// - Indentation settings
// - Reset editor settings
// - Focus Mode
// - Responsive design
// - Dark and light mode
//
// All editor settings are controlled by the parent.
//
// No API requests.
// No Redux mutations.
//
// =========================================================


// =========================================================
// CONFIGURATION
// =========================================================

const {
    MIN_FONT_SIZE,

    MAX_FONT_SIZE,

    TAB_SIZES,
} = ASSIGNMENT_EDITOR_LIMITS;


// =========================================================
// SHARED STYLES
// =========================================================

const TOOLBAR_CLASS = `
    relative min-w-0 shrink-0

    border-b border-slate-200

    bg-slate-50

    dark:border-[#263244]

    dark:bg-[#151e2c]
`;

const ICON_BUTTON_CLASS = `
    inline-flex h-8 w-8

    shrink-0 items-center justify-center

    rounded-md

    text-slate-500

    transition-colors duration-150

    hover:bg-slate-200/70

    hover:text-slate-900

    disabled:cursor-not-allowed

    disabled:opacity-40

    dark:text-slate-400

    dark:hover:bg-white/[0.07]

    dark:hover:text-cyan-300

    focus-visible:outline-none

    focus-visible:ring-2

    focus-visible:ring-cyan-500

    motion-reduce:transition-none
`;


// =========================================================
// TOOLBAR ICON BUTTON
// =========================================================

const ToolbarIconButton = memo(
    function ToolbarIconButton({
        Icon,

        label,

        onClick,

        disabled = false,

        active = false,

        expanded,

        controls,

        className = "",
    }) {

        return (
            <button
                type="button"

                aria-label={label}

                title={label}

                aria-expanded={expanded}

                aria-controls={controls}

                disabled={disabled}

                onClick={onClick}

                className={`
                    ${ICON_BUTTON_CLASS}

                    ${
                        active
                            ? `
                                bg-cyan-100

                                !text-cyan-700

                                dark:bg-cyan-500/10

                                dark:!text-cyan-400
                            `
                            : ""
                    }

                    ${className}
                `}
            >
                <Icon
                    size={16}

                    strokeWidth={1.8}

                    aria-hidden="true"
                />

            </button>
        );
    }
);


// =========================================================
// TOOLBAR DIVIDER
// =========================================================

const ToolbarDivider = memo(
    function ToolbarDivider() {
        return (
            <span
                aria-hidden="true"

                className="
                    mx-1 h-5 w-px

                    shrink-0

                    bg-slate-200

                    dark:bg-[#344256]
                "
            />
        );
    }
);


// =========================================================
// IDE WINDOW INDICATORS
// =========================================================

const WindowIndicators = memo(
    function WindowIndicators() {
        return (
            <div
                aria-hidden="true"

                className="
                    hidden shrink-0

                    items-center gap-1

                    xl:flex
                "
            >
                <span className="h-2 w-2 rounded-full bg-red-400" />

                <span className="h-2 w-2 rounded-full bg-amber-400" />

                <span className="h-2 w-2 rounded-full bg-emerald-400" />

                <ToolbarDivider />

            </div>
        );
    }
);


// =========================================================
// ACTIVE FILE TAB
// =========================================================

const ActiveFileTab = memo(
    function ActiveFileTab({
        filename,

        dirty,

        readOnly,
    }) {
        return (
            <div
                className="
                    inline-flex min-w-0

                    items-center gap-2

                    rounded-md border

                    border-slate-200

                    bg-white

                    px-2.5 py-1.5

                    dark:border-[#344256]

                    dark:bg-[#111925]
                "
            >

                {/* =====================================
                    FILE ICON
                ===================================== */}

                <FileCode2
                    size={16}

                    strokeWidth={1.8}

                    aria-hidden="true"

                    className="
                        shrink-0

                        text-amber-600

                        dark:text-amber-400
                    "
                />


                {/* =====================================
                    FILE NAME
                ===================================== */}

                <span
                    title={filename}

                    className="
                        min-w-0 truncate

                        font-mono text-xs

                        font-medium

                        text-slate-800

                        dark:text-slate-100
                    "
                >
                    {filename}
                </span>


                {/* =====================================
                    UNSAVED CHANGES
                ===================================== */}

                {dirty && (
                    <span
                        role="img"

                        aria-label="Saqlanmagan o‘zgarishlar"

                        title="Saqlanmagan o‘zgarishlar"

                        className="
                            h-2 w-2

                            shrink-0 rounded-full

                            bg-amber-400

                            shadow-[0_0_8px_rgba(251,191,36,0.25)]
                        "
                    />
                )}


                {/* =====================================
                    READ-ONLY INDICATOR
                ===================================== */}

                {readOnly && (
                    <span
                        title="Faqat o‘qish uchun"

                        className="
                            inline-flex shrink-0

                            items-center gap-1

                            text-slate-400

                            dark:text-slate-500
                        "
                    >
                        <Lock
                            size={12}

                            strokeWidth={1.8}

                            aria-hidden="true"
                        />

                        <span className="sr-only">
                            Faqat o‘qish uchun
                        </span>

                    </span>
                )}

            </div>
        );
    }
);


// =========================================================
// FONT SIZE CONTROLS
// =========================================================

const FontSizeControls = memo(
    function FontSizeControls({
        fontSize,

        disabled,

        onChange,
    }) {
        return (
            <div
                role="group"

                aria-label="Editor shrift o‘lchami"

                className="
                    flex shrink-0

                    items-center gap-0.5
                "
            >

                {/* Decrease font size */}

                <ToolbarIconButton
                    Icon={Minus}

                    label="Shriftni kichraytirish"

                    disabled={
                        disabled ||
                        fontSize <= MIN_FONT_SIZE
                    }

                    onClick={() =>
                        onChange(
                            Math.max(
                                MIN_FONT_SIZE,

                                fontSize - 1
                            )
                        )
                    }
                />


                {/* Current font size */}

                <span
                    aria-live="polite"

                    title={`${fontSize}px`}

                    className="
                        min-w-[22px]

                        text-center

                        font-mono text-[11px]

                        font-semibold

                        tabular-nums

                        text-slate-600

                        dark:text-slate-300
                    "
                >
                    {fontSize}
                </span>


                {/* Increase font size */}

                <ToolbarIconButton
                    Icon={Plus}

                    label="Shriftni kattalashtirish"

                    disabled={
                        disabled ||
                        fontSize >= MAX_FONT_SIZE
                    }

                    onClick={() =>
                        onChange(
                            Math.min(
                                MAX_FONT_SIZE,

                                fontSize + 1
                            )
                        )
                    }
                />

            </div>
        );
    }
);


// =========================================================
// SETTINGS TOGGLE SWITCH
// =========================================================

const SettingSwitch = memo(
    function SettingSwitch({
        checked,

        label,

        disabled = false,

        onChange,
    }) {
        return (
            <button
                type="button"

                role="switch"

                aria-label={label}

                aria-checked={checked}

                disabled={disabled}

                onClick={() =>
                    onChange(!checked)
                }

                className={`
                    relative inline-flex

                    h-5 w-9 shrink-0

                    items-center

                    rounded-full border

                    transition-colors duration-150

                    disabled:cursor-not-allowed

                    disabled:opacity-40

                    focus-visible:outline-none

                    focus-visible:ring-2

                    focus-visible:ring-cyan-500

                    motion-reduce:transition-none

                    ${
                        checked
                            ? `
                                border-cyan-600

                                bg-cyan-600
                            `
                            : `
                                border-slate-300

                                bg-slate-200

                                dark:border-[#344256]

                                dark:bg-[#263244]
                            `
                    }
                `}
            >

                <span
                    aria-hidden="true"

                    className={`
                        pointer-events-none absolute

                        left-0.5

                        h-3.5 w-3.5

                        rounded-full

                        bg-white shadow-sm

                        transition-transform duration-150

                        motion-reduce:transition-none

                        ${
                            checked
                                ? "translate-x-4"
                                : "translate-x-0"
                        }
                    `}
                />

            </button>
        );
    }
);


// =========================================================
// SETTINGS ROW
// =========================================================

const SettingRow = memo(
    function SettingRow({
        Icon,

        label,

        description,

        checked,

        disabled,

        onChange,
    }) {
        return (
            <div
                className="
                    flex min-w-0

                    items-center justify-between gap-3

                    rounded-lg border

                    border-slate-200/80

                    bg-white

                    p-2.5

                    dark:border-[#263244]

                    dark:bg-[#111925]
                "
            >

                {/* Setting description */}

                <div
                    className="
                        flex min-w-0

                        items-start gap-2.5
                    "
                >

                    <div
                        className="
                            flex h-8 w-8

                            shrink-0 items-center

                            justify-center

                            rounded-md

                            bg-slate-100

                            text-slate-500

                            dark:bg-white/[0.04]

                            dark:text-cyan-400
                        "
                    >
                        <Icon
                            size={16}

                            strokeWidth={1.8}

                            aria-hidden="true"
                        />
                    </div>

                    <div className="min-w-0">

                        <p
                            className="
                                text-xs font-semibold

                                text-slate-800

                                dark:text-slate-200
                            "
                        >
                            {label}
                        </p>

                        <p
                            className="
                                mt-0.5

                                text-[10px]

                                leading-relaxed

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            {description}
                        </p>

                    </div>

                </div>


                {/* Toggle */}

                <SettingSwitch
                    checked={checked}

                    label={label}

                    disabled={disabled}

                    onChange={onChange}
                />

            </div>
        );
    }
);


// =========================================================
// TAB SIZE SELECTOR
// =========================================================

const TabSizeSelector = memo(
    function TabSizeSelector({
        value,

        disabled,

        onChange,
    }) {
        return (
            <div
                className="
                    flex flex-wrap

                    items-center justify-between gap-3

                    rounded-lg border

                    border-slate-200/80

                    bg-white

                    p-2.5

                    dark:border-[#263244]

                    dark:bg-[#111925]
                "
            >

                {/* Setting information */}

                <div className="flex items-center gap-2.5">

                    <div
                        className="
                            flex h-8 w-8

                            shrink-0 items-center

                            justify-center

                            rounded-md

                            bg-slate-100

                            text-slate-500

                            dark:bg-white/[0.04]

                            dark:text-cyan-400
                        "
                    >
                        <Code2
                            size={16}

                            aria-hidden="true"
                        />
                    </div>

                    <div>

                        <p
                            className="
                                text-xs font-semibold

                                text-slate-800

                                dark:text-slate-200
                            "
                        >
                            Indentation
                        </p>

                        <p
                            className="
                                mt-0.5 text-[10px]

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            Tab uchun bo‘sh joylar
                        </p>

                    </div>

                </div>


                {/* Available tab sizes */}

                <div
                    role="group"

                    aria-label="Tab o‘lchami"

                    className="
                        flex items-center gap-1

                        rounded-lg border

                        border-slate-200

                        bg-slate-50

                        p-1

                        dark:border-[#263244]

                        dark:bg-[#0b111b]
                    "
                >

                    {TAB_SIZES.map((size) => (
                        <button
                            key={size}

                            type="button"

                            aria-pressed={value === size}

                            aria-label={`${size} ta bo‘sh joy`}

                            disabled={disabled}

                            onClick={() =>
                                onChange(size)
                            }

                            className={`
                                flex h-7 min-w-[28px]

                                items-center justify-center

                                rounded-md

                                px-2

                                font-mono text-[11px]

                                font-semibold

                                transition-colors duration-150

                                disabled:opacity-40

                                focus-visible:outline-none

                                focus-visible:ring-2

                                focus-visible:ring-cyan-500

                                motion-reduce:transition-none

                                ${
                                    value === size
                                        ? `
                                            bg-cyan-100

                                            text-cyan-700

                                            dark:bg-cyan-500/15

                                            dark:text-cyan-300
                                        `
                                        : `
                                            text-slate-500

                                            hover:bg-slate-200

                                            dark:text-slate-400

                                            dark:hover:bg-white/[0.06]
                                        `
                                }
                            `}
                        >
                            {size}
                        </button>
                    ))}

                </div>

            </div>
        );
    }
);


// =========================================================
// EDITOR SETTINGS PANEL
// =========================================================
//
// Expanded inside the toolbar instead of using an
// absolutely positioned dropdown.
//
// This prevents the settings from being clipped by
// the editor panel's overflow-hidden container.
//
// =========================================================

function EditorSettingsPanel({
    id,

    settings,

    disabled,

    onChange,

    onReset,

    onClose,
}) {
    return (
        <section
            id={id}

            aria-label="Kod muharriri sozlamalari"

            className="
                space-y-3

                border-t border-slate-200

                bg-slate-100/60

                p-3

                dark:border-[#263244]

                dark:bg-[#0d1520]
            "
        >

            {/* =========================================
                SETTINGS HEADER
            ========================================= */}

            <div
                className="
                    flex min-w-0

                    items-center justify-between gap-2
                "
            >

                <div className="flex items-center gap-2">

                    <Settings2
                        size={17}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="
                            text-cyan-600

                            dark:text-cyan-400
                        "
                    />

                    <div>

                        <h2
                            className="
                                text-sm font-bold

                                text-slate-900

                                dark:text-slate-100
                            "
                        >
                            Editor Settings
                        </h2>

                        <p
                            className="
                                mt-0.5 text-[10px]

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            Ish muhitingizni sozlang
                        </p>

                    </div>

                </div>

                <ToolbarIconButton
                    Icon={X}

                    label="Sozlamalarni yopish"

                    onClick={onClose}
                />

            </div>


            {/* =========================================
                EDITOR TOGGLES
            ========================================= */}

            <div
                className="
                    grid grid-cols-1 gap-2

                    2xl:grid-cols-2
                "
            >

                <SettingRow
                    Icon={Map}

                    label="Minimap"

                    description="Kodning kichik xaritasi"

                    checked={settings.minimap}

                    disabled={disabled}

                    onChange={(value) =>
                        onChange(
                            "minimap",

                            value
                        )
                    }
                />

                <SettingRow
                    Icon={WrapText}

                    label="Word wrap"

                    description="Uzun qatorlarni ekranga moslash"

                    checked={settings.wordWrap}

                    disabled={disabled}

                    onChange={(value) =>
                        onChange(
                            "wordWrap",

                            value
                        )
                    }
                />

                <SettingRow
                    Icon={Hash}

                    label="Qator raqamlari"

                    description="Kod qatorlarini raqamlash"

                    checked={settings.lineNumbers}

                    disabled={disabled}

                    onChange={(value) =>
                        onChange(
                            "lineNumbers",

                            value
                        )
                    }
                />

                <TabSizeSelector
                    value={settings.tabSize}

                    disabled={disabled}

                    onChange={(value) =>
                        onChange(
                            "tabSize",

                            value
                        )
                    }
                />

            </div>


            {/* =========================================
                RESET SETTINGS
            ========================================= */}

            <div
                className="
                    flex flex-wrap

                    items-center justify-between gap-2
                "
            >

                <p
                    className="
                        text-[10px]

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    Sozlamalar kodni o‘zgartirmaydi.
                </p>

                <button
                    type="button"

                    disabled={disabled}

                    onClick={onReset}

                    className="
                        inline-flex min-h-[32px]

                        items-center justify-center gap-1.5

                        rounded-md border

                        border-slate-200

                        bg-white

                        px-2.5 py-1.5

                        text-[11px] font-medium

                        text-slate-600

                        transition-colors duration-150

                        hover:border-cyan-300

                        hover:text-cyan-700

                        disabled:cursor-not-allowed

                        disabled:opacity-40

                        dark:border-[#344256]

                        dark:bg-[#151e2c]

                        dark:text-slate-300

                        dark:hover:text-cyan-400

                        focus-visible:outline-none

                        focus-visible:ring-2

                        focus-visible:ring-cyan-500
                    "
                >
                    <RotateCcw
                        size={13}

                        aria-hidden="true"
                    />

                    Standart sozlamalar

                </button>

            </div>

        </section>
    );
}


// =========================================================
// MAIN ASSIGNMENT EDITOR TOOLBAR
// =========================================================
//
// Props:
//
// language:
//     Assignment programming language.
//
// filename:
//     Optional custom source file name.
//
// code:
//     Current student source code.
//
// dirty:
//     Indicates unsaved draft changes.
//
// readOnly:
//     Indicates read-only workspace.
//
// settings:
//     Controlled editor settings.
//
// onSettingsChange:
//     Receives complete updated settings object.
//
// focusMode:
//     Current Focus Mode state.
//
// onToggleFocus:
//     Toggle Focus Mode callback.
//
// =========================================================

function AssignmentEditorToolbar({
    language = "",

    filename = "",

    code = "",

    dirty = false,

    readOnly = false,

    settings,

    onSettingsChange,

    focusMode = false,

    onToggleFocus,

    className = "",
}) {

    // =====================================================
    // COMPONENT STATE
    // =====================================================

    const settingsId = useId();

    const [settingsOpen, setSettingsOpen] =
        useState(false);

    const [copyStatus, setCopyStatus] =
        useState("idle");


    // =====================================================
    // LANGUAGE AND FILE INFORMATION
    // =====================================================

    const languageInfo =
        getPreviewLanguageInfo(language);

    const activeFilename =
        typeof filename === "string" &&
        filename.trim()
            ? filename.trim()
            : languageInfo.id === "output"
                ? "solution.txt"
                : languageInfo.filename;


    // =====================================================
    // NORMALIZE EDITOR SETTINGS
    // =====================================================

    const editorSettings =
        normalizeAssignmentEditorSettings(
            settings
        );

    const settingsDisabled =
        typeof onSettingsChange !== "function";


    // =====================================================
    // UPDATE ONE SETTING
    // =====================================================

    const handleSettingChange = (
        key,

        value
    ) => {
        if (
            settingsDisabled ||

            !Object.prototype.hasOwnProperty.call(
                DEFAULT_ASSIGNMENT_EDITOR_SETTINGS,

                key
            )
        ) {
            return;
        }

        const nextSettings =
            normalizeAssignmentEditorSettings({
                ...editorSettings,

                [key]: value,
            });

        onSettingsChange(
            nextSettings
        );
    };


    // =====================================================
    // RESET EDITOR SETTINGS
    // =====================================================

    const handleResetSettings = () => {
        if (settingsDisabled) {
            return;
        }

        onSettingsChange({
            ...DEFAULT_ASSIGNMENT_EDITOR_SETTINGS,
        });
    };


    // =====================================================
    // COPY SOURCE
    // =====================================================

    const handleCopy = async () => {
        if (typeof code !== "string") {
            return;
        }

        try {
            if (
                typeof navigator.clipboard?.writeText
                    !== "function"
            ) {
                throw new Error(
                    "Clipboard unavailable"
                );
            }

            await navigator.clipboard.writeText(
                code
            );

            setCopyStatus("success");

        } catch {
            setCopyStatus("error");
        }
    };


    // =====================================================
    // RESET COPY FEEDBACK
    // =====================================================

    useEffect(() => {
        setCopyStatus("idle");

    }, [code]);

    useEffect(() => {
        if (copyStatus === "idle") {
            return undefined;
        }

        const timeout = window.setTimeout(
            () => setCopyStatus("idle"),

            2500
        );

        return () => {
            window.clearTimeout(timeout);
        };

    }, [copyStatus]);


    // =====================================================
    // SETTINGS KEYBOARD CONTROL
    // =====================================================

    const handleKeyDown = (event) => {
        if (
            event.key === "Escape" &&
            settingsOpen
        ) {
            event.preventDefault();

            event.stopPropagation();

            setSettingsOpen(false);
        }
    };


    // =====================================================
    // TOOLBAR RENDER
    // =====================================================

    return (
        <div
            onKeyDown={handleKeyDown}

            className={`
                ${TOOLBAR_CLASS}

                ${className}
            `}
        >

            {/* =========================================
                MAIN TOOLBAR
            ========================================= */}

            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center justify-between gap-2

                    px-2.5 py-2

                    sm:px-3
                "
            >

                {/* =====================================
                    LEFT — ACTIVE FILE
                ===================================== */}

                <div
                    className="
                        flex min-w-0 flex-1

                        items-center gap-2
                    "
                >

                    <WindowIndicators />

                    <ActiveFileTab
                        filename={activeFilename}

                        dirty={dirty}

                        readOnly={readOnly}
                    />

                    <span
                        className="
                            hidden min-w-0

                            truncate

                            text-[10px]

                            text-slate-500

                            dark:text-slate-400

                            2xl:block
                        "
                    >
                        {languageInfo.label}
                    </span>

                </div>


                {/* =====================================
                    RIGHT — EDITOR CONTROLS
                ===================================== */}

                <div
                    role="group"

                    aria-label="Kod muharriri boshqaruvi"

                    className="
                        flex flex-wrap

                        items-center gap-0.5
                    "
                >

                    {/* Font size */}

                    <FontSizeControls
                        fontSize={
                            editorSettings.fontSize
                        }

                        disabled={
                            settingsDisabled
                        }

                        onChange={(value) =>
                            handleSettingChange(
                                "fontSize",

                                value
                            )
                        }
                    />

                    <ToolbarDivider />


                    {/* Copy code */}

                    <ToolbarIconButton
                        Icon={
                            copyStatus === "success"
                                ? Check
                                : Copy
                        }

                        label={
                            copyStatus === "success"
                                ? "Kod nusxalandi"
                                : "Kodni nusxalash"
                        }

                        disabled={
                            typeof code !== "string"
                        }

                        onClick={handleCopy}

                        className={
                            copyStatus === "success"
                                ? `
                                    !text-emerald-600

                                    dark:!text-emerald-400
                                `
                                : ""
                        }
                    />


                    {/* Editor settings */}

                    <ToolbarIconButton
                        Icon={Settings2}

                        label="Editor sozlamalari"

                        expanded={settingsOpen}

                        controls={
                            settingsOpen
                                ? settingsId
                                : undefined
                        }

                        active={settingsOpen}

                        disabled={
                            settingsDisabled
                        }

                        onClick={() =>
                            setSettingsOpen(
                                (current) => !current
                            )
                        }
                    />


                    {/* Focus Mode */}

                    {typeof onToggleFocus === "function" && (
                        <>
                            <ToolbarDivider />

                            <ToolbarIconButton
                                Icon={
                                    focusMode
                                        ? Minimize2
                                        : Maximize2
                                }

                                label={
                                    focusMode
                                        ? "Focus Mode'dan chiqish"
                                        : "Focus Mode'ni yoqish"
                                }

                                active={focusMode}

                                onClick={onToggleFocus}
                            />
                        </>
                    )}

                </div>

            </div>


            {/* =========================================
                COPY FEEDBACK
            ========================================= */}

            <span
                role="status"

                className="sr-only"
            >
                {copyStatus === "success"
                    ? "Kod nusxalandi."
                    : ""}
            </span>

            {copyStatus === "error" && (
                <p
                    role="alert"

                    className="
                        border-t border-red-200

                        bg-red-50

                        px-3 py-2

                        text-xs

                        text-red-700

                        dark:border-red-500/15

                        dark:bg-red-500/[0.06]

                        dark:text-red-400
                    "
                >
                    Kodni nusxalab bo‘lmadi.
                    Uni muharrirdan qo‘lda nusxalang.
                </p>
            )}


            {/* =========================================
                EXPANDED EDITOR SETTINGS
            ========================================= */}

            {settingsOpen && (
                <EditorSettingsPanel
                    id={settingsId}

                    settings={editorSettings}

                    disabled={settingsDisabled}

                    onChange={handleSettingChange}

                    onReset={handleResetSettings}

                    onClose={() =>
                        setSettingsOpen(false)
                    }
                />
            )}

        </div>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentEditorToolbar);

// src/components/assignments/mentor/assignments/form/MentorAssignmentNotificationFields.jsx

import React, {
    memo,
    useId,
} from "react";

import {
    AlertCircle,
    Bell,
    BellOff,
    BellRing,
    CalendarClock,
    Coins,
    GraduationCap,
    Info,
    Send,
    ShieldCheck,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT NOTIFICATION FIELDS
// =========================================================
//
// Responsibilities:
//
// - Website notification settings
// - Telegram notification settings
// - Independent channel controls
// - Notification preview
// - Backend validation errors
// - Controlled form state
// - Responsive design
// - Dark / light mode
//
// This component does not send notifications.
//
// =========================================================


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0 rounded-2xl border

    border-slate-200/90
    bg-white/95

    p-3 shadow-sm

    sm:p-5

    dark:border-white/[0.08]
    dark:bg-[#101720]/95
`;


// =========================================================
// NOTIFICATION CHANNELS
// =========================================================

const NOTIFICATION_CHANNELS = [
    {
        name: "notify_website",

        icon: Bell,

        title: "FSociety bildirishnomasi",

        description:
            "Saytdagi bildirishnomalar bo‘limi " +
            "orqali o‘quvchilarni xabardor qilish.",

        iconClass: `
            bg-violet-50
            text-violet-700

            dark:bg-violet-400/10
            dark:text-violet-300
        `,
    },

    {
        name: "notify_telegram",

        icon: Send,

        title: "Telegram bildirishnomasi",

        description:
            "Telegram hisobini bog‘lagan o‘quvchilarga " +
            "bot orqali xabar yuborish sozlamasi.",

        iconClass: `
            bg-sky-50
            text-sky-700

            dark:bg-sky-400/10
            dark:text-sky-300
        `,
    },
];


// =========================================================
// HELPERS
// =========================================================

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";


const getFieldError = (error) => {

    if (typeof error === "string") {
        return error;
    }

    if (Array.isArray(error)) {
        return error
            .map(getFieldError)
            .filter(Boolean)
            .join(" ");
    }

    if (typeof error?.message === "string") {
        return error.message;
    }

    return "";
};


const DIFFICULTY_LABELS = Object.freeze({
    easy: "Oson",
    medium: "O‘rta",
    hard: "Qiyin",
});


const getDifficultyLabel = (value) => {

    if (
        Object.prototype.hasOwnProperty.call(
            DIFFICULTY_LABELS,
            value
        )
    ) {
        return DIFFICULTY_LABELS[value];
    }

    return "Belgilanmagan";
};


const getReward = (value) => {

    if (
        value === "" ||
        value === null ||
        value === undefined
    ) {
        return 0;
    }

    const reward = Number(value);

    return (
        Number.isSafeInteger(reward) &&
        reward >= 0
    )
        ? reward
        : 0;
};


const dateFormatter = new Intl.DateTimeFormat(
    "uz-UZ",
    {
        timeZone: "Asia/Tashkent",

        day: "2-digit",
        month: "long",
        year: "numeric",

        hour: "2-digit",
        minute: "2-digit",

        hourCycle: "h23",
    }
);


const formatDeadline = (value) => {

    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return "";
    }

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return "";
    }

    return dateFormatter.format(date);
};


// =========================================================
// NOTIFICATION SWITCH
// =========================================================

const NotificationSwitch = memo(
    function NotificationSwitch({

        channel,

        checked = false,
        disabled = false,

        error = "",

        onChange,

    }) {

        const switchId = useId();

        const Icon = channel.icon;

        return (
            <div
                className={`
                    rounded-xl border p-3

                    transition-colors

                    motion-reduce:transition-none

                    ${
                        error
                            ? `
                                border-rose-400/60
                            `
                            : checked
                                ? `
                                    border-cyan-200
                                    dark:border-cyan-400/20
                                `
                                : `
                                    border-slate-200
                                    dark:border-white/[0.08]
                                `
                    }

                    ${
                        checked
                            ? `
                                bg-cyan-50/40
                                dark:bg-cyan-400/[0.035]
                            `
                            : `
                                bg-slate-50/60
                                dark:bg-white/[0.025]
                            `
                    }
                `}
            >

                <div className="flex items-center gap-3">

                    {/* CHANNEL ICON */}

                    <div
                        className={`
                            flex h-11 w-11 shrink-0

                            items-center justify-center

                            rounded-xl

                            ${channel.iconClass}
                        `}
                    >
                        <Icon
                            size={20}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>


                    {/* CHANNEL DESCRIPTION */}

                    <div className="min-w-0 flex-1">

                        <p
                            id={`${switchId}-label`}

                            className="
                                text-xs font-bold

                                text-slate-800

                                dark:text-slate-100
                            "
                        >
                            {channel.title}
                        </p>

                        <p
                            id={`${switchId}-description`}

                            className="
                                mt-1

                                text-[11px]
                                leading-relaxed

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            {channel.description}
                        </p>

                        <span
                            className={`
                                mt-2 inline-flex

                                items-center gap-1.5

                                text-[10px] font-semibold

                                ${
                                    checked
                                        ? `
                                            text-emerald-600
                                            dark:text-emerald-400
                                        `
                                        : "text-slate-400"
                                }
                            `}
                        >

                            <span
                                className={`
                                    h-1.5 w-1.5 rounded-full

                                    ${
                                        checked
                                            ? "bg-emerald-500"
                                            : "bg-slate-400"
                                    }
                                `}
                            />

                            {
                                checked
                                    ? "Yoqilgan"
                                    : "O‘chirilgan"
                            }

                        </span>

                    </div>


                    {/* TOGGLE BUTTON */}

                    <button
                        type="button"
                        role="switch"

                        aria-checked={checked}

                        aria-labelledby={
                            `${switchId}-label`
                        }

                        aria-describedby={
                            error
                                ? `${switchId}-description ${switchId}-error`
                                : `${switchId}-description`
                        }

                        aria-invalid={
                            Boolean(error)
                        }

                        disabled={disabled}

                        onClick={() =>
                            onChange?.(
                                channel.name,
                                !checked
                            )
                        }

                        className={`
                            relative inline-flex

                            h-6 w-11 shrink-0

                            items-center rounded-full

                            transition-colors

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500
                            focus-visible:ring-offset-2

                            disabled:cursor-not-allowed
                            disabled:opacity-50

                            dark:focus-visible:ring-offset-[#101720]

                            motion-reduce:transition-none

                            ${
                                checked
                                    ? "bg-cyan-600"
                                    : `
                                        bg-slate-300
                                        dark:bg-slate-700
                                    `
                            }
                        `}
                    >

                        <span
                            className={`
                                inline-block

                                h-[18px] w-[18px]

                                rounded-full
                                bg-white shadow-sm

                                transition-transform

                                motion-reduce:transition-none

                                ${
                                    checked
                                        ? "translate-x-[23px]"
                                        : "translate-x-[3px]"
                                }
                            `}
                        />

                    </button>

                </div>


                {/* FIELD ERROR */}

                {
                    error && (
                        <div
                            id={`${switchId}-error`}

                            role="alert"

                            className="
                                mt-2 flex items-start gap-2

                                text-[11px]
                                leading-relaxed

                                text-rose-600

                                dark:text-rose-400
                            "
                        >

                            <AlertCircle
                                size={14}

                                className="mt-0.5 shrink-0"
                            />

                            {error}

                        </div>
                    )
                }

            </div>
        );
    }
);


// =========================================================
// NOTIFICATION PREVIEW
// =========================================================

const NotificationPreview = memo(
    function NotificationPreview({

        values = {},

        websiteEnabled = false,
        telegramEnabled = false,

    }) {

        const title =
            normalizeText(values?.title) ||
            "Topshiriq sarlavhasi";

        const summary =
            normalizeText(values?.summary);

        const difficulty =
            getDifficultyLabel(
                values?.difficulty
            );

        const reward =
            getReward(values?.reward_coins);

        const deadline =
            formatDeadline(values?.deadline);


        return (
            <section
                className="
                    mt-5 min-w-0

                    rounded-xl border

                    border-slate-200

                    bg-slate-50/70

                    p-3

                    sm:p-4

                    dark:border-white/[0.08]
                    dark:bg-white/[0.025]
                "
            >

                {/* PREVIEW LABEL */}

                <div
                    className="
                        mb-3 flex flex-wrap

                        items-center justify-between

                        gap-2
                    "
                >

                    <h3
                        className="
                            text-xs font-semibold

                            text-slate-700

                            dark:text-slate-200
                        "
                    >
                        Bildirishnoma namunasi
                    </h3>

                    <span
                        className="
                            rounded-md

                            bg-cyan-100

                            px-2 py-1

                            font-mono text-[9px]
                            font-semibold

                            text-cyan-700

                            dark:bg-cyan-400/10
                            dark:text-cyan-300
                        "
                    >
                        PREVIEW
                    </span>

                </div>


                {/* ACTIVE CHANNELS */}

                <div className="mb-3 flex flex-wrap gap-2">

                    {
                        websiteEnabled && (
                            <span
                                className="
                                    inline-flex items-center gap-1.5

                                    rounded-md

                                    bg-violet-100

                                    px-2 py-1

                                    text-[10px] font-medium

                                    text-violet-700

                                    dark:bg-violet-400/10
                                    dark:text-violet-300
                                "
                            >

                                <Bell size={12}/>

                                FSociety

                            </span>
                        )
                    }

                    {
                        telegramEnabled && (
                            <span
                                className="
                                    inline-flex items-center gap-1.5

                                    rounded-md

                                    bg-sky-100

                                    px-2 py-1

                                    text-[10px] font-medium

                                    text-sky-700

                                    dark:bg-sky-400/10
                                    dark:text-sky-300
                                "
                            >

                                <Send size={12}/>

                                Telegram

                            </span>
                        )
                    }

                </div>


                {/* NOTIFICATION CARD */}

                <div
                    className="
                        min-w-0 overflow-hidden

                        rounded-xl border

                        border-slate-200

                        bg-white

                        p-3

                        shadow-sm

                        dark:border-white/[0.08]
                        dark:bg-[#151e29]
                    "
                >

                    <div className="flex items-center gap-2.5">

                        <div
                            className="
                                flex h-10 w-10 shrink-0

                                items-center justify-center

                                rounded-xl

                                bg-cyan-50

                                text-cyan-700

                                dark:bg-cyan-400/10
                                dark:text-cyan-300
                            "
                        >
                            <GraduationCap size={21}/>
                        </div>

                        <div className="min-w-0 flex-1">

                            <p
                                className="
                                    text-xs font-bold

                                    text-slate-800

                                    dark:text-slate-100
                                "
                            >
                                FSociety — Code Lab
                            </p>

                            <p
                                className="
                                    mt-0.5 text-[10px]

                                    text-slate-400
                                "
                            >
                                Yangi topshiriq
                            </p>

                        </div>

                    </div>

                    <div className="mt-4 space-y-2">

                        <p
                            className="
                                text-sm font-bold

                                text-slate-900

                                dark:text-white
                            "
                        >
                            🚀 Yangi topshiriq!
                        </p>

                        <p
                            className="
                                break-words

                                text-xs font-semibold

                                text-slate-800

                                dark:text-slate-200
                            "
                        >
                            {title}
                        </p>

                        {
                            summary && (
                                <p
                                    className="
                                        line-clamp-3 break-words

                                        text-xs leading-relaxed

                                        text-slate-500

                                        dark:text-slate-400
                                    "
                                >
                                    {summary}
                                </p>
                            )
                        }

                    </div>


                    {/* METADATA */}

                    <div
                        className="
                            mt-3 flex flex-wrap

                            items-center gap-2
                        "
                    >

                        <span
                            className="
                                rounded-md

                                bg-slate-100

                                px-2 py-1

                                text-[10px] font-semibold

                                text-slate-600

                                dark:bg-white/[0.05]
                                dark:text-slate-300
                            "
                        >
                            {difficulty}
                        </span>

                        <span
                            className="
                                inline-flex items-center gap-1.5

                                rounded-md

                                bg-amber-50

                                px-2 py-1

                                text-[10px] font-semibold

                                text-amber-700

                                dark:bg-amber-400/10
                                dark:text-amber-300
                            "
                        >

                            <Coins size={13}/>

                            {reward.toLocaleString("uz-UZ")} FCoin

                        </span>

                    </div>

                    {
                        deadline && (
                            <div
                                className="
                                    mt-3 flex items-start gap-2

                                    text-[11px]

                                    text-slate-500

                                    dark:text-slate-400
                                "
                            >

                                <CalendarClock
                                    size={15}

                                    className="shrink-0"
                                />

                                <span>
                                    Muddat: {deadline}
                                </span>

                            </div>
                        )
                    }


                    {/* DECORATIVE ACTION PREVIEW */}

                    <div
                        className="
                            mt-4 flex min-h-[36px]

                            items-center justify-center

                            rounded-lg border

                            border-cyan-200

                            bg-cyan-50

                            text-xs font-semibold

                            text-cyan-700

                            dark:border-cyan-400/15
                            dark:bg-cyan-400/10
                            dark:text-cyan-300
                        "
                    >
                        Topshiriqni ko‘rish
                    </div>

                </div>

                <p
                    className="
                        mt-3

                        text-[10px]
                        leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    Bu taxminiy ko‘rinish. Haqiqiy xabar
                    matni backend bildirishnoma xizmati
                    tomonidan shakllantiriladi.
                </p>

            </section>
        );
    }
);


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentNotificationFields = memo(
    function MentorAssignmentNotificationFields({

        values = {},
        errors = {},

        onFieldChange,

        disabled = false,

    }) {

        const fieldId = useId();

        const isDisabled =
            disabled ||
            typeof onFieldChange !== "function";


        // Model defaults are true.

        const websiteEnabled =
            values?.notify_website !== false;

        const telegramEnabled =
            values?.notify_telegram !== false;


        const activeChannelsCount =
            Number(websiteEnabled) +
            Number(telegramEnabled);


        const handleChange = (name, checked) => {

            if (isDisabled) {
                return;
            }

            if (
                name !== "notify_website" &&
                name !== "notify_telegram"
            ) {
                return;
            }

            onFieldChange(
                name,
                Boolean(checked)
            );
        };


        return (
            <section
                className={PANEL_CLASS}

                aria-labelledby={`${fieldId}-title`}
            >

                {/* HEADER */}

                <div
                    className="
                        flex flex-wrap

                        items-start justify-between

                        gap-3
                    "
                >

                    <div className="flex min-w-0 items-start gap-3">

                        <div
                            className="
                                flex h-11 w-11 shrink-0

                                items-center justify-center

                                rounded-xl

                                bg-violet-50
                                text-violet-700

                                dark:bg-violet-400/10
                                dark:text-violet-300
                            "
                        >

                            <BellRing
                                size={21}
                                strokeWidth={1.8}
                            />

                        </div>

                        <div className="min-w-0">

                            <h2
                                id={`${fieldId}-title`}

                                className="
                                    text-sm font-bold

                                    text-slate-900

                                    sm:text-base

                                    dark:text-white
                                "
                            >
                                Bildirishnoma sozlamalari
                            </h2>

                            <p
                                className="
                                    mt-1 text-xs

                                    leading-relaxed

                                    text-slate-500

                                    dark:text-slate-400
                                "
                            >
                                O‘quvchilarni yangi topshiriqdan
                                xabardor qilish kanallarini tanlang.
                            </p>

                        </div>

                    </div>

                    <span
                        aria-live="polite"

                        className="
                            rounded-lg

                            bg-slate-100

                            px-2.5 py-1.5

                            text-[10px] font-semibold

                            text-slate-600

                            dark:bg-white/[0.05]
                            dark:text-slate-400
                        "
                    >
                        {activeChannelsCount} / 2 kanal
                    </span>

                </div>


                {/* CHANNEL SETTINGS */}

                <div className="mt-5 space-y-3">

                    {
                        NOTIFICATION_CHANNELS.map(
                            (channel) => (
                                <NotificationSwitch
                                    key={channel.name}

                                    channel={channel}

                                    checked={
                                        channel.name === "notify_website"
                                            ? websiteEnabled
                                            : telegramEnabled
                                    }

                                    disabled={isDisabled}

                                    error={
                                        getFieldError(
                                            errors?.[channel.name]
                                        )
                                    }

                                    onChange={handleChange}
                                />
                            )
                        )
                    }

                </div>


                {/* PREVIEW */}

                {
                    activeChannelsCount > 0
                        ? (
                            <NotificationPreview
                                values={values}

                                websiteEnabled={websiteEnabled}

                                telegramEnabled={telegramEnabled}
                            />
                        )
                        : (
                            <div
                                className="
                                    mt-4 flex items-start gap-3

                                    rounded-xl border

                                    border-slate-200

                                    bg-slate-50

                                    p-3

                                    dark:border-white/[0.08]
                                    dark:bg-white/[0.025]
                                "
                            >

                                <BellOff
                                    size={19}

                                    className="
                                        mt-0.5 shrink-0

                                        text-slate-400
                                    "
                                />

                                <div>

                                    <p
                                        className="
                                            text-xs font-semibold

                                            text-slate-700

                                            dark:text-slate-300
                                        "
                                    >
                                        Bildirishnomalar o‘chirilgan
                                    </p>

                                    <p
                                        className="
                                            mt-1

                                            text-[11px]
                                            leading-relaxed

                                            text-slate-500

                                            dark:text-slate-400
                                        "
                                    >
                                        Bu sozlama topshiriqni e’lon
                                        qilishga to‘sqinlik qilmaydi.
                                        Faqat bildirishnoma kanallari
                                        o‘chiriladi.
                                    </p>

                                </div>

                            </div>
                        )
                }


                {/* TELEGRAM INFORMATION */}

                {
                    telegramEnabled && (
                        <div
                            className="
                                mt-4 flex items-start gap-2

                                rounded-xl border

                                border-sky-100

                                bg-sky-50/60

                                p-3

                                dark:border-sky-400/10
                                dark:bg-sky-400/[0.035]
                            "
                        >

                            <Info
                                size={16}

                                className="
                                    mt-0.5 shrink-0

                                    text-sky-600

                                    dark:text-sky-400
                                "
                            />

                            <p
                                className="
                                    text-[11px]
                                    leading-relaxed

                                    text-sky-700

                                    dark:text-sky-300
                                "
                            >
                                Telegram orqali xabar olish uchun
                                o‘quvchining FSociety hisobi botga
                                bog‘langan bo‘lishi kerak.
                            </p>

                        </div>
                    )
                }


                {/* SECURITY INFORMATION */}

                <div
                    className="
                        mt-4 flex items-start gap-2

                        text-[11px]
                        leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >

                    <ShieldCheck
                        size={15}

                        className="
                            mt-0.5 shrink-0

                            text-emerald-500
                        "
                    />

                    <p>
                        Ushbu forma xabarlarni mustaqil
                        yubormaydi. Bildirishnomalar
                        topshiriq auditoriyasi va backend
                        ruxsatlari asosida boshqariladi.
                    </p>

                </div>

            </section>
        );
    }
);


export default MentorAssignmentNotificationFields;

// src/components/fcoin/fcoinConfig.js

import {
    BadgeCheck,
    BookOpen,
    Bot,
    Bug,
    CheckCircle2,
    Crown,
    Gift,
    GraduationCap,
    Heart,
    Lightbulb,
    Lock,
    Megaphone,
    MessageCircleMore,
    MessageSquareText,
    Palette,
    PenLine,
    Rocket,
    ShieldCheck,
    Star,
    ThumbsUp,
    Trophy,
    UploadCloud,
    Zap,
} from "lucide-react";

// =========================================================
// FSOCIETY — FCOIN CONFIGURATION
// =========================================================

export const FCOIN_INFO = Object.freeze({
    name: "FCoin",
    symbol: "FC",

    title: "FCoin Economy Center",

    description:
        "FCoin — FSociety ichidagi motivatsion aktiv. " +
        "Bilimingiz, faolligingiz va hamjamiyatga qo‘shgan " +
        "hissangiz uchun mukofot oling.",

    notice:
        "FCoin haqiqiy pul yoki kriptovalyuta emas. " +
        "U FSociety platformasi ichida foydalaniladi.",
});

// =========================================================
// INTERNAL ROUTES
// =========================================================

export const FCOIN_ROUTES = Object.freeze({
    HOME: "/fcoin",
    LEGACY_HISTORY: "/fcoin-history",

    FRAME_SHOP: "/frames/shop",
    MY_FRAMES: "/frames/my",

    PROJECTS: "/projects",
    PROBLEMS: "/problems",
    ASSIGNMENTS: "/assignments",
    FEEDBACK: "/feedback",
    EVENTS: "/events",
});

// =========================================================
// FIXED REWARD AMOUNTS
//
// Source: Backend coins/reward_coin.py
// Keep frontend values synchronized with backend.
// =========================================================

export const FCOIN_REWARDS = Object.freeze({
    PROJECT_UPLOAD: 100,

    BEST_SOLUTION: 50,

    POST_UPLOAD: 20,

    PROJECT_STAR_GIVER: 5,
    PROJECT_STAR_OWNER: 10,

    PROBLEM_UPLOAD: 5,
    PROBLEM_RESPONSE: 5,
    PROBLEM_RESPONSE_STAR: 2,

    POST_COMMENT: 2,

    ROADMAP_LIKE: 5,

    COMMENT_ADMIN_LIKE: 10,

    DAILY_LOGIN: 1,

    FEEDBACK: Object.freeze({
        BUG: 40,
        SUGGESTION: 25,
        PRAISE: 10,
        OTHER: 10,
    }),
});

// =========================================================
// REWARD CATEGORIES
// =========================================================

export const FCOIN_CATEGORY = Object.freeze({
    PROJECTS: "projects",
    PROBLEMS: "problems",
    COMMUNITY: "community",
    ACTIVITY: "activity",
    ASSIGNMENTS: "assignments",
    FEEDBACK: "feedback",
    EVENTS: "events",
});

export const FCOIN_CATEGORY_LABELS = Object.freeze({
    [FCOIN_CATEGORY.PROJECTS]: "Loyihalar",

    [FCOIN_CATEGORY.PROBLEMS]: "Muammolar va yechimlar",

    [FCOIN_CATEGORY.COMMUNITY]: "Hamjamiyat",

    [FCOIN_CATEGORY.ACTIVITY]: "Faollik",

    [FCOIN_CATEGORY.ASSIGNMENTS]: "Topshiriqlar",

    [FCOIN_CATEGORY.FEEDBACK]: "Feedback",

    [FCOIN_CATEGORY.EVENTS]: "Tadbirlar",
});

// =========================================================
// STANDARD EARNING METHODS
// =========================================================

export const FCOIN_EARN_METHODS = Object.freeze([
    {
        id: "project_upload",
        icon: Rocket,
        title: "Loyiha yuklash",
        description: "Portfolio uchun real loyiha joylang.",
        amount: FCOIN_REWARDS.PROJECT_UPLOAD,
        tone: "purple",
        category: FCOIN_CATEGORY.PROJECTS,
        to: FCOIN_ROUTES.PROJECTS,
    },
    {
        id: "best_solution",
        icon: Crown,
        title: "Eng yaxshi yechim",
        description:
            "Yechimingiz eng yaxshi javob sifatida qabul qilinsa.",
        amount: FCOIN_REWARDS.BEST_SOLUTION,
        tone: "amber",
        category: FCOIN_CATEGORY.PROBLEMS,
        to: FCOIN_ROUTES.PROBLEMS,
    },
    {
        id: "post_upload",
        icon: PenLine,
        title: "Yangi post yozish",
        description:
            "Foydali maqola yoki tajribangizni ulashing.",
        amount: FCOIN_REWARDS.POST_UPLOAD,
        tone: "emerald",
        category: FCOIN_CATEGORY.COMMUNITY,
    },
    {
        id: "project_star_owner",
        icon: Star,
        title: "Loyihaga star olish",
        description:
            "Loyihangiz boshqa foydalanuvchi tomonidan baholansa.",
        amount: FCOIN_REWARDS.PROJECT_STAR_OWNER,
        tone: "amber",
        category: FCOIN_CATEGORY.PROJECTS,
        to: FCOIN_ROUTES.PROJECTS,
    },
    {
        id: "comment_admin_like",
        icon: BadgeCheck,
        title: "Admin tomonidan izoh baholanishi",
        description:
            "Admin foydali izohingizni maxsus baholasa.",
        amount: FCOIN_REWARDS.COMMENT_ADMIN_LIKE,
        tone: "indigo",
        category: FCOIN_CATEGORY.COMMUNITY,
    },
    {
        id: "project_star_giver",
        icon: Star,
        title: "Loyihaga star berish",
        description:
            "Foydali loyihalarni qo‘llab-quvvatlang.",
        amount: FCOIN_REWARDS.PROJECT_STAR_GIVER,
        tone: "amber",
        category: FCOIN_CATEGORY.PROJECTS,
        to: FCOIN_ROUTES.PROJECTS,
    },
    {
        id: "problem_upload",
        icon: UploadCloud,
        title: "Muammo joylash",
        description:
            "Dasturlash muammolarini hamjamiyat bilan ulashing.",
        amount: FCOIN_REWARDS.PROBLEM_UPLOAD,
        tone: "blue",
        category: FCOIN_CATEGORY.PROBLEMS,
        to: FCOIN_ROUTES.PROBLEMS,
    },
    {
        id: "problem_response",
        icon: BookOpen,
        title: "Muammoga yechim yozish",
        description:
            "Boshqa dasturchilarga foydali yechim bering.",
        amount: FCOIN_REWARDS.PROBLEM_RESPONSE,
        tone: "emerald",
        category: FCOIN_CATEGORY.PROBLEMS,
        to: FCOIN_ROUTES.PROBLEMS,
    },
    {
        id: "roadmap_like",
        icon: ThumbsUp,
        title: "Roadmap like olish",
        description:
            "Roadmapingiz boshqa foydalanuvchi tomonidan yoqtirilsa.",
        amount: FCOIN_REWARDS.ROADMAP_LIKE,
        tone: "pink",
        category: FCOIN_CATEGORY.COMMUNITY,
    },
    {
        id: "problem_response_star",
        icon: Star,
        title: "Yechimga star olish",
        description:
            "Yechimingiz foydali deb baholanganda.",
        amount: FCOIN_REWARDS.PROBLEM_RESPONSE_STAR,
        tone: "amber",
        category: FCOIN_CATEGORY.PROBLEMS,
        to: FCOIN_ROUTES.PROBLEMS,
    },
    {
        id: "post_comment",
        icon: MessageCircleMore,
        title: "Postga izoh yozish",
        description:
            "Muhokamada foydali fikr bildiring.",
        amount: FCOIN_REWARDS.POST_COMMENT,
        tone: "cyan",
        category: FCOIN_CATEGORY.COMMUNITY,
    },
    {
        id: "daily_login",
        icon: Zap,
        title: "Kunlik kirish",
        description:
            "Tegishli shartlarga muvofiq kunlik kirish mukofoti.",
        amount: FCOIN_REWARDS.DAILY_LOGIN,
        tone: "blue",
        category: FCOIN_CATEGORY.ACTIVITY,
    },
]);

// =========================================================
// DYNAMIC EARNING METHODS
// =========================================================

export const FCOIN_DYNAMIC_REWARDS = Object.freeze([
    {
        id: "assignment_reward",
        icon: GraduationCap,
        title: "Topshiriq bajarish",
        description:
            "Mentor yechimingizni tasdiqlaganda, topshiriqda " +
            "belgilangan mukofotni oling.",
        amount: null,
        amountLabel: "Topshiriqqa bog‘liq",
        tone: "purple",
        category: FCOIN_CATEGORY.ASSIGNMENTS,
        to: FCOIN_ROUTES.ASSIGNMENTS,
    },
    {
        id: "problem_offered_reward",
        icon: Trophy,
        title: "Mukofotli muammoni yechish",
        description:
            "Muammo uchun belgilangan FCoin mukofotini olish imkoniyati.",
        amount: null,
        amountLabel: "O‘zgaruvchan",
        tone: "amber",
        category: FCOIN_CATEGORY.PROBLEMS,
        to: FCOIN_ROUTES.PROBLEMS,
    },
    {
        id: "seasonal_reward",
        icon: Gift,
        title: "Bayram sovg‘alari",
        description:
            "Faol tadbirlarda belgilangan shartlar asosida " +
            "maxsus mukofotlarni oling.",
        amount: null,
        amountLabel: "Tadbirga bog‘liq",
        tone: "cyan",
        category: FCOIN_CATEGORY.EVENTS,
        to: FCOIN_ROUTES.EVENTS,
    },
]);

// =========================================================
// FEEDBACK REWARDS
// =========================================================

export const FCOIN_FEEDBACK_REWARDS = Object.freeze([
    {
        id: "feedback_bug",
        icon: Bug,
        title: "Bug report",
        description:
            "Haqiqiy xatoni toping va aniq tushuntiring.",
        amount: FCOIN_REWARDS.FEEDBACK.BUG,
        tone: "rose",
        requiresApproval: true,
        to: FCOIN_ROUTES.FEEDBACK,
    },
    {
        id: "feedback_suggestion",
        icon: Lightbulb,
        title: "Foydali taklif",
        description:
            "Platformani yaxshilash uchun g‘oya yuboring.",
        amount: FCOIN_REWARDS.FEEDBACK.SUGGESTION,
        tone: "amber",
        requiresApproval: true,
        to: FCOIN_ROUTES.FEEDBACK,
    },
    {
        id: "feedback_praise",
        icon: Heart,
        title: "Ijobiy fikr",
        description:
            "Platforma haqida sifatli va asosli fikr bildiring.",
        amount: FCOIN_REWARDS.FEEDBACK.PRAISE,
        tone: "emerald",
        requiresApproval: true,
        to: FCOIN_ROUTES.FEEDBACK,
    },
    {
        id: "feedback_other",
        icon: MessageSquareText,
        title: "Boshqa feedback",
        description:
            "Platforma rivojiga yordam beradigan fikrlarni yuboring.",
        amount: FCOIN_REWARDS.FEEDBACK.OTHER,
        tone: "indigo",
        requiresApproval: true,
        to: FCOIN_ROUTES.FEEDBACK,
    },
]);

// =========================================================
// SPENDING STATUS
// =========================================================

export const FCOIN_SPEND_STATUS = Object.freeze({
    AVAILABLE: "available",
    PLANNED: "planned",
});

// =========================================================
// SPENDING METHODS
// =========================================================

export const FCOIN_SPEND_METHODS = Object.freeze([
    {
        id: "profile_frames",
        icon: BadgeCheck,
        title: "Profil ramkalari",
        description:
            "Avatar uchun maxsus ramkalarni xarid qiling.",
        priceLabel: "Narx ramkaga bog‘liq",
        status: FCOIN_SPEND_STATUS.AVAILABLE,
        tone: "purple",
        to: FCOIN_ROUTES.FRAME_SHOP,
        actionLabel: "Do‘konga o‘tish",
    },
    {
        id: "project_promotion",
        icon: Megaphone,
        title: "Loyihani reklama qilish",
        description:
            "Promotion orqali loyihangiz auditoriyasini kengaytiring.",
        priceLabel: "Tarifga bog‘liq",
        status: FCOIN_SPEND_STATUS.AVAILABLE,
        tone: "cyan",
        to: FCOIN_ROUTES.PROJECTS,
        actionLabel: "Loyihalarni ko‘rish",
    },
    {
        id: "premium_themes",
        icon: Palette,
        title: "Premium profil temalari",
        description:
            "Eksklyuziv profil dizaynlaridan foydalanish.",
        priceLabel: null,
        status: FCOIN_SPEND_STATUS.PLANNED,
        tone: "purple",
    },
    {
        id: "premium_badges",
        icon: Trophy,
        title: "Premium badge",
        description:
            "Maxsus profil nishonlarini xarid qilish.",
        priceLabel: null,
        status: FCOIN_SPEND_STATUS.PLANNED,
        tone: "amber",
    },
]);

// =========================================================
// PLATFORM RULES
// =========================================================

export const FCOIN_RULES = Object.freeze([
    {
        id: "transparency",
        icon: ShieldCheck,
        title: "Shaffoflik",
        description:
            "FCoin kirim va chiqimlari tranzaksiyalar tarixida saqlanadi.",
        tone: "emerald",
    },
    {
        id: "internal_economy",
        icon: Lock,
        title: "Ichki iqtisodiyot",
        description: FCOIN_INFO.notice,
        tone: "amber",
    },
    {
        id: "anti_spam",
        icon: Bot,
        title: "Anti-spam",
        description:
            "Spam, bot va soxta faollik orqali olingan " +
            "FCoin mukofotlari bekor qilinishi mumkin.",
        tone: "rose",
    },
    {
        id: "moderation",
        icon: CheckCircle2,
        title: "Moderatsiya",
        description:
            "Feedback mukofotlari faqat admin tasdiqlaganidan " +
            "keyin beriladi.",
        tone: "cyan",
    },
]);

// =========================================================
// ECONOMY ROADMAP
// =========================================================

export const FCOIN_ROADMAP = Object.freeze([
    {
        id: "premium_themes",
        title: "Premium profil dizaynlari",
        description:
            "Profilni shaxsiylashtirish imkoniyatlarini kengaytirish.",
    },
    {
        id: "premium_badges",
        title: "Premium badge do‘koni",
        description:
            "FCoin evaziga maxsus profil nishonlari.",
    },
]);

// =========================================================
// TRANSACTION DIRECTIONS
//
// Matches Coin.direction in backend coins/models.py.
// "all" is a frontend filter, not a transaction direction.
// =========================================================

export const FCOIN_DIRECTION = Object.freeze({
    EARN: "earn",
    SPEND: "spend",
    NEUTRAL: "neutral",
});

export const FCOIN_HISTORY_FILTER = Object.freeze({
    ALL: "all",
    EARN: FCOIN_DIRECTION.EARN,
    SPEND: FCOIN_DIRECTION.SPEND,
});

export const FCOIN_HISTORY_FILTERS = Object.freeze([
    {
        value: FCOIN_HISTORY_FILTER.ALL,
        label: "Barchasi",
    },
    {
        value: FCOIN_HISTORY_FILTER.EARN,
        label: "Kirim",
    },
    {
        value: FCOIN_HISTORY_FILTER.SPEND,
        label: "Chiqim",
    },
]);

// =========================================================
// LIGHT / DARK THEME TONES
// =========================================================

export const FCOIN_TONES = Object.freeze({
    amber:
        "border-amber-200 bg-amber-50 text-amber-700 " +
        "dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-300",

    emerald:
        "border-emerald-200 bg-emerald-50 text-emerald-700 " +
        "dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300",

    purple:
        "border-purple-200 bg-purple-50 text-purple-700 " +
        "dark:border-purple-400/20 dark:bg-purple-500/10 dark:text-purple-300",

    rose:
        "border-rose-200 bg-rose-50 text-rose-700 " +
        "dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-300",

    blue:
        "border-sky-200 bg-sky-50 text-sky-700 " +
        "dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-300",

    cyan:
        "border-cyan-200 bg-cyan-50 text-cyan-700 " +
        "dark:border-cyan-400/20 dark:bg-cyan-500/10 dark:text-cyan-300",

    pink:
        "border-pink-200 bg-pink-50 text-pink-700 " +
        "dark:border-pink-400/20 dark:bg-pink-500/10 dark:text-pink-300",

    indigo:
        "border-indigo-200 bg-indigo-50 text-indigo-700 " +
        "dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300",

    neutral:
        "border-slate-200 bg-slate-50 text-slate-600 " +
        "dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-400",
});

// =========================================================
// ECONOMY STATISTICS
// =========================================================

export const FCOIN_STATS = Object.freeze({
    standardRewards: FCOIN_EARN_METHODS.length,

    dynamicRewards: FCOIN_DYNAMIC_REWARDS.length,

    feedbackRewards: FCOIN_FEEDBACK_REWARDS.length,

    availableSpending: FCOIN_SPEND_METHODS.filter(
        (item) =>
            item.status === FCOIN_SPEND_STATUS.AVAILABLE
    ).length,

    plannedSpending: FCOIN_SPEND_METHODS.filter(
        (item) =>
            item.status === FCOIN_SPEND_STATUS.PLANNED
    ).length,

    biggestStandardReward: Math.max(
        0,
        ...FCOIN_EARN_METHODS.map(
            (item) => item.amount
        )
    ),

    biggestFeedbackReward: Math.max(
        0,
        ...FCOIN_FEEDBACK_REWARDS.map(
            (item) => item.amount
        )
    ),
});
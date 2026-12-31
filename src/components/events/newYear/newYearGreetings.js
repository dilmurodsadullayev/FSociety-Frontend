// src/components/events/newYear/newYearGreetings.js

// =========================================================
// FSOCIETY — NEW YEAR 2027
// PERSONALIZED GREETING SYSTEM
// =========================================================

export const NEW_YEAR = 2027;

export const PREVIOUS_YEAR = NEW_YEAR - 1;

export const GREETINGS_PER_USER = 4;

export const NEW_YEAR_STORAGE_KEY =
    `fsociety:new-year-greeting:${NEW_YEAR}`;


// =========================================================
// GREETINGS COLLECTION
// =========================================================
//
// Categories:
//
// 01. Welcome
// 02. Personal life
// 03. Dreams and development
// 04. FSociety community
//
// Each user receives one greeting from every category.
//
// =========================================================

export const NEW_YEAR_GREETINGS = Object.freeze([

    // =====================================================
    // 01. WELCOME GREETINGS
    // =====================================================

    {
        id: "new-beginning",

        category: "welcome",

        title: "Yangi yil muborak",

        message:
            "Yana bir yilni ortda qoldirdik. Balki bu yil " +
            "siz uchun quvonchli, balki sinovlarga boy " +
            "bo‘lgandir. Ammo bugun shu yerda ekaningiz, " +
            "harakat qilishda davom etayotganingizning " +
            "o‘zi katta yutuq.",

        wish:
            "2027-yil sizga yangi imkoniyatlar, samimiy " +
            "insonlar, unutilmas xotiralar va uzoq kutgan " +
            "baxtingizni olib kelsin. Har bir tongingiz " +
            "umid bilan boshlanib, har bir kuningiz " +
            "mamnuniyat bilan yakunlansin.",

        ending:
            "Eng go‘zal kunlaringiz hali oldinda.",

        accent: "gold",
    },

    {
        id: "new-chapter",

        category: "welcome",

        title: "Yangi sahifangiz muborak",

        message:
            "Bugun hayotingiz kitobida yana bir yangi " +
            "sahifa ochilmoqda. Uning qanday yozilishi " +
            "ko‘p jihatdan bugungi qarorlaringiz va " +
            "ertangi harakatlaringizga bog‘liq.",

        wish:
            "Bu sahifada ko‘proq tabassumlar, chin dildan " +
            "aytilgan yaxshi so‘zlar, amalga oshgan orzular " +
            "va faxr bilan eslaydigan voqealar bo‘lsin. " +
            "O‘tgan yilning tashvishlari esa ortda qolsin.",

        ending:
            "Yangi yil siz kutganingizdan ham go‘zal bo‘lsin.",

        accent: "cyan",
    },

    {
        id: "beautiful-year",

        category: "welcome",

        title: "2027-yil muborak",

        message:
            "Vaqt o‘tadi, yillar almashadi, lekin insonning " +
            "qalbida yaxshi xotiralar, ezgu niyatlar va " +
            "kelajakka bo‘lgan ishonch qoladi.",

        wish:
            "Kirib kelgan yangi yil siz uchun kutilmagan " +
            "quvonchlar, yangi tanishuvlar, katta yutuqlar " +
            "va eng muhimi, o‘zingizni chinakam baxtli " +
            "his qiladigan lahzalarga boy bo‘lsin.",

        ending:
            "Har bir yangi kun sizga yaxshilik olib kelsin.",

        accent: "violet",
    },


    // =====================================================
    // 02. HEALTH, FAMILY AND PERSONAL LIFE
    // =====================================================

    {
        id: "family-and-health",

        category: "life",

        title: "Baxtingiz doimiy bo‘lsin",

        message:
            "Hayotdagi eng katta boylik ba’zan oddiy " +
            "narsalarda yashirinadi. Ota-onamizning duosi, " +
            "yaqinlarimizning tabassumi, xotirjam uyqu " +
            "va sog‘lom uyg‘ongan tonglarimiz shular jumlasidan.",

        wish:
            "Yangi yilda oilangizdan mehr, xonadoningizdan " +
            "fayz-u baraka, qalbingizdan esa xotirjamlik " +
            "arimasin. Siz uchun qadrli bo‘lgan insonlar " +
            "bilan ko‘proq baxtli kunlarni birga o‘tkazing.",

        ending:
            "Yaqinlaringiz doimo sog‘-salomat bo‘lishsin. ❤️",

        accent: "rose",
    },

    {
        id: "peace-of-mind",

        category: "life",

        title: "Qalbingiz xotirjam bo‘lsin",

        message:
            "Ba’zan hayotimizdagi shovqinlar orasida " +
            "o‘zimizni tinglashni unutib qo‘yamiz. " +
            "Boshqalarning kutganlariga yetishga urinib, " +
            "o‘zimizga vaqt ajratmaymiz.",

        wish:
            "2027-yilda o‘zingizni ham qadrlashingizni, " +
            "dam olishga vaqt topishingizni, sevgan " +
            "mashg‘ulotlaringiz bilan shug‘ullanishingizni " +
            "va hayotingizdan chin dildan zavqlanishingizni " +
            "tilaymiz.",

        ending:
            "Siz ham baxtli bo‘lishga munosibsiz.",

        accent: "emerald",
    },

    {
        id: "good-people",

        category: "life",

        title: "Yaxshi insonlar hamrohingiz bo‘lsin",

        message:
            "Hayot yo‘lingizda sizni tushunadigan, " +
            "muvaffaqiyatingizdan chin dildan quvonadigan " +
            "va qiyin paytlaringizda ham yoningizda " +
            "qoladigan insonlar uchrasin.",

        wish:
            "Yangi yil sizga mustahkam do‘stlik, samimiy " +
            "munosabatlar va qalbingizni iliqlikka " +
            "to‘ldiradigan uchrashuvlarni olib kelsin. " +
            "Siz qilgan yaxshiliklar o‘zingizga ham " +
            "ko‘p karra qaytsin.",

        ending:
            "Mehr ulashing, mehr toping.",

        accent: "gold",
    },


    // =====================================================
    // 03. DREAMS AND DEVELOPMENT
    // =====================================================

    {
        id: "never-give-up",

        category: "growth",

        title: "Orzularingizdan voz kechmang",

        message:
            "Balki siz boshlagan ayrim ishlar hali " +
            "natija bermagandir. Balki ba’zan o‘zingizga " +
            "bo‘lgan ishonchingiz ham kamaygandir. " +
            "Ammo har bir katta muvaffaqiyat kichik " +
            "qadamlardan boshlanadi.",

        wish:
            "Yangi yilda maqsadlaringiz sari dadil " +
            "yurishingizni, xatolaringizdan tajriba " +
            "olishingizni va o‘z imkoniyatlaringizni " +
            "kashf qilishingizni tilaymiz. Bugungi " +
            "mehnatingiz ertangi faxringizga aylansin.",

        ending:
            "Bir kun kelib o‘zingiz bilan faxrlanasiz.",

        accent: "violet",
    },

    {
        id: "developer-dream",

        category: "growth",

        title: "Yaratishdan to‘xtamang",

        message:
            "Bugun yozayotgan oddiy bir qator kodingiz " +
            "ertaga minglab insonlarning hayotini " +
            "yengillashtiradigan loyihaning boshlanishi " +
            "bo‘lishi mumkin.",

        wish:
            "2027-yilda g‘oyalaringiz haqiqiy loyihalarga, " +
            "bilimingiz katta imkoniyatlarga, mehnatingiz " +
            "esa munosib natijalarga aylansin. Har bir " +
            "yangi o‘rgangan narsangiz sizni orzu " +
            "qilgan kasbingizga yaqinlashtirsin.",

        ending:
            "Kamroq bug, ko‘proq muvaffaqiyat! 🚀",

        accent: "cyan",
    },

    {
        id: "believe-yourself",

        category: "growth",

        title: "O‘zingizga ishoning",

        message:
            "Siz hali o‘zingizdagi barcha imkoniyatlarni " +
            "ko‘rib ulgurmadingiz. Bugun qiyin tuyulayotgan " +
            "narsalar ertaga siz boshqalarga o‘rgatadigan " +
            "bilimga aylanishi mumkin.",

        wish:
            "Bu yil o‘zingizni boshqalar bilan " +
            "solishtirishdan ko‘ra, kechagi o‘zingizdan " +
            "yaxshiroq bo‘lishga intiling. Har bir kichik " +
            "yutug‘ingizni qadrlang va katta maqsadlar " +
            "qo‘yishdan qo‘rqmang.",

        ending:
            "Siz o‘ylaganingizdan ham kuchliroqsiz.",

        accent: "emerald",
    },


    // =====================================================
    // 04. FSOCIETY PERSONAL LETTERS
    // =====================================================

    {
        id: "fsociety-thank-you",

        category: "community",

        title: "Sizga katta rahmat",

        message:
            "FSociety hamjamiyatining bir qismi " +
            "bo‘lganingiz uchun sizga chin qalbimizdan " +
            "minnatdorchilik bildiramiz.",

        wish:
            "Biz bu platformani insonlar bir-biridan " +
            "o‘rganishi, bir-biriga yordam berishi va " +
            "birgalikda rivojlanishi uchun yaratdik. " +
            "Sizning har bir savolingiz, yechimingiz " +
            "va yangi g‘oyangiz ushbu hamjamiyat uchun " +
            "qadrli.",

        ending:
            "Yangi yilingiz muborak bo‘lsin! ❤️",

        accent: "rose",
    },

    {
        id: "fsociety-family",

        category: "community",

        title: "Birgalikda kuchlimiz",

        message:
            "Bir vaqtlar FSociety ham shunchaki kichik " +
            "bir g‘oya edi. Bugun esa shu g‘oya atrofida " +
            "o‘rganishga, yaratishga va yordam berishga " +
            "intilayotgan insonlar jamlanmoqda.",

        wish:
            "Siz ham ushbu hikoyaning bir qismisiz. " +
            "2027-yilda birgalikda yanada ko‘proq " +
            "loyihalar yaratishimizni, bilim almashishimizni " +
            "va bir-birimizning muvaffaqiyatlarimizga " +
            "sababchi bo‘lishimizni tilaymiz.",

        ending:
            "Biz bilan birga ekaningiz uchun rahmat! 💙",

        accent: "cyan",
    },

    {
        id: "fsociety-future",

        category: "community",

        title: "Kelajakni birga yaratamiz",

        message:
            "Har bir buyuk loyiha bir qarordan boshlanadi. " +
            "Har bir tajribali dasturchi ham qachonlardir " +
            "birinchi kodini yozgan va birinchi xatosiga " +
            "duch kelgan.",

        wish:
            "FSociety sizning rivojlanish yo‘lingizda " +
            "foydali hamroh bo‘la olishini istaymiz. " +
            "Yangi yilda yanada ko‘proq bilim, yangi " +
            "do‘stlar, muvaffaqiyatli loyihalar va " +
            "o‘zingiz bilan faxrlanadigan natijalar " +
            "sizga nasib etsin.",

        ending:
            "2027-yilda ham birga rivojlanamiz! ✨",

        accent: "gold",
    },

]);


// =========================================================
// GREETING CATEGORIES
// =========================================================

export const GREETING_CATEGORIES = Object.freeze([

    "welcome",

    "life",

    "growth",

    "community",

]);


// =========================================================
// NORMALIZE USERNAME
// =========================================================

export function normalizeGreetingUsername(username) {

    if (typeof username !== "string") {

        return "";

    }

    return username
        .trim()
        .replace(/^@+/, "")
        .trim();

}


// =========================================================
// USER DISPLAY NAME
// =========================================================

export function getGreetingDisplayName(username) {

    const normalized =
        normalizeGreetingUsername(username);

    return normalized
        ? `@${normalized}`
        : "qadrli do‘st";

}


// =========================================================
// USER-SPECIFIC STORAGE KEY
// =========================================================

export function getGreetingStorageKey(username) {

    const normalized =
        normalizeGreetingUsername(username)
            .toLowerCase();

    const owner = normalized
        ? `user:${normalized}`
        : "guest";

    return `${NEW_YEAR_STORAGE_KEY}:${owner}`;

}


// =========================================================
// STABLE GREETING SELECTION
// =========================================================

function createUserHash(value) {

    let hash = 2166136261;

    for (
        let index = 0;
        index < value.length;
        index += 1
    ) {

        hash ^= value.charCodeAt(index);

        hash = Math.imul(
            hash,
            16777619
        );

    }

    return hash >>> 0;

}


// =========================================================
// GET PERSONALIZED GREETINGS
// =========================================================
//
// Every user receives:
//
// 1. Welcome greeting
// 2. Personal life greeting
// 3. Development greeting
// 4. FSociety greeting
//
// Refreshing the page preserves the selection.
//
// =========================================================

export function getNewYearGreetings(username) {

    const normalized =
        normalizeGreetingUsername(username)
            .toLowerCase();

    const owner = normalized
        ? `user:${normalized}`
        : "guest";

    return GREETING_CATEGORIES.map(
        (category) => {

            const available =
                NEW_YEAR_GREETINGS.filter(
                    (greeting) =>
                        greeting.category === category
                );

            if (!available.length) {

                return null;

            }

            const hash = createUserHash(
                `${NEW_YEAR}:${owner}:${category}`
            );

            const index =
                hash % available.length;

            return available[index];

        }
    )
        .filter(Boolean)
        .slice(0, GREETINGS_PER_USER);

}
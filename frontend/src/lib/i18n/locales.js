// CalcStructCost.com — Locales registry (40 languages)
// code: BCP-47, name: English, nativeName: native script, dir: ltr|rtl, flag: emoji

export const LOCALES = [
    // ── Tier 1 — Original 20 ──────────────────────────────────────────────
    { code: "en",  name: "English",              nativeName: "English",              dir: "ltr", flag: "🇺🇸" },
    { code: "es",  name: "Spanish",              nativeName: "Español",              dir: "ltr", flag: "🇪🇸" },
    { code: "fr",  name: "French",               nativeName: "Français",             dir: "ltr", flag: "🇫🇷" },
    { code: "de",  name: "German",               nativeName: "Deutsch",              dir: "ltr", flag: "🇩🇪" },
    { code: "pt",  name: "Portuguese",           nativeName: "Português",            dir: "ltr", flag: "🇵🇹" },
    { code: "it",  name: "Italian",              nativeName: "Italiano",             dir: "ltr", flag: "🇮🇹" },
    { code: "nl",  name: "Dutch",                nativeName: "Nederlands",           dir: "ltr", flag: "🇳🇱" },
    { code: "ru",  name: "Russian",              nativeName: "Русский",              dir: "ltr", flag: "🇷🇺" },
    { code: "ar",  name: "Arabic",               nativeName: "العربية",             dir: "rtl", flag: "🇸🇦" },
    { code: "hi",  name: "Hindi",                nativeName: "हिन्दी",               dir: "ltr", flag: "🇮🇳" },
    { code: "ja",  name: "Japanese",             nativeName: "日本語",               dir: "ltr", flag: "🇯🇵" },
    { code: "ko",  name: "Korean",               nativeName: "한국어",               dir: "ltr", flag: "🇰🇷" },
    { code: "zh",  name: "Chinese",              nativeName: "中文",                 dir: "ltr", flag: "🇨🇳" },
    { code: "tr",  name: "Turkish",              nativeName: "Türkçe",               dir: "ltr", flag: "🇹🇷" },
    { code: "id",  name: "Indonesian",           nativeName: "Bahasa Indonesia",     dir: "ltr", flag: "🇮🇩" },
    { code: "vi",  name: "Vietnamese",           nativeName: "Tiếng Việt",           dir: "ltr", flag: "🇻🇳" },
    { code: "th",  name: "Thai",                 nativeName: "ภาษาไทย",             dir: "ltr", flag: "🇹🇭" },
    { code: "pl",  name: "Polish",               nativeName: "Polski",               dir: "ltr", flag: "🇵🇱" },
    { code: "bn",  name: "Bengali",              nativeName: "বাংলা",                dir: "ltr", flag: "🇧🇩" },
    { code: "ur",  name: "Urdu",                 nativeName: "اردو",                dir: "rtl", flag: "🇵🇰" },
    // ── Tier 2 — 20 New Languages ──────────────────────────────────────────
    { code: "ms",  name: "Malay",                nativeName: "Bahasa Melayu",        dir: "ltr", flag: "🇲🇾" },
    { code: "fa",  name: "Persian (Farsi)",      nativeName: "فارسی",               dir: "rtl", flag: "🇮🇷" },
    { code: "sw",  name: "Swahili",              nativeName: "Kiswahili",            dir: "ltr", flag: "🇰🇪" },
    { code: "ro",  name: "Romanian",             nativeName: "Română",               dir: "ltr", flag: "🇷🇴" },
    { code: "uk",  name: "Ukrainian",            nativeName: "Українська",           dir: "ltr", flag: "🇺🇦" },
    { code: "cs",  name: "Czech",                nativeName: "Čeština",              dir: "ltr", flag: "🇨🇿" },
    { code: "el",  name: "Greek",                nativeName: "Ελληνικά",             dir: "ltr", flag: "🇬🇷" },
    { code: "hu",  name: "Hungarian",            nativeName: "Magyar",               dir: "ltr", flag: "🇭🇺" },
    { code: "sv",  name: "Swedish",              nativeName: "Svenska",              dir: "ltr", flag: "🇸🇪" },
    { code: "da",  name: "Danish",               nativeName: "Dansk",                dir: "ltr", flag: "🇩🇰" },
    { code: "fi",  name: "Finnish",              nativeName: "Suomi",                dir: "ltr", flag: "🇫🇮" },
    { code: "no",  name: "Norwegian",            nativeName: "Norsk",                dir: "ltr", flag: "🇳🇴" },
    { code: "he",  name: "Hebrew",               nativeName: "עברית",               dir: "rtl", flag: "🇮🇱" },
    { code: "tl",  name: "Filipino (Tagalog)",   nativeName: "Filipino",             dir: "ltr", flag: "🇵🇭" },
    { code: "ta",  name: "Tamil",                nativeName: "தமிழ்",               dir: "ltr", flag: "🇮🇳" },
    { code: "mr",  name: "Marathi",              nativeName: "मराठी",                dir: "ltr", flag: "🇮🇳" },
    { code: "te",  name: "Telugu",               nativeName: "తెలుగు",               dir: "ltr", flag: "🇮🇳" },
    { code: "gu",  name: "Gujarati",             nativeName: "ગુજરાતી",             dir: "ltr", flag: "🇮🇳" },
    { code: "af",  name: "Afrikaans",            nativeName: "Afrikaans",            dir: "ltr", flag: "🇿🇦" },
    { code: "am",  name: "Amharic",              nativeName: "አማርኛ",                dir: "ltr", flag: "🇪🇹" },
];

export const DEFAULT_LOCALE = "en";

export const RTL_LOCALES = LOCALES.filter((l) => l.dir === "rtl").map((l) => l.code);

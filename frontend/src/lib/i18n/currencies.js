// CalcStructCost.com — FX rates dataset (40 currencies)
// ─────────────────────────────────────────────────────────────────────────────
// Source: ECB / OpenER public free-licence snapshot, updated 2026-05-12
// Base currency: USD (1 USD = X target_currency)
// The live-refresh logic in CurrencyProvider.jsx fetches fresh rates from
// open.er-api.com and falls back to these static values on network failure.
//
// ADDING A NEW CURRENCY:
//   1. Add its code → rate to FX_RATES
//   2. Add a full entry to CURRENCIES (code, name, symbol, flag, locale)
//   3. Add browser-locale → code mappings to LOCALE_TO_CURRENCY
// ─────────────────────────────────────────────────────────────────────────────

export const BASE_CURRENCY = "USD";

export const FX_RATES_DATE = "2026-05-12";

/**
 * Static FX rates: 1 USD = X [currency]
 * All 40 supported currencies. Updated from ECB/OpenER public snapshot.
 */
export const FX_RATES = {
    // ── Major / G10 ──────────────────────────────────────────────────────
    USD: 1,         // US Dollar            (base)
    EUR: 0.92,      // Euro
    GBP: 0.79,      // British Pound
    JPY: 157.0,     // Japanese Yen
    CAD: 1.37,      // Canadian Dollar
    AUD: 1.51,      // Australian Dollar
    CHF: 0.91,      // Swiss Franc
    CNY: 7.25,      // Chinese Yuan (Renminbi)
    NZD: 1.62,      // New Zealand Dollar
    HKD: 7.81,      // Hong Kong Dollar

    // ── Asia-Pacific ─────────────────────────────────────────────────────
    INR: 86.5,      // Indian Rupee
    SGD: 1.35,      // Singapore Dollar
    KRW: 1380.0,    // South Korean Won
    THB: 36.7,      // Thai Baht
    IDR: 16200.0,   // Indonesian Rupiah
    MYR: 4.70,      // Malaysian Ringgit
    PHP: 58.5,      // Philippine Peso
    VND: 25400.0,   // Vietnamese Dong
    PKR: 278.0,     // Pakistani Rupee
    BDT: 117.0,     // Bangladeshi Taka

    // ── Middle East & Africa ─────────────────────────────────────────────
    AED: 3.6725,    // UAE Dirham
    SAR: 3.75,      // Saudi Riyal
    EGP: 47.5,      // Egyptian Pound
    NGN: 1480.0,    // Nigerian Naira
    ZAR: 18.5,      // South African Rand
    ILS: 3.70,      // Israeli New Shekel

    // ── Europe (non-Euro) ─────────────────────────────────────────────────
    SEK: 10.55,     // Swedish Krona
    NOK: 10.85,     // Norwegian Krone
    DKK: 6.86,      // Danish Krone
    PLN: 3.95,      // Polish Zloty
    CZK: 22.8,      // Czech Koruna
    HUF: 358.0,     // Hungarian Forint
    RON: 4.60,      // Romanian Leu
    UAH: 40.5,      // Ukrainian Hryvnia
    TRY: 32.2,      // Turkish Lira
    RUB: 90.0,      // Russian Ruble

    // ── Americas ─────────────────────────────────────────────────────────
    BRL: 5.85,      // Brazilian Real
    MXN: 20.5,      // Mexican Peso
    COP: 3900.0,    // Colombian Peso
    CLP: 925.0,     // Chilean Peso
};

/**
 * CURRENCIES — display metadata for the I18nSwitcher dropdown and formatMoney().
 * code   → ISO 4217 code (must match FX_RATES key)
 * name   → English display name
 * symbol → Short display symbol (used as fallback if Intl.NumberFormat fails)
 * flag   → Country emoji flag for the switcher UI
 * locale → BCP-47 locale for Intl.NumberFormat (controls thousand separators, decimal)
 */
export const CURRENCIES = [
    // ── Major / G10 ──────────────────────────────────────────────────────
    { code: "USD", name: "US Dollar",            symbol: "$",       flag: "🇺🇸", locale: "en-US" },
    { code: "EUR", name: "Euro",                 symbol: "€",       flag: "🇪🇺", locale: "de-DE" },
    { code: "GBP", name: "British Pound",        symbol: "£",       flag: "🇬🇧", locale: "en-GB" },
    { code: "JPY", name: "Japanese Yen",         symbol: "¥",       flag: "🇯🇵", locale: "ja-JP" },
    { code: "CAD", name: "Canadian Dollar",      symbol: "CA$",     flag: "🇨🇦", locale: "en-CA" },
    { code: "AUD", name: "Australian Dollar",    symbol: "A$",      flag: "🇦🇺", locale: "en-AU" },
    { code: "CHF", name: "Swiss Franc",          symbol: "CHF",     flag: "🇨🇭", locale: "de-CH" },
    { code: "CNY", name: "Chinese Yuan",         symbol: "¥",       flag: "🇨🇳", locale: "zh-CN" },
    { code: "NZD", name: "New Zealand Dollar",   symbol: "NZ$",     flag: "🇳🇿", locale: "en-NZ" },
    { code: "HKD", name: "Hong Kong Dollar",     symbol: "HK$",     flag: "🇭🇰", locale: "en-HK" },

    // ── Asia-Pacific ─────────────────────────────────────────────────────
    { code: "INR", name: "Indian Rupee",         symbol: "₹",       flag: "🇮🇳", locale: "en-IN" },
    { code: "SGD", name: "Singapore Dollar",     symbol: "S$",      flag: "🇸🇬", locale: "en-SG" },
    { code: "KRW", name: "South Korean Won",     symbol: "₩",       flag: "🇰🇷", locale: "ko-KR" },
    { code: "THB", name: "Thai Baht",            symbol: "฿",       flag: "🇹🇭", locale: "th-TH" },
    { code: "IDR", name: "Indonesian Rupiah",    symbol: "Rp",      flag: "🇮🇩", locale: "id-ID" },
    { code: "MYR", name: "Malaysian Ringgit",    symbol: "RM",      flag: "🇲🇾", locale: "ms-MY" },
    { code: "PHP", name: "Philippine Peso",      symbol: "₱",       flag: "🇵🇭", locale: "en-PH" },
    { code: "VND", name: "Vietnamese Dong",      symbol: "₫",       flag: "🇻🇳", locale: "vi-VN" },
    { code: "PKR", name: "Pakistani Rupee",      symbol: "₨",       flag: "🇵🇰", locale: "ur-PK" },
    { code: "BDT", name: "Bangladeshi Taka",     symbol: "৳",       flag: "🇧🇩", locale: "bn-BD" },

    // ── Middle East & Africa ─────────────────────────────────────────────
    { code: "AED", name: "UAE Dirham",           symbol: "د.إ",     flag: "🇦🇪", locale: "ar-AE" },
    { code: "SAR", name: "Saudi Riyal",          symbol: "ر.س",     flag: "🇸🇦", locale: "ar-SA" },
    { code: "EGP", name: "Egyptian Pound",       symbol: "E£",      flag: "🇪🇬", locale: "ar-EG" },
    { code: "NGN", name: "Nigerian Naira",       symbol: "₦",       flag: "🇳🇬", locale: "en-NG" },
    { code: "ZAR", name: "South African Rand",   symbol: "R",       flag: "🇿🇦", locale: "en-ZA" },
    { code: "ILS", name: "Israeli New Shekel",   symbol: "₪",       flag: "🇮🇱", locale: "he-IL" },

    // ── Europe (non-Euro) ─────────────────────────────────────────────────
    { code: "SEK", name: "Swedish Krona",        symbol: "kr",      flag: "🇸🇪", locale: "sv-SE" },
    { code: "NOK", name: "Norwegian Krone",      symbol: "kr",      flag: "🇳🇴", locale: "nb-NO" },
    { code: "DKK", name: "Danish Krone",         symbol: "kr",      flag: "🇩🇰", locale: "da-DK" },
    { code: "PLN", name: "Polish Zloty",         symbol: "zł",      flag: "🇵🇱", locale: "pl-PL" },
    { code: "CZK", name: "Czech Koruna",         symbol: "Kč",      flag: "🇨🇿", locale: "cs-CZ" },
    { code: "HUF", name: "Hungarian Forint",     symbol: "Ft",      flag: "🇭🇺", locale: "hu-HU" },
    { code: "RON", name: "Romanian Leu",         symbol: "lei",     flag: "🇷🇴", locale: "ro-RO" },
    { code: "UAH", name: "Ukrainian Hryvnia",    symbol: "₴",       flag: "🇺🇦", locale: "uk-UA" },
    { code: "TRY", name: "Turkish Lira",         symbol: "₺",       flag: "🇹🇷", locale: "tr-TR" },
    { code: "RUB", name: "Russian Ruble",        symbol: "₽",       flag: "🇷🇺", locale: "ru-RU" },

    // ── Americas ─────────────────────────────────────────────────────────
    { code: "BRL", name: "Brazilian Real",       symbol: "R$",      flag: "🇧🇷", locale: "pt-BR" },
    { code: "MXN", name: "Mexican Peso",         symbol: "Mex$",    flag: "🇲🇽", locale: "es-MX" },
    { code: "COP", name: "Colombian Peso",       symbol: "Col$",    flag: "🇨🇴", locale: "es-CO" },
    { code: "CLP", name: "Chilean Peso",         symbol: "CLP$",    flag: "🇨🇱", locale: "es-CL" },
];

// ─── Browser locale → recommended currency ────────────────────────────────
// Used in detectInitialCurrency() to suggest a sensible default on first visit.
export const LOCALE_TO_CURRENCY = {
    // English variants
    "en-US": "USD", "en":  "USD",
    "en-GB": "GBP",
    "en-CA": "CAD", "fr-CA": "CAD",
    "en-AU": "AUD",
    "en-NZ": "NZD",
    "en-SG": "SGD",
    "en-HK": "HKD",
    "en-IN": "INR",
    "en-ZA": "ZAR",
    "en-PH": "PHP",
    "en-NG": "NGN",

    // European
    "de": "EUR", "de-DE": "EUR", "de-AT": "EUR",
    "fr": "EUR", "fr-FR": "EUR",
    "it": "EUR", "it-IT": "EUR",
    "es": "EUR", "es-ES": "EUR",
    "nl": "EUR", "nl-NL": "EUR",
    "pt": "EUR", "pt-PT": "EUR",
    "de-CH": "CHF", "fr-CH": "CHF", "it-CH": "CHF",
    "sv": "SEK", "sv-SE": "SEK",
    "nb": "NOK", "nb-NO": "NOK", "no": "NOK",
    "da": "DKK", "da-DK": "DKK",
    "pl": "PLN", "pl-PL": "PLN",
    "cs": "CZK", "cs-CZ": "CZK",
    "hu": "HUF", "hu-HU": "HUF",
    "ro": "RON", "ro-RO": "RON",
    "uk": "UAH", "uk-UA": "UAH",
    "tr": "TRY", "tr-TR": "TRY",
    "ru": "RUB", "ru-RU": "RUB",

    // Asia-Pacific
    "ja": "JPY", "ja-JP": "JPY",
    "zh": "CNY", "zh-CN": "CNY",
    "zh-HK": "HKD",
    "zh-SG": "SGD",
    "hi": "INR", "hi-IN": "INR",
    "bn": "BDT", "bn-BD": "BDT", "bn-IN": "INR",
    "ko": "KRW", "ko-KR": "KRW",
    "th": "THB", "th-TH": "THB",
    "id": "IDR", "id-ID": "IDR",
    "ms": "MYR", "ms-MY": "MYR",
    "vi": "VND", "vi-VN": "VND",
    "ur": "PKR", "ur-PK": "PKR", "ur-IN": "INR",

    // Middle East & Africa
    "ar": "AED", "ar-AE": "AED",
    "ar-SA": "SAR",
    "ar-EG": "EGP",
    "he": "ILS", "he-IL": "ILS",
    "af": "ZAR",

    // Americas
    "pt-BR": "BRL",
    "es-MX": "MXN",
    "es-CO": "COP",
    "es-CL": "CLP",
};

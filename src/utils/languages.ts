import type { LanguageOption } from "~types"

export const DEEPL_LANGUAGES: LanguageOption[] = [
  { code: "AR", name: "Arabic", nativeName: "العربية" },
  { code: "BG", name: "Bulgarian", nativeName: "Български" },
  { code: "CS", name: "Czech", nativeName: "Čeština" },
  { code: "DA", name: "Danish", nativeName: "Dansk" },
  { code: "DE", name: "German", nativeName: "Deutsch" },
  { code: "EL", name: "Greek", nativeName: "Ελληνικά" },
  { code: "EN-GB", name: "English (UK)", nativeName: "English (UK)" },
  { code: "EN-US", name: "English (US)", nativeName: "English (US)" },
  { code: "ES", name: "Spanish", nativeName: "Español" },
  { code: "ET", name: "Estonian", nativeName: "Eesti" },
  { code: "FI", name: "Finnish", nativeName: "Suomi" },
  { code: "FR", name: "French", nativeName: "Français" },
  { code: "HU", name: "Hungarian", nativeName: "Magyar" },
  { code: "ID", name: "Indonesian", nativeName: "Bahasa Indonesia" },
  { code: "IT", name: "Italian", nativeName: "Italiano" },
  { code: "JA", name: "Japanese", nativeName: "日本語" },
  { code: "KO", name: "Korean", nativeName: "한국어" },
  { code: "LT", name: "Lithuanian", nativeName: "Lietuvių" },
  { code: "LV", name: "Latvian", nativeName: "Latviešu" },
  { code: "NB", name: "Norwegian", nativeName: "Norsk" },
  { code: "NL", name: "Dutch", nativeName: "Nederlands" },
  { code: "PL", name: "Polish", nativeName: "Polski" },
  { code: "PT-BR", name: "Portuguese (BR)", nativeName: "Português (BR)" },
  { code: "PT-PT", name: "Portuguese (EU)", nativeName: "Português (EU)" },
  { code: "RO", name: "Romanian", nativeName: "Română" },
  { code: "RU", name: "Russian", nativeName: "Русский" },
  { code: "SK", name: "Slovak", nativeName: "Slovenčina" },
  { code: "SL", name: "Slovenian", nativeName: "Slovenščina" },
  { code: "SV", name: "Swedish", nativeName: "Svenska" },
  { code: "TR", name: "Turkish", nativeName: "Türkçe" },
  { code: "UK", name: "Ukrainian", nativeName: "Українська" },
  { code: "ZH", name: "Chinese (Simplified)", nativeName: "中文（简体）" }
]

export const DEFAULT_LANGUAGE = "EN-US"

export const getLanguageByCode = (code: string): LanguageOption | undefined =>
  DEEPL_LANGUAGES.find((l) => l.code === code)

export const getLanguageName = (code: string): string =>
  getLanguageByCode(code)?.name ?? code

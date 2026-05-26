export type ThemeMode = "light" | "dark" | "system"

export interface ExtensionSettings {
  enabled: boolean
  targetLanguage: string
  theme: ThemeMode
  showOriginalText: boolean
  popupDelay: number
}

export interface TranslationHistoryItem {
  id: string
  originalText: string
  translatedText: string
  sourceLang: string
  targetLang: string
  timestamp: number
  url: string
  pageTitle: string
}

export interface TranslationResult {
  translatedText: string
  detectedSourceLang: string
}

export type TranslationStatus = "idle" | "loading" | "success" | "error"

export interface PopupPosition {
  x: number
  y: number
}

export interface LanguageOption {
  code: string
  name: string
  nativeName: string
}

export type MessageAction =
  | "TRANSLATE"
  | "GET_SETTINGS"
  | "UPDATE_SETTINGS"
  | "GET_HISTORY"
  | "ADD_TO_HISTORY"
  | "CLEAR_HISTORY"
  | "CONTEXT_MENU_TRANSLATE"
  | "SHORTCUT_TRANSLATE"
  | "SHOW_POPUP"

export interface ChromeMessage<T = unknown> {
  action: MessageAction
  payload?: T
}

export interface TranslatePayload {
  text: string
  targetLang: string
  sourceLang?: string
}

export interface TranslateResponse {
  success: boolean
  data?: TranslationResult
  error?: string
}

export interface AddToHistoryPayload {
  item: Omit<TranslationHistoryItem, "id" | "timestamp">
}

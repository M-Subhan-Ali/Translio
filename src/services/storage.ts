import type { ExtensionSettings, TranslationHistoryItem } from "~types"
import { DEFAULT_LANGUAGE } from "~utils/languages"
import { generateId } from "~utils"

const SETTINGS_KEY = "lf_settings"
const HISTORY_KEY = "lf_history"
const MAX_HISTORY = 100

export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true,
  targetLanguage: DEFAULT_LANGUAGE,
  theme: "system",
  showOriginalText: true,
  popupDelay: 300
}

export async function getSettings(): Promise<ExtensionSettings> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(SETTINGS_KEY, (result) => {
      resolve({ ...DEFAULT_SETTINGS, ...(result[SETTINGS_KEY] ?? {}) })
    })
  })
}

export async function saveSettings(settings: Partial<ExtensionSettings>): Promise<void> {
  const current = await getSettings()
  return new Promise((resolve) => {
    chrome.storage.sync.set({ [SETTINGS_KEY]: { ...current, ...settings } }, resolve)
  })
}

export async function getHistory(): Promise<TranslationHistoryItem[]> {
  return new Promise((resolve) => {
    chrome.storage.local.get(HISTORY_KEY, (result) => {
      resolve(result[HISTORY_KEY] ?? [])
    })
  })
}

export async function addToHistory(
  item: Omit<TranslationHistoryItem, "id" | "timestamp">
): Promise<void> {
  const history = await getHistory()
  const newItem: TranslationHistoryItem = {
    ...item,
    id: generateId(),
    timestamp: Date.now()
  }
  const updated = [newItem, ...history].slice(0, MAX_HISTORY)
  return new Promise((resolve) => {
    chrome.storage.local.set({ [HISTORY_KEY]: updated }, resolve)
  })
}

export async function clearHistory(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [HISTORY_KEY]: [] }, resolve)
  })
}

import { translateWithDeepL } from "~services/deepl"
import {
  getSettings,
  saveSettings,
  getHistory,
  addToHistory,
  clearHistory
} from "~services/storage"
import type { ChromeMessage, TranslatePayload, AddToHistoryPayload } from "~types"

const API_KEY = process.env.TRANSLIO ?? ""

// ── Context menus ─────────────────────────────────────────────────────────────

function createContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "lf-translate-default",
      title: "Translate with Translio",
      contexts: ["selection"]
    })
    chrome.contextMenus.create({
      id: "lf-translate-en",
      title: "Translate to English",
      contexts: ["selection"]
    })
    chrome.contextMenus.create({
      id: "lf-translate-de",
      title: "Translate to German",
      contexts: ["selection"]
    })
    chrome.contextMenus.create({
      id: "lf-translate-fr",
      title: "Translate to French",
      contexts: ["selection"]
    })
    chrome.contextMenus.create({
      id: "lf-translate-es",
      title: "Translate to Spanish",
      contexts: ["selection"]
    })
    chrome.contextMenus.create({
      id: "lf-translate-zh",
      title: "Translate to Chinese",
      contexts: ["selection"]
    })
    chrome.contextMenus.create({
      id: "lf-translate-ar",
      title: "Translate to Arabic",
      contexts: ["selection"]
    })
    chrome.contextMenus.create({
      id: "lf-translate-ru",
      title: "Translate to Russian",
      contexts: ["selection"]
    })
  })
}

// ── Install / startup ─────────────────────────────────────────────────────────

chrome.runtime.onInstalled.addListener(createContextMenus)
chrome.runtime.onStartup.addListener(createContextMenus)

// ── Context menu handler ──────────────────────────────────────────────────────

const MENU_LANG_MAP: Record<string, string> = {
  "lf-translate-en": "EN-US",
  "lf-translate-de": "DE",
  "lf-translate-fr": "FR",
  "lf-translate-es": "ES",
  "lf-translate-zh": "ZH",
  "lf-translate-ar": "AR",
  "lf-translate-ru": "RU"
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.selectionText || !tab?.id) return

  const settings = await getSettings()
  const targetLang = MENU_LANG_MAP[info.menuItemId as string] ?? settings.targetLanguage

  chrome.tabs.sendMessage(tab.id, {
    action: "SHOW_POPUP",
    payload: { text: info.selectionText, targetLang }
  })
})

// ── Keyboard shortcuts ────────────────────────────────────────────────────────

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (!tab?.id) return
  if (command === "translate-selection" || command === "reopen-popup") {
    chrome.tabs.sendMessage(tab.id, { action: "SHORTCUT_TRANSLATE" })
  }
})

// ── Message handler ───────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener(
  (message: ChromeMessage, _sender, sendResponse) => {
    const { action, payload } = message

    if (action === "TRANSLATE") {
      const p = payload as TranslatePayload
      translateWithDeepL(p, API_KEY)
        .then((data) => sendResponse({ success: true, data }))
        .catch((err: Error) => sendResponse({ success: false, error: err.message }))
      return true // keep channel open for async
    }

    if (action === "GET_SETTINGS") {
      getSettings()
        .then((data) => sendResponse({ success: true, data }))
        .catch(() => sendResponse({ success: false }))
      return true
    }

    if (action === "UPDATE_SETTINGS") {
      saveSettings(payload as Partial<Parameters<typeof saveSettings>[0]>)
        .then(() => sendResponse({ success: true }))
        .catch(() => sendResponse({ success: false }))
      return true
    }

    if (action === "GET_HISTORY") {
      getHistory()
        .then((data) => sendResponse({ success: true, data }))
        .catch(() => sendResponse({ success: false, data: [] }))
      return true
    }

    if (action === "ADD_TO_HISTORY") {
      addToHistory((payload as AddToHistoryPayload).item)
        .then(() => sendResponse({ success: true }))
        .catch(() => sendResponse({ success: false }))
      return true
    }

    if (action === "CLEAR_HISTORY") {
      clearHistory()
        .then(() => sendResponse({ success: true }))
        .catch(() => sendResponse({ success: false }))
      return true
    }

    return false
  }
)

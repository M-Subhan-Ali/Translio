import { useEffect, useState } from "react"
import "~style/popup.css"
import { Toggle } from "~components/ui/Toggle"
import { Button } from "~components/ui/Button"
import { LanguageSelector } from "~components/LanguageSelector"
import type { ExtensionSettings, TranslationHistoryItem } from "~types"
import { DEFAULT_SETTINGS } from "~services/storage"
import { formatTimestamp, truncateText } from "~utils"
import { getLanguageName } from "~utils/languages"

type Tab = "main" | "history"

export default function PopupPage() {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS)
  const [history, setHistory] = useState<TranslationHistoryItem[]>([])
  const [tab, setTab] = useState<Tab>("main")
  const [savedIndicator, setSavedIndicator] = useState(false)

  const isDark =
    settings.theme === "dark" ||
    (settings.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)

  useEffect(() => {
    chrome.runtime.sendMessage({ action: "GET_SETTINGS" }, (res) => {
      if (res?.success && res.data) setSettings(res.data)
    })
    chrome.runtime.sendMessage({ action: "GET_HISTORY" }, (res) => {
      if (res?.success) setHistory(res.data ?? [])
    })
  }, [])

  const updateSetting = <K extends keyof ExtensionSettings>(
    key: K,
    value: ExtensionSettings[K]
  ) => {
    const updated = { ...settings, [key]: value }
    setSettings(updated)
    chrome.runtime.sendMessage({ action: "UPDATE_SETTINGS", payload: { [key]: value } })
    setSavedIndicator(true)
    setTimeout(() => setSavedIndicator(false), 1500)
  }

  const handleClearHistory = () => {
    chrome.runtime.sendMessage({ action: "CLEAR_HISTORY" }, () => setHistory([]))
  }

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="w-80 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans min-h-[400px] flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100 dark:border-gray-700/80">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center shadow-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M12 5l7 7-7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-gray-900 dark:text-white leading-none">Translio</h1>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">DeepL Translation</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {savedIndicator && (
              <span className="text-[10px] text-green-500 font-medium">Saved</span>
            )}
            <Toggle
              checked={settings.enabled}
              onChange={(v) => updateSetting("enabled", v)}
            />
          </div>
        </header>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 dark:border-gray-700/80">
          {(["main", "history"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 text-xs font-semibold capitalize transition-colors
                ${tab === t
                  ? "text-brand-600 dark:text-brand-400 border-b-2 border-brand-600 dark:border-brand-400 -mb-px"
                  : "text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                }`}>
              {t === "history" ? `History (${history.length})` : "Settings"}
            </button>
          ))}
        </div>

        {/* Settings Tab */}
        {tab === "main" && (
          <div className="flex flex-col gap-0 flex-1">
            <Section label="Default Language">
              <LanguageSelector
                value={settings.targetLanguage}
                onChange={(v) => updateSetting("targetLanguage", v)}
              />
            </Section>

            <Section label="Appearance">
              <div className="flex gap-1.5">
                {(["light", "dark", "system"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => updateSetting("theme", t)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-lg capitalize transition-colors
                      ${settings.theme === t
                        ? "bg-brand-600 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                      }`}>
                    {t}
                  </button>
                ))}
              </div>
            </Section>

            <Section label="Preferences">
              <div className="flex flex-col gap-3">
                <Toggle
                  checked={settings.showOriginalText}
                  onChange={(v) => updateSetting("showOriginalText", v)}
                  label="Show original text in popup"
                />
              </div>
            </Section>

            <Section label="Shortcut">
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-md font-mono text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                  Ctrl+Shift+T
                </kbd>
                <span className="text-xs text-gray-400 dark:text-gray-500">Translate selection</span>
              </div>
            </Section>

            <div className="flex-1" />
            <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700/80">
              <p className="text-[10px] text-gray-400 dark:text-gray-500 text-center">
                Powered by DeepL API · Translio v1.0.0
              </p>
            </div>
          </div>
        )}

        {/* History Tab */}
        {tab === "history" && (
          <div className="flex flex-col flex-1 overflow-hidden">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center flex-1 gap-2 text-center px-6 py-10">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-gray-300 dark:text-gray-600">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <p className="text-sm text-gray-400 dark:text-gray-500">No translations yet</p>
                <p className="text-xs text-gray-300 dark:text-gray-600">Select text on any page to translate</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-700/50">
                  {history.map((item) => (
                    <div key={item.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase">
                          {getLanguageName(item.sourceLang)}
                        </span>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-gray-300 dark:text-gray-600">
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                        <span className="text-[10px] font-medium text-brand-500 dark:text-brand-400 uppercase">
                          {getLanguageName(item.targetLang)}
                        </span>
                        <span className="ml-auto text-[10px] text-gray-300 dark:text-gray-600">
                          {formatTimestamp(item.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 leading-snug truncate">
                        {truncateText(item.originalText, 60)}
                      </p>
                      <p className="text-xs font-medium text-gray-800 dark:text-gray-200 leading-snug truncate mt-0.5">
                        {truncateText(item.translatedText, 60)}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700/80">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={handleClearHistory}
                    className="w-full justify-center">
                    Clear History
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3.5 border-b border-gray-50 dark:border-gray-700/50">
      <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2.5">
        {label}
      </p>
      {children}
    </div>
  )
}

import { useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { usePopupStore } from "~store"
import { useTranslation } from "~hooks/useTranslation"
import { LanguageSelector } from "./LanguageSelector"
import { CopyButton } from "./CopyButton"
import { LoadingSpinner } from "./LoadingSpinner"
import { truncateText } from "~utils"
import { getLanguageName as getLang } from "~utils/languages"

interface Props {
  isDark: boolean
}

export function FloatingPopup({ isDark }: Props) {
  const { floating, setFloating, resetFloating } = usePopupStore()
  const { translate } = useTranslation()
  const popupRef = useRef<HTMLDivElement>(null)

  const { isVisible, selectedText, position, status, result, error, targetLanguage } = floating

  // Trigger translation whenever text or target language changes while visible
  useEffect(() => {
    if (isVisible && selectedText) {
      translate(selectedText, targetLanguage)
    }
  }, [isVisible, selectedText, targetLanguage])

  // Close on outside click
  useEffect(() => {
    if (!isVisible) return
    const handler = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        resetFloating()
      }
    }
    // Slight delay so the mouseup that opened the popup doesn't immediately close it
    const id = setTimeout(() => document.addEventListener("mousedown", handler), 200)
    return () => {
      clearTimeout(id)
      document.removeEventListener("mousedown", handler)
    }
  }, [isVisible])

  // Close on Escape
  useEffect(() => {
    if (!isVisible) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") resetFloating()
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [isVisible])

  const handleLanguageChange = (code: string) => {
    setFloating({ targetLanguage: code })
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={popupRef}
          initial={{ opacity: 0, y: 6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.97 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className={isDark ? "dark" : ""}
          style={{
            position: "fixed",
            left: position.x,
            top: position.y,
            zIndex: 2147483647,
            pointerEvents: "auto",
            width: 340,
            maxWidth: "calc(100vw - 24px)"
          }}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-popup dark:shadow-popup-dark border border-gray-100 dark:border-gray-700/80 overflow-hidden font-sans">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700/80">
              <div className="flex items-center gap-2">
                <BrandIcon />
                <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                  Translio
                </span>
              </div>
              <div className="flex items-center gap-2">
                <LanguageSelector
                  value={targetLanguage}
                  onChange={handleLanguageChange}
                />
                <button
                  onClick={resetFloating}
                  className="w-6 h-6 flex items-center justify-center rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                  <CloseIcon />
                </button>
              </div>
            </div>

            {/* Source text */}
            <div className="px-4 py-3 border-b border-gray-50 dark:border-gray-700/50">
              <div className="flex items-center gap-1.5 mb-1">
                {result && (
                  <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    {getLang(result.detectedSourceLang) || result.detectedSourceLang}
                  </span>
                )}
                {!result && status !== "loading" && (
                  <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    Source
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">
                {truncateText(selectedText, 160)}
              </p>
            </div>

            {/* Translation area */}
            <div className="px-4 py-3 min-h-[80px]">
              {status === "loading" && (
                <div className="flex items-center gap-2.5 text-gray-400 dark:text-gray-500 pt-2">
                  <LoadingSpinner size={16} />
                  <span className="text-sm">Translating…</span>
                </div>
              )}

              {status === "error" && (
                <div className="flex items-start gap-2 pt-1">
                  <ErrorIcon />
                  <p className="text-sm text-red-500 dark:text-red-400 leading-snug">{error}</p>
                </div>
              )}

              {status === "success" && result && (
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-[10px] font-medium text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                      {getLang(targetLanguage) || targetLanguage}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 leading-relaxed">
                    {result.translatedText}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            {status === "success" && result && (
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-50 dark:border-gray-700/50">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-gray-400 dark:text-gray-500">
                    Powered by DeepL
                  </span>
                </div>
                <CopyButton text={result.translatedText} />
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function BrandIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" fill="#2563eb" opacity="0.15" />
      <path d="M8 12h8M12 8l4 4-4 4" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function ErrorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}

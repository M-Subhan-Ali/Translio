import { useCallback } from "react"
import { usePopupStore } from "~store"
import type { ChromeMessage, TranslatePayload, TranslateResponse } from "~types"

export function useTranslation() {
  const { setFloating } = usePopupStore()

  const translate = useCallback(
    (text: string, targetLang: string, sourceLang?: string) => {
      setFloating({ status: "loading", error: null, result: null })

      const msg: ChromeMessage<TranslatePayload> = {
        action: "TRANSLATE",
        payload: { text, targetLang, sourceLang }
      }

      chrome.runtime.sendMessage(msg, (response: TranslateResponse) => {
        if (chrome.runtime.lastError) {
          setFloating({ status: "error", error: "Extension error. Try reloading the page." })
          return
        }
        if (response?.success && response.data) {
          setFloating({ status: "success", result: response.data })
        } else {
          setFloating({ status: "error", error: response?.error ?? "Translation failed." })
        }
      })
    },
    [setFloating]
  )

  return { translate }
}

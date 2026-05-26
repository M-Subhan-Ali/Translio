import { useEffect, useCallback } from "react"
import type { PlasmoCSConfig, PlasmoGetShadowHostId, PlasmoGetStyle } from "plasmo"
import styleText from "data-text:~style/content.css"
import { FloatingPopup } from "~components/FloatingPopup"
import { usePopupStore } from "~store"
import { calculatePopupPosition, isValidText, debounce } from "~utils"
import type { ChromeMessage } from "~types"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: false
}

export const getShadowHostId: PlasmoGetShadowHostId = () => "translio-shadow-host"

export const getStyle: PlasmoGetStyle = () => {
  const style = document.createElement("style")
  style.textContent = styleText
  return style
}

function ContentApp() {
  const { setFloating, resetFloating, floating } = usePopupStore()

  // Position the shadow host as a full-screen passthrough overlay
  useEffect(() => {
    const host = document.getElementById("translio-shadow-host")
    if (host) {
      Object.assign(host.style, {
        position: "fixed",
        top: "0",
        left: "0",
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: "2147483647",
        display: "block",
        margin: "0",
        padding: "0",
        border: "none",
        background: "transparent"
      })
    }
  }, [])

  useEffect(() => {
    chrome.runtime.sendMessage({ action: "GET_SETTINGS" }, (res) => {
      if (res?.success && res.data) {
        usePopupStore.getState().setFloating({
          targetLanguage: res.data.targetLanguage
        })
      }
    })
  }, [])

  // Handle text selection
  const handleMouseUp = useCallback(
    debounce((e: MouseEvent) => {
      const selection = window.getSelection()
      const text = selection?.toString().trim() ?? ""

      if (!isValidText(text)) {
        if (floating.isVisible) resetFloating()
        return
      }

      // Don't trigger if clicking inside the popup itself
      const host = document.getElementById("translio-shadow-host")
      if (host?.shadowRoot?.contains(e.target as Node)) return

      const settings = usePopupStore.getState().floating
      const { x, y } = calculatePopupPosition(e.clientX, e.clientY)

      setFloating({
        isVisible: true,
        selectedText: text,
        position: { x, y },
        status: "idle",
        result: null,
        error: null,
        targetLanguage: settings.targetLanguage
      })
    }, 200),
    [floating.isVisible]
  )

  useEffect(() => {
    document.addEventListener("mouseup", handleMouseUp)
    return () => document.removeEventListener("mouseup", handleMouseUp)
  }, [handleMouseUp])

  // Listen for messages from background (context menu / shortcuts)
  useEffect(() => {
    const handler = (message: ChromeMessage) => {
      if (message.action === "SHOW_POPUP") {
        const { text, targetLang } = message.payload as { text: string; targetLang: string }
        const x = Math.round(window.innerWidth / 2 - 170)
        const y = Math.round(window.innerHeight / 2 - 110)
        setFloating({
          isVisible: true,
          selectedText: text,
          position: { x, y },
          status: "idle",
          result: null,
          error: null,
          targetLanguage: targetLang
        })
      }

      if (message.action === "SHORTCUT_TRANSLATE") {
        const selection = window.getSelection()
        const text = selection?.toString().trim() ?? ""
        if (!isValidText(text)) return

        const range = selection?.getRangeAt(0).getBoundingClientRect()
        const x = range ? Math.round(range.left) : Math.round(window.innerWidth / 2 - 170)
        const y = range ? Math.round(range.bottom + 8) : Math.round(window.innerHeight / 2 - 110)
        const pos = calculatePopupPosition(x, y)

        setFloating({
          isVisible: true,
          selectedText: text,
          position: pos,
          status: "idle",
          result: null,
          error: null
        })
      }
    }

    chrome.runtime.onMessage.addListener(handler)
    return () => chrome.runtime.onMessage.removeListener(handler)
  }, [])

  // Detect system dark mode
  const isDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false

  return <FloatingPopup isDark={isDark} />
}

export default ContentApp

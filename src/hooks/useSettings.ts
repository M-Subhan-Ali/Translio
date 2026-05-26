import { useEffect } from "react"
import { useExtensionStore } from "~store"
import type { ExtensionSettings } from "~types"

export function useSettings() {
  const { settings, setSettings } = useExtensionStore()

  useEffect(() => {
    chrome.runtime.sendMessage({ action: "GET_SETTINGS" }, (res) => {
      if (res?.success && res.data) setSettings(res.data)
    })
  }, [])

  const updateSettings = (patch: Partial<ExtensionSettings>) => {
    setSettings(patch)
    chrome.runtime.sendMessage({ action: "UPDATE_SETTINGS", payload: patch })
  }

  return { settings, updateSettings }
}

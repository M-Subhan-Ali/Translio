import { create } from "zustand"
import type { ExtensionSettings, TranslationHistoryItem, TranslationResult, TranslationStatus, PopupPosition } from "~types"
import { DEFAULT_SETTINGS } from "~services/storage"

interface FloatingPopupState {
  isVisible: boolean
  selectedText: string
  position: PopupPosition
  status: TranslationStatus
  result: TranslationResult | null
  error: string | null
  targetLanguage: string
}

interface PopupStore {
  floating: FloatingPopupState
  setFloating: (patch: Partial<FloatingPopupState>) => void
  resetFloating: () => void
}

const defaultFloating: FloatingPopupState = {
  isVisible: false,
  selectedText: "",
  position: { x: 0, y: 0 },
  status: "idle",
  result: null,
  error: null,
  targetLanguage: DEFAULT_SETTINGS.targetLanguage
}

export const usePopupStore = create<PopupStore>((set) => ({
  floating: defaultFloating,
  setFloating: (patch) =>
    set((s) => ({ floating: { ...s.floating, ...patch } })),
  resetFloating: () => set({ floating: defaultFloating })
}))

interface ExtensionStore {
  settings: ExtensionSettings
  history: TranslationHistoryItem[]
  setSettings: (patch: Partial<ExtensionSettings>) => void
  setHistory: (items: TranslationHistoryItem[]) => void
}

export const useExtensionStore = create<ExtensionStore>((set) => ({
  settings: DEFAULT_SETTINGS,
  history: [],
  setSettings: (patch) =>
    set((s) => ({ settings: { ...s.settings, ...patch } })),
  setHistory: (items) => set({ history: items })
}))

export const truncateText = (text: string, maxLength = 120): string => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + "…"
}

export const generateId = (): string =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

export const formatTimestamp = (ts: number): string =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(ts))

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max)

export const debounce = <T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let id: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(id)
    id = setTimeout(() => fn(...args), delay)
  }
}

export const isValidText = (text: string): boolean => {
  const t = text.trim()
  return t.length > 0 && t.length <= 5000
}

export const sleep = (ms: number): Promise<void> =>
  new Promise((r) => setTimeout(r, ms))

export const calculatePopupPosition = (
  mouseX: number,
  mouseY: number,
  popupWidth = 340,
  popupHeight = 220
): { x: number; y: number } => {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const padding = 12

  let x = mouseX
  let y = mouseY + 24

  if (x + popupWidth > vw - padding) x = vw - popupWidth - padding
  if (x < padding) x = padding
  if (y + popupHeight > vh - padding) y = mouseY - popupHeight - 8
  if (y < padding) y = padding

  return { x, y }
}

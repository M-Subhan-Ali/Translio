import { useState, useRef, useEffect } from "react"
import { DEEPL_LANGUAGES } from "~utils/languages"

interface Props {
  value: string
  onChange: (code: string) => void
  className?: string
}

export function LanguageSelector({ value, onChange, className = "" }: Props) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const ref = useRef<HTMLDivElement>(null)

  const selected = DEEPL_LANGUAGES.find((l) => l.code === value)
  const filtered = search
    ? DEEPL_LANGUAGES.filter(
        (l) =>
          l.name.toLowerCase().includes(search.toLowerCase()) ||
          l.nativeName.toLowerCase().includes(search.toLowerCase()) ||
          l.code.toLowerCase().includes(search.toLowerCase())
      )
    : DEEPL_LANGUAGES

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch("")
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-900/30 dark:text-brand-300 dark:hover:bg-brand-900/50 transition-colors">
        <span>{selected?.name ?? value}</span>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div className="absolute bottom-full mb-1 left-0 w-52 bg-white dark:bg-gray-800 rounded-xl shadow-popup dark:shadow-popup-dark border border-gray-100 dark:border-gray-700 overflow-hidden z-50">
          <div className="p-2 border-b border-gray-100 dark:border-gray-700">
            <input
              autoFocus
              type="text"
              placeholder="Search language…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-md bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-200 placeholder-gray-400 border border-gray-200 dark:border-gray-600 outline-none focus:ring-2 focus:ring-brand-500/30"
            />
          </div>
          <div className="max-h-48 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <div className="px-3 py-2 text-xs text-gray-400">No results</div>
            )}
            {filtered.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  onChange(lang.code)
                  setOpen(false)
                  setSearch("")
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors
                  ${lang.code === value ? "text-brand-600 dark:text-brand-400 font-medium" : "text-gray-700 dark:text-gray-300"}`}>
                <span>{lang.name}</span>
                <span className="text-gray-400 dark:text-gray-500 text-[10px]">{lang.nativeName}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

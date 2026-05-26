interface Props {
  checked: boolean
  onChange: (v: boolean) => void
  label?: string
  disabled?: boolean
}

export function Toggle({ checked, onChange, label, disabled = false }: Props) {
  return (
    <label className={`flex items-center gap-2.5 cursor-pointer ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}>
      <button
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500/40
          ${checked ? "bg-brand-600" : "bg-gray-300 dark:bg-gray-600"}`}
        style={{ width: 40, height: 22 }}>
        <span
          className="absolute top-0.5 left-0.5 w-4.5 h-4.5 bg-white rounded-full shadow transition-transform duration-200"
          style={{
            width: 18,
            height: 18,
            transform: checked ? "translateX(18px)" : "translateX(0)"
          }}
        />
      </button>
      {label && (
        <span className="text-sm text-gray-700 dark:text-gray-300 font-medium select-none">
          {label}
        </span>
      )}
    </label>
  )
}

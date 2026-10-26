interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}

/** 40×24 track; blue-400 when on. */
export function Switch({ checked, onChange, label }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-3 text-sm text-white/80"
    >
      <span className={`relative h-6 w-10 shrink-0 rounded-ui transition-colors duration-200 ease-ui ${checked ? 'bg-blue-400' : 'bg-white/16'}`}>
        <span className={`absolute top-0.75 left-0.75 size-4.5 rounded-[7px] bg-white transition-transform duration-200 ease-ui ${checked ? 'translate-x-4' : ''}`} />
      </span>
      {label}
    </button>
  )
}

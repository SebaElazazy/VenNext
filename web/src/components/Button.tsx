import type { ButtonHTMLAttributes } from 'react'
import { Link } from 'react-router'

type Variant = 'primary' | 'secondary' | 'link'
type Size = 'lg' | 'md' | 'sm'

const variants: Record<Variant, string> = {
  primary: 'bg-white text-ink-900 hover:bg-blue-100',
  secondary: 'border border-white/20 text-white hover:bg-white/6',
  link: 'text-white underline underline-offset-3 hover:text-link-hover',
}

const sizes: Record<Size, string> = {
  lg: 'h-12 px-6 text-[15px]',
  md: 'h-11 px-5 text-[15px]',
  sm: 'h-10 px-4 text-sm',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  /** Renders a router Link instead of a button. */
  to?: string
  loading?: boolean
  /** Label while loading, e.g. "Logging in…". */
  loadingLabel?: string
}

export function buttonClass(variant: Variant = 'primary', size: Size = 'lg', extra = '') {
  const shape = variant === 'link' ? '' : `${sizes[size]} rounded-ui`
  return `inline-flex items-center justify-center gap-2 font-medium transition-colors duration-200 ease-ui disabled:cursor-not-allowed disabled:opacity-50 ${shape} ${variants[variant]} ${extra}`
}

export function Button({ variant = 'primary', size = 'lg', to, loading, loadingLabel, className = '', children, disabled, ...rest }: Props) {
  const cls = buttonClass(variant, size, className)
  if (to) return <Link to={to} className={cls}>{children}</Link>
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={loading ? `${cls} cursor-progress! bg-white/70! opacity-100!` : cls}
    >
      {loading ? loadingLabel ?? children : children}
    </button>
  )
}

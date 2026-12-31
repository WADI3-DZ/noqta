import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  icon?: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-white hover:bg-brand-hover active:scale-[0.99] shadow-sm border border-transparent',
  secondary:
    'bg-brand-soft text-brand hover:opacity-90 active:scale-[0.99] border border-transparent',
  outline:
    'bg-surface text-ink border border-border-strong hover:bg-surface-alt active:scale-[0.99]',
  ghost:
    'bg-transparent text-ink-muted hover:text-ink hover:bg-surface-alt border border-transparent',
  danger:
    'bg-danger text-white hover:opacity-95 active:scale-[0.99] border border-transparent',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 text-sm rounded-xl gap-1.5',
  md: 'min-h-[46px] px-4.5 text-[15px] rounded-xl gap-2',
  lg: 'min-h-[52px] px-6 text-base rounded-2xl gap-2.5',
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  children,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      {children}
    </button>
  )
}

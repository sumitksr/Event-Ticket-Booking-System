import type { ComponentProps } from 'react'

const variants = {
  primary:
    'bg-brand text-white hover:bg-brand-dark disabled:bg-stone-200 disabled:text-stone-600',
  secondary:
    'border border-stone-300 bg-white hover:bg-stone-100 disabled:text-stone-500',
  quiet: 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
  danger: 'text-red-700 hover:bg-red-50',
}

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof variants
}

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`min-h-11 rounded-lg px-4 py-2 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  )
}

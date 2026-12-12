import type { ComponentProps } from 'react'

const variants = {
  primary: 'bg-brand text-white hover:bg-brand-dark disabled:bg-stone-500',
  secondary:
    'border border-stone-400 bg-white hover:bg-stone-100 disabled:text-stone-500',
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
      className={`min-h-11 rounded-md px-4 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  )
}

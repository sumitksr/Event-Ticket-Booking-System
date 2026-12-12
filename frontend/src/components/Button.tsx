import type { ComponentProps } from 'react'

const variants = {
  primary: 'bg-black text-white hover:bg-gray-800 disabled:bg-gray-500',
  secondary:
    'border border-gray-400 bg-white hover:bg-gray-100 disabled:text-gray-500',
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
      className={`min-h-11 rounded-md px-4 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  )
}

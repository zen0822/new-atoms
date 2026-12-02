import type { ButtonHTMLAttributes, FC } from 'react'

import { cx } from './cx'

type ButtonVariant = 'primary' | 'icon' | 'ghost' | 'default' | 'fill'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
}

const variantClass: Record<ButtonVariant, string> = {
  primary:
    'rounded-lg border border-[#2a2e38] bg-[#7c93ff] px-3.5 py-2 font-semibold text-[#0c0d10] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45',
  icon: 'inline-grid size-10 place-items-center rounded-full border-0 bg-[#7c93ff] text-lg leading-none text-[#0b0c0f] disabled:cursor-not-allowed disabled:opacity-35',
  ghost:
    'rounded-md border-0 bg-transparent px-2 py-1 text-xs text-[#8b909c] hover:bg-[#12141a] hover:text-[#eceef2] disabled:cursor-not-allowed disabled:opacity-45',
  default:
    'rounded-lg border border-[#2a2e38] bg-[#1a1d26] px-3 py-1.5 text-[#eceef2] hover:border-[#7c93ff] disabled:cursor-not-allowed disabled:opacity-45',
  fill:
    'rounded-lg border border-transparent bg-[#1a1d26] px-3 py-2 text-[#eceef2] hover:bg-[#222632] disabled:cursor-not-allowed disabled:opacity-45',
}

const Button: FC<ButtonProps> = ({
  variant = 'default',
  className,
  type = 'button',
  ...rest
}) => (
  <button
    type={type}
    className={cx(
      'm-0 appearance-none [font:inherit] cursor-pointer disabled:pointer-events-none',
      variantClass[variant],
      className,
    )}
    {...rest}
  />
)

export { Button }
export type { ButtonProps, ButtonVariant }

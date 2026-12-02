import type { ButtonHTMLAttributes, FC } from 'react'

import { cx } from './cx'

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement>

const Chip: FC<ChipProps> = ({ className, type = 'button', ...rest }) => (
  <button
    type={type}
    className={cx(
      'm-0 appearance-none cursor-pointer rounded-full border border-[#2c3038] bg-[#1f2127] px-3 py-1.5 [font:inherit] text-xs text-[#9aa0ab]',
      'hover:border-[#7c93ff] disabled:cursor-not-allowed disabled:opacity-45',
      className,
    )}
    {...rest}
  />
)

export { Chip }
export type { ChipProps }

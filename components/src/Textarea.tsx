import type { FC, TextareaHTMLAttributes } from 'react'

import { cx } from './cx'

type TextareaVariant = 'plain' | 'boxed'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  variant?: TextareaVariant
}

const variantClass: Record<TextareaVariant, string> = {
  plain:
    'min-h-[88px] resize-none border-0 bg-transparent text-base leading-normal text-[#f2f3f5] outline-none placeholder:text-[#9aa0ab] disabled:opacity-65',
  boxed:
    'min-h-14 resize-y rounded-[10px] border border-[#2a2e38] bg-[#0c0d10] px-3 py-2.5 text-[#eceef2] outline-none focus:border-[#7c93ff] focus:outline focus:outline-1 focus:outline-[#7c93ff] disabled:opacity-65',
}

const Textarea: FC<TextareaProps> = ({
  variant = 'boxed',
  className,
  rows = 3,
  ...rest
}) => (
  <textarea
    rows={rows}
    className={cx(
      'box-border w-full [font:inherit] disabled:cursor-not-allowed',
      variantClass[variant],
      className,
    )}
    {...rest}
  />
)

export { Textarea }
export type { TextareaProps, TextareaVariant }

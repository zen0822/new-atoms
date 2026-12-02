import type { FC, HTMLAttributes, ReactNode } from 'react'

import { cx } from './cx'

type AlertTone = 'error' | 'muted'

type AlertProps = HTMLAttributes<HTMLParagraphElement> & {
  tone?: AlertTone
  children: ReactNode
}

const toneClass: Record<AlertTone, string> = {
  error: 'text-[#f0a8a0]',
  muted: 'text-[#8b909c]',
}

const Alert: FC<AlertProps> = ({
  tone = 'error',
  className,
  children,
  role = 'alert',
  ...rest
}) => (
  <p role={role} className={cx('m-0 text-[13px]', toneClass[tone], className)} {...rest}>
    {children}
  </p>
)

export { Alert }
export type { AlertProps, AlertTone }

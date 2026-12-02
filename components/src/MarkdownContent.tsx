'use client'

import type { FC } from 'react'
import { Streamdown } from 'streamdown'

import { cx } from './cx'

type MarkdownContentProps = {
  content: string
  isStreaming?: boolean
  className?: string
}

/** Same pattern as kun `@kun/bui` MarkdownContent (Streamdown). */
const MarkdownContent: FC<MarkdownContentProps> = ({
  content,
  isStreaming = false,
  className,
}) => {
  if (content.trim() === '') {
    return null
  }

  return (
    <Streamdown
      caret="block"
      isAnimating={isStreaming}
      className={cx('wrap-break-word', className)}
    >
      {content}
    </Streamdown>
  )
}

export { MarkdownContent }
export type { MarkdownContentProps }

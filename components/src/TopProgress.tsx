import type { CSSProperties, FC } from 'react'

import { cx } from './cx'

type TopProgressProps = {
  /** When false, render nothing. Default true. */
  active?: boolean
  /** Accessible name for the progressbar. */
  label?: string
  /** Bar accent color. */
  color?: string
  /** Track / background color. */
  trackColor?: string
  className?: string
  style?: CSSProperties
  'data-testid'?: string
}

const TopProgress: FC<TopProgressProps> = ({
  active = true,
  label = '加载中',
  color = '#7c93ff',
  trackColor = 'rgba(124, 147, 255, 0.18)',
  className,
  style,
  'data-testid': testId,
}) => {
  if (!active) {
    return null
  }

  return (
    <div
      className={cx(
        'pointer-events-none absolute top-0 right-0 left-0 z-[3] h-0.5 overflow-hidden',
        className,
      )}
      role="progressbar"
      aria-busy="true"
      aria-label={label}
      data-testid={testId}
      style={{ background: trackColor, ...style }}
    >
      <div
        className="h-full w-[35%] [animation:atoms-top-progress-slide_1.1s_ease-in-out_infinite]"
        style={{ background: color }}
      />
    </div>
  )
}

export { TopProgress }
export type { TopProgressProps }

import type { CSSProperties, FC } from 'react'

import styles from './TopProgress.module.css'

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
      className={[styles.root, className].filter(Boolean).join(' ')}
      role="progressbar"
      aria-busy="true"
      aria-label={label}
      data-testid={testId}
      style={{ background: trackColor, ...style }}
    >
      <div className={styles.bar} style={{ background: color }} />
    </div>
  )
}

export { TopProgress }
export type { TopProgressProps }
